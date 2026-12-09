/* B3 candidate: real RPC, explicit actor, no simulated data or persistent private cache. */
(()=>{'use strict';
function create({identity,rpc,uuid=()=>crypto.randomUUID(),digest=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))}){
 let generation=0,controller=new AbortController();
 function reset(){generation++;controller.abort();controller=new AbortController()}
 function scope(){const a=identity();if(!a||!['owner','friend'].includes(a.kind)||a.kind==='friend'&&!/^[a-f0-9]{64}$/.test(a.token))throw Error('Private access unavailable');const g=generation,signal=controller.signal;const check=()=>{const b=identity();if(signal.aborted||g!==generation||!b||b.kind!==a.kind||b.token!==a.token||b.key!==a.key)throw Error('Private session changed')};return {a,signal,check}}
 async function run(name,args={},s=scope()){s.check();const value=await rpc(name,{...args,p_token:s.a.kind==='friend'?s.a.token:null},s.signal);s.check();return value}
 async function requestId(draft,target){const bytes=await digest('ws-letter-v1:'+draft+':'+target);const h=Array.from(bytes.slice(0,16),x=>x.toString(16).padStart(2,'0')).join('');return h.slice(0,8)+'-'+h.slice(8,12)+'-4'+h.slice(13,16)+'-8'+h.slice(17,20)+'-'+h.slice(20,32)}
 const list=(filter='all',friend=null,offset=0)=>run('ws_letters_list',{p_filter:filter,p_friend:friend,p_limit:20,p_offset:offset});
 const thread=(id,offset=0)=>run('ws_letters_thread',{p_thread:id,p_limit:30,p_offset:offset});
 const drafts=(id=null,offset=0)=>run('ws_letters_drafts',{p_id:id,p_limit:20,p_offset:offset});
 function draftArgs(d,s){return {p_id:d.id,p_revision:d.revision,p_thread:d.thread_id||null,p_recipients:s.a.kind==='owner'&&!d.thread_id?d.recipients:[],p_subject:d.subject||'',p_body:d.body||'',p_stamp:d.stamp||'snowpine'}}
 async function saveDraft(d,s=scope()){const v=await run('ws_letters_draft_save',draftArgs(d,s),s);return {...d,id:v.id,revision:Number(v.revision),updated_at:v.updated_at}}
 async function sendDraft(d,ids=[]){const s=scope();if(!d.id||!d.revision||!d.body.trim()||ids.length!==0)throw Error('Invalid draft');const targets=d.thread_id||s.a.kind==='friend'?[null]:[...new Set(d.recipients)];if(!targets.length)throw Error('No recipient');const results=[];for(const target of targets){s.check();try{const request=await requestId(d.id,d.thread_id||target||'owner');const value=await run('ws_letters_send',{p_request:request,p_thread:d.thread_id||null,p_recipient:target,p_subject:d.subject.trim(),p_body:d.body,p_stamp:d.stamp},s);if(!value||typeof value.thread_id!=='string'||typeof value.message_id!=='string'||typeof value.cancelled!=='boolean')throw Error('Unconfirmed response');results.push({target,ok:!value.cancelled,value,error:value.cancelled?'cancelled':null});}catch(e){s.check();results.push({target,ok:false,error:['22023','42501','54000','55000','23505','40001'].includes(e?.code)?e.code:'unknown'});}}let draftDeleted=false;if(results.every(r=>r.ok)){try{const deleted=await run('ws_letters_draft_delete',{p_id:d.id,p_revision:d.revision},s);draftDeleted=deleted?.deleted===true}catch{ s.check(); }}return {results,draftDeleted}}
 return Object.freeze({reset,scope,run,list,thread,drafts,saveDraft,sendDraft,uuid,profile:()=>run('ws_corner_profile'),dismissNickname:()=>run('ws_corner_nickname_dismiss'),ackIntro:(intro,defer=false)=>run('ws_corner_intro_ack',{p_kind:intro.kind,p_version:intro.version??null,p_defer:defer}),saveProfile:(nickname,avatar,signature)=>run('ws_corner_profile_save',{p_nickname:nickname,p_avatar:avatar,p_signature:signature}),messages:()=>run('ws_corner_messages'),timeline:(filter='all',offset=0)=>run('ws_corner_timeline',{p_filter:filter,p_limit:20,p_offset:offset}),open:(thread,message)=>run('ws_letters_open',{p_thread:thread,p_message:message}),state:(thread,action,value=true)=>run('ws_letters_state',{p_thread:thread,p_action:action,p_value:value}),undo:(thread,message)=>run('ws_letters_undo_to_draft',{p_thread:thread,p_message:message,p_new_draft:uuid()}),deleteDraft:d=>run('ws_letters_draft_delete',{p_id:d.id,p_revision:d.revision}),newDraft:(thread=null)=>({id:uuid(),revision:0,thread_id:thread?.thread_id||null,subject:thread?.subject||'',body:'',stamp:'snowpine',recipients:[]})})
}
function createUnread({identity,rpc,changed,visible=()=>true}){
 let current=null,letters=0,comments=0,generation=0,controller=null;
 const same=(a,b)=>!!a&&!!b&&a.kind===b.kind&&a.key===b.key&&a.token===b.token;
 function clear(){generation++;controller?.abort();controller=null;current=null;letters=comments=0}
 function sync(kind='all'){const a=identity();if(!same(current,a)){clear();if(a){current=a;queueMicrotask(refresh)}}return kind==='letters'?letters:kind==='comments'?comments:letters+comments}
 async function refresh(){const a=identity();if(!a||!visible()){if(!a)clear();return}if(!same(current,a)){clear();current=a}if(controller)return;const g=generation,c=new AbortController();controller=c;
  try{const d=await rpc(a.kind==='friend'?a.token:null,c.signal);if(g!==generation||!same(a,identity())||c.signal.aborted)return;const l=Number(d?.letters?.unread_count||0),n=Number(d?.comments?.unread_count||0);if(![l,n].every(x=>Number.isSafeInteger(x)&&x>=0))throw Error('Invalid unread count');if(l!==letters||n!==comments){letters=l;comments=n;changed()}}
  catch{if(g===generation&&same(a,identity())&&(letters||comments)){letters=comments=0;changed()}}finally{if(controller===c)controller=null}}
 return Object.freeze({sync,refresh,clear})
}
create.createUnread=createUnread;
if(typeof module!=='undefined'&&module.exports)module.exports=create;else window.WhistlingSnowModules.lettersAPI=create;
})();
