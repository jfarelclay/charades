// Offline copy of Charades: opens instantly from the copy saved on the device and
// refreshes it in the background. The publish workflow stamps __BUILD__ with the
// version, so each publish gets a fresh cache and the old one is cleared.
const VERSION = '__BUILD__';
const CACHE = 'charades-' + VERSION;
const SCOPE = new URL('./', self.location).href;
const PAGE = SCOPE;   // one page: ./ and ./index.html (and ./?add=…) share one saved copy
const SHELL = ['./', 'js/app.js', 'js/words.js', 'vendor/qrcode.js', 'vendor/jsQR.js', 'manifest.webmanifest', 'icon.svg', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(SHELL.map(p => {
      const url = new URL(p, SCOPE).href;
      return fetch(new Request(url, { cache: 'reload' })).then(r => r.ok && c.put(url, r)).catch(() => {});
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (!url.href.startsWith(SCOPE)) return;
  if (url.pathname.endsWith('/version.json')) return;   // update checks always go to the network

  // The app page: saved copy at once, refreshed in the background.
  // An update tap (…?v=new) waits for the network so the new version loads.
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      const fresh = fetch(new Request(PAGE, { cache: 'no-cache' }))
        .then(r => { if (r.ok) c.put(PAGE, r.clone()); return r; })
        .catch(() => null);
      const saved = await c.match(PAGE);
      if (url.searchParams.has('v') || !saved) return (await fresh) || saved || new Response('Charades is offline and has not been saved on this device yet.', { status: 503 });
      e.waitUntil(fresh);
      return saved;
    })());
    return;
  }

  // Scripts, icons, launch screens: saved copy first, saved on first use.
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(req, { ignoreSearch: true });
    if (hit) return hit;
    const r = await fetch(req);
    if (r.ok) c.put(req, r.clone());
    return r;
  })());
});
