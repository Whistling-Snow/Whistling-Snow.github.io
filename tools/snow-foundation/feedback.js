/* Snow Foundation / Feedback 02 — local UI feedback, no network or telemetry. */
(function(global){
  'use strict';
  function create(config={}){
    const duration=Number.isFinite(config.duration)?Math.max(1000,config.duration):4500;
    let current=null,timer=null;
    function close(){clearTimeout(timer);timer=null;if(current){current.remove();current=null;}}
    function show(message,options={}){
      const text=String(message??'').trim();if(!text)return;
      const type=['success','info','warning','error'].includes(options.type)?options.type:'info';
      const persistent=options.persistent===true||type==='warning'||type==='error';
      if(current?.dataset.message===text&&current.dataset.kind===type){return;}
      close();
      const wrap=document.createElement('div');wrap.className='sf-feedback'+(config.className?' '+config.className:'');wrap.dataset.kind=type;wrap.dataset.message=text;
      const live=document.createElement('span');live.className='sf-feedback-message';live.setAttribute('role',type==='error'?'alert':'status');live.setAttribute('aria-atomic','true');
      const mark=document.createElement('span');mark.className='sf-feedback-mark';mark.setAttribute('aria-hidden','true');mark.textContent=({success:'✓',info:'i',warning:'!',error:'!'})[type];
      const label=document.createElement('span');label.textContent=text;live.append(mark,label);
      const button=document.createElement('button');button.type='button';button.className='sf-feedback-close';button.setAttribute('aria-label',config.closeLabel||'关闭提示');button.textContent='×';button.addEventListener('click',()=>{if(current===wrap)close();});
      wrap.append(live,button);document.body.append(wrap);current=wrap;
      let remaining=duration,started=0,hover=false,focused=false;
      function pause(){if(timer!==null){clearTimeout(timer);timer=null;remaining=Math.max(0,remaining-(Date.now()-started));}}
      function resume(){if(persistent||current!==wrap||hover||focused||timer!==null)return;started=Date.now();timer=setTimeout(()=>{if(current===wrap)close();},remaining);}
      wrap.addEventListener('mouseenter',()=>{hover=true;pause();});wrap.addEventListener('mouseleave',()=>{hover=false;resume();});
      wrap.addEventListener('focusin',()=>{focused=true;pause();});wrap.addEventListener('focusout',e=>{if(!wrap.contains(e.relatedTarget)){focused=false;resume();}});
      resume();
    }
    return Object.freeze({show,close});
  }
  global.SnowFeedback=Object.freeze({create});
})(window);
