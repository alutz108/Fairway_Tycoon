// Fairways Tycoon service worker. Bump VERSION on every release so phones pick up the new game.
const VERSION = 'fairway-v82';
const CORE = ['./', 'index.html', 'manifest.webmanifest?v=82', 'vendor/three.min.js', 'icons/icon-192.png?v=82', 'icons/icon-512.png?v=82', 'icons/apple-touch-icon.png?v=82'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Cloud saves and sign-in always go to the network.
  if (url.origin !== location.origin && !/fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com/.test(url.host)) return;
  if (req.mode === 'navigate') {
    // Network first for the game page so updates arrive; fall back to the cached copy offline.
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put('index.html', c)); return r; })
      .catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); }
    return r;
  })));
});
