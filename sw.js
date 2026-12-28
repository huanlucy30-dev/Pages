// Serve the app from the phone's copy and refresh that copy in the background.
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||(u.origin!==location.origin&&u.hostname!=="cdn.jsdelivr.net"))return;
  e.respondWith(caches.open("endgames").then(async c=>{
    const hit=await c.match(e.request);
    const fresh=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
    if(hit){e.waitUntil(fresh.catch(()=>{}));return hit}
    return fresh;
  }));
});
