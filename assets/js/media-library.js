/* Stage 2: media-library. Explicit dependency accessors keep runtime state private. */
(()=>{'use strict';
window.WhistlingSnowModules.media_library=function(ctx){
function clearMedia(){if(ctx.mediaPreview.open)ctx.mediaPreview.close();ctx.mediaPreview.replaceChildren();for(const u of ctx.mediaUrls)ctx.URL_revoke(u);ctx.mediaUrls.clear()}

async function mediaLibrary(panel,token){
  const active=()=>ctx.owner&&ctx.dialog.open&&token===ctx.studioRun;
  const bucket=ctx.db.storage.from(ctx.MEDIA_BUCKET);
  const upload=panel(ctx.tr('上传图片','Upload an image')),form=ctx.el('form',null,'ws-form');
  const pickerLabel=ctx.el('label',null,'ws-file-label'),picker=ctx.el('span',null,'ws-file-picker'),file=ctx.el('input'),fileName=ctx.el('span',ctx.tr('尚未选择文件','No file selected'),'ws-file-name');
  file.type='file';file.accept='image/jpeg,image/png,image/webp';file.required=true;file.setAttribute('aria-label',ctx.tr('选择图片','Choose an image'));file.setAttribute('aria-describedby','ws-file-name');fileName.id='ws-file-name';fileName.setAttribute('aria-live','polite');
  picker.append(ctx.el('span',ctx.tr('＋ 选择图片','＋ Choose image'),'ws-file-action'),fileName,file);pickerLabel.append(ctx.el('span',ctx.tr('图片文件','Image file')),picker);form.append(pickerLabel);
  const syncFile=()=>{const selected=file.files[0];fileName.textContent=selected?selected.name+' · '+ctx.mediaSize(selected.size):ctx.tr('尚未选择文件','No file selected')};file.addEventListener('change',syncFile);
  const caption=ctx.field(form,ctx.tr('备注（可选，仅自己可见）','Caption (optional, private)'),'input',{maxlength:500,placeholder:ctx.tr('给这张照片留一点记忆','A note about this photograph')});
  form.append(ctx.el('p',ctx.tr('JPEG / PNG / WebP · 原图 ≤30 MB · 自动压缩至最长边 2048 px、最多 5 MB。仅保存压缩后的静态图片，不保留原图与 EXIF。','JPEG / PNG / WebP · Source ≤30 MB · Resized to 2048 px maximum edge and at most 5 MB. Only the compressed still image is stored, without original EXIF.'),'ws-meta'));
  const submit=ctx.el('button',ctx.tr('上传至私人图库','Upload to private library'),'ws-btn ws-primary');submit.type='submit';form.append(submit);upload.append(form);
  const p=panel(ctx.tr('全部媒体','All media')),bar=ctx.el('div',null,'ws-media-toolbar'),summary=ctx.el('span','','ws-meta'),grid=ctx.el('div',null,'ws-media-grid'),paging=ctx.el('div',null,'ws-actions');let offset=0,drawRun=0,busy=false,selecting=false,pageRows=[];const chosen=new Set();
  const prev=ctx.btn(ctx.tr('上一页','Previous'),()=>{if(busy)return;offset=Math.max(0,offset-ctx.MEDIA_PAGE_SIZE);load()}),next=ctx.btn(ctx.tr('下一页','Next'),()=>{if(busy)return;offset+=ctx.MEDIA_PAGE_SIZE;load()});prev.disabled=next.disabled=true;
  const selectMode=ctx.btn(ctx.tr('选择','Select'),()=>{if(busy)return;selecting=!selecting;chosen.clear();syncSelection()});const all=ctx.btn(ctx.tr('全选本页','Select page'),()=>{if(busy)return;const every=pageRows.length&&pageRows.every(x=>chosen.has(x.id));for(const x of pageRows)every?chosen.delete(x.id):chosen.add(x.id);syncSelection()});const bulk=ctx.btn('',()=>deleteRows(pageRows.filter(x=>chosen.has(x.id))));bulk.classList.add('ws-danger');function syncSelection(){selectMode.textContent=selecting?ctx.tr('取消选择','Cancel selection'):ctx.tr('选择','Select');all.hidden=bulk.hidden=!selecting;all.disabled=busy||!pageRows.length;bulk.disabled=busy||!chosen.size;bulk.textContent=ctx.tr('删除 '+chosen.size+' 张','Delete '+chosen.size);all.textContent=pageRows.length&&pageRows.every(x=>chosen.has(x.id))?ctx.tr('取消全选','Clear page'):ctx.tr('全选本页','Select page');for(const c of grid.querySelectorAll('[data-media-id]')){const b=c.querySelector('.ws-media-select');if(b){b.hidden=!selecting;b.checked=chosen.has(c.dataset.mediaId);b.disabled=busy}c.classList.toggle('ws-media-selected',selecting&&chosen.has(c.dataset.mediaId));const del=c.querySelector('.ws-media-actions button');if(del)del.hidden=selecting}}const refresh=ctx.btn(ctx.tr('刷新','Refresh'),()=>{if(!busy)load()});bar.append(summary,selectMode,all,bulk,refresh);syncSelection();paging.append(prev,next);p.append(bar,grid,paging);
  async function deleteRows(rows){if(busy||!active()||!rows.length)return;const n=rows.length;if(!await ctx.askConfirm(ctx.tr('永久删除 '+n+' 张图片？','Delete '+n+' images permanently?'),ctx.tr('已关联文章或草稿的图片会跳过。删除无法撤销。','Attached images and drafts are protected. Deletion cannot be undone.'),ctx.tr('确认删除','Delete')))return;if(busy||!active())return;busy=true;ctx.studioBusy++;submit.disabled=selectMode.disabled=prev.disabled=next.disabled=refresh.disabled=true;syncSelection();let deleted=0,skipped=0,failed=0;try{if(!await ctx.verify())throw Error(ctx.tr('管理员权限已失效。','Owner verification expired.'));for(const row of rows){if(!active())break;try{const a=await ctx.db.rpc('ws_media_reserve_delete',{p_media_id:row.id});if(a.error)throw a.error;if(a.data?.status==='linked'||a.data?.status==='upload_pending'){skipped++;continue}if(a.data?.status==='missing'){deleted++;continue}if(a.data?.status!=='reserved'||a.data.object_path!==row.object_path)throw Error('Reservation not confirmed');if(!active())break;const r=await bucket.remove([a.data.object_path]);if(r.error)throw r.error;const f=await ctx.db.rpc('ws_media_finish_delete',{p_media_id:row.id});if(f.error||!['deleted','missing'].includes(f.data?.status))throw f.error||Error('Deletion not confirmed');deleted++}catch{failed++}}if(active()){ctx.status(ctx.tr('已删除 '+deleted+' · 跳过 '+skipped+' · 失败 '+failed+'（可重试）','Deleted '+deleted+' · Skipped '+skipped+' · Failed '+failed+' (retry available)'),failed?'error':'success');chosen.clear();selecting=false;await load()}}catch(e){if(active())ctx.status(ctx.mediaError(e),'error')}finally{busy=false;ctx.studioBusy--;submit.disabled=selectMode.disabled=refresh.disabled=false;syncSelection()}}
  function preview(row,url){if(!active()||!ctx.mediaUrls.has(url))return;ctx.mediaPreview.replaceChildren();const head=ctx.el('div',null,'ws-head');head.append(ctx.el('h2',row.original_name||ctx.tr('图片预览','Image preview')),ctx.btn(ctx.tr('关闭','Close'),()=>ctx.mediaPreview.close()));const img=ctx.el('img');img.src=url;img.alt=row.caption||row.original_name||'';ctx.mediaPreview.append(head,img,ctx.el('p',row.caption||'','ws-media-caption'),ctx.el('p',`${row.width} × ${row.height} · ${ctx.mediaSize(row.size_bytes)}`,'ws-meta'));if(!ctx.mediaPreview.open)ctx.mediaPreview.showModal()}
  async function load(){
    const run=++drawRun;pageRows=[];chosen.clear();clearMedia();if(!active())return;prev.disabled=next.disabled=true;summary.textContent=ctx.tr('加载中…','Loading…');grid.replaceChildren();
    try{
      const {data,error,count}=await ctx.db.from('media_assets').select('*',{count:'exact'}).order('created_at',{ascending:false}).order('id',{ascending:false}).range(offset,offset+ctx.MEDIA_PAGE_SIZE-1);
      if(error)throw error;if(!active()||run!==drawRun)return;
      if(!data.length&&offset>0){offset=Math.max(0,offset-ctx.MEDIA_PAGE_SIZE);return load()}
      pageRows=data;syncSelection();summary.textContent=ctx.tr(`共 ${count??data.length} 张 · 仅自己可见`,` ${count??data.length} images · Only me`);prev.disabled=offset===0;next.disabled=count==null?data.length<ctx.MEDIA_PAGE_SIZE:offset+ctx.MEDIA_PAGE_SIZE>=count;
      if(!data.length){grid.append(ctx.el('p',ctx.tr('图库还是空的。上传第一张照片吧。','Your library is empty. Add a photograph.'),'ws-empty'));return}
      const jobs=[];
      for(const row of data){
        const card=ctx.el('article',null,'ws-media-card'),visual=ctx.el('button',ctx.tr('加载图片…','Loading image…'),'ws-media-thumb');visual.type='button';visual.disabled=true;visual.setAttribute('aria-label',ctx.tr('预览图片','Preview image'));
        const details=ctx.el('div',null,'ws-media-details');details.append(ctx.el('strong',row.original_name||ctx.tr('未命名','Untitled')),ctx.el('small',`${row.width} × ${row.height} · ${ctx.mediaSize(row.size_bytes)}`));if(row.caption)details.append(ctx.el('p',row.caption));
        const remove=ctx.btn(row.deletion_pending_at?ctx.tr('重试删除','Retry deletion'):ctx.tr('删除','Delete'),()=>deleteRows([row]));
        const actions=ctx.el('div',null,'ws-media-actions');actions.append(remove);card.dataset.mediaId=row.id;const tick=ctx.el('input');tick.type='checkbox';tick.className='ws-media-select';tick.setAttribute('aria-label',ctx.tr('选择图片','Select image')+' '+(row.original_name||''));tick.onchange=()=>{tick.checked?chosen.add(row.id):chosen.delete(row.id);syncSelection()};card.append(tick,visual,details,actions);grid.append(card);
        jobs.push(async()=>{try{const {data:blob,error}=await bucket.download(row.object_path);if(error||!blob)throw error||new Error('Missing image');if(!active()||run!==drawRun||!visual.isConnected)return;const url=window.URL.createObjectURL(blob);ctx.mediaUrls.add(url);const img=ctx.el('img');img.alt=row.caption||row.original_name||'';img.src=url;img.addEventListener('error',()=>{visual.replaceChildren(ctx.el('span',ctx.tr('图片无法解码','Image cannot be decoded')));visual.disabled=true;ctx.mediaUrls.delete(url);ctx.URL_revoke(url)},{once:true});visual.replaceChildren(img);visual.disabled=false;visual.onclick=()=>{if(selecting){chosen.has(row.id)?chosen.delete(row.id):chosen.add(row.id);syncSelection()}else preview(row,url)}}catch{if(active()&&run===drawRun&&visual.isConnected)visual.textContent=ctx.tr('文件不可用 · 可删除或刷新','Unavailable · delete or refresh')}});
      }
      syncSelection();
      // Limit simultaneous downloads; no signed URLs and no persistent browser storage.
      let cursor=0;await Promise.all(Array.from({length:Math.min(3,jobs.length)},async()=>{while(active()&&run===drawRun&&cursor<jobs.length)await jobs[cursor++]()}));
    }catch(e){if(active()&&run===drawRun){summary.textContent=ctx.tr('加载失败','Load failed');ctx.status(ctx.mediaError(e))}}
  }
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(busy||!active()||!file.files[0])return;busy=true;submit.disabled=true;const source=file.files[0],note=caption.value.trim();let id=null,path=null,metadataAttempted=false;
    try{
      ctx.status(ctx.tr('正在压缩图片…','Compressing image…'));const {blob,width,height}=await ctx.compressMedia(source);if(!active())return;
      if(!await ctx.verify())throw new Error(ctx.tr('管理员权限已失效。','Owner verification expired.'));if(!active())return;
      id=crypto.randomUUID();const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[blob.type];path=`${id}.${ext}`;
      // Reserve the metadata first so a failed/interrupted upload remains discoverable and removable.
      metadataAttempted=true;const record=await ctx.db.from('media_assets').insert({id,object_path:path,original_name:source.name.slice(0,500),mime_type:blob.type,size_bytes:blob.size,width,height,caption:note}).select('id').single();if(record.error||!record.data)throw record.error||new Error('Metadata insert failed');
      if(active())ctx.status(ctx.tr('正在上传压缩图片…','Uploading compressed image…'));
      const result=await bucket.upload(path,blob,{contentType:blob.type,cacheControl:'0',upsert:false});if(result.error)throw result.error;
      if(active()){form.reset();syncFile();offset=0;ctx.status(ctx.tr(`上传成功：${ctx.mediaSize(source.size)} → ${ctx.mediaSize(blob.size)}。`,`Uploaded: ${ctx.mediaSize(source.size)} → ${ctx.mediaSize(blob.size)}.`),'success');await load()}
    }catch(e){if(active()){ctx.status(ctx.tr('上传未完成：','Upload incomplete: ')+ctx.mediaError(e)+(metadataAttempted?ctx.tr('\n可能已留下媒体记录。刷新后可核实并删除，不要重复上传同一文件前忽略该记录。','\nA metadata record may remain. Refresh to verify and delete it before retrying.'):'') );if(metadataAttempted){offset=0;await load()}}}finally{busy=false;submit.disabled=false}
  });
  await load();
}
return Object.freeze({clearMedia,mediaLibrary});
};
})();
