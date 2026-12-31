/* StudySaathi dev server — zero deps, Node only.
   Serves the workspace app (source of truth) with dev-friendly headers:
   - html/sw/manifest: no-cache (fresh reloads while iterating)
   - png/woff2 assets: long cache (immutable content hashes in practice)
   - correct MIME for manifest + service worker scope header
   - /healthz JSON for smoke checks
   Bind: 0.0.0.0 so the Arena live-preview proxy can reach it. */
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT || 8000);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.map': 'application/json',
  '.md': 'text/markdown; charset=utf-8',
  '.zip': 'application/zip',
};

function headersFor(file) {
  const ext = path.extname(file).toLowerCase();
  const h = {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store',
  };
  if (ext === '.png' || ext === '.woff2' || ext === '.jpg')
    h['Cache-Control'] = 'public, max-age=31536000, immutable';
  if (file.endsWith('sw.js')) h['Service-Worker-Allowed'] = '/';
  return h;
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  let p = decodeURIComponent(url.pathname);
  if (p === '/healthz') {
    const idx = path.join(ROOT, 'index.html');
    let md5 = '', size = 0;
    try {
      const buf = fs.readFileSync(idx);
      size = buf.length;
      md5 = require('crypto').createHash('md5').update(buf).digest('hex');
    } catch (e) {}
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, app: 'StudySaathi', bytes: size, md5, time: new Date().toISOString() }));
    return;
  }
  if (p === '/') p = '/index.html';
  const file = path.normalize(path.join(ROOT, p));
  if (!file.startsWith(ROOT + path.sep) && file !== ROOT) {
    res.writeHead(403); res.end('forbidden'); return;
  }
  fs.readFile(file, (err, buf) => {
    if (err) {
      // SPA-ish fallback: unknown non-asset routes get the app (hash routing lives client side)
      if (!path.extname(p)) {
        fs.readFile(path.join(ROOT, 'index.html'), (e2, b2) => {
          if (e2) { res.writeHead(404); res.end('not found'); return; }
          res.writeHead(200, headersFor('index.html')); res.end(b2);
        });
        return;
      }
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 ' + p);
      return;
    }
    res.writeHead(200, headersFor(file));
    res.end(buf);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('StudySaathi dev server on :' + PORT + ' root=' + ROOT);
});
