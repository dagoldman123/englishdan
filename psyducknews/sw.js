/* Psyduck SW v12 v3.4 alert cities performance latest-first Warnings section top headlines 2027-01-02: one precache, prefix-only cleanup, doc race vs cache, network-first update. Signed Psyduck for Dan. */
const C='psyducknews-v12',PREFIX='psyducknews-';
self.addEventListener('install',e=>{e.waitUntil((async()=>{
  try{const r=await fetch('./',{cache:'reload'});
    if(r.ok){const c=await caches.open(C);
      await c.put('./index.html',r.clone());await c.put('./',r);}}catch(_){}
  await self.skipWaiting();})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  const ks=await caches.keys();
  await Promise.all(ks.filter(k=>k.startsWith(PREFIX)&&k!==C).map(k=>caches.delete(k)));
  if(self.registration.navigationPreload)await self.registration.navigationPreload.enable();
  await self.clients.claim();})())});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith('/psyducknews/'))return;
  const isDoc=e.request.mode==='navigate'||u.pathname==='/psyducknews/'||u.pathname==='/psyducknews/index.html';
  e.respondWith((async()=>{
    const c=await caches.open(C);
    if(isDoc){
      const cached=await c.match('./index.html',{ignoreSearch:true});
      const net=(async()=>{const pre=await e.preloadResponse;
        const r=pre||await fetch(e.request,{cache:'no-cache'});
        if(r.ok)await c.put('./index.html',r.clone());return r;})();
      e.waitUntil(net.catch(()=>{}));
      if(!cached){try{return await net}catch(_){return Response.error()}}
      const fast=await Promise.race([net.catch(()=>null),new Promise(r=>setTimeout(()=>r(null),1200))]);
      return fast&&fast.ok?fast:cached;
    }
    const hit=await c.match(e.request,{ignoreSearch:true});
    const net=fetch(e.request).then(async r=>{if(r.ok&&r.status!==206)await c.put(e.request,r.clone());return r;});
    e.waitUntil(net.catch(()=>{}));
    return hit||net;
  })());
});
