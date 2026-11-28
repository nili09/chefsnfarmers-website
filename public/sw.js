// Minimal offline cache for Chefs N Farmers. Network-first for pages, cache-first for assets.
const CACHE = 'cnf-v1';
const CORE = ['/', '/menu/', '/book/', '/offline/'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  if (request.mode === 'navigate') {
    e.respondWith(
      fetch(request).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(request, copy)); return res; })
        .catch(() => caches.match(request).then((r) => r || caches.match('/offline/')))
    );
    return;
  }
  e.respondWith(caches.match(request).then((r) => r || fetch(request).then((res) => {
    if (res.ok && (request.destination === 'image' || request.destination === 'style' || request.destination === 'script' || request.destination === 'font')) {
      const copy = res.clone(); caches.open(CACHE).then((c) => c.put(request, copy));
    }
    return res;
  })));
});
