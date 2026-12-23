const CACHE='jam-fit-v2.1.0';
const BASE=new URL('./',self.location).pathname;
const FILES=['','index.html','style.css','studio.css','refine.css','upgrade.mjs','coach.mjs','app.mjs','core.mjs','data.mjs','motion.mjs','icon.svg','icon-192.png','icon-512.png','manifest.webmanifest',...['squat','pushup','row','bridge','plank','boxing','march'].map(x=>'demos/'+x+'.gif')].map(x=>BASE+x);
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('jam-fit-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{const req=event.request,url=new URL(req.url);if(req.method!=='GET'||url.origin!==self.location.origin)return;event.respondWith(caches.match(req).then(cached=>cached||fetch(req).then(response=>{if(response.ok&&url.pathname.startsWith(BASE)){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(req,copy))}return response}).catch(()=>req.mode==='navigate'?caches.match(BASE+'index.html'):Response.error())))});

self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')self.skipWaiting()});
