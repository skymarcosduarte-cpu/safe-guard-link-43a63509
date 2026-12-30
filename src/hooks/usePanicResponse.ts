// «Voy en camino»: responder a una alerta SOS, avisar llegada y cerrarla.
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { calculateDistance } from './useLocation';

const MAX_RESPONSE_RADIUS_KM = 10;
const DEFAULT_SPEED_KMH = 30;

export interface PanicTarget {
  id: string;
  userId: string;
  panicType: string;
  lat: number;
  lng: number;
}

interface ActivePanicResponse extends PanicTarget {
  arrived: boolean;
}

const getPosition = () =>
  new Promise<GeolocationPosition>((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('Sin GPS'));
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 10_000,
      maximumAge: 30_000,
    });
  });

async function notifyCreator(target: PanicTarget, responderUserId: string, extra: Record<string, unknown>) {
  const { error } = await supabase.functions.invoke('notify-responder-coming', {
    body: { alertId: target.id, alertType: 'panic', creatorUserId: target.userId, responderUserId, ...extra },
  });
  if (error) console.warn('[usePanicResponse] No se pudo avisar a quien pidió ayuda:', error.message);
}

export function usePanicResponse(userId: string | undefined, isRescatista: boolean) {
  const [activeResponse, setActiveResponse] = useState<ActivePanicResponse | null>(null);
  const [busy, setBusy] = useState(false);

  // Recuperar una respuesta en curso al volver a abrir la app.
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    (async () => {
      const { data: responses } = await supabase
        .from('panic_event_responders')
        .select('panic_id, arrived_at')
        .eq('user_id', userId);
      if (!responses?.length || cancelled) return;
      const { data: panic } = await supabase
        .from('panic_events')
        .select('id, user_id, panic_type, lat, lng')
        .in('id', responses.map((response) => response.panic_id))
        .eq('resolved', false)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (!panic || cancelled) return;
      setActiveResponse({
        id: panic.id,
        userId: panic.user_id,
        panicType: panic.panic_type,
        lat: panic.lat,
        lng: panic.lng,
        arrived: !!responses.find((response) => response.panic_id === panic.id)?.arrived_at,
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  // Si quien pidió ayuda cancela o alguien más cierra la alerta, dejar de responder.
  const activeId = activeResponse?.id;
  useEffect(() => {
    if (!activeId) return;
    const channel = supabase
      .channel(`panic-response:${activeId}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'panic_events', filter: `id=eq.${activeId}` },
        (payload) => {
          if (!(payload.new as { resolved: boolean }).resolved) return;
          setActiveResponse(null);
          toast.info('La alerta SOS fue cerrada');
        },
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [activeId]);

  const startResponding = useCallback(async (target: PanicTarget) => {
    if (!userId || busy) return false;
    setBusy(true);
    try {
      const { data: panic, error: panicError } = await supabase
        .from('panic_events')
        .select('resolved')
        .eq('id', target.id)
        .maybeSingle();
      if (panicError) throw panicError;
      if (!panic || panic.resolved) {
        toast.info('Esta alerta ya fue cerrada');
        return false;
      }

      let position: GeolocationPosition;
      try {
        position = await getPosition();
      } catch {
        toast.error('No pudimos obtener tu ubicación', {
          description: 'Activa el GPS y el permiso de ubicación, y vuelve a intentarlo.',
        });
        return false;
      }
      const { latitude: lat, longitude: lng } = position.coords;
      const distanceKm = calculateDistance(lat, lng, target.lat, target.lng);
      if (!isRescatista && distanceKm > MAX_RESPONSE_RADIUS_KM) {
        toast.error('Estás demasiado lejos para responder', {
          description: `Estás a ${distanceKm.toFixed(1)} km; el máximo es ${MAX_RESPONSE_RADIUS_KM} km.`,
        });
        return false;
      }

      const etaMinutes = Math.max(1, Math.round((distanceKm / DEFAULT_SPEED_KMH) * 60));
      const { error } = await supabase.from('panic_event_responders').insert({
        panic_id: target.id,
        user_id: userId,
        lat,
        lng,
        estimated_eta_minutes: etaMinutes,
      });
      // 23505: ya estaba registrado como en camino.
      if (error && error.code !== '23505') throw error;

      setActiveResponse({ ...target, arrived: false });
      if (!error) void notifyCreator(target, userId, { eventType: 'responding', responderCount: 1, estimatedEtaMinutes: etaMinutes });
      toast.success('Avisamos que vas en camino');
      return true;
    } catch (error) {
      console.error('[usePanicResponse] Error al responder:', error);
      toast.error('No se pudo registrar que vas en camino', { description: 'Revisa tu conexión e intenta de nuevo.' });
      return false;
    } finally {
      setBusy(false);
    }
  }, [userId, busy, isRescatista]);

  const markAsArrived = useCallback(async () => {
    if (!activeResponse || !userId || busy) return;
    setBusy(true);
    const { error } = await supabase
      .from('panic_event_responders')
      .update({ arrived_at: new Date().toISOString() })
      .eq('panic_id', activeResponse.id)
      .eq('user_id', userId);
    setBusy(false);
    if (error) {
      toast.error('No se pudo registrar tu llegada');
      return;
    }
    setActiveResponse({ ...activeResponse, arrived: true });
    void notifyCreator(activeResponse, userId, { eventType: 'arrived', responderCount: 1 });
    toast.success('Avisamos que ya llegaste');
  }, [activeResponse, userId, busy]);

  const stopResponding = useCallback(async () => {
    if (!activeResponse || !userId || busy) return;
    setBusy(true);
    const { error } = await supabase
      .from('panic_event_responders')
      .delete()
      .eq('panic_id', activeResponse.id)
      .eq('user_id', userId);
    setBusy(false);
    if (error) {
      toast.error('No se pudo cancelar tu respuesta');
      return;
    }
    setActiveResponse(null);
    toast.info('Dejaste de responder a la alerta');
  }, [activeResponse, userId, busy]);

  const markAsResolved = useCallback(async () => {
    if (!activeResponse || !userId || busy) return;
    setBusy(true);
    const { data, error } = await supabase
      .from('panic_events')
      .update({ resolved: true, resolved_at: new Date().toISOString(), resolved_by: userId })
      .eq('id', activeResponse.id)
      .select('id');
    setBusy(false);
    if (error || !data?.length) {
      toast.error('No se pudo cerrar la alerta');
      return;
    }
    setActiveResponse(null);
    toast.success('Alerta cerrada. Gracias por tu ayuda.');
  }, [activeResponse, userId, busy]);

  return { activeResponse, busy, startResponding, markAsArrived, stopResponding, markAsResolved };
}
