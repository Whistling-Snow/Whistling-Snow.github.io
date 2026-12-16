// Same-origin session broker. Uses only the public Supabase key; never logs credentials.
const ORIGIN='https://little-us.ckx0047.workers.dev';
const API='https://fiqovmuvvshygsvgjfjq.supabase.co';
const KEY="sb_publishable_W2VHsuZ0JkrtfgGppu7EwQ_0jJF6VGH";
const NAME='__Secure-lu_session';
const PATH='/api/session/';
const cookie=(v,remember,clear=false)=>NAME+'='+v+'; Path='+PATH+'; Secure; HttpOnly; SameSite=Strict'+(clear?'; Max-Age=0':remember?'; Max-Age=2592000':'');
const clearCookie=()=>cookie('',false,true);
function answer(data,status=200,c){const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store, private','Pragma':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};if(c)headers['Set-Cookie']=c;return new Response(JSON.stringify(data),{status,headers});}
function readCookie(req){const raw=(req.headers.get('Cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(NAME+'='));const m=/^([ps])\.([A-Za-z0-9_-]{8,1024})$/.exec(raw?.slice(NAME.length+1)||'');return m?{remember:m[1]==='p',token:m[2]}:null;}
async function upstream(path,body,token){const h={'apikey':KEY,'Content-Type':'application/json','Accept':'application/json'};if(token)h.Authorization='Bearer '+token;const res=await fetch(API+path,{method:'POST',headers:h,body:JSON.stringify(body),redirect:'manual',signal:AbortSignal.timeout(9000)});if(res.status>=300&&res.status<400)throw Error('upstream redirect rejected');let data=null;try{data=await res.json()}catch{}return {status:res.status,ok:res.ok,data};}
function usable(d){return typeof d?.access_token==='string'&&typeof d?.refresh_token==='string'&&/^[A-Za-z0-9_-]{8,1024}$/.test(d.refresh_token)&&typeof d.user?.id==='string'&&Number(d.expires_in)>0}
async function revoke(token){const r=await upstream('/auth/v1/logout?scope=local',{},token);if(!r.ok&&r.status!==401&&r.status!==403)throw Error('revocation unavailable');}
async function handler(req,env){
 const u=new URL(req.url);
 if(!u.pathname.startsWith(PATH))return env.ASSETS.fetch(req);
 if(u.origin!==ORIGIN||req.method!=='POST'||req.headers.get('Origin')!==ORIGIN||!/^application\/json(?:\s*;|$)/i.test(req.headers.get('Content-Type')||''))return answer({error:'forbidden'},403);
 if(!['login','restore','logout'].includes(u.pathname.slice(PATH.length)))return answer({error:'not found'},404);
 const action=u.pathname.slice(PATH.length);let stage='input';
 try{
  const raw=await req.text();if(raw.length>4096)return answer({error:'invalid body'},400);
  let b;try{b=JSON.parse(raw)}catch{return answer({error:'invalid body'},400)}
  if(!b||typeof b!=='object'||Array.isArray(b))return answer({error:'invalid body'},400);
  const old=readCookie(req);
  if(action==='logout'&&!old)return answer({ok:true},200,clearCookie());
  let remember=false,r;
  if(action==='login'){
   if(typeof b.email!=='string'||typeof b.password!=='string'||b.email.length>254||!b.password||b.password.length>1024)return answer({error:'invalid login'},400);
   remember=b.remember===true;
   stage='password';r=await upstream('/auth/v1/token?grant_type=password',{email:b.email,password:b.password});
  }else{
   if(!old)return answer({error:'no session'},401,clearCookie());
   remember=old.remember;stage='refresh';r=await upstream('/auth/v1/token?grant_type=refresh_token',{refresh_token:old.token});
  }
  if(!r.ok){
   if([400,401,403].includes(r.status)){if(action==='logout')return answer({ok:true},200,clearCookie());return answer({error:action==='login'?'invalid login':'session expired'},action==='login'?400:401,clearCookie());}
   return answer({error:'temporarily unavailable',stage,upstream_status:r.status},503,action==='login'?clearCookie():undefined);
  }
  if(!usable(r.data))return answer({error:'temporarily unavailable',stage:'token_format'},503,action==='login'?clearCookie():undefined);
  const d=r.data;
  if(action==='logout'){try{await revoke(d.access_token)}catch{return answer({error:'logout unavailable'},503,cookie((remember?'p.':'s.')+d.refresh_token,remember))}return answer({ok:true},200,clearCookie());}
  stage='membership';let access;try{access=await upstream('/rest/v1/rpc/little_us_access',{},d.access_token)}catch{return answer({error:'temporarily unavailable',stage:'membership'},503,action==='restore'?cookie((remember?'p.':'s.')+d.refresh_token,remember):clearCookie());}
  if(!access.ok&&access.status>=500)return answer({error:'temporarily unavailable',stage:'membership'},503,action==='restore'?cookie((remember?'p.':'s.')+d.refresh_token,remember):clearCookie());
  if(!access.ok||access.data!==true){try{await revoke(d.access_token)}catch{}return answer({error:'not approved'},403,clearCookie());}
  return answer({access_token:d.access_token,expires_in:d.expires_in,user:{id:d.user.id}},200,cookie((remember?'p.':'s.')+d.refresh_token,remember));
 }catch{return answer({error:'temporarily unavailable',stage},503,action==='login'?clearCookie():undefined);}
}
import {runPush} from './push-dispatch.mjs';
export default {fetch:handler,async scheduled(event,env){try{
 const t=env.LU_PUSH_DISPATCH_TOKEN;
 if(typeof t!=='string'||!t){console.warn('Little Us push: secret missing');return}
 if(!/^[0-9a-f]{64}$/.test(t)){console.warn('Little Us push: secret format invalid');return}
 // Keep the cron Worker lightweight; encryption and delivery run in the project Edge Function.
 let r;try{r=await fetch(API+'/functions/v1/little-us-push-dispatch',{method:'POST',headers:{Authorization:'Bearer '+t,apikey:KEY,'Content-Type':'application/json'},body:'{}',redirect:'error',signal:AbortSignal.timeout(30000)});}catch{console.warn('Little Us push: Edge unreachable');}
 let result;if(r?.ok){result=await r.json();}else{console.warn('Little Us push: Edge dispatch HTTP',r?.status||0);result=await runPush(env,API,KEY,ORIGIN);}

 console.info('Little Us push: '+(result.initialized?'initialized':result.enabled?'dispatch completed':'disabled'),{accepted:Number.isInteger(result.accepted)?result.accepted:0,failed:Number.isInteger(result.failed)?result.failed:0});
 }catch{console.warn('Little Us push: dispatcher request failed')}}};