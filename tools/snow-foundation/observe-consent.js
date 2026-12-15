/* Snow Foundation / Observe 06 — explicit local opt-in. No user identifiers. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.SnowObserveConsent=api;
})(typeof globalThis==='object'?globalThis:this,function(){
  'use strict';
  function create({key,storage,start}){
    if(typeof key!=='string'||!/^snow-observe:[a-z0-9-]+:v1$/.test(key)||typeof storage!=='function'||typeof start!=='function')throw Error('Invalid consent configuration');
    let started=false,localBlocked=false;
    function allowed(){
      if(localBlocked)return false;
      try{return storage().getItem(key)==='yes';}catch{return false;}
    }
    function sync(){
      if(!started&&allowed()){
        try{started=start(allowed)===true;}catch{started=false;}
      }
      return {allowed:allowed(),started};
    }
    function set(value){
      if(typeof value!=='boolean')return {saved:false,...sync()};
      localBlocked=true;
      try{
        const store=storage();
        if(value)store.setItem(key,'yes');else store.removeItem(key);
        const saved=value?store.getItem(key)==='yes':store.getItem(key)===null;
        if(!saved)return {saved:false,...sync()};
        localBlocked=false;
        return {saved:true,...sync()};
      }catch{return {saved:false,...sync()};}
    }
    return Object.freeze({allowed,sync,set});
  }
  return Object.freeze({create});
});
