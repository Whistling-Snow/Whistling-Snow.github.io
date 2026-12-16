// Only accepts the revocable device-specific reporting token; no general account access.
Deno.serve(async (req: Request) => {
 const respond=(status:number,ok:boolean)=>new Response(JSON.stringify({ok}),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
 if(req.method!=='POST')return respond(405,false);
 try{
  const length=Number(req.headers.get('Content-Length')||'0');
  if(length>2048)return respond(413,false);
  const raw=await req.text();if(raw.length>2048)return respond(413,false);
  const x=JSON.parse(raw);
  const token=x.code;
  const percentage=typeof x.battery==='number'?x.battery:typeof x.battery==='string'&&/^\d{1,3}$/.test(x.battery)?Number(x.battery):NaN;
  const charging=x.charging===true||x.charging===1||x.charging==='1'||x.charging==='true'?true:x.charging===false||x.charging===0||x.charging==='0'||x.charging==='false'?false:null;
  if(typeof token!=='string'||!/^[0-9a-f]{64}$/.test(token)||!Number.isInteger(percentage)||percentage<0||percentage>100||charging===null)return respond(400,false);
  const api=Deno.env.get('SUPABASE_URL'),key=Deno.env.get('SUPABASE_ANON_KEY');
  if(!api||!key)return respond(503,false);
  const result=await fetch(api+'/rest/v1/rpc/little_us_report_device',{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify({p_token:token,p_battery:percentage,p_charging:charging}),redirect:'error',signal:AbortSignal.timeout(8000)});
  if(!result.ok)return respond(result.status>=500?503:403,false);
  return await result.json()===true?respond(200,true):respond(409,false);
 }catch{return respond(400,false);}
});