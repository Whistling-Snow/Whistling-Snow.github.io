/* RC1-C2: independent Atelier color preference; original appearance dialog remains owner of all other settings. */
(()=>{'use strict';
const root=document.documentElement,KEY='ws-atelier-palette-v1',values=["auto","a","b","c"];
const data={"auto":{"names":["随季节","Seasonal"],"chips":["#f7f1e4","#204c37","#8e403b"]},"a":{"names":["雪原","Snowfield"],"chips":["#f3f6f7","#203844","#275d79"]},"b":{"names":["冬日书刊","Winter Issue"],"chips":["#f8f3e9","#372e2a","#8e403b"]},"c":{"names":["松林","Pinewood"],"chips":["#f2f4ea","#2c4035","#426b51"]}};
let current='auto',available=true;
const valid=v=>values.includes(v)?v:'auto';
function read(){try{current=valid(localStorage.getItem(KEY));available=true}catch{available=false}paint()}
function paint(){root.dataset.wsAtelierPalette=current;const group=document.querySelector('#at-settings-dialog .ws-palette-field');if(group){group.querySelectorAll('[data-ws-palette]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.wsPalette===current)));const zh=root.lang!=='en',note=group.querySelector('.ws-palette-note');const message=(!available?(zh?'偏好仅在本页有效。':'Preference available for this page only. '):'')+(zh?'随季节使用节日配色；手动选色保留季节装饰。':'Seasonal follows the holiday palette; manual colors keep seasonal decorations.');if(note.textContent!==message)note.textContent=message}}
function select(v){if(!values.includes(v))return;current=v;try{localStorage.setItem(KEY,v);available=true}catch{available=false}paint()}
function add(){const d=document.getElementById('at-settings-dialog');if(!d||!d.open||root.dataset.wsEdition!=='atelier')return;
 const zh=root.lang!=='en';let f=d.querySelector('.ws-palette-field');if(f&&f.dataset.lang===(zh?'zh':'en')){paint();return}f?.remove();
 const field=d.querySelector('fieldset');if(!field)return;f=document.createElement('fieldset');f.className='ws-palette-field';f.dataset.lang=zh?'zh':'en';const legend=document.createElement('legend');legend.textContent=zh?'色彩主题 · Atelier':'Color palette · Atelier';f.append(legend);
 const group=document.createElement('div');group.className='ws-palette-options';
 for(const k of values){const b=document.createElement('button');b.type='button';b.dataset.wsPalette=k;b.setAttribute('aria-pressed',String(current===k));const chips=document.createElement('span');chips.className='ws-palette-chips';chips.setAttribute('aria-hidden','true');for(const color of data[k].chips){const i=document.createElement('i');i.style.backgroundColor=color;chips.append(i)}const label=document.createElement('span');label.textContent=data[k].names[zh?0:1];b.append(chips,label);b.addEventListener('click',()=>select(k));group.append(b)}
 const note=document.createElement('p');note.className='ws-palette-note';f.append(group,note);field.after(f);paint()
}
read();function bind(){const d=document.getElementById('at-settings-dialog');if(d)new MutationObserver(add).observe(d,{childList:true,attributes:true,attributeFilter:['open']});add()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind,{once:true});else bind();
new MutationObserver(()=>{add();paint()}).observe(root,{attributes:true,attributeFilter:['lang','data-season','data-ws-edition']});
window.addEventListener('storage',e=>{if(e.key===KEY||e.key===null)read()});
// Add only aria-hidden presentation labels; native href, visible full text and handlers stay intact.
function compactNav(){const nav=document.getElementById('nav');if(!nav)return;for(const [route,name] of [['photography','Photo'],['collection','Collect']]){const a=nav.querySelector('a[href="#'+route+'"]');if(!a||a.querySelector('.ws-compact-label'))continue;const span=document.createElement('span');span.className='ws-compact-label';span.setAttribute('aria-hidden','true');span.textContent=name;a.append(span)}}
function bindNav(){const nav=document.getElementById('nav');if(nav){new MutationObserver(compactNav).observe(nav,{childList:true});compactNav()}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bindNav,{once:true});else bindNav();
})();
