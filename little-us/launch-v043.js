
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const art={heart:'<path d="M12 21S2.5 15.7 2.5 8.9c0-5.2 6.6-6.9 9.5-2.4 2.9-4.5 9.5-2.8 9.5 2.4C21.5 15.7 12 21 12 21Z" fill="#d99aa0"/>',hug:'<g stroke-width="1.15"><path d="M3.4 9.8C1 7.9 2.4 5 4.8 5.8 5.5 3.3 8.6 3.6 9.2 6c2.9.7 4.2 2.8 4.2 5.4v4.2c0 3.2-2.5 5.3-5.7 5.3S2 18.8 2 15.7c0-2.8.5-4.5 1.4-5.9Z" fill="#e5b98f"/><path d="M13.4 8.5C11.8 4.8 12.1 1.9 13.8 2c1.4.1 2 2.3 2.3 5.2C17 3.9 18.5 1.8 19.8 2.6c1.7 1.1.5 3.8-1.1 6.5 2.5 1.5 3.3 3.7 3.3 6.5 0 3.2-2.3 5.3-5.5 5.3-3.1 0-5.5-2.1-5.5-5.3 0-3.1.6-5.3 2.4-7.1Z" fill="#fff8ec"/><path d="M6.4 12.1q1.1 1 2.2 0m6.7 0q1.1 1 2.2 0" stroke-width=".9"/><path d="M5.6 16c2.2 3.2 5.8 3.4 9 .8 1.4-1.2.4-2.8-.9-2.3-1.7.6-3.2.9-4.3.1" fill="#e5b98f"/><path d="M18.7 16.5c-2.2 3-5 3.6-7.6 2-1.4-.9-.7-2.7.8-2.4 1.6.3 2.8.1 3.8-.7" fill="#fff8ec"/></g>',care:'<path d="M12 12S5.5 8.4 5.5 4.9C5.5 1.8 10 1 12 4c2-3 6.5-2.2 6.5.9 0 3.5-6.5 7.1-6.5 7.1Z" fill="#e5b0b3"/><path d="M3.2 12.8c2.5.2 4.2 1.1 5.3 2.9H12c1.3 0 1.7 1.9.2 2.2H9.9m2.3 0 5.3-4c1.5-1 3 .5 1.7 1.6L13 21H8.4l-5.1-2.5Z" fill="#f0d6b7"/>',letter:'<rect x="2.5" y="5.5" width="19" height="14" rx="3" fill="#e9bdbb"/><path d="m4 7 8 6 8-6"/>',book:'<path d="M12 6C8 3 4 4 2.5 5.5v13c3-1.5 6-1.5 9.5 1.5 3.5-3 6.5-3 9.5-1.5v-13C20 4 16 3 12 6Z" fill="#e8d4ad"/><path d="M12 6v14M6 9l3 1M15 10l3-1"/>',bowl:'<path d="M3 11h18c-.5 6-4 9-9 9s-8.5-3-9-9Z" fill="#e7bdad"/><path d="M7 8c-1-2 1-2 0-4m5 4c-1-2 1-2 0-4m5 4c-1-2 1-2 0-4"/>',train:'<rect x="5" y="3" width="14" height="15" rx="5" fill="#cbd6c0"/><path d="M5 10h14M9 18l-3 3m9-3 3 3M9 14h.1m6 0h.1"/>',game:'<path d="M7 7h10c3 0 5 6 4 10-.5 2-2.6 2-4 .7L14 15h-4l-3 2.7c-1.4 1.3-3.5 1.3-4-.7C2 13 4 7 7 7Z" fill="#dcd1c3"/><path d="M6 11h5m-2.5-2.5v5M16 10h.1m2 3h.1"/>',tea:'<path d="M4 9h13v5a6.5 6.5 0 0 1-13 0z" fill="#d3d8bc"/><path d="M17 10h2a3 3 0 0 1 0 6h-2M8 6c-1-2 1-2 0-4m5 4c-1-2 1-2 0-4"/>',moon:'<path d="M17 3a9 9 0 1 0 4 14A10 10 0 0 1 17 3Z" fill="#eed39d"/>',phone:'<path d="M6 3 3 6c0 7 8 15 15 15l3-3-5-4-3 3c-3-1.5-4.5-3-6-6l3-3Z" fill="#cbd6c0"/>',bubble:'<circle cx="9" cy="14" r="6" fill="#e2ded1"/><circle cx="17" cy="6" r="3.5" fill="#f2d6d4"/>',window:'<path d="M4 21V11a8 8 0 0 1 16 0v10Z" fill="#e8d5bc"/><path d="M12 3v18M4 13h16"/>',home:'<path d="m2 11 10-8 10 8-2 1v9H4v-9Z" fill="#e8d5bc"/><path d="M10 21v-7h4v7"/>',paw:'<path d="M5 17c0-3 4-6 7-6s7 3 7 6-4 4-7 2c-3 2-7 1-7-2Z" fill="#dcae98"/><g fill="#dcae98"><ellipse cx="4" cy="9" rx="2" ry="3"/><ellipse cx="9" cy="5" rx="2" ry="3"/><ellipse cx="15" cy="5" rx="2" ry="3"/><ellipse cx="20" cy="9" rx="2" ry="3"/></g>'};
const ico=k=>'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="#977263" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+art[k]+'</svg>';
const states={book:['学习中','study'],bowl:['吃饭啦','idle'],train:['在路上','idle'],game:['玩一会','idle'],tea:['休息一下','idle'],moon:['睡觉啦','sleep'],heart:['想你','idle'],phone:['可以聊天','idle'],bubble:['发发呆','idle']}, names={bear:'小熊',rabbit:'小兔'};
states.unknown=['未共享','idle'];
let actor='bear', current={bear:'unknown',rabbit:'unknown'}, updated={bear:'未共享',rabbit:'未共享'}, events=[],timer,plant=0;
function now(){return new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'});}
function toast(t){clearTimeout(timer);$('#toast').textContent=t;$('#toast').hidden=false;timer=setTimeout(()=>$('#toast').hidden=true,2500);}
function add(key,msg){events.unshift({key,msg:names[actor]+'：'+msg,time:now()+' · 本地模拟'});events=events.slice(0,12);render();}
function animate(k){if(k==='hug'){const scene=document.createElement('div');scene.className='hug-scene';for(const role of ['bear','rabbit']){const img=document.createElement('img');img.src=ASSETS[role+'-idle'];img.className='hug-'+role;img.alt='';scene.append(img);}const heart=document.createElement('span');heart.innerHTML=ico('heart');scene.append(heart);document.body.append(scene);setTimeout(()=>scene.remove(),1700);return;}const e=document.createElement('div');e.className='float';e.innerHTML=ico(k);document.body.append(e);setTimeout(()=>e.remove(),950);}
function send(k,msg){if(!canWrite()){openConnection();return}operation(async()=>{await transport.rpc('send_signal',{signal_kind:k});animate(k)},'心意已经出发啦');}
function render(){for(const p of ['bear','rabbit']){let key=current[p];$('#'+p+'-img').src=ASSETS[p+'-'+states[key][1]];$('#'+p+'-state').innerHTML=ico(key==='unknown'?'bubble':key)+states[key][0];$('#'+p+'-time').textContent=updated[p];$('#'+p+'-tag').textContent=p===actor?'我':'对方';}$('#switch').textContent=names[actor]+'视角 · 切换';$('#self').textContent='分享'+names[actor]+'的此刻';$('#my-state').textContent='当前：'+states[current[actor]][0];$('#my-icon').innerHTML=ico(current[actor]==='unknown'?'bubble':current[actor]);$('#state-title').textContent='分享'+names[actor]+'的此刻';$('#latest-icon').innerHTML=ico(events[0]?.key||'letter');$('#latest-text').textContent=events[0]?.msg||'小故事还在等你们开始。';$$('[data-status]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.status===current[actor])));let f=$('#feed');f.replaceChildren();if(!events.length){let li=document.createElement('li');li.textContent='小故事还在等你们开始。';f.append(li);}for(const e of events){let li=document.createElement('li'),b=document.createElement('span'),d=document.createElement('div'),t=document.createElement('time');b.className='badge';b.innerHTML=ico(e.key);d.textContent=e.msg;t.textContent=e.time;d.append(t);li.append(b,d);f.append(li);}}

// Connection test: no localStorage, no telemetry, no external auth SDK.
const API_ORIGIN='https://fiqovmuvvshygsvgjfjq.supabase.co';
const PUBLIC_KEY="sb_publishable_W2VHsuZ0JkrtfgGppu7EwQ_0jJF6VGH";
function createTransport(fetcher,clock=()=>Date.now(),vault=null){
 let session=null,sessionEpoch=0,refreshTask=null,saved=null;
 async function request(path,{method='GET',body,token}={}){
  const headers={apikey:PUBLIC_KEY,'Accept':'application/json'};
  if(token)headers.Authorization='Bearer '+token;
  if(body!==undefined)headers['Content-Type']='application/json';
  const controller=new AbortController();let timer;let response,raw;
  try{const result=await Promise.race([(async()=>{const res=await fetcher(API_ORIGIN+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:controller.signal});return {res,raw:await res.text()};})(),new Promise((_,reject)=>{timer=setTimeout(()=>{const e=Error('timeout');e.timeout=true;reject(e);controller.abort()},12000)})]);response=result.res;raw=result.raw;}finally{clearTimeout(timer);}
  let data=null;try{data=raw?JSON.parse(raw):null}catch{}
  if(!response.ok){const e=new Error('request failed');e.status=response.status;throw e}
  return data;
 }
 async function login(email,password){
  const gen=++sessionEpoch;
  const result=await request('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password}});
  if(gen!==sessionEpoch||!result?.access_token||!result?.user?.id)throw Error('missing or canceled session');
  session={token:result.access_token,refresh:result.refresh_token||null,id:result.user.id,until:clock()+Math.max(0,Number(result.expires_in)||0)*1000};
  return session.id;
 }
 function active(){return !!session&&(!!session.refresh||session.until>clock()+3000)}
 function install(result,id,gen){if(gen!==sessionEpoch||!result?.access_token||!result?.refresh_token||result.user?.id!==id||!(Number(result.expires_in)>0))throw Error('invalid refresh');session={token:result.access_token,refresh:result.refresh_token,id,until:clock()+Number(result.expires_in)*1000};}
 async function validateMember(){if(await request('/rest/v1/rpc/little_us_access',{method:'POST',body:{},token:session.token})!==true)throw Object.assign(Error('account not approved'),{unapproved:true,status:403});}
 async function remember(){if(!vault||!session?.refresh)return false;const record={id:session.id,key:crypto.randomUUID(),refresh:session.refresh,until:clock()+2592000000};try{await vault.lock(()=>vault.put(record));saved=record;return true}catch{return false}}
 async function restoreSaved(){if(!vault)throw Object.assign(Error('no saved session'),{status:401});const gen=++sessionEpoch;return vault.lock(async()=>{
  const record=await vault.get();if(!record||typeof record.id!=='string'||typeof record.key!=='string'||typeof record.refresh!=='string'||!Number.isFinite(record.until)||record.until<=clock()){if(record)await vault.remove();throw Object.assign(Error('no saved session'),{status:401});}
  try{const result=await request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:record.refresh}});install(result,record.id,gen);const next={...record,refresh:session.refresh};await vault.put(next);saved=next;await validateMember();return session.id;}
  catch(e){session=null;saved=null;if([400,401,403].includes(e.status)||e.message==='invalid refresh')await vault.remove();throw e;}
 });}
 async function refreshSaved(){const gen=sessionEpoch,expected=saved;return vault.lock(async()=>{
  const record=await vault.get();if(!record||record.key!==expected.key||record.id!==expected.id||record.until<=clock()){session=null;saved=null;throw Object.assign(Error('saved session expired'),{status:401});}
  try{const result=await request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:record.refresh}});install(result,record.id,gen);const next={...record,refresh:session.refresh};await vault.put(next);saved=next;await validateMember();}
  catch(e){if([400,401,403].includes(e.status)||e.message==='invalid refresh'){await vault.remove();session=null;saved=null;}throw e;}
 });}
 async function ensureSession(){
  if(saved){if(saved.until<=clock()){await vault.lock(async()=>{const r=await vault.get();if(r?.key===saved?.key)await vault.remove()});session=null;saved=null;throw Object.assign(Error('saved session expired'),{status:401});}if(session&&session.until>clock()+60000)return;if(refreshTask)return refreshTask;refreshTask=refreshSaved().finally(()=>refreshTask=null);return refreshTask;}
  if(session&&session.until>clock()+60000)return;
  if(session&&!session.refresh&&session.until>clock()+3000)return;
  if(!session?.refresh){session=null;const e=Error('session expired');e.status=401;throw e}
  if(refreshTask)return refreshTask;
  const gen=sessionEpoch,prev=session;
  refreshTask=(async()=>{try{
   const result=await request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:prev.refresh}});
   if(gen!==sessionEpoch||session!==prev)throw Error('session canceled');
   if(!result?.access_token||!result?.refresh_token||result.user?.id!==prev.id)throw Error('invalid refresh');
   session={token:result.access_token,refresh:result.refresh_token,id:prev.id,until:clock()+Math.max(0,Number(result.expires_in)||0)*1000};
  }catch(e){if(gen===sessionEpoch&&session===prev&&(e.status===400||e.status===401||e.status===403||!e.status&&e.message==='invalid refresh')){session=null;}throw e}finally{refreshTask=null;}})();
  return refreshTask;
 }
 async function authorized(path,options={}){
  await ensureSession();
  if(!session){const e=Error('session expired');e.status=401;throw e}
  const gen=sessionEpoch;
  try{return await request(path,{...options,token:session.token})}catch(e){if(e.status===401&&gen===sessionEpoch)session=null;throw e}
 }
 async function logout(){const token=session?.token;const record=saved;if(record&&vault){await vault.lock(async()=>{const current=await vault.get();if(current?.key===record.key)await vault.remove()});}session=null;saved=null;sessionEpoch++;if(token){await request('/auth/v1/logout?scope=local',{method:'POST',token})}}
 return {login,active,remember,restoreSaved,remembered:()=>!!saved,uid:()=>active()?session.id:null,logout,clear:()=>{session=null;saved=null;sessionEpoch++},rpc:(name,args={})=>authorized('/rest/v1/rpc/little_us_'+name,{method:'POST',body:args}),read:(table,query)=>authorized('/rest/v1/little_us_'+table+'?'+query)};
}
const WORKER_SESSION=location.origin==='https://little-us.ckx0047.workers.dev';
// A shared Pages origin must never store an unencrypted refresh token.
// Use an authenticator PRF with user verification; the AES key lives only in memory.
function createPageVault(){
 if(location.origin!=='https://whistling-snow.github.io'||window.top!==window.self||!window.PublicKeyCredential||!navigator.credentials||!navigator.locks?.request||!globalThis.indexedDB||!crypto.subtle)return null;
 let opened=null,key=null,meta=null,pendingEnrollment=null;
 const bytes=n=>crypto.getRandomValues(new Uint8Array(n));
 const aad=new TextEncoder().encode('Little Us Pages encrypted session v1');
 function db(){if(!opened)opened=new Promise((resolve,reject)=>{const r=indexedDB.open('little-us-encrypted-session-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('vault');r.onsuccess=()=>resolve(r.result);r.onerror=r.onblocked=()=>reject(Error('storage unavailable'))});return opened;}
 async function act(mode,fn){const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction('vault',mode),req=fn(tx.objectStore('vault'));tx.oncomplete=()=>resolve(req.result);tx.onerror=tx.onabort=()=>reject(Error('storage unavailable'))});}
 const raw=()=>act('readonly',s=>s.get('current'));
 const lock=fn=>navigator.locks.request('little-us-pages-vault-v1',fn);
 const same=(a,b)=>a&&b&&a.credential===b.credential;
 const clearKey=()=>{key=null;meta=null;pendingEnrollment=null};
 async function derive(credential){const result=credential?.getClientExtensionResults()?.prf?.results?.first;if(!result||result.byteLength!==32)throw Error('PRF unavailable');return crypto.subtle.importKey('raw',result,{name:'AES-GCM'},false,['encrypt','decrypt']);}
 async function enroll(){
  if(pendingEnrollment){
   const m=pendingEnrollment;
   const credential=await navigator.credentials.get({publicKey:{challenge:bytes(32),allowCredentials:[{type:'public-key',id:m.rawId}],userVerification:'required',timeout:60000,extensions:{prf:{eval:{first:m.salt}}}}});
   if(credential?.id!==m.credential)throw Error('wrong credential');key=await derive(credential);meta=m;pendingEnrollment=null;return true;
  }
  const salt=bytes(32);const credential=await navigator.credentials.create({publicKey:{rp:{name:'Little Us'},user:{id:bytes(32),name:'Little Us 本机登录',displayName:'Little Us 本机登录'},challenge:bytes(32),pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',residentKey:'required',userVerification:'required'},timeout:60000,attestation:'none',extensions:{prf:{eval:{first:salt}}}}});
  if(!credential)throw Error('missing credential');const m={credential:credential.id,rawId:new Uint8Array(credential.rawId),salt};
  const prf=credential.getClientExtensionResults()?.prf;
  if(!prf?.results?.first){if(prf?.enabled!==true)throw Error('PRF unavailable');pendingEnrollment=m;return 'verify';}
  key=await derive(credential);meta=m;return true;
 }
 async function unlock(){
  const stored=await raw();if(!stored?.rawId||!stored?.salt)throw Error('no saved session');
  const credential=await navigator.credentials.get({publicKey:{challenge:bytes(32),allowCredentials:[{type:'public-key',id:stored.rawId}],userVerification:'required',timeout:60000,extensions:{prf:{eval:{first:stored.salt}}}}});
  if(credential?.id!==stored.credential)throw Error('wrong credential');const k=await derive(credential);meta={credential:stored.credential,rawId:stored.rawId,salt:stored.salt};key=k;
 }
 async function get(){const stored=await raw();if(!stored||!same(stored,meta)||!key)return null;const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:stored.iv,additionalData:aad},key,stored.cipher);return JSON.parse(new TextDecoder().decode(data));}
 async function put(record){if(!key||!meta)throw Error('vault locked');const iv=bytes(12),cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad},key,new TextEncoder().encode(JSON.stringify(record)));await act('readwrite',s=>s.put({...meta,iv,cipher},'current'));}
 async function remove(){await act('readwrite',s=>s.delete('current'));clearKey();}
 return {lock,get,put,remove,enroll,unlock,clearKey,has:async()=>!!(await raw())};
}
function createPageTransport(fetcher){
 const vault=createPageVault(),direct=createTransport(fetcher,()=>Date.now(),vault);let available=false;
 return {canRemember:()=>!!vault,hasSaved:()=>available,async checkSaved(){try{available=!!vault&&await vault.has()}catch{available=false}return available;},
  async login(email,password){direct.clear();vault?.clearKey();await direct.login(email,password);if(await direct.rpc('access')!==true){direct.clear();throw Object.assign(Error('account not approved'),{unapproved:true,status:403})}if(vault){try{await vault.lock(()=>vault.remove());available=false}catch{direct.clear();throw Error('could not clear old saved login')}}},
  async enroll(){if(!vault||!direct.active())return false;try{const result=await vault.enroll();if(result==='verify')return result;available=await direct.remember();if(!available)vault.clearKey();return available}catch{vault.clearKey();return false}},
  async restore(){if(!vault)throw Error('unavailable');try{await vault.unlock();return await direct.restoreSaved()}catch(e){direct.clear();vault.clearKey();try{available=await vault.has()}catch{available=false}throw e}},
  async forget(){if(vault)await vault.lock(()=>vault.remove());available=false;},
  rpc:(...a)=>direct.rpc(...a),active:()=>direct.active(),uid:()=>direct.uid(),temporary:()=>!direct.remembered(),rememberedLocally:()=>direct.remembered(),
  async logout(){try{await direct.logout()}finally{available=false;vault?.clearKey();direct.clear()}},clear(){direct.clear();vault?.clearKey();}
 };
}

const transport=WORKER_SESSION?createHybridTransport(window.fetch.bind(window)):createPageTransport(window.fetch.bind(window));
// Browser backup is deliberately opt-in, isolated to the dedicated Worker origin.
// IndexedDB credentials are readable by same-origin scripts, unlike HttpOnly cookies.
function createRememberVault(){
 if(!WORKER_SESSION||!navigator.locks?.request||!globalThis.indexedDB)return null;
 let opened=null;
 function db(){if(!opened)opened=new Promise((resolve,reject)=>{const r=indexedDB.open('little-us-private-session',1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('session'))r.result.createObjectStore('session')};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(Error('storage unavailable'));r.onblocked=()=>reject(Error('storage blocked'));});return opened;}
 async function act(mode,fn){const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction('session',mode),req=fn(tx.objectStore('session'));tx.oncomplete=()=>resolve(req.result);tx.onerror=tx.onabort=()=>reject(Error('storage unavailable'));});}
 return {lock:fn=>navigator.locks.request('little-us-direct-session',fn),get:()=>act('readonly',s=>s.get('current')),put:r=>act('readwrite',s=>s.put(r,'current')),remove:()=>act('readwrite',s=>s.delete('current'))};
}
function createHybridTransport(fetcher){
 const vault=createRememberVault(),direct=createTransport(fetcher,()=>Date.now(),vault),cookie=createCookieTransport(fetcher);let selected=cookie,temporary=false;
 async function directLogin(email,password,remember){
  selected=direct;temporary=true;
  try{await direct.login(email,password);if(await direct.rpc('access')!==true){const e=Error('account not approved');e.unapproved=true;throw e;}if(remember&&await direct.remember())temporary=false;}
  catch(e){direct.clear();throw e;}
 }
 return {
  async login(email,password,remember){
   direct.clear();cookie.clear();selected=cookie;temporary=false;
   // Remove older local credential before a deliberate account switch.
   if(vault)await vault.lock(()=>vault.remove()).catch(()=>{});
   try{await cookie.login(email,password,remember);}
   catch(e){if(e.status!==503)throw e;await directLogin(email,password,remember);}
  },
  async restore(){
   if(vault){let record;try{record=await vault.lock(()=>vault.get())}catch{}if(record){selected=direct;temporary=false;return direct.restoreSaved();}}
   selected=cookie;temporary=false;return cookie.restore();
  },
  rpc:(...a)=>selected.rpc(...a),
  active:()=>selected.active(),uid:()=>selected.uid(),
  temporary:()=>temporary,rememberedLocally:()=>selected===direct&&direct.remembered(),
  async logout(){await selected.logout();temporary=false;selected=cookie;},
  clear(){direct.clear();cookie.clear();selected=cookie;temporary=false;}
 };
}
function createCookieTransport(fetcher,clock=()=>Date.now()){
 let session=null,gen=0,pending=null;
 async function call(url,body,token){
  const local=url.startsWith('/api/session/');const headers={'Content-Type':'application/json','Accept':'application/json'};
  if(!local){headers.apikey=PUBLIC_KEY;if(token)headers.Authorization='Bearer '+token;}
  const controller=new AbortController();let timer;
  try{
   const r=await Promise.race([(async()=>{const res=await fetcher(local?url:API_ORIGIN+url,{method:'POST',headers,body:JSON.stringify(body||{}),credentials:local?'same-origin':'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:controller.signal});return {status:res.status,ok:res.ok,data:await res.json()};})(),new Promise((_,reject)=>{timer=setTimeout(()=>{const e=Error('timeout');e.timeout=true;reject(e);controller.abort()},25000)})]);
   if(!r.ok){const e=Error('request failed');e.status=r.status;e.unapproved=local&&r.status===403&&r.data?.error==='not approved';e.stage=local&&typeof r.data?.stage==='string'?r.data.stage:'';throw e;}return r.data;
  }finally{clearTimeout(timer);}
 }
 async function sessionCall(action,body){const n=gen;const perform=()=>call('/api/session/'+action,body);const d=await (navigator.locks?.request?navigator.locks.request('little-us-cookie-session',perform):perform());if(n!==gen)throw Error('canceled');if(!d?.access_token||!d?.user?.id||!(d.expires_in>0))throw Error('invalid session');session={token:d.access_token,id:d.user.id,until:clock()+d.expires_in*1000};return session.id;}
 async function restore(){if(pending)return pending;pending=sessionCall('restore',{}).catch(e=>{if([401,403].includes(e.status))session=null;throw e}).finally(()=>pending=null);return pending;}
 async function login(email,password,remember){gen++;return sessionCall('login',{email,password,remember});}
 async function rpc(name,args={}){if(!session)throw Object.assign(Error('session expired'),{status:401});if(session.until<=clock()+60000)await restore();if(!session)throw Object.assign(Error('session expired'),{status:401});try{return await call('/rest/v1/rpc/little_us_'+name,args,session.token)}catch(e){if(e.status===401)session=null;throw e;}}
 async function logout(){const perform=()=>call('/api/session/logout',{});await(navigator.locks?.request?navigator.locks.request('little-us-cookie-session',perform):perform());session=null;gen++;}
 return {login,restore,rpc,logout,active:()=>!!session,uid:()=>session?.id||null,clear:()=>{session=null;gen++}};
}
const signals={heart:'想你啦',hug:'送来一个抱抱',letter:'今天也喜欢你'};
let pair=null,invite='',busy=false,polling=false,online=false,epoch=0,seenSignals=new Set(),initialSignals=true,pollTask=null;
let deviceEnabled=null,deviceChecked=0,deviceOwner=null;
let snapshotCache=null,snapshotTag=null,deviceRows=[],deviceToken='',lastActivity=Date.now(),lastPoll=0;
let extras=null,extrasAt=0,extrasPair=null;
let noteEdit=null,noteFilter='open',noteDueSeen=new Set(),homeNoteDue=false;
let memoryEdit=null,wishEdit=null,wishFilter='open',calendarSelected=null,calendarMonth=null,calendarEdit=null;
let pushState=null,pushReg=null,pushSub=null,pushAt=0,pushOwner=null,pushPending=false;
const stateDialog=$('#state-dialog'),connectDialog=$('#connection-dialog');
let activeSheet=null,lastFocus=null;
function openSheet(sheet){if(activeSheet===sheet)return;if(activeSheet)closeSheet(activeSheet,false);lastFocus=document.activeElement;activeSheet=sheet;sheet.dataset.open='true';$('#sheet-shade').hidden=false;const first=sheet.querySelector('.sheet-close');if(first)first.focus();}
function closeSheet(sheet,restore=true){sheet.dataset.open='false';if(location.hash==='#'+sheet.id)history.replaceState(null,'',location.pathname+location.search);if(activeSheet===sheet){activeSheet=null;$('#sheet-shade').hidden=true;if(restore&&lastFocus?.focus)lastFocus.focus();}}
$('#sheet-shade').onclick=()=>{if(activeSheet)closeSheet(activeSheet)};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&activeSheet)closeSheet(activeSheet)});
function message(t){$('#connect-result').textContent=t;$('#login-progress').textContent=t;}
function clearView(){ $('#ask-text').value='';usePassword=false;resetWishForm();wishFilter='open';resetMemoryForm();resetCalendarForm();calendarSelected=null;calendarMonth=null;lockDiary();careSnapshot=null;periodSnapshot=null;periodEdit=null;periodPrivacyDirty=false;$('#period-start-date').value='';$('#period-end-date').value='';$('#care-consent').checked=false;$('#cycle-demo').open=false;pushState=null;pushAt=0;pushOwner=null;resetNoteForm();noteFilter='open';noteDueSeen.clear();homeNoteDue=false;extras=null;extrasAt=0;extrasPair=null;pair=null;invite='';online=false;snapshotCache=null;snapshotTag=null;deviceRows=[];clearDeviceToken();current={bear:'unknown',rabbit:'unknown'};updated={bear:'未共享',rabbit:'未共享'};events=[];seenSignals.clear();initialSignals=true;renderConnected();}
function canWrite(){return navigator.onLine!==false&&transport.active()&&!!pair?.rabbit_id&&online&&!busy}
let loginReady=WORKER_SESSION,usePassword=false;
function updateControls(){
 const logged=transport.active(),paired=!!pair?.rabbit_id;
 $('#login-form').hidden=logged||!loginReady||(!usePassword&&!!transport.hasSaved?.());$('#password-fallback').hidden=logged||!loginReady||usePassword||!transport.hasSaved?.();$('#device-unlock').hidden=logged||usePassword||!transport.hasSaved?.();$('#device-unlock').className='full';$('#forget-session').hidden=!logged||!transport.rememberedLocally?.();$('#unlock-welcome').hidden=logged||!loginReady||usePassword||!transport.hasSaved?.();$('#login-other').hidden=logged||!loginReady||usePassword||!transport.hasSaved?.();$('#connect-title').textContent=logged?'设置与连接':transport.hasSaved?.()&&!usePassword?'Little Us':'登录';$('#enable-device-login').hidden=!logged||!transport.canRemember?.()||transport.rememberedLocally?.();for(const id of ['device-unlock','forget-session','enable-device-login'])$('#'+id).disabled=busy;$('#pair-tools').hidden=!logged;$('#connect-result').hidden=!logged;
 $('#unpaired-tools').hidden=!!pair;$('#invite-box').hidden=!invite||paired;
 $('#invite-code').textContent=invite;
 $('#pair-summary').textContent=pair?(paired?'已配对 · '+names[actor]+'身份': '小熊的空间已创建，等待小兔加入。邀请码丢失时可解除后重新创建。'):'还没有配对空间。';
 $('#clear-status').hidden=!paired;$('#leave-pair').hidden=!pair;
 $('#connection-label').textContent=navigator.onLine===false?'离线 · 等待网络':!logged?'未登录 · 私人空间':!online?'连接未确认 · 请刷新':paired?(transport.temporary?.()?'临时登录 · 前台同步':transport.rememberedLocally?.()?'本机已记住 · 前台同步':'已配对 · 前台同步'):(transport.temporary?.()?'临时登录 · 等待配对':transport.rememberedLocally?.()?'本机已记住 · 等待配对':'等待完成配对');
 $('#switch').textContent=logged?(paired?names[actor]+' · 设置':'连接设置'):'登录';
 $('#open-state').disabled=!canWrite();$('#note').disabled=!canWrite();
 $$('#quick button,#states button').forEach(b=>b.disabled=!canWrite());
 $$('#connection-dialog button[type=submit],#create-pair,#refresh-pair,#clear-status,#leave-pair,#logout').forEach(b=>b.disabled=busy);
}
const deviceReportUrl=()=>API_ORIGIN+'/functions/v1/little-us-device-report';
function clearDeviceToken(){deviceToken='';deviceEnabled=null;deviceChecked=0;deviceOwner=null;$('#device-config').textContent='';$('#device-copy-fields').hidden=true;}
async function syncDevice(force=false){if(!transport.active()||!pair?.rabbit_id)return;const uid=transport.uid(),owner=uid+':'+pair.id;if(deviceOwner!==owner){deviceOwner=owner;deviceChecked=0;deviceEnabled=null;}if(!force&&Date.now()-deviceChecked<60000)return;deviceChecked=Date.now();try{const enabled=await transport.rpc('device_enabled');if(deviceOwner===owner&&transport.uid()===uid)deviceEnabled=enabled===true;}catch{if(deviceOwner===owner)deviceEnabled=null;}}
function deviceRender(){
 for(const role of ['bear','rabbit']){const el=$('#'+role+'-device'),id=pair?.[role+'_id'],d=deviceRows.find(x=>x.user_id===id);const age=d?Date.now()-new Date(d.updated_at).getTime():Infinity;const fresh=!!d&&age>=-60000&&age<3600000;el.dataset.fresh=String(fresh);el.textContent=d&&Number.isInteger(d.battery)?(fresh?'':'上次 ') + d.battery+'%'+(fresh?(d.charging?' · 充电中':' · 未充电'):' · '+fmtTime(d.updated_at)):'电量未共享';}
 const mine=deviceRows.find(x=>x.user_id===transport.uid());
 $('#device-tools').hidden=!pair?.rabbit_id;
 $('#device-summary').textContent=deviceEnabled===null?'共享状态暂未确认':deviceEnabled?(mine?'已开启 · '+mine.battery+'%'+(mine.charging?' · 充电中':' · 未充电')+' · '+fmtTime(mine.updated_at):'已开启 · 等待快捷指令首次上报'):'未开启或授权已过期';
 if(mine)$('#device-hint').textContent='最近一次收到数据：'+new Date(mine.updated_at).toLocaleString('zh-CN')+'。如果充电状态未变，请检查该次自动化的运行结果。';$('#device-enable').textContent=deviceEnabled?'重新配置快捷指令':'开启电量共享';
 $('#device-enable').disabled=!canWrite()||deviceEnabled===null;
 $('#device-disable').disabled=!canWrite();$('#device-disable').hidden=deviceEnabled===false;
 $('#device-check').disabled=!canWrite();
}
function renderConnected(){render();updateControls();deviceRender();renderExtras();renderPush();renderCare();renderPeriod();}
const questions=[
 ['如果今天能一起出门，想去哪里？',['散步','看电影','吃好吃的','待在家里']],
 ['今天最想收到哪一种小惊喜？',['一封信','一个抱抱','一首歌','一起聊天']],
 ['下次见面最想做什么？',['拍合照','喝咖啡','吃晚饭','什么也不做']],
 ['想和对方度过怎样的周末？',['睡个懒觉','看展','短途旅行','做顿饭']],
 ['今天想对彼此说什么？',['辛苦啦','慢慢来','想你啦','早点休息']],
 ['如果一起养小动物，想选？',['小猫','小狗','小兔','小熊玩偶']],
 ['最喜欢怎样的天气？',['晴天','雨天','雪天','有风的黄昏']]
];
function dayIndex(d){return Math.floor(Date.parse(d+'T00:00:00Z')/86400000)}
function dailyQuestion(d){const n=dayIndex(d);return questions[Number.isFinite(n)?((n%questions.length)+questions.length)%questions.length:0]}
function renderExtras(){
 const ready=canWrite()&&!!extras&&extrasPair===pair?.id;
 const room=ready?extras.room:null;
 $('#cat').src=ASSETS['cat-'+(room&&['idle','play','sleep'].includes(room.cat)?room.cat:'idle')];
 $('#plant').dataset.style=String(room&&[0,1,2].includes(room.plant)?room.plant:0);
 $('#room-caption').textContent=ready?(room?.cat==='sleep'?'小猫正在睡觉。':room?.cat==='play'?'小猫正在玩毛线球。':'小猫在家等你们。')+' 两边同步。':'完成配对并联网后一起布置小屋。';
 for(const id of ['pet','sleepcat','decor','wakecat','since-save','since-clear','daily-clear'])$('#'+id).disabled=!ready;
 const since=room?.since,day=extras?.day;
 const elapsed=since&&day?dayIndex(day)-dayIndex(since):NaN;
 $('#since-number').textContent=ready&&Number.isFinite(elapsed)&&elapsed>=0?String(elapsed+1)+' 天':'还未设置';
 $('#since-caption').textContent=ready&&since?'从 '+since+' 开始 · 当日计为第1天':'设置你们共同的起始日期，双方都可以修改或清除。';
 const date=$('#since-date');date.max=day||'';date.disabled=!ready;if(document.activeElement!==date&&!date.dataset.editing)date.value=ready&&since?since:'';
 const [q,choices]=dailyQuestion(day||'2026-01-01');$('#daily-question').textContent=q;
 const mine=ready?extras.answers.find(a=>a.user_id===transport.uid()):null;
 const partner=ready?extras.answers.find(a=>a.user_id!==transport.uid()):null;
 for(let i=0;i<4;i++){const b=$('#daily-'+i);b.textContent=choices[i];b.disabled=!ready;b.setAttribute('aria-pressed',String(mine?.choice===i));}
 $('#daily-result').textContent=!ready?'配对后开启每日一问。':mine&&partner?'你：'+choices[mine.choice]+' · 对方：'+choices[partner.choice]:mine?'已回答，等对方也选择后一起揭晓。':partner?'对方已经回答，选好后一起揭晓。':'今天还没有回答。';
 $('#daily-clear').disabled=!ready||!mine;
 renderNotes(ready);renderCalendar(ready);renderWishes(ready);renderMemories(ready);renderDiary();renderOverview(ready);renderQuestions(ready);
}
function resetNoteForm(){
 noteEdit=null;$('#note-body').value='';$('#note-audience').value='both';$('#note-due').value='';$('#note-save').textContent='保存便签';$('#note-cancel').hidden=true;$('#note-compose').open=false;
}
function localInputDate(value){const d=new Date(value);if(!Number.isFinite(d.getTime()))return '';const p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'T'+p(d.getHours())+':'+p(d.getMinutes())}
function dueLabel(n,now=Date.now()){if(!n.due_at)return '';const t=Date.parse(n.due_at);if(!Number.isFinite(t))return '';const d=new Date(t).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});return (n.done?'原定 ':t<=now?'已到期 · ':t-now<=86400000?'即将到期 · ':'提醒于 ')+d}
function renderNotes(ready){
 const list=ready&&Array.isArray(extras?.notes)?extras.notes:[];
 const enabled=ready&&Array.isArray(extras?.notes);
 const role=pair?.rabbit_id===transport.uid()?'rabbit':'bear';
 const myDue=list.filter(n=>!n.done&&(n.audience==='both'||n.audience===role)&&n.due_at&&Date.parse(n.due_at)<=Date.now()+86400000);
 homeNoteDue=enabled&&myDue.length>0;
 $('#latest-title').textContent=homeNoteDue?'记事本提醒':'今天的小故事';
 if(homeNoteDue)$('#latest-text').textContent=myDue.length+' 条提醒 · '+myDue[0].body;
 const due=myDue.filter(n=>Date.parse(n.due_at)<=Date.now());
 if(enabled&&!document.hidden){for(const n of due){const k=n.id+'|'+n.due_at;if(!noteDueSeen.has(k)){noteDueSeen.add(k);toast('记事本有到期提醒');break;}}}
 const pending=list.filter(n=>!n.done).length;
 $('#notes-summary').textContent=enabled?pending+' 条待完成 · '+(list.length-pending)+' 条已完成'+(myDue.length?' · '+myDue.length+' 条与你有关的近期提醒':''):'配对并联网后开启记事本。';
 for(const id of ['note-body','note-audience','note-due','note-save','note-cancel','notes-open','notes-done'])$('#'+id).disabled=!enabled;
 $('#notes-open').setAttribute('aria-pressed',String(noteFilter==='open'));$('#notes-done').setAttribute('aria-pressed',String(noteFilter==='done'));
 const container=$('#notes-list');container.replaceChildren();
 if(!enabled)return;
 const rows=list.filter(n=>n.done===(noteFilter==='done'));
 if(!rows.length){const p=document.createElement('p');p.className='shared-caption';p.textContent=noteFilter==='done'?'完成的事情会留在这里。':'还没有待办事项。';container.append(p);return;}
 const button=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;b.disabled=!enabled;return b};
 for(const n of rows){
  const card=document.createElement('article');card.className='notebook-item';card.dataset.done=String(n.done);
  const body=document.createElement('p');body.className='notebook-body';body.textContent=n.body;
  const meta=document.createElement('p');meta.className='shared-caption';meta.textContent=(n.author_id===pair.bear_id?'小熊':'小兔')+' 写给 '+(n.audience==='both'?'我们两个':names[n.audience]||'对方')+(n.due_at?' · '+dueLabel(n):'')+(n.done?' · '+(n.done_by===pair.bear_id?'小熊':n.done_by===pair.rabbit_id?'小兔':'成员')+'已完成':'');
  const actions=document.createElement('div');actions.className='notebook-actions';
  actions.append(button(n.done?'重新打开':'标记完成',()=>sharedAction('note_action',{p_action:n.done?'reopen':'done',p_id:n.id},n.done?'已重新打开':'已完成')));
  if(n.author_id===transport.uid()){
   actions.append(button('编辑',()=>{noteEdit=n.id;$('#note-compose').open=true;$('#note-body').value=n.body;$('#note-audience').value=n.audience;$('#note-due').value=n.due_at?localInputDate(n.due_at):'';$('#note-save').textContent='保存修改';$('#note-cancel').hidden=false;$('#note-body').focus();}));
   actions.append(button('删除',()=>{if(confirm('删除这条双方可见的便签？'))sharedAction('note_action',{p_action:'delete',p_id:n.id},'已删除便签')}));
  }
  card.append(body,meta,actions);container.append(card);
 }
}
const wishCategories={place:'想去的地方',film:'想看的电影',food:'想吃的东西',activity:'想做的事',other:'其他'};
function resetWishForm(){wishEdit=null;$('#wish-body').value='';$('#wish-category').value='place';$('#wish-save').textContent='保存愿望';$('#wish-cancel').hidden=true;$('#wish-compose').open=false;}
function renderWishes(ready){
 const enabled=ready&&Array.isArray(extras?.wishes),list=enabled?extras.wishes:[];
 for(const id of ['wish-body','wish-category','wish-save','wish-cancel','wish-open','wish-done'])$('#'+id).disabled=!enabled;
 $('#wish-summary').textContent=enabled?list.filter(w=>!w.done).length+' 个等待实现 · '+list.filter(w=>w.done).length+' 个已经实现':'配对并联网后开启愿望清单。';
 $('#wish-open').setAttribute('aria-pressed',String(wishFilter==='open'));$('#wish-done').setAttribute('aria-pressed',String(wishFilter==='done'));
 const container=$('#wish-list');container.replaceChildren();if(!enabled)return;
 const rows=list.filter(w=>w.done===(wishFilter==='done'));
 if(!rows.length){const p=document.createElement('p');p.className='shared-caption';p.textContent=wishFilter==='done'?'实现的愿望会留在这里。':'一起写下第一个愿望吧。';container.append(p);return;}
 const button=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;return b};
 for(const w of rows){
  const card=document.createElement('article');card.className='notebook-item';card.dataset.done=String(w.done);
  const body=document.createElement('p');body.className='notebook-body';body.textContent=w.body;
  const meta=document.createElement('p');meta.className='shared-caption';meta.textContent=(wishCategories[w.category]||'其他')+' · '+(w.author_id===pair.bear_id?'小熊':'小兔')+'添加'+(w.done&&w.done_at?' · '+new Date(w.done_at).toLocaleDateString('zh-CN')+' 实现':'');
  const actions=document.createElement('div');actions.className='notebook-actions';
  actions.append(button(w.done?'重新打开':'实现啦',()=>sharedAction('wish_action',{p_action:w.done?'reopen':'done',p_id:w.id},w.done?'已重新打开':'一起实现了一个愿望')));
  if(w.done&&Array.isArray(extras?.memories)){const saved=extras.memories.some(m=>m.source_wish_id===w.id);const b=button(saved?'已收录回忆':'收进回忆',()=>sharedAction('memory_action',{p_action:'from_wish',p_wish_id:w.id},'已收进共同回忆'));b.disabled=saved;actions.append(b);}
  if(w.author_id===transport.uid()){
   actions.append(button('编辑',()=>{wishEdit=w.id;$('#wish-compose').open=true;$('#wish-body').value=w.body;$('#wish-category').value=w.category;$('#wish-save').textContent='保存修改';$('#wish-cancel').hidden=false;$('#wish-body').focus()}));
   actions.append(button('删除',()=>{if(confirm('删除这条双方可见的愿望？'))sharedAction('wish_action',{p_action:'delete',p_id:w.id},'已删除愿望')}));
  }
  card.append(body,meta,actions);container.append(card);
 }
}
function resetMemoryForm(){memoryEdit=null;$('#memory-body').value='';$('#memory-date').value='';$('#memory-save').textContent='保存回忆';$('#memory-cancel').hidden=true;$('#memory-compose').open=false;}
function renderMemories(ready){
 const enabled=ready&&Array.isArray(extras?.memories),rows=enabled?extras.memories:[];
 for(const id of ['memory-new','memory-body','memory-date','memory-save','memory-cancel'])$('#'+id).disabled=!enabled;
 $('#memory-date').max=extras?.day||'';
 $('#memory-summary').textContent=enabled?rows.length+' 段共同回忆':'完成配对后开启共同回忆。';
 const list=$('#memory-list');list.replaceChildren();if(!enabled)return;
 if(!rows.length){const p=document.createElement('p');p.className='shared-caption';p.textContent='从今天写下第一段回忆吧。';list.append(p);return;}
 const button=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;return b};
 let last='';
 for(const m of rows.slice().sort((a,b)=>b.memory_date.localeCompare(a.memory_date)||b.created_at.localeCompare(a.created_at))){
  if(m.memory_date!==last){last=m.memory_date;const d=document.createElement('h3');d.className='memory-day';d.textContent=last;list.append(d);}
  const item=document.createElement('article');item.className='memory-card';
  const body=document.createElement('p');body.className='notebook-body';body.textContent=m.body;
  const meta=document.createElement('p');meta.className='shared-caption';meta.textContent=(m.author_id===pair.bear_id?'小熊':'小兔')+' 留下'+(m.source_wish_id?' · 实现的愿望':'');
  item.append(body,meta);
  if(m.author_id===transport.uid()){const actions=document.createElement('div');actions.className='notebook-actions';actions.append(button('编辑',()=>{memoryEdit=m.id;$('#memory-body').value=m.body;$('#memory-date').value=m.memory_date;$('#memory-save').textContent='保存修改';$('#memory-cancel').hidden=false;$('#memory-compose').open=true;$('#memory-body').focus();}),button('删除',()=>{if(confirm('删除这段双方可见的回忆？'))operation(async()=>{await transport.rpc('memory_action',{p_action:'delete',p_id:m.id});if(memoryEdit===m.id)resetMemoryForm();extrasAt=0;},'已删除回忆');}));item.append(actions);}
  list.append(item);
 }
}
function localDay(d=new Date()){const p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());}
function validDay(d){if(typeof d!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d))return false;const t=Date.parse(d+'T00:00:00Z');return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===d;}
function monthShift(m,delta){const [y,n]=m.split('-').map(Number),next=localDay(new Date(y,n-1+delta,1)).slice(0,7);return next<'1900-01'?'1900-01':next>'2100-12'?'2100-12':next;}
function monthCells(m){const [y,n]=m.split('-').map(Number),first=new Date(y,n-1,1),count=new Date(y,n,0).getDate();const cells=Array((first.getDay()+6)%7).fill(null);for(let i=1;i<=count;i++)cells.push(m+'-'+String(i).padStart(2,'0'));while(cells.length%7)cells.push(null);return cells;}
function resetCalendarForm(){calendarEdit=null;$('#event-title').value='';$('#event-date').value='';$('#event-repeat').value='once';$('#event-save').textContent='保存安排';$('#event-cancel').hidden=true;$('#event-compose').open=false;}
function editCalendarForm(e){calendarEdit=e?.id||null;$('#event-title').value=e?.title||'';$('#event-date').value=e?.event_date||calendarSelected;$('#event-repeat').value=e?.repeat_yearly?'yearly':'once';$('#event-save').textContent=e?'保存修改':'保存安排';$('#event-cancel').hidden=false;$('#event-compose').open=true;$('#event-title').focus();}
function calendarEvents(d,list,since,shared=[]){
 const out=list.filter(n=>n.due_at&&Number.isFinite(Date.parse(n.due_at))&&localDay(new Date(n.due_at))===d).map(n=>({title:n.body,meta:new Date(n.due_at).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'})+(n.done?' · 已完成':' · 待完成'),done:n.done,note:n}));
 if(validDay(since)&&d>=since&&d.slice(5)===since.slice(5))out.push({title:d===since?'共同起始日':'相伴纪念日',meta:'共同纪念日',done:false});
 for(const e of shared){if(validDay(e.event_date)&&(e.event_date===d||(e.repeat_yearly&&d>=e.event_date&&d.slice(5)===e.event_date.slice(5))))out.push({title:e.title,meta:'全天'+(e.repeat_yearly?' · 每年':'')+' · '+(e.author_id===pair?.bear_id?'小熊':'小兔'),done:false,shared:e});}
 return out;
}
function renderCalendar(ready){
 const enabled=ready&&Array.isArray(extras?.notes);
 const list=enabled?extras.notes:[],since=enabled?extras.room?.since:null,shared=enabled&&Array.isArray(extras?.calendar)?extras.calendar:[],editable=enabled&&Array.isArray(extras?.calendar);
 const today=localDay();if(!calendarSelected)calendarSelected=today;if(!calendarMonth)calendarMonth=calendarSelected.slice(0,7);
 $('#calendar-month').textContent=calendarMonth.replace('-',' 年 ')+' 月';
 const grid=$('#calendar-grid');grid.replaceChildren();
 for(const day of ['一','二','三','四','五','六','日']){const x=document.createElement('span');x.className='calendar-weekday';x.textContent=day;grid.append(x);}
 for(const d of monthCells(calendarMonth)){
  if(!d){grid.append(document.createElement('span'));continue;}
  const b=document.createElement('button');b.type='button';b.className='calendar-day';b.textContent=String(Number(d.slice(-2)));b.dataset.today=String(d===today);b.setAttribute('aria-pressed',String(d===calendarSelected));
  const events=calendarEvents(d,list,since,shared);const mark=periodMark(d);if(mark)b.dataset.cycle=mark;if(events.length){b.dataset.events='true';b.setAttribute('aria-label',d+'，'+events.length+' 项'+(mark?'，'+(mark==='actual'?'实际经期':'预计经期') : ''));}else if(mark)b.setAttribute('aria-label',d+'，'+(mark==='actual'?'实际经期':'预计经期'));
  b.onclick=()=>{calendarSelected=d;renderCalendar(canWrite()&&!!extras);};grid.append(b);
 }
 const agenda=$('#calendar-agenda');agenda.replaceChildren();const events=calendarEvents(calendarSelected,list,since,shared);
 const selectedMark=periodMark(calendarSelected),periodLabel=selectedMark==='actual'?' · 实际经期':selectedMark==='estimate'?' · 预计经期':'';$('#calendar-summary').textContent=enabled?calendarSelected+' · '+events.length+' 项安排'+periodLabel:'连接后显示共同日历';$('#calendar-preview').textContent=enabled?events.length+' 项安排 ›':'查看日程 ›';$('#calendar-preview-sub').textContent=events[0]?.title||'添加日程或待办';$('#selected-detail-title').textContent=calendarSelected+periodLabel;
 for(const event of events){const row=document.createElement('article');row.className='calendar-event';row.dataset.done=String(event.done);const title=document.createElement('strong');title.textContent=event.title;const meta=document.createElement('p');meta.className='calendar-meta';meta.textContent=event.meta;row.append(title,meta);
  if(event.note&&enabled){const a=document.createElement('div');a.className='notebook-actions';a.append(button(event.done?'重新打开':'完成',()=>sharedAction('note_action',{p_action:event.done?'reopen':'done',p_id:event.note.id},'已更新待办')));row.append(a);}if(editable&&event.shared?.author_id===transport.uid()){const actions=document.createElement('div');actions.className='notebook-actions';const b=document.createElement('button');b.type='button';b.textContent='编辑';b.onclick=()=>editCalendarForm(event.shared);const del=document.createElement('button');del.type='button';del.textContent='删除';del.onclick=()=>{if(confirm('删除这条共享安排？如果每年重复，将同时删除所有重复日期。'))operation(async()=>{await transport.rpc('calendar_action',{p_action:'delete',p_id:event.shared.id});if(calendarEdit===event.shared.id)resetCalendarForm();extrasAt=0;},'已删除安排');};actions.append(b,del);row.append(actions);}agenda.append(row);}
 $('#calendar-add').disabled=!enabled;
 for(const id of ['event-new','event-title','event-date','event-repeat','event-save','event-cancel'])$('#'+id).disabled=!editable;
 $('#event-capacity').textContent=editable?'双方可见 · '+shared.length+'/200 条安排 · 不自动发出通知':'独立安排需配对并联网后使用。';
}
// Private owner-controlled cycle diary: no RPC, no analytics, no cross-device sharing.
// Only encrypted records persist. A separate passphrase is required for every unlock.
let diary=null,diaryBusy=false,diaryEpoch=0;
const diaryBytes=n=>crypto.getRandomValues(new Uint8Array(n));
const diaryEnc=new TextEncoder(),diaryDec=new TextDecoder();
const diary64=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
const diaryUn64=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
async function diaryName(uid){const hash=await crypto.subtle.digest('SHA-256',diaryEnc.encode('Little Us private cycle '+uid));return 'lu-cycle-v1-'+Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('');}
async function diaryKey(pass,salt){const material=await crypto.subtle.importKey('raw',diaryEnc.encode(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
async function diarySeal(d,records){const iv=diaryBytes(12),cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:diaryEnc.encode(d.name)},d.key,diaryEnc.encode(JSON.stringify(records)));return JSON.stringify({v:1,salt:diary64(d.salt),iv:diary64(iv),cipher:diary64(cipher)});}
async function diaryRead(d,raw){const envelope=JSON.parse(raw);if(envelope.v!==1)throw Error('unsupported storage');const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:diaryUn64(envelope.iv),additionalData:diaryEnc.encode(d.name)},d.key,diaryUn64(envelope.cipher));const records=JSON.parse(diaryDec.decode(plain));if(!Array.isArray(records)||records.length>300||records.some(x=>!validDay(x.start)||x.end!==null&&(!validDay(x.end)||x.end<x.start)))throw Error('invalid diary');return records;}
function lockDiary(){diaryEpoch++;diary=null;$('#cycle-pass').value='';$('#cycle-confirm').value='';$('#cycle-start').value='';$('#cycle-end').value='';$('#cycle-consent').checked=false;$('#cycle-status').textContent='记录已锁定';renderDiary();}
function renderDiary(){const enabled=transport.active()&&!!transport.uid()&&!!crypto.subtle&&!!navigator.locks?.request;$('#cycle-auth').hidden=!enabled||!!diary;$('#cycle-locked').hidden=enabled;$('#cycle-private').hidden=!diary;$('#cycle-records').replaceChildren();const grid=$('#cycle-grid');grid.replaceChildren();if(!diary)return;$('#cycle-month').textContent=diary.month.replace('-',' 年 ')+' 月';for(const d of ['一','二','三','四','五','六','日']){const e=document.createElement('span');e.className='calendar-weekday';e.textContent=d;grid.append(e);}for(const day of monthCells(diary.month)){const e=document.createElement(day?'button':'span');e.className='calendar-day';if(day){e.type='button';e.disabled=day>localDay();e.dataset.today=String(day===localDay());e.onclick=()=>{if(!diary)return;const record=diary.records.find(r=>day>=r.start&&day<=(r.end||localDay()));diary.edit=record?.start||null;$('#cycle-start').value=record?.start||day;$('#cycle-end').value=record?.end||'';$('#cycle-start').focus();};e.textContent=String(Number(day.slice(-2)));if(diary.records.some(r=>day>=r.start&&day<=(r.end||localDay())))e.dataset.cycle='actual';}grid.append(e);}for(const r of [...diary.records].sort((a,b)=>b.start.localeCompare(a.start))){const row=document.createElement('article');row.className='calendar-event';const title=document.createElement('strong');title.textContent=r.start+' 至 '+(r.end||'尚未结束');const edit=document.createElement('button');edit.type='button';edit.textContent='修改';edit.onclick=()=>{if(!diary)return;$('#cycle-start').value=r.start;$('#cycle-end').value=r.end||'';diary.edit=r.start;};const del=document.createElement('button');del.type='button';del.textContent='删除';del.onclick=()=>{if(confirm('删除本机这条记录？'))diaryChange(records=>records.filter(x=>x.start!==r.start));};const actions=document.createElement('div');actions.className='notebook-actions';actions.append(edit,del);row.append(title,actions);$('#cycle-records').append(row);}}
async function unlockDiary(create){if(diaryBusy||!transport.active())return;const uid=transport.uid(),generation=diaryEpoch;const pass=$('#cycle-pass').value,confirmation=$('#cycle-confirm').value;$('#cycle-pass').value='';$('#cycle-confirm').value='';if(pass.length<12||create&&(pass!==confirmation||!$('#cycle-consent').checked)){$('#cycle-status').textContent='请输入至少 12 位独立口令；创建时需确认口令并同意本机私密保存。';return;}diaryBusy=true;try{const name=await diaryName(uid);const next=await navigator.locks.request(name,async()=>{const stored=localStorage.getItem(name);if(create&&stored)throw Error('already created');if(!create&&!stored)throw Error('missing diary');const salt=stored?diaryUn64(JSON.parse(stored).salt):diaryBytes(16);const key=await diaryKey(pass,salt);const d={name,key,salt,uid,month:localDay().slice(0,7),edit:null};if(stored){d.records=await diaryRead(d,stored)}else{d.records=[];const sealed=await diarySeal(d,[]);if(diaryEpoch!==generation||transport.uid()!==uid)throw Error('canceled');localStorage.setItem(name,sealed)}return d;});if(diaryEpoch!==generation||transport.uid()!==uid)return;diary=next;$('#cycle-status').textContent='已解锁 · 仅本机可见';renderDiary();}catch{$('#cycle-status').textContent=create?'创建未完成：可能已存在记录或浏览器存储不可用。':'无法解锁：请核对独立口令及本机记录。'}finally{diaryBusy=false;}}
async function diaryChange(change){if(!diary||diaryBusy)return;const d=diary,generation=diaryEpoch;diaryBusy=true;try{const records=await navigator.locks.request(d.name,async()=>{const raw=localStorage.getItem(d.name);if(!raw)throw Error('deleted');const current=await diaryRead(d,raw);const next=change(current);if(next.length>300)throw Error('too many records');const sealed=await diarySeal(d,next);if(diaryEpoch!==generation||transport.uid()!==d.uid)throw Error('canceled');localStorage.setItem(d.name,sealed);return next;});if(diary!==d)return;d.records=records;d.edit=null;$('#cycle-start').value='';$('#cycle-end').value='';renderDiary();$('#cycle-status').textContent='已加密保存到本机';}catch{$('#cycle-status').textContent='保存未完成，请重试。'}finally{diaryBusy=false;}}
$('#cycle-create').onclick=()=>unlockDiary(true);$('#cycle-unlock').onclick=()=>unlockDiary(false);$('#cycle-lock').onclick=lockDiary;
$('#cycle-erase-locked').onclick=async()=>{if(diaryBusy||!transport.active()||!confirm('忘记口令时只能永久删除你在本机的记录。确定删除？'))return;const uid=transport.uid(),g=diaryEpoch;diaryBusy=true;try{const name=await diaryName(uid);await navigator.locks.request(name,()=>{if(g!==diaryEpoch||uid!==transport.uid())throw Error('canceled');localStorage.removeItem(name)});$('#cycle-status').textContent='本机记录已删除'}catch{$('#cycle-status').textContent='删除失败，请重试。'}finally{diaryBusy=false;}};
$('#cycle-delete-all').onclick=async()=>{if(!diary||diaryBusy||!confirm('永久删除本机全部经期记录？无法恢复。'))return;const d=diary;diaryBusy=true;try{await navigator.locks.request(d.name,()=>localStorage.removeItem(d.name));lockDiary();$('#cycle-status').textContent='本机记录已删除'}catch{$('#cycle-status').textContent='删除失败，请重试。'}finally{diaryBusy=false;}};
$('#cycle-form').onsubmit=e=>{e.preventDefault();if(!diary)return;const start=$('#cycle-start').value,end=$('#cycle-end').value||null,edit=diary.edit,today=localDay();if(!validDay(start)||start>today||start<'1900-01-01'||end&&(!validDay(end)||end<start||end>today)){$('#cycle-status').textContent='请选择实际发生的日期，结束日期可暂时留空。';return;}diary.month=start.slice(0,7);diaryChange(records=>[...records.filter(x=>x.start!==start&&x.start!==edit),{start,end}]);};
$('#cycle-start-today').onclick=()=>{if(!diary)return;$('#cycle-start').value=localDay();$('#cycle-end').value='';diary.edit=null;$('#cycle-start').focus();};$('#cycle-end-today').onclick=()=>{if(!diary)return;const r=diary.records.filter(x=>!x.end).sort((a,b)=>b.start.localeCompare(a.start))[0];if(!r){toast('没有尚未结束的记录');return;}diary.edit=r.start;$('#cycle-start').value=r.start;$('#cycle-end').value=localDay();$('#cycle-end').focus();};
$('#cycle-prev').onclick=()=>{if(diary){diary.month=monthShift(diary.month,-1);renderDiary()}};$('#cycle-next').onclick=()=>{if(diary){diary.month=monthShift(diary.month,1);renderDiary()}};
document.addEventListener('visibilitychange',()=>{if(document.hidden){lockDiary();careSnapshot=null;periodSnapshot=null;periodEdit=null;periodPrivacyDirty=false;$('#care-consent').checked=false;renderCare();renderPeriod();renderCalendar(false)}});

// Deliberately independent of the private local diary. No dates, history or automatic sharing.
let careSnapshot=null,periodSnapshot=null,periodEdit=null,periodPrivacyDirty=false;
const careLabel={period_now:'经期中',care:'今天想多一点关心'};
function activeCare(x){return !!x&&Object.hasOwn(careLabel,x.status)&&Date.parse(x.expires_at)>Date.now();}
// An open, actual record is required. Estimates and old/ended records never activate care.
function currentPeriod(records){const today=extras?.day||localDay();return !!records?.some(x=>!x.end&&x.start<=today);}
function rabbitCareEligible(s){return !!s?.enabled&&s.actual===true&&actor==='rabbit'&&pair?.rabbit_id===transport.uid()&&currentPeriod(s.mine);}
function renderCare(){
 const ready=!document.hidden&&!!pair?.rabbit_id&&online&&transport.active()&&!!careSnapshot;
 const mine=ready&&activeCare(careSnapshot.mine)?careSnapshot.mine:null;
 const partner=ready&&activeCare(careSnapshot.partner)?careSnapshot.partner:null;
 $('#care-tools').hidden=!ready;
 $('#care-send').disabled=!ready||busy||!$('#care-consent').checked;
 $('#care-revoke').disabled=!ready||busy||!mine;
 const period=!document.hidden&&online&&transport.active()&&pair?.rabbit_id?periodSnapshot:null;
 const ownPeriod=!!period?.enabled&&actor==='rabbit'&&pair?.rabbit_id===transport.uid()&&currentPeriod(period.mine);
 const eligible=rabbitCareEligible(period);
 const ownRequest=eligible&&mine?.status==='care';
 $('#home-care-request').hidden=!ownPeriod;
 $('#care-request-button').hidden=!eligible;
 $('#care-sharing-link').hidden=!ownPeriod||eligible;
 $('#care-request-button').disabled=!eligible||!ready||!canWrite();
 $('#care-request-button').setAttribute('aria-pressed',String(ownRequest));
 $('#care-request-label').textContent=ownRequest?'已开启 · 点击取消':'今天想多一点关心';
 $('#care-request-button').setAttribute('aria-label',ownRequest?'取消今天的关怀':'今天想多一点关心');
 // Temporary period sharing is managed independently. No general care request here.
 $('#care-mine').textContent=mine?.status==='period_now'?'已分享经期状态 · 有效至 '+new Date(mine.expires_at).toLocaleString('zh-CN'):'未临时共享经期状态';
 $('#care-revoke').disabled=!ready||busy||mine?.status!=='period_now';
 const sharedCurrentPeriod=!!period&&currentPeriod(period.partner);
 const inPeriod=sharedCurrentPeriod||partner?.status==='period_now';
 const estimate=period?.partner_estimate;
 const requesting=actor==='bear'&&pair?.bear_id===transport.uid()&&sharedCurrentPeriod&&partner?.status==='care';
 const hasInfo=inPeriod||!!estimate;
 const partnerName=names[actor==='bear'?'rabbit':'bear'];
 $('#care-incoming').hidden=!transport.active()||!pair?.rabbit_id||actor==='rabbit'&&!hasInfo;
 $('#care-avatar').src=ASSETS[(actor==='bear'?'rabbit':'bear')+'-idle'];
 $('#care-person-name').textContent=partnerName;
 $('#care-partner').textContent=inPeriod?'正在经期':estimate?'已共享预计范围':ready||period?'暂未共享经期状态':'暂时无法确认共享状态';
 $('#care-partner-estimate').hidden=!estimate;$('#care-partner-estimate').textContent=estimate?'预计下次：'+estimate.start+' 至 '+estimate.end+'（仅参考）':'';
 $('#care-partner-hug').disabled=!canWrite();
 $('#home-care').hidden=!requesting;
 $('#home-care-text').textContent=requesting?'小兔今天想多一点关心。':'';
 $('#home-care-hug').disabled=!canWrite();
 $('#care-preview').textContent=inPeriod?partnerName+'正在经期 ›':'经期与关怀 ›';
}
async function syncCare(){
 if(!pair?.rabbit_id||!transport.active()){careSnapshot=null;return;}
 const g=epoch,id=pair.id,uid=transport.uid();try{const s=await transport.rpc('cycle_share_read');if(document.hidden||g!==epoch||pair?.id!==id||uid!==transport.uid())return;if(!s||!Object.hasOwn(s,'mine')||!Object.hasOwn(s,'partner'))throw Error('invalid care status');careSnapshot=s;}catch{if(g===epoch)careSnapshot=null;}
}
$('#home-care-hug').onclick=()=>send('hug','送来一个抱抱');$('#care-consent').onchange=renderCare;
$('#care-send').onclick=()=>{if(!canWrite()||!careSnapshot||!$('#care-consent').checked)return;const status=$('#care-status-choice').value;if(!Object.hasOwn(careLabel,status))return;if(!confirm((activeCare(careSnapshot.mine)&&careSnapshot.mine.status==='care'?'这会替换你在「窗」分享的关怀状态。':'')+'仅分享「'+careLabel[status]+'」给当前伴侣，24 小时后自动失效。不会上传私密日记。确认分享？'))return;$('#care-consent').checked=false;operation(async()=>{if(await transport.rpc('cycle_share_write',{p_status:status})!==true)throw Error('share failed');careSnapshot=null;},'已主动分享，可随时撤回');};
$('#care-revoke').onclick=()=>{if(!canWrite()||!activeCare(careSnapshot?.mine)||careSnapshot.mine.status!=='period_now')return;operation(async()=>{if(await transport.rpc('cycle_share_write',{p_status:null})!==true)throw Error('revoke failed');careSnapshot=null;},'已撤回我的分享');};
$('#care-request-button').onclick=()=>{
 if(!canWrite()||document.hidden||!careSnapshot||!rabbitCareEligible(periodSnapshot))return;
 const revoke=activeCare(careSnapshot.mine)&&careSnapshot.mine.status==='care';
 // The recipient and actual date permission are already configured; the deliberate tap is the action.
 operation(async()=>{if(await transport.rpc('cycle_share_write',{p_status:revoke?null:'care'})!==true)throw Error('share failed');careSnapshot=null;},revoke?'已取消关怀':'已开启今天的关怀');
};
$('#care-sharing-link').onclick=()=>{if(actor!=='rabbit'||pair?.rabbit_id!==transport.uid())return;$('[data-tab=moment]').click();showMoment('cycle-settings');renderPeriod();$('#period-privacy').open=true;};
$('#care-request-icon').innerHTML=ico('care');
$('#care-partner-hug').innerHTML=ico('hug')+'送个抱抱';$('#care-partner-hug').onclick=()=>send('hug','送来一个抱抱');


function button(label,fn){const b=document.createElement("button");b.type="button";b.textContent=label;b.onclick=fn;b.disabled=!canWrite();return b;}
function periodMark(day){
 if(!periodSnapshot||document.hidden||!online||!pair?.rabbit_id)return '';
 const s=periodSnapshot,today=extras?.day||localDay();
 if([...s.mine,...s.partner].some(p=>day>=p.start&&day<=(p.end||today)))return 'actual';
 if([s.estimate,s.partner_estimate].some(p=>p&&day>=p.start&&day<=p.end))return 'estimate';
 return '';
}
async function syncPeriod(){
 if(document.hidden||!pair?.rabbit_id||!transport.active()){periodSnapshot=null;return;}
 const g=epoch,id=pair.id,uid=transport.uid();
 try{const s=await transport.rpc('cycle_calendar_read');if(g!==epoch||pair?.id!==id||uid!==transport.uid()||document.hidden)return;if(!s||!Array.isArray(s.mine)||!Array.isArray(s.partner))throw Error('invalid period');periodSnapshot=s;}catch{if(g===epoch)periodSnapshot=null;}
}
function periodAction(action,args={},msg='已保存'){
 if(!canWrite()||!periodSnapshot)return;
 operation(async()=>{if(await transport.rpc('cycle_calendar_action',{p_action:action,...args})!==true)throw Error('period action failed');periodEdit=null;periodPrivacyDirty=false;$('#period-start-date').value='';$('#period-end-date').value='';await syncPeriod();
 if(actor==='rabbit'&&pair?.rabbit_id===transport.uid()&&periodSnapshot&&!rabbitCareEligible(periodSnapshot)){
  await syncCare();
  if(activeCare(careSnapshot?.mine)&&careSnapshot.mine.status==='care'){
   try{if(await transport.rpc('cycle_share_write',{p_status:null})===true)careSnapshot=null;}catch{/* UI already hides the request; server expiry remains as fallback. */}
  }
 }
 },msg);
}
function activePeriod(){return periodSnapshot?.mine?.find(x=>!x.end);}
function periodQuick(){const p=activePeriod(),today=extras?.day||localDay();periodAction('save',p?{p_start:p.start,p_end:today,p_old:p.start}:{p_start:today},p?'已记录经期结束':'已记录今天开始');}
function renderPeriod(){
 const ready=canWrite()&&!document.hidden&&!!periodSnapshot;
 const s=!document.hidden&&online&&transport.active()&&pair?.rabbit_id?periodSnapshot:null,p=s?.mine?.find(x=>!x.end);
 const owner=!!s&&(actor==='rabbit'||s.enabled);
 $('#care-owner').hidden=!owner;
 $('#care-unavailable').hidden=!!s||!!(transport.active()&&pair?.rabbit_id&&actor==='bear');
 $('#period-setup').hidden=!!s?.enabled;$('#period-controls').hidden=!s?.enabled;
 $('#period-activate').disabled=!ready;$('#period-activate-secondary').disabled=!ready;
 $('#period-management').hidden=!s;$('#period-settings-data').hidden=!s?.enabled;$('#period-settings-setup').hidden=!!s?.enabled;
 $('#period-main-action').hidden=!s?.enabled;$('#period-main-action').textContent=p?'今天结束了':'今天来了';$('#period-main-action').disabled=!ready;
 $('#period-start').hidden=!!p;$('#period-end').hidden=!p;
 $('#period-start').disabled=!ready;$('#period-end').disabled=!ready;
 $('#period-status').textContent=p?'经期中 · '+p.start.slice(5).replace('-',' 月 ')+' 日开始':s?.mine?.length?'当前没有进行中的记录':'等待第一次记录';
 $('#period-estimate').textContent=s?.estimate?'预计下次：'+s.estimate.start+' 至 '+s.estimate.end:'记录几次经期后，会显示预计范围。';
 $('#period-estimate-note').hidden=!s?.estimate;
 if(!periodPrivacyDirty){$('#period-share-actual').checked=!!s?.actual;$('#period-share-forecast').checked=!!s?.forecast;}
 const h=$('#period-history');h.replaceChildren();
 for(const x of (s?.mine||[]).slice().reverse()){const a=document.createElement('article');a.className='calendar-event';const t=document.createElement('strong');t.textContent=x.start+' 至 '+(x.end||'进行中');a.append(t,button('编辑',()=>{periodEdit=x.start;$('#period-start-date').value=x.start;$('#period-end-date').value=x.end||'';$('#period-start-date').focus();}),button('删除',()=>{if(confirm('删除这一条经期记录？'))periodAction('delete',{p_start:x.start},'已删除记录');}));h.append(a);}
 renderCare();
 renderCalendar(canWrite()&&!!extras&&extrasPair===pair?.id);
}
$('#period-activate').onclick=()=>{if(confirm('开启后，经期日期将保存在自己的云端账户中（非端到端加密）；默认不向伴侣共享。旧本机日记不会上传。确认开启？'))periodAction('activate',{},'已开启私人经期日历');};
$('#period-activate-secondary').onclick=()=>$('#period-activate').onclick();
$('#period-start').onclick=periodQuick;$('#period-end').onclick=periodQuick;$('#period-main-action').onclick=periodQuick;
$('#period-form').onsubmit=e=>{e.preventDefault();const start=$('#period-start-date').value,end=$('#period-end-date').value||null,today=extras?.day||localDay();if(!validDay(start)||start>today||end&&(!validDay(end)||end<start||end>today)){toast('请检查开始和结束日期');return;}periodAction('save',{p_start:start,p_end:end,p_old:periodEdit},'已保存经期日期');};
for(const id of ['period-share-actual','period-share-forecast'])$('#'+id).onchange=()=>{periodPrivacyDirty=true;};
$('#period-permissions').onclick=()=>{const actual=$('#period-share-actual').checked,forecast=$('#period-share-forecast').checked;if((actual||forecast)&&!confirm('确认对当前伴侣开启所选范围的持续共享？可随时撤回。'))return;periodAction('permissions',{p_actual:actual,p_forecast:forecast},'已保存共享选择');};
$('#period-erase').onclick=()=>{if(confirm('永久删除云端经期日历与共享授权？旧本机加密日记不受影响。'))periodAction('erase',{},'已删除云端经期日历');};
async function syncExtras(force=false){
 if(!pair?.rabbit_id||!transport.active())return;
 const id=pair.id,g=epoch;
 if(!force&&extrasPair===id&&Date.now()-extrasAt<30000)return;
 try{const d=await transport.rpc('extras');if(g!==epoch||pair?.id!==id)return;if(!d||!Array.isArray(d.answers)||typeof d.day!=='string')throw Error('invalid extras');try{d.questions=await transport.rpc('questions_read');if(!Array.isArray(d.questions))d.questions=null;}catch{d.questions=null;}if(g!==epoch||pair?.id!==id)return;extras=d;extrasPair=id;extrasAt=Date.now();}catch{if(g===epoch){extras=null;extrasPair=null;}}
}
function sharedAction(name,args,ok){if(!canWrite()||!extras)return;operation(async()=>{await transport.rpc(name,args);extrasAt=0;},ok)}
function pushSupported(){return 'Notification' in window&&'serviceWorker' in navigator&&'PushManager' in window;}
function pushInstalled(){return !/iPhone|iPad|iPod/.test(navigator.userAgent||'')||navigator.standalone===true||window.matchMedia?.('(display-mode: standalone)').matches===true;}
function decodePushKey(s){return Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-s.length%4)%4)),c=>c.charCodeAt(0));}
function renderPush(){
 const enabled=!!pair?.rabbit_id&&online&&transport.active()&&!busy&&!pushPending;
 const usable=pushSupported()&&pushInstalled();
 const permission=pushSupported()?Notification.permission:'unsupported';
 $('#push-tools').hidden=!pair?.rabbit_id;
 $('#push-status').textContent=!pushSupported()?'当前浏览器不支持 Web Push。':!pushInstalled()?'请从 iPhone 主屏幕的 Little Us 图标进入。':permission==='denied'?'系统通知权限已关闭，请在系统设置中修改。':!pushState?.ready?'后台推送服务尚未启用，可先测试系统权限。':pushState.registered?'本机已登记通知'+(pushState.last_result==='queued'?' · 测试已排队':pushState.last_result==='expired'?' · 后台未及时处理，请检查连接':pushState.last_result==='accepted'?' · 推送服务已接收（不代表已显示）':pushState.last_result==='failed'?' · 最近发送失败':pushState.last_result==='attempting'?' · 后台已领取，尚未确认送达':''):'本机通知未开启';
 $('#push-enable').disabled=!enabled||!usable||!pushState?.ready||!pushReg||permission==='denied';
 $('#push-diagnostic').textContent=pushState?.registered?'后台测试：'+({queued:'等待后台处理',attempting:'已领取，等待结果',accepted:'推送服务已接收，请查看锁屏',failed:'发送失败',expired:'任务已过期'}[pushState.last_result]||'尚未有本机测试记录'):'先开启本机通知，再测试锁屏推送。';$('#push-test').disabled=!enabled||!pushState?.registered||permission!=='granted';
 $('#push-local-test').disabled=!enabled||!usable||!pushReg||permission==='denied';
 $('#push-disable').disabled=!enabled||!usable||!pushReg;
 $('#push-disable-all').disabled=!enabled;
 for(const id of ['push-reminders','push-interactions'])$('#'+id).disabled=!enabled||!usable||!pushState?.ready;
}
async function syncPush(force=false){
 if(!pushSupported()||!pushInstalled()||!pair?.rabbit_id||!transport.active())return;
 const uid=transport.uid(),g=epoch;if(!force&&pushOwner===uid&&Date.now()-pushAt<120000)return;
 try{pushReg=await navigator.serviceWorker.getRegistration('./');if(!pushReg?.active)return;pushSub=await pushReg.pushManager.getSubscription();const s=await transport.rpc('push_settings',{p_endpoint:pushSub?.endpoint||null});if(g!==epoch||uid!==transport.uid())return;
 if(!s||typeof s.ready!=='boolean')throw Error('invalid status');if(pushOwner!==uid){$('#push-reminders').checked=s.reminders!==false;$('#push-interactions').checked=s.interactions===true;}pushState=s;pushOwner=uid;pushAt=Date.now();
 }catch{if(g===epoch)pushState=null;}
}
async function revokeLocalPush(all=false){
 if(!pushSupported()&&!all)return;
 const reg=await navigator.serviceWorker?.getRegistration('./');const sub=await reg?.pushManager?.getSubscription();
 if(all)await transport.rpc('push_action',{p_action:'disable_all'});
 else if(sub)await transport.rpc('push_action',{p_action:'disable',p_endpoint:sub.endpoint});
 if(sub)await sub.unsubscribe();pushState=null;pushSub=null;pushAt=0;
}
$('#push-enable').onclick=async()=>{
 if(!canWrite()||!pushReg||!pushState?.ready||pushPending)return;
 if(!$('#push-reminders').checked&&!$('#push-interactions').checked){toast('请至少选择一种通知');return;}
 pushPending=true;
 try{const permission=Notification.permission==='granted'?'granted':await Notification.requestPermission();if(permission!=='granted'){toast('未开启系统通知');return;}
 const uid=transport.uid();if(!uid||!pair?.rabbit_id)throw Error('session changed');
 let sub=await pushReg.pushManager.getSubscription();const existing=sub?.options?.applicationServerKey;
 const serverKey=decodePushKey(pushState.public_key);
 if(sub&&existing&&Array.from(new Uint8Array(existing)).join(',')!==Array.from(serverKey).join(',')){await transport.rpc('push_action',{p_action:'disable',p_endpoint:sub.endpoint});await sub.unsubscribe();sub=null;}
 if(!sub)sub=await pushReg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:serverKey});
 const data=sub.toJSON();if(!data.keys?.p256dh||!data.keys?.auth||transport.uid()!==uid)throw Error('invalid subscription');
 try{await transport.rpc('push_action',{p_action:'enable',p_endpoint:sub.endpoint,p_p256dh:data.keys.p256dh.replace(/=+$/,''),p_auth:data.keys.auth.replace(/=+$/,''),p_reminders:$('#push-reminders').checked,p_interactions:$('#push-interactions').checked});}
 catch(e){await sub.unsubscribe().catch(()=>{});throw e;}
 pushSub=sub;pushAt=0;await syncPush(true);toast('本机通知已登记，请发送测试通知');
 }catch{toast('通知开启失败，请检查系统权限与网络');}finally{pushPending=false;renderPush();}
};
$('#push-local-test').onclick=async()=>{if(!canWrite()||!pushReg||pushPending)return;pushPending=true;try{const permission=Notification.permission==='granted'?'granted':await Notification.requestPermission();if(permission!=='granted'){toast('系统通知未授权');return;}await pushReg.showNotification('Little Us',{body:'这是一条本机测试通知，不代表后台推送已经连接。',tag:'lu-local-test',data:{tab:'moment'}});toast('已请求系统显示本机测试通知');}catch{toast('系统通知测试失败');}finally{pushPending=false;renderPush()}};
$('#push-test').onclick=()=>{if(!canWrite()||!pushSub||!pushState?.registered)return;operation(async()=>{const accepted=await transport.rpc('push_action',{p_action:'test',p_endpoint:pushSub.endpoint});pushAt=0;if(!accepted){const e=Error('test throttled');e.pushWait=true;throw e;}},'已提交后台测试请求 · 请锁屏检查')};
$('#push-disable').onclick=()=>{if(!canWrite())return;operation(async()=>{await revokeLocalPush();},'已关闭本机通知')};
$('#push-disable-all').onclick=()=>{if(!canWrite()||!confirm('关闭你账号的全部设备通知？不会影响对方。'))return;operation(async()=>{await revokeLocalPush(true);},'已关闭我的全部设备通知')};
function openNotificationTab(tab){if(tab!=='moment'&&tab!=='notebook')return;const b=$('[data-tab=moment]');if(b){b.click();if(tab==='notebook'){showMoment('notebook');$('#notebook').scrollIntoView({block:'start'});}}}
navigator.serviceWorker?.addEventListener('message',e=>{if(e.data?.type==='lu-open')openNotificationTab(e.data.tab)});
function fmtTime(value){const d=new Date(value);return Number.isFinite(d.getTime())?d.toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'}):'时间未知'}
function sync(){if(pollTask)return pollTask;if(!transport.active())return Promise.resolve();pollTask=syncNow().finally(()=>{pollTask=null});return pollTask;}
async function syncNow(){
 if(polling||!transport.active()||navigator.onLine===false)return;
 polling=true;const gen=epoch,uid=transport.uid();
 try{
  lastPoll=Date.now();
  const result=await transport.rpc('snapshot',{p_etag:snapshotTag});
  if(gen!==epoch||transport.uid()!==uid)return;
  if(!result||typeof result.etag!=='string')throw Error('invalid snapshot');
  const changed=!result.unchanged;
  if(changed){snapshotCache=result.data;snapshotTag=result.etag;lastActivity=Date.now();}
  if(!snapshotCache)throw Error('missing snapshot');
  const next=snapshotCache.pair||null;
  if(next&&next.bear_id!==uid&&next.rabbit_id!==uid)throw Error('invalid membership');
  if(next?.id!==pair?.id){$('#ask-text').value='';careSnapshot=null;periodSnapshot=null;periodEdit=null;periodPrivacyDirty=false;$('#care-consent').checked=false;resetWishForm();wishFilter='open';resetMemoryForm();resetCalendarForm();calendarSelected=null;calendarMonth=null;resetNoteForm();noteFilter='open';noteDueSeen.clear();homeNoteDue=false;extras=null;extrasPair=null;extrasAt=0;seenSignals.clear();initialSignals=true;if(pair){invite='';clearDeviceToken();}}
  let statusRows=next?.rabbit_id?snapshotCache.statuses:[],signalRows=next?.rabbit_id?snapshotCache.signals:[];
  deviceRows=next?.rabbit_id?snapshotCache.devices:[];
  if(!Array.isArray(statusRows)||!Array.isArray(signalRows)||!Array.isArray(deviceRows))throw Error('invalid snapshot rows');
  if(!next?.rabbit_id)clearDeviceToken();
  if(gen!==epoch||transport.uid()!==uid)return;
  pair=next;online=true;actor=pair?.rabbit_id===uid?'rabbit':'bear';
  current={bear:'unknown',rabbit:'unknown'};updated={bear:'未共享或已过期',rabbit:'未共享或已过期'};
  if(pair?.rabbit_id)for(const row of statusRows){
   const role=row.user_id===pair.bear_id?'bear':row.user_id===pair.rabbit_id?'rabbit':null;
   if(role&&Object.hasOwn(states,row.state)&&row.state!=='unknown'&&new Date(row.expires_at)>new Date()){
    current[role]=row.state;updated[role]=fmtTime(row.updated_at)+' · 主动分享';
   }
  }
  events=signalRows.filter(x=>Object.hasOwn(signals,x.kind)&&[pair?.bear_id,pair?.rabbit_id].includes(x.sender_id)).map(x=>({key:x.kind,msg:names[x.sender_id===pair.bear_id?'bear':'rabbit']+'：'+signals[x.kind],time:fmtTime(x.created_at)+''}));
  if(!initialSignals){const incoming=signalRows.find(x=>x.sender_id!==uid&&!seenSignals.has(x.id)&&Object.hasOwn(signals,x.kind));if(incoming){animate(incoming.kind);toast('收到：'+signals[incoming.kind]);}}
  seenSignals=new Set(signalRows.map(x=>x.id));initialSignals=false;
  await syncExtras();if(gen!==epoch)return;
  await Promise.all([syncPush(),syncCare(),syncPeriod(),$('#device-tools').open?syncDevice():Promise.resolve()]);if(gen!==epoch)return;
  renderConnected();
 }catch(e){if(gen!==epoch)return;if(!transport.active()){transport.clear();epoch++;clearView();message('登录已失效，请重新登录。')}else{online=false;snapshotCache=null;snapshotTag=null;deviceRows=[];current={bear:'unknown',rabbit:'unknown'};updated={bear:'暂时无法确认',rabbit:'暂时无法确认'};events=[];message('连接失败，请检查网络后重试。')}renderConnected();}
 finally{polling=false;}
}
async function operation(fn,ok){
 if(busy)return;busy=true;epoch++;lastActivity=Date.now();updateControls();deviceRender();message('');
 try{if(pollTask)await pollTask;await fn();const notice=ok==='已进入小世界'?(transport.temporary?.()?'已临时登录 · 本次不会记住登录':transport.rememberedLocally?.()?'已进入小世界 · 已在本机记住登录':ok):ok;message(notice);toast(notice)}
 catch(e){if(!transport.active()){epoch++;clearView();}const msg=e.pushWait?'已有近期测试请求，或当前订阅需刷新。请等待两分钟，先检查锁屏通知。':e.unapproved?'此账号尚未获得 Little Us 专用授权，请使用已批准的账号。':e.message==='could not clear old saved login'?'本机旧登录记录没清掉，请先划掉后台所有 Little Us 页面；如果还是不行，把桌面图标删掉重新添加。':e.timeout?'连接服务器超时，请切换 Wi-Fi / 蜂窝网络，再输入密码重试。':e.status===400&&!transport.active()?'登录未完成，请核对邮箱及正式账号密码。':e.status===403?'请求被安全校验拦住了（403），请确认网址正确后重试。':e.status===429?'操作太频繁，被临时限流了（429），请等一两分钟再试。':e.status===503?'登录服务暂时不可用，请稍后重试。':e.status>=500?'服务器临时出了点问题（'+e.status+'），请稍后重试。':e instanceof TypeError?'网络连接失败，请检查网络后重试。':'操作未完成，请检查账号、邀请码或网络后重试。';message(msg);toast(e.pushWait?'请等待后台处理，暂勿重复测试':e.unapproved?'此账号未获授权':e.message==='could not clear old saved login'?'旧登录记录没清掉':e.timeout?'网络连接超时':e.status===403?'请求被拦截':e.status===429?'操作太频繁，稍后再试':e.status>=500?'服务器暂不可用':'操作未完成')}
 finally{busy=false;await sync();renderConnected();}
}
function openConnection(e){if(e?.preventDefault)e.preventDefault();updateControls();openSheet(connectDialog);}
async function hashInvite(code){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(code));return Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('')}
$('#login-form').onsubmit=e=>{e.preventDefault();if(busy)return;const email=$('#test-email').value.trim(),password=$('#test-password').value;if(!email||!password){message('请输入邮箱和密码');return;}if(navigator.onLine===false){message('现在没有网络，请联网后重试。');return;}$('#test-password').value='';$('#login-button').textContent='正在连接…';operation(async()=>{epoch++;clearView();message('正在验证账号，请勿重复点击。');try{await transport.login(email,password,WORKER_SESSION&&$('#remember-session').checked);message('正在确认私人空间权限…');}catch(error){transport.clear();throw error;}$('#test-email').value=''},'已进入小世界').then(()=>{if(transport.active()&&pair?.rabbit_id&&online){if(!WORKER_SESSION&&transport.canRemember?.()&&!transport.rememberedLocally?.()){$('#enable-device-login').scrollIntoView({block:'center'});message('可在此启用设备解锁，下次无需输入密码；也可关闭继续。')}else closeSheet(connectDialog)}}).finally(()=>{$('#login-button').textContent='进入小世界';});};
$('#create-pair').onclick=()=>operation(async()=>{const code=Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');await transport.rpc('create_pair',{token_hash:await hashInvite(code)});invite=code;},'已创建你们的小世界');
$('#join-form').onsubmit=e=>{e.preventDefault();const code=$('#join-code').value.trim().toLowerCase();if(!/^[0-9a-f]{32}$/.test(code)){message('请输入完整的32位邀请码');return}operation(async()=>{await transport.rpc('join_pair',{invite_hash:await hashInvite(code)});$('#join-code').value=''},'已加入小世界');};
$('#copy-code').onclick=async()=>{try{await navigator.clipboard.writeText(invite);message('已复制邀请码')}catch{message('请长按邀请码手动复制')}};
$('#refresh-pair').onclick=()=>sync();
$('#clear-status').onclick=()=>operation(()=>transport.rpc('set_status',{new_state:null}),'已撤回我的状态');
$('#leave-pair').onclick=()=>{if(!confirm('解除配对将删除这个空间内双方的共享状态和互动记录，确定继续？'))return;operation(async()=>{await transport.rpc('leave_pair');epoch++;clearView();},'已解除配对');};
$('#logout').onclick=()=>operation(async()=>{await revokeLocalPush().catch(async()=>{const registration=await navigator.serviceWorker?.getRegistration('./');const sub=await registration?.pushManager?.getSubscription();await sub?.unsubscribe()}).catch(()=>{});epoch++;clearView();await transport.logout();},'已退出账号');
$('#close-connect').onclick=e=>{e.preventDefault();closeSheet(connectDialog);};
window.addEventListener('pagehide',e=>{epoch++;if(!e.persisted)transport.clear();$('#test-password').value='';$('#test-email').value='';$('#join-code').value='';clearView();updateControls();});
window.addEventListener('pageshow',e=>{if(e.persisted){epoch++;clearView();if(transport.active()){message('正在恢复连接…');sync().then(()=>{if(online)message('');});}else{openConnection();message('请重新登录。');}}});
window.addEventListener('offline',()=>{epoch++;careSnapshot=null;periodSnapshot=null;periodEdit=null;periodPrivacyDirty=false;$('#care-consent').checked=false;online=false;snapshotCache=null;snapshotTag=null;deviceRows=[];current={bear:'unknown',rabbit:'unknown'};updated={bear:'暂时无法确认',rabbit:'暂时无法确认'};events=[];renderConnected();message('网络断开，暂时无法同步。');});
window.addEventListener('online',()=>{lastActivity=Date.now();renderConnected();if(transport.active()&&!busy)sync().then(()=>{if(online)message('');});else if(!busy)message('网络已恢复，请登录。');});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!busy)sync()});
setInterval(()=>{if(!document.hidden&&!busy&&navigator.onLine!==false){if(!transport.active()){if(online||pair){epoch++;clearView();renderConnected()}}else if(Date.now()-lastPoll>=(Date.now()-lastActivity<60000?5000:12000))sync()}},1000);
$('#device-tools').ontoggle=async()=>{if($('#device-tools').open&&canWrite()){await syncDevice(true);deviceRender();}};
$('#device-check').onclick=()=>operation(async()=>{await syncDevice(true);},'已刷新共享状态');
$('#device-enable').onclick=()=>{if(!canWrite()||deviceEnabled===null)return;if(deviceEnabled&&!confirm('重新配置会使旧快捷指令失效，并清除旧电量。继续？'))return;operation(async()=>{
 const token=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');
 await transport.rpc('configure_device',{p_hash:await hashInvite(token)});deviceToken=token;deviceEnabled=true;deviceOwner=transport.uid()+':'+pair.id;deviceChecked=Date.now();
 $('#device-config').textContent='上报地址：'+deviceReportUrl()+'\n授权码：'+token;
 $('#device-copy-fields').hidden=false;
},'电量共享已开启，请完成一次快捷指令设置');};
for(const [id,get] of [['device-copy-url',deviceReportUrl],['device-copy-token',()=>deviceToken]])$('#'+id).onclick=async()=>{if(!deviceToken||!canWrite())return;try{await navigator.clipboard.writeText(get());toast('已复制')}catch{toast('请打开下方配置手动复制')}};
$('#device-disable').onclick=()=>{if(!canWrite()||!confirm('停止共享并清除我的电量记录？'))return;operation(async()=>{await transport.rpc('configure_device',{p_hash:null});clearDeviceToken();deviceEnabled=false;deviceOwner=transport.uid()+':'+pair.id;deviceChecked=Date.now();},'已停止电量共享');};

