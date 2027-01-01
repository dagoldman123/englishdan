/* Psyduck 2027-01-02 v4: v2.4 security-only streamlined + search removed; earlier image-fix cache bust, network-first HTML so fixes land immediately, cache fallback offline. Signed Psyduck for Dan. */
const C='psyducknews-v4';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const isDoc=e.request.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('/index.html')||u.pathname.endsWith('/sw.js');
 e.respondWith(caches.open(C).then(async c=>{
  if(isDoc){
   try{const r=await fetch(e.request,{cache:'no-cache'});if(r.ok)c.put(e.request,r.clone());return r;}
   catch(_){return (await c.match(e.request,{ignoreSearch:true}))||Response.error();}
  }
  const hit=await c.match(e.request,{ignoreSearch:true});
  const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r;}).catch(()=>hit);
  return hit||net;
 }));
});
