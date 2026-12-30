
(()=>{'use strict';
const modules=window.WhistlingSnowModules;
const identity=modules.identityBootstrap;delete modules.identityBootstrap;
let comments=null,privateLetters=null,privateBadge=null,ownerUid=null;
// Module factories close over only their explicitly listed dependencies.
const {btn,status,askConfirm,header,addStatus,show,field,option,toast}=modules.ui(Object.freeze({
 get cancelConfirmation(){return cancelConfirmation},set cancelConfirmation(value){cancelConfirmation=value},
 get dialog(){return dialog},
 get el(){return el},
 get owner(){return owner},set owner(value){if(owner!==value){comments?.clear();privateLetters?.clear();privateBadge?.clear();}owner=value},
 get studioRun(){return studioRun},set studioRun(value){studioRun=value},
 get tr(){return tr}
}));
const {verify,checkSession,authBusy,openStudio,loginScreen,signOut,rememberGuest,guestMessage,leaveGuest,checkGuest,guestFrame,guestLogin,guestManage,openGuest,revalidateGuest,purgeRestricted,setView}=modules.auth(Object.freeze({
 get privateLetters(){return privateLetters},
 get addStatus(){return addStatus},
 get authRun(){return authRun},set authRun(value){authRun=value},
 get identityRevision(){return identity?.revision},
 get identityCheck(){return identity?.check},
 get identityCurrent(){return identity?.current},
 get identityMatches(){return identity?.matches},
 get btn(){return btn},
 get cancelConfirmation(){return cancelConfirmation},set cancelConfirmation(value){cancelConfirmation=value},
 get clearMedia(){return clearMedia},
 get clearPublicPhotos(){return clearPublicPhotos},
 get current(){return current},set current(value){current=value},
 get db(){return db},
 get dialog(){return dialog},
 get el(){return el},
 get ensureSnowFooter(){return ensureSnowFooter},
 get field(){return field},
 get footer(){return footer},
 get generation(){return generation},set generation(value){generation=value},
 get GUEST_STORE(){return GUEST_STORE},
 get guestActive(){return guestActive},set guestActive(value){if(guestActive!==value){comments?.clear();privateLetters?.clear();privateBadge?.clear();}guestActive=value},
 get guestAttempt(){return guestAttempt},set guestAttempt(value){guestAttempt=value},
 get guestData(){return guestData},set guestData(value){guestData=value},
 get guestDialog(){return guestDialog},
 get guestEpoch(){return guestEpoch},set guestEpoch(value){guestEpoch=value},
 get guestRequest(){return guestRequest},set guestRequest(value){guestRequest=value},
 get guestToken(){return guestToken},set guestToken(value){if(guestToken!==value){comments?.clear();privateLetters?.clear();privateBadge?.clear();}guestToken=value},
 get header(){return header},
 get historyOffset(){return historyOffset},set historyOffset(value){historyOffset=value},
 get likesDialog(){return likesDialog},
 get main(){return main},
 get myLikes(){return myLikes},
 get owner(){return owner},set owner(value){if(owner!==value){comments?.clear();privateLetters?.clear();privateBadge?.clear();}owner=value},
 get refreshPublic(){return refreshPublic},
 get refreshUnread(){return refreshUnread},
 get show(){return show},
 get status(){return status},
 get studio(){return studio},
 get studioRun(){return studioRun},set studioRun(value){studioRun=value},
 get toast(){return toast},
 get tr(){return tr},
 get updateGuestLink(){return updateGuestLink},
 get updateIdentity(){return updateIdentity},
 get updateOwnerLink(){return updateOwnerLink},
 get viewMode(){return viewMode},set viewMode(value){if(viewMode!==value){comments?.clear();privateLetters?.clear();privateBadge?.clear();}viewMode=value}
}));
const {makeNav,studio,openPage,openCollectionQuick}=modules.studio(Object.freeze({
 get viewMode(){return viewMode},
 get setView(){return setView},
 get comments(){return comments},
 get openPostDetail(){return openPostDetail},
 get askConfirm(){return askConfirm},
 get attachComposer(){return attachComposer},
 get btn(){return btn},
 get cancelConfirmation(){return cancelConfirmation},set cancelConfirmation(value){cancelConfirmation=value},
 get clearMedia(){return clearMedia},
 get composerSnapshot(){return composerSnapshot},set composerSnapshot(value){composerSnapshot=value},
 get current(){return current},set current(value){current=value},
 get db(){return db},
 get dialog(){return dialog},
 get el(){return el},
 get field(){return field},
 get inbox(){return inbox},
 get invitations(){return invitations},
 get loginScreen(){return loginScreen},
 get mediaLibrary(){return mediaLibrary},
 get option(){return option},
 get owner(){return owner},set owner(value){if(owner!==value){comments?.clear();privateLetters?.clear();privateBadge?.clear();}owner=value},
 get ownerLikes(){return ownerLikes},
 get refreshPublic(){return refreshPublic},
 get show(){return show},
 get signOut(){return signOut},
 get stateLabel(){return stateLabel},
 get status(){return status},
 get studioBusy(){return studioBusy},set studioBusy(value){studioBusy=value},
 get studioRun(){return studioRun},set studioRun(value){studioRun=value},
 get toast(){return toast},
 get tr(){return tr},
 get unread(){return unread},
 get verify(){return verify},
 get zh(){return zh}
}));
const {clearMedia,mediaLibrary}=modules.media_library(Object.freeze({
 get studioBusy(){return studioBusy},set studioBusy(value){studioBusy=value},
 get askConfirm(){return askConfirm},
 get btn(){return btn},
 get compressMedia(){return compressMedia},
 get db(){return db},
 get dialog(){return dialog},
 get el(){return el},
 get field(){return field},
 get MEDIA_BUCKET(){return MEDIA_BUCKET},
 get MEDIA_PAGE_SIZE(){return MEDIA_PAGE_SIZE},
 get mediaError(){return mediaError},
 get mediaPreview(){return mediaPreview},
 get mediaSize(){return mediaSize},
 get mediaUrls(){return mediaUrls},
 get owner(){return owner},set owner(value){if(owner!==value){comments?.clear();privateLetters?.clear();privateBadge?.clear();}owner=value},
 get status(){return status},
 get studioRun(){return studioRun},set studioRun(value){studioRun=value},
 get tr(){return tr},
 get URL_revoke(){return URL_revoke},
 get verify(){return verify}
}));
const {attachComposer}=modules.attachments(Object.freeze({
 get bindDrag(){return bindDrag},
 get btn(){return btn},
 get compressMedia(){return compressMedia},
 get db(){return db},
 get dialog(){return dialog},
 get el(){return el},
 get MEDIA_BUCKET(){return MEDIA_BUCKET},
 get mediaError(){return mediaError},
 get mediaUrls(){return mediaUrls},
 get owner(){return owner},set owner(value){if(owner!==value){comments?.clear();privateLetters?.clear();privateBadge?.clear();}owner=value},
 get studioBusy(){return studioBusy},set studioBusy(value){studioBusy=value},
 get studioRun(){return studioRun},set studioRun(value){studioRun=value},
 get tr(){return tr},
 get URL_revoke(){return URL_revoke},
 get verify(){return verify}
}));
const {clearPublicPhotos,photoFetch,queuePublicPhotos,pumpPhotos}=modules.journal_media(Object.freeze({
 get db(){return db},
 get el(){return el},
 get guestActive(){return guestActive},set guestActive(value){if(guestActive!==value){comments?.clear();privateLetters?.clear();privateBadge?.clear();}guestActive=value},
 get guestToken(){return guestToken},set guestToken(value){if(guestToken!==value){comments?.clear();privateLetters?.clear();privateBadge?.clear();}guestToken=value},
 get KEY(){return KEY},
 get MEDIA_BUCKET(){return MEDIA_BUCKET},
 get openGallery(){return openGallery},
 get owner(){return owner},set owner(value){if(owner!==value){comments?.clear();privateLetters?.clear();privateBadge?.clear();}owner=value},
 get photoAbort(){return photoAbort},set photoAbort(value){photoAbort=value},
 get closePostDetail(){return closePostDetail},
 get photoEpoch(){return photoEpoch},set photoEpoch(value){photoEpoch=value},
 get photoQueue(){return photoQueue},set photoQueue(value){photoQueue=value},
 get photoUrls(){return photoUrls},
 get photoWorkers(){return photoWorkers},set photoWorkers(value){photoWorkers=value},
 get publicPreview(){return publicPreview},
 get tr(){return tr},
 get URL(){return URL},
 get URL_revoke(){return URL_revoke},
 get viewMode(){return viewMode},set viewMode(value){if(viewMode!==value){comments?.clear();privateLetters?.clear();privateBadge?.clear();}viewMode=value}
}));
const {relocalizePostDetail,renderPost,refreshPublic,visiblePostQuery,openPostDetail,closePostDetail,renderLikeRow,releasePostPhotos}=modules.journal(Object.freeze({
 get comments(){return comments},
 get analytics(){return analytics},
 get guestToken(){return guestToken},
 get guestEpoch(){return guestEpoch},
 get ownerUid(){return ownerUid},
 get publicPreview(){return publicPreview},
 get photoUrls(){return photoUrls},
 get URL_revoke(){return URL_revoke},
 get attachReactions(){return attachReactions},
 get catLabel(){return catLabel},
 get checkGuest(){return checkGuest},
 get clearPublicPhotos(){return clearPublicPhotos},
 get db(){return db},
 get el(){return el},
 get generation(){return generation},set generation(value){generation=value},
 get guestActive(){return guestActive},set guestActive(value){if(guestActive!==value){comments?.clear();privateLetters?.clear();privateBadge?.clear();}guestActive=value},
 get guestData(){return guestData},set guestData(value){guestData=value},
 get main(){return main},
 get owner(){return owner},set owner(value){if(owner!==value){comments?.clear();privateLetters?.clear();privateBadge?.clear();}owner=value},
 get queuePublicPhotos(){return queuePublicPhotos},
 get tr(){return tr},
 get viewMode(){return viewMode},set viewMode(value){if(viewMode!==value){comments?.clear();privateLetters?.clear();privateBadge?.clear();}viewMode=value},
 get zh(){return zh}
}));
const {invitations,updateIdentity,updateOwnerLink,updateGuestLink,toggleIdentity,myLikes}=modules.friends(Object.freeze({
 get letterUnread(){return privateBadge?.sync('letters')||0},
 get commentUnread(){return privateBadge?.sync('comments')||0},
 get comments(){return comments},
 get privateLetters(){return privateLetters},
 get askConfirm(){return askConfirm},
 get btn(){return btn},
 get call(){return call},
 get db(){return db},
 get dialog(){return dialog},
 get el(){return el},
 get ensureSnowFooter(){return ensureSnowFooter},
 get field(){return field},
 get footer(){return footer},
 get guestActive(){return guestActive},set guestActive(value){if(guestActive!==value){comments?.clear();privateLetters?.clear();privateBadge?.clear();}guestActive=value},
 get guestDialog(){return guestDialog},
 get guestFrame(){return guestFrame},
 get guestToken(){return guestToken},set guestToken(value){if(guestToken!==value){comments?.clear();privateLetters?.clear();privateBadge?.clear();}guestToken=value},
 get historyOffset(){return historyOffset},set historyOffset(value){historyOffset=value},
 get leaveGuest(){return leaveGuest},
 get openPage(){return openPage},
 get notes(){return notes},
 get owner(){return owner},set owner(value){if(owner!==value){comments?.clear();privateLetters?.clear();privateBadge?.clear();}owner=value},
 get publicPreview(){return publicPreview},
 get renderPost(){return renderPost},
 get renderLikeRow(){return renderLikeRow},
 get closePostDetail(){return closePostDetail},
 get releasePostPhotos(){return releasePostPhotos},
 get setView(){return setView},
 get signOut(){return signOut},
 get status(){return status},
 get studioBusy(){return studioBusy},set studioBusy(value){studioBusy=value},
 get studioRun(){return studioRun},set studioRun(value){studioRun=value},
 get tr(){return tr},
 get unread(){return unread},set unread(value){unread=value},
 get viewMode(){return viewMode},set viewMode(value){if(viewMode!==value){comments?.clear();privateLetters?.clear();privateBadge?.clear();}viewMode=value},
 get zh(){return zh}
}));
const {refreshUnread,snowButton,ensureSnowFooter,attachReactions,ownerLikes,inbox}=modules.echoes(Object.freeze({
 get findPrivatePost(){return findPrivatePost},
 get openPostDetail(){return openPostDetail},
 get commentUnread(){return privateBadge?.sync('comments')||0},
 get comments(){return comments},
 get privateLetters(){return privateLetters},
 get btn(){return btn},
 get call(){return call},
 get dialog(){return dialog},
 get el(){return el},
 get footer(){return footer},
 get guestActive(){return guestActive},set guestActive(value){if(guestActive!==value){comments?.clear();privateLetters?.clear();privateBadge?.clear();}guestActive=value},
 get guestToken(){return guestToken},set guestToken(value){if(guestToken!==value){comments?.clear();privateLetters?.clear();privateBadge?.clear();}guestToken=value},
 get KEY(){return KEY},
 get likesDialog(){return likesDialog},
 get owner(){return owner},set owner(value){if(owner!==value){comments?.clear();privateLetters?.clear();privateBadge?.clear();}owner=value},
 get snowAnimation(){return snowAnimation},
 get snowVisitor(){return snowVisitor},
 get status(){return status},
 get studioRun(){return studioRun},set studioRun(value){studioRun=value},
 get toast(){return toast},
 get tr(){return tr},
 get unread(){return unread},set unread(value){unread=value},
 get unreadRun(){return unreadRun},set unreadRun(value){unreadRun=value},
 get updateIdentity(){return updateIdentity},
 get URL(){return URL},
 get viewMode(){return viewMode},set viewMode(value){if(viewMode!==value){comments?.clear();privateLetters?.clear();privateBadge?.clear();}viewMode=value}
}));
const {call}=modules.api(Object.freeze({
 get db(){return db}
}));
const {url:URL,publishableKey:KEY}=modules.config;
const db=identity?.db||null;
const zh=()=>document.documentElement.lang.startsWith('zh'), tr=(a,b)=>zh()?a:b;
const el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!=null)x.textContent=text;if(cls)x.className=cls;return x};
const main=document.getElementById('main'), footer=document.getElementById('footer');
const dialog=el('dialog',null,'ws-dialog');document.body.append(dialog);
let owner=false, current=null, clicks=0,last=0, generation=0, authRun=0;


