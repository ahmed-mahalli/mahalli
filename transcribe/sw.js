/* تفريغ service worker — only touches its own caches on this origin */
const PREFIX = 'tafreeg-';
const V = PREFIX + 'v1.5.2';
const CORE = [
  './', './index.html', './app.css', './app.js', './modules/rules-linter.js', './modules/analytics.js', './modules/smart-report.js', './modules/coach.js', './check.js', './check-tafreeg.js', './modules/tracks.js', './modules/update.js', './modules/numbers.js', './manifest.webmanifest', './door.json',
  './data/app.json', './data/transcribe/rules.json', './data/transcribe/typing.json',
  './data/transcribe/clips.json', './data/writing/prompts.json', './data/translation/items.json', './data/lessons.json', './data/summarizing/items.json', './modules/tracks.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'
];

/* install: pull every shell file with cache:'reload' so a stale HTTP cache
   can never seed the new version with old bytes, then take over at once. */
self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    await Promise.all(CORE.map(async (url) => {
      try {
        const res = await fetch(new Request(url, { cache: 'reload' }));
        if (res && res.ok) await c.put(url, res);
      } catch (err) { /* one missing file must not abort the install */ }
    }));
    try {
      const res = await fetch(new Request('data/transcribe/clips.json', { cache: 'reload' }));
      const data = await res.json();
      for (const clip of data.clips || []) {
        try {
          const r = await fetch(new Request(clip.file, { cache: 'reload' }));
          if (r && r.ok) await c.put(clip.file, r);
        } catch (err) { /* audio precache is best-effort */ }
      }
    } catch (err) { /* no clip list: keep the shell */ }
    // دروس الفيديو: الدرس الأول بس بيتحمّل مع التثبيت عشان كارت «ابدأ» يشتغل offline
    // فورًا. الباقي بيتحمّل أول ما المستخدم يفتح الدرس (باقة الموبايل) وبعدها cache-first.
    try {
      const lr = await fetch(new Request('data/lessons.json', { cache: 'reload' }));
      const ld = await lr.json();
      const arr = (Array.isArray(ld) ? ld : (ld.lessons || [])).slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
      if (arr.length) {
        try {
          const r = await fetch(new Request(arr[0].file, { cache: 'reload' }));
          if (r && r.ok) await c.put(arr[0].file, r);
        } catch (err) { /* offline on first install: the card still works online */ }
      }
    } catch (err) { /* no lesson list */ }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    // Only remove this app's own older caches. Other apps on the same origin
    // (Door, the EGX dashboard, the shop) keep their caches untouched.
    await Promise.all(keys.filter((k) => k.indexOf(PREFIX) === 0 && k !== V).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // Navigations: network-first, cache is only the offline fallback.
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      const cache = await caches.open(V);
      try {
        const res = await fetch(new Request(req, { cache: 'no-store' }));
        if (res && res.ok) { cache.put('./index.html', res.clone()); return res; }
      } catch (err) { /* offline */ }
      const shell = await cache.match('./index.html', { ignoreSearch: true });
      return shell || new Response('', { status: 504 });
    })());
    return;
  }

  // App code (html/js/css/json): network-first too, so a reload never mixes
  // a new index.html with an old app.js. Offline it still comes from cache.
  const isCode = /\.(?:js|css|json|webmanifest|html)$/i.test(url.pathname);

  e.respondWith((async () => {
    const cache = await caches.open(V);
    if (isCode) {
      try {
        const res = await fetch(new Request(req, { cache: 'no-store' }));
        if (res && res.ok && res.type === 'basic') cache.put(req, res.clone());
        return res;
      } catch (err) {
        const hit = await cache.match(req, { ignoreSearch: true });
        return hit || new Response('', { status: 504 });
      }
    }
    // Media and icons stay cache-first: audio must work offline without a round trip.
    const hit = await cache.match(req, { ignoreSearch: true, ignoreVary: true });
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res && res.ok && res.type === 'basic') cache.put(req, res.clone());
      return res;
    } catch (err) {
      return new Response('', { status: 504 });
    }
  })());
});
