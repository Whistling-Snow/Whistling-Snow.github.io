/* Lab uses real policy and consent logic with memory-only synthetic events. No Sentry SDK or DSN. */
(function(){
 'use strict';
 const by=id=>document.getElementById(id);
 const toggle=by('observeConsent'),status=by('observeStatus'),preview=by('observePreview');
 const memory=new Map(),key='snow-observe:foundation-lab:v1';
 const store={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)};
 const file='https://example.invalid/demo.js';
 const policy=SnowObserve.makePolicy({product:'foundation-lab',release:'lab@02',environment:'candidate',files:[file]});
 let gate,transport,sequence=0,clock=0,attempts=0;
 const consent=SnowObserveConsent.create({key,storage:()=>store,start:allowed=>{gate=allowed;return true;}});
 function setupTransport(){
  transport=SnowObserve.guardTransport(policy,{send:async envelope=>{attempts++;preview.textContent=JSON.stringify(envelope[1][0][1],null,2);preview.hidden=false;return {statusCode:200};},flush:async()=>true},()=>!!gate?.(),()=>clock);
 }
 setupTransport();
 toggle.checked=false;
 function clearPreview(){preview.hidden=true;preview.textContent='';}
 toggle.addEventListener('change',()=>{const state=consent.set(toggle.checked);toggle.checked=state.allowed;clearPreview();status.textContent=state.allowed?'本地模拟已开启 · 不连接外部服务':'已关闭 · 不发送';});
 by('observeSample').addEventListener('click',async()=>{
  const allowed=consent.allowed();
  if(!allowed){clearPreview();status.textContent='未授权 · 模拟事件被丢弃';return;}
  const id=(++sequence).toString(16).padStart(32,'0');
  const event={event_id:id,message:'SYNTHETIC_PRIVATE_TEXT',user:{email:'synthetic@example.invalid'},request:{url:file+'?token=SYNTHETIC'},breadcrumbs:[{message:'SYNTHETIC_PRIVATE_TEXT'}],exception:{values:[{type:'TypeError',value:'SYNTHETIC_PRIVATE_TEXT',stacktrace:{frames:[{filename:file+'?token=SYNTHETIC#private',lineno:12,colno:3,function:'privateFunction'}]}}]}};
  // Simulated clock advances 10 seconds per action, to demonstrate the real five-attempt page cap.
  clock+=10000;const before=attempts;
  await transport.send([{event_id:id},[[{type:'event'},event]]]);
  status.textContent=attempts>before?'本地模拟已过滤 · '+attempts+'/5 次 · 无网络请求':'达到模拟发送上限 · 已丢弃';
 });
 by('observeReset').addEventListener('click',()=>{consent.set(false);toggle.checked=false;attempts=0;sequence=0;clock=0;setupTransport();clearPreview();status.textContent='已重置 · 默认关闭';});
 SnowProductFooter.mount({stash:by('labFooterStash'),modalRoot:by('dialogRoot'),openDialog:title=>window.SnowLabOpenDialog(title),panels:[{button:by('labPrivacy'),content:by('labPrivacyContent'),title:'隐私说明'},{button:by('labAbout'),content:by('labAboutContent'),title:'关于实验室'}]});
})();