let cancelConfirmation=null;











const catLabel=c=>({journal:tr('随笔','Essay'),fragment:tr('日常碎片','Fragment'),article:tr('长文','Article')})[c]||c;
const stateLabel=p=>[catLabel(p.category),p.status==='draft'?tr('草稿','Draft'):tr('已发布','Published'),p.visibility==='public'?tr('公开','Public'):p.visibility==='invited'?tr('受邀','Invited'):tr('仅自己','Only me')].join(' · ');
let studioRun=0, composerSnapshot=null, studioBusy=0;



// V0.6.0: owner-only media library. No public or invited media access.
const MEDIA_BUCKET='ws-media', MEDIA_PAGE_SIZE=12, MEDIA_MAX_BYTES=5*1024*1024;
const mediaUrls=new Set();
const mediaPreview=el('dialog',null,'ws-dialog ws-media-preview');document.body.append(mediaPreview);

// URL is also the existing Supabase endpoint constant in this closure.
const {URL_revoke,mediaSize,mediaError,compressMedia}=modules.media_utils({tr,MEDIA_MAX_BYTES});
mediaPreview.addEventListener('close',()=>mediaPreview.replaceChildren());



// V0.6.1 — attachment editor. The database transaction saves associations, not uploaded files.

// Public media is fetched through authorization on each request. Never use signed URLs or persistent image storage.
const publicPreview=el('dialog',null,'ws-dialog ws-public-preview');document.body.append(publicPreview);
const {openGallery}=modules.gallery({el,btn,tr,publicPreview});
document.addEventListener('keydown',e=>{if(publicPreview.open&&publicPreview.wsStep&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();e.stopPropagation();publicPreview.wsStep(e.key==='ArrowLeft'?-1:1)}},true);const photoUrls=new Set();let photoEpoch=0,photoAbort=new AbortController(),photoQueue=[],photoWorkers=0;

