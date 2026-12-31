# T10 · PWA, Offline & Storage — W821–W880

## Installability & manifest

W821 · Installability requires HTTPS (or localhost) and a valid linked Web App Manifest; as of 2025 Chrome/Edge no longer require a service worker merely to surface the install prompt, but you MUST register one if offline or push is in scope.
W822 · Validate installability with Lighthouse/DevTools Application panel — never hand-assert it.
W823 · Manifest minimums: `name`, `short_name`, `start_url`, `scope`, `display`, `background_color`, `theme_color`, and icons (192 + 512 maskable).
W824 · `scope` must contain `start_url`; if the app lives at `/studysaathi/`, scope is `/studysaathi/` and start_url `./` — a scope mismatch silently breaks install. SS: verify scope in `manifest.webmanifest`.
W825 · `display: standalone` for app-like; `fullscreen` only if you need immersive (SS: Focus zen mode could use `display_override`).
W826 · `background_color` is the splash colour — match the app's base surface so launch has no flash.
W827 · `theme_color` should follow the active palette; update the `<meta name="theme-color">` dynamically on theme change.
W828 · Maskable icons need a safe zone (inner 80% circle) — artwork touching the edge gets cropped into a blob.
W829 · Provide `monochrome` icon purpose for Android themed icons.
W830 · iOS/Safari has NO `beforeinstallprompt` and no automatic install prompt — you MUST provide in-app guidance ("Share → Add to Home Screen"). SS: install-help card for iOS users.
W831 · iOS PWAs: Background Sync / Periodic Background Sync unavailable — queue writes locally and flush on next foreground.
W832 · iOS storage is constrained and evictable: script-writable storage (Cache, IndexedDB) can be evicted after ~7 days of non-use. Treat all client storage as a cache, never as the source of truth.
W833 · Because of W832, an explicit Export/Import backup is the ONLY real durability path for an offline-only app. SS: Settings Backup export/Import JSON ✅ — make it prominent, not buried.
W834 · Request notification permission from a user gesture AFTER home-screen install, not on first page load.
W835 · Don't add a service worker for its own sake if installability isn't a requirement (YAGNI) — but for StudySaathi offline IS the requirement.

## Service worker lifecycle

W836 · The browser fires `install` the first time it sees a byte-different SW file for that scope; an update check is triggered by a navigation to an in-scope page or by functional events (push/sync) unless a check happened in the last 24h.
W837 · `install` fails entirely if any URL in `cache.addAll` returns non-2xx — one missing asset bricks the whole update. SS: keep the precache list minimal and verified.
W838 · Most browsers (Chrome 68+) ignore HTTP caching headers when checking the registered SW script; imported scripts still respect them unless `updateViaCache: 'none'`.
W839 · New worker WAITS until the old one controls zero clients; clients overlap during a refresh, so a plain reload does NOT release it.
W840 · `skipWaiting()` unconditionally in `install` is dangerous in long-lived sessions — the running page's JS may expect the old cache layout. Run it on user consent.
W841 · The consent pattern: page detects `reg.waiting`, shows an "Update ready" button → `postMessage({type:'SKIP_WAITING'})` → SW calls `self.skipWaiting()` → page listens for `controllerchange` and reloads.
W842 · `clients.claim()` takes control of pages that loaded without a worker — useful on first install only.
W843 · Register with `navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })` at a STABLE URL (never a per-release filename).
W844 · Call `registration.update()` when the app becomes visible — a long-lived SPA may not navigate for days, so it never checks.
W845 · Keep old hashed assets on the server for a release or two so open tabs can still fetch them.
W846 · Catch lazy-chunk load errors and offer a reload rather than leaving a blank screen.
W847 · In tests, wait for STATES (`reg.waiting`, `reg.active.state === 'activated'`), not for time.
W848 · Version cache names (`ss-v42-1`) and delete old caches in `activate` — `cleanupOutdatedCaches()` in Workbox does this for you.
W849 · `caches.match()` searches every cache in creation order, so an older cache can answer first if you forgot to delete it.
W850 · The "PWA update trap": installed users stay on an old release until a next-navigation update cycle. Mitigate with the update prompt (W841) + a visible version string in Settings. SS: users reported exactly this on v38→v41.

## Caching strategies

