/* V0.8.0: contained image viewer, two-image swipe, zoom and bounded pan. */
(()=>{'use strict';
window.WhistlingSnowModules.gallery=({el,btn,tr,publicPreview})=>{
 function openGallery(urls,index,valid){
  publicPreview.replaceChildren();
  const head=el('div',null,'ws-head'),counter=el('span'),stage=el('div',null,'ws-gallery-stage'),nav=el('div',null,'ws-gallery-nav');
  const img=el('img'),peer=el('img'),backdrop=el('div',null,'ws-gallery-ambient');backdrop.setAttribute('aria-hidden','true');
  let i=index,scale=1,dx=0,dy=0,drag=0,neighbor=-1,direction=0,start=null,pinch=null,settling=false,serial=0,lastTap=null;
  const points=new Map(),animations=[];
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  for(const node of [img,peer]){node.draggable=false;node.alt=tr('记录配图','Entry image');}
  peer.alt='';peer.setAttribute('aria-hidden','true');peer.className='ws-gallery-peer';
  const previous=btn('‹',()=>step(-1)),next=btn('›',()=>step(1));previous.setAttribute('aria-label',tr('上一张','Previous image'));next.setAttribute('aria-label',tr('下一张','Next image'));
  head.append(counter,btn(tr('关闭','Close'),()=>publicPreview.close()));nav.append(previous,next);stage.append(backdrop,img,nav);publicPreview.classList.add('ws-gallery-modal');publicPreview.append(head,stage);
  const live=()=>stage.isConnected&&valid();
  function find(d){for(let j=i+d;j>=0&&j<urls.length;j+=d)if(urls[j])return j;return -1;}
  function updateNav(){previous.disabled=find(-1)<0;next.disabled=find(1)<0;nav.hidden=urls.length<2;}
  function transform(){const w=stage.clientWidth,h=stage.clientHeight,nw=img.naturalWidth||w,nh=img.naturalHeight||h;const ratio=Math.min(w/nw,h/nh);const bx=Math.max(0,(nw*ratio*scale-w)/2),by=Math.max(0,(nh*ratio*scale-h)/2);dx=Math.max(-bx,Math.min(bx,dx));dy=Math.max(-by,Math.min(by,dy));img.style.transform=`translate(${dx}px,${dy}px) scale(${scale})`;}
  function removePeer(){peer.remove();peer.removeAttribute('src');neighbor=-1;direction=0;drag=0;}
  function paint(){if(!live()){publicPreview.close();return;}img.src=urls[i];backdrop.style.backgroundImage=`url(${JSON.stringify(urls[i])})`;counter.textContent=`${i+1} / ${urls.length}`;scale=1;dx=dy=0;removePeer();transform();updateNav();}
  function cancelAnimations(){++serial;for(const a of animations.splice(0))a.cancel();settling=false;}
  function showDrag(value){const d=value<0?1:-1,j=find(d);const w=Math.max(1,stage.clientWidth);drag=Math.max(-w,Math.min(w,j<0?value*.22:value));img.style.transform=`translateX(${drag}px)`;if(j<0||value===0){peer.remove();neighbor=-1;direction=0;return;}if(neighbor!==j){peer.src=urls[j];stage.insertBefore(peer,nav);neighbor=j;direction=d;}peer.style.transform=`translateX(${drag+d*w}px)`;}
  function settle(commit){if(!live()){publicPreview.close();return false;}if(settling)return false;const j=neighbor,d=direction,from=drag,w=Math.max(1,stage.clientWidth);if(commit&&j<0)commit=false;if(reduced()){if(commit)i=j;paint();return commit;}
   settling=true;const seq=++serial;const target=commit?-d*w:0;
   if(commit){counter.textContent=`${j+1} / ${urls.length}`;}
   const options={duration:commit?230:180,easing:'cubic-bezier(.22,.72,.25,1)',fill:'forwards'};
   const a=img.animate([{transform:`translateX(${from}px)`},{transform:`translateX(${target}px)`}],options);animations.push(a);
   if(neighbor>=0)animations.push(peer.animate([{transform:`translateX(${from+d*w}px)`},{transform:`translateX(${target+d*w}px)`}],options));
   a.finished.then(()=>{if(seq!==serial)return;if(commit)i=j;cancelAnimations();if(live())paint();else if(stage.isConnected)publicPreview.close();},()=>{});return commit;
  }
  function step(d){if(!live()){publicPreview.close();return false;}if(settling)return false;const j=find(d);if(j<0)return false;points.clear();start=pinch=null;scale=1;dx=dy=0;transform();neighbor=j;direction=d;drag=0;peer.src=urls[j];stage.insertBefore(peer,nav);peer.style.transform=`translateX(${d*stage.clientWidth}px)`;return settle(true);}
  if(publicPreview.wsNavUpdate)publicPreview.removeEventListener('ws-photo-loaded',publicPreview.wsNavUpdate);publicPreview.wsNavUpdate=updateNav;publicPreview.addEventListener('ws-photo-loaded',updateNav);publicPreview.wsStep=step;publicPreview.onclick=e=>{if(e.target===publicPreview)publicPreview.close()};
  publicPreview.addEventListener('close',()=>{cancelAnimations();points.clear();removePeer();img.removeAttribute('src');backdrop.style.removeProperty('background-image');},{once:true});
  stage.style.touchAction='none';
  stage.onpointerdown=e=>{if(e.target.closest('button')||settling||e.button!==0)return;try{stage.setPointerCapture(e.pointerId)}catch{}points.set(e.pointerId,{x:e.clientX,y:e.clientY});if(points.size===1)start={x:e.clientX,y:e.clientY,dx,dy,t:performance.now(),type:e.pointerType};if(points.size===2){removePeer();transform();const [a,b]=points.values();pinch={dist:Math.hypot(a.x-b.x,a.y-b.y),scale};start=null;}};
  stage.onpointermove=e=>{if(!points.has(e.pointerId)||settling)return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});if(points.size===2&&pinch){const [a,b]=points.values();scale=Math.max(1,Math.min(4,pinch.scale*Math.hypot(a.x-b.x,a.y-b.y)/Math.max(1,pinch.dist)));if(scale===1)dx=dy=0;transform();}else if(start){const x=e.clientX-start.x,y=e.clientY-start.y;if(scale>1){dx=start.dx+x;dy=start.dy+y;transform();}else if(Math.abs(x)>Math.abs(y)*.8)showDrag(x);}};
  function end(e,cancel=false){if(!points.has(e.pointerId))return;points.delete(e.pointerId);if(points.size){start=null;pinch=null;return;}if(start&&!settling){const x=e.clientX-start.x,y=e.clientY-start.y,elapsed=performance.now()-start.t;if(scale===1&&Math.abs(drag)>0){const threshold=Math.min(110,stage.clientWidth*.22);settle(!cancel&&Math.abs(x)>Math.abs(y)&&neighbor>=0&&(Math.abs(x)>=threshold||(Math.abs(x)>35&&Math.abs(x)/Math.max(1,elapsed)>.5)));}else if(!cancel&&start.type==='touch'&&Math.hypot(x,y)<12&&elapsed<300){const now=performance.now();if(lastTap&&now-lastTap.t<320&&Math.hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)<36){lastTap=null;toggleZoom();}else lastTap={t:now,x:e.clientX,y:e.clientY};}}start=pinch=null;}
  stage.onpointerup=e=>end(e);stage.onpointercancel=e=>end(e,true);stage.onlostpointercapture=e=>{if(points.has(e.pointerId))end(e,true)};
  function toggleZoom(){if(settling)return;scale=scale===1?2:1;dx=dy=0;transform();}
  stage.onwheel=e=>{e.preventDefault();if(settling||points.size)return;scale=Math.max(1,Math.min(4,scale*Math.exp(-e.deltaY*.002)));if(scale===1)dx=dy=0;transform();};
  stage.ondblclick=e=>{if(e.sourceCapabilities?.firesTouchEvents)return;toggleZoom()};img.onload=()=>{if(!settling&&!drag)transform()};
  paint();if(!publicPreview.open)publicPreview.showModal();
 }
 return {openGallery};
};})();
