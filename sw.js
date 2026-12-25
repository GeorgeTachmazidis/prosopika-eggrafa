const CACHE = 'prosopika-eggrafa-v1-4';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  // Never cache document photos or other user-selected files:
  // only the fixed app assets above are stored in Cache Storage.
  // Blob/data URLs and cross-origin OCR engine/language files are
  // passed through to the network/browser without being cached here.
  if (url.origin !== self.location.origin) return;
  const assetPaths = ASSETS.map(asset => new URL(asset, self.registration.scope).pathname);
  if (!assetPaths.includes(url.pathname)) return;
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
      const copy = response.clone();
      caches.open(CACHE).then(cache => cache.put(event.request, copy));
      return response;
    }).catch(() => caches.match('./index.html')))
  );
});
