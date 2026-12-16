import {runPush} from './push-dispatch.mjs';
Deno.serve(async (req: Request) => {
  const headers={'Content-Type':'application/json','Cache-Control':'no-store'};
  if(req.method!=='POST')return new Response('{"error":"method not allowed"}',{status:405,headers});
  const m=req.headers.get('Authorization')?.match(/^Bearer ([0-9a-f]{64})$/);
  if(!m)return new Response('{"error":"unauthorized"}',{status:401,headers});
  try{
    const api=Deno.env.get('SUPABASE_URL');
    const key=Deno.env.get('SUPABASE_ANON_KEY');
    if(!api||!key)throw Error('configuration unavailable');
    const result=await runPush({LU_PUSH_DISPATCH_TOKEN:m[1]},api,key,'https://whistling-snow.github.io/little-us/launch.html');
    return new Response(JSON.stringify(result),{status:200,headers});
  }catch{return new Response('{"error":"dispatch unavailable"}',{status:403,headers});}
});