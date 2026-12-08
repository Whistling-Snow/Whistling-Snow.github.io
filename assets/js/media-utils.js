/* V0.8.0 architecture stage 1 — behavior-preserving extraction. */
(()=>{'use strict';
 window.WhistlingSnowModules.media_utils=({tr,MEDIA_MAX_BYTES})=>{
function URL_revoke(u){window.URL.revokeObjectURL(u)}
function mediaSize(n){return n>=1048576?(n/1048576).toFixed(2)+' MB':Math.ceil(n/1024)+' KB'}
function mediaError(e){return e?.message||String(e||'Error')}
async function compressMedia(file){
  if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error(tr('仅支持 JPEG、PNG、WebP 图片。','Only JPEG, PNG and WebP are supported.'));
  if(!file.size||file.size>30*1024*1024)throw new Error(tr('原图须小于或等于 30 MB。','Source image must be at most 30 MB.'));
  const src=window.URL.createObjectURL(file),im=new Image(),canvas=document.createElement('canvas');
  try{
    im.src=src;await im.decode();if(!im.naturalWidth||!im.naturalHeight||im.naturalWidth*im.naturalHeight>40000000)throw new Error(tr('图片尺寸过大或无效（最多 4000 万像素）。','Invalid image or more than 40 megapixels.'));
    const scale=Math.min(1,2048/Math.max(im.naturalWidth,im.naturalHeight));let w=Math.max(1,Math.round(im.naturalWidth*scale)),h=Math.max(1,Math.round(im.naturalHeight*scale));
    const type=file.type==='image/jpeg'?'image/jpeg':'image/webp';
    for(let attempt=0;attempt<5;attempt++){
      canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Canvas unavailable');ctx.drawImage(im,0,0,w,h);
      for(const quality of [.88,.76,.62]){
        const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Image encoding failed')),type,quality));
        if(blob.size<=MEDIA_MAX_BYTES&&['image/jpeg','image/png','image/webp'].includes(blob.type))return {blob,width:w,height:h};
      }
      w=Math.max(1,Math.round(w*.75));h=Math.max(1,Math.round(h*.75));
    }
    throw new Error(tr('压缩后仍超过 5 MB。','Compressed image still exceeds 5 MB.'));
  }finally{URL_revoke(src);canvas.width=canvas.height=0;im.removeAttribute('src')}
}

return {URL_revoke,mediaSize,mediaError,compressMedia};
};
})();
