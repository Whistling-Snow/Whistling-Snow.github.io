/* Stage 2: ui. Explicit dependency accessors keep runtime state private. */
(()=>{'use strict';
// Shared themed confirmation. A confirmation grants no authority: each caller
// must still validate its original screen/identity and perform its own operation.
let pendingConfirmation=null,confirmSerial=0;
window.WhistlingSnowModules.confirmDialog=function({title,message,action,tr,danger=true,host=null,valid=()=>true,signal=null,notice=false}){
 const previous=document.activeElement,parent=host?.closest('dialog')||null;
 const eligible=()=>{try{return !signal?.aborted&&(!host||host.isConnected)&&(!parent||parent.open)&&valid()}catch{return false}};
 if(pendingConfirmation||!eligible()||document.querySelector('dialog.ws-confirm[open]'))return Promise.resolve(false);
 return new Promise(resolve=>{
  const make=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
  const modal=make('dialog',null,'ws-dialog ws-confirm'),symbol=make('div',null,'ws-confirm-symbol'+(danger?' danger':'')),h=make('h2',title),p=make('p',message),actions=make('div',null,'ws-actions'),id=++confirmSerial;
  symbol.setAttribute('aria-hidden','true');symbol.innerHTML=danger?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v6m4-6v6"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M12 7v5m0 4h.01" stroke-linecap="round"/></svg>';
  h.id='ws-confirm-title-'+id;p.id='ws-confirm-description-'+id;modal.setAttribute('aria-labelledby',h.id);modal.setAttribute('aria-describedby',p.id);
  let settled=false,watch=null;
  const abort=()=>finish(false),languageChanged=()=>finish(false);
  function finish(ok){if(settled)return;settled=true;const accepted=!!ok&&eligible();watch?.disconnect();signal?.removeEventListener('abort',abort);parent?.removeEventListener('close',abort);window.removeEventListener('pagehide',abort);document.removeEventListener('ws-language-changed',languageChanged);if(pendingConfirmation===abort)pendingConfirmation=null;if(modal.open)modal.close();modal.remove();if(eligible()&&previous?.isConnected)previous.focus({preventScroll:true});resolve(accepted)}
  const button=(label,fn,cls='ws-btn')=>{const b=make('button',label,cls);b.type='button';b.addEventListener('click',fn);return b};
  const cancel=button(tr('取消','Cancel'),abort),yes=button(action,()=>finish(true),'ws-btn '+(danger?'ws-danger':'ws-primary'));
  const focus=notice?yes:cancel;focus.autofocus=true;actions.append(...(notice?[yes]:[cancel,yes]));modal.append(symbol,h,p,actions);pendingConfirmation=abort;
  modal.addEventListener('cancel',e=>{e.preventDefault();abort()});modal.addEventListener('close',abort);
  signal?.addEventListener('abort',abort,{once:true});parent?.addEventListener('close',abort,{once:true});window.addEventListener('pagehide',abort,{once:true});document.addEventListener('ws-language-changed',languageChanged,{once:true});
  document.body.append(modal);
  try{modal.showModal();focus.focus();watch=new MutationObserver(()=>{if(!eligible())abort()});watch.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open','hidden','inert']});if(!eligible())abort()}catch{abort()}
 });
};

window.WhistlingSnowModules.ui=function(ctx){
function btn(text,fn,primary=false){const b=ctx.el('button',text,'ws-btn'+(primary?' ws-primary':''));b.type='button';b.addEventListener('click',fn);return b}

function status(text,kind=''){const x=ctx.dialog.querySelector('.ws-status');if(x)x.textContent=text;if(kind&&ctx.dialog.open)toast(text,kind,ctx.dialog)}

function askConfirm(title,message,action,danger=true){
 if(ctx.cancelConfirmation||!ctx.owner||!ctx.dialog.open)return Promise.resolve(false);
 const token=ctx.studioRun,controller=new AbortController(),cancel=()=>controller.abort();
 ctx.cancelConfirmation=cancel;
 return window.WhistlingSnowModules.confirmDialog({title,message,action,danger,tr:ctx.tr,host:ctx.dialog,signal:controller.signal,valid:()=>ctx.owner&&ctx.dialog.open&&token===ctx.studioRun}).finally(()=>{if(ctx.cancelConfirmation===cancel)ctx.cancelConfirmation=null});
}

function header(title){ctx.dialog.className='ws-dialog ws-login';ctx.dialog.replaceChildren();const h=ctx.el('div',null,'ws-head');h.append(ctx.el('h2',title),btn('×',()=>ctx.dialog.close()));ctx.dialog.append(h);}

function addStatus(){const x=ctx.el('div','','ws-status');x.setAttribute('role','status');ctx.dialog.append(x);}

function show(){if(!ctx.dialog.open)ctx.dialog.showModal()}

function field(form,label,tag,attrs){const l=ctx.el('label',label),x=ctx.el(tag);Object.entries(attrs||{}).forEach(([k,v])=>{if(k==='required')x.required=v;else x.setAttribute(k,v)});l.append(x);form.append(l);return x}

function option(select,value,label){const o=ctx.el('option',label);o.value=value;select.append(o)}

function toast(t,kind='success',host=document.body){host.querySelector('.ws-toast')?.remove();const n=ctx.el('div',t,'ws-toast');n.dataset.kind=kind;n.setAttribute('role',kind==='error'?'alert':'status');host.append(n);setTimeout(()=>n.remove(),3600)}
return Object.freeze({btn,status,askConfirm,header,addStatus,show,field,option,toast});
};
})();
