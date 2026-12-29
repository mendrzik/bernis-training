// Ohne Empfang auf dem Platz: letzte Fassung zeigen (weiterhin verschlüsselt)
const C='bernis-1',L=['./','inhalt.json','rubik.woff2','symbol.png','app.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(L)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin)return;
  e.respondWith((async()=>{const c=await caches.open(C),stop=new AbortController(),t=setTimeout(()=>stop.abort(),6000);try{const r=await fetch(e.request,{signal:stop.signal});if(r.ok)c.put(e.request,r.clone());return r}catch{return(await c.match(e.request,{ignoreSearch:true}))||Response.error()}finally{clearTimeout(t)}})())});
