import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Toaster } from '@/components/ui/toaster';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ActiveAlertBanner } from '@/components/ActiveAlertBanner';
import { AppErrorBoundary } from '@/components/AppErrorBoundary';
import { AppHeader } from '@/components/AppHeader';
import { BottomNavigation, type TabId } from '@/components/BottomNavigation';
import { EmergencyAlertOverlay } from '@/components/EmergencyAlertOverlay';
import { FloatingHelpButton } from '@/components/FloatingHelpButton';
import { InstallPrompt } from '@/components/InstallPrompt';
import { PanicButton } from '@/components/PanicButton';
import { PanicResponseBanner } from '@/components/PanicResponseBanner';
import { ResponderComingOverlay } from '@/components/ResponderComingOverlay';
import { ScreenSkeleton, type SkeletonVariant } from '@/components/ScreenSkeletons';
import { TravelerLocationDialog } from '@/components/TravelerLocationDialog';
import { TripSafetyCheckDialog } from '@/components/TripSafetyCheckDialog';
import { UIIssueReportPrompt } from '@/components/UIIssueReportPrompt';
import { UpdateIndicator, UpdatePrompt } from '@/components/UpdatePrompt';
import { useAppLifecycle } from '@/hooks/useAppLifecycle';
import { useAuth } from '@/hooks/useAuth';
import { useAutoArrivalDetection } from '@/hooks/useAutoArrivalDetection';
import { useAutoUpdate } from '@/hooks/useAutoUpdate';
import { useBackgroundLocation } from '@/hooks/useBackgroundLocation';
import { useDelayedTripChecker } from '@/hooks/useDelayedTripChecker';
import { useEmergencyNotification } from '@/hooks/useEmergencyNotification';
import { useInactiveDelayedTripsAlert } from '@/hooks/useInactiveDelayedTripsAlert';
import { useIOSKeyboardFix } from '@/hooks/useIOSKeyboardFix';
import { useMyPanicResponders } from '@/hooks/useMyPanicResponders';
import { useOverdueTrips } from '@/hooks/useOverdueTrips';
import { usePanicAlerts, type PanicAlert } from '@/hooks/usePanicAlerts';
import { usePanicResponse } from '@/hooks/usePanicResponse';
import { UIIssueDetectorProvider, useUIIssueContext } from '@/hooks/useUIIssueDetector';
import { useAutoWakeLock } from '@/hooks/useWakeLock';
import { supabase } from '@/integrations/supabase/client';
import { diagLog } from '@/lib/diagnosticLogger';
import { buildPanicEvent } from '@/lib/panicEvent';
import { AuthGate } from '@/pages/AuthGate';
import { HomeScreen } from '@/pages/HomeScreen';
import type { PanicType } from '@/types';

// Las pantallas pesadas se cargan aparte para que Inicio aparezca de inmediato.
const loadTransitScreen = () => import('@/pages/TransitScreen');
const loadResourcesScreen = () => import('@/pages/ResourcesScreen');
const loadSettingsScreen = () => import('@/pages/SettingsScreen');
const TransitScreen = lazy(() => loadTransitScreen().then((m) => ({ default: m.TransitScreen })));
const ResourcesScreen = lazy(loadResourcesScreen);
const SettingsScreen = lazy(() => loadSettingsScreen().then((m) => ({ default: m.SettingsScreen })));

const InstallPage = lazy(() => import('@/pages/InstallPage'));
const SharedTripPage = lazy(() => import('@/pages/SharedTripPage'));
const StepByStepGuidePage = lazy(() => import('@/pages/StepByStepGuidePage'));
const ResetPasswordPage = lazy(() => import('@/pages/ResetPasswordPage'));
const AppInfoPage = lazy(() => import('@/pages/AppInfoPage'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, gcTime: 30 * 60_000, refetchOnWindowFocus: false, retry: 1 },
  },
});

/** Descarga las pantallas secundarias cuando el teléfono está desocupado. */
function useIdleChunkPrefetch() {
  useEffect(() => {
    const id = window.setTimeout(() => {
      [loadTransitScreen, loadResourcesScreen, loadSettingsScreen].forEach((load) => {
        load().catch(() => {});
      });
    }, 2000);
    return () => window.clearTimeout(id);
  }, []);
}

