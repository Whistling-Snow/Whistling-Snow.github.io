/* Snow Foundation / Product Footer. Reuse product modal lifecycle and existing controls. */
(function(root){
 'use strict';
 function mount({stash,modalRoot,openDialog,panels}){
   if(!stash||!modalRoot||typeof openDialog!=='function'||!Array.isArray(panels))return null;
   const entries=panels.filter(p=>p.button&&p.content&&typeof p.title==='string');
   function restore(){for(const p of entries)if(!p.content.isConnected)stash.append(p.content);}
   const observer=new MutationObserver(restore);observer.observe(modalRoot,{childList:true,subtree:true});
   const handlers=entries.map(p=>{
     const onClick=()=>{
       const body=openDialog(p.title);
       if(!body||!body.append)return;
       body.append(p.content);restore();
     };
     p.button.addEventListener('click',onClick);return [p.button,onClick];
   });
   return Object.freeze({destroy(){observer.disconnect();for(const [button,fn] of handlers)button.removeEventListener('click',fn);for(const p of entries)stash.append(p.content);}});
 }
 root.SnowProductFooter=Object.freeze({mount});
})(globalThis);
