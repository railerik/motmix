const BASE=new URL("./",self.location).href;
const CACHE_PREFIX="motmix:"+BASE+":";
const CACHE=CACHE_PREFIX+"20261205-daily-celebrations";
const ASSETS=["./","index.html","style.css","icon.svg","icons/icon-192.png","icons/icon-512.png","manifest.webmanifest","js/app.mjs","js/engine.mjs","js/selection.mjs","js/quickfire.mjs","js/dialogs.mjs","js/i18n.mjs","data/fr.json","data/en.json","data/fr-pool.json","data/en-pool.json","data/fr-guesses.json","data/en-guesses.json","data/daily-calendar.json","data/fr-inflected.json","data/en-inflected.json"];
self.addEventListener("install",event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(asset=>new URL(asset,BASE).href))).then(()=>self.skipWaiting()));});
self.addEventListener("activate",event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(CACHE_PREFIX)&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",event=>{
 if(event.request.method!=="GET"||!event.request.url.startsWith(BASE))return;
 event.respondWith(fetch(event.request).then(response=>{
  if(response.ok){const clone=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(event.request,clone)));}
  return response;
 }).catch(async()=>{const cache=await caches.open(CACHE);const cached=await cache.match(event.request);if(cached)return cached;if(event.request.mode==="navigate")return cache.match(new URL("./",BASE).href);return Response.error();}));
});