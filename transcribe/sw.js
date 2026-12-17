/* تفريغ service worker — only touches its own caches on this origin */
const PREFIX = 'tafreeg-';
const V = PREFIX + 'v1.0.4';
const CORE = [
  './', './index.html', './app.css', './app.js', './modules/rules-linter.js', './modules/analytics.js', './manifest.webmanifest', './door.json',
  './data/app.json', './data/transcribe/rules.json', './data/transcribe/typing.json',
  './data/transcribe/clips.json', './data/writing/prompts.json', './data/translation/items.json',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    await c.addAll(CORE).catch(() => {});
    try {
      const res = await fetch('data/transcribe/clips.json', { cache: 'reload' });
      const data = await res.json();
      for (const clip of data.clips || []) {
        try { await c.add(clip.file); } catch (err) { /* skip one clip, keep the rest */ }
      }
    } catch (err) { /* audio precache is best-effort */ }
    self.skipWaiting();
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

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(V);
    const hit = await cache.match(req, { ignoreSearch: true, ignoreVary: true });
    if (hit) {
      if (req.mode === 'navigate') {
        fetch(req).then((r) => { if (r && r.ok) cache.put(req, r.clone()); }).catch(() => {});
      }
      return hit;
    }
    try {
      const res = await fetch(req);
      if (res && res.ok && res.type === 'basic') cache.put(req, res.clone());
      return res;
    } catch (err) {
      if (req.mode === 'navigate') {
        const shell = await cache.match('./index.html', { ignoreSearch: true });
        if (shell) return shell;
      }
      return new Response('', { status: 504 });
    }
  })());
});
