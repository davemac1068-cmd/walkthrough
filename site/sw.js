/* MWP Site Walk – offline cache. Change VERSION to push an update. */
const VERSION = 'sitewalk-3.11';
const LIBS = 'sitewalk-libs';          // speech-model code from the CDN; kept across app updates
const FILES = ['./', './index.html', './manifest.webmanifest', './whisper-worker.js', './icon-180.png', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  // remove only old app caches; keep the speech library (LIBS) and the speech model (transformers-cache)
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sitewalk-') && k !== VERSION && k !== LIBS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  const u = new URL(req.url);
  if (req.method !== 'GET') return;
  // speech library files (transformers.js + onnxruntime) from jsDelivr: keep a copy so clean transcripts work with no signal
  if (u.hostname === 'cdn.jsdelivr.net') {
    e.respondWith(caches.open(LIBS).then(async c => {
      const hit = await c.match(req);
      if (hit) return hit;
      const r = await fetch(req);
      if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone());
      return r;
    }));
    return;
  }
  if (u.origin !== location.origin || u.pathname.endsWith('/sw.js')) return;   // never serve the update file from the cache
  // app icons: always ask the live site first, so the Home Screen icon is never an old saved copy
  if (/\/(apple-touch-icon|icon-[\w-]+)\.png$/.test(u.pathname) || u.pathname.endsWith('manifest.webmanifest')) {
    e.respondWith(fetch(req).then(r => { if (r && r.ok) caches.open(VERSION).then(c => c.put(req, r.clone())); return r; }).catch(() => caches.match(req, {ignoreSearch: true})));
    return;
  }
  // Serve from the iPad first (works with no signal); refresh the saved copy in the background when online.
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(req, {ignoreSearch: true}) || (req.mode === 'navigate' ? await c.match('./index.html') : null);
    const net = fetch(req).then(r => { if (r && r.ok) c.put(req, r.clone()); return r; }).catch(() => null);
    return hit || (await net) || new Response('Offline', {status: 503});
  }));
});