for(const [k,msg,label] of [['heart','想你啦','想你啦'],['hug','送来一个抱抱','抱抱'],['letter','今天也喜欢你','小纸条']]){let b=document.createElement('button');b.className='action';b.innerHTML=ico(k)+label;b.onclick=()=>send(k,msg);$('#quick').append(b);}
for(const [k,[label]] of Object.entries(states)){if(k==='unknown')continue;let b=document.createElement('button');b.dataset.status=k;b.innerHTML=ico(k)+label;b.onclick=()=>{if(!canWrite())return;closeSheet(stateDialog);operation(()=>transport.rpc('set_status',{new_state:k}),'已分享你的此刻');};$('#states').append(b);}
for(const [id,k,label] of [['home','window','窗'],['moment','letter','此刻'],['house','home','小屋'],['memories','heart','拾光']]){let b=document.createElement('button');b.innerHTML=ico(k)+label;b.dataset.tab=id;b.setAttribute('aria-selected',String(id==='home'));b.onclick=()=>{if(id!=='moment'){lockDiary();$('#cycle-demo').open=false;$('#period-records').open=false;$('#period-privacy').open=false;$('#care-consent').checked=false;periodEdit=null;periodPrivacyDirty=false;$('#period-start-date').value='';$('#period-end-date').value='';}document.body.classList.toggle('home-mode',id==='home');document.body.classList.toggle('overview-mode',true);$$('.panel').forEach(p=>p.hidden=p.id!==id);$$('[data-tab]').forEach(x=>x.setAttribute('aria-selected',String(x===b)));if(id==='moment')showMoment();if(id==='memories')showMemory(false);window.scrollTo(0,0);};$('#nav').append(b);}
$('#open-state').onclick=()=>{if(canWrite())openSheet(stateDialog);else openConnection();};$('#close-state').onclick=()=>closeSheet(stateDialog);$('#open-feed').onclick=()=>{$('[data-tab=moment]').click();if(homeNoteDue)showMoment('notebook');else showMoment('activity');};$('#switch').onclick=openConnection;$('#note').onclick=()=>send('letter','今天也喜欢你');$('#unlock-bear').src=ASSETS['bear-idle'];$('#unlock-rabbit').src=ASSETS['rabbit-idle'];$('#room-bear').src=ASSETS['bear-idle'];$('#room-rabbit').src=ASSETS['rabbit-idle'];$('#cat').src=ASSETS['cat-idle'];$('#pet').onclick=()=>sharedAction('room_action',{p_action:'play'},'陪小猫玩了一会');$('#sleepcat').onclick=()=>sharedAction('room_action',{p_action:'sleep'},'小猫睡着啦');$('#wakecat').onclick=()=>sharedAction('room_action',{p_action:'idle'},'小猫醒啦');$('#decor').onclick=()=>sharedAction('room_action',{p_action:'plant'},'换了一盆小花');
$('#since-date').oninput=()=>$('#since-date').dataset.editing='1';
$('#since-form').onsubmit=e=>{e.preventDefault();const d=$('#since-date').value;if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||d>extras?.day){toast('请选择不晚于今天的日期');return;}delete $('#since-date').dataset.editing;sharedAction('room_action',{p_action:'since',p_date:d},'已保存共同起始日');};
$('#since-clear').onclick=()=>{if(confirm('清除双方共同起始日？')){delete $('#since-date').dataset.editing;sharedAction('room_action',{p_action:'clear_since'},'已清除起始日');}};

