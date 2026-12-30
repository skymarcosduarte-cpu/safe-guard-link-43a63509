import { describe, expect, it, vi } from 'vitest';
import { buildPanicEvent } from './panicEvent';
import { shouldSyncLocation } from './tripTracking';

vi.mock('@/integrations/supabase/client', () => ({ supabase: {} }));

describe('ubicación', () => {
  it('no se guarda si no hay un viaje activo', () => {
    expect(shouldSyncLocation({ hasActiveTrip: false, msSinceLastSync: null, metersSinceLastSync: null })).toBe(false);
    expect(shouldSyncLocation({ hasActiveTrip: false, msSinceLastSync: 600_000, metersSinceLastSync: 5_000 })).toBe(false);
  });

  it('se guarda durante un viaje activo', () => {
    expect(shouldSyncLocation({ hasActiveTrip: true, msSinceLastSync: null, metersSinceLastSync: null })).toBe(true);
    expect(shouldSyncLocation({ hasActiveTrip: true, msSinceLastSync: 20_000, metersSinceLastSync: 200 })).toBe(true);
  });

  it('un SOS incluye su ubicación aunque no haya viaje', () => {
    expect(buildPanicEvent('user-1', { type: 'BOMBEROS', lat: 19.43, lng: -99.13 })).toMatchObject({
      user_id: 'user-1', panic_type: 'BOMBEROS', lat: 19.43, lng: -99.13, resolved: false,
    });
  });
});
