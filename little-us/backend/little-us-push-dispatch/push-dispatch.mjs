import {un64,encryptPayload,allowedEndpoint,generateVapid,vapidAuthorization} from './push-crypto.mjs';
// Scheduler invokes only the scoped database RPC, not a service-role key.
export async function runPush(env,api,key,origin,fetcher=fetch){
 const token=env.LU_PUSH_DISPATCH_TOKEN;if(typeof token!=='string'||! /^[0-9a-f]{64}$/.test(token))return {enabled:false};
 const rpc=async args=>{const r=await fetcher(api+'/rest/v1/rpc/little_us_push_dispatch',{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify({p_token:token,...args}),redirect:'manual',signal:AbortSignal.timeout(8000)});if(!r.ok){console.warn('Little Us dispatcher RPC',args.p_op,r.status);throw Error('push dispatcher unavailable');}return r.json()};
 const batch=await rpc({p_op:'claim'});
 if(!batch.ready){const k=await generateVapid();await rpc({p_op:'init',p_public:k.public_key,p_private:k.private_key});return {enabled:true,initialized:true}}
 if(!Array.isArray(batch.jobs)||batch.jobs.length>2)throw Error('invalid batch');
 let accepted=0,failed=0;
 for(const j of batch.jobs){
  let status=0;try{
   const endpoint=allowedEndpoint(j.endpoint);if(!endpoint)throw Error('invalid endpoint');
   // Only a generic notification category, never notebook text, partner name or user ID.
   const category=['test','reminder','interaction'].includes(j.kind)?j.kind:'interaction';
   const payload=new TextEncoder().encode(JSON.stringify({kind:category}));
   const body=await encryptPayload(un64(j.p256dh),un64(j.auth),payload);
   const authorization=await vapidAuthorization(endpoint,batch.public_key,batch.private_key,origin);
   const res=await fetcher(endpoint.href,{method:'POST',headers:{Authorization:authorization,'Content-Encoding':'aes128gcm','Content-Type':'application/octet-stream',TTL:'300',Urgency:'normal'},body,redirect:'manual',signal:AbortSignal.timeout(8000)});status=res.status;if(res.body)await res.body.cancel();
  }catch{console.warn('Little Us push transport error');}
  console.info('Little Us push transport status',status);
  if(status>=200&&status<300)accepted++;else failed++;
  await rpc({p_op:'result',p_id:j.id,p_status:status});
 }
 return {enabled:true,accepted,failed};
}
