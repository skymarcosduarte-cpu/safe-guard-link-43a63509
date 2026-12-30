// Guarda la ubicación en el servidor únicamente mientras hay un viaje activo.
import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { upsertUserLocation } from '@/lib/locationSync';
import { refreshActiveTrip, shouldSyncLocation, useHasActiveTrip } from '@/lib/tripTracking';
import { calculateDistance } from './useLocation';

const BACKUP_READ_INTERVAL_MS = 30_000;

export function useBackgroundLocation(userId?: string) {
  const hasActiveTrip = useHasActiveTrip();

  // Al abrir la app o volver a ella, comprobar si hay un viaje activo.
  useEffect(() => {
    if (!userId) return;
    const refresh = () => {
      if (document.visibilityState === 'visible') void refreshActiveTrip(userId);
    };
    refresh();
    document.addEventListener('visibilitychange', refresh);
    return () => document.removeEventListener('visibilitychange', refresh);
  }, [userId]);

  useEffect(() => {
    if (!userId || !hasActiveTrip || !navigator.geolocation) return;

    let last: { lat: number; lng: number; at: number } | null = null;
    let stopped = false;
    let pendingSave: Promise<unknown> | null = null;

    const onPosition = async ({ coords }: GeolocationPosition) => {
      if (stopped || pendingSave) return;
      const now = Date.now();
      const sync = shouldSyncLocation({
        hasActiveTrip: true,
        msSinceLastSync: last ? now - last.at : null,
        metersSinceLastSync: last
          ? calculateDistance(last.lat, last.lng, coords.latitude, coords.longitude) * 1000
          : null,
      });
      if (!sync) return;

      const save = upsertUserLocation({
        lat: coords.latitude,
        lng: coords.longitude,
        accuracy: coords.accuracy,
        heading: coords.heading,
        speed: coords.speed,
      });
      pendingSave = save;
      const { ok } = await save.finally(() => { pendingSave = null; });
      if (ok) last = { lat: coords.latitude, lng: coords.longitude, at: now };
    };
    const onError = (error: GeolocationPositionError) =>
      console.warn('[BackgroundLocation] GPS:', error.message);
    const options = { enableHighAccuracy: true, timeout: 30_000, maximumAge: 5_000 };

    const watchId = navigator.geolocation.watchPosition(onPosition, onError, options);
    // En iPhone watchPosition puede dejar de emitir; esta lectura es el respaldo.
    const backup = setInterval(
      () => navigator.geolocation.getCurrentPosition(onPosition, onError, options),
      BACKUP_READ_INTERVAL_MS,
    );

    return () => {
      stopped = true;
      navigator.geolocation.clearWatch(watchId);
      clearInterval(backup);
      // El viaje terminó: ocultar la ubicación después de cualquier guardado en curso.
      void (async () => {
        await pendingSave?.catch(() => undefined);
        const { error } = await supabase
          .from('user_locations')
          .update({ is_online: false })
          .eq('user_id', userId);
        if (error) console.warn('[BackgroundLocation] No se pudo ocultar la ubicación:', error.message);
      })();
    };
  }, [userId, hasActiveTrip]);
}
