/* Music Hall public module: Prototype 03 upright spine shelf + 3D back-cover flip + NetEase Cloud Music default link. */
(()=>{'use strict';
const m=window.WhistlingSnowModules;
const el=(tag,cls='',text='')=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined&&text!==null&&text!=='')n.textContent=text;return n};
const link=(label,href,cls='')=>{const a=el('a',cls,label);a.href=href;return a};
const btn=(label,fn,cls='')=>{const b=el('button',cls,label);b.type='button';if(typeof fn==='function')b.addEventListener('click',fn);return b};
const safeHttps=u=>{try{const p=new URL(String(u||''));return p.protocol==='https:'?p.href:null}catch{return null}};
const neteaseSearchUrl=a=>'https://music.163.com/#/search/m/?s='+encodeURIComponent([a.title,a.artist].filter(Boolean).join(' '))+'&type=10';
const listenInfo=(a,tr)=>{const custom=safeHttps(a.listen_url);if(custom){const label=/163\.com/.test(custom)?tr('在网易云音乐听','Listen on NetEase'):/apple\.com/.test(custom)?tr('在 Apple Music 听','Listen on Apple Music'):/spotify\.com/.test(custom)?tr('在 Spotify 听','Listen on Spotify'):tr('去外部平台收听','Listen externally');return {url:custom,label}}return {url:neteaseSearchUrl(a),label:tr('在网易云音乐搜索','Search on NetEase')}};
const visText=(v,tr)=>v==='friends'?tr('仅好友可见','Friends only'):v==='private'?tr('仅自己可见','Private'):tr('公开收藏','Public');
const formatDetails=(a,tr)=>{const parts=[a.artist];if(a.release_year)parts.push(tr(a.release_year+' 年',String(a.release_year)));if(a.runtime_minutes)parts.push(tr(a.runtime_minutes+' 分钟',a.runtime_minutes+' min'));if(a.visibility&&a.visibility!=='public')parts.push(visText(a.visibility,tr));return parts.filter(Boolean).join(tr(' · ',' · '))};
const renderStars=(val)=>{const wrap=el('span','ms-rating');if(val==null){wrap.hidden=true;return wrap}const v=Number(val),stars=el('span','ms-rating-stars');stars.setAttribute('aria-hidden','true');for(let i=1;i<=5;i++){const s=el('span','ms-rating-star','★');s.style.setProperty('--fill',Math.max(0,Math.min(100,(v/2-i+1)*100))+'%');stars.append(s)}wrap.append(stars,el('span','ms-rating-val',(v/2).toFixed(1)));wrap.setAttribute('aria-label',(v/2).toFixed(1)+' / 5');return wrap};
const formatSpineInk=hex=>{const s=String(hex||'').replace('#','');if(!/^[0-9a-f]{6}$/i.test(s))return '#f0ebe2';const r=parseInt(s.slice(0,2),16),g=parseInt(s.slice(2,4),16),b=parseInt(s.slice(4,6),16);return (0.299*r+0.587*g+0.114*b)>165?'#211c15':'#f2ece2'};
const hexToTint=hex=>{const s=String(hex||'').replace('#','');if(!/^[0-9a-f]{6}$/i.test(s))return 'rgba(66,98,122,.42)';const r=parseInt(s.slice(0,2),16),g=parseInt(s.slice(2,4),16),b=parseInt(s.slice(4,6),16);return `rgba(${r},${g},${b},.42)`};
const albumRpm=a=>{const tracks=Array.isArray(a.tracks)?a.tracks.length:0,mins=Number(a.runtime_minutes||0);const isShort=(tracks>0&&tracks<=5)||(mins>0&&mins<=20);return isShort?'45 RPM':'33⅓ RPM'};
const labelSubText=a=>[a.release_year?String(a.release_year):'',albumRpm(a)].filter(Boolean).join(' · ');
const colorCache=new Map();
function extractDominantColor(url,fallback){
  return new Promise(resolve=>{
    if(!url){resolve(fallback);return}
    if(colorCache.has(url)){resolve(colorCache.get(url));return}
    try{
      const img=new Image();img.crossOrigin='anonymous';img.referrerPolicy='no-referrer';
      img.onload=()=>{
        try{
          const cv=document.createElement('canvas');cv.width=24;cv.height=24;
          const cx=cv.getContext('2d');if(!cx){resolve(fallback);return}
          cx.drawImage(img,0,0,24,24);
          const data=cx.getImageData(0,0,24,24).data;
          // Hue-bucket voting avoids averaging opposite colors into muddy grey.
          const bins=Array.from({length:12},()=>({w:0,r:0,g:0,b:0}));
          let mR=0,mG=0,mB=0,mN=0;
          for(let i=0;i<data.length;i+=4){
            const r=data[i],g=data[i+1],b=data[i+2],a=data[i+3];
            if(a<180)continue;
            const rn=r/255,gn=g/255,bn=b/255;
            const max=Math.max(rn,gn,bn),min=Math.min(rn,gn,bn),d=max-min;
            const l=(max+min)/2;
            const s=d===0?0:d/(1-Math.abs(2*l-1));
            if(l>0.92||l<0.07)continue;
            mR+=r;mG+=g;mB+=b;mN++;
            if(s<0.18)continue;
            let h=0;
            if(max===rn)h=((gn-bn)/d+(gn<bn?6:0));
            else if(max===gn)h=(bn-rn)/d+2;
            else h=(rn-gn)/d+4;
            const idx=Math.floor((h/6)*12)%12;
            const weight=(s*s)*(1-Math.abs(l-0.5)*1.25);
            bins[idx].w+=weight;bins[idx].r+=r*weight;bins[idx].g+=g*weight;bins[idx].b+=b*weight;
          }
          bins.sort((a,b)=>b.w-a.w);
          let rr,gg,bb;
          if(bins[0].w>0.15){
            rr=bins[0].r/bins[0].w;gg=bins[0].g/bins[0].w;bb=bins[0].b/bins[0].w;
            // Convert to HSL and clamp lightness/saturation so the vinyl label reads rich & crisp
            const rn=rr/255,gn=gg/255,bn=bb/255,max=Math.max(rn,gn,bn),min=Math.min(rn,gn,bn),d=max-min;
            let h=0,s=0,l=(max+min)/2;
            if(d>0){s=d/(1-Math.abs(2*l-1));if(max===rn)h=((gn-bn)/d+(gn<bn?6:0))/6;else if(max===gn)h=((bn-rn)/d+2)/6;else h=((rn-gn)/d+4)/6;}
            s=Math.max(0.38,Math.min(0.76,s*1.08));
            l=Math.max(0.32,Math.min(0.54,l));
            const q=l<0.5?l*(1+s):l+s-l*s,p=2*l-q;
            const hue=(t)=>{if(t<0)t+=1;if(t>1)t-=1;if(t<1/6)return p+(q-p)*6*t;if(t<1/2)return q;if(t<2/3)return p+(q-p)*(2/3-t)*6;return p};
            rr=Math.round(hue(h+1/3)*255);gg=Math.round(hue(h)*255);bb=Math.round(hue(h-1/3)*255);
          }else if(mN>0){
            rr=Math.round(mR/mN);gg=Math.round(mG/mN);bb=Math.round(mB/mN);
          }else{resolve(fallback);return}
          const hex='#'+[rr,gg,bb].map(v=>Math.max(0,Math.min(255,v)).toString(16).padStart(2,'0')).join('');
          colorCache.set(url,hex);resolve(hex);
        }catch{resolve(fallback)}
      };
      img.onerror=()=>resolve(fallback);
      img.src=url;
    }catch{resolve(fallback)}
  });
}
function coverImg(url,alt){const safe=safeHttps(url);if(!safe)return null;const im=el('img');im.src=safe;im.alt=alt;im.loading='lazy';im.decoding='async';im.referrerPolicy='no-referrer';im.onerror=()=>im.remove();return im}
const normalizeTracks=raw=>{if(!Array.isArray(raw))return [];return raw.map((t,i)=>({title:String(t?.title||'').trim(),duration:String(t?.duration||'').trim(),no:String(t?.no||String(i+1).padStart(2,'0'))})).filter(t=>t.title).slice(0,40)};

