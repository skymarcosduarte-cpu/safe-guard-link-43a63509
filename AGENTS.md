# Architecture rules

- The in-app adult CPR metronome uses Web Audio look-ahead scheduling at a fixed guideline-compatible rate; stop and release audio on navigation, interruption or backgrounding so visual feedback never implies a suspended rhythm is active.

- Automatic update checks run on entry and foreground, but reload at most once per current/target version pair per session and preserve the URL, preventing loops when a newer bundle is not yet available.
- CDMX advisories are fetched through an authenticated edge function with bounded parallel RSS requests; publication times and consultation times remain separate and news reports never imply verified live conditions.

- During session initialization, render Home instead of a logo splash; mount protected screens and global emergency actions only after authentication and profile checks finish.

- `public/sw.js` is a kill-switch worker: the app registers no app-shell service worker, and old home-screen installs must evict their stale worker and caches.

- User location is written to the server only while the user has an active trip (`src/lib/tripTracking.ts`) or as part of an SOS, to protect privacy and keep database load low; `user_locations.is_online` therefore never means "app open", so member notices select recipients from `profiles`.
- No scheduled job may run more often than every 5 minutes and no screen may poll faster than 30 seconds without the owner's approval, because the database runs on the smallest instance.
