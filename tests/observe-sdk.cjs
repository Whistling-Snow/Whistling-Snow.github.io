/* Candidate-only real SDK/browser test; no real Sentry endpoint is contacted. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const crypto=require('node:crypto');
const {build}=require('esbuild');
const {chromium,webkit}=require('playwright');
const {makePolicy}=require('../tools/snow-foundation/observe.js');
const html=fs.readFileSync('tools/course-planner.html','utf8');
const observe=fs.readFileSync('tools/snow-foundation/observe.js','utf8');
const consent=fs.readFileSync('tools/snow-foundation/observe-consent.js','utf8');
const adapter=fs.readFileSync('observe-build/chronos-consent.js','utf8');
const secret='SYNTHETIC_PRIVATE_COURSE_TOKEN_123';
const dsn='https://'+'a'.repeat(32)+'@o123.ingest.de.sentry.io/456';
let bundle,origin;
function inject(source,config,fixture=false,optIn=false){
  const script=(id,code)=>{
    assert.ok(!/<\/script/i.test(code),'Unsafe inline script termination');
    return '<script id="'+id+'">\n'+code+'\n</script>\n';
  };
  const start='window.__observeStarted=SnowObserve.start('+JSON.stringify(config)+',SnowObserveSDK);';
  const head=script('snow-observe-sdk',bundle)+script('snow-foundation-observe',observe)+(optIn?script('snow-observe-consent',consent)+script('chronos-observe-adapter',adapter)+script('chronos-observe-config','ChronosObserve.mount('+JSON.stringify(config)+');'):script('chronos-observe-config',start));
  const tail=fixture?script('observe-fixture','window.fireObserveFixture=()=>setTimeout(()=>{throw new TypeError('+JSON.stringify(secret)+')},0);'):'';
  assert.equal(source.split('</head>').length,2);
  return source.replace('</head>',head+'</head>').replace('</body>',tail+'</body>');
}
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,origin);
  const config={product:'chronos',release:'chronos@observe-rc1',environment:'candidate',files:[origin+'/tools/course-planner.html'],enabled:u.searchParams.get('mode')!=='disabled',dsn};
  if(u.pathname!=='/tools/course-planner.html'){res.writeHead(404);return res.end('not found');}
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer'});
  res.end(inject(html,config,true,u.searchParams.get('mode')==='consent'));
});
const pause=(ms)=>new Promise(r=>setTimeout(r,ms));
async function run(engine,name){
  const browser=await engine.launch({headless:true});
  try{
    for(const mode of ['enabled','disabled','offline','failure']){
      const context=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
      const sent=[],unexpected=[];
      if(mode==='offline')await context.addInitScript(()=>Object.defineProperty(navigator,'onLine',{get:()=>false}));
      await context.route('**/*',async route=>{
        const req=route.request(),u=new URL(req.url());
        if(u.origin===origin)return route.continue();
        if(u.hostname==='o123.ingest.de.sentry.io'&&u.pathname==='/api/456/envelope/'){
          if(req.method()==='OPTIONS')return route.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'*'}});
          sent.push({body:req.postData(),headers:await req.allHeaders(),url:req.url()});
          if(mode==='failure')return route.abort('failed');
          return route.fulfill({status:200,headers:{'access-control-allow-origin':'*','content-type':'application/json'},body:'{}'});
        }
        unexpected.push(u.origin);return route.abort();
      });
      const page=await context.newPage();
      await page.goto(origin+'/tools/course-planner.html?mode='+mode+'&private='+secret+'#'+secret);
      await page.locator('#grid .cell').first().waitFor();
      assert.equal(await page.evaluate(()=>window.__observeStarted),mode!=='disabled');
      const key='whistlingSnowCoursePlanner:v3';
      const before=await page.evaluate(k=>localStorage.getItem(k),key);
      await page.evaluate(()=>{localStorage.setItem('synthetic-observe-secret','SYNTHETIC_PRIVATE_COURSE_TOKEN_123');window.fireObserveFixture();});
      if(mode==='enabled'||mode==='failure'){
        for(let i=0;i<40&&!sent.length;i++)await pause(100);
        assert.equal(sent.length,1,name+' '+mode+' expected one actual SDK envelope');
        const r=sent[0],body=r.body;
        assert.ok(body&&!body.includes(secret)&&!r.url.includes(secret));
        assert.ok(!r.headers.cookie&&!r.headers.referer&&!r.headers.authorization,'No cookie/referrer/auth header');
        const lines=body.trim().split('\n').map(JSON.parse);
        assert.equal(lines.length,3);assert.equal(lines[1].type,'event');
        const event=lines[2],config={product:'chronos',release:'chronos@observe-rc1',environment:'candidate',files:[origin+'/tools/course-planner.html']};
        assert.deepEqual(makePolicy(config).event(event),event);
        assert.equal(event.exception.values[0].type,'TypeError');
        assert.equal(event.exception.values[0].value,'Application exception (details withheld)');
        assert.deepEqual(Object.keys(lines[0]).sort(),['event_id']);
        assert.ok(!event.request&&!event.user&&!event.contexts&&!event.breadcrumbs);
      }
      await page.evaluate(()=>window.fireObserveFixture());
      await pause(700);
      assert.equal(sent.length,mode==='enabled'||mode==='failure'?1:0);
      assert.deepEqual(unexpected,[]);
      assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),before);
      await page.locator('#showWeekend').check();
      assert.equal(await page.locator('#showWeekend').isChecked(),true);
      await context.close();
      console.log('PASS '+name+' '+mode+' real SDK, envelope boundary, no unexpected network, course state preserved');
    }
  }finally{await browser.close();}
}
async function runConsent(engine,name){
  const browser=await engine.launch({headless:true});
  try{
    const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
    const sent=[],unexpected=[];
    await ctx.route('**/*',async route=>{
      const req=route.request(),u=new URL(req.url());
      if(u.origin===origin)return route.continue();
      if(u.hostname==='o123.ingest.de.sentry.io'&&u.pathname==='/api/456/envelope/'){
        if(req.method()==='OPTIONS')return route.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'*'}});
        sent.push(req.postData());
        return route.fulfill({status:200,headers:{'access-control-allow-origin':'*','content-type':'application/json'},body:'{}'});
      }
      unexpected.push(u.origin);return route.abort();
    });
    const url=origin+'/tools/course-planner.html?mode=consent&private='+secret;
    const page=await ctx.newPage();await page.goto(url);
    const key='snow-observe:chronos:v1',toggle=page.locator('#chronos-observe-opt-in');
    await page.locator('#chronos-observe-settings summary').click();
    assert.equal(await toggle.isChecked(),false);
    assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),null);
    await page.evaluate(()=>window.fireObserveFixture());await pause(500);assert.equal(sent.length,0);
    await toggle.check();
    assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),'yes');
    await page.evaluate(()=>window.fireObserveFixture());
    for(let i=0;i<40&&!sent.length;i++)await pause(100);
    assert.equal(sent.length,1);assert.ok(!sent[0].includes(secret));
    const other=await ctx.newPage();await other.goto(url);
    await other.locator('#chronos-observe-settings summary').click();
    assert.equal(await other.locator('#chronos-observe-opt-in').isChecked(),true);
    // Withdraw before this second page has ever sent: no throttle can mask a leak.
    await toggle.uncheck();
    await other.waitForFunction(()=>!document.getElementById('chronos-observe-opt-in').checked);
    await other.evaluate(()=>window.fireObserveFixture());await pause(650);assert.equal(sent.length,1);
    await page.reload();await page.locator('#chronos-observe-settings summary').click();
    assert.equal(await toggle.isChecked(),false);
    await page.evaluate(()=>window.fireObserveFixture());await pause(500);assert.equal(sent.length,1);
    assert.deepEqual(unexpected,[]);
    await ctx.close();
    const blocked=await browser.newContext({serviceWorkers:'block'});
    await blocked.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}});});
    let blockedPosts=0;
    await blocked.route('**/*',route=>{if(new URL(route.request().url()).origin===origin)return route.continue();blockedPosts++;return route.abort();});
    const b=await blocked.newPage();await b.goto(url);
    // Chronos deliberately opens its existing read-only recovery dialog when storage is unavailable.
    const recovery=b.locator('.cp-modal');await recovery.waitFor({state:'visible'});
    assert.match(await recovery.locator('h2').innerText(),/数据恢复/);
    await recovery.locator('.cp-close').click();
    await recovery.waitFor({state:'detached'});
    await b.locator('#chronos-observe-settings summary').click();
    await b.locator('#chronos-observe-opt-in').click();
    assert.equal(await b.locator('#chronos-observe-opt-in').isChecked(),false);
    await b.evaluate(()=>window.fireObserveFixture());await pause(500);assert.equal(blockedPosts,0);
    await blocked.close();
    console.log('PASS '+name+' voluntary opt-in, persistence, cross-tab withdrawal, default off and blocked storage');
  }finally{await browser.close();}
}
(async()=>{
  const result=await build({stdin:{contents:'export {init,globalHandlersIntegration,makeFetchTransport} from "@sentry/browser";',resolveDir:process.cwd()},bundle:true,write:false,minify:true,format:'iife',globalName:'SnowObserveSDK',target:'es2020',legalComments:'inline'});
  bundle=result.outputFiles[0].text;
  console.log('SDK candidate bundle bytes='+Buffer.byteLength(bundle)+' sha256='+crypto.createHash('sha256').update(bundle).digest('hex'));
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  origin='http://127.0.0.1:'+server.address().port;
  try{await run(chromium,'chromium');await run(webkit,'webkit');await runConsent(chromium,'chromium');await runConsent(webkit,'webkit');}
  finally{server.close();}
  // Candidate-only generated integration, disabled, used for inherited full regression.
  if(process.argv.includes('--emit-disabled')){
    const cfg={enabled:false,dsn:'',product:'chronos',release:'chronos@observe-rc1',environment:'production',files:['https://whistling-snow.github.io/tools/course-planner.html']};
    fs.writeFileSync('tools/course-planner.html',inject(html,cfg));
  }
})().catch(e=>{console.error(e);process.exitCode=1});
