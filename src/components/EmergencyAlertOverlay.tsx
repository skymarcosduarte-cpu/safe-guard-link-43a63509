// Aviso a pantalla completa cuando otro miembro pide ayuda.
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { HandHeart, MapPin, Navigation } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { getPanicLabel, openDirections, openInMaps } from '@/lib/panicLabels';
import type { PanicAlert } from '@/hooks/usePanicAlerts';
import { AudioPlayer } from './AudioPlayer';
import { ShareToWhatsAppGroupButton } from './ShareToWhatsAppGroupButton';

interface EmergencyAlertOverlayProps {
  alert: PanicAlert | null;
  responding: boolean;
  onDismiss: () => void;
  onRespond: (alert: PanicAlert) => void;
}

export function EmergencyAlertOverlay({ alert, responding, onDismiss, onRespond }: EmergencyAlertOverlayProps) {
  if (!alert) return null;
  const { label, emoji } = getPanicLabel(alert.panicType);

  return (
    <Dialog open onOpenChange={(open) => !open && onDismiss()}>
      <DialogContent className="max-w-md border-4 border-destructive">
        <DialogHeader>
          <DialogTitle className="pr-6 text-2xl text-destructive">{emoji} Alerta SOS: {label}</DialogTitle>
          <DialogDescription className="text-base">
            <strong className="text-foreground">{alert.creatorName}</strong> necesita ayuda ·{' '}
            {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true, locale: es })}
          </DialogDescription>
        </DialogHeader>
        {alert.message && <p className="rounded-md bg-muted p-3 text-base">«{alert.message}»</p>}
        {alert.audioUrl && <AudioPlayer storagePath={alert.audioUrl} />}
        <Button size="lg" variant="destructive" disabled={responding} onClick={() => onRespond(alert)}>
          <HandHeart /> Voy en camino
        </Button>
        <div className="grid grid-cols-2 gap-3">
          <Button size="lg" variant="outline" onClick={() => openInMaps(alert.lat, alert.lng)}>
            <MapPin /> Ver lugar
          </Button>
          <Button size="lg" variant="outline" onClick={() => openDirections(alert.lat, alert.lng)}>
            <Navigation /> Cómo llegar
          </Button>
        </div>
        <ShareToWhatsAppGroupButton
          alertType={alert.panicType}
          lat={alert.lat}
          lng={alert.lng}
          message={alert.message || undefined}
          userName={alert.creatorName}
          className="h-11 w-full"
          size="default"
        />
        <Button variant="ghost" onClick={onDismiss}>Entendido</Button>
      </DialogContent>
    </Dialog>
  );
}
