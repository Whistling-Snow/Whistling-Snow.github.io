'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const {chromium,webkit}=require('playwright');
const base=execFileSync('git',['show','c02c277297ebada4b3addcce329cbbc800620903:tools/course-planner.html'],{encoding:'utf8',maxBuffer:2*1024*1024});
const html=fs.readFileSync('tools/course-planner.html','utf8');
const scripts=s=>Array.from(s.matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1]);
assert.equal(scripts(base).length,3);assert.deepEqual(scripts(html),scripts(base));
for(const id of ['snow-observe-sdk','snow-foundation-observe','snow-observe-consent','chronos-observe-config','snow-foundation-install','chronos-pwa']){
 const get=s=>s.match(new RegExp('<script id="'+id+'">[\\s\\S]*?</script>'))[0];assert.equal(get(html),get(base));
}
for(const ext of ['css','js'])assert.ok(html.includes(fs.readFileSync('tools/snow-foundation/footer.'+ext,'utf8')));
const config=JSON.parse(html.match(/ChronosObserve\.mount\((\{[^\n]+\})\);/)[1]);
const url=config.files[0],endpoint=new URL(config.dsn);
const {makePolicy}=require('../tools/snow-foundation/observe.js');
const policy=makePolicy(config),sentinel='SYNTHETIC_FOOTER_PRIVATE_SENTINEL';
const delay=ms=>new Promise(r=>setTimeout(r,ms));
fs.mkdirSync('footer-review',{recursive:true});
async function fixture(page){
 await page.evaluate(({url,sentinel})=>{
  const e=new TypeError(sentinel);
  Object.defineProperty(e,'stack',{value:'TypeError: '+sentinel+'\n    at fixture ('+url+':100:2)\nfixture@'+url+':100:2'});
  window.dispatchEvent(new ErrorEvent('error',{error:e,message:sentinel,filename:url,lineno:100,colno:2}));
 },{url,sentinel});
}
async function run(engine,name){
 const browser=await engine.launch({headless:true});
 try{
  for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
   const ctx=await browser.newContext({viewport,serviceWorkers:'block',reducedMotion:'reduce'});
   const sent=[],errors=[];
   // No live requests, including preexisting analytics and Sentry.
   await ctx.route('**/*',async route=>{
    const req=route.request(),u=new URL(req.url());
    if(u.origin+u.pathname===url&&req.method()==='GET')return route.fulfill({status:200,contentType:'text/html; charset=utf-8',body:html});
    if(u.hostname===endpoint.hostname&&u.pathname==='/api'+endpoint.pathname+'/envelope/'){
     if(req.method()==='OPTIONS')return route.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'*'}});
     sent.push(req.postData());return route.fulfill({status:200,headers:{'access-control-allow-origin':'*','content-type':'application/json'},body:'{}'});
    }
    return route.abort();
   });
   const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(url);
   const footer=p.locator('.sf-product-footer'),privacy=p.locator('#cpPrivacy'),install=p.locator('#cpInstallGuide'),toggle=p.locator('#chronos-observe-opt-in');
   const key='whistlingSnowCoursePlanner:v3',consent='snow-observe:chronos:v1',before=await p.evaluate(k=>localStorage.getItem(k),key);
   const box=await footer.boundingBox();
   assert.ok(box.height<=(viewport.width>760?45:100),'Footer must remain compact');
   assert.equal(await footer.locator('nav button').count(),4);
   assert.equal(await p.locator('#cpPrivacyContent').isHidden(),true);assert.equal(await p.locator('#cpInstallContent').isHidden(),true);
   assert.equal(await p.evaluate(k=>localStorage.getItem(k),consent),null);assert.equal(sent.length,0);
   await footer.screenshot({path:'footer-review/'+name+'-'+viewport.width+'-footer.png'});
   await fixture(p);await delay(400);assert.equal(sent.length,0);
   await privacy.click();const dialog=p.locator('.cp-modal');await dialog.waitFor();
   assert.equal(await dialog.locator('h2').innerText(),'隐私设置');assert.equal(await toggle.isChecked(),false);
   assert.equal(await dialog.evaluate(n=>getComputedStyle(n.closest('.formback')).alignItems),viewport.width>760?'center':'end');
   assert.equal(await dialog.locator('#cpPrivacyContent').count(),1);
   await dialog.screenshot({path:'footer-review/'+name+'-'+viewport.width+'-privacy.png'});
   await toggle.check();assert.equal(await p.evaluate(k=>localStorage.getItem(k),consent),'yes');
   await fixture(p);
   for(let i=0;i<40&&!sent.length;i++)await delay(100);
   assert.equal(sent.length,1);assert.ok(!sent[0].includes(sentinel));
   const lines=sent[0].trim().split('\n').map(JSON.parse);assert.equal(lines.length,3);assert.deepEqual(policy.event(lines[2]),lines[2]);
   const other=await ctx.newPage();await other.goto(url);
   await other.locator('#cpPrivacy').click();assert.equal(await other.locator('#chronos-observe-opt-in').isChecked(),true);
   await p.keyboard.press('Escape');assert.equal(await dialog.count(),0);
   await p.waitForFunction(()=>document.getElementById('cpFooterStash').contains(document.getElementById('cpPrivacyContent')));
   assert.equal(await privacy.evaluate(e=>e===document.activeElement),true);
   await privacy.click();assert.equal(await toggle.isChecked(),true);
   await toggle.uncheck();assert.equal(await p.evaluate(k=>localStorage.getItem(k),consent),null);
   await other.waitForFunction(()=>!document.getElementById('chronos-observe-opt-in').checked);
   await fixture(other);await delay(500);assert.equal(sent.length,1);await other.close();
   await dialog.locator('.cp-close').click();assert.equal(await dialog.count(),0);
   await install.click();assert.equal(await dialog.locator('h2').innerText(),'安装与离线');await p.locator('#cpOfflineStatus').waitFor({state:'visible'});
   await dialog.screenshot({path:'footer-review/'+name+'-'+viewport.width+'-install.png'});
   await p.locator('#cpInstallFooter').click();
   const guide=p.locator('dialog.sf-install-dialog');await guide.waitFor({state:'visible'});
   await guide.getByRole('button',{name:'关闭安装指南'}).click();
   assert.equal(await dialog.isVisible(),true);await dialog.locator('.cp-close').click();
   await p.locator('#cpVersion').click();assert.match(await dialog.locator('h2').innerText(),/更新日志/);await dialog.locator('.cp-close').click();
   await p.locator('#cpFeedback').click();await p.locator('.cf-dialog').waitFor({state:'visible'});
   assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),before);
   assert.equal(sent.length,1);assert.deepEqual(errors,[]);
   await ctx.close();console.log('PASS '+name+' '+viewport.width+' compact footer, privacy, install, changelog, feedback, focus and unchanged course data');
  }
 }finally{await browser.close();}
}
(async()=>{await run(chromium,'chromium');await run(webkit,'webkit');})().catch(e=>{console.error(e);process.exitCode=1});
