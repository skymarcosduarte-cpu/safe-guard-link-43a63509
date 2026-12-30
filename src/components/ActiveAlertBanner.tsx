// Alerta SOS propia que sigue abierta: compartirla o cancelarla.
import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { playPositiveSound } from '@/lib/alertSound';
import { getPanicLabel } from '@/lib/panicLabels';
import { ShareToWhatsAppGroupButton } from './ShareToWhatsAppGroupButton';

interface OwnAlert {
  id: string;
  panic_type: string;
  created_at: string | null;
  lat: number;
  lng: number;
  message: string | null;
}

interface ActiveAlertBannerProps {
  userId: string;
  /** Cambia cuando se envía una alerta nueva. */
  refreshTrigger: number;
  responders: { panic_id: string; user_id: string; nickname: string; arrived_at: string | null }[];
}

export function ActiveAlertBanner({ userId, refreshTrigger, responders }: ActiveAlertBannerProps) {
  const [alert, setAlert] = useState<OwnAlert | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const cancelledRef = useRef<string | null>(null);

  const fetchAlert = useCallback(async () => {
    const { data, error } = await supabase
      .from('panic_events')
      .select('id, panic_type, created_at, lat, lng, message')
      .eq('user_id', userId)
      .eq('resolved', false)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) {
      console.error('[ActiveAlertBanner] No se pudo consultar tu alerta:', error.message);
      return;
    }
    setAlert(data);
  }, [userId]);

  useEffect(() => {
    void fetchAlert();
  }, [fetchAlert, refreshTrigger]);

  useEffect(() => {
    const channel = supabase
      .channel(`own-panic:${userId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'panic_events', filter: `user_id=eq.${userId}` },
        (payload) => {
          const row = payload.new as { id?: string; resolved?: boolean; resolved_by?: string | null };
          if (row.resolved && row.resolved_by && row.id !== cancelledRef.current) {
            toast.success('Tu alerta SOS fue marcada como resuelta', { duration: 10_000 });
          }
          void fetchAlert();
        },
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [userId, fetchAlert]);

  if (!alert) return null;

  const coming = responders.filter((responder) => responder.panic_id === alert.id);
  const { label, emoji } = getPanicLabel(alert.panic_type);
  const minutes = alert.created_at ? Math.max(0, Math.round((Date.now() - new Date(alert.created_at).getTime()) / 60_000)) : 0;

  const cancelAlert = async () => {
    setCancelling(true);
    cancelledRef.current = alert.id;
    const { error } = await supabase
      .from('panic_events')
      .update({ resolved: true, resolved_at: new Date().toISOString() })
      .eq('id', alert.id);
    setCancelling(false);
    if (error) {
      toast.error('No se pudo cancelar la alerta', { description: 'Revisa tu conexión e intenta de nuevo.' });
      return;
    }
    setAlert(null);
    playPositiveSound();
    toast.success('Alerta cancelada');

    if (coming.length > 0) {
      const { error: notifyError } = await supabase.functions.invoke('notify-responder-coming', {
        body: {
          alertId: alert.id,
          alertType: 'panic',
          eventType: 'cancelled',
          creatorUserId: userId,
          targetUserIds: coming.map((responder) => responder.user_id),
        },
      });
      if (notifyError) console.warn('[ActiveAlertBanner] No se avisó a quienes venían:', notifyError.message);
    }
  };

  return (
    <section aria-label="Tu alerta SOS activa" className="shrink-0 bg-destructive px-4 py-3 text-destructive-foreground">
      <p className="text-base font-bold">{emoji} Tu alerta SOS está activa</p>
      <p className="text-sm">
        {label} · hace {minutes} min
        {coming.length > 0 && ` · ${coming.map((r) => `${r.nickname} ${r.arrived_at ? 'llegó' : 'va en camino'}`).join(', ')}`}
      </p>
      <div className="mt-2 flex flex-wrap gap-2 text-foreground">
        <ShareToWhatsAppGroupButton alertType={alert.panic_type} lat={alert.lat} lng={alert.lng} message={alert.message || undefined} />
        <Button size="sm" variant="outline" disabled={cancelling} onClick={() => void cancelAlert()}>
          {cancelling ? <Loader2 className="animate-spin" /> : <X />} Cancelar alerta
        </Button>
      </div>
    </section>
  );
}
