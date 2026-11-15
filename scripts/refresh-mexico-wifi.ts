import { readFile, writeFile } from 'node:fs/promises';
import { parse } from 'csv-parse/sync';
import { mergeWifiPoints, wifiCoverage, type WifiCatalog, type WifiPoint } from '../src/lib/cdmxWifi';
import { normalizeNuevoLeonWifi, normalizeCfeWifi, WIFI_NL_SOURCE, WIFI_CFE_SOURCE, WIFI_CFE_API } from '../src/lib/mexicoWifi';

// No browser scraping or external calls from the map: refresh a validated, self-contained snapshot.
const path = 'public/data/mexico-wifi.json';
const base = JSON.parse(await readFile('public/data/cdmx-wifi.json', 'utf8')) as WifiCatalog;
const previous = await readFile(path, 'utf8').then(s => JSON.parse(s) as WifiCatalog).catch(() => null);
const retrievedAt = new Date().toISOString();
async function download(url: string) {
  const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`Source returned ${response.status}`);
  return response.text();
}
function records(csv: string): Record<string, unknown>[] {
  return parse(csv, { columns: true, bom: true, skip_empty_lines: true, trim: true });
}
const results = await Promise.allSettled([
  download(WIFI_NL_SOURCE).then(s => normalizeNuevoLeonWifi(records(s), retrievedAt)),
  (async () => {
    const metadata = JSON.parse(await download(WIFI_CFE_API));
    if (!metadata.success || metadata.result?.name !== 'puntos_acceso_internet_gratuitos_habilitados_paig') throw new Error('Unverified CFE metadata');
    const resources = metadata.result.resources.filter((r: { format?: string }) => r.format?.toLowerCase() === 'csv');
    if (!resources.length || resources.length > 12) throw new Error('Missing or excessive CFE resources');
    const batches = await Promise.all(resources.map(async (r: { url: string; last_modified?: string }) => {
      const url = new URL(r.url);
      if (url.protocol !== 'https:' || !/(^|\.)(datos\.gob\.mx|cfe\.mx|cfeteit\.mx)$/.test(url.hostname)) throw new Error('Unverified CFE download host');
      return normalizeCfeWifi(records(await download(url.href)), retrievedAt, r.last_modified);
    }));
    return mergeWifiPoints(batches);
  })(),
]);
const sources = [WIFI_NL_SOURCE, WIFI_CFE_SOURCE];
const groups: WifiPoint[][] = results.map((result, i) => {
  if (result.status === 'fulfilled' && result.value.length) return result.value;
  console.warn(`Source unavailable; retain previous data: ${sources[i]}`);
  return previous?.points.filter(p => p.source === sources[i]) ?? [];
});
// Preserve imported CDMX sources and their original consultation dates, even when national sources fail.
const points = mergeWifiPoints([base.points.map(p => ({ ...p, state: 'Ciudad de México' })), ...groups]);
if (!points.length) throw new Error('No valid records; previous snapshot unchanged');
await writeFile(path, JSON.stringify({ source: WIFI_CFE_SOURCE, retrievedAt, coverage: wifiCoverage(points), points } satisfies WifiCatalog));
console.log(`Saved ${points.length} unique sites. ${wifiCoverage(points)}`);