async function callAlertFunction(name: string, body: Record<string, unknown>) {
  const { error } = await supabase.functions.invoke(name, { body });
  if (error) console.warn(`[SOS] ${name}:`, error.message);
  return !error;
}

function AppContent() {
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const { user, profile, role, loading, signOut, refetchProfile } = useAuth();

  useEffect(() => {
    diagLog.sessionStart();
  }, []);
  useAutoUpdate();

  // Inicio aparece mientras se revisa la sesión; lo protegido espera al perfil.
  if (loading) {
    return (
      <div className="h-dvh overflow-y-auto bg-background">
        <HomeScreen onNavigate={setActiveTab} />
      </div>
    );
  }

  // AppContent y AuthGate usan instancias separadas de useAuth(); onAuthComplete las sincroniza.
  if (!user || !profile) return <AuthGate onAuthComplete={refetchProfile} />;

  return (
    <AuthenticatedApp
      userId={user.id}
      isRescatista={role === 'SOS_ACTIVO'}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      onLogout={signOut}
    />
  );
}

interface AuthenticatedAppProps {
  userId: string;
  isRescatista: boolean;
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  onLogout: () => void;
}

function AuthenticatedApp({ userId, isRescatista, activeTab, setActiveTab, onLogout }: AuthenticatedAppProps) {
  const [panicOpen, setPanicOpen] = useState(false);
  const [showDirectory, setShowDirectory] = useState(false);
  const [alertRefreshTrigger, setAlertRefreshTrigger] = useState(0);

  useIOSKeyboardFix();
  useAppLifecycle();
  useIdleChunkPrefetch();
  const wakeLockStatus = useAutoWakeLock(true);

  // Viajes
  useBackgroundLocation(userId);
  useAutoArrivalDetection();
  useDelayedTripChecker();
  const { overdueTrip, isUpdating, confirmSafe, confirmArrived, extendEta, dismissDialog } = useOverdueTrips();
  const { pendingInactiveTrip, dismissInactiveTrip } = useInactiveDelayedTripsAlert();

  // SOS
  const { alerts, latestAlert, dismissLatestAlert } = usePanicAlerts(userId);
  const panicResponse = usePanicResponse(userId, isRescatista);
  const { respondersToMyPanics, newResponderAlert, dismissNewResponderAlert } = useMyPanicResponders();
  const { notifyEmergencyContacts } = useEmergencyNotification();

  const { startResponding } = panicResponse;
  const handleRespond = useCallback(async (alert: PanicAlert) => {
    if (await startResponding(alert)) dismissLatestAlert();
  }, [startResponding, dismissLatestAlert]);

  const handlePanicTriggered = useCallback(async (
    type: PanicType, lat: number, lng: number, message?: string, audioUrl?: string, audioDurationMs?: number,
  ) => {
    const toastId = toast.loading('Enviando alerta SOS…');
    const { data, error } = await supabase
      .from('panic_events')
      .insert(buildPanicEvent(userId, { type, lat, lng, message, audioUrl, audioDurationMs }))
      .select('id')
      .single();
    if (error) {
      console.error('[SOS] No se pudo guardar la alerta:', error.message);
      toast.error('La alerta NO se envió', {
        id: toastId,
        description: 'Revisa tu conexión e intenta de nuevo, o llama al 911.',
        duration: 15_000,
      });
      return;
    }

    toast.success('Alerta SOS enviada', {
      id: toastId,
      description: 'Avisamos a quienes tienen la app abierta y a la guardia por correo.',
      duration: 6000,
    });
    setAlertRefreshTrigger((value) => value + 1);
    // Mostrar enseguida los teléfonos de emergencia locales.
    window.setTimeout(() => {
      setShowDirectory(true);
      setActiveTab('resources');
    }, 2000);

    void notifyEmergencyContacts(type, lat, lng, message);
    void callAlertFunction('notify-panic-broadcast', { panicEventId: data.id });
    void callAlertFunction('notify-alert-email', { alertType: 'PANIC', alertId: data.id, panicType: type, message, lat, lng })
      .then((ok) => {
        if (!ok) {
          toast.warning('No se pudo avisar por correo a la guardia', {
            description: 'Tu alerta sí es visible en la app. Llama al 911 si es urgente.',
            duration: 10_000,
          });
        }
      });
  }, [userId, notifyEmergencyContacts, setActiveTab]);

  const goHome = useCallback(() => {
    setShowDirectory(false);
    setActiveTab('home');
  }, [setActiveTab]);

  const renderScreen = () => {
    switch (activeTab) {
      case 'transit':
        return <TransitScreen userRole={isRescatista ? 'SOS_ACTIVO' : 'FAMILIAR'} onGoHome={goHome} />;
      case 'resources':
        return <ResourcesScreen onGoHome={goHome} initialSubView={showDirectory ? 'directory' : undefined} />;
      case 'settings':
        return <SettingsScreen onLogout={onLogout} onGoHome={goHome} />;
      default:
        return (
          <HomeScreen
            onNavigate={setActiveTab}
            alerts={alerts}
            respondingId={panicResponse.activeResponse?.id}
            onRespond={(alert) => void handleRespond(alert)}
          />
        );
    }
  };

  return (
    <div className="flex h-screen h-dvh flex-col overflow-hidden bg-background">
      <AppHeader onPanicClick={() => setPanicOpen(true)} wakeLockStatus={wakeLockStatus} />
      <UpdatePrompt />
      <UpdateIndicator />

      <main className="main-content min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
        <ActiveAlertBanner userId={userId} refreshTrigger={alertRefreshTrigger} responders={respondersToMyPanics} />
        <PanicResponseBanner response={panicResponse} canResolve={isRescatista} />
        <Suspense key={activeTab} fallback={<ScreenSkeleton variant={activeTab as SkeletonVariant} />}>
          <div className="animate-fade-in h-full">{renderScreen()}</div>
        </Suspense>
      </main>

      <BottomNavigation activeTab={activeTab} onTabChange={(tab) => { setShowDirectory(false); setActiveTab(tab); }} />
      <PanicButton isOpen={panicOpen} onOpenChange={setPanicOpen} onPanicTriggered={handlePanicTriggered} />
      <InstallPrompt />
      <FloatingHelpButton />
      <UIIssueReportPromptWrapper />

      <TripSafetyCheckDialog
        trip={overdueTrip}
        onConfirmSafe={confirmSafe}
        onConfirmArrived={confirmArrived}
        onExtendEta={extendEta}
        onDismiss={dismissDialog}
        isUpdating={isUpdating}
      />
      {pendingInactiveTrip && (
        <TravelerLocationDialog isOpen onClose={dismissInactiveTrip} userId={pendingInactiveTrip.userId} />
      )}
      <EmergencyAlertOverlay
        alert={latestAlert}
        responding={panicResponse.busy}
        onDismiss={dismissLatestAlert}
        onRespond={(alert) => void handleRespond(alert)}
      />
      <ResponderComingOverlay
        isVisible={!!newResponderAlert}
        responder={newResponderAlert}
        onDismiss={dismissNewResponderAlert}
      />
    </div>
  );
}

