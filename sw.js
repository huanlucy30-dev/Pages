// The app's own files come from the network first (saved copy when offline). Library files are version-pinned, so the saved copy comes first.
const CDN="https://cdn.jsdelivr.net/npm/";
const NEEDED=["./","manifest.json","icon-512.png",
  ...["base","brown","cburnett"].map(n=>CDN+"chessground@9.2.1/assets/chessground."+n+".css"),
  CDN+"chessground@9.2.1/+esm",CDN+"chess.js@1.4.0/+esm",CDN+"stockfish.js@10.0.2/stockfish.js"];
// Save a file, and for a library module, whatever other modules it imports.
async function save(c,url,seen){
  if(seen.has(url))return;
  seen.add(url);
  const r=await fetch(url,{cache:"no-cache"});
  if(!r.ok)throw Error(url);
  await c.put(url,r.clone());
  if(!url.endsWith("/+esm"))return;
  for(const m of (await r.text()).matchAll(/(?:from|import)\s*["'](\/npm\/[^"']+)["']/g))
    await save(c,new URL(m[1],url).href,seen);
}
self.addEventListener("install",e=>e.waitUntil(caches.open("endgames").then(async c=>{
  const seen=new Set();
  for(const url of NEEDED)await save(c,new URL(url,location.href).href,seen);
}).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url), own=u.origin===location.origin;
  if(e.request.method!=="GET"||(!own&&u.hostname!=="cdn.jsdelivr.net"))return;
  e.respondWith(caches.open("endgames").then(async c=>{
    const fresh=()=>fetch(e.request,own?{cache:"no-cache"}:undefined).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
    if(own)return fresh().catch(async()=>(await c.match(e.request,{ignoreSearch:true}))||Response.error());
    return (await c.match(e.request))||fresh();
  }));
});