function connect({db,main,tr,canEdit=()=>false,guest=()=>null,friendPreview=()=>false}){
  let mounted=null,cleanup=null,suspended=false,ownerScope=!!canEdit(),guestScope=guest(),previewScope=!!friendPreview(),preferredId=null;
  function syncScope(){
    const now=!!canEdit(),tok=guest(),prev=!!friendPreview();
    if(now!==ownerScope||tok!==guestScope||prev!==previewScope){ownerScope=now;guestScope=tok;previewScope=prev;preferredId=null;if(mounted){cleanup?.();cleanup=mount(mounted)}}
    if(mounted)for(const n of mounted.querySelectorAll('[data-ms-owner]'))n.hidden=!now;
  }
  function refresh(){if(suspended)return;const host=main.querySelector('[data-ws-music]');if(host!==mounted){cleanup?.();mounted=host;cleanup=host?mount(host):null}syncScope()}
  const obs=new MutationObserver(refresh);obs.observe(main,{childList:true,subtree:true});
  document.addEventListener('ws-collection-identity',syncScope);
  document.addEventListener('ws-music-saved',e=>{if(e?.detail?.id)preferredId=e.detail.id;if(mounted&&!suspended){cleanup?.();cleanup=mount(mounted)}});
  window.addEventListener('pagehide',()=>{suspended=true;cleanup?.();cleanup=null;mounted=null});
  window.addEventListener('pageshow',()=>{suspended=false;refresh()});
  refresh();

  function openStudio(mode,albumId=null,opts={}){
    if(!canEdit())return;
    if(m.musicStudio?.open)m.musicStudio.open({db,tr,canEdit,mode,albumId,opts});
  }

  function mount(host){
    const life=new AbortController(),signal=life.signal;
    const privateView=ownerScope,token=guestScope,friendView=previewScope;
    const scope={p_token:token,p_friend_preview:friendView};
    const variant=host.dataset.wsMusic||'room';
    const active=()=>!signal.aborted&&host.isConnected&&privateView===!!canEdit()&&token===guest()&&friendView===!!friendPreview();
    let rafId=0;
    const end=()=>{life.abort();if(rafId)cancelAnimationFrame(rafId);rafId=0;host.replaceChildren()};

    host.classList.add('ws-music');host.replaceChildren();

    const nav=el('header','ms-nav'),titleWrap=el('div','ms-title-wrap');
    titleWrap.append(link(tr('← 收藏','← Collection'),'#collection','ms-back'),el('h1','ms-heading',tr('音乐馆','Music Hall')));
    const navRight=el('div','ms-nav-right'),tabs=el('nav','ms-tabs');tabs.setAttribute('aria-label',tr('音乐馆视图','Music hall views'));
    for(const [v,lbl,href] of [['room',tr('唱片室','Room'),'#collection/music'],['archive',tr('全部唱片','Archive'),'#collection/music/archive'],['diary',tr('聆听手记','Diary'),'#collection/music/diary']]){
      const a=link(lbl,href);if(v===variant)a.setAttribute('aria-current','page');tabs.append(a);
    }
    const ownerBox=el('div','ms-owner-actions');ownerBox.dataset.msOwner='';ownerBox.hidden=!canEdit();
    ownerBox.append(btn(tr('＋ 添加唱片','＋ Add album'),()=>openStudio('add'),'ms-owner-btn'));
    navRight.append(tabs,ownerBox);nav.append(titleWrap,navRight);host.append(nav);

    const status=el('p','ms-status');status.setAttribute('role','status');
    if(!db){status.textContent=tr('音乐馆服务暂未连接，请稍后重试。','Music service unavailable.');host.append(status);return end}

    const readCatalog=async(p={})=>{const {data,error}=await db.rpc('ws_music_catalog_v1',{p_query:p.query||'',p_offset:p.offset||0,p_limit:p.limit||48,p_owner_view:privateView,...scope}).abortSignal(signal);if(error)throw error;return Array.isArray(data)?data:[]};
    const readDiary=async(p={})=>{const {data,error}=await db.rpc('ws_music_diary_v1',{p_offset:p.offset||0,p_limit:p.limit||48,p_album_id:p.albumId||null,p_owner_view:privateView,...scope}).abortSignal(signal);if(error)throw error;return Array.isArray(data)?data:[]};

    if(variant==='archive'){
      const form=el('form','ms-search'),input=el('input');input.type='search';input.maxLength=120;input.placeholder=tr('搜索专辑名、歌手或年份','Search title, artist, or year');input.setAttribute('aria-label',input.placeholder);
      const grid=el('div','ms-grid');form.append(input);host.append(form,status,grid);
      let rev=0;
      const load=async(q='')=>{
        const t=++rev;status.textContent=tr('正在读取唱片…','Loading albums…');grid.replaceChildren();
        try{
          const rows=await readCatalog({query:q,limit:48});if(!active()||t!==rev)return;
          status.textContent=rows.length?tr('共 '+rows.length+' 张唱片',rows.length+' albums'):tr('还没有匹配的唱片。','No matching albums.');
          for(const a of rows){
            const card=btn('',()=>{preferredId=a.id;location.hash='#collection/music'},'ms-card');
            const cov=el('div','ms-card-cover');const im=coverImg(a.cover_url,a.title);cov.append(im||el('span','ms-cover-fallback',a.title));
            card.append(cov,el('h3','',a.title),el('p','',formatDetails(a,tr)));grid.append(card);
          }
        }catch{if(active()&&t===rev)status.textContent=tr('唱片读取失败，请重试。','Could not load albums.')}
      };
      form.onsubmit=e=>{e.preventDefault();void load(input.value.trim())};
      let timer=0;input.oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>void load(input.value.trim()),240)};
      signal.addEventListener('abort',()=>clearTimeout(timer),{once:true});
      void load();return end;
    }

    if(variant==='diary'){
      const list=el('div','ms-diary');host.append(status,list);
      (async()=>{
        status.textContent=tr('正在读取手记…','Loading listening diary…');
        try{
          const rows=await readDiary({limit:48});if(!active())return;
          status.textContent=rows.length?'':tr('还没有聆听手记。','No listening notes yet.');
          for(const x of rows){
            const row=el('article','ms-diary-row');
            const cov=btn('',()=>{preferredId=x.album_id;location.hash='#collection/music'},'ms-diary-cover');
            const im=coverImg(x.cover_url,x.album_title);cov.append(im||el('span','ms-cover-fallback',x.album_title));
            const copy=el('div');copy.append(el('h3','',x.album_title),el('div','ms-diary-meta',[x.listened_on||tr('未注明日期','Undated'),x.artist,x.personal_rating!=null?(Number(x.personal_rating)/2).toFixed(1)+' / 5':'',visText(x.effective_visibility||x.visibility,tr)].filter(Boolean).join(tr('，',', '))));
            if(x.note)copy.append(el('p','ms-diary-text',x.note));
            row.append(cov,copy);list.append(row);
          }
        }catch{if(active())status.textContent=tr('手记读取失败，请重试。','Could not load diary.')}
      })();
      return end;
    }

    // Room view (Prototype 03 adapted to seamless site paper + cover-derived label & glow + slide swap)
    const stage=el('section','ms-stage'),stageGlow=el('div','ms-stage-glow'),deck=el('div','ms-deck');
    stageGlow.setAttribute('aria-hidden','true');
    const platter=el('div','ms-platter');platter.title=tr('点击放下或抬起唱针','Click to drop or lift needle');
    const rim=el('div','ms-rim'),disc=el('div','ms-disc'),label=el('div','ms-label'),labelName=el('span','ms-label-name'),labelRpm=el('span','ms-label-rpm','33⅓ RPM'),hole=el('div','ms-hole');
    label.append(labelName,labelRpm);disc.append(label,hole);platter.append(rim,disc);
    const arm=el('div','ms-arm-pivot');arm.setAttribute('aria-hidden','true');arm.append(el('div','ms-arm-rod'));

    const sleeveWrap=el('div','ms-sleeve-wrap'),sleeve=el('div','ms-sleeve');sleeve.title=tr('点击翻看封底手记','Click to flip for liner notes');
    const front=el('div','ms-face ms-face-front'),back=el('div','ms-face ms-face-back');
    const backHead=el('div'),backTitle=el('h3','ms-back-title'),backSub=el('p','ms-back-sub');backHead.append(backTitle,backSub);
    const backTracks=el('ul','ms-tracklist'),backNote=el('p','ms-back-note'),backFoot=el('div','ms-back-actions');
    const backLink=link('','#');backLink.target='_blank';backLink.rel='noopener noreferrer';
    const backVis=el('span','ms-back-vis');backFoot.append(backLink,backVis);
    back.append(backHead,backTracks,backNote,backFoot);sleeve.append(front,back);sleeveWrap.append(sleeve);
    deck.append(platter,arm,sleeveWrap);

    const metaBlock=el('div','ms-meta-block'),metaText=el('div'),titleLine=el('div','ms-title-line'),albumTitle=el('h2','ms-album-title'),albumRatingHost=el('span'),albumDetails=el('p','ms-album-details');
    titleLine.append(albumTitle,albumRatingHost);metaText.append(titleLine,albumDetails);
    const controls=el('div','ms-controls');
    const playBtn=btn('',null,'ms-play'),led=el('span','ms-led'),playText=el('span','',tr('放下唱针','Play'));playBtn.append(led,playText);
    const flipBtn=btn(tr('翻看封底','Flip sleeve'),()=>toggleFlip(),'ms-quiet');
    const randBtn=btn(tr('随机抽一张','Surprise me'),()=>pickRandom(),'ms-quiet');
    const editBtn=btn(tr('编辑唱片','Edit'),()=>{if(activeAlbum)openStudio('edit',activeAlbum.id)},'ms-quiet');editBtn.dataset.msOwner='';editBtn.hidden=!canEdit();
    controls.append(playBtn,flipBtn,randBtn,editBtn);metaBlock.append(metaText,controls);
    stage.append(stageGlow,deck,metaBlock);

    const shelf=el('section','ms-shelf'),shelfHead=el('div','ms-shelf-head');
    shelfHead.append(el('h2','',tr('唱片架','Record shelf')),el('p','',tr('点任意一张放到唱盘上','Pick any sleeve to spin')));
    const board=el('div','ms-board'),legend=el('div','ms-shelf-legend'),legCur=el('span'),legCnt=el('span');legend.append(legCur,legCnt);
    shelf.append(shelfHead,board,legend);
    host.append(status,stage,shelf);stage.hidden=shelf.hidden=true;

    let rows=[],activeAlbum=null,spinning=false,flipped=false,angle=0,velocity=0,lastTs=0,swapTimer=0;
    const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
    signal.addEventListener('abort',()=>clearTimeout(swapTimer),{once:true});
    function tick(ts){
      if(signal.aborted)return;
      if(!lastTs)lastTs=ts;
      const dt=Math.min(.05,(ts-lastTs)/1000);lastTs=ts;
      const target=spinning&&!flipped?100:0;
      velocity+=(target-velocity)*Math.min(1,dt*(target>velocity?2.5:1.6));
      if(velocity>.15){angle=(angle+velocity*dt)%360;disc.style.transform=`rotate(${angle.toFixed(2)}deg)`}
      rafId=requestAnimationFrame(tick);
    }
    if(!reduced())rafId=requestAnimationFrame(tick);

    function sync(){
      const on=spinning&&!flipped;
      deck.classList.toggle('spinning',on);deck.classList.toggle('flipped',flipped);stage.classList.toggle('active',on);
      playText.textContent=on?tr('抬起唱针','Lift needle'):tr('放下唱针','Play');
      flipBtn.textContent=flipped?tr('翻回封面','Show cover'):tr('翻看封底','Flip sleeve');
    }
    function toggleSpin(){if(flipped)flipped=false;spinning=!spinning;sync()}
    function toggleFlip(){flipped=!flipped;sync()}
    function pickRandom(){if(rows.length<2)return;const pool=rows.filter(r=>r.id!==activeAlbum?.id);const pick=pool[Math.floor(Math.random()*pool.length)];spinning=true;select(pick)}

    let colorToken=0,currentLabelHex='#8a6f4e',ghostLayer=null;
    function paintLabelColor(hex){
      currentLabelHex=hex;
      label.style.setProperty('--ms-label-bg',hex);
      label.style.setProperty('--ms-label-ink',formatSpineInk(hex));
    }
    function applyAlbum(a){
      activeAlbum=a;flipped=false;
      const spineHex=/^#[0-9a-f]{6}$/i.test(a.spine_color||'')?a.spine_color:'#8a6f4e';
      const coverUrl=safeHttps(a.cover_url);
      paintLabelColor(spineHex);
      const tok=++colorToken;
      if(coverUrl){
        void extractDominantColor(coverUrl,spineHex).then(hex=>{
          if(!signal.aborted&&tok===colorToken)paintLabelColor(hex);
        });
      }
      stageGlow.replaceChildren();
      if(coverUrl){
        const gImg=el('img');gImg.src=coverUrl;gImg.alt='';gImg.referrerPolicy='no-referrer';gImg.onerror=()=>gImg.remove();
        stageGlow.append(gImg);
      }
      angle=0;velocity=0;disc.style.transform='rotate(0deg)';
      labelName.textContent=a.title;
      labelRpm.textContent=labelSubText(a);
      front.replaceChildren();const im=coverImg(a.cover_url,a.title);front.append(im||el('span','ms-cover-fallback',a.title));
      albumTitle.textContent=a.title;
      albumRatingHost.replaceChildren(renderStars(a.personal_rating));
      albumDetails.textContent=formatDetails(a,tr);
      backTitle.textContent=a.title;backSub.textContent=[a.artist,a.release_year||'',a.runtime_minutes?a.runtime_minutes+' min':''].filter(Boolean).join(tr(' · ',' · '));
      backTracks.replaceChildren();
      const tracks=normalizeTracks(a.tracks);
      if(tracks.length){for(const t of tracks){const li=el('li');li.append(el('span','',t.no+' '+t.title),el('time','',t.duration));backTracks.append(li)}}
      else backTracks.append(el('li','',tr('未录入曲目表','No tracklist recorded')));
      backNote.textContent=a.latest_note||tr('还没有写下感受。','No note yet.');
      const liInfo=listenInfo(a,tr);backLink.href=liInfo.url;backLink.textContent=liInfo.label;
      backVis.textContent=visText(a.visibility,tr);
      legCur.textContent=tr('当前选中：'+a.title+'（'+a.artist+'）',a.title+' — '+a.artist);
      legCnt.textContent=tr('共 '+rows.length+' 张唱片',rows.length+' albums');
      for(const b of board.children)b.setAttribute('aria-pressed',String(b.dataset.id===String(a.id)));
      sync();
    }

    function clearRelay(){
      clearTimeout(swapTimer);
      deck.classList.remove('relay-up','relay-down');
      if(ghostLayer){ghostLayer.remove();ghostLayer=null}
    }
    signal.addEventListener('abort',clearRelay,{once:true});

    function makeGhost(prev,prevHex){
      const layer=el('div','ms-ghost-layer');layer.setAttribute('aria-hidden','true');
      const gPlatter=el('div','ms-ghost-platter');
      const gRim=el('div','ms-rim'),gDisc=el('div','ms-disc'),gLabel=el('div','ms-label');
      gLabel.style.setProperty('--ms-label-bg',prevHex);
      gLabel.style.setProperty('--ms-label-ink',formatSpineInk(prevHex));
      gLabel.append(el('span','ms-label-name',prev.title),el('span','ms-label-rpm',labelSubText(prev)));
      gDisc.append(gLabel,el('div','ms-hole'));gPlatter.append(gRim,gDisc);
      layer.append(gPlatter);
      return layer;
    }

    function select(a){
      if(!a)return;
      if(activeAlbum&&activeAlbum.id===a.id)return;
      if(!activeAlbum||reduced()){clearRelay();applyAlbum(a);return}
      const prev=activeAlbum,prevHex=currentLabelHex;
      const oldIdx=rows.findIndex(x=>x.id===prev.id);
      const newIdx=rows.findIndex(x=>x.id===a.id);
      const relayCls=newIdx>=oldIdx?'relay-up':'relay-down';
      clearRelay();
      ghostLayer=makeGhost(prev,prevHex);
      deck.prepend(ghostLayer);
      applyAlbum(a);
      void deck.offsetWidth;
      deck.classList.add(relayCls);
      swapTimer=setTimeout(clearRelay,660);
    }

    function renderShelf(){
      board.replaceChildren();
      for(const a of rows){
        const hex=/^#[0-9a-f]{6}$/i.test(a.spine_color||'')?a.spine_color:'#33485a';
        const b=btn('',()=>select(a),'ms-crate');b.dataset.id=String(a.id);
        b.style.setProperty('--ms-crate-bg',hex);
        b.setAttribute('aria-pressed',String(activeAlbum?.id===a.id));
        b.setAttribute('aria-label',a.title+' — '+a.artist);

        const artUrl=safeHttps(a.cover_url);
        if(artUrl){
          const art=el('img','ms-crate-cover');art.src=artUrl;art.alt=a.title;art.width=88;art.height=88;art.loading='lazy';art.decoding='async';art.referrerPolicy='no-referrer';
          art.onerror=()=>{art.replaceWith(el('span','ms-crate-fallback',a.title))};
          b.append(art);
        }else{
          b.append(el('span','ms-crate-fallback',a.title));
        }
        board.append(b);
      }
    }

    playBtn.onclick=toggleSpin;platter.onclick=toggleSpin;
    sleeve.onclick=e=>{if(!e.target.closest('a'))toggleFlip()};

    (async()=>{
      status.textContent=tr('正在读取唱片…','Loading albums…');
      try{
        rows=await readCatalog({limit:48});if(!active())return;
        if(!rows.length){
          status.textContent='';const empty=el('div','ms-empty');
          empty.append(el('p','',tr('唱片架还空着。等第一张专辑放上来，这里就会亮起来。','The shelf is empty for now. Add the first album to warm up the room.')));
          if(canEdit())empty.append(btn(tr('＋ 添加第一张唱片','＋ Add first album'),()=>openStudio('add'),'ms-owner-btn'));
          host.append(empty);return;
        }
        status.textContent='';stage.hidden=shelf.hidden=false;randBtn.hidden=rows.length<2;
        const start=preferredId?rows.find(x=>x.id===preferredId)||rows[0]:rows[0];preferredId=null;
        renderShelf();select(start);
      }catch{if(active())status.textContent=tr('唱片读取失败，请稍后重试。','Could not load albums.')}
    })();

    return end;
  }
}

m.musicPublic=Object.freeze({connect});
})();
