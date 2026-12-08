/* Stage 2: ui. Explicit dependency accessors keep runtime state private. */
(()=>{'use strict';
window.WhistlingSnowModules.ui=function(ctx){
function btn(text,fn,primary=false){const b=ctx.el('button',text,'ws-btn'+(primary?' ws-primary':''));b.type='button';b.addEventListener('click',fn);return b}

function status(text,kind=''){const x=ctx.dialog.querySelector('.ws-status');if(x)x.textContent=text;if(kind&&ctx.dialog.open)toast(text,kind,ctx.dialog)}

function askConfirm(title,message,action,danger=true){
 if(ctx.cancelConfirmation||!ctx.owner||!ctx.dialog.open)return Promise.resolve(false);
 const token=ctx.studioRun,previous=document.activeElement;
 return new Promise(resolve=>{
  const modal=ctx.el('dialog',null,'ws-dialog ws-confirm'),symbol=ctx.el('div',null,'ws-confirm-symbol'+(danger?' danger':'')),h=ctx.el('h2',title),p=ctx.el('p',message),actions=ctx.el('div',null,'ws-actions');
  symbol.setAttribute('aria-hidden','true');symbol.innerHTML=danger?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v6m4-6v6"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c4 5 4 13 0 18-4-5-4-13 0-18Z"/></svg>';
  h.id='ws-confirm-title';p.id='ws-confirm-description';modal.setAttribute('aria-labelledby',h.id);modal.setAttribute('aria-describedby',p.id);
  let settled=false;
  function finish(ok){if(settled)return;settled=true;ctx.cancelConfirmation=null;if(modal.open)modal.close();modal.remove();if(previous?.isConnected&&ctx.dialog.open)previous.focus({preventScroll:true});resolve(ok&&ctx.owner&&ctx.dialog.open&&token===ctx.studioRun)}
  ctx.cancelConfirmation=()=>finish(false);
  const cancel=btn(ctx.tr('取消','Cancel'),()=>finish(false)),yes=btn(action,()=>finish(true),!danger);if(danger)yes.classList.add('ws-danger');cancel.autofocus=true;actions.append(cancel,yes);modal.append(symbol,h,p,actions);document.body.append(modal);
  modal.addEventListener('cancel',e=>{e.preventDefault();finish(false)});modal.addEventListener('close',()=>finish(false));
  try{modal.showModal();cancel.focus()}catch{finish(false)}
 });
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
