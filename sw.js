// The app's own files come from the network first, so updates show on the next open. The saved copy is the offline fallback.
// Library files are version-pinned and never change, so they come from the saved copy first.
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url), own=u.origin===location.origin;
  if(e.request.method!=="GET"||(!own&&u.hostname!=="cdn.jsdelivr.net"))return;
  e.respondWith(caches.open("endgames").then(async c=>{
    const fresh=()=>fetch(e.request,own?{cache:"no-cache"}:undefined).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
    if(own)return fresh().catch(async()=>(await c.match(e.request))||Response.error());
    return (await c.match(e.request))||fresh();
  }));
});
