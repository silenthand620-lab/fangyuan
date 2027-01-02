/* 房源手账 offline support: the app's own files are kept on the phone and served from there first, so it opens instantly and works without a network. A newer copy is fetched in the background and used from the next launch. Your listings and clients are not here: they live in the browser's own storage on the phone. */
const CACHE='fangyuan-v3';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png','./icon-maskable.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const url=new URL(r.url);
  if(url.origin!==self.location.origin)return;
  if(url.pathname.endsWith('/codes.json'))return; /* the list of 开通码 is always asked of the network, never kept */
  const key=r.mode==='navigate'?'./index.html':r;
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(key);
    const fresh=fetch(r).then(res=>{if(res&&res.ok)c.put(key,res.clone());return res}).catch(()=>null);
    if(hit){e.waitUntil(fresh);return hit}
    return (await fresh)||new Response('离线中，且这个文件还没有缓存。',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
  }));
});
