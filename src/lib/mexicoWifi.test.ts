import { describe, expect, it } from 'vitest';
import { normalizeNuevoLeonWifi, normalizeCfeWifi, WIFI_NL_SOURCE } from './mexicoWifi';
import { mergeWifiPoints, wifiCoverage } from './cdmxWifi';

const date = '2026-11-15T17:55:00Z';
const nl = { SITIO: 'DIF APODACA', MUNICIPIO: 'APODACA', ESTADO: 'NUEVO LEON', LATITUD: '25.81551911', LONGITUD: '-100.2627662' };
const cfe = { inmueble_nombre: 'Plaza pública', entidad: 'Yucatán', municipio: 'Mérida', latitud: '20.97', longitud: '-89.62', status: 'Habilitado' };

describe('Mexico free Internet official catalogs', () => {
  it('retains Nuevo León official coordinates, source and consultation independently', () => {
    expect(normalizeNuevoLeonWifi([nl], date)[0]).toMatchObject({ lat: 25.81551911, lng: -100.2627662, state: 'Nuevo León', source: WIFI_NL_SOURCE, retrievedAt: date, sourceUpdatedAt: '2025-10-06T16:31:11.910874Z' });
  });
  it('rejects the official Nuevo León record incorrectly located in Morelos', () => {
    expect(normalizeNuevoLeonWifi([{ ...nl, LATITUD: '18.94918443', LONGITUD: '-99.49517788' }], date)).toEqual([]);
  });
  it('deduplicates colocated official access points', () => {
    expect(normalizeNuevoLeonWifi([nl, { ...nl, SITIO: 'Otro AP' }], date)).toHaveLength(1);
  });
  it('supports valid enabled points beyond CDMX', () => {
    expect(normalizeCfeWifi([cfe], date)[0]).toMatchObject({ state: 'Yucatán', municipality: 'Mérida', lat: 20.97, lng: -89.62 });
  });
  it('excludes faults, inactive and unspecified CFE statuses', () => {
    expect(normalizeCfeWifi(['Falla', 'Inactivo', '', 'Baja'].map(status => ({ ...cfe, status })), date)).toEqual([]);
  });
  it('rejects invalid or out-of-country official coordinates', () => {
    expect(normalizeCfeWifi([{ ...cfe, latitud: '' }, { ...cfe, longitud: NaN }, { ...cfe, latitud: 40 }], date)).toEqual([]);
  });
  it('reports only represented states without claiming complete national coverage', () => {
    const points = mergeWifiPoints([normalizeNuevoLeonWifi([nl], date), normalizeCfeWifi([cfe], date)]);
    expect(wifiCoverage(points)).toBe('Nuevo León, Yucatán · cobertura parcial de México');
  });
});