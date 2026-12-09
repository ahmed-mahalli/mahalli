const CACHE = 'hub-shell-v9';
const ASSETS = ['./', './index.html', './styles.css', './app.js', './data.js', './manifest.webmanifest', './icon.svg', './quizzes.css', './quizzes.js', './quizzes-data.js'];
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
  const req = event.request;
  if (req.method !== 'GET') return;
  const sameOrigin = new URL(req.url).origin === self.location.origin;

  if (sameOrigin) {
    // الملفات بتاعتنا: الشبكة الأول (عشان التحديثات تبان فورًا)، والكاش لو مفيش نت
    event.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
        return res;
      }).catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
        return res;
      });
    })
  );
});
