const CACHE = 'hub-shell-v6';
const ASSETS = ['./', './index.html', './styles.css', './app.js', './data.js', './manifest.webmanifest', './icon.svg'];
const LOCAL = [
  './local/index.html', './local/bundle.css', './local/bundle-f6b86df7.js',
  './local/chunk-7F5J4RVK-5fb9793f.js', './local/chunk-7FGZIK5J-29aa3ba5.js',
  './local/chunk-LFLLNV5W-e5085169.js', './local/chunk-W6D3T76N.js', './local/chunk-SQE76S5B.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(ASSETS))
      .then(() => caches.open(CACHE).then((c) => c.addAll(LOCAL).catch(() => {})))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((hit) => {
      if (hit) return hit;
      return fetch(event.request).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(event.request, copy));
        return res;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
