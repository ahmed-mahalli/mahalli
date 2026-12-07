const CACHE='mahalli-v17';
const ASSETS=['./','./index.html','./bundle-f6b86df7.js','./version.json','./bundle.css','./chunk-SQE76S5B.js','./chunk-W6D3T76N.js','./chunk-I7X6EZQG.js','./chunk-7FGZIK5J-29aa3ba5.js','./chunk-7F5J4RVK-5fb9793f.js','./chunk-LFLLNV5W-e5085169.js','./manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);if(u.origin!==location.origin)return;
e.respondWith(fetch(e.request,{cache:'no-store'}).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(h=>h||caches.match('./index.html'))))});
