/* CodeVault service worker v21.
   - Navigation / HTML: network-first, so updates are picked up, with the
     cached page as an offline fallback.
   - Static assets (same-origin): cache-first, refreshed from the network
     on a cache miss.
   - Cross-origin and opaque responses are never cached, and activation
     only deletes old codevault-* caches, never other apps' caches. */
const CACHE='codevault-v24';
const FILES=['./','./index.html','./styles.css?v=11','./script.js?v=15','./runner.html','./auth-v4.css?v=16','./auth-v4.js?v=15','./auth-ui-v4.js?v=15','./auth-init-v4.js?v=15','./download-latest.js?v=3','./manifest.json','./og.png'];
self.addEventListener('install',e=>{
 e.waitUntil(caches.open(CACHE).then(c=>Promise.all(FILES.map(u=>fetch(u,{cache:'reload'}).then(res=>{if(cacheable(res))return c.put(u,res);}).catch(()=>{})))));
 self.skipWaiting();
});
self.addEventListener('activate',e=>{
 e.waitUntil(caches.keys()
  .then(ks=>Promise.all(ks.filter(k=>k.indexOf('codevault-')===0&&k!==CACHE).map(k=>caches.delete(k))))
  .then(()=>self.clients.claim()));
});
function cacheable(res){return res&&res.ok&&res.type==='basic';}
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET')return;
 let url;
 try{url=new URL(req.url);}catch(err){return;}
 if(url.origin!==self.location.origin)return;
 const isNavigation=req.mode==='navigate'||(req.headers.get('accept')||'').indexOf('text/html')>=0||/\.(?:js|css)$/.test(url.pathname);
 if(isNavigation){
  e.respondWith(fetch(req).then(res=>{
   if(cacheable(res)){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy)).catch(()=>{});}
   return res;
  }).catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match('./index.html'))));
  return;
 }
 e.respondWith(caches.match(req).then(cached=>{
  if(cached)return cached;
  return fetch(req).then(res=>{
   if(cacheable(res)){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy)).catch(()=>{});}
   return res;
  });
 }));
});
