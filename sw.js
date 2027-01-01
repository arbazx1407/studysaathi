const CACHE = 'ss-v46-1';
const PRE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];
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
      // v46: shell-scoped navigate cache — /truck/ jaise sub-app navigations
      // app-shell cache ko clobber nahi karenge (W857 extension).
      const scopePath = new URL(self.registration.scope).pathname;
      const u = new URL(req.url);
      const isShell = u.pathname === scopePath || u.pathname === scopePath + 'index.html';
      try {
        const net = await fetch(req);
        // W857: fetch() resolves for 404/500 too — never cache a non-OK navigation response.
        if (net && net.ok && isShell) {
          const c = await caches.open(CACHE);
          c.put('./index.html', net.clone());
        }
        return net;
      } catch (err) {
        const hit = await caches.match(req);
        if (hit) return hit;
        const shell = await caches.match('./index.html');
        return isShell ? (shell || Response.error()) : Response.error();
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