const UIIssueReportPromptWrapper = () => {
  const { detectedIssue, showReportPrompt, dismissPrompt, clearIssue } = useUIIssueContext();
  return (
    <UIIssueReportPrompt issue={detectedIssue} show={showReportPrompt} onDismiss={dismissPrompt} onClear={clearIssue} />
  );
};

const App = () => (
  <AppErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <BrowserRouter>
          <Suspense fallback={<ScreenSkeleton variant="page" />}>
            <Routes>
              <Route path="/install" element={<InstallPage />} />
              <Route path="/descargar" element={<Navigate to="/install" replace />} />
              <Route path="/download" element={<Navigate to="/install" replace />} />
              <Route path="/trip/:shareToken" element={<SharedTripPage />} />
              <Route path="/guia" element={<Navigate to="/guia-paso-a-paso" replace />} />
              <Route path="/guia-paso-a-paso" element={<StepByStepGuidePage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/info" element={<AppInfoPage />} />
              <Route
                path="/"
                element={
                  <UIIssueDetectorProvider>
                    <AppErrorBoundary>
                      <AppContent />
                    </AppErrorBoundary>
                  </UIIssueDetectorProvider>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
        <Toaster />
        <Sonner />
      </TooltipProvider>
    </QueryClientProvider>
  </AppErrorBoundary>
);

export default App;
