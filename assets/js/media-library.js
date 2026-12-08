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
  const p=panel(ctx.tr('全部媒体','All media')),bar=ctx.el('div',null,'ws-media-toolbar'),summary=ctx.el('span','','ws-meta'),grid=ctx.el('div',null,'ws-media-grid'),paging=ctx.el('div',null,'ws-actions');let offset=0,drawRun=0,busy=false;
  const prev=ctx.btn(ctx.tr('上一页','Previous'),()=>{offset=Math.max(0,offset-ctx.MEDIA_PAGE_SIZE);load()}),next=ctx.btn(ctx.tr('下一页','Next'),()=>{offset+=ctx.MEDIA_PAGE_SIZE;load()});prev.disabled=next.disabled=true;
  bar.append(summary,ctx.btn(ctx.tr('刷新','Refresh'),()=>load()));paging.append(prev,next);p.append(bar,grid,paging);
  function preview(row,url){if(!active()||!ctx.mediaUrls.has(url))return;ctx.mediaPreview.replaceChildren();const head=ctx.el('div',null,'ws-head');head.append(ctx.el('h2',row.original_name||ctx.tr('图片预览','Image preview')),ctx.btn(ctx.tr('关闭','Close'),()=>ctx.mediaPreview.close()));const img=ctx.el('img');img.src=url;img.alt=row.caption||row.original_name||'';ctx.mediaPreview.append(head,img,ctx.el('p',row.caption||'','ws-media-caption'),ctx.el('p',`${row.width} × ${row.height} · ${ctx.mediaSize(row.size_bytes)}`,'ws-meta'));if(!ctx.mediaPreview.open)ctx.mediaPreview.showModal()}
  async function load(){
    const run=++drawRun;clearMedia();if(!active())return;prev.disabled=next.disabled=true;summary.textContent=ctx.tr('加载中…','Loading…');grid.replaceChildren();
    try{
      const {data,error,count}=await ctx.db.from('media_assets').select('*',{count:'exact'}).order('created_at',{ascending:false}).order('id',{ascending:false}).range(offset,offset+ctx.MEDIA_PAGE_SIZE-1);
      if(error)throw error;if(!active()||run!==drawRun)return;
      if(!data.length&&offset>0){offset=Math.max(0,offset-ctx.MEDIA_PAGE_SIZE);return load()}
      summary.textContent=ctx.tr(`共 ${count??data.length} 张 · 仅自己可见`,` ${count??data.length} images · Only me`);prev.disabled=offset===0;next.disabled=count==null?data.length<ctx.MEDIA_PAGE_SIZE:offset+ctx.MEDIA_PAGE_SIZE>=count;
      if(!data.length){grid.append(ctx.el('p',ctx.tr('图库还是空的。上传第一张照片吧。','Your library is empty. Add a photograph.'),'ws-empty'));return}
      const jobs=[];
      for(const row of data){
        const card=ctx.el('article',null,'ws-media-card'),visual=ctx.el('button',ctx.tr('加载图片…','Loading image…'),'ws-media-thumb');visual.type='button';visual.disabled=true;visual.setAttribute('aria-label',ctx.tr('预览图片','Preview image'));
        const details=ctx.el('div',null,'ws-media-details');details.append(ctx.el('strong',row.original_name||ctx.tr('未命名','Untitled')),ctx.el('small',`${row.width} × ${row.height} · ${ctx.mediaSize(row.size_bytes)}`));if(row.caption)details.append(ctx.el('p',row.caption));
        const remove=ctx.btn(ctx.tr('删除','Delete'),async()=>{
          if(busy||!active()||!await ctx.askConfirm(ctx.tr('删除这张图片？','Delete this image?'),ctx.tr('图片及其记录将被永久删除，无法撤销。','The image and its record will be permanently deleted. This cannot be undone.'),ctx.tr('确认删除','Delete image')))return;if(busy||!active()||!card.isConnected)return;busy=true;remove.disabled=true;submit.disabled=true;
          try{if(!await ctx.verify())throw new Error(ctx.tr('管理员权限已失效。','Owner verification expired.'));const linked=await ctx.db.from('post_media').select('post_id').eq('media_id',row.id).limit(1);if(linked.error)throw linked.error;if(linked.data.length)throw new Error(ctx.tr('这张图片已关联记录，请先在记录中移除它。','This image is attached to an entry. Remove the attachment first.'));
            const result=await bucket.remove([row.object_path]);if(result.error)throw result.error;
            // Storage DELETE can return an empty list for an absent object. Confirm absence before deleting metadata.
            const check=await bucket.list('',{search:row.object_path,limit:100});if(check.error)throw check.error;if(check.data.some(x=>x.name===row.object_path))throw new Error(ctx.tr('图片仍存在，已保留记录。','Object still exists; metadata retained.'));
            const {data,error}=await ctx.db.from('media_assets').delete().eq('id',row.id).select('id').single();if(error||!data)throw error||new Error('Metadata deletion failed');if(active()){ctx.status(ctx.tr('图片已删除。','Image deleted.'),'success');await load()}
          }catch(e){if(active())ctx.status(ctx.tr('删除未完成，可重试：','Deletion incomplete; retry: ')+ctx.mediaError(e),'error')}finally{busy=false;remove.disabled=false;submit.disabled=false}
        });
        const actions=ctx.el('div',null,'ws-media-actions');actions.append(remove);card.append(visual,details,actions);grid.append(card);
        jobs.push(async()=>{try{const {data:blob,error}=await bucket.download(row.object_path);if(error||!blob)throw error||new Error('Missing image');if(!active()||run!==drawRun||!visual.isConnected)return;const url=window.URL.createObjectURL(blob);ctx.mediaUrls.add(url);const img=ctx.el('img');img.alt=row.caption||row.original_name||'';img.src=url;img.addEventListener('error',()=>{visual.replaceChildren(ctx.el('span',ctx.tr('图片无法解码','Image cannot be decoded')));visual.disabled=true;ctx.mediaUrls.delete(url);ctx.URL_revoke(url)},{once:true});visual.replaceChildren(img);visual.disabled=false;visual.onclick=()=>preview(row,url)}catch{if(active()&&run===drawRun&&visual.isConnected)visual.textContent=ctx.tr('文件不可用 · 可删除或刷新','Unavailable · delete or refresh')}});
      }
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
