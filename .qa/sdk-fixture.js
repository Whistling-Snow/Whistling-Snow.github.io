/* QA-only synthetic SDK boundary. Never included in release branch. No network. */
(()=>{'use strict';
const role=window.__qaRole||'visitor';
const make=(n,title,category,visibility)=>({id:'00000000-0000-4000-8000-'+String(n).padStart(12,'0'),title,content:'Synthetic isolated acceptance record. No personal data.',category,visibility,status:'published',created_at:'2026-12-10T0'+n+':00:00Z',featured:false});
const rows=[make(1,'QA_PUBLIC_ARTICLE','article','public'),make(2,'QA_PUBLIC_FRAGMENT','fragment','public'),make(3,'QA_INVITED_ONLY','fragment','invited'),make(4,'QA_OWNER_ONLY','article','private')];
let session=role==='owner'?{access_token:'synthetic-test-token',user:{id:'00000000-0000-4000-8000-000000000099'}}:null,listeners=[];
window.__qaRpcCalls=[];
function result(data,error=null){return{data,error}}
function query(name,rpcArgs=null){
 let filters=[],max=Infinity,single=false,signal=null;
 const q={select(){return q},eq(k,v){filters.push(row=>row[k]===v);return q},in(k,v){filters.push(row=>v.includes(row[k]));return q},order(){return q},limit(n){max=n;return q},range(){return q},maybeSingle(){single=true;return q},single(){single=true;return q},abortSignal(s){signal=s;return q},then(resolve,reject){return Promise.resolve().then(()=>{
 if(signal?.aborted)return result(null,{message:'Aborted'});
 if(rpcArgs!==null){window.__qaRpcCalls.push(name);switch(name){
 case'is_site_owner':return result(!!session);
 case'ws_guest_read':return result(role==='friend'&&!window.__qaExpired?{posts:[rows[2]]}:null);
 case'ws_guest_profile':return result({display_name:'QA Friend'});
 case'ws_corner_profile':return result({nickname:'QA Friend',avatar:'snow',signature:'Synthetic QA',nickname_prompt_needed:false,intro:null});
 case'ws_corner_messages':return result({letters:{unread_count:2},comments:{unread_count:0},feedback:{unread_count:0}});
 case'ws_letters_list':case'ws_letters_drafts':case'ws_corner_timeline':return result({items:[],total:0});
 case'ws_owner_notification_summary':return result({total:3});
 case'ws_owner_post_likes':return result({items:[],total_count:0});
 case'ws_owner_friends':return result({items:[],total:0});
 default:return result(null,{message:'Unimplemented synthetic endpoint'});
 }}
 if(name==='posts'){if(window.__qaPostsFail)return result(null,{message:'Synthetic content load failure'});let items=rows.filter(row=>session||row.visibility==='public').filter(row=>filters.every(f=>f(row))).slice().sort((a,b)=>b.created_at.localeCompare(a.created_at)).slice(0,max);return result(single?(items[0]||null):items)}
 return result(single?null:[]);
 }).then(resolve,reject)}};return q
}
const auth={getSession:async()=>result({session}),getUser:async()=>result({user:session?.user||null}),onAuthStateChange(fn){listeners.push(fn);queueMicrotask(()=>fn('INITIAL_SESSION',session));return {data:{subscription:{unsubscribe(){listeners=listeners.filter(x=>x!==fn)}}}}},signOut:async()=>{session=null;for(const f of listeners)f('SIGNED_OUT',null);return result(null)}};
window.supabase={createClient(){return {auth,from:name=>query(name),rpc:(name,args={})=>query(name,args),storage:{from:()=>({createSignedUrls:async()=>result([]),createSignedUrl:async()=>result(null,{message:'Synthetic no media'})})}}}};
})();