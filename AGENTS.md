# Architecture rules

- The in-app adult CPR metronome uses Web Audio look-ahead scheduling at a fixed guideline-compatible rate; stop and release audio on navigation, interruption or backgrounding so visual feedback never implies a suspended rhythm is active.

- The monitoring store normalizes persisted settings through `fixedMonitoringState` so obsolete camera assignments and layouts cannot override the fixed service catalog; audio preferences persist by channel.
- Automatic update checks run on entry and foreground, but reload at most once per current/target version pair per session and preserve the URL, preventing loops when a newer bundle is not yet available.
- CDMX advisories are fetched through an authenticated edge function with bounded parallel RSS requests; publication times and consultation times remain separate and news reports never imply verified live conditions.

- Mass earthquake alerts run server-side from a per-minute scheduled poll of the USGS feed, deduplicated per event in a server-only table, so alerts reach devices in the background without any client being open.
- Home news reuses the cached RSS hook and filters emergency topics client-side; automatic tutorial entry is removed while Settings retains the manual guide, keeping entry fast without changing authentication.
- During session initialization, render Home instead of a logo splash; mount protected screens and global emergency actions only after authentication and profile checks finish.
- Free Wi-Fi map locations use a national normalized multi-source official snapshot refreshed by standalone scripts with independent deadlines and per-source fallback; retain each point's provenance, consultation and publication dates, exclude faults and invalid coordinates, deduplicate colocated access points, derive partial coverage from valid records, and render only viewport markers without live external data queries. Map labels display only the category, never source details or point popups.
- Official Wi-Fi document extracts are imported explicitly into the snapshot with undated/unverified status; reject contradictory place/borough records and preserve this source during routine refreshes to avoid silently losing coverage.

- `public/sw.js` is a kill-switch worker: the app registers no app-shell service worker, and old home-screen installs must evict their stale worker and caches.
