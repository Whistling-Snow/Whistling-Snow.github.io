/* Little Us public app shell only. No credentials, snapshots, or API traffic cached. */
const CACHE='little-us-launch-shell-v22';
const root=new URL('./',self.location.href);
const shell=new URL('launch.html',root).href;
const assets=['launch.html','launch.webmanifest','icon.svg','apple-touch-icon.png','launch-art-v1.js','launch-v043.css','launch-v043.js'].map(x=>new URL(x,root).href);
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


// Notification content is intentionally generic; no private data is cached.
self.addEventListener('push',event=>{event.waitUntil((async()=>{let kind='interaction';try{kind=event.data?.json()?.kind||kind}catch{}const body=kind==='test'?'这是一条测试通知。':kind==='reminder'?'你有一条记事本提醒。':'你收到一个小小的信号。';await self.registration.showNotification('Little Us',{body,icon:new URL('apple-touch-icon.png',root).href,tag:kind==='test'?'lu-test':kind==='reminder'?'lu-reminder':'lu-signal',data:{tab:kind==='reminder'?'notebook':'moment'}})})())});
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil((async()=>{const tab=event.notification.data?.tab==='notebook'?'notebook':'moment';const target=new URL('launch.html?open='+tab,root).href;const clients=await self.clients.matchAll({type:'window',includeUncontrolled:true});const same=clients.find(c=>{const u=new URL(c.url);return u.origin===root.origin&&u.pathname===new URL(shell).pathname});if(same){await same.focus();same.postMessage({type:'lu-open',tab});return}await self.clients.openWindow(target)})())});

