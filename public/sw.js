const cacheName = 'edudtro-public-offline-v2';
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(['/offline.html','/app-192.png','/app-512.png'])));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key =>
    key.startsWith('edudtro-public-offline-') && key !== cacheName).map(key => caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.mode === 'navigate' && event.request.method === 'GET' &&
      url.origin === self.location.origin && !url.pathname.startsWith('/api/')) {
    event.respondWith(fetch(event.request).catch(async () =>
      (await caches.open(cacheName)).match('/offline.html')));
  }
});
