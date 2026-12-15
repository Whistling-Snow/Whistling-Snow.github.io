const assert=require('node:assert/strict');
const {makePolicy,guardTransport,start}=require('../tools/snow-foundation/observe.js');
const config={product:'chronos',release:'chronos@fixture',environment:'candidate',files:['https://example.test/tools/course-planner.html']};
const policy=makePolicy(config), id='a'.repeat(32), secret='PRIVATE_COURSE_TOKEN_123';
const raw={event_id:id,user:{email:secret},request:{url:secret},contexts:{private:secret},extra:{backup:secret},
  breadcrumbs:[{message:secret}],tags:{private:secret},message:secret,release:secret,
  exception:{values:[{type:secret,value:secret},{type:'TypeError',value:secret,stacktrace:{frames:[
    {filename:'https://foreign.test/'+secret,lineno:12},
    {filename:config.files[0]+'?token='+secret+'#'+secret,lineno:123,colno:4,function:secret,vars:{secret}}
  ]}}]}};
const safe=policy.event(raw);
assert.deepEqual(safe,{event_id:id,platform:'javascript',level:'error',release:config.release,environment:'candidate',
  tags:{product:'chronos'},fingerprint:['chronos','TypeError',config.files[0],'123','4'],
  exception:{values:[{type:'TypeError',value:'Application exception (details withheld)',stacktrace:{frames:[
    {filename:config.files[0],lineno:123,colno:4,in_app:true}
  ]}}]}});
assert.equal(JSON.stringify(safe).includes(secret),false);
const env=[{event_id:id,secret},[[{type:'event',secret},raw]]];
assert.deepEqual(policy.envelope(env),[{event_id:id},[[{type:'event'},safe]]]);
assert.deepEqual(policy.event(safe),safe);
assert.equal(policy.envelope([{},[[{type:'session'},raw]]]),null);
assert.equal(policy.envelope([{},[env[1][0],[{type:'attachment'},secret]]]),null);
for(const filename of ['https://foreign.test/x','https://example.test/tools/another.html','data:text/plain,secret','https://user:pass@example.test/tools/course-planner.html']){
  const e=structuredClone(raw);e.exception.values[1].stacktrace.frames.push({filename,lineno:1});assert.equal(policy.event(e),null);
}
assert.equal(policy.event({...raw,type:'transaction'}),null);
assert.equal(policy.event({...raw,event_id:secret}),null);
assert.equal(policy.event({...raw,exception:null}),null);
assert.equal(policy.event({get exception(){throw Error(secret)},event_id:id}),null);
assert.throws(()=>makePolicy({...config,files:[config.files[0]+'?secret=1']}));
let initialized=0;assert.equal(start({...config,enabled:false}, {init(){initialized++}}),false);
assert.equal(start({...config,enabled:true,dsn:'https://example.test/1'}, {init(){initialized++}}),false);
assert.equal(initialized,0);
let captured;
const fakeSdk={init(opts){captured=opts},globalHandlersIntegration(){return {name:'GlobalHandlers'}},makeFetchTransport(){throw Error('unavailable')}};
assert.equal(start({...config,enabled:true,dsn:'https://'+id+'@o123.ingest.de.sentry.io/456'},fakeSdk),true);
assert.equal(captured.defaultIntegrations,false);assert.equal(captured.sendClientReports,false);
assert.equal(captured.dataCollection.userInfo,false);assert.equal(captured.beforeBreadcrumb(),null);
assert.equal(captured.replaysOnErrorSampleRate,0);assert.equal(captured.integrations.length,1);
assert.deepEqual(captured.beforeSend(raw),safe);
assert.equal(start({...config,enabled:true,dsn:'https://'+id+'@o123.ingest.de.sentry.io/456'}, {...fakeSdk,init(){throw Error('failure')}}),false);
(async()=>{
  let online=false,t=0;const sent=[];
  const wrapped=guardTransport(policy,{send(e){sent.push(e);return Promise.reject(Error('offline'))},flush(){throw Error('failure')}},()=>online,()=>t);
  await wrapped.send(env);assert.equal(sent.length,0);online=true;
  await wrapped.send(env);await wrapped.send(env);assert.equal(sent.length,1);
  for(let i=0;i<8;i++){t+=10000;await wrapped.send(env)}
  assert.equal(sent.length,5);assert.ok(sent.every(e=>JSON.stringify(e).includes(secret)===false));
  assert.equal(await wrapped.flush(5),false);
  console.log('PASS Observe policy, envelope allowlist, disabled startup, offline, throttle and failure isolation');
})().catch(e=>{console.error(e);process.exitCode=1});