const momentDetailIds=['notebook','shared-calendar','cycle-care','cycle-settings','question-history','question-detail','activity'];
function showMoment(id=null){
 document.body.classList.toggle('overview-mode',!id);$('#moment-overview').hidden=!!id;$('#moment-detail').hidden=!id;
 for(const k of momentDetailIds)$('#'+k).hidden=k!==id;
 if(id!=='cycle-settings'){lockDiary();$('#cycle-demo').open=false;$('#period-records').open=false;$('#period-privacy').open=false;$('#care-consent').checked=false;periodPrivacyDirty=false;periodEdit=null;$('#period-start-date').value='';$('#period-end-date').value='';renderCare();}
 $('#moment-back').textContent=id==='cycle-settings'?'‹ 经期与关怀':'‹ 此刻';
 $('#activity').dataset.expanded=String(id==='activity');
 if(window.scrollTo)window.scrollTo(0,0);
}
function showMemory(detail=false){document.body.classList.toggle('overview-mode',!detail);$('#memory-overview').hidden=!!detail;$('#memory-detail').hidden=!detail;$('#memories-timeline').hidden=detail!=='timeline';$('#wishes').hidden=detail!=='wishes'&&detail!==true;if(window.scrollTo)window.scrollTo(0,0);}
$('#entry-notes').onclick=()=>showMoment('notebook');
$('#entry-calendar').onclick=()=>showMoment('shared-calendar');
$('#entry-care').onclick=()=>showMoment('cycle-care');
$('#care-settings-entry').onclick=()=>{showMoment('cycle-settings');renderPeriod();};
$('#care-records-entry').onclick=()=>{showMoment('cycle-settings');renderPeriod();$('#period-records').open=true;};
$('#moment-back').onclick=()=>showMoment($('#cycle-settings').hidden?null:'cycle-care');
$('#ask-history').onclick=()=>showMoment('question-history');
$('#activity-more').onclick=()=>{const a=$('#activity');a.dataset.expanded=String(a.dataset.expanded!=='true');$('#activity-more').textContent=a.dataset.expanded==='true'?'收起':'查看全部 ›';};
$('#entry-wishes').onclick=()=>showMemory('wishes');$('#entry-memory').onclick=()=>showMemory('timeline');$('#ask-entry').onclick=()=>showMoment('question-detail');$('#activity-entry').onclick=()=>showMoment('activity');$('#since-setup').onclick=()=>{openConnection();$('#since-edit').open=true;};
$('#memory-back').onclick=()=>showMemory(false);
$('#entry-anniversary').onclick=()=>{ $('[data-tab=moment]').click();showMoment();};
$('#note-icon').innerHTML=ico('book');$('#calendar-icon').innerHTML=ico('window');
function renderOverview(ready){
 const day=ready?extras.day:localDay();$('#moment-date').textContent=day.slice(5).replace('-',' 月 ')+' 日';
 const notes=ready&&Array.isArray(extras.notes)?extras.notes:[],wishes=ready&&Array.isArray(extras.wishes)?extras.wishes:[];
 $('#note-preview').textContent=ready?notes.filter(n=>!n.done).length+' 件待完成':'—';
 $('#wish-preview').textContent=ready?wishes.filter(n=>!n.done).length+' 个心愿':'—';
 $('#memory-preview').textContent=ready?(extras.memories?.length||0)+' 段共同回忆':'—';$('#since-setup').hidden=!!extras?.room?.since;
 $('#anniversary-preview').textContent='—';$('#anniversary-sub').textContent='共同的日子';
 if(ready){
  const since=extras.room?.since,shared=Array.isArray(extras.calendar)?extras.calendar:[];
  const anniversaries=shared.filter(x=>x.repeat_yearly);if(validDay(since)||anniversaries.length){for(let i=0;i<367;i++){const d=new Date(day+'T12:00:00');d.setDate(d.getDate()+i);const key=localDay(d),ev=calendarEvents(key,[],since,anniversaries)[0];if(ev){$('#anniversary-preview').textContent=i===0?'就是今天':i+' 天后';$('#anniversary-sub').textContent=ev.title;break;}}}
 }
}
const inspirations=['今天有没有一个瞬间，想让我也在场？','下次见面，你最想一起做什么？','今天有什么小事让你开心？','最近有没有什么我可以做得更好的地方？','如果我们拥有一个完全自由的下午，你想怎么度过？','有没有一首歌让你想起我？','你想和我一起养成什么小习惯？','如果现在能给你一个拥抱，你想听我说什么？','今天希望我怎样陪你？','最近最值得期待的事情是什么？'];
let inspirationIndex=0;
$('#ask-inspiration').onclick=()=>{$('#ask-text').value=inspirations[inspirationIndex++%inspirations.length];$('#ask-text').focus();};
$('#ask-form').onsubmit=e=>{e.preventDefault();const q=$('#ask-text').value.trim();if(!q||q.length>200||!canWrite()||!Array.isArray(extras?.questions))return;operation(async()=>{await transport.rpc('question_action',{p_action:'ask',p_text:q});$('#ask-text').value='';extrasAt=0;},'你的问题已送出');};
function renderQuestions(ready){
 const available=ready&&Array.isArray(extras?.questions),qs=available?extras.questions:[],uid=transport.uid();
 const mine=qs.find(q=>q.day===extras?.day&&q.author_id===uid);
 $('#ask-form').hidden=!!mine;$('#ask-send').disabled=!available;$('#ask-inspiration').disabled=!available;$('#ask-text').disabled=!available;
 $('#ask-preview').textContent=qs.some(q=>q.author_id!==uid&&!q.answer)?'有问题等你回答 ›':mine?'已送出今天的问题 ›':'写个小问题 ›';$('#activity-preview').textContent=events[0]?.msg||'查看互动 ›';$('#ask-summary').textContent=!ready?'连接后开启你们的问答':!available?'暂时无法加载问答':mine?'今天的问题已经送出。':'每天都可以向对方问一个问题。';
 for(const [id,rows] of [['ask-today',qs.filter(q=>q.day===extras?.day||!q.answer).slice(0,5)],['ask-all',qs]]){
  const parent=$('#'+id); // avoid replacing active answer draft during poll
  if(parent.contains?.(document.activeElement))continue;
  parent.replaceChildren();
  if(!rows.length&&id==='ask-all'){const p=document.createElement('p');p.className='muted';p.textContent='还没有问答。';parent.append(p);}
  for(const q of rows){
   const row=document.createElement('article');row.className='qa-row';
   const heading=document.createElement('small');heading.textContent=(q.author_id===uid?'我想问':'对方想问')+' · '+q.day;
   const title=document.createElement('strong');title.textContent=q.question;row.append(heading,title);
   if(q.answer){const answer=document.createElement('p');answer.textContent=q.answer;row.append(answer);
    const collect=document.createElement('button');collect.type='button';collect.className='small-link';collect.textContent=q.memory_id?'已收藏到拾光':'收藏到拾光';collect.disabled=!!q.memory_id||!available;collect.onclick=()=>sharedAction('question_action',{p_action:'collect',p_id:q.id},'已收藏到拾光');row.append(collect);
   }else if(q.author_id!==uid){const form=document.createElement('form'),input=document.createElement('textarea'),send=document.createElement('button');input.rows=2;input.maxLength=240;input.required=true;input.placeholder='写下你的答案…';send.type='submit';send.className='primary';send.textContent='送出答案';form.className='ask-form';form.append(input,send);form.onsubmit=e=>{e.preventDefault();const a=input.value.trim();if(!a||a.length>240||!canWrite())return;input.blur?.();sharedAction('question_action',{p_action:'answer',p_id:q.id,p_text:a},'你的回答已送出');};row.append(form);
   }else{const wait=document.createElement('p');wait.className='muted';wait.textContent='等待对方的回答';row.append(wait);}
   parent.append(row);
  }
 }
}
for(let i=0;i<4;i++)$('#daily-'+i).onclick=()=>sharedAction('daily_answer',{p_choice:i},'已分享今天的答案');
$('#daily-clear').onclick=()=>sharedAction('daily_answer',{p_choice:null},'已撤回今天的答案');
$('#wish-open').onclick=()=>{wishFilter='open';renderExtras();};
$('#wish-done').onclick=()=>{wishFilter='done';renderExtras();};
$('#wish-cancel').onclick=resetWishForm;
$('#wish-form').onsubmit=e=>{e.preventDefault();if(!canWrite()||!Array.isArray(extras?.wishes))return;const body=$('#wish-body').value.trim(),category=$('#wish-category').value;if(!body||body.length>200||!Object.hasOwn(wishCategories,category)){toast('请检查愿望内容');return;}const args={p_action:wishEdit?'edit':'create',p_id:wishEdit,p_body:body,p_category:category};operation(async()=>{await transport.rpc('wish_action',args);resetWishForm();wishFilter='open';extrasAt=0;},'已保存共同愿望');};
$('#calendar-prev').onclick=()=>{calendarMonth=monthShift(calendarMonth,-1);calendarSelected=calendarMonth+'-01';renderCalendar(canWrite()&&!!extras);};
$('#calendar-next').onclick=()=>{calendarMonth=monthShift(calendarMonth,1);calendarSelected=calendarMonth+'-01';renderCalendar(canWrite()&&!!extras);};
$('#calendar-today').onclick=()=>{calendarSelected=localDay();calendarMonth=calendarSelected.slice(0,7);renderCalendar(canWrite()&&!!extras);};
$('#calendar-add').onclick=()=>{if(!canWrite()||!validDay(calendarSelected))return;resetNoteForm();$('#note-compose').open=true;$('#note-due').value=calendarSelected+'T09:00';showMoment('notebook');$('#notebook').scrollIntoView({block:'start'});$('#note-body').focus();};
$('#event-new').onclick=()=>{if(canWrite()&&Array.isArray(extras?.calendar))editCalendarForm(null);};
$('#event-cancel').onclick=resetCalendarForm;
$('#event-form').onsubmit=e=>{
 e.preventDefault();if(!canWrite()||!Array.isArray(extras?.calendar))return;
 const title=$('#event-title').value.trim(),date=$('#event-date').value,repeat=$('#event-repeat').value;
 if(!title||title.length>120||!validDay(date)||date<'1900-01-01'||date>'2100-12-31'||!['once','yearly'].includes(repeat)){toast('请检查安排内容与日期');return;}
 const args={p_action:calendarEdit?'edit':'create',p_id:calendarEdit,p_title:title,p_date:date,p_yearly:repeat==='yearly'};
 operation(async()=>{await transport.rpc('calendar_action',args);resetCalendarForm();calendarSelected=date;calendarMonth=date.slice(0,7);extrasAt=0;},'已保存共同安排');
};

