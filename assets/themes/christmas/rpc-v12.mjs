// Independent test RPC adapter. No production endpoint, credentials, or synthetic role fallback.
const PREFIX='ws_december_v12_';
const PALETTE={"gleam":["古金","银色"],"snow":["冰蓝"],"sweet-dream":["红白"],"wishful":["暗红","松绿"],"wonder":["木棕"],"evergreen":["松绿"],"moon":["象牙白"],"bell":["古金"],"everlight":["象牙白"],"warmth":["暗红","古金","松绿","银色"],"serendipity":["暗红","松绿","古金"],"letter":["象牙白"]};
const SLOT=new Set([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18]);
const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
const fail=code=>{throw new Error(code)};
const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const str=(x,n)=>typeof x==='string'&&Array.from(x).length<=n;
const nullable=x=>x===null||typeof x==='string';
const count=(x,n)=>Number.isSafeInteger(x)&&x>=0&&x<=n;
const safeSlot=x=>x===null||SLOT.has(x);
const copy=x=>JSON.parse(JSON.stringify(x));
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function item(r,scope){
 if(!obj(r)||!uuid(r.id)||!['gift','letter'].includes(r.kind)||!safeSlot(r.slot)||!own(PALETTE,r.ornament)||!PALETTE[r.ornament].includes(r.color)||(r.kind==='letter')!==(r.ornament==='letter'))fail('INVALID_RESPONSE');
 if(scope==='tree'&&r.slot===null)fail('INVALID_RESPONSE');
 const o={id:r.id,kind:r.kind,slot:r.slot,ornament:r.ornament,color:r.color};
 if(scope!=='mine'){if(!nullable(r.signature))fail('INVALID_RESPONSE');o.signature=r.signature}
 if(scope!=='tree'){if(!Number.isInteger(r.year)||r.year<2026||typeof r.anonymous!=='boolean')fail('INVALID_RESPONSE');o.year=r.year;o.anonymous=r.anonymous}
 if(r.kind==='gift'){if(!str(r.blessing,50))fail('INVALID_RESPONSE');o.blessing=r.blessing}
 return o;
}
function tree(data){if(!Array.isArray(data)||data.length>18)fail('INVALID_RESPONSE');const rows=data.map(r=>item(r,'tree'));if(new Set(rows.map(r=>r.id)).size!==rows.length||new Set(rows.map(r=>r.slot)).size!==rows.length)fail('INVALID_RESPONSE');return rows}
function mine(data){if(!obj(data)||!count(data.giftRemaining,3)||!count(data.letterRemaining,1)||!Array.isArray(data.unlocks)||data.unlocks.some(x=>!['moon','bell','everlight','warmth','serendipity'].includes(x))||!Array.isArray(data.items)||data.items.length>100)fail('INVALID_RESPONSE');return {giftRemaining:data.giftRemaining,letterRemaining:data.letterRemaining,unlocks:[...new Set(data.unlocks)],items:data.items.map(r=>item(r,'mine'))}}
function mailbox(data,role){if(!Array.isArray(data)||data.length>100)fail('INVALID_RESPONSE');return data.map(r=>{if(!obj(r)||!uuid(r.id)||!Number.isInteger(r.year)||r.year<2026||!safeSlot(r.slot)||!nullable(r.signature)||typeof r.anonymous!=='boolean'||typeof r.readable!=='boolean')fail('INVALID_RESPONSE');const o={id:r.id,year:r.year,slot:r.slot,signature:r.signature,anonymous:r.anonymous,readable:r.readable};if(role==='owner'){if(typeof r.unread!=='boolean'||typeof r.updated!=='boolean')fail('INVALID_RESPONSE');o.unread=r.unread;o.updated=r.updated}else{if(typeof r.revealAt!=='string'||!Number.isFinite(Date.parse(r.revealAt))||!Number.isSafeInteger(r.version)||r.version<1)fail('INVALID_RESPONSE');o.revealAt=r.revealAt;o.version=r.version}return o})}
function collection(data){if(!Array.isArray(data)||data.length>100)fail('INVALID_RESPONSE');return data.map(r=>item(r,'collection'))}
function read(data,id){if(!obj(data)||data.id!==id||!str(data.body,1000)||!Number.isSafeInteger(data.version)||data.version<1)fail('INVALID_RESPONSE');return {id,body:data.body,version:data.version}}
function identity(raw){
 if(!obj(raw)||typeof raw.ownerSession!=='boolean')return null;
 if(raw.ownerSession)return typeof raw.ownerFingerprint==='string'&&raw.ownerFingerprint?{role:'owner',key:raw.ownerFingerprint,token:null}:null;
 return typeof raw.guestToken==='string'&&/^[0-9a-f]{64}$/.test(raw.guestToken)?{role:'friend',key:raw.guestToken,token:raw.guestToken}:null;
}
const same=(a,b)=>!!a&&!!b&&a.role===b.role&&a.key===b.key;
function status(data,role){if(!obj(data)||data.role!==role||typeof data.serverNow!=='string'||!Number.isFinite(Date.parse(data.serverNow))||typeof data.christmasAt!=='string'||!Number.isFinite(Date.parse(data.christmasAt))||!Number.isInteger(data.year)||data.year<2026||typeof data.newSubmissionOpen!=='boolean')fail('INVALID_RESPONSE');return {serverNow:data.serverNow,christmasAt:data.christmasAt,year:data.year,newSubmissionOpen:data.newSubmissionOpen}}
const blank=()=>({role:'visitor',scene:'original',tree:[],mine:null,mailbox:[],collection:[],lamp:false,status:null});
export function createDecemberRPC({rpc,readIdentity,onState=()=>{},entranceOnly=false,onEntrance=()=>{}}){
 if(typeof rpc!=='function'||typeof readIdentity!=='function')fail('CONFIG');
 let epoch=0,verified=null,state=blank(),desired='original',mutationBusy=false;
 const currentIdentity=()=>{try{return identity(readIdentity())}catch{return null}};
 const publish=s=>{state=s;onState(copy(s));return copy(s)};
 function invalidate(){epoch++;verified=null;desired='original';mutationBusy=false;return publish(blank())}
 function check(e,a){if(e!==epoch)fail('STALE');if(!same(a,currentIdentity())){invalidate();fail('STALE')}}
 async function call(name,args,e,a){
  check(e,a);let result;
  try{result=await rpc(PREFIX+name,args)}catch{check(e,a);invalidate();fail('NETWORK')}
  check(e,a);
  if(!obj(result)||result.error){const c=String(result?.error?.code||'');if(c==='42501'||c==='PGRST301'||c==='PGRST302'||!result?.error){invalidate();fail('FORBIDDEN')}fail('RPC_REJECTED')}
  return result.data;
 }
 async function snapshot(e,a,initial=false){
  const token={p_token:a.token},page={p_limit:100,p_offset:0};
  const clock=status(await call('status',token,e,a),a.role);
  // The public valley needs only verified identity, time and a friend's unlock list.
  // Never download letters, owner history or private tree data just to draw a sign.
  if(entranceOnly){
   const next={...blank(),role:a.role,status:clock,scene:desired};
   if(initial){check(e,a);onEntrance(copy(next))}
   if(a.role==='friend')next.mine=mine(await call('mine',{...token,...page},e,a));
   check(e,a);return next
  }
  // Verify status first, then fetch independently authorized projections concurrently.
  // Do not publish an authorized view until all projections validate.
  const shared=[call('tree',token,e,a),call('mailbox',{...token,...page},e,a)];
  const jobs=a.role==='friend'?[...shared,call('mine',{...token,...page},e,a)]:[...shared,call('collection',page,e,a),call('lamp',{},e,a)];
  const [raw,mail,details,l]=await Promise.all(jobs);
  const next={...blank(),role:a.role,scene:desired,status:clock,tree:tree(raw),mailbox:mailbox(mail,a.role)};
  if(a.role==='friend')next.mine=mine(details);
  else{next.collection=collection(details);if(typeof l!=='boolean')fail('INVALID_RESPONSE');next.lamp=l;}
  check(e,a);return next;
 }
 async function revalidate(){
  const a=currentIdentity(),previous=verified;
  if(mutationBusy&&same(previous,a))return copy(state);
  if(!same(previous,a))desired='original';
  const e=++epoch;verified=null;mutationBusy=false;publish(blank());
  if(!a)return copy(state);
  try{const next=await snapshot(e,a,true);verified=a;return publish(next)}catch{if(e===epoch)invalidate();return copy(state)}
 }
 // A verified, unchanged identity may refresh without tearing down the scene.
 // All failed or stale refreshes still invalidate the private state.
 async function refresh(){
  const a=verified,e=epoch;
  if(!a||!same(a,currentIdentity()))return invalidate();
  if(mutationBusy)return copy(state);
  mutationBusy=true;
  try{const next=await snapshot(e,a);return publish(next)}catch{if(e===epoch)invalidate();return copy(state)}
  finally{if(e===epoch)mutationBusy=false}
 }
 function scene(v){if(!['original','keeper'].includes(v))fail('INVALID_SCENE');if(!verified||!same(verified,currentIdentity()))return invalidate();desired=v;return publish({...state,scene:v})}
 function requireRole(roles){if(!verified||!same(verified,currentIdentity())){invalidate();fail('FORBIDDEN')}if(!roles.includes(verified.role))fail('FORBIDDEN');return verified}
 async function mutate(roles,name,args,validate=()=>null){
  const a=requireRole(roles),e=epoch;if(mutationBusy)fail('BUSY');mutationBusy=true;
  let confirmed=false;
  try{const data=await call(name,args(a),e,a);confirmed=true;const out=validate(data);const next=await snapshot(e,a);publish(next);return out}
  catch(err){if(e===epoch&&(confirmed||err.message==='INVALID_RESPONSE'))invalidate();throw err}
  finally{if(e===epoch)mutationBusy=false}
 }
 const friend=['friend'],owner=['owner'];
 function send(kind,request,p){
  if(!uuid(request)||!obj(p)||typeof p.anonymous!=='boolean')fail('INVALID_INPUT');
  const gift=kind==='gift';if(gift&&(!own(PALETTE,p.id)||p.id==='letter'||!PALETTE[p.id].includes(p.color)||!str(p.blessing??'',50)))fail('INVALID_INPUT');
  if(!gift&&(!str(p.body,1000)||!p.body.trim()||!['now','christmas'].includes(p.delivery)))fail('INVALID_INPUT');
  return mutate(friend,'send',a=>({p_token:a.token,p_request:request,p_kind:kind,p_ornament:gift?p.id:null,p_color:gift?p.color:null,p_text:gift?(p.blessing??''):p.body,p_delivery:gift?null:p.delivery,p_anonymous:p.anonymous}),x=>{if(!uuid(x))fail('INVALID_RESPONSE');return x});
 }
 async function page(kind,offset=0){const a=requireRole(kind==='mine'?friend:kind==='collection'?owner:['friend','owner']),e=epoch;if(!Number.isSafeInteger(offset)||offset<0)fail('INVALID_INPUT');const args={p_limit:100,p_offset:offset};if(kind!=='collection')args.p_token=a.token;try{const raw=await call(kind,args,e,a);return kind==='mine'?mine(raw):kind==='collection'?collection(raw):mailbox(raw,a.role)}catch(err){if(e===epoch&&err.message==='INVALID_RESPONSE')invalidate();throw err}}
 return Object.freeze({getState:()=>copy(state),revalidate,refresh,scene,invalidate,page,
  createGift:(request,p)=>send('gift',request,p),createLetter:(request,p)=>send('letter',request,p),
  discover:id=>{if(!['moon','bell','everlight','warmth','serendipity'].includes(id))fail('INVALID_INPUT');return mutate(friend,'discover',a=>({p_token:a.token,p_ornament:id}),x=>{if(x!==true)fail('INVALID_RESPONSE');return true})},
  editGift:(id,p)=>{if(!uuid(id)||!obj(p)||!own(PALETTE,p.id)||p.id==='letter'||!PALETTE[p.id].includes(p.color)||!str(p.blessing??'',50))fail('INVALID_INPUT');return mutate(friend,'edit_gift',a=>({p_token:a.token,p_id:id,p_ornament:p.id,p_color:p.color,p_text:p.blessing??''}))},
  editLetter:(id,body)=>{if(!uuid(id)||!str(body,1000)||!body.trim())fail('INVALID_INPUT');return mutate(friend,'edit_letter',a=>({p_token:a.token,p_id:id,p_body:body}))},
  readLetter:(id,entry='mailbox')=>{if(!uuid(id)||!['mailbox','tree','collection'].includes(entry))fail('INVALID_INPUT');return mutate(entry==='collection'?owner:['friend','owner'],'read_letter',a=>({p_token:a.token,p_id:id,p_entry:entry}),x=>read(x,id))},
  ownerAction:(id,action,slot=null)=>{if(!uuid(id)||!['move','store','restore'].includes(action)||(action==='move'?!SLOT.has(slot):slot!==null))fail('INVALID_INPUT');return mutate(owner,'owner_action',()=>({p_id:id,p_action:action,p_slot:slot}))}
 });
}
