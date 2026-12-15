/* Cinema metadata search. No new auth client, secret, or browser-persisted personal data. */
(()=>{'use strict';
const m=window.WhistlingSnowModules;
const image=(path,size)=>typeof path==='string'&&/^\/[a-zA-Z0-9_-]{1,100}\.(jpg|jpeg|png|webp)$/i.test(path)?'https://image.tmdb.org/t/p/'+size+path:null;
function mount(host,ctx,run){
 const el=ctx.el,tr=ctx.tr,active=()=>host.isConnected&&ctx.dialog.open&&ctx.owner&&run===ctx.studioRun;
 let revision=0,page=1,total=0,query='',selected=null,poster=null,backdrop=null;
 const form=el('form',null,'ws-form'),q=ctx.field(form,tr('电影名称（中文或原名）','Movie title (Chinese or original)'),'input',{maxlength:120,required:true,placeholder:tr('搜索电影，例如 花样年华','Search a film')});
 const submit=el('button',tr('搜索影片','Search'),'ws-btn ws-primary');submit.type='submit';form.append(submit);
 const state=el('p',tr('搜索真实影片，选择海报和银幕画面。选择后可保存到收藏。','Search films and choose artwork. Save the selected film to Collection.'),'ws-status');state.setAttribute('role','status');state.setAttribute('aria-live','polite');
 const results=el('div',null,'ws-list'),paging=el('div',null,'ws-actions'),detail=el('section',null,'ws-panel');detail.hidden=true;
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
 function clearDetail(){selected=null;poster=backdrop=null;detail.replaceChildren();detail.hidden=true}
 async function search(n){
  if(!active()||n<1||n>20)return;const ticket=++revision;clearDetail();results.replaceChildren();prev.disabled=next.disabled=true;submit.disabled=true;state.textContent=tr('正在搜索…','Searching…');
  try{const data=await call({action:'search',query,page:n});if(!active()||ticket!==revision)return;page=data.page||n;total=data.totalPages||0;state.textContent=data.items.length?tr('请选择影片。','Select a film.'):tr('未找到匹配影片。','No matching films.');
   for(const film of data.items){const row=el('div',null,'ws-row'),info=el('div'),title=el('strong',film.title||film.originalTitle);info.append(title,el('small',[film.originalTitle,film.year].filter(Boolean).join(' · ')));const p=picture(film.posterPath,'w185','');p.style.maxWidth='58px';row.append(p,info,ctx.btn(tr('查看','View'),()=>inspect(film.id)));results.append(row)}prev.disabled=page<=1;next.disabled=page>=total;
  }catch(e){if(active()&&ticket===revision)state.textContent=e.message}finally{if(active()&&ticket===revision)submit.disabled=false}
 }
 async function inspect(id){
  if(!active())return;const ticket=++revision;clearDetail();submit.disabled=false;state.textContent=tr('读取影片资料…','Loading film details…');
  try{const data=await call({action:'detail',id});if(!active()||ticket!==revision)return;selected=data.movie;poster=selected.posterPath||selected.posters?.[0]||null;backdrop=selected.backdropPath||selected.backdrops?.[0]||null;renderDetail();state.textContent=tr('已取得电影资料，可选择展示图片。','Film details loaded. Choose artwork.')}
  catch(e){if(active()&&ticket===revision)state.textContent=e.message}
 }
 function renderDetail(){if(!selected||!active())return;const f=selected;detail.hidden=false;detail.replaceChildren();detail.append(el('h3',f.title||f.originalTitle),el('p',[f.year,f.directors?.join(' / '),f.runtime?f.runtime+' min':null].filter(Boolean).join(' · '),'ws-meta'),el('p',f.overview||''));
  const preview=el('div');preview.style.cssText='display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:12px;align-items:start';const left=el('div'),right=el('div');left.append(el('p',tr('档案海报','Archive poster'),'ws-meta'),picture(poster,'w342',f.title));right.append(el('p',tr('银幕横幅','Screen backdrop'),'ws-meta'),picture(backdrop,'w780',f.title));preview.append(left,right);detail.append(preview);
  function choices(label,paths,chosen,set){const box=el('div');box.append(el('p',label,'ws-meta'));const list=el('div',null,'ws-actions');list.style.cssText='display:flex;gap:8px;overflow:auto;flex-wrap:nowrap;padding:4px';for(const p of [...new Set(paths.filter(Boolean))]){const b=ctx.btn('',()=>{set(p);renderDetail()});b.type='button';b.setAttribute('aria-label',label+' '+(paths.indexOf(p)+1));b.setAttribute('aria-pressed',String(p===chosen));b.style.cssText='flex:0 0 82px;padding:4px;min-height:44px;border:1px solid '+(p===chosen?'currentColor':'var(--line)');b.append(picture(p,'w185',''));list.append(b)}box.append(list);detail.append(box)}
  choices(tr('选择海报','Choose poster'),[f.posterPath,...(f.posters||[])],poster,p=>poster=p);
  choices(tr('选择银幕画面','Choose backdrop'),[f.backdropPath,...(f.backdrops||[])],backdrop,p=>backdrop=p);
  const form=el('form',null,'ws-form');const mark=ctx.field(form,tr('收藏状态','Mark'),'select');for(const [v,label] of [['none',tr('仅收藏','Collect only')],['wish',tr('想看','Watchlist')],['seen',tr('看过','Watched')]])ctx.option(mark,v,label);const visibility=ctx.field(form,tr('可见范围（仅首次收藏）','Visibility (first import)'),'select');for(const [v,label] of [['public',tr('公开','Public')],['private',tr('仅自己','Only me')],['friends',tr('好友（暂仅自己可见）','Friends (owner only for now)')]])ctx.option(visibility,v,label);const favorite=ctx.field(form,tr('精选','Favorite'),'input',{type:'checkbox'});const save=el('button',tr('保存影片','Save film'),'ws-btn ws-primary');save.type='submit';form.append(el('p',tr('重复导入仅更新影片资料和图片，不修改原收藏状态。','Re-import updates metadata and images only, preserving the existing mark.'),'ws-meta'),save);detail.append(form);
  form.onsubmit=async e=>{e.preventDefault();if(!active()||save.disabled||selected!==f)return;save.disabled=true;const ticket=revision;const chosen={tmdb_id:f.id,title:f.title||f.originalTitle,original_title:f.originalTitle||'',release_year:f.year,runtime_minutes:f.runtime,directors:f.directors||[],genres:f.genres||[],overview:f.overview||'',poster_path:poster,backdrop_path:backdrop};const vis=visibility.value,kind=mark.value,fav=favorite.checked;try{if(vis==='public'&&!await ctx.askConfirm(tr('公开收藏这部影片？','Publish this film?'),tr('新收藏会对所有访客可见；已有收藏的可见范围不变。','New marks are public; existing visibility is preserved.'),tr('确认保存','Confirm save'),false))return;if(!active()||ticket!==revision||!form.isConnected)return;if(!await ctx.verify())throw Error(tr('站长验证失效，请重新登录。','Owner verification expired.'));if(!active()||ticket!==revision||!form.isConnected)return;const {data,error}=await ctx.db.rpc('ws_collection_import',{p_film:chosen,p_mark:kind,p_favorite:fav,p_visibility:vis});if(error||data!==f.id)throw Error(tr('保存失败，请检查收藏服务。','Save failed. Check Collection service.'));document.dispatchEvent(new Event('ws-collection-saved'));if(active()&&ticket===revision){state.textContent=tr('影片已保存。','Film saved.');ctx.toast(tr('影片已保存。','Film saved.'),'success',ctx.dialog)}}catch(err){if(active()&&ticket===revision)state.textContent=err.message}finally{save.disabled=false}};
 }
 form.addEventListener('submit',e=>{e.preventDefault();query=q.value.trim();if(query)void search(1)});
}
m.collectionStudio=Object.freeze({mount});
})();