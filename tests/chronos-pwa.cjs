const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const {execFileSync} = require('node:child_process');
const {chromium,webkit} = require('playwright');
const baseline = execFileSync('git',['show','1f90d5826565b65a7967151a2aa151e529798a88:tools/course-planner.html'],{encoding:'utf8',maxBuffer:2*1024*1024});
const candidate=fs.readFileSync('tools/course-planner.html','utf8');
const scripts=s=>Array.from(s.matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1]);
assert.equal(scripts(baseline).length,3);assert.deepEqual(scripts(candidate),scripts(baseline));
const manifest=JSON.parse(fs.readFileSync('tools/chronos.webmanifest','utf8'));
assert.equal(manifest.start_url,'./course-planner.html');assert.equal(manifest.scope,manifest.start_url);assert.equal(manifest.display,'standalone');
for(const icon of manifest.icons){const png=fs.readFileSync('tools/'+icon.src);const n=Number(icon.sizes.split('x')[0]);assert.equal(png.readUInt32BE(16),n);assert.equal(png.readUInt32BE(20),n);}
console.log('PASS original business scripts and manifest/icon headers');
const allowed=new Map([['/baseline.html',['text/html; charset=utf-8',baseline]],['/tools/course-planner.html',['text/html; charset=utf-8',candidate]],['/tools/chronos-sw.js',['application/javascript',fs.readFileSync('tools/chronos-sw.js')]],['/tools/chronos.webmanifest',['application/manifest+json',JSON.stringify(manifest)]],...manifest.icons.map(i=>['/tools/'+i.src.slice(2),['image/png',fs.readFileSync('tools/'+i.src)]])]);
let disconnected=false, dropped=0;
const server=http.createServer((req,res)=>{if(disconnected){dropped++;req.socket.destroy();return;}const item=allowed.get(req.url);if(!item){res.writeHead(404);return res.end('not found');}res.writeHead(200,{'Content-Type':item[0],'Cache-Control':'no-store'});res.end(item[1]);});
const key='whistlingSnowCoursePlanner:v3';
async function run(engine,name){
  const browser=await engine.launch({headless:true});
  try{
    const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'allow'});
    const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const origin='http://127.0.0.1:'+server.address().port;
    await page.goto(origin+'/baseline.html');await page.locator('#grid .cell').first().waitFor();
    const original=await page.evaluate(()=>{
      const d=snapshot();
      const c={id:'fixture-course',name:'合成验收课程',code:'TEST',credits:2,type:'必修',weeks:'',exclusiveGroup:'',note:'',prerequisites:[],options:[{id:'fixture-option',no:'1',teacher:'测试教师',note:'',exclusiveGroup:'',cap:'',slots:[[1,1]],weekRule:{kind:'all'}}]};
      // Use the application's own rule parser to avoid inventing the schema.
      c.options[0].weekRule=simpleWeek('全学期');
      d.courses.push(c);const t=d.terms[d.activeTerm];t.courseIds.push(c.id);t.plans[t.activePlan][c.id]=c.options[0].id;commit(d);return localStorage.getItem('whistlingSnowCoursePlanner:v3');
    });
    assert.ok(original.includes('合成验收课程'));
    const url=origin+'/tools/course-planner.html';
    await page.goto(url);await page.locator('#courseList').getByText('合成验收课程',{exact:true}).first().waitFor();
    assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),original);
    assert.equal(await page.locator('#grid .event').count()>0,true);
    await page.locator('#cpInstallGuide summary').click();assert.equal(await page.locator('#cpInstallGuide').getAttribute('open'),'');
    for(const icon of manifest.icons){const dim=await page.evaluate(async src=>{const im=new Image();im.src=src;await im.decode();return [im.naturalWidth,im.naturalHeight];},icon.src);const n=Number(icon.sizes.split('x')[0]);assert.deepEqual(dim,[n,n]);}
    await page.waitForFunction(()=>navigator.serviceWorker.getRegistration().then(r=>!!r?.active),null,{timeout:30000});
    await page.reload();await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:30000});
    const cache=await page.evaluate(async()=>{const c=await caches.open('whistling-snow-chronos-shell-rc1');return (await c.keys()).map(r=>r.url);});assert.deepEqual(cache,[url]);
    if(name==='chromium'){
      const cdp=await ctx.newCDPSession(page);const m=await cdp.send('Page.getAppManifest');assert.equal(m.errors.length,0);
    }
    const beforeDrop=dropped;
    if(name==='webkit'){disconnected=true;await page.goto(url,{waitUntil:'domcontentloaded'});assert.ok(dropped>beforeDrop,'origin must actually be unreachable');}else{await ctx.setOffline(true);await page.reload();}await page.locator('#courseList').getByText('合成验收课程',{exact:true}).first().waitFor();
    assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),original);
    await page.locator('#showWeekend').check();const changed=await page.evaluate(k=>localStorage.getItem(k),key);assert.notEqual(changed,original);
    if(name==='webkit')await page.goto(url,{waitUntil:'domcontentloaded'});else await page.reload();assert.equal(await page.locator('#showWeekend').isChecked(),true);assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),changed);
    disconnected=false;await ctx.setOffline(false);await page.reload();assert.equal(await page.locator('#showWeekend').isChecked(),true);
    assert.deepEqual(errors,[]);console.log('PASS '+name+' baseline migration, selected course, icon decode, worker, offline read/write/reload, online recovery; mobile viewport (not physical device install)');
    await ctx.close();
  }finally{disconnected=false;await browser.close();}
}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));try{await run(chromium,'chromium');await run(webkit,'webkit');}finally{server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
