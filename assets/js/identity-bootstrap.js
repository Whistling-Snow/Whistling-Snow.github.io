/* V0.9.7 Phase 1: early session recovery; no persisted permission cache. */
(()=>{'use strict';
 const modules=window.WhistlingSnowModules;
 const {url,publishableKey}=modules.config;
 const allowed=['http://localhost:4173','http://127.0.0.1:4173','https://whistling-snow-collection-test.ckx0047.workers.dev'].includes(location.origin)&&url==='https://skepaifceruujntcagoa.supabase.co'&&/^sb_publishable_[A-Za-z0-9_-]+$/.test(publishableKey);
 if(!allowed||!window.supabase){modules.identityBootstrap=null;return}
 let db;try{db=window.supabase.createClient(url,publishableKey,{auth:{persistSession:true,storageKey:'ws-collection-test-auth-v1',autoRefreshToken:true,detectSessionInUrl:false}})}catch{modules.identityBootstrap=null;return}
 let revision=0,known=false,key=null,latest=null,flight=null,startup=null,listener=null;
 // Session key never leaves this closure and is not written to storage or logs.
 const sessionKey=s=>s?.access_token||null;
 const matches=s=>!!s&&!!sessionKey(s)&&!!s.user?.id&&(!known||(sessionKey(s)===key&&s.user.id===latest?.id));
 const secrets=new WeakMap();
 const current=r=>!!r&&r.revision===revision&&secrets.has(r)&&(!known||(secrets.get(r)===key&&r.id===latest?.id));
 function result(rev,session,ok=false){const r={revision:rev,id:session?.user?.id||null,ok};secrets.set(r,sessionKey(session));return r}
 function denied(rev){if(rev!==revision)return null;const r={revision:rev,id:latest?.id||null,ok:false,failed:true};secrets.set(r,key);return r}
 function read(){
   if(flight?.revision===revision)return flight.promise;
   const record={revision};
   record.promise=(async()=>{
     try{
       const {data,error}=await db.auth.getSession();
       if(error)throw error;
       const session=data?.session,r=result(record.revision,session);
       if(!current(r)||(session&&(!sessionKey(session)||!r.id)))return denied(record.revision);
       if(session){const {data:owner,error:failure}=await db.rpc('is_site_owner');if(failure)throw failure;r.ok=owner===true}
       return current(r)?r:denied(record.revision);
     }catch{ return denied(record.revision) }
   })().finally(()=>{if(flight===record)flight=null});
   flight=record;return record.promise;
 }
 // Auth callbacks must not await SDK calls while the SDK holds its auth lock.
 db.auth.onAuthStateChange((event,session)=>{
   const next=sessionKey(session),id=session?.user?.id||null;
   if((known&&(next!==key||id!==latest?.id))||event==='SIGNED_OUT'||(!known&&event!=='INITIAL_SESSION')){revision++;startup=null}
   known=true;key=next;latest={event,id,hasSession:!!session,revision};
   if(listener)listener(latest);
   else {if(startup?.finished!=null&&event!=='INITIAL_SESSION')startup=null;
   if(!startup||startup.revision!==revision){
     const captured=revision;setTimeout(()=>{if(!listener&&revision===captured&&!startup)begin()},0);
   }}
 });
 function begin(){const entry={revision,finished:null};entry.promise=read().then(r=>{entry.finished=performance.now();return r});startup=entry;return entry}
 begin();
 async function check(){
   // A one-time startup handoff, not a reusable permission cache. Stale work is discarded.
   const entry=startup;startup=null;
   if(entry&&entry.revision===revision&&(entry.finished===null||performance.now()-entry.finished<=3000)){const r=await entry.promise;if(r&&current(r))return r; if(entry.revision!==revision)return null}
   return read();
 }
 modules.identityBootstrap=Object.freeze({db,check,current,matches,get revision(){return revision},subscribe(fn){listener=fn;if(latest)fn(latest)}});
})();
