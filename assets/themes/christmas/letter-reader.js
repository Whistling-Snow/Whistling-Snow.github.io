(()=>{'use strict';
  const root=document.documentElement;
  let dialog, opener, eligible=false;
  const zh=()=>root.lang!=='en';
  const t=(a,b)=>zh()?a:b;
  const body=()=>{const c=window.WSDecemberLetter;return c?.year===2026&&c.published===true&&typeof c.body==='string'&&c.body.trim()?c.body:null};
  function refresh(owned,date){
    eligible=owned===true&&date>='2026-12-25'&&body()!==null;
    const panel=document.querySelector('.dec-panel');
    if(!panel)return;
    let button=panel.querySelector('.dec-letter-entry');
    if(!eligible){button?.remove();if(dialog?.open)dialog.close();return}
    if(!button){button=document.createElement('button');button.type='button';button.className='dec-letter-entry';button.addEventListener('click',()=>open(button));panel.querySelector('.dec-inventory').after(button)}
    button.textContent=t('拆阅十二月的信','Open the December letter');
    if(dialog?.open)fill();
  }
  function fill(){dialog.querySelector('h2').textContent=t('一封来自十二月的信','A letter from December');dialog.querySelector('.dec-letter-body').textContent=body()||'';dialog.querySelector('button').textContent=t('合上信纸','Close the letter')}
  function open(button){
    if(!eligible||!body())return;
    if(!dialog){
      dialog=document.createElement('dialog');dialog.className='dec-letter-dialog';dialog.setAttribute('aria-labelledby','dec-letter-title');
      dialog.innerHTML='<article class="dec-letter-paper"><p class="dec-letter-date">DECEMBER / 2026</p><h2 id="dec-letter-title"></h2><div class="dec-letter-body" tabindex="0"></div><button type="button" autofocus></button></article>';
      dialog.querySelector('button').addEventListener('click',()=>dialog.close());
      dialog.addEventListener('close',()=>{document.documentElement.classList.remove('dec-letter-open');if(opener?.isConnected)opener.focus({preventScroll:true});else document.querySelector('.dec-letter-entry,[data-action=collection]')?.focus({preventScroll:true})});
      document.body.append(dialog);
    }
    if(dialog.open)return;opener=button;fill();dialog.showModal();root.classList.add('dec-letter-open');
  }
  window.WSDecemberLetterReader=Object.freeze({refresh});
})();
