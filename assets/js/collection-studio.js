/* Cinema metadata search. No new auth client, secret, or browser-persisted personal data. */
(()=>{'use strict';
const m=window.WhistlingSnowModules;
const image=(path,size)=>typeof path==='string'&&/^\/[a-zA-Z0-9_-]{1,100}\.(jpg|jpeg|png|webp)$/i.test(path)?'https://image.tmdb.org/t/p/'+size+path:null;

// A rating is optional; integer half-star units avoid floating point drift.
function starField(form,ctx,value=null){
 const {el,tr}=ctx,box=el('fieldset',null,'cc-rating-field'),legend=el('legend',tr('我的评分（可选）','My rating (optional)')),row=el('div',null,'cc-star-row'),out=el('span','','cc-rating-value'),clear=ctx.btn(tr('不评分','Unrated'),()=>set(null));
 const controls=[];let score=Number.isInteger(value)&&value>=1&&value<=10?value:null;
 function set(v){score=v;draw();box.dispatchEvent(new Event('change',{bubbles:true}))}
 function draw(){for(const [star,i] of controls){star.style.setProperty('--fill',Math.max(0,Math.min(100,((score||0)/2-i+1)*100))+'%');star.setAttribute('aria-label',i+' / 5')}out.textContent=score==null?tr('未评分','Unrated'):(score/2).toFixed(score%2?1:0)+' / 5';for(const b of row.querySelectorAll('[data-rating]'))b.setAttribute('aria-pressed',String(Number(b.dataset.rating)===score))}
 for(let i=1;i<=5;i++){const star=el('div',null,'cc-rating-star');star.setAttribute('aria-label',i+' / 5');star.append(el('span','★','cc-star-glyph'));for(const v of [i*2-1,i*2]){const b=el('button',null,'cc-star-hit');b.type='button';b.dataset.rating=v;b.setAttribute('aria-label',(v/2)+' / 5');b.onclick=()=>set(v);star.append(b)}row.append(star);controls.push([star,i])}
 box.append(legend,row,out,clear);form.append(box);draw();return {get value(){return score}};
}
function mount(host,ctx,run,{onSaved=null}={}){
 const el=ctx.el,tr=ctx.tr,active=()=>host.isConnected&&ctx.dialog.open&&ctx.owner&&run===ctx.studioRun;
 let revision=0,page=1,total=0,query='',selected=null,poster=null,backdrop=null,importDraft={visibility:'public',rating:null},saving=false;
 const form=el('form',null,'ws-form cc-import-search'),q=ctx.field(form,tr('电影名称（中文或原名）','Movie title (Chinese or original)'),'input',{maxlength:120,required:true,placeholder:tr('搜索电影，例如 花样年华','Search a film')});
 const submit=el('button',tr('搜索影片','Search'),'ws-btn ws-primary');submit.type='submit';form.append(submit);
 const state=el('p',tr('搜索真实影片，选择海报和银幕画面。选择后可保存到收藏。','Search films and choose artwork. Save the selected film to Collection.'),'ws-status');state.setAttribute('role','status');state.setAttribute('aria-live','polite');
 const results=el('div',null,'ws-list cc-import-results'),paging=el('div',null,'ws-actions'),detail=el('section',null,'cc-import-detail');detail.hidden=true;paging.hidden=true;
 const prev=ctx.btn(tr('上一页','Previous'),()=>search(page-1)),next=ctx.btn(tr('下一页','Next'),()=>search(page+1));paging.append(prev,next);prev.disabled=next.disabled=true;
 host.append(form,state,results,paging,detail);
 const credits=el('p',null,'ws-meta'),link=el('a','TMDB');link.href='https://www.themoviedb.org/';link.target='_blank';link.rel='noopener noreferrer';credits.append(link,document.createTextNode(' · This product uses the TMDB API but is not endorsed or certified by TMDB.'));host.append(credits);
 const messages={TMDB_NOT_CONFIGURED:tr('电影搜索尚未配置 API 密钥。','The TMDB API token is not configured.'),OWNER_REQUIRED:tr('请重新验证站长身份。','Owner verification required.'),AUTH_REQUIRED:tr('请重新登录。','Please sign in again.'),RATE_LIMITED:tr('请求过于频繁，请稍后重试。','Rate limited. Try again later.'),TMDB_UNAVAILABLE:tr('电影数据库暂不可用。','Movie database unavailable.')};
 async function call(body){
  if(!active()||!ctx.db)throw Error(tr('请先登录 Studio。','Sign in to Studio.'));
  const {data,error}=await ctx.db.functions.invoke('ws-film-metadata',{body:{...body,language:ctx.zh()?'zh-CN':'en-US'}});
  if(error){let code;try{code=(await error.context?.json())?.error}catch{}throw Error(messages[code]||tr('连接电影数据库失败，请检查服务配置。','Movie database connection failed. Check the service configuration.'))}
  if(!data||data.error)throw Error(messages[data?.error]||tr('未收到有效数据。','Invalid response.'));
  return data;
 }
 function picture(path,size,alt){const u=image(path,size);if(!u)return el('span',tr('无图片','No image'),'ws-meta');const img=el('img');img.src=u;img.alt=alt;img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';img.style.cssText='display:block;max-width:100%;height:auto;object-fit:contain';img.onerror=()=>{img.replaceWith(el('span',tr('图片暂不可用','Image unavailable'),'ws-meta'))};return img}
 function clearDetail(){selected=null;poster=backdrop=null;importDraft={visibility:'public',rating:null};detail.replaceChildren();detail.hidden=true;form.hidden=false;results.hidden=false;paging.hidden=total<=1;state.hidden=false}
 async function search(n){
  if(!active()||saving||n<1||n>20)return;const ticket=++revision;clearDetail();results.replaceChildren();prev.disabled=next.disabled=true;submit.disabled=true;state.textContent=tr('正在搜索…','Searching…');
  try{const data=await call({action:'search',query,page:n});if(!active()||ticket!==revision)return;page=data.page||n;total=data.totalPages||0;state.textContent=data.items.length?tr('请选择影片。','Select a film.'):tr('未找到匹配影片。','No matching films.');
   for(const film of data.items){const row=el('div',null,'ws-row'),info=el('div'),title=el('strong',film.title||film.originalTitle);info.append(title,el('small',[film.originalTitle,film.year].filter(Boolean).join(' · ')));const p=picture(film.posterPath,'w185','');p.style.maxWidth='58px';row.append(p,info,ctx.btn(tr('查看','View'),()=>inspect(film.id)));results.append(row)}prev.disabled=page<=1;next.disabled=page>=total;paging.hidden=total<=1;
  }catch(e){if(active()&&ticket===revision)state.textContent=e.message}finally{if(active()&&ticket===revision)submit.disabled=false}
 }
 async function inspect(id){
  if(!active()||saving)return;const ticket=++revision;clearDetail();submit.disabled=false;state.textContent=tr('读取影片资料…','Loading film details…');
  try{const data=await call({action:'detail',id});if(!active()||ticket!==revision)return;selected=data.movie;poster=selected.posterPath||selected.posters?.[0]||null;backdrop=selected.backdropPath||selected.backdrops?.[0]||null;renderDetail();form.hidden=results.hidden=paging.hidden=state.hidden=true;ctx.dialog.scrollTop=0}
  catch(e){if(active()&&ticket===revision)state.textContent=e.message}
 }
 function renderDetail(){if(!selected||!active())return;const f=selected;detail.hidden=false;detail.replaceChildren();const back=ctx.btn(tr('← 返回搜索','← Back to search'),()=>{if(!saving){clearDetail();ctx.dialog.scrollTop=0}});const head=el('div',null,'cc-import-title');head.append(back,el('h3',f.title||f.originalTitle),el('p',[f.year,f.directors?.join(' / '),f.runtime?f.runtime+' min':null].filter(Boolean).join(' · '),'ws-meta'));detail.append(head);
  const preview=el('div',null,'cc-import-preview'),left=el('div',null,'cc-import-poster'),right=el('div',null,'cc-import-backdrop'),posterPreview=el('div',null,'cc-preview-image'),backdropPreview=el('div',null,'cc-preview-image');function updatePreview(){posterPreview.replaceChildren(picture(poster,'w342',f.title));backdropPreview.replaceChildren(picture(backdrop,'w780',f.title))}left.append(el('p',tr('档案海报','Archive poster'),'ws-meta'),posterPreview);right.append(el('p',tr('银幕画面','Screen backdrop'),'ws-meta'),backdropPreview);preview.append(left,right);detail.append(preview);updatePreview();
  function choices(label,paths,chosen,set){const box=el('div');box.append(el('p',label,'ws-meta'));const list=el('div',null,'cc-art-choices');for(const p of [...new Set(paths.filter(Boolean))]){const b=ctx.btn('',()=>{if(saving)return;set(p);updatePreview();for(const x of list.children)x.setAttribute('aria-pressed',String(x===b))});b.type='button';b.setAttribute('aria-label',label+' '+(paths.indexOf(p)+1));b.setAttribute('aria-pressed',String(p===chosen));b.className='cc-art-choice';b.append(picture(p,'w185',''));list.append(b)}box.append(list);detail.append(box)}
  choices(tr('选择海报','Choose poster'),[f.posterPath,...(f.posters||[])],poster,p=>poster=p);
  choices(tr('选择银幕画面','Choose backdrop'),[f.backdropPath,...(f.backdrops||[])],backdrop,p=>backdrop=p);
  const form=el('form',null,'ws-form');const rating=starField(form,ctx,importDraft.rating);const visibility=ctx.field(form,tr('可见范围','Visibility'),'select');for(const [v,label] of [['public',tr('公开','Public')],['private',tr('仅自己','Only me')],['friends',tr('好友（暂仅自己可见）','Friends (owner only for now)')]])ctx.option(visibility,v,label);visibility.value=importDraft.visibility;form.addEventListener('change',()=>{importDraft={visibility:visibility.value,rating:rating.value}});const save=el('button',tr('保存影片','Save film'),'ws-btn ws-primary');const result=el('p','','ws-status');result.setAttribute('role','status');result.hidden=true;save.type='submit';form.append(el('p',tr('已收藏影片的可见范围保持不变；不评分则保留原评分。','Re-import preserves visibility and keeps the old rating if left blank.'),'ws-meta'),save,result);detail.append(form);
  form.onsubmit=async e=>{
   e.preventDefault();if(!active()||saving||save.disabled||selected!==f)return;
   saving=true;ctx.studioBusy++;save.disabled=true;const ticket=revision;let saved=false;
   result.hidden=false;result.textContent=tr('正在保存…','Saving…');
   const chosen={tmdb_id:f.id,title:f.title||f.originalTitle,original_title:f.originalTitle||'',release_year:f.year,runtime_minutes:f.runtime,directors:f.directors||[],genres:f.genres||[],overview:f.overview||'',poster_path:poster,backdrop_path:backdrop};
   const vis=visibility.value,score=rating.value;
   try{
    if(vis==='public'&&!await ctx.askConfirm(tr('公开收藏这部影片？','Publish this film?'),tr('新收藏会对所有访客可见；已有收藏的可见范围不变。','New marks are public; existing visibility is preserved.'),tr('确认保存','Confirm save'),false)){result.hidden=true;return}
    if(!active()||ticket!==revision||!form.isConnected)return;
    if(!await ctx.verify())throw Error(tr('站长验证失效，请重新登录。','Owner verification expired.'));
    if(!active()||ticket!==revision||!form.isConnected)return;
    const {data,error}=await ctx.db.rpc('ws_collection_import_v2',{p_film:chosen,p_visibility:vis,p_rating:score});
    if(error||String(data)!==String(f.id))throw Error(tr('保存失败，请检查收藏服务。','Save failed. Check Collection service.'));
    saved=true;
   }catch(err){if(active()&&ticket===revision){result.textContent=err.message;state.textContent=err.message}}
   finally{save.disabled=false;saving=false;ctx.studioBusy--}
   if(!saved)return;
   // Finish the current dialog before rebuilding the exhibition. Do not close a newer dialog.
   try{if(active()&&ticket===revision){
    state.textContent=tr('影片已保存。','Film saved.');result.textContent=state.textContent;
    if(ctx.dialog.classList.contains('ws-collection-quick')){ctx.dialog.close();ctx.toast(state.textContent,'success',document.body)}
    else if(onSaved)onSaved(f.id);else ctx.toast(state.textContent,'success',ctx.dialog);
   }}finally{document.dispatchEvent(new Event('ws-collection-saved'))}
  };
 }
 form.addEventListener('submit',e=>{e.preventDefault();query=q.value.trim();if(query)void search(1)});
}
/* Owner management reuses existing RLS and optimistic timestamps. */
function manage(host,ctx,run,initialFilmId=null,{showOnScreen=null}={}){
 const el=ctx.el,tr=ctx.tr,active=()=>host.isConnected&&ctx.dialog.open&&ctx.owner&&run===ctx.studioRun;
 let epoch=0,offset=0,query='',selected=null,busy=false;
 const search=el('form',null,'ws-form'),input=ctx.field(search,tr('搜索已收藏影片','Search saved films'),'input',{maxlength:120}),submit=el('button',tr('搜索','Search'),'ws-btn');submit.type='submit';search.append(submit);
 const msg=el('p',tr('正在读取馆藏…','Loading your collection…'),'ws-status'),list=el('div',null,'ws-list'),pages=el('div',null,'ws-actions'),editor=el('div');
 msg.setAttribute('role','status');const browse=el('div',null,'cc-manage-browse'),detailStatus=el('p','','ws-status');detailStatus.setAttribute('role','status');const prev=ctx.btn(tr('上一页','Previous'),()=>{offset=Math.max(0,offset-20);void load()}),next=ctx.btn(tr('下一页','Next'),()=>{offset+=20;void load()});pages.append(prev,next);browse.append(search,msg,list,pages);const detailPane=el('div',null,'cc-manage-detail'),back=ctx.btn(tr('← 返回馆藏','← Back to collection'),()=>{if(!busy)void load()});if(!showOnScreen)detailPane.append(back);detailPane.append(detailStatus,editor);detailPane.hidden=true;host.append(browse,detailPane);
 const label=v=>({public:tr('公开','Public'),private:tr('仅自己','Only me'),friends:tr('好友（暂仅自己）','Friends (owner only for now)')})[v]||v;
 const visOptions=(field,value)=>{for(const v of ['private','public','friends'])ctx.option(field,v,label(v));field.value=value};
 const tell=(v)=>{if(active())(detailPane.hidden?msg:detailStatus).textContent=v};
 const refreshPublic=()=>document.dispatchEvent(new Event('ws-collection-saved'));
 async function mutate(form,confirm,action){if(busy||!active()||!form.isConnected)return false;busy=true;ctx.studioBusy++;const fields=[...form.querySelectorAll('button,input,select,textarea')];const disabled=fields.map(f=>f.disabled);fields.forEach(f=>f.disabled=true);try{if(confirm&&!await confirm())return false;if(!active()||!form.isConnected)return false;if(!await ctx.verify())throw Error(tr('站长验证失效，请重新登录。','Owner verification expired.'));if(!active()||!form.isConnected)return false;await action();refreshPublic();tell(tr('已保存。','Saved.'));return true}catch(e){tell(e.message||tr('操作失败。','Operation failed.'));return false}finally{fields.forEach((f,i)=>f.disabled=disabled[i]);ctx.studioBusy--;busy=false}}
 const stale=()=>Error(tr('记录已变化或权限失效，请重新打开。','Record changed or access expired. Reopen it.'));
 async function load(keep=false){
  if(!active()||busy)return;const ticket=++epoch;if(!keep){selected=null;editor.replaceChildren();browse.hidden=false;detailPane.hidden=true;detailStatus.textContent='';ctx.dialog.scrollTop=0}prev.disabled=next.disabled=true;list.replaceChildren();tell(tr('正在读取馆藏…','Loading your collection…'));
  try{let request=ctx.db.from('ws_collection_films').select('tmdb_id,title,original_title,release_year,poster_path,ws_collection_marks(personal_rating,visibility,updated_at)').order('created_at',{ascending:false}).order('tmdb_id',{ascending:false});if(query)request=request.ilike('title','%'+query.replace(/[\\%_]/g,ch=>'\\'+ch)+'%');const {data,error}=await request.range(offset,offset+20);if(error)throw error;if(!active()||ticket!==epoch)return;const rows=data.slice(0,20);tell(rows.length?tr('已收藏影片 · '+(offset+1)+'–'+(offset+rows.length),'Saved films · '+(offset+1)+'–'+(offset+rows.length)):tr('暂无匹配的馆藏。','No matching saved films.'));for(const f of rows){const row=el('div',null,'ws-row'),info=el('div'),mark=Array.isArray(f.ws_collection_marks)?f.ws_collection_marks[0]:f.ws_collection_marks;info.append(el('strong',f.title),el('small',[f.release_year,mark?label(mark.visibility):'',mark?.personal_rating!=null?(mark.personal_rating/2)+' / 5':''].filter(Boolean).join(' · ')));const pick=ctx.btn('',()=>void open(f.tmdb_id));pick.className='cc-manage-pick';const u=image(f.poster_path,'w185');if(u){const im=el('img');im.src=u;im.alt='';im.loading='lazy';im.decoding='async';im.referrerPolicy='no-referrer';pick.append(im)}else pick.append(el('span','', 'cc-manage-cover-empty'));pick.append(info,el('span','›','cc-manage-arrow'));row.classList.add('cc-manage-row');row.append(pick);list.append(row)}prev.disabled=offset===0;next.disabled=data.length<21}catch(e){if(active()&&ticket===epoch)tell(tr('读取馆藏失败，请重试。','Collection unavailable. Try again.'))}
 }
 async function open(id){if(!active()||busy)return;const ticket=++epoch;const switching=selected!==id||detailPane.hidden;selected=id;browse.hidden=true;detailPane.hidden=false;detailStatus.textContent='';if(switching)ctx.dialog.scrollTop=0;editor.replaceChildren(el('p',tr('正在读取记录…','Loading records…'),'ws-meta'));try{const [f,l]=await Promise.all([ctx.db.from('ws_collection_films').select('tmdb_id,title,original_title,release_year,runtime_minutes,directors,overview,poster_path,backdrop_path,ws_collection_marks(personal_rating,visibility,updated_at)').eq('tmdb_id',id).single(),ctx.db.from('ws_collection_viewings').select('id,viewed_on,rating,note,visibility,updated_at').eq('tmdb_id',id).order('viewed_on',{ascending:false,nullsFirst:false}).order('created_at',{ascending:false}).limit(100)]);if(f.error||l.error)throw Error();if(!active()||ticket!==epoch||selected!==id)return;render(f.data,l.data)}catch{if(active()&&ticket===epoch)editor.replaceChildren(el('p',tr('无法读取该影片记录。','Unable to load this film.'),'ws-status'))}}
 function render(f,logs){
  editor.replaceChildren();const id=f.tmdb_id,existing=Array.isArray(f.ws_collection_marks)?f.ws_collection_marks[0]:f.ws_collection_marks;
  const hero=el('div',null,'cc-dossier-hero'),cover=el('div',null,'cc-dossier-cover'),u=image(f.poster_path,'w342');if(u){const im=el('img');im.src=u;im.alt=f.title;im.decoding='async';im.referrerPolicy='no-referrer';cover.append(im)}const intro=el('div',null,'cc-dossier-intro');intro.append(el('span','FILM DOSSIER','eyebrow'),el('h3',f.title),el('p',[f.original_title!==f.title?f.original_title:'',f.release_year,f.directors?.join(' / '),f.runtime_minutes?f.runtime_minutes+' min':''].filter(Boolean).join(' · '),'ws-meta'));if(showOnScreen)intro.append(ctx.btn(tr('在银幕展示 ↗','Show on screen ↗'),()=>{if(active()&&!busy){ctx.dialog.close();showOnScreen()}}));hero.append(cover,intro);editor.append(hero);if(f.overview){const synopsis=el('details',null,'cc-dossier-synopsis');synopsis.append(el('summary',tr('影片简介','Synopsis')),el('p',f.overview));editor.append(synopsis)}const form=el('form',null,'ws-form cc-dossier-form'),rating=starField(form,ctx,existing?.personal_rating??null),vis=ctx.field(form,tr('收藏可见范围','Visibility'),'select');visOptions(vis,existing?.visibility||'private');const save=el('button',tr('保存修改','Save changes'),'ws-btn ws-primary');save.type='submit';form.append(save);editor.append(form);
  form.onsubmit=async e=>{e.preventDefault();const patch={personal_rating:rating.value,visibility:vis.value,updated_at:new Date().toISOString()};const ok=await mutate(form,patch.visibility==='public'&&existing?.visibility!=='public'?()=>ctx.askConfirm(tr('公开这条收藏？','Publish this mark?'),tr('所有访客均可看到此收藏。','Visible to all visitors.'),tr('确认公开','Publish'),false):null,async()=>{const r=existing?await ctx.db.from('ws_collection_marks').update(patch).eq('tmdb_id',id).eq('updated_at',existing.updated_at).select('tmdb_id').maybeSingle():await ctx.db.from('ws_collection_marks').insert({tmdb_id:id,mark:'seen',favorite:false,...patch}).select('tmdb_id').single();if(r.error||!r.data)throw stale()});if(ok&&active()&&selected===id){await open(id);tell(tr('已保存。','Saved.'))}};
  const diary=el('section',null,'cc-diary');diary.append(el('h3',tr('我的观影日记','My viewing diary')));if(!logs.length)diary.append(el('p',tr('尚未添加观影记录。','No viewing notes yet.'),'ws-meta'));
  function logForm(entry=null){const box=el('form',null,'ws-form'),date=ctx.field(box,tr('观影日期（可空）','Viewing date (optional)'),'input',{type:'date'}),note=ctx.field(box,tr('观影感受','Notes'),'textarea',{maxlength:20000}),scope=ctx.field(box,tr('日记可见范围','Diary visibility'),'select');date.value=entry?.viewed_on||'';note.value=entry?.note||'';visOptions(scope,entry?.visibility||'private');const save=el('button',entry?tr('保存修改','Save changes'):tr('新增观影记录','Add viewing'),'ws-btn ws-primary');save.type='submit';box.append(save);
   box.onsubmit=async e=>{e.preventDefault();const patch={viewed_on:date.value||null,note:note.value,visibility:scope.value,updated_at:new Date().toISOString()};if(!patch.viewed_on&&!patch.note.trim()&&entry?.rating==null){tell(tr('至少填写日期或观影感想。','Enter a date or note.'));return}const ok=await mutate(box,patch.visibility==='public'?()=>ctx.askConfirm(tr('公开观影记录？','Publish viewing note?'),tr('这条日记将对所有访客可见。','The note will be visible to everyone.'),tr('确认公开','Publish'),false):null,async()=>{const r=entry?await ctx.db.from('ws_collection_viewings').update(patch).eq('id',entry.id).eq('tmdb_id',id).eq('updated_at',entry.updated_at).select('id').maybeSingle():await ctx.db.from('ws_collection_viewings').insert({tmdb_id:id,...patch}).select('id').single();if(r.error||!r.data)throw stale()});if(ok&&active()&&selected===id)await open(id)};
   if(entry){const remove=ctx.btn(tr('删除此条日记','Delete this note'),async()=>{const ok=await mutate(box,()=>ctx.askConfirm(tr('永久删除这条观影记录？','Permanently delete this viewing?'),tr('不会删除影片或其他日记。','The film and other viewings are preserved.'),tr('确认删除','Delete')),async()=>{const {data,error}=await ctx.db.from('ws_collection_viewings').delete().eq('id',entry.id).eq('tmdb_id',id).eq('updated_at',entry.updated_at).select('id').maybeSingle();if(error||!data)throw stale()});if(ok&&active()&&selected===id)await open(id)});box.append(remove)}return box
  }
  for(const entry of logs){const row=el('article',null,'cc-diary-entry'),meta=el('p',[entry.viewed_on||tr('未注明日期','Undated'),entry.rating==null?'':(Number(entry.rating)/2)+' / 5',label(entry.visibility)].filter(Boolean).join(' · '),'ws-meta'),edit=el('details',null,'cc-diary-edit');edit.append(el('summary',tr('编辑记录','Edit entry')),logForm(entry));row.append(meta,el('p',entry.note||'','cc-diary-note'),edit);diary.append(row)}if(logs.length===100)diary.append(el('p',tr('当前显示最近100条记录。','Showing the latest 100 records.'),'ws-meta'));const add=el('details',null,'cc-diary-add');add.append(el('summary',tr('＋ 写观影日记','＋ Write a viewing note')),logForm());diary.append(add);editor.append(diary)
 }
 search.onsubmit=e=>{e.preventDefault();if(busy)return;query=input.value.trim();offset=0;void load()};if(Number.isInteger(initialFilmId)&&initialFilmId>0){void open(initialFilmId)}else void load()
}
m.collectionStudio=Object.freeze({mount,manage});
})();