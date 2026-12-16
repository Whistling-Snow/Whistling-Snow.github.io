/* Little Us public app shell only. No credentials, snapshots, or API traffic cached. */
const CACHE='little-us-launch-shell-v14';
const root=new URL('./',self.location.href);
const shell=new URL('launch.html',root).href;
const assets=['launch.html','launch.webmanifest','icon.svg','apple-touch-icon.png','launch-art-v1.js','launch-v035.css','launch-v035.js'].map(x=>new URL(x,root).href);
self.addEventListener('install',event=>{event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(assets);await self.skipWaiting()})())});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('little-us-launch-shell-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})())});
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==root.origin||req.headers.has('Authorization'))return;
 if(url.pathname===new URL(shell).pathname&&req.mode==='navigate'){
  event.respondWith((async()=>{try{
   const res=await fetch(req);
   if(res.ok&&url.search===''&&res.type==='basic'&&res.headers.get('content-type')?.includes('text/html')){const c=await caches.open(CACHE);await c.put(shell,res.clone())}
   return res;
  }catch{const c=await caches.open(CACHE);return await c.match(shell)||new Response('Little Us 暂时无法连接，请联网后重试。',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})}})());return;
 }
 if(assets.includes(url.href)&&url.href!==shell){event.respondWith((async()=>{const c=await caches.open(CACHE);return await c.match(req)||fetch(req)})())}
});

