// Alertas SOS de otros miembros: activas de las últimas 2 horas y avisos nuevos en tiempo real.
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { playPanicEmergencyAlert } from '@/lib/alertSound';
import { getPanicLabel, openInMaps } from '@/lib/panicLabels';
import { areHelpSoundsEnabled } from './useAlertSettings';

export interface PanicAlert {
  id: string;
  userId: string;
  panicType: string;
  lat: number;
  lng: number;
  message: string | null;
  audioUrl: string | null;
  createdAt: string;
  creatorName: string;
}

const ACTIVE_WINDOW_MS = 2 * 60 * 60 * 1000;
// Respaldo por si se pierde un aviso en tiempo real.
const REFRESH_INTERVAL_MS = 60_000;

export function usePanicAlerts(userId?: string) {
  const [alerts, setAlerts] = useState<PanicAlert[]>([]);
  const [latestAlert, setLatestAlert] = useState<PanicAlert | null>(null);
  const notifiedIds = useRef(new Set<string>());

  const fetchAlerts = useCallback(async () => {
    if (!userId) return [];
    const { data, error } = await supabase
      .from('panic_events')
      .select('id, user_id, panic_type, lat, lng, message, audio_url, created_at')
      .eq('resolved', false)
      .neq('user_id', userId)
      .gte('created_at', new Date(Date.now() - ACTIVE_WINDOW_MS).toISOString())
      .order('created_at', { ascending: false })
      .limit(10);
    if (error) {
      console.error('[usePanicAlerts] No se pudieron consultar las alertas:', error.message);
      return null;
    }

    const names = new Map<string, string | null>();
    if (data.length > 0) {
      const { data: profiles } = await supabase
        .from('profiles_public')
        .select('user_id, nickname')
        .in('user_id', [...new Set(data.map((event) => event.user_id))]);
      profiles?.forEach((profile) => names.set(profile.user_id, profile.nickname));
    }
    const next: PanicAlert[] = data.map((event) => ({
      id: event.id,
      userId: event.user_id,
      panicType: event.panic_type,
      lat: event.lat,
      lng: event.lng,
      message: event.message,
      audioUrl: event.audio_url,
      createdAt: event.created_at ?? new Date().toISOString(),
      creatorName: names.get(event.user_id) || 'Un miembro',
    }));
    setAlerts(next);
    setLatestAlert((current) => (current && next.some((a) => a.id === current.id) ? current : null));
    return next;
  }, [userId]);

  const notify = useCallback((alert: PanicAlert) => {
    if (notifiedIds.current.has(alert.id)) return;
    notifiedIds.current.add(alert.id);
    setLatestAlert(alert);

    if (areHelpSoundsEnabled()) playPanicEmergencyAlert();
    navigator.vibrate?.([300, 100, 300, 100, 300]);

    const { label, emoji } = getPanicLabel(alert.panicType);
    toast.error(`${emoji} ALERTA: ${label}`, {
      description: `${alert.creatorName} necesita ayuda urgente`,
      duration: 15_000,
    });
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        const notification = new Notification(`${emoji} ALERTA SOS`, {
          body: `${alert.creatorName}: ${label}`,
          icon: '/icon-192.png',
          tag: `panic-${alert.id}`,
          requireInteraction: true,
        });
        notification.onclick = () => {
          window.focus();
          openInMaps(alert.lat, alert.lng);
          notification.close();
        };
      } catch (error) {
        // Chrome para Android no permite este aviso; quedan la pantalla y el sonido.
        console.warn('[usePanicAlerts] Aviso del sistema no disponible:', error);
      }
    }
  }, []);

  useEffect(() => {
    if (!userId) return;
    void fetchAlerts();

    const channel = supabase
      .channel(`panic-alerts:${userId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'panic_events' }, async (payload) => {
        const { id, user_id } = payload.new as { id: string; user_id: string };
        if (user_id === userId) return;
        const alert = (await fetchAlerts())?.find((item) => item.id === id);
        if (alert) notify(alert);
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'panic_events' }, () => void fetchAlerts())
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'panic_events' }, () => void fetchAlerts())
      .subscribe();

    const refresh = () => {
      if (document.visibilityState === 'visible') void fetchAlerts();
    };
    const interval = setInterval(refresh, REFRESH_INTERVAL_MS);
    document.addEventListener('visibilitychange', refresh);

    return () => {
      void supabase.removeChannel(channel);
      clearInterval(interval);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [userId, fetchAlerts, notify]);

  const dismissLatestAlert = useCallback(() => setLatestAlert(null), []);

  return { alerts, latestAlert, dismissLatestAlert };
}
