const CACHE = 'sakina-pwa-v2.0.0';
const ROOT = new URL('./', self.location.href);
const url = name => new URL(name, ROOT).href;
const ASSETS = ['', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'].map(url);
self.addEventListener('install', event => {
  event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(ASSETS.map(u=>new Request(u,{cache:'reload'})));await self.skipWaiting();})());
});
self.addEventListener('activate', event => {
  event.waitUntil((async()=>{for(const k of await caches.keys()){if(k.startsWith('sakina-pwa-')&&k!==CACHE)await caches.delete(k);}await self.clients.claim();})());
});
self.addEventListener('fetch', event => {
  const request=event.request;const u=new URL(request.url);
  if(request.method!=='GET'||u.origin!==ROOT.origin||!u.pathname.startsWith(ROOT.pathname))return;
  if(request.mode==='navigate'){
    event.respondWith((async()=>{const cache=await caches.open(CACHE);try{const response=await fetch(request);if(response.ok && (u.pathname===ROOT.pathname||u.pathname===new URL('index.html',ROOT).pathname)){await cache.put(url('index.html'),response.clone());}return response;}catch(e){return await cache.match(url('index.html'))||Response.error();}})());return;
  }
  if(ASSETS.includes(u.href))event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(request)||fetch(request);})());
});