publicPreview.addEventListener('close',()=>{publicPreview.replaceChildren();if(publicPreview.wsNavUpdate)publicPreview.removeEventListener('ws-photo-loaded',publicPreview.wsNavUpdate);publicPreview.wsNavUpdate=null;publicPreview.wsStep=null;publicPreview.onclick=null});





// V0.5: one site, two reading permissions. No invited content in local storage.
const guestDialog=el('dialog',null,'ws-dialog ws-guest');document.body.append(guestDialog);
const GUEST_STORE='ws-guest-session-v1';
let guestToken='',guestData=[],guestActive=false,guestEpoch=0,guestRequest=null,guestAttempt=0;
try{guestToken=localStorage.getItem(GUEST_STORE)||''}catch{}










let logoClicks=0,logoLast=0;
document.querySelector('.header .brand .mark').addEventListener('click',e=>{const n=Date.now();logoClicks=n-logoLast>1500?1:logoClicks+1;logoLast=n;if(logoClicks>=3){e.preventDefault();e.stopPropagation();logoClicks=0;openGuest()}});
guestDialog.addEventListener('close',()=>{++guestAttempt;closePostDetail();releasePostPhotos(guestDialog);guestDialog.replaceChildren()});



setInterval(revalidateGuest,30000);window.addEventListener('focus',revalidateGuest);document.addEventListener('visibilitychange',()=>{if(!document.hidden)revalidateGuest()});window.addEventListener('pageshow',e=>{if(e.persisted)refreshPublic()});
window.addEventListener('storage',e=>{if(e.key===GUEST_STORE&&e.newValue!==guestToken){comments?.clear();privateLetters?.clear();privateBadge?.clear();clearPublicPhotos();document.querySelectorAll('.ws-post[data-invited=true]').forEach(x=>x.remove());++guestAttempt;guestEpoch++;guestRequest=null;guestToken=e.newValue||'';guestActive=false;guestData=[];updateGuestLink();if(guestDialog.open)guestDialog.close();refreshPublic()}});



