/* Snow Foundation / Dialog 03 — structure only; product owns lifecycle and data. */
(function(global){
  'use strict';
  let sequence=0;
  function create(options={}){
    const classes={overlay:'sf-dialog-overlay',panel:'sf-dialog-panel',head:'sf-dialog-head',kicker:'sf-dialog-kicker',close:'sf-dialog-close',body:'sf-dialog-body',footer:'sf-dialog-footer',error:'sf-dialog-error',...(options.classes||{})};
    const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
    const overlay=el('div',classes.overlay),panel=el('section',classes.panel);
    overlay.classList.add('sf-dialog-overlay');panel.classList.add('sf-dialog-panel');
    overlay.dataset.presentation=options.presentation==='sheet'?'sheet':options.presentation==='auto'?'auto':'center';
    const head=el('div',classes.head),heading=el('div'),title=el('h2','',options.title||''),close=el('button',classes.close,options.closeLabel||'关闭');
    title.id=options.titleId||'sf-dialog-title-'+(++sequence);panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby',title.id);
    if(options.kicker)heading.append(el('div',classes.kicker,options.kicker));heading.append(title);
    close.type='button';close.addEventListener('click',()=>{if(typeof options.onClose==='function')options.onClose();});head.append(heading,close);
    const body=el('div',classes.body),footer=el('div',classes.footer),error=el('p',classes.error,'');error.setAttribute('role','alert');footer.append(error);panel.append(head,body,footer);overlay.append(panel);
    return {overlay,panel,body,footer,error,close};
  }
  function handleKeys(event,panel,onClose){
    if(!panel||event.defaultPrevented||event.isComposing)return;
    // Native top-layer dialogs own their own keyboard lifecycle.
    if(document.querySelector('dialog[open]'))return;
    if(event.key==='Escape'){event.preventDefault();onClose();return;}
    if(event.key!=='Tab')return;
    const items=Array.from(panel.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),summary,a[href],[tabindex]')).filter(n=>n.tabIndex>=0&&n.getClientRects().length&&!n.closest('[hidden],[inert]')&&getComputedStyle(n).visibility!=='hidden');
    if(!items.length)return;
    const active=document.activeElement,first=items[0],last=items[items.length-1];
    if(!panel.contains(active)||(event.shiftKey&&active===first)||(!event.shiftKey&&active===last)){event.preventDefault();(event.shiftKey?last:first).focus({preventScroll:true});}
  }
  global.SnowDialog=Object.freeze({create,handleKeys});
})(window);
