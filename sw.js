const CACHE = 'ss-v43-1';
const PRE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './assets/guru-tutor.png', './assets/skelly-manager.png'];
self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.allSettled(PRE.map((u) => c.add(u)));
    self.skipWaiting();
  })());
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) return;
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const net = await fetch(req);
        // W857: fetch() resolves for 404/500 too — never cache a non-OK navigation response.
        if (net && net.ok) {
          const c = await caches.open(CACHE);
          c.put('./index.html', net.clone());
        }
        return net;
      } catch (err) {
        const hit = await caches.match('./index.html');
        return hit || Response.error();
      }
    })());
    return;
  }
  e.respondWith((async () => {
    const hit = await caches.match(req);
    const net = fetch(req).then((r) => {
      if (r && r.ok) { const c = caches.open(CACHE).then((cc) => cc.put(req, r.clone())); }
      return r;
    }).catch(() => hit);
    return hit || net;
  })());
});
