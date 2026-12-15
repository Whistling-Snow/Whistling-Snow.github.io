const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const {execFileSync} = require('node:child_process');
const {chromium,webkit} = require('playwright');
const baseline = execFileSync('git',['show','d55409765612bb52fcad7eb148ce9fb69215b87f:tools/course-planner.html'],{encoding:'utf8',maxBuffer:2*1024*1024});
const candidate=fs.readFileSync('tools/course-planner.html','utf8');
const scripts=s=>Array.from(s.matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1]);
assert.equal(scripts(baseline).length,3);
assert.deepEqual(scripts(candidate),scripts(baseline));
assert.ok(candidate.includes(fs.readFileSync('tools/snow-foundation/theme.css','utf8')));
for(const name of ['dialog.js','dialog.css','motion.css'])assert.ok(candidate.includes(fs.readFileSync('tools/snow-foundation/'+name,'utf8')));
for(const ext of ['js','css'])assert.ok(candidate.includes(fs.readFileSync('tools/snow-foundation/feedback.'+ext,'utf8')));
assert.ok(candidate.includes(fs.readFileSync('tools/snow-foundation/install.js','utf8')));
assert.ok(candidate.includes(fs.readFileSync('tools/snow-foundation/install.css','utf8')));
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

async function installGuide(engine,name){
  const browser=await engine.launch({headless:true});
  const origin='http://127.0.0.1:'+server.address().port;
  const ua='Mozilla/5.0 (iPhone; CPU iPhone OS 18_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/134.0.0.0 Mobile/15E148 Safari/604.1';
  try{
    const ctx=await browser.newContext({viewport:{width:390,height:844},userAgent:ua,isMobile:true,hasTouch:true});
    const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(origin+'/tools/course-planner.html');
    const banner=page.locator('.sf-install-banner'),dialog=page.locator('.sf-install-dialog');
    await banner.waitFor({state:'visible'});
    assert.equal(await dialog.isVisible(),false);
    await banner.getByRole('button',{name:'安装',exact:true}).click();
    assert.equal(await dialog.isVisible(),true);
    assert.match(await dialog.innerText(),/无需更换默认浏览器/);
    assert.match(await dialog.innerText(),/导出完整备份/);
    assert.equal(await dialog.locator('input').inputValue(),'https://whistling-snow.github.io/tools/course-planner.html');
    await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('denied')}}}));
    await dialog.getByRole('button',{name:'复制网址'}).click();
    await dialog.getByRole('status').getByText(/复制已选中的网址/).waitFor();
    await dialog.getByRole('button',{name:'关闭安装指南'}).click();
    assert.equal(await dialog.isVisible(),false);
    await banner.getByRole('button',{name:'关闭安装提示'}).click();
    assert.equal(await banner.isVisible(),false);
    await page.reload();assert.equal(await banner.isVisible(),false);
    await page.locator('.cp-manage-menu summary').click();
    await page.locator('#cpInstallMenu').click();assert.equal(await dialog.isVisible(),true);
    await dialog.getByRole('button',{name:'关闭安装指南'}).click();
    await page.evaluate(()=>{const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=async()=>{window.__prompted=true};e.userChoice=Promise.resolve({outcome:'dismissed'});window.dispatchEvent(e);});
    await page.locator('#cpInstallGuide summary').click();await page.locator('#cpInstallFooter').click();
    await dialog.getByRole('button',{name:'安装时序',exact:true}).click();
    assert.equal(await page.evaluate(()=>window.__prompted),true);
    await dialog.getByRole('status').getByText(/已取消/).waitFor();
    await page.evaluate(()=>window.dispatchEvent(new Event('appinstalled')));
    assert.equal(await dialog.isVisible(),false);assert.equal(await page.locator('#cpInstallMenu').isHidden(),true);
    assert.equal(await page.locator('#cpInstallFooter').isHidden(),true);
    assert.deepEqual(errors,[]);
    assert.deepEqual(await page.evaluate(()=>[SnowInstall.platform({userAgent:'Mozilla Safari',platform:'MacIntel',maxTouchPoints:5}).ios,SnowInstall.platform({userAgent:'iPhone MicroMessenger Safari'}).embedded,SnowInstall.platform({userAgent:'Android Mobile'}).android]),[true,true,true]);
    await ctx.close();
    const stand=await browser.newContext({viewport:{width:390,height:844},userAgent:ua});
    await stand.addInitScript(()=>Object.defineProperty(navigator,'standalone',{value:true}));
    const p=await stand.newPage();await p.goto(origin+'/tools/course-planner.html');
    assert.equal(await p.locator('.sf-install-banner').isHidden(),true);assert.equal(await p.locator('#cpInstallFooter').isHidden(),true);
    await stand.close();console.log('PASS '+name+' reusable install UI, iOS third-party guide, copy fallback, dismissal persistence, menu entry, simulated native prompt, installed/standalone suppression');
  }finally{await browser.close();}
}


