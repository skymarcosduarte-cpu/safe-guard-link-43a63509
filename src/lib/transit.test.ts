import { describe, expect, it } from 'vitest';
import {
  buildTransitTypeFields,
  getTransitTypeEmoji,
  isGroundTransitType,
  TRANSIT_TYPE_OPTIONS,
  type TransitTypeFormFields,
} from './transit';
import type { TransitType } from '@/types';

const form: TransitTypeFormFields = {
  origin: 'Central del Norte',
  destination: 'Central de Guadalajara',
  plates: ' abc-123 ',
  companions: 'María',
  vehicleType: 'De lujo',
  airline: 'ADO',
  flightNumber: 'Y4-123',
  departureAirport: 'MEX',
  arrivalAirport: 'GDL',
};

describe('Transit vehicle types', () => {
  it('offers the six requested modes with distinct icons', () => {
    expect(TRANSIT_TYPE_OPTIONS.map((option) => option.value)).toEqual([
      'ROAD', 'FLIGHT', 'HELICOPTER', 'BICYCLE', 'MOTORCYCLE', 'BUS',
    ]);
    expect(new Set(TRANSIT_TYPE_OPTIONS.map((option) => option.emoji)).size).toBe(6);
  });

  it('stores the bus company and keeps its plates', () => {
    const fields = buildTransitTypeFields('BUS', form);
    expect(fields.airline).toBe('ADO');
    expect(fields.plates).toBe('ABC-123');
    expect(fields.origin).toBe('Central del Norte');
    expect(fields.destination).toBe('Central de Guadalajara');
    expect(fields.flight_number).toBeNull();
    expect(fields.departure_airport).toBeNull();
  });

  it.each(['ROAD', 'BICYCLE', 'MOTORCYCLE', 'BUS'] as TransitType[])(
    'treats %s as a ground trip with map origin and destination',
    (type) => {
      expect(isGroundTransitType(type)).toBe(true);
      expect(getTransitTypeEmoji(type)).not.toBe('✈️');
      expect(buildTransitTypeFields(type, form).origin).toBe('Central del Norte');
    },
  );
});
