/* Christmas independent preferences, no core storage writes. */
(()=>{'use strict';const root=document.documentElement,KEY='ws-christmas-preferences-v1',allowed=['auto','classic','christmas'];let memory=null,available=true,volatile=false;
function date(now=new Date()){const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).map(x=>[x.type,x.value]));return `${p.year}-${p.month}-${p.day}`}
function period(d=date()){return d.slice(0,4)+(d.slice(5,7)==='12'?'-dec':'-off')}
function normalize(x){return {mode:allowed.includes(x?.mode)?x.mode:'auto',period:typeof x?.period==='string'?x.period:'',snow:x?.snow!==false,sound:x?.sound===true}}
function read(){if(volatile&&memory)return memory;try{const r=localStorage.getItem(KEY);memory=normalize(r?JSON.parse(r):null);available=true}catch{available=false;memory=memory||normalize(null)}return memory}
function resolve(p=read(),d=date()){const mode=p.period===period(d)?p.mode:'auto';return {mode,active:mode==='christmas'||mode==='auto'&&d.slice(5,7)==='12',snow:p.snow,sound:p.sound,available}}
function apply(){const s=resolve();if(s.active){if(root.dataset.season!=='christmas')root.dataset.season='christmas';}else if(root.dataset.season==='christmas')delete root.dataset.season;if(root.dataset.wsChSnow!==(s.snow?'on':'off'))root.dataset.wsChSnow=s.snow?'on':'off';return s}
function set(patch){const old=read();memory=normalize({...old,...patch,...(patch.mode?{period:period()}:{} )});try{localStorage.setItem(KEY,JSON.stringify(memory));available=true;volatile=false}catch{available=false;volatile=true}return applyMemory()}
function applyMemory(){const s=resolve(memory);if(s.active){if(root.dataset.season!=='christmas')root.dataset.season='christmas';}else if(root.dataset.season==='christmas')delete root.dataset.season;if(root.dataset.wsChSnow!==(s.snow?'on':'off'))root.dataset.wsChSnow=s.snow?'on':'off';return s}
// Storage failure must not discard the in-memory preference for this document.
window.WSChristmasPreferences={date,period,resolve,apply,set,read,KEY};window.addEventListener('storage',e=>{if(e.key===KEY||e.key===null){volatile=false;apply()}});apply();})();
