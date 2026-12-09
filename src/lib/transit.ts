import type { TransitType } from '@/types';

export const TRANSIT_TYPE_OPTIONS: ReadonlyArray<{
  value: TransitType;
  label: string;
  emoji: string;
}> = [
  { value: 'ROAD', label: 'Auto', emoji: '🚗' },
  { value: 'FLIGHT', label: 'Avión', emoji: '✈️' },
  { value: 'HELICOPTER', label: 'Helicóptero', emoji: '🚁' },
  { value: 'BICYCLE', label: 'Bicicleta', emoji: '🚲' },
  { value: 'MOTORCYCLE', label: 'Moto', emoji: '🏍️' },
  { value: 'BUS', label: 'Autobús', emoji: '🚌' },
];

export const isGroundTransitType = (type: string | null | undefined) =>
  type === 'ROAD' || type === 'BICYCLE' || type === 'MOTORCYCLE' || type === 'BUS';

export const isAirTransitType = (type: string | null | undefined) =>
  type === 'FLIGHT' || type === 'HELICOPTER';

export const getTransitTypeLabel = (type: string | null | undefined) =>
  TRANSIT_TYPE_OPTIONS.find((option) => option.value === type)?.label || 'Vehículo';

export const getTransitTypeEmoji = (type: string | null | undefined) =>
  TRANSIT_TYPE_OPTIONS.find((option) => option.value === type)?.emoji || '🚗';

export interface TransitTypeFormFields {
  origin: string;
  destination: string;
  plates: string;
  companions: string;
  vehicleType: string;
  airline: string;
  flightNumber: string;
  departureAirport: string;
  arrivalAirport: string;
}

const optionalText = (value: string) => value.trim() || null;

/** Fields stored for each mode. Bus companies use the existing airline column. */
export const buildTransitTypeFields = (type: TransitType, form: TransitTypeFormFields) => {
  const ground = isGroundTransitType(type);
  const air = isAirTransitType(type);

  return {
    origin: ground ? form.origin.trim() : form.departureAirport.trim(),
    destination: ground ? form.destination.trim() : form.arrivalAirport.trim(),
    plates: ground || type === 'FLIGHT' ? optionalText(form.plates)?.toUpperCase() || null : null,
    companions: optionalText(form.companions),
    vehicle_type: ground ? optionalText(form.vehicleType) : null,
    airline: air || type === 'BUS' ? optionalText(form.airline) : null,
    flight_number: air ? optionalText(form.flightNumber) : null,
    departure_airport: air ? optionalText(form.departureAirport) : null,
    arrival_airport: air ? optionalText(form.arrivalAirport) : null,
  };
};
