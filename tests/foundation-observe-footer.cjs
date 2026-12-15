'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium,webkit}=require('playwright');
fs.mkdirSync('foundation-review',{recursive:true});
const base=path.resolve('tools'), types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.png':'image/png'};
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 const file=path.resolve(base,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
 if(!file.startsWith(base+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}
 res.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream'});res.end(fs.readFileSync(file));
});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 try{for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){
  const browser=await engine.launch();try{for(const viewport of [{width:390,height:844},{width:1280,height:800}]){
   const ctx=await browser.newContext({viewport,reducedMotion:'reduce'}),p=await ctx.newPage(),external=[],errors=[];
   await ctx.route('**/*',route=>{if(new URL(route.request().url()).origin===origin)return route.continue();external.push(route.request().url());return route.abort();});
   p.on('pageerror',e=>errors.push(e.message));await p.goto(origin+'/snow-foundation/lab/');
   await p.screenshot({path:'foundation-review/'+name+'-'+viewport.width+'-lab.png',fullPage:true});
   const toggle=p.locator('#observeConsent'),sample=p.locator('#observeSample'),preview=p.locator('#observePreview'),status=p.locator('#observeStatus');
   assert.equal(await toggle.isChecked(),false);await sample.click();assert.equal(await preview.isHidden(),true);assert.match(await status.innerText(),/丢弃/);
   await toggle.check();await sample.click();const event=JSON.parse(await preview.innerText());assert.equal(event.exception.values[0].type,'TypeError');assert.equal(event.exception.values[0].stacktrace.frames[0].filename,'https://example.invalid/demo.js');assert.ok(!JSON.stringify(event).includes('SYNTHETIC'));assert.ok(!event.user&&!event.request&&!event.breadcrumbs);
   await p.locator('section.card').filter({has:sample}).screenshot({path:'foundation-review/'+name+'-'+viewport.width+'-observe.png'});
   for(let i=0;i<5;i++)await sample.click();assert.match(await status.innerText(),/上限/);
   await toggle.uncheck();await sample.click();assert.equal(await preview.isHidden(),true);
   await p.locator('#observeReset').click();assert.equal(await toggle.isChecked(),false);
   await p.locator('#labPrivacy').click();assert.equal(await p.locator('.sf-dialog-panel h2').innerText(),'隐私说明');await p.locator('.sf-dialog-panel').screenshot({path:'foundation-review/'+name+'-'+viewport.width+'-privacy.png'});await p.keyboard.press('Escape');assert.equal(await p.locator('.sf-dialog-panel').count(),0);assert.equal(await p.evaluate(()=>document.activeElement.id),'labPrivacy');
   await p.locator('#labAbout').click();assert.equal(await p.locator('.sf-dialog-panel h2').innerText(),'关于实验室');await p.keyboard.press('Escape');
   await p.locator('[data-theme="forest"]').click();assert.equal(await p.locator('[data-theme="forest"]').getAttribute('aria-pressed'),'true');
   await p.locator('#openDialog').click();assert.equal(await p.locator('.sf-dialog-panel h2').innerText(),'示例设置');await p.keyboard.press('Escape');
   await p.locator('[data-feedback="success"]').click();assert.equal(await p.locator('.sf-feedback').getAttribute('data-kind'),'success');
   assert.deepEqual(await p.evaluate(()=>Object.keys(localStorage)),[]);assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
   await ctx.close();console.log('PASS '+name+' '+viewport.width+' Lab Observe local simulation, cap, withdrawal, Footer, existing components; no external network or storage');
  }}finally{await browser.close();}
 }}finally{server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
