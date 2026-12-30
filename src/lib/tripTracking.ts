// La ubicación sólo se guarda en el servidor mientras el usuario tiene un viaje activo.
import { useSyncExternalStore } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const MIN_SYNC_INTERVAL_MS = 15_000;
export const MAX_SYNC_INTERVAL_MS = 60_000;
export const MIN_SYNC_DISTANCE_METERS = 15;

/** Decide si una lectura de GPS debe guardarse en el servidor. */
export function shouldSyncLocation(input: {
  hasActiveTrip: boolean;
  msSinceLastSync: number | null;
  metersSinceLastSync: number | null;
}): boolean {
  if (!input.hasActiveTrip) return false;
  if (input.msSinceLastSync === null || input.metersSinceLastSync === null) return true;
  if (input.msSinceLastSync < MIN_SYNC_INTERVAL_MS) return false;
  return (
    input.metersSinceLastSync >= MIN_SYNC_DISTANCE_METERS ||
    input.msSinceLastSync >= MAX_SYNC_INTERVAL_MS
  );
}

let activeTrip = false;
const listeners = new Set<() => void>();

export const hasActiveTrip = () => activeTrip;

export function setHasActiveTrip(value: boolean) {
  if (activeTrip === value) return;
  activeTrip = value;
  listeners.forEach((listener) => listener());
}

/** Consulta si el usuario tiene un viaje activo. Si falla la red conserva el último estado. */
export async function refreshActiveTrip(userId: string) {
  const { data, error } = await supabase
    .from('transit_trips')
    .select('id')
    .eq('user_id', userId)
    .eq('status', 'ACTIVE')
    .limit(1);
  if (error) {
    console.warn('[tripTracking] No se pudo consultar el viaje activo:', error.message);
    return;
  }
  setHasActiveTrip(data.length > 0);
}

export function useHasActiveTrip() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    hasActiveTrip,
  );
}