async function feedback(engine,name){
 const browser=await engine.launch({headless:true});
 try{
 const ctx=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
 const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.address().port+'/tools/course-planner.html');
 const before=await page.evaluate(()=>localStorage.getItem('whistlingSnowCoursePlanner:v3'));
 await page.evaluate(()=>toast('合成测试：课程已保存。'));
 const t=page.locator('.sf-feedback');await t.waitFor({state:'visible'});
 assert.equal(await t.getAttribute('data-kind'),'success');
 assert.equal(await t.evaluate(e=>getComputedStyle(e).animationName),'none');
 await page.evaluate(()=>toast('合成测试：课程已保存。'));assert.equal(await t.count(),1);
 await page.evaluate(()=>window.chronosFeedback.show('<img src=x onerror=alert(1)>',{type:'error'}));
 assert.equal(await t.locator('img').count(),0);assert.equal(await t.getByRole('alert').count(),1);
 await page.waitForTimeout(4700);assert.equal(await t.isVisible(),true);
 await t.getByRole('button',{name:'关闭提示'}).click();assert.equal(await t.count(),0);
 await page.evaluate(()=>{window.testFeedback=SnowFeedback.create({duration:1000});window.testFeedback.show('短时提示',{type:'info'});});
 await t.getByRole('button').focus();await page.waitForTimeout(1200);assert.equal(await t.isVisible(),true);
 await page.evaluate(()=>document.activeElement.blur());await t.waitFor({state:'detached',timeout:4000});
 assert.equal(await page.evaluate(()=>localStorage.getItem('whistlingSnowCoursePlanner:v3')),before);
 assert.deepEqual(errors,[]);console.log('PASS '+name+' feedback adapter, deduplication, plain text, persistent error, dismissal, focus-paused expiry, reduced motion, unchanged course data');
 await ctx.close();
 }finally{await browser.close();}
}


