/* Snow Foundation / Install 01 — dependency-free, product-configured. */
(function(global){
  'use strict';
  function platform(nav){
    const ua=nav.userAgent||'', ios=/iPhone|iPad|iPod/i.test(ua)||(/Mac/i.test(nav.platform||'')&&nav.maxTouchPoints>1), embedded=/MicroMessenger|QQ\/|Weibo|FBAN|FBAV|Instagram|Line\//i.test(ua);
    return {ios,embedded,android:/Android/i.test(ua),mobile:ios||/Android|Mobile/i.test(ua),safari:ios&&/Safari/i.test(ua)&&!/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo|MicroMessenger|QQ\/|Weibo|FBAN|FBAV|Instagram|Line\//i.test(ua)};
  }
  function mount(config){
    const host=document.getElementById(config.bannerHost), entry=document.getElementById(config.menuEntry), footer=document.getElementById(config.footerEntry);
    if(!host||!entry||!footer)return;
    const env=platform(navigator), mq=matchMedia('(display-mode: standalone)'), full=matchMedia('(display-mode: fullscreen)'), key='snow-foundation:install:'+config.id+':dismissed:v1';
    let prompt=null,installed=false,dismissed=false;
    try{dismissed=localStorage.getItem(key)==='1';}catch(_){}
    function standalone(){return installed||navigator.standalone===true||mq.matches||full.matches;}
    function el(tag,cls,txt){const node=document.createElement(tag);if(cls)node.className=cls;if(txt!==undefined)node.textContent=txt;return node;}
    function button(cls,txt,handler){const b=el('button',cls,txt);b.type='button';b.addEventListener('click',handler);return b;}
    const banner=el('section','sf-install-banner');banner.setAttribute('aria-label',config.name+' 安装提示');banner.hidden=true;
    const img=el('img','sf-install-icon');img.src=config.icon;img.alt='';img.width=42;img.height=42;
    const copy=el('div','sf-install-copy');copy.append(el('strong','','将'+config.name+'带到主屏幕'),el('span','',config.tagline));
    const open=button('sf-install-primary','安装',()=>show(open));
    const dismiss=button('sf-install-dismiss','×',()=>{dismissed=true;try{localStorage.setItem(key,'1');}catch(_){}render();});dismiss.setAttribute('aria-label','关闭安装提示');
    banner.append(img,copy,open,dismiss);host.append(banner);
    const dialog=el('dialog','sf-install-dialog');dialog.setAttribute('aria-label','安装'+config.name);
    const head=el('div','sf-install-head');const title=el('h2','','安装'+config.name);const close=button('sf-install-dismiss','×',()=>dialog.close());close.setAttribute('aria-label','关闭安装指南');head.append(title,close);
    const body=el('div','sf-install-body'), text=el('p'), backup=el('p','sf-install-note',config.backup), native=button('sf-install-primary','安装'+config.name,async()=>{const p=prompt;if(!p)return;prompt=null;render();try{await p.prompt();const result=await p.userChoice;if(result&&result.outcome==='accepted'){feedback.textContent='已请求安装，请按系统提示完成。';}else{feedback.textContent='已取消；仍可通过浏览器菜单安装。';}}catch(_){feedback.textContent='系统安装暂不可用，请使用下方浏览器指引。';}}), fallback=el('p'), link=el('input','sf-install-url');link.type='url';link.value=config.url;link.readOnly=true;link.setAttribute('aria-label','产品网址');
    const feedback=el('p','sf-install-feedback');feedback.setAttribute('role','status');
    const copyButton=button('sf-install-secondary','复制网址',async()=>{try{if(!navigator.clipboard?.writeText)throw Error('clipboard');await navigator.clipboard.writeText(config.url);feedback.textContent='网址已复制。';}catch(_){link.focus();link.select();feedback.textContent='请长按或使用复制快捷键复制已选中的网址。';}});
    body.append(text,backup,native,fallback,link,copyButton,feedback);dialog.append(head,body);document.body.append(dialog);
    let opener=null;
    dialog.addEventListener('close',()=>{if(opener?.isConnected&&!opener.hidden)opener.focus({preventScroll:true});opener=null;});
    function guide(){
      if(env.embedded)return ['当前可能是应用内置浏览器。请使用右上角菜单在外部浏览器打开，再尝试添加到主屏幕。','如果无法打开外部浏览器，复制网址并在 Safari（iPhone/iPad）或系统浏览器中粘贴。'];
      if(env.ios)return [env.safari?'点击 Safari 的分享按钮 → 添加到主屏幕；若有“作为网页 App 打开”，请开启。':'在当前浏览器的分享菜单查找“添加到主屏幕”；如果支持，无需更换默认浏览器。','找不到该选项时，复制网址，在 Safari 中粘贴，再通过分享菜单添加到主屏幕。'];
      if(env.android)return ['通过浏览器菜单选择“安装应用”或“添加到主屏幕”。','如果当前浏览器没有安装选项，请复制网址，在支持网页应用的浏览器中打开。'];
      return ['在支持网页应用的桌面浏览器中，查找地址栏的安装图标或浏览器菜单中的安装选项。','若当前浏览器不支持，可以继续直接使用网页。'];
    }
    function render(){
      const active=standalone();banner.hidden=active||dismissed||(!env.mobile&&!prompt);entry.hidden=active;footer.hidden=active;
      native.hidden=active||!prompt;
      const [a,b]=guide();text.textContent=prompt?'当前浏览器支持系统安装，可直接安装。':a;fallback.textContent=prompt?a+' '+b:b;
      if(active&&dialog.open)dialog.close();
    }
    function show(from){if(standalone())return;opener=from;feedback.textContent='';render();if(typeof dialog.showModal==='function'){if(!dialog.open)dialog.showModal();}else{dialog.setAttribute('open','');}}
    for(const b of [entry,footer])b.addEventListener('click',()=>show(b));
    global.addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;render();});
    global.addEventListener('appinstalled',()=>{installed=true;prompt=null;render();});
    for(const q of [mq,full]){if(q.addEventListener)q.addEventListener('change',render);else if(q.addListener)q.addListener(render);}
    render();
  }
  global.SnowInstall=Object.freeze({mount,platform});
})(window);