// V0.7.0 / Echoes — role-sensitive interactions and previews.
let viewMode='owner',unread=0,unreadRun=0;







document.addEventListener('click',e=>{if(!e.target.closest('.ws-id-wrap'))for(const p of document.querySelectorAll('.ws-id-wrap .ws-pop')){p.parentElement.firstElementChild.setAttribute('aria-expanded','false');p.remove()}});document.addEventListener('keydown',e=>{if(e.key==='Escape'){const p=document.querySelector('.ws-id-wrap .ws-pop');if(p){p.parentElement.firstElementChild.setAttribute('aria-expanded','false');p.parentElement.firstElementChild.focus();p.remove()}}});
let historyOffset=0;
const {snowVisitor,snowAnimation}=modules.snowfall({el});



const analytics=modules.analytics({db,owner:()=>owner,guest:()=>guestActive?guestToken:null,config:modules.config});
const likesDialog=el('dialog',null,'ws-dialog ws-login');document.body.append(likesDialog);
likesDialog.addEventListener('close',()=>likesDialog.replaceChildren());


const {bindDrag,decorateSelect}=modules.controls({el,btn});
new MutationObserver(()=>{for(const s of dialog.querySelectorAll('select:not([data-ws-custom])'))decorateSelect(s)}).observe(dialog,{childList:true,subtree:true});document.addEventListener('click',e=>{for(const m of document.querySelectorAll('.ws-select-options:not([hidden])'))if(!m.parentElement.contains(e.target)){m.hidden=true;m.previousElementSibling.setAttribute('aria-expanded','false')}});
setInterval(()=>{if(owner)refreshUnread()},20000);window.addEventListener('focus',()=>{if(owner)refreshUnread()});

