// Fairways Tycoon service worker. Bump VERSION on every release so phones pick up the new game.
const VERSION = 'fairway-v151';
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

// Phone notifications (Firebase Cloud Messaging data messages sent by the Cloud Function in firebase/functions).
self.addEventListener('push', e => {
  let d = {};
  try { const j = e.data ? e.data.json() : {}; d = j.data || j.notification || j; } catch (_) { d = { body: e.data ? e.data.text() : '' }; }
  const title = d.title || 'Fairways Tycoon';
  const opts = { body: d.body || 'Something new in Friends & courses.', icon: 'icons/icon-192.png?v=82', badge: 'icons/icon-192.png?v=82', tag: d.tag || 'fairways', renotify: true, data: { url: './?inbox=1' } };
  e.waitUntil(Promise.all([
    self.registration.showNotification(title, opts),
    self.navigator && self.navigator.setAppBadge ? self.navigator.setAppBadge().catch(() => {}) : null,
    self.clients.matchAll({ type: 'window' }).then(cs => cs.forEach(c => c.postMessage({ type: 'inbox' }))),
  ]));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const c = cs[0];
    if (c) { c.postMessage({ type: 'openInbox' }); return c.focus(); }
    return self.clients.openWindow('./?inbox=1');
  }));
});