async function dialogs(engine,name){
 const browser=await engine.launch({headless:true});
 try{
 const ctx=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',hasTouch:true,isMobile:true});
 const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.address().port+'/tools/course-planner.html');
 const before=await page.evaluate(()=>localStorage.getItem('whistlingSnowCoursePlanner:v3'));
 await page.locator('#autoSchedule').focus();
 await page.evaluate(()=>openBackupMenu());
 const panel=page.locator('.cp-modal'), overlay=page.locator('.formback');
 await panel.waitFor({state:'visible'});assert.equal(await panel.getAttribute('role'),'dialog');
 assert.equal(await panel.getAttribute('aria-modal'),'true');
 assert.equal(await panel.getAttribute('aria-labelledby'),'cp-dialog-title');
 assert.match(await panel.locator('h2').innerText(),/导出数据/);
 assert.equal(await panel.evaluate(e=>getComputedStyle(e).animationName),'none');
 assert.equal(await overlay.evaluate(e=>getComputedStyle(e).alignItems),'end');
 assert.equal(await page.locator('.layout').evaluate(e=>e.inert),true);
 assert.equal(await page.evaluate(()=>document.activeElement.classList.contains('cp-close')),true);
 await page.keyboard.press('Shift+Tab');assert.equal(await page.evaluate(()=>document.activeElement.textContent),'导出文件');
 await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.classList.contains('cp-close')),true);
 await page.keyboard.press('Escape');assert.equal(await panel.count(),0);
 assert.equal(await page.locator('.layout').evaluate(e=>e.inert),false);
 assert.equal(await page.evaluate(()=>document.activeElement.id),'autoSchedule');
 await page.evaluate(()=>{modal('测试一');modal('测试二');});assert.equal(await panel.count(),1);assert.equal(await panel.locator('h2').innerText(),'测试二');
 await panel.locator('.cp-close').click();assert.equal(await panel.count(),0);
 await page.evaluate(()=>{const p=modal('比较测试');p.classList.add('cp-compare');});
 assert.notEqual(await overlay.evaluate(e=>getComputedStyle(e).alignItems),'end');
 await page.keyboard.press('Escape');assert.equal(await panel.count(),0);
 assert.equal(await page.evaluate(()=>localStorage.getItem('whistlingSnowCoursePlanner:v3')),before);
 assert.deepEqual(errors,[]);await ctx.close();
 const desktop=await browser.newContext({viewport:{width:1280,height:800}});
 const p=await desktop.newPage();await p.goto('http://127.0.0.1:'+server.address().port+'/tools/course-planner.html');
 await p.evaluate(()=>openBackupMenu());
 assert.equal(await p.locator('.formback').evaluate(e=>getComputedStyle(e).alignItems),'center');
 await p.locator('.cp-close').click();await desktop.close();
 console.log('PASS '+name+' dialog structure, mobile sheet, desktop center, focus loop and restoration, synchronous close, rapid replacement, compare exclusion, reduced motion, unchanged course data');
 }finally{await browser.close();}
}


async function theme(engine,name){
 const browser=await engine.launch({headless:true});
 try{
 for(const viewport of [{width:390,height:844},{width:1280,height:800}]){
 const ctx=await browser.newContext({viewport,reducedMotion:'reduce'});
 const a=await ctx.newPage(),b=await ctx.newPage();
 const origin='http://127.0.0.1:'+server.address().port;
 await a.goto(origin+'/baseline.html');await b.goto(origin+'/tools/course-planner.html');
 const read=page=>page.evaluate(()=>Object.fromEntries(['body','.panel','.board','button.primary','#autoSchedule'].map(selector=>{const n=document.querySelector(selector);if(!n)return [selector,null];const c=getComputedStyle(n);return [selector,[c.color,c.backgroundColor,c.borderColor,c.borderRadius,c.fontFamily,c.fontSize,c.lineHeight]];})));
 assert.deepEqual(await read(b),await read(a));
 await a.evaluate(()=>openBackupMenu());await b.evaluate(()=>openBackupMenu());
 const readDialog=p=>p.locator('.cp-modal').evaluate(n=>{const s=getComputedStyle(n);return [s.color,s.backgroundColor,s.borderColor,s.borderRadius,s.fontFamily,s.fontSize,s.lineHeight];});
 assert.deepEqual(await readDialog(b),await readDialog(a));
 await b.keyboard.press('Escape');
 await b.evaluate(()=>{const s=document.documentElement.style;s.setProperty('--sf-color-canvas','#123456');s.setProperty('--sf-color-text','#abcdef');s.setProperty('--sf-radius-card','19px');});
 assert.equal(await b.locator('body').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(18, 52, 86)');
 assert.equal(await b.locator('body').evaluate(n=>getComputedStyle(n).color),'rgb(171, 205, 239)');
 assert.equal(await b.locator('.panel').evaluate(n=>getComputedStyle(n).borderTopLeftRadius),'19px');
 await ctx.close();
 }
 console.log('PASS '+name+' theme desktop/mobile baseline computed style equivalence and semantic token overrides');
 }finally{await browser.close();}
}

(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));try{await run(chromium,'chromium');await run(webkit,'webkit');await installGuide(chromium,'chromium');await installGuide(webkit,'webkit');await feedback(chromium,'chromium');await feedback(webkit,'webkit');await dialogs(chromium,'chromium');await dialogs(webkit,'webkit');await theme(chromium,'chromium');await theme(webkit,'webkit');}finally{server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
