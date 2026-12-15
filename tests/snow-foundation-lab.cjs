'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http');
const {chromium,webkit}=require('playwright');
const root='tools/snow-foundation/',lab=root+'lab/';
const files=[lab+'index.html',lab+'lab.css',lab+'lab.js',...['theme.css','motion.css','install.css','feedback.css','dialog.css','install.js','feedback.js','dialog.js'].map(x=>root+x),'tools/chronos-icon-192.png'];
const allowed=new Set(files.map(x=>'/'+x));
const types={html:'text/html; charset=utf-8',css:'text/css',js:'application/javascript',png:'image/png'};
const server=http.createServer((req,res)=>{if(!allowed.has(req.url)){res.writeHead(404);return res.end();}res.writeHead(200,{'Content-Type':types[req.url.split('.').pop()]});res.end(fs.readFileSync(req.url.slice(1)));});
async function check(engine,name){
 const browser=await engine.launch({headless:true});
 try{for(const viewport of [{width:390,height:844},{width:1280,height:800}]){
 const ctx=await browser.newContext({viewport,reducedMotion:'reduce'}),p=await ctx.newPage();
 const errors=[],external=[],failed=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:'))external.push(r.url())});p.on('response',r=>{if(r.status()>=400)failed.push(r.url())});
 await p.goto('http://127.0.0.1:'+server.address().port+'/'+lab+'index.html');
 assert.equal(await p.locator('h1').innerText(),'Foundation Lab.');
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await p.locator('[data-theme=paper]').click();assert.equal(await p.locator('body').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(244, 239, 230)');
 await p.locator('[data-theme=forest]').click();assert.equal(await p.locator('.card').first().evaluate(n=>getComputedStyle(n).borderTopLeftRadius),'18px');
 await p.locator('[data-theme=chronos]').click();assert.equal(await p.locator('body').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(242, 245, 249)');
 for(const kind of ['success','info','warning','error']){await p.locator('[data-feedback='+kind+']').click();assert.equal(await p.locator('.sf-feedback').getAttribute('data-kind'),kind);}
 await p.locator('#clearFeedback').click();assert.equal(await p.locator('.sf-feedback').count(),0);
 await p.locator('#installMenu').click();assert.equal(await p.locator('dialog.sf-install-dialog').isVisible(),true);
 assert.match(await p.locator('dialog.sf-install-dialog').innerText(),/实验室的安装指引演示/);
 await p.locator('dialog.sf-install-dialog button[aria-label="关闭安装指南"]').click();
 await p.locator('#openDialog').click();assert.equal(await p.locator('.sf-dialog-panel').getAttribute('role'),'dialog');assert.equal(await p.locator('#lab').evaluate(n=>n.inert),true);
 assert.equal(await p.locator('#dialogRoot .sf-dialog-overlay').evaluate(n=>getComputedStyle(n).alignItems),viewport.width<600?'end':'center');
 await p.keyboard.press('Escape');assert.equal(await p.locator('.sf-dialog-panel').count(),0);assert.equal(await p.evaluate(()=>document.activeElement.id),'openDialog');
 await p.locator('#openDialog').click();await p.getByRole('button',{name:'确认示例'}).click();assert.match(await p.locator('#dialogStatus').innerText(),/没有保存任何数据/);
 await p.locator('#clearFeedback').click();await p.locator('#replayMotion').click();assert.equal(await p.locator('#motionStage span').evaluate(n=>getComputedStyle(n).animationName),'none');
 assert.deepEqual(await p.evaluate(()=>Object.keys(localStorage).filter(k=>!k.startsWith('snow-foundation:install:foundation-lab-demo:'))),[]);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);assert.deepEqual(failed,[]);
 await ctx.close();
 }console.log('PASS '+name+' lab mobile/desktop, themes, actual components, focus restoration, reduced motion, no external requests or product storage');}finally{await browser.close();}
}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));try{await check(chromium,'chromium');await check(webkit,'webkit');}finally{server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
