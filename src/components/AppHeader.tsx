import React, { useRef, useCallback, useState } from 'react';
import { MatsLogo } from './MatsLogo';
import { AlertTriangle, Phone, Sun, SunDim } from 'lucide-react';
import { playUrgentSound } from '@/lib/alertSound';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { NotificationsBell } from './NotificationsBell';
import { EmergencyStreamButton } from './EmergencyStreamButton';

interface AppHeaderProps {
  onPanicClick: () => void;
  wakeLockStatus?: {
    isSupported: boolean;
    isActive: boolean;
    error: string | null;
  };
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  onPanicClick,
  wakeLockStatus,
}) => {
  const lastActivatedAtRef = useRef(0);
  const suppressClickRef = useRef(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);


  const triggerPanic = useCallback(() => {
    // Prevent double-triggers within 500ms
    const now = Date.now();
    if (now - lastActivatedAtRef.current < 500) return;

    lastActivatedAtRef.current = now;

    // Visual feedback only
    setShowFeedback(true);
    setTimeout(() => setShowFeedback(false), 300);

    // Haptic feedback (non-blocking)
    try {
      if ("vibrate" in navigator) {
        navigator.vibrate([100, 50, 100]);
      }
    } catch {
      // Ignore vibration errors
    }

    // Brief toast to confirm touch was detected
    toast('SOS: confirmar', {
      duration: 1500,
      icon: '🆘',
    });

    // Show confirmation dialog on next tick to avoid the same click dismissing it immediately (mobile/desktop)
    window.setTimeout(() => {
      setShowConfirmation(true);
    }, 0);
  }, []);

  const handleConfirm = useCallback(() => {
    // Close dialog first to prevent any blocking
    setShowConfirmation(false);

    // Use setTimeout to ensure dialog closes before other operations
    setTimeout(() => {
      // Play urgent sound (non-blocking)
      try {
        playUrgentSound();
      } catch {
        // Ignore sound errors
      }

      // Vibrate on confirm (non-blocking)
      try {
        if ("vibrate" in navigator) {
          navigator.vibrate([200, 100, 200]);
        }
      } catch {
        // Ignore vibration errors
      }

      // Open panic options dialog
      onPanicClick();
    }, 50);
  }, [onPanicClick]);

  const handleCancel = useCallback(() => {
    setShowConfirmation(false);
  }, []);

  // Open on pointer-up to avoid the overlay capturing the same gesture and instantly dismissing on mobile
  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();

      // Prevent the follow-up click from re-firing
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 400);

      triggerPanic();
    },
    [triggerPanic],
  );

  // Fallback click handler (older browsers / keyboard)
  const handleClick = useCallback(
    (_e: React.MouseEvent<HTMLButtonElement>) => {
      if (suppressClickRef.current) return;
      triggerPanic();
    },
    [triggerPanic],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        triggerPanic();
      }
    },
    [triggerPanic],
  );

  return (
    <>
      <header className="app-header">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <MatsLogo size={36} showText className="min-w-0" />

          {/* Wake Lock Status Chip */}
          {wakeLockStatus && (
            <div
              className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium transition-colors ${
                wakeLockStatus.isActive
                  ? 'bg-safe/20 text-safe border border-safe/30'
                  : wakeLockStatus.isSupported
                    ? 'bg-warning/20 text-warning border border-warning/30'
                    : 'bg-muted text-muted-foreground border border-border'
              }`}
              title={wakeLockStatus.error || (wakeLockStatus.isActive ? 'Pantalla activa' : 'Pantalla puede apagarse')}
            >
              {wakeLockStatus.isActive ? (
                <Sun className="w-3 h-3" />
              ) : (
                <SunDim className="w-3 h-3" />
              )}
              <span className="hidden xs:inline">{wakeLockStatus.isActive ? 'ON' : 'OFF'}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Emergency Stream Button - Live Recording */}
          <EmergencyStreamButton />
          
          {/* Notifications bell */}
          <NotificationsBell />
          
          <button
            onPointerUp={handlePointerUp}
            onClick={handleClick}
            onKeyDown={handleKeyDown}
            className="relative flex items-center gap-2 px-5 py-3 rounded-full bg-gradient-to-r from-panic via-red-500 to-red-600 text-white touch-manipulation select-none active:scale-90 transition-all hover:scale-105 animate-sos-glow"
            aria-label="Botón de pánico - SOS"
            type="button"
            style={{
              WebkitTapHighlightColor: "transparent",
              touchAction: "manipulation",
              userSelect: "none",
              WebkitUserSelect: "none",
            }}
          >
            <AlertTriangle className="w-5 h-5 pointer-events-none animate-pulse" />
            <span className="font-extrabold text-sm tracking-wider pointer-events-none">SOS</span>

            {/* Outer pulsing ring */}
            <span className="absolute -inset-1 rounded-full border-2 border-red-400/60 animate-ping opacity-30 pointer-events-none" />
            {/* Inner breathing glow */}
            <span className="absolute inset-0 rounded-full bg-white/10 animate-pulse pointer-events-none" />

            {/* Visual feedback overlay */}
            {showFeedback && (
              <span className="absolute inset-0 rounded-full bg-white/40 pointer-events-none animate-pulse" />
            )}
          </button>
        </div>
      </header>

      {/* Confirmation Dialog */}
      <AlertDialog open={showConfirmation} onOpenChange={setShowConfirmation}>
        <AlertDialogContent className="max-w-sm">
          <AlertDialogHeader>
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-panic/20 flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-panic" />
              </div>
            </div>
            <AlertDialogTitle className="text-center text-xl">
              ¿Necesitas ayuda de emergencia?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-center">
              Esto alertará a la comunidad con tu ubicación GPS.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-col">
            <AlertDialogAction
              onClick={handleConfirm}
              className="w-full bg-panic hover:bg-panic/90 text-white font-bold py-3"
            >
              <Phone className="w-4 h-4 mr-2" />
              Sí, necesito ayuda
            </AlertDialogAction>
            <AlertDialogCancel onClick={handleCancel} className="w-full">
              Cancelar
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>


    </>
  );
};

export default AppHeader;
