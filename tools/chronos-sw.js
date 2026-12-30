// Chronos RC1: public HTML shell only. Never intercept APIs, assets, POSTs or the main site.
(function worker(self,caches,fetch){
  'use strict';
  const prefix='whistling-snow-chronos-shell-';
  const name=prefix+'v1.4.2';
  const page=self.location.href.replace(/\/[^/]+$/, '/course-planner.html');
  function valid(response){return response && response.ok && response.status===200 && !response.redirected && response.url===page && (response.headers.get('content-type')||'').toLowerCase().includes('text/html');}
  self.addEventListener('install',event=>{
    event.waitUntil((async()=>{
      const response=await fetch(page,{cache:'reload',credentials:'omit'});
      if(!valid(response))throw Error('Invalid Chronos app shell');
      await (await caches.open(name)).put(page,response);
    })());
  });
  self.addEventListener('activate',event=>{
    event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==name)await caches.delete(key);})());
  });
  self.addEventListener('fetch',event=>{
    const request=event.request;
    if(request.method!=='GET'||request.mode!=='navigate'||request.url!==page)return;
    event.respondWith((async()=>{
      let response;
      try{response=await fetch(request);}catch(error){
        const cached=await (await caches.open(name)).match(page);
        if(cached)return cached;
        throw error;
      }
      if(valid(response)){
        try{await (await caches.open(name)).put(page,response.clone());}catch(_){/* Cache failure never blocks online use. */}
      }
      return response;
    })());
  });
})(self, caches, fetch);
