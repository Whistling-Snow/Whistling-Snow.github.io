/* Appearance edition only. Never changes route, auth, content or seasonal state. */
(()=>{'use strict';
 const root=document.documentElement,key='ws-edition-v1';
 const valid=v=>v==='classic'||v==='atelier';
 let edition='atelier',available=true;
 try{const saved=localStorage.getItem(key);if(valid(saved))edition=saved}catch{available=false}
 function paint(){root.dataset.wsEdition=edition;document.querySelectorAll('[data-ws-edition-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.wsEditionChoice===edition)));document.querySelectorAll('[data-ws-edition-status]').forEach(n=>n.textContent=available?'':root.lang==='en'?'Preference unavailable; this page only.':'偏好无法保存，仅本页有效。')}
 function set(value){if(!valid(value))return;edition=value;try{localStorage.setItem(key,value);available=true}catch{available=false}paint();document.dispatchEvent(new Event('ws-edition-changed'))}
 root.dataset.wsEdition=edition;
 window.WSEdition=Object.freeze({get value(){return edition},set,paint});
 document.addEventListener('click',e=>{const b=e.target.closest?.('[data-ws-edition-choice]');if(b)set(b.dataset.wsEditionChoice)});
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null){let saved=e.newValue;try{saved=localStorage.getItem(key)}catch{}edition=valid(saved)?saved:'atelier';available=true;paint()}});
})();