$('#notes-open').onclick=()=>{noteFilter='open';renderExtras();};
$('#notes-done').onclick=()=>{noteFilter='done';renderExtras();};
$('#note-cancel').onclick=resetNoteForm;
$('#note-form').onsubmit=e=>{
 e.preventDefault();if(!canWrite()||!Array.isArray(extras?.notes))return;
 const body=$('#note-body').value.trim(),audience=$('#note-audience').value,raw=$('#note-due').value;
 const date=raw?new Date(raw):null;
 if(!body||body.length>500||!['both','bear','rabbit'].includes(audience)||date&&!Number.isFinite(date.getTime())){toast('请检查内容及时间');return;}
 const args={p_action:noteEdit?'edit':'create',p_id:noteEdit,p_body:body,p_audience:audience,p_due:date?date.toISOString():null};
 operation(async()=>{await transport.rpc('note_action',args);resetNoteForm();noteFilter='open';extrasAt=0;},'已保存共享便签');
};
$('#memory-new').onclick=()=>{if(!canWrite()||!Array.isArray(extras?.memories))return;resetMemoryForm();$('#memory-date').value=extras.day;$('#memory-compose').open=true;$('#memory-cancel').hidden=false;$('#memory-body').focus();};
$('#memory-cancel').onclick=resetMemoryForm;
$('#memory-form').onsubmit=e=>{e.preventDefault();if(!canWrite()||!Array.isArray(extras?.memories))return;const body=$('#memory-body').value.trim(),date=$('#memory-date').value;if(!body||body.length>500||!validDay(date)||date<'1900-01-01'||date>extras.day){toast('请检查回忆内容与日期');return;}const args={p_action:memoryEdit?'edit':'create',p_id:memoryEdit,p_body:body,p_date:date};operation(async()=>{await transport.rpc('memory_action',args);resetMemoryForm();extrasAt=0;},'已保存共同回忆');};
$('#memory').onclick=()=>$('#open-feed').click();$('#copy-install-link').onclick=async()=>{try{await navigator.clipboard.writeText(location.origin+location.pathname);toast('已复制安装链接')}catch{toast('请在浏览器地址栏复制链接')}};if(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true)$('#install-tip').textContent='已经从主屏幕打开 Little Us。';$('#reset').onclick=openConnection;document.body.classList.toggle('overview-mode',true);renderConnected();$('#startup-note').hidden=true;$('#remember-wrap').hidden=!WORKER_SESSION;openConnection();
if(!WORKER_SESSION){
 transport.checkSaved().then(()=>{loginReady=true;updateControls()});
 $('#password-fallback').onclick=()=>{usePassword=true;updateControls();};
 $('#enable-device-login').onclick=async()=>{if(busy||!transport.active())return;busy=true;updateControls();try{const result=await transport.enroll();if(result==='verify'){$('#enable-device-login').textContent='完成设备验证';message('还需确认一次系统设备验证，请点击完成设备验证。');return;}if(!result)throw Error('not supported');message('已记住登录。下次用设备验证解锁。');toast('设备解锁已启用');if(online&&pair?.rabbit_id)closeSheet(connectDialog)}catch{$('#enable-device-login').textContent='记住登录 · 启用设备解锁';message('本机暂不支持安全设备解锁，仍可用密码自动填充。');toast('未保存登录凭据')}finally{busy=false;updateControls()}};
 $('#device-unlock').onclick=async()=>{if(busy)return;busy=true;updateControls();message('正在验证设备…');try{await transport.restore();await sync();if(online&&pair?.rabbit_id)closeSheet(connectDialog);message('已恢复登录')}catch(e){message(e.status===401||e.status===403?'登录已失效，请重新输入账号密码。':'设备解锁未完成。可重试或用密码登录。')}finally{busy=false;renderConnected()}};
 $('#forget-session').onclick=async()=>{if(busy||!confirm('删除本机保存的登录？下次需要输入密码。'))return;busy=true;updateControls();try{await transport.forget();usePassword=true;message('已删除本机保存的登录')}catch{message('未能删除，请在浏览器设置中清除此站点数据。')}finally{busy=false;updateControls()}};
}
if(WORKER_SESSION&&navigator.onLine!==false){busy=true;updateControls();message('正在恢复登录…');transport.restore().then(()=>{message('');return sync()}).then(()=>{if(online&&pair?.rabbit_id)closeSheet(connectDialog)}).catch(e=>{message(e.status===401?'':e.unapproved?'此账号尚未获得授权。':'未能恢复登录，请输入密码或稍后重试。')}).finally(()=>{busy=false;renderConnected()});}if('serviceWorker' in navigator){navigator.serviceWorker.register('./launch-sw.js',{scope:'./'}).then(()=>{pushAt=0;if(transport.active()&&!busy)syncPush(true).then(renderPush)}).catch(()=>{});}


const openFromPush=new URLSearchParams(location.search).get('open');if(openFromPush)openNotificationTab(openFromPush);

