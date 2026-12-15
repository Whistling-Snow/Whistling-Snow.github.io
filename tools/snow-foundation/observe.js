/* Snow Foundation / Observe 06 — candidate privacy boundary. No SDK, storage or network at load. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.SnowObserve=api;
})(typeof globalThis==='object'?globalThis:this,function(){
  'use strict';
  const TYPES=new Set(['Error','TypeError','ReferenceError','SyntaxError','RangeError','URIError','EvalError','AggregateError']);
  const ID=/^[a-f0-9]{32}$/;
  const TOKEN=/^[a-zA-Z0-9][a-zA-Z0-9_.@+-]{0,79}$/;
  const position=n=>Number.isSafeInteger(n)&&n>0&&n<=10000000;
  function canonical(value){
    if(typeof value!=='string'||value.length>8192)return null;
    try{
      const u=new URL(value);
      if(!['https:','http:'].includes(u.protocol)||u.username||u.password)return null;
      return u.origin+u.pathname;
    }catch{return null;}
  }
  function makePolicy(config){
    if(!config||typeof config.product!=='string'||typeof config.release!=='string'||!TOKEN.test(config.product)||!TOKEN.test(config.release)||
      !['candidate','production'].includes(config.environment)||
      !Array.isArray(config.files)||!config.files.length)throw new Error('Invalid Observe configuration');
    const product=config.product, release=config.release, environment=config.environment;
    const allowed=new Set(config.files.map(s=>{
      const f=canonical(s);
      if(f!==s)throw new Error('Expected fixed absolute public source URL');
      return f;
    }));
    function frame(raw){
      if(!raw||!position(raw.lineno))return null;
      const filename=canonical(raw.filename);
      if(!allowed.has(filename))return null;
      const out={filename,lineno:raw.lineno,in_app:true};
      if(position(raw.colno))out.colno=raw.colno;
      return out;
    }
    function event(raw){
      try{
        if(!raw||typeof raw!=='object'||!ID.test(raw.event_id)||typeof raw.event_id!=='string'||
          (raw.type!==undefined&&raw.type!=='error'))return null;
        const values=raw.exception?.values;
        if(!Array.isArray(values)||!values.length)return null;
        const last=values[values.length-1];
        const frames=last?.stacktrace?.frames;
        if(!Array.isArray(frames)||!frames.length||!frame(frames[frames.length-1]))return null;
        const safeFrames=frames.slice(-20).map(frame).filter(Boolean);
        const type=TYPES.has(last.type)?last.type:'Error';
        const leaf=safeFrames[safeFrames.length-1];
        return {event_id:raw.event_id,platform:'javascript',level:'error',release,environment,
          tags:{product},fingerprint:[product,type,leaf.filename,String(leaf.lineno),String(leaf.colno||0)],
          exception:{values:[{type,value:'Application exception (details withheld)',stacktrace:{frames:safeFrames}}]}};
      }catch{return null;}
    }
    function envelope(raw){
      try{
        if(!Array.isArray(raw)||raw.length!==2||!Array.isArray(raw[1])||raw[1].length!==1)return null;
        const item=raw[1][0];
        if(!Array.isArray(item)||item.length!==2||item[0]?.type!=='event')return null;
        const clean=event(item[1]);
        if(!clean)return null;
        return [{event_id:clean.event_id},[[{type:'event'},clean]]];
      }catch{return null;}
    }
    return Object.freeze({event,envelope});
  }
  function guardTransport(policy,underlying,online,now=Date.now){
    let count=0,last=-Infinity;
    const dropped=()=>Promise.resolve({statusCode:0});
    return {
      send(raw){
        try{
          if(!online()||count>=5||now()-last<10000)return dropped();
          const safe=policy.envelope(raw);
          if(!safe)return dropped();
          count++;last=now();
          return Promise.resolve(underlying.send(safe)).catch(()=>({statusCode:0}));
        }catch{return dropped();}
      },
      flush(timeout){
        try{return Promise.resolve(underlying.flush(timeout)).catch(()=>false);}
        catch{return Promise.resolve(false);}
      }
    };
  }
  function start(config,sdk){
    if(config?.enabled!==true||typeof config.dsn!=='string'||!config.dsn)return false;
    try{
      const dsn=new URL(config.dsn);
      if(dsn.protocol!=='https:'||!/^o[0-9]+\.ingest(?:\.[a-z]{2})?\.sentry\.io$/.test(dsn.hostname)||
         !/^[a-f0-9]{32}$/.test(dsn.username)||dsn.password||dsn.port||dsn.search||dsn.hash||
         !/^\/[0-9]+$/.test(dsn.pathname))return false;
      if(!sdk||typeof sdk.init!=='function'||typeof sdk.globalHandlersIntegration!=='function'||
        typeof sdk.makeFetchTransport!=='function')return false;
      const policy=makePolicy(config);
      const allowed=()=>{try{return config.canSend===undefined||typeof config.canSend==='function'&&config.canSend()===true;}catch{return false;}};
      if(!allowed())return false;
      sdk.init({
        dsn:config.dsn,release:config.release,environment:config.environment,
        defaultIntegrations:false,integrations:[sdk.globalHandlersIntegration()],
        sendDefaultPii:false,sendClientReports:false,enableLogs:false,enableMetrics:false,
        autoSessionTracking:false,maxBreadcrumbs:0,beforeBreadcrumb:()=>null,
        replaysSessionSampleRate:0,replaysOnErrorSampleRate:0,tracePropagationTargets:[],
        enhanceFetchErrorMessages:false,
        dataCollection:{userInfo:false,cookies:false,httpHeaders:false,httpBodies:[],urlQueryParams:false,
          graphQL:{document:false,variables:false},genAI:{inputs:false,outputs:false},mcp:{inputs:false,outputs:false},
          databaseQueryData:false,queues:false,stackFrameVariables:false,frameContextLines:0},
        beforeSend:raw=>allowed()?policy.event(raw):null,
        transport:opts=>guardTransport(policy,sdk.makeFetchTransport({...opts,
          headers:{},fetchOptions:{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',keepalive:false}
        }),()=>allowed()&&(typeof navigator==='undefined'||navigator.onLine!==false))
      });
      return true;
    }catch{return false;}
  }
  return Object.freeze({makePolicy,guardTransport,start});
});
