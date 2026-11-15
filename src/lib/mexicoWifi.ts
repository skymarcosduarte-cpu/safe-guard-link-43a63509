import type { WifiPoint } from './cdmxWifi';

export const WIFI_NL_SOURCE = 'https://catalogodatos.nl.gob.mx/dataset/e6d1d7af-eafa-418f-97f2-984e337e1c9a/resource/eac1299d-7683-44e8-8176-d1279373b174/download/sitios_internet_gratuitos_conectatenl-2025.csv';
export const WIFI_CFE_SOURCE = 'https://www.datos.gob.mx/dataset/puntos_acceso_internet_gratuitos_habilitados_paig';
export const WIFI_CFE_API = 'https://www.datos.gob.mx/api/3/action/package_show?id=puntos_acceso_internet_gratuitos_habilitados_paig';

type RecordRow = Record<string, unknown>;
const text = (v: unknown) => String(v ?? '').trim();
const folded = (v: unknown) => text(v).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function normalizeNuevoLeonWifi(rows: RecordRow[], retrievedAt: string): WifiPoint[] {
  const seen = new Set<string>();
  return rows.flatMap(row => {
    const lat = Number(row.LATITUD), lng = Number(row.LONGITUD);
    const name = text(row.SITIO), municipality = text(row.MUNICIPIO);
    // Reject the source's erroneous Morelos location rather than relocate it to Nuevo León.
    if (!name || !municipality || folded(row.ESTADO) !== 'nuevo leon' ||
        !Number.isFinite(lat) || !Number.isFinite(lng) || lat < 23 || lat > 28 || lng < -102 || lng > -98) return [];
    const key = `${lat},${lng}`;
    if (seen.has(key)) return [];
    seen.add(key);
    return [{ id: 3000000 + seen.size, name, lat, lng, state: 'Nuevo León', municipality, borough: municipality,
      address: [row.CALLE, row.NUMERO, row.COLONIA, row.CODIGO_POSTAL].map(text).filter(v => v && v !== 'SIN DATOS').join(', '),
      reportedStatus: 'Registro oficial; disponibilidad no confirmada en tiempo real',
      source: WIFI_NL_SOURCE, sourceLabel: 'Gobierno de Nuevo León · ConéctateNL',
      sourceUpdatedAt: '2025-10-06T16:31:11.910874Z', retrievedAt }];
  });
}

export function normalizeCfeWifi(rows: RecordRow[], retrievedAt: string, sourceUpdatedAt?: string): WifiPoint[] {
  const seen = new Set<string>();
  return rows.flatMap(row => {
    const lat = Number(row.latitud), lng = Number(row.longitud);
    const status = folded(row.status);
    const state = text(row.entidad), municipality = text(row.municipio);
    // An unspecified or inactive status is not evidence of a free enabled access point.
    if (!['activo', 'activa', 'habilitado', 'habilitada', 'en operacion', 'operando', 'operativo', 'operativa'].includes(status) ||
        !state || !municipality || !Number.isFinite(lat) || !Number.isFinite(lng) ||
        lat < 14.5 || lat > 32.8 || lng < -118.5 || lng > -86.5) return [];
    const key = `${lat},${lng}`;
    if (seen.has(key)) return [];
    seen.add(key);
    return [{ id: 4000000 + seen.size, name: text(row.inmueble_nombre) || text(row.nombre) || text(row.id_punto) || 'Internet gratuito',
      lat, lng, state, municipality, borough: municipality, address: text(row.localidad),
      reportedStatus: 'Habilitado en el registro de CFE; disponibilidad no confirmada en tiempo real',
      source: WIFI_CFE_SOURCE, sourceLabel: 'CFE · Puntos de acceso a Internet gratuitos habilitados', sourceUpdatedAt, retrievedAt }];
  });
}