dialog.addEventListener('close',()=>{cancelConfirmation?.();composerSnapshot=null;clearMedia();++studioRun;dialog.replaceChildren();current=null;dialog.className='ws-dialog'});
footer.addEventListener('click',e=>{if(!e.target.closest('.brand'))return;const now=Date.now();clicks=now-last>1800?1:clicks+1;last=now;if(clicks>=5){e.preventDefault();clicks=0;openStudio()}});
new MutationObserver(()=>{updateOwnerLink();updateGuestLink()}).observe(footer,{childList:true});let lastRenderLang=document.documentElement.lang;new MutationObserver(records=>{if(records.some(r=>r.target===main)){const changed=lastRenderLang!==document.documentElement.lang;lastRenderLang=document.documentElement.lang;refreshPublic(true,changed&&modules.config.commentsEnabled===true)}}).observe(main,{childList:true});
const findPrivatePost=async(id,signal)=>{let q=db.from('posts').select('id,title,content,category,visibility,status,created_at,featured').eq('id',id);if(!owner)q=q.eq('visibility','public').eq('status','published');const {data,error}=await q.maybeSingle().abortSignal(signal);if(error)throw error;if(data)return data;if(!owner&&guestActive){const {data:g,error:e}=await db.rpc('ws_guest_read',{p_token:guestToken}).abortSignal(signal);if(e)throw e;const p=g?.posts?.find(p=>p.id===id);return p?{...p,visibility:'invited',status:'published'}:null}return null};
const notes=modules.notes({el,btn,tr,footer,owner:()=>owner,guest:()=>guestActive?guestToken:null,updateIdentity});
comments=modules.comments({el,tr,owner:()=>owner,guest:()=>guestActive?guestToken:null,mode:()=>viewMode,
 enabled:()=>modules.config.commentsEnabled===true&&!!db,
 request:async(n,args,signal)=>{const {data,error}=await db.rpc(n,args).abortSignal(signal);if(error)throw error;return data},
 catLabel,queueThumb:(p,host)=>queuePublicPhotos(p,host,true),releasePhotos:host=>{for(const n of host.querySelectorAll('.ws-post-photos')){for(const u of n.wsUrls||[]){if(photoUrls.delete(u))URL_revoke(u)}n.wsUrls?.clear()}},
 findPost:findPrivatePost,onRead:()=>{privateBadge?.refresh(true);if(owner)refreshUnread()},openPost:openPostDetail});
// Private letters: enabled only for the configured production origin and existing authenticated identity.
const privateIdentity=()=>{if(!db||modules.config.privateLettersEnabled!==true)return null;if(owner)return viewMode==='owner'&&ownerUid?{kind:'owner',key:ownerUid,token:null}:null;return guestActive?{kind:'friend',key:guestEpoch+':'+guestToken,token:guestToken}:null;};
if(db&&modules.config.privateLettersEnabled===true){
 const privateRpc=async(n,args,signal)=>{const {data,error}=await db.rpc(n,args).abortSignal(signal);if(error)throw error;return data};const reads=modules.lettersAPI.createReadBroker({identity:privateIdentity,rpc:privateRpc});const makeLetterApi=()=>modules.lettersAPI({identity:privateIdentity,rpc:(n,args,signal)=>['ws_corner_profile','ws_corner_messages','ws_letters_list'].includes(n)?reads.read(n,args,signal):privateRpc(n,args,signal)});const letterApi=makeLetterApi(),welcomeApi=makeLetterApi();
 privateBadge=modules.lettersAPI.createUnread({identity:privateIdentity,rpc:(token,signal,fresh)=>fresh?privateRpc('ws_corner_messages',{p_token:token},signal):reads.read('ws_corner_messages',{p_token:token},signal),changed:()=>{updateIdentity()},visible:()=>!document.hidden});
 privateLetters=modules.privateLetters({el,tr,api:letterApi,welcomeApi,identity:privateIdentity,onUnreadChange:()=>privateBadge.refresh(true),findPost:findPrivatePost,openPost:openPostDetail,openComments:kind=>comments.open(kind),openLikes:()=>myLikes(0),openFeedback:()=>notes.openInbox(),openEchoes:()=>openPage('echoes'),leaveGuest,ownerFriends:async()=>(await call('ws_owner_friends')).items||[],deleteArchive:async(id)=>call('ws_letters_archive_delete',{p_thread:id,p_confirm:true})});
 document.addEventListener('ws-language-changed',()=>{updateIdentity();privateLetters.relocalize()});let privateRefreshTimer=null;const cancelPrivateRefresh=()=>{clearTimeout(privateRefreshTimer);privateRefreshTimer=null};const schedulePrivateRefresh=()=>{if(document.hidden||privateRefreshTimer!==null)return;privateRefreshTimer=setTimeout(()=>{privateRefreshTimer=null;if(!document.hidden){void privateLetters.revalidate();void privateBadge.refresh()}},0)};window.addEventListener('focus',schedulePrivateRefresh);document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelPrivateRefresh();else schedulePrivateRefresh()});setInterval(schedulePrivateRefresh,30000);window.addEventListener('pagehide',()=>{cancelPrivateRefresh();privateLetters.clear();privateBadge.clear()});
}
document.addEventListener('ws-edition-changed',()=>{if(location.hash==='#journal')refreshPublic(true,true)});
window.addEventListener('hashchange',()=>{privateLetters?.route();if(modules.config.commentsEnabled){comments.suspendInbox();closePostDetail()}});
document.addEventListener('ws-language-changed',()=>{if(modules.config.commentsEnabled){relocalizePostDetail();comments.relocalize()}});
window.addEventListener('focus',()=>comments.refresh());
document.addEventListener('visibilitychange',()=>{if(document.hidden)comments.suspendInbox();else comments.refresh()});
window.addEventListener('pagehide',()=>{if(modules.config.commentsEnabled){comments.clear();closePostDetail()}});
setInterval(()=>comments.refresh(),30000);
notes.sync();
modules.collectionPublic?.connect({db,main,tr,canEdit:()=>owner&&viewMode==='owner',guest:()=>!owner&&guestActive?guestToken:null,friendPreview:()=>owner&&viewMode==='friend',openQuick:openCollectionQuick});
modules.musicPublic?.connect({db,main,tr,canEdit:()=>owner&&viewMode==='owner',guest:()=>!owner&&guestActive?guestToken:null,friendPreview:()=>owner&&viewMode==='friend'});
ensureSnowFooter();if(db){let authCheckTimer=null,authNeedsRefresh=false,seenRevision=-1;
 identity.subscribe(({id,hasSession,revision})=>{if(seenRevision!==revision){++authRun;seenRevision=revision}if(ownerUid!==id){privateLetters?.clear();privateBadge?.clear();comments?.clear();if(owner){owner=false;viewMode='owner';purgeRestricted();clearMedia();if(dialog.open)dialog.close();authNeedsRefresh=true}ownerUid=id}analytics.authChanged(hasSession);clearTimeout(authCheckTimer);const skip=authBusy();authCheckTimer=setTimeout(()=>{authCheckTimer=null;if(authNeedsRefresh){authNeedsRefresh=false;updateIdentity();refreshPublic(false)}if(!skip)void checkSession()},0)});
 refreshPublic();analytics.route();if(seenRevision<0)void checkSession()}else if(location.hash.toLowerCase()==='#journal'&&document.documentElement.dataset.wsEdition==='atelier'){void refreshPublic(false)}

})();
