/* Music Hall owner studio: search album metadata (iTunes via Edge Function), NetEase Cloud Music listen links, manual fallback, version-guarded delete. */
(()=>{'use strict';
const m=window.WhistlingSnowModules;
const el=(tag,cls='',text='')=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined&&text!==null&&text!=='')n.textContent=text;return n};
const btn=(label,fn,cls='')=>{const b=el('button',cls,label);b.type='button';b.addEventListener('click',fn);return b};
const safeHttps=u=>{try{const p=new URL(String(u||'').trim());return p.protocol==='https:'?p.href:''}catch{return ''}};
const SPINE_PRESETS=[['#33485a','雾蓝'],['#8c5a3e','胡桃'],['#3c5746','松绿'],['#733e50','莓红'],['#4c6d73','海青'],['#7a6646','旧纸'],['#2e3b56','夜靛'],['#9a8968','暖麦']];

function open({db,tr,canEdit,mode='add',albumId=null}){
  if(!canEdit()||!db)return;
  document.querySelector('.ws-music-dialog')?.remove();
  const dlg=el('dialog','ws-music-dialog');
  const head=el('div','ms-d-head'),titleEl=el('h2','',mode==='edit'?tr('编辑唱片','Edit album'):tr('添加唱片','Add album')),close=btn('×',()=>dlg.close(),'ms-btn');close.setAttribute('aria-label',tr('关闭','Close'));
  head.append(titleEl,close);dlg.append(head);
  const status=el('p','',tr('可先搜索专辑自动填封面和曲目，也可直接手动填写；听歌链接推荐粘贴网易云专辑链接。','Search to autofill cover & tracklist, or enter manually. NetEase Cloud Music links are supported.'));status.style.fontSize='12.5px';status.style.color='var(--muted,#666)';
  dlg.append(status);

  const searchForm=el('form','ms-row2');
  const qInput=el('input');qInput.type='search';qInput.maxLength=120;qInput.placeholder=tr('搜专辑或歌手（如 范特西 / 周杰伦）','Search album or artist');
  const qBtn=el('button','ms-btn ms-btn-primary',tr('搜索','Search'));qBtn.type='submit';
  searchForm.append(qInput,qBtn);
  const results=el('div','ms-results');

  const form=el('form','ms-form');
  const preview=el('img','ms-preview-cover');preview.hidden=true;preview.referrerPolicy='no-referrer';
  const makeField=(lbl,tag='input',attrs={})=>{const l=el('label','',lbl),c=el(tag);for(const [k,v] of Object.entries(attrs))c.setAttribute(k,v);l.append(c);form.append(l);return c};
  const makePair=(a,b)=>{const row=el('div','ms-row2');row.append(a,b);form.append(row)};
  const wrap=(lbl,tag='input',attrs={})=>{const l=el('label','',lbl),c=el(tag);for(const [k,v] of Object.entries(attrs))c.setAttribute(k,v);l.append(c);return [l,c]};

  form.append(preview);
  const [tl,fTitle]=wrap(tr('专辑名称 *','Album title *'),'input',{required:'',maxlength:'160'});
  const [al,fArtist]=wrap(tr('歌手 / 乐队 *','Artist *'),'input',{required:'',maxlength:'120'});
  makePair(tl,al);
  const [yl,fYear]=wrap(tr('发行年份','Release year'),'input',{type:'number',min:'1900',max:'2100'});
  const [ml,fMin]=wrap(tr('总时长（分钟）','Runtime (min)'),'input',{type:'number',min:'1',max:'600'});
  makePair(yl,ml);
  const [cl,fCover]=wrap(tr('封面图链接（https）','Cover image URL (https)'),'input',{type:'url',maxlength:'500',placeholder:'https://...'});
  const [ll,fListen]=wrap(tr('网易云音乐 / 听歌链接（可选，留空自动跳转网易云搜索）','NetEase / listen URL (optional)'),'input',{type:'url',maxlength:'500',placeholder:'https://music.163.com/#/album?id=...'});
  form.append(cl,ll);
  fCover.oninput=()=>{const s=safeHttps(fCover.value);preview.hidden=!s;if(s)preview.src=s};

  // Half-star interactive rating (1..10 stored, displayed as 0.5..5.0)
  let ratingVal=null;
  const rField=el('div','ms-field');rField.append(el('span','',tr('我的评分（可选）','My rating (optional)')));
  const rWrap=el('div','ms-stars-wrap'),rStars=el('div','ms-stars'),rText=el('span','ms-star-val',tr('未评分','Unrated'));
  const rClear=btn(tr('清除','Clear'),()=>setRating(null),'ms-star-clear');
  const starBtns=[];
  const paintStars=val=>{
    const v=val==null?0:Number(val);
    starBtns.forEach((sb,idx)=>{
      const fill=Math.max(0,Math.min(100,(v/2-idx)*100));
      sb.style.setProperty('--fill',fill+'%');
    });
    rText.textContent=val==null?tr('未评分','Unrated'):(v/2).toFixed(v%2?1:0)+' / 5';
    rClear.hidden=val==null;
  };
  const setRating=val=>{ratingVal=val==null?null:Math.max(1,Math.min(10,Number(val)));paintStars(ratingVal)};
  for(let i=0;i<5;i++){
    const sb=el('button','ms-star');sb.type='button';sb.setAttribute('aria-label',tr(`评分 ${i+1} 星`,`Rate ${i+1} stars`));
    const halfFromEvent=ev=>{const r=sb.getBoundingClientRect();return (ev.clientX-r.left<r.width/2)?i*2+1:i*2+2};
    sb.addEventListener('pointermove',ev=>paintStars(halfFromEvent(ev)));
    sb.addEventListener('click',ev=>{const next=halfFromEvent(ev);setRating(next===ratingVal?null:next)});
    starBtns.push(sb);rStars.append(sb);
  }
  rStars.addEventListener('pointerleave',()=>paintStars(ratingVal));
  rWrap.append(rStars,rText,rClear);rField.append(rWrap);paintStars(null);

  // Visibility segmented toggle
  let visVal='public';
  const vField=el('div','ms-field');vField.append(el('span','',tr('谁可以看到','Visibility')));
  const vSeg=el('div','ms-seg'),visBtns=[];
  const setVis=v=>{visVal=['public','friends','private'].includes(v)?v:'public';for(const [val,b] of visBtns)b.setAttribute('aria-pressed',String(val===visVal))};
  for(const [val,lbl] of [['public',tr('公开','Public')],['friends',tr('仅好友','Friends')],['private',tr('仅自己','Private')]]){
    const b=btn(lbl,()=>setVis(val));visBtns.push([val,b]);vSeg.append(b);
  }
  vField.append(vSeg);setVis('public');
  makePair(rField,vField);

  // Spine color swatches + custom picker
  let spineVal='#33485a';
  const sField=el('div','ms-field');sField.append(el('span','',tr('唱片底色（无封面时使用）','Spine tint (fallback)')));
  const sWrap=el('div','ms-swatches'),swatchBtns=[];
  const sCustom=el('input','ms-swatch-custom');sCustom.type='color';sCustom.value=spineVal;sCustom.title=tr('自定义颜色','Custom color');sCustom.setAttribute('aria-label',tr('自定义颜色','Custom color'));
  const setSpine=hex=>{
    spineVal=/^#[0-9a-f]{6}$/i.test(hex||'')?hex.toLowerCase():'#33485a';
    sCustom.value=spineVal;
    for(const [h,b] of swatchBtns)b.setAttribute('aria-pressed',String(h.toLowerCase()===spineVal));
  };
  for(const [hex,name] of SPINE_PRESETS){
    const b=btn('',()=>setSpine(hex),'ms-swatch');b.style.background=hex;b.title=name;b.setAttribute('aria-label',name);
    swatchBtns.push([hex,b]);sWrap.append(b);
  }
  sCustom.addEventListener('input',()=>setSpine(sCustom.value));
  sWrap.append(sCustom);sField.append(sWrap);setSpine('#33485a');
  const [dl,fDate]=wrap(tr('聆听日期（可选）','Listened on (optional)'),'input',{type:'date'});
  makePair(sField,dl);

  const fTracks=makeField(tr('曲目表（每行一首，可选格式：歌名 | 4:12）','Tracklist (one per line, optional: Title | 4:12)'),'textarea',{maxlength:'3000'});
  const fNote=makeField(tr('聆听手记（可选）','Listening note (optional)'),'textarea',{maxlength:'2000',placeholder:tr('写下听这张专辑时的感觉…','Write what this album felt like…')});

  let currentUpdatedAt=null,currentSourceId=null,deleteArmed=false,deleteTimer=0;
  const actions=el('div','ms-d-actions');
  const saveBtn=el('button','ms-btn ms-btn-primary',tr('保存唱片','Save album'));saveBtn.type='submit';
  actions.append(saveBtn);
  const delBtn=btn(tr('删除唱片','Delete'),async()=>{
    if(!albumId)return;
    if(!deleteArmed){deleteArmed=true;delBtn.dataset.armed='true';delBtn.textContent=tr('再点一次确认删除','Click again to delete');clearTimeout(deleteTimer);deleteTimer=setTimeout(()=>{deleteArmed=false;delete delBtn.dataset.armed;delBtn.textContent=tr('删除唱片','Delete')},5000);return}
    delBtn.disabled=true;status.textContent=tr('正在删除…','Deleting…');
    try{const {error}=await db.rpc('ws_music_delete_v1',{p_id:albumId,p_expected_updated_at:currentUpdatedAt});if(error)throw error;dlg.close();document.dispatchEvent(new CustomEvent('ws-music-saved',{detail:{}}))}
    catch(e){status.textContent=tr('删除失败：','Delete failed: ')+(e.message||e)}finally{delBtn.disabled=false}
  },'ms-btn ms-btn-danger');
  if(mode==='edit'&&albumId)actions.append(delBtn);
  form.append(actions);

  const parseTracksText=txt=>String(txt||'').split(/\r?\n/).map(line=>line.trim()).filter(Boolean).slice(0,40).map((line,i)=>{const [t,d='']=line.split('|').map(x=>x.trim());return {no:String(i+1).padStart(2,'0'),title:t.slice(0,120),duration:d.slice(0,16)}}).filter(x=>x.title);
  const tracksToText=arr=>Array.isArray(arr)?arr.map(t=>[t.title,t.duration].filter(Boolean).join(' | ')).join('\n'):'';

  searchForm.onsubmit=async e=>{
    e.preventDefault();const q=qInput.value.trim();if(!q)return;
    qBtn.disabled=true;results.replaceChildren();status.textContent=tr('正在搜索专辑资料…','Searching album metadata…');
    try{
      const {data,error}=await db.functions.invoke('ws-album-metadata',{body:{action:'search',query:q}});
      if(error||!data||data.error)throw new Error(data?.error||'SEARCH_FAILED');
      status.textContent=data.items?.length?tr('点「填入」自动带出封面、年份和曲目。','Click Fill to load cover & tracks.'):tr('没找到匹配专辑，可以直接在下面手动填。','No matches found — you can fill manually below.');
      for(const it of (data.items||[])){
        const row=el('div','ms-result-row'),im=el('img');im.src=safeHttps(it.coverUrl)||'';im.alt=it.title||'';im.referrerPolicy='no-referrer';
        const info=el('div');info.append(el('strong','',it.title),el('div','', [it.artist,it.year].filter(Boolean).join(' · ')));info.lastChild.style.fontSize='12px';
        row.append(im,info,btn(tr('填入','Fill'),async()=>{
          fTitle.value=it.title||'';fArtist.value=it.artist||'';fYear.value=it.year||'';fCover.value=it.coverUrl||'';fCover.oninput();currentSourceId=it.sourceId||null;
          status.textContent=tr('已填入封面，正在补拉曲目表…','Cover filled, loading tracklist…');
          try{const d=await db.functions.invoke('ws-album-metadata',{body:{action:'detail',id:it.id}});if(d.data?.album){fTracks.value=tracksToText(d.data.album.tracks);if(d.data.album.runtimeMinutes)fMin.value=String(d.data.album.runtimeMinutes);status.textContent=tr('曲目表已补全。可按需粘贴网易云链接后保存。','Tracklist loaded. Optionally paste a NetEase link and save.')}}
          catch{status.textContent=tr('已填入基本资料，曲目表未拉到，可手填或直接保存。','Basic info loaded. Tracklist unavailable — save or edit manually.')}
        },'ms-btn'));
        results.append(row);
      }
    }catch{status.textContent=tr('搜索接口暂未部署或不可用，可直接手动填写保存。','Search service unavailable — enter album manually below.')}
    finally{qBtn.disabled=false}
  };

  form.onsubmit=async e=>{
    e.preventDefault();if(!canEdit())return;
    const payload={
      id:mode==='edit'?albumId:null,
      expected_updated_at:mode==='edit'?currentUpdatedAt:null,
      source_id:currentSourceId,
      title:fTitle.value.trim(),
      artist:fArtist.value.trim(),
      release_year:fYear.value?Number(fYear.value):null,
      runtime_minutes:fMin.value?Number(fMin.value):null,
      cover_url:safeHttps(fCover.value)||null,
      listen_url:safeHttps(fListen.value)||null,
      spine_color:spineVal||'#33485a',
      personal_rating:ratingVal,
      visibility:visVal||'public',
      tracks:parseTracksText(fTracks.value),
      log_date:fDate.value||null,
      log_note:fNote.value.trim()
    };
    saveBtn.disabled=true;status.textContent=tr('正在保存…','Saving…');
    try{
      const {data,error}=await db.rpc('ws_music_upsert_v1',{p_payload:payload});
      if(error)throw error;
      dlg.close();document.dispatchEvent(new CustomEvent('ws-music-saved',{detail:{id:data}}));
    }catch(err){status.textContent=tr('保存失败：','Save failed: ')+(err.message||err)}
    finally{saveBtn.disabled=false}
  };

  if(mode==='edit'&&albumId){
    (async()=>{
      status.textContent=tr('正在读取原唱片资料…','Loading album…');
      const {data,error}=await db.rpc('ws_music_catalog_v1',{p_query:'',p_offset:0,p_limit:100,p_owner_view:true,p_token:null,p_friend_preview:false});
      const a=!error&&(data||[]).find(x=>x.id===albumId);
      if(!a){status.textContent=tr('未找到这张唱片。','Album not found.');return}
      currentUpdatedAt=a.updated_at;currentSourceId=a.source_id||null;
      fTitle.value=a.title||'';fArtist.value=a.artist||'';fYear.value=a.release_year||'';fMin.value=a.runtime_minutes||'';
      fCover.value=a.cover_url||'';fCover.oninput();fListen.value=a.listen_url||'';
      setRating(a.personal_rating==null?null:Number(a.personal_rating));setVis(a.visibility||'public');
      setSpine(a.spine_color||'#33485a');fTracks.value=tracksToText(a.tracks);
      status.textContent=tr('编辑后点「保存唱片」。填了聆听日期或手记会追加一条新记录。','Edit and save. Adding a date or note appends a new diary entry.');
    })();
  }

  dlg.append(searchForm,results,form);
  dlg.addEventListener('close',()=>{clearTimeout(deleteTimer);dlg.remove()},{once:true});
  document.body.append(dlg);dlg.showModal();
}

m.musicStudio=Object.freeze({open});
})();