W851 · Choose a strategy per resource class — do NOT apply one globally.
W852 · Class map: hashed static assets → Cache-First; HTML/app shell → Network-First; API list JSON → Stale-While-Revalidate; transactions/balances → Network-Only; user-uploaded images → Cache-First with TTL; analytics → Network-Only; search/autocomplete → SWR.
W853 · Cache-First pitfall: using it for a stable URL whose content changes (non-hashed `/css/site.css`) means it never refreshes unless you bump the cache name. SS: our `index.html` is a stable URL — Network-First (or cache-with-version-bump) is correct, and we bump the cache name per release ✅.
W854 · Network-First needs a TIMEOUT: wrap fetch in `Promise.race` against a timer (or `AbortSignal.timeout()`) and treat timeout as a miss — otherwise a captive portal/dead Wi-Fi makes the user stare at a spinner.
W855 · SWR shape: `cached || (await networkPromise)`, with `event.waitUntil(networkPromise)` so the worker isn't killed before the cache write completes.
W856 · A `Response` body is a stream readable ONCE — `clone()` before `cache.put()`, or Chromium throws `Failed to execute 'put' on 'Cache': Response body is already used`.
W857 · `fetch()` only rejects on NETWORK failure — a 404/500 resolves normally. Always check `response.ok` before `cache.put()`, or you cache error pages.
W858 · `CacheableResponsePlugin({statuses:[0,200]})` handles opaque cross-origin responses; opaque bodies can't be read, so SWR can't update them.
W859 · Only handle request types you have a strategy for, and typically GET only. If `respondWith()` rejects, the browser shows a network error even where a fallback would have worked.
W860 · Don't block on slow operations inside `respondWith()`; use `event.waitUntil()` for cache writes that can finish after the response returns.
W861 · Never cache authenticated/user-specific responses under a generic key — that's a cross-user data leak. If you must, key the cache by user ID.
W862 · Don't cache POST responses.
W863 · `caches` is only exposed in secure contexts (HTTPS/localhost); a page over plain HTTP has no `navigator.serviceWorker.register()` either. Feature-detect and degrade to Network-Only.
W864 · Cross-origin SW scope needs a `Service-Worker-Allowed` header.
W865 · For an app shell that is one big HTML file, precache exactly: `./`, `./index.html`, `./manifest.webmanifest`, `./sw.js` (not cached), and the icon PNGs. Everything else is runtime.
W866 · Offline fallback page/asset for navigations that miss the cache.
W867 · Symptom "users see stale data for days": runtime cache TTL too long or no cache-name bump on a breaking change.
W868 · Prefer a maintained library (Workbox) over hand-rolled fetch handlers unless the surface is trivial — it's a trade for correctness on range requests and opaque responses, not a mandate. SS: our surface IS trivial (5 URLs) → hand-rolled is justified, but the `clone()`/`ok`/timeout rules still apply.

## Client storage & data integrity

W869 · Storage choice: localStorage for small sync key/value (<5 MB, blocks main thread); IndexedDB for structured/large data and async access; Cache API only for HTTP responses.
W870 · localStorage is synchronous — big writes block the main thread; batch and debounce.
W871 · Always version your data key (`StudySaathi.v1`) and store an internal `schema` number. SS: schema 6 frozen ✅.
W872 · Migrations must be exact-key tolerant: read old shape, fill defaults, write new shape, and never throw on an unexpected field. SS: v37 exact-key failure → `ss-uigen37` lesson.
W873 · New persistence should go to SEPARATE keys rather than mutating a frozen schema — that's the SS rule and it's the correct general pattern for shipped local-first apps.
W874 · Validate on read as well as write: a corrupted/hand-edited store must degrade to defaults, not crash boot. SS: `save()` validates sessions strictly ✅.
W875 · Wrap all storage access in try/catch — Safari private mode and quota-exceeded both throw on write.
W876 · Quota handling: catch `QuotaExceededError`, prune the oldest/least-valuable data, retry once, then tell the user and offer export.
W877 · Provide export/import (JSON) as the migration path between origins/devices — data is origin-scoped (preview ≠ github.io ≠ device).
W878 · Export files must be self-describing (version, schema, exportedAt) and import must refuse incompatible versions with a clear message.
W879 · No cloud by design = user data never leaves the device; state that in the UI (trust) and keep it true (no analytics beacons).
W880 · Storage review question set: keys versioned? migrations exact-key tolerant? reads validated? writes debounced? quota handled? export/import tested round-trip? iOS 7-day eviction survivable via backup prompt?
