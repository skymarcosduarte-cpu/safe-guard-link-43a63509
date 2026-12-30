// Acciones de quien va en camino a una alerta SOS.
import { Check, MapPinCheck, Navigation, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getPanicLabel, openDirections } from '@/lib/panicLabels';
import type { usePanicResponse } from '@/hooks/usePanicResponse';

interface PanicResponseBannerProps {
  response: ReturnType<typeof usePanicResponse>;
  canResolve: boolean;
}

export function PanicResponseBanner({ response, canResolve }: PanicResponseBannerProps) {
  const { activeResponse, busy, markAsArrived, markAsResolved, stopResponding } = response;
  if (!activeResponse) return null;
  const { label, emoji } = getPanicLabel(activeResponse.panicType);

  return (
    <section aria-label="Respuesta a alerta SOS" className="shrink-0 border-b-2 border-destructive bg-destructive/10 px-4 py-3">
      <p className="text-base font-bold text-foreground">
        {emoji} {activeResponse.arrived ? 'Llegaste a la alerta' : 'Vas en camino'}: {label}
      </p>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:flex">
        <Button onClick={() => openDirections(activeResponse.lat, activeResponse.lng)}>
          <Navigation /> Cómo llegar
        </Button>
        {!activeResponse.arrived && (
          <Button variant="outline" disabled={busy} onClick={() => void markAsArrived()}>
            <MapPinCheck /> Ya llegué
          </Button>
        )}
        {canResolve && (
          <Button variant="outline" disabled={busy} onClick={() => void markAsResolved()}>
            <Check /> Alerta resuelta
          </Button>
        )}
        <Button variant="ghost" disabled={busy} onClick={() => void stopResponding()}>
          <X /> No puedo ir
        </Button>
      </div>
    </section>
  );
}
