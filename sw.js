const TAG='athletic-v5-offline',MEDIA='athletic-v5-thumbs', BASE=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./exercise-catalog-v5.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(TAG).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>/^athletic-v[1-5](?:-|$)/.test(k)&&k!==TAG&&k!==MEDIA).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url); if(r.method!=='GET')return;
 if(u.origin===location.origin&&u.href.startsWith(self.registration.scope)){
  e.respondWith((async()=>{const c=await caches.open(TAG);
   if(u.pathname.endsWith('/exercise-catalog-v5.json')){const cached=await c.match('./exercise-catalog-v5.json');if(cached)return cached}
   try{const res=await fetch(r);if(res.ok&&r.mode==='navigate'){try{await c.put('./index.html',res.clone())}catch{}}if(res.ok||r.mode!=='navigate')return res}catch{}
   return await c.match(r,{ignoreSearch:true})||(r.mode==='navigate'?await c.match('./index.html'):null)||Response.error()
  })());
 }else if(r.destination==='image'&&(u.hostname==='wger.de'&&u.pathname.startsWith('/media/exercise-images/')||(u.hostname==='thumb.wikimedia.org'||u.hostname==='upload.wikimedia.org')&&u.pathname.startsWith('/wikipedia/commons/'))){
  e.respondWith((async()=>{const c=await caches.open(MEDIA);const cached=await c.match(r);if(cached)return cached;const res=await fetch(r);if(res.ok||res.type==='opaque'){try{await c.put(r,res.clone());const k=await c.keys();if(k.length>72)await c.delete(k[0])}catch{}}return res})());
 }
});
