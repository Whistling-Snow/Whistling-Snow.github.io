/* V0.10.3 RC1 checkpoint 1. Atelier homepage only. Original business modules remain authoritative. */
(()=>{'use strict';
const root=document.documentElement,main=document.getElementById('main'),P=window.WSChristmasPreferences;
if(!main||!P||!window.ResizeObserver||!window.IntersectionObserver||!window.Path2D||!window.DOMPoint)return;
const NATURAL_TREE="<g class=\"ch-tree ws-natural-tree\" transform=\"translate(736 410)\"><path d=\"M-2 -16L2 -16 3 1 -3 1Z\" fill=\"#75695b\"/><path d=\"M0 -122 C-4 -103 -12 -91 -17 -83L-10 -85 -23 -66 -16 -67 -34 -43 -24 -47 -45 -18 Q-26 -9 0 -15Q29 -9 45 -18L25 -47 34 -43 17 -67 23 -66 10 -85 17 -83C11 -94 5 -107 0 -122Z\" fill=\"var(--ch-pine)\"/><path d=\"M0 -117.1Q-2.5 -106.1 -4.5 -103.1L-3.5 -102.1 -4.2 -98.1Q-1.8 -101.1 0 -103.1Z\" fill=\"var(--ch-pine-2)\"/><path d=\"M0 -118.8Q3.2 -107.8 5.9 -104.8L4.6 -103.8 5.5 -99.8Q2.4 -102.8 0 -104.8Z\" fill=\"var(--ch-pine-3)\"/><path d=\"M0 -112.1Q-4.2 -101.1 -7.7 -98.1L-6.0 -97.1 -7.2 -93.1Q-3.1 -96.1 0 -98.1Z\" fill=\"var(--ch-pine-1)\"/><path d=\"M0 -114.0Q4.9 -103.0 8.8 -100.0L6.9 -99.0 8.3 -95.0Q3.5 -98.0 0 -100.0Z\" fill=\"var(--ch-pine-2)\"/><path d=\"M0 -106.5Q-4.6 -95.5 -8.3 -92.5L-6.5 -91.5 -7.8 -87.5Q-3.3 -90.5 0 -92.5Z\" fill=\"var(--ch-pine-1)\"/><path d=\"M0 -107.9Q6.1 -96.9 11.1 -93.9L8.7 -92.9 10.5 -88.9Q4.4 -91.9 0 -93.9Z\" fill=\"var(--ch-pine-3)\"/><path d=\"M0 -101.8Q-6.2 -90.8 -11.3 -87.8L-8.8 -86.8 -10.6 -82.8Q-4.5 -85.8 0 -87.8Z\" fill=\"var(--ch-pine-2)\"/><path d=\"M0 -102.0Q6.7 -91.0 12.2 -88.0L9.5 -87.0 11.5 -83.0Q4.9 -86.0 0 -88.0Z\" fill=\"var(--ch-pine-3)\"/><path d=\"M0 -98.7Q-5.5 -87.7 -10.1 -84.7L-7.9 -83.7 -9.5 -79.7Q-4.0 -82.7 0 -84.7Z\" fill=\"var(--ch-pine-1)\"/><path d=\"M0 -100.2Q6.0 -89.2 11.0 -86.2L8.6 -85.2 10.3 -81.2Q4.4 -84.2 0 -86.2Z\" fill=\"var(--ch-pine-1)\"/><path d=\"M0 -93.9Q-9.0 -82.9 -16.5 -79.9L-12.8 -78.9 -15.5 -74.9Q-6.6 -77.9 0 -79.9Z\" fill=\"var(--ch-pine-3)\"/><path d=\"M0 -96.0Q8.1 -85.0 14.7 -82.0L11.5 -81.0 13.8 -77.0Q5.9 -80.0 0 -82.0Z\" fill=\"var(--ch-pine-2)\"/><path d=\"M0 -90.0Q-6.5 -79.0 -11.9 -76.0L-9.3 -75.0 -11.2 -71.0Q-4.8 -74.0 0 -76.0Z\" fill=\"var(--ch-pine-3)\"/><path d=\"M0 -88.8Q6.9 -77.8 12.6 -74.8L9.8 -73.8 11.8 -69.8Q5.0 -72.8 0 -74.8Z\" fill=\"var(--ch-pine-1)\"/><path d=\"M0 -85.1Q-7.4 -74.1 -13.5 -71.1L-10.5 -70.1 -12.7 -66.1Q-5.4 -69.1 0 -71.1Z\" fill=\"var(--ch-pine-1)\"/><path d=\"M0 -83.5Q11.1 -72.5 20.2 -69.5L15.7 -68.5 19.0 -64.5Q8.1 -67.5 0 -69.5Z\" fill=\"var(--ch-pine-2)\"/><path d=\"M0 -80.4Q-8.9 -69.4 -16.2 -66.4L-12.7 -65.4 -15.3 -61.4Q-6.5 -64.4 0 -66.4Z\" fill=\"var(--ch-pine-1)\"/><path d=\"M0 -78.0Q9.4 -67.0 17.1 -64.0L13.3 -63.0 16.0 -59.0Q6.8 -62.0 0 -64.0Z\" fill=\"var(--ch-pine-1)\"/><path d=\"M0 -75.8Q-11.4 -64.8 -20.7 -61.8L-16.1 -60.8 -19.4 -56.8Q-8.3 -59.8 0 -61.8Z\" fill=\"var(--ch-pine-2)\"/><path d=\"M0 -75.0Q12.1 -64.0 22.0 -61.0L17.2 -60.0 20.7 -56.0Q8.8 -59.0 0 -61.0Z\" fill=\"var(--ch-pine-3)\"/><path d=\"M0 -71.7Q-11.0 -60.7 -20.0 -57.7L-15.6 -56.7 -18.8 -52.7Q-8.0 -55.7 0 -57.7Z\" fill=\"var(--ch-pine-1)\"/><path d=\"M0 -68.9Q13.8 -57.9 25.1 -54.9L19.6 -53.9 23.6 -49.9Q10.1 -52.9 0 -54.9Z\" fill=\"var(--ch-pine-2)\"/><path d=\"M0 -66.3Q-14.5 -55.3 -26.3 -52.3L-20.5 -51.3 -24.8 -47.3Q-10.5 -50.3 0 -52.3Z\" fill=\"var(--ch-pine-2)\"/><path d=\"M0 -65.0Q12.4 -54.0 22.5 -51.0L17.5 -50.0 21.1 -46.0Q9.0 -49.0 0 -51.0Z\" fill=\"var(--ch-pine-2)\"/><path d=\"M0 -59.5Q-16.6 -48.5 -30.1 -45.5L-23.5 -44.5 -28.3 -40.5Q-12.0 -43.5 0 -45.5Z\" fill=\"var(--ch-pine-2)\"/><path d=\"M0 -61.7Q13.0 -50.7 23.7 -47.7L18.4 -46.7 22.2 -42.7Q9.5 -45.7 0 -47.7Z\" fill=\"var(--ch-pine-2)\"/><path d=\"M0 -54.8Q-12.5 -43.8 -22.7 -40.8L-17.7 -39.8 -21.3 -35.8Q-9.1 -38.8 0 -40.8Z\" fill=\"var(--ch-pine-2)\"/><path d=\"M0 -56.2Q16.5 -45.2 30.0 -42.2L23.4 -41.2 28.2 -37.2Q12.0 -40.2 0 -42.2Z\" fill=\"var(--ch-pine-3)\"/><path d=\"M0 -52.2Q-14.5 -41.2 -26.4 -38.2L-20.6 -37.2 -24.8 -33.2Q-10.5 -36.2 0 -38.2Z\" fill=\"var(--ch-pine-3)\"/><path d=\"M0 -49.9Q16.0 -38.9 29.0 -35.9L22.7 -34.9 27.3 -30.9Q11.6 -33.9 0 -35.9Z\" fill=\"var(--ch-pine-2)\"/><path d=\"M0 -44.7Q-14.4 -33.7 -26.1 -30.7L-20.4 -29.7 -24.6 -25.7Q-10.5 -28.7 0 -30.7Z\" fill=\"var(--ch-pine-2)\"/><path d=\"M0 -44.5Q14.4 -33.5 26.1 -30.5L20.4 -29.5 24.5 -25.5Q10.4 -28.5 0 -30.5Z\" fill=\"var(--ch-pine-2)\"/><path d=\"M0 -40.7Q-14.1 -29.7 -25.6 -26.7L-19.9 -25.7 -24.0 -21.7Q-10.2 -24.7 0 -26.7Z\" fill=\"var(--ch-pine-1)\"/><path d=\"M0 -42.6Q15.7 -31.6 28.6 -28.6L22.3 -27.6 26.9 -23.6Q11.4 -26.6 0 -28.6Z\" fill=\"var(--ch-pine-1)\"/><path d=\"M0 -36.1Q-15.9 -25.1 -28.9 -22.1L-22.6 -21.1 -27.2 -17.1Q-11.6 -20.1 0 -22.1Z\" fill=\"var(--ch-pine-3)\"/><path d=\"M0 -38.3Q17.2 -27.3 31.2 -24.3L24.3 -23.3 29.3 -19.3Q12.5 -22.3 0 -24.3Z\" fill=\"var(--ch-pine-3)\"/><path d=\"M0 -32.0Q-17.3 -21.0 -31.4 -18.0L-24.5 -17.0 -29.6 -13.0Q-12.6 -16.0 0 -18.0Z\" fill=\"var(--ch-pine-1)\"/><path d=\"M0 -29.9Q20.7 -18.9 37.6 -15.9L29.4 -14.9 35.4 -10.9Q15.1 -13.9 0 -15.9Z\" fill=\"var(--ch-pine-3)\"/><path d=\"M0 -25.0Q-23.4 -14.0 -42.5 -11.0L-33.2 -10.0 -40.0 -6.0Q-17.0 -9.0 0 -11.0Z\" fill=\"var(--ch-pine-3)\"/><path d=\"M0 -26.7Q22.5 -15.7 41.0 -12.7L32.0 -11.7 38.5 -7.7Q16.4 -10.7 0 -12.7Z\" fill=\"var(--ch-pine-2)\"/></g>";
let current=null,queued=false,broken=null;
function target(){const scene=main.querySelector('.hero .landscape');if(!scene||main.hidden||root.dataset.wsEdition!=='atelier')return null;const seasonal=root.dataset.season==='christmas';const svg=scene.querySelector(seasonal?'svg.christmas-art':':scope > svg:not(.christmas-art)');return svg?{scene,svg,seasonal}:null}
function mountValley(scene,svg,seasonal){
 const cv=document.createElement('canvas');cv.className='ws-living-snow';cv.setAttribute('aria-hidden','true');if(!cv.getContext('2d'))return null;
 const children=new Set(svg.children),defsOriginal=svg.querySelector('defs'),defsChildren=new Set(defsOriginal?.children||[]),moon=svg.querySelector('circle[cy="95"][r="46"]');
 if(!defsOriginal||!moon||[...svg.children].filter(n=>n.localName==='path').length<5)return null;
 const attrs=[],change=(n,k,v)=>{attrs.push([n,k,n.getAttribute(k)]);n.setAttribute(k,v)};
 for(const n of [...svg.children].filter(n=>['path','rect','g'].includes(n.localName)))for(const k of ['d','fill','opacity','display'])attrs.push([n,k,n.getAttribute(k)]);
 let disposed=false,disposeMotion=()=>{};const ac=new AbortController(),opt={signal:ac.signal};
 function cleanup(){if(disposed)return;disposed=true;disposeMotion();ac.abort();cv.remove();scene.classList.remove('ws-living-valley');for(const n of [...svg.children])if(!children.has(n))n.remove();for(const n of [...defsOriginal.children])if(!defsChildren.has(n))n.remove();for(const [n,k,v] of attrs.reverse())v===null?n.removeAttribute(k):n.setAttribute(k,v)}
 try{
 let tree=svg.querySelector('.ch-tree');
 if(!seasonal){const t=document.createElement('template');t.innerHTML='<svg xmlns="http://www.w3.org/2000/svg">'+NATURAL_TREE+'</svg>';tree=t.content.firstElementChild.firstElementChild;svg.insertBefore(tree,svg.querySelector('rect[filter="url(#grain)"]'));
 const pairs={sky:['sky-top','sky-mid','sky-low'],m1:['far-top','far-bottom'],m2:['mid-top','mid-bottom'],m3:['near-top','near-bottom'],mist:['mist','mist','mist']};
 for(const [id,colors] of Object.entries(pairs))svg.querySelectorAll('#'+id+' stop').forEach((n,i)=>change(n,'stop-color','var(--ch-'+colors[i]+')'));
 const base=[...svg.children].filter(n=>n.localName==='path');change(base[1],'fill','var(--ch-snow-cap)');change(base[4],'fill','var(--ch-right)');change(base[6],'fill','var(--ch-snow-ground)');change(moon,'fill','var(--ch-moon)')}
 if(!tree)throw Error('Expected tree missing');
 const NS='http://www.w3.org/2000/svg';const node=(tag,attrs={})=>{let n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n};
let seed=16;function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}const between=(a,b)=>a+(b-a)*rand();
const mount=node('g',{'id':'exp16-art','aria-hidden':'true','pointer-events':'none'});svg.insertBefore(mount,tree);let variant='base';
const defs=svg.querySelector('defs');const basePaths=[...svg.children].filter(n=>n.tagName==='path').slice(0,5); // far mountain, cap, mid, left, right
const peaks=[[0,222],[133,126],[207,166],[320,95],[418,175],[496,135],[595,213],[696,106],[785,164],[914,70],[1040,149],[1119,126],[1200,175]];
const mids=[[0,112],[113,154],[205,224],[281,201],[405,267],[515,292],[620,352],[780,322],[938,218],[1038,163],[1138,189],[1200,145]];
const left=[[0,180],[95,205],[187,271],[247,260],[370,325],[448,344],[542,390],[655,440]];
const right=[[642,440],[740,359],[828,347],[953,290],[1017,291],[1105,229],[1200,195]];
function heightAt(points,x){for(let i=1;i<points.length;i++)if(x<=points[i][0]){let [a,b]=points[i-1],[c,d]=points[i];return b+(d-b)*(x-a)/(c-a)}return points.at(-1)[1]}
const groups=[];for(const [i,points] of [peaks,mids,left,right].entries()){let cp=node('clipPath',{id:'e16-clip-'+i});cp.append(node('path',{d:'M'+points.map(p=>p.join(' ')).join(' L')+' V440 H'+points[0][0]+' Z'}));defs.append(cp);const g=node('g',{'clip-path':'url(#e16-clip-'+i+')'});groups.push(g);}
// Insert ridge engraving immediately after each original mountain, so nearer mountains occlude distant texture.
const surfaces=[basePaths[0],basePaths[2],basePaths[3],basePaths[4]];surfaces.forEach((n,i)=>{if(n)n.after(groups[i])});
// Experiment 16R2R2 — snow as mass and air, never scratches or luminous tails.
const originalWind=svg.querySelector('g[stroke="var(--ch-wind)"]')||(!seasonal?svg.querySelector('g[stroke="#f5f2e9"]'):null);
const originalCaps=basePaths[1];
const grain=svg.querySelector('rect[filter="url(#ch-grain)"]')||svg.querySelector('rect[filter="url(#grain)"]');
const originalStyles=[...surfaces,originalCaps,originalWind,grain].filter(Boolean).map(e=>[e,e.getAttribute('fill'),e.getAttribute('opacity'),e.getAttribute('display'),e.getAttribute('d')]);
function restoreArt(){for(const [e,f,o,d,path] of originalStyles){for(const [k,val] of [['fill',f],['opacity',o],['display',d],['d',path]])val===null?e.removeAttribute(k):e.setAttribute(k,val)}}
const fillPath=(d,f,opacity=1)=>node('path',{d,fill:f,opacity});
function grad(id,stops,radial=false){const g=node(radial?'radialGradient':'linearGradient',radial?{id}:{id,x1:'0',y1:'0',x2:'.2',y2:'1'});for(const [offset,c,o] of stops)g.append(node('stop',{offset,'stop-color':c,'stop-opacity':o??1}));defs.append(g);return `url(#${id})`}
const snowFace=grad('r2-snow-face',[[0,'var(--ch-tree-snow)',.99],[.48,'var(--ch-snow-cap)',.91],[1,'var(--ch-snow-ground)',.25]]);
const snowShadow=grad('r2-snow-shadow',[[0,'var(--ch-snow-cap)',.78],[.4,'var(--ch-snow-ground)',.86],[1,'var(--ch-near-bottom)',.25]]);
const coldRock=grad('r2-rock',[[0,'var(--ch-near-top)',.85],[1,'var(--ch-mid-bottom)',.18]]);
const bank=grad('r2-bank',[[0,'var(--ch-tree-snow)',.88],[.62,'var(--ch-ground-front)',.9],[1,'var(--ch-snow-ground)',.99]]);
const fogFill=grad('r2-fog',[[0,'var(--ch-mist)',.56],[.46,'var(--ch-mist)',.28],[1,'var(--ch-mist)',0]],true);
const lightFill=grad('r2-airlight',[[0,'var(--ch-moon)',.21],[.5,'var(--ch-mist)',.09],[1,'var(--ch-mist)',0]],true);
// Art overlays are inserted relative to the original mountain surfaces and hero tree.
const skyWash=node('g',{'pointer-events':'none'});svg.insertBefore(skyWash,moon);
const snowMass=[grad('r2-snow-mass-far',[[0,'var(--ch-tree-snow)',.99],[.48,'var(--ch-snow-cap)',1],[1,'var(--ch-far-bottom)',1]]),grad('r2-snow-mass-mid',[[0,'var(--ch-snow-cap)',1],[.52,'var(--ch-snow-ground)',1],[1,'var(--ch-mid-bottom)',1]]),grad('r2-snow-mass-near',[[0,'var(--ch-tree-snow)',1],[.38,'var(--ch-snow-ground)',1],[1,'var(--ch-near-bottom)',1]])];
const paleGlaze=grad('r2-pale-glaze',[[0,'var(--ch-tree-snow)',.99],[.58,'var(--ch-snow-cap)',.95],[1,'var(--ch-snow-ground)',.78]]);
const faceShade=grad('r2-face-shade',[[0,'var(--ch-near-top)',.68],[.6,'var(--ch-mid-top)',.55],[1,'var(--ch-near-bottom)',.06]]);
const coords=pts=>pts.map(([x,y])=>`${x.toFixed(1)} ${y.toFixed(1)}`).join(' L');
function fineRidge(pts,i){const out=[];for(let k=0;k<pts.length-1;k++){const [x,y]=pts[k],[X,Y]=pts[k+1],n=Math.max(3,Math.ceil((X-x)/13));out.push([x,y]);for(let j=1;j<n;j++){let t=j/n;let rough=(Math.sin(j*2.77+k*1.3)*.45+Math.sin(j*1.18+k*2.1)*.55)*(i===0?5.8:7.7)*Math.sin(t*Math.PI);out.push([x+(X-x)*t,y+(Y-y)*t+rough])}}out.push(pts.at(-1));return out}
function broadFaces(g,pts,i,strong){
 const ridge=fineRidge(pts,i),lo=pts[0][0],hi=pts.at(-1)[0],outline=`M${coords(ridge)} V440 H${lo} Z`;
 // Keep all original peak and valley control points; only refine the contour between them.
 surfaces[i].setAttribute('d',outline);defs.querySelector('#e16-clip-'+i+' path').setAttribute('d',outline);
 if(strong)surfaces[i].setAttribute('fill',snowMass[Math.min(i,2)]);
 // Irregular continuous snowfield, not repeating caps. Different depths along each slope.
 const lower=ridge.map(([x,y],j)=>{let r=Math.sin(x*.029+i*1.3)*.41+Math.sin(x*.057+i*2.4)*.23+Math.sin(x*.11+j*.7)*.16;let depth=(strong?(i===0?104:93):(i===0?44:33))*(1+r);return[x,Math.min(440,y+Math.max(8,depth))]}).reverse();
 g.append(fillPath(`M${coords(ridge)} L${coords(lower)} Z`,paleGlaze,strong?.83:.84));
 // Wide relief planes taper from ridges into the valley, with gently transparent lower edges.
 for(let k=0;k<pts.length-1;k++){const [x,y]=pts[k],[X,Y]=pts[k+1],span=X-x;if(span<8)continue;const d=(Y-y)>0?1:-1;const px=d===1?x:X,py=d===1?y:Y;const dx=d===1?span:-span;const depth=(i===0?92:130)*between(.78,1.25),bend=between(.24,.56);const t1=[px+dx*bend,py+depth*.42],t2=[px+dx*between(.50,.76),py+depth*.86],t3=[px+dx*1.2,Math.min(440,py+depth*1.7)];
 const shape=`M${px} ${py} L${t1[0]} ${t1[1]} L${t2[0]} ${t2[1]} Q${t3[0]} ${t3[1]-20} ${t3[0]} ${t3[1]} L${px+dx*1.07} ${Math.min(440,py+depth*1.2)} L${px+dx*.73} ${py+depth*.56} L${px+dx*.64} ${py+Math.abs(Y-y)*.64} Z`;
 g.append(fillPath(shape,faceShade,strong?between(.43,.70):between(.30,.54)));
 // Broad reflected-light facet, limited to one side of each slope.
 if(k%2===i%2)g.append(fillPath(`M${x} ${y} L${X} ${Y} L${x+span*.82} ${Math.min(440,Y+depth*.4)} Q${x+span*.52} ${y+depth*.32} ${x+span*.27} ${y+depth*.36} Z`,snowFace,strong?.46:.20));
 }
}
function pine(x,y,h,w,opacity){const g=node('g',{transform:`translate(${x.toFixed(1)} ${y.toFixed(1)})`,opacity:opacity.toFixed(2)});const silhouette=`M0 ${-h} Q${-w*.15} ${-h*.76} ${-w*.38} ${-h*.62} L${-w*.16} ${-h*.63} Q${-w*.39} ${-h*.38} ${-w*.67} ${-h*.27} L${-w*.36} ${-h*.3} Q${-w*.65} ${-h*.13} ${-w} 0 Q${-w*.4} ${-h*.02} 0 ${-h*.06} Q${w*.4} ${-h*.01} ${w} 0 Q${w*.65} ${-h*.13} ${w*.36} ${-h*.3} L${w*.67} ${-h*.27} Q${w*.39} ${-h*.38} ${w*.16} ${-h*.63} L${w*.38} ${-h*.62} Q${w*.15} ${-h*.76} 0 ${-h}Z`;g.append(fillPath(silhouette,'var(--ch-forest)'));g.append(fillPath(`M0 ${-h*.98} Q${-w*.14} ${-h*.73} ${-w*.38} ${-h*.62} Q${-w*.12} ${-h*.65} 0 ${-h*.74} Q${w*.16} ${-h*.62} ${w*.32} ${-h*.65}Z M${-w*.64} ${-h*.27} Q${-w*.35} ${-h*.47} 0 ${-h*.44} Q${w*.35} ${-h*.34} ${w*.56} ${-h*.28} Q0 ${-h*.35} ${-w*.64} ${-h*.27}Z`,'var(--ch-tree-snow)',.72));return g}
// E18: original mountain anchors, layered snow masses, soft atmospheric relief.
const e18Forest=[...svg.children].filter(n=>n.localName==='path'&&n.getAttribute('fill')==='var(--ch-forest)');
const e18OriginalForest=e18Forest.map(n=>n.getAttribute('opacity'));
function e18RestoreForest(){e18Forest.forEach((n,i)=>e18OriginalForest[i]===null?n.removeAttribute('opacity'):n.setAttribute('opacity',e18OriginalForest[i]))}
const e18Snow=grad('e18-snow',[[0,'var(--ch-tree-snow)',.98],[.28,'var(--ch-snow-cap)',.94],[.74,'var(--ch-snow-ground)',.72],[1,'var(--ch-near-bottom)',.12]]);
const e18Relief=grad('e18-relief',[[0,'var(--ch-near-top)',.77],[.45,'var(--ch-mid-top)',.56],[1,'var(--ch-mid-bottom)',0]]);
const e18Ice=grad('e18-ice',[[0,'var(--ch-tree-snow)',.78],[.55,'var(--ch-snow-cap)',.48],[1,'var(--ch-snow-ground)',0]]);
const e18Haze=grad('e18-haze',[[0,'var(--ch-mist)',.66],[.55,'var(--ch-mist)',.30],[1,'var(--ch-mist)',0]],true);
const e18Halo=grad('e18-halo',[[0,'var(--ch-moon)',.27],[.45,'var(--ch-moon)',.11],[1,'var(--ch-moon)',0]],true);
const e18Coords=pts=>pts.map(([x,y])=>`${x.toFixed(1)} ${y.toFixed(1)}`).join(" L");
function e18Ridge(pts,i){const a=[];for(let j=0;j<pts.length-1;j++){const [x,y]=pts[j],[X,Y]=pts[j+1],n=Math.max(5,Math.ceil((X-x)/9));a.push([x,y]);for(let k=1;k<n;k++){const t=k/n,xx=x+(X-x)*t;const noise=(Math.sin(xx*.039+i*2)*.67+Math.sin(xx*.103+j*.9)*.23+Math.sin(xx*.237)*.10)*Math.sin(t*Math.PI)*(i===0?9:11);a.push([xx,y+(Y-y)*t+noise])}}a.push(pts.at(-1));return a}
function e18Art(){
 seed=1807;originalWind?.setAttribute('display','none');originalCaps?.setAttribute('display','none');grain?.setAttribute('opacity','.055');
 e18Forest.forEach(n=>n.setAttribute('opacity','.12'));
 skyWash.append(node('ellipse',{cx:865,cy:95,rx:258,ry:158,fill:e18Halo}));
 for(const [i,pts] of [peaks,mids,left,right].entries()){
  const ridge=e18Ridge(pts,i),outline=`M${e18Coords(ridge)} V440 H${pts[0][0]} Z`,g=groups[i];
  surfaces[i].setAttribute('d',outline);defs.querySelector('#e16-clip-'+i+' path').setAttribute('d',outline);
  // Snow follows the ridge as a continuous, irregular mass, not repeated stripes.
  const lower=ridge.map(([x,y])=>{const depth=(i===0?95:i===1?70:56)*(1+.40*Math.sin(x*.022+i)+.17*Math.sin(x*.049+i*2));return[x,Math.min(440,y+depth)]}).reverse();
  g.append(fillPath(`M${e18Coords(ridge)} L${e18Coords(lower)} Z`,e18Snow,i===0?.95:.82));
  // Broad shaded folds are tied to major peaks and fade into the foot of the slope.
  for(let k=1;k<pts.length-1;k++){
   const [x,y]=pts[k],prev=pts[k-1],next=pts[k+1];if(y>=prev[1]||y>=next[1])continue;
   const dx=next[0]-x,dy=next[1]-y,depth=(i===0?112:145)*between(.83,1.15),tail=Math.min(440,y+depth);
   g.append(fillPath(`M${x} ${y} Q${x+dx*.43} ${y+dy*.28} ${x+dx*.78} ${y+dy*.79} Q${x+dx*.85} ${y+depth*.62} ${x+dx*1.35} ${tail} Q${x+dx*.42} ${tail-20} ${x+dx*.22} ${y+depth*.51} Q${x+dx*.1} ${y+depth*.22} ${x} ${y}Z`,e18Relief,i===0?.48:.66));
   const lx=x-prev[0];g.append(fillPath(`M${x} ${y} Q${x-lx*.47} ${y+(prev[1]-y)*.45} ${prev[0]} ${prev[1]} Q${x-lx*.48} ${y+depth*.6} ${x-lx*.08} ${tail} Q${x-lx*.16} ${y+depth*.53} ${x} ${y}Z`,e18Ice,i===0?.82:.58));
  }
 }
 // Separate bands of distance; open valley remains the focal negative space.
 mount.append(node('ellipse',{cx:530,cy:342,rx:440,ry:77,fill:e18Haze,opacity:'.83'}),node('ellipse',{cx:1045,cy:312,rx:286,ry:64,fill:e18Haze,opacity:'.56'}));
 for(const layer of [0,1,2]){const grove=node('g');for(let j=0;j<(layer===0?48:layer===1?40:26);j++){const side=j%2,c=side?1064:166;const x=Math.max(4,Math.min(1196,c+(rand()+rand()+rand()-1.5)*(side?230:270)));if(Math.abs(x-736)<115)continue;const y=365+layer*15+between(-9,10),h=between(9+layer*4,21+layer*11);grove.append(pine(x,y,h,h*between(.22,.34),between(.16+layer*.10,.31+layer*.15)))}mount.append(grove)}
 // Low snowbanks leave the original tree and its clearing intact.
 mount.append(fillPath('M0 421 C130 404 246 417 352 426 S551 435 650 424 C706 417 764 418 828 422 S1030 414 1200 405 V440 H0Z',bank,.78));
 mount.append(fillPath('M0 438 Q170 423 348 437 T650 435 Q830 427 1020 433 T1200 432 V440H0Z','var(--ch-tree-snow)',.32));
}


 const ctx=cv.getContext('2d');let w=0,h=0,ps=[],packets=[],eddy=[],frame=0,last=0,clock=0,enabled=true,visible=true,motionMode='base';const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let pointer={x:0,y:0,strength:0,active:false};let treeHover=false,treeFocus=false,treeHold=0,exploreUntil=-1,exploreLevel=0;let lastStatus='';let fusionLevel=0;const random=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function flake(layer,initial=true){return {layer,x:random(0,w),y:initial?random(0,h):random(-20,-4),phase:random(0,6.283),size:random(.72,1.25),opacity:random(.36,.82),speed:random(.8,1.2)}}
function packet(i){return {phase:i*.235,shift:random(-.055,.055),points:Array.from({length:42},()=>({u:random(-1,1),v:random(-1,1),r:random(.55,1.8),a:random(.28,.9),p:random(0,6.283)}))}}
function reset(preserveTime=false){if(disposed)return;const r=scene.getBoundingClientRect();if(!r.width||!r.height)return;const d=Math.min(devicePixelRatio||1,2);if(preserveTime&&Math.abs(r.width-w)<.01&&Math.abs(r.height-h)<.01&&cv.width===Math.round(r.width*d)&&cv.height===Math.round(r.height*d)){align();draw(0);return}w=r.width;h=r.height;cv.width=Math.round(w*d);cv.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);if(!preserveTime){clock=0;treeHold=0;exploreUntil=-1;exploreLevel=0;fusionLevel=0;lastStatus=''}const scale=clamp(w/900,.55,1.3);const counts=['a','nature','explore','fusion'].includes(motionMode)?[40,48,17]:motionMode==='b'?[10,10,0]:motionMode==='c'?[22,22,5]:[18,24,0];ps=counts.flatMap((n,l)=>Array.from({length:Math.round(n*scale)},()=>flake(l)));packets=Array.from({length:4},(_,i)=>packet(i));eddy=Array.from({length:Math.round(42*scale)},(_,i)=>({phase:i*.148+random(-.15,.15),r:random(.34,1),p:random(0,6.28),size:random(.7,1.7),a:random(.38,.85)}));pointer={x:w*.5,y:h*.6,strength:0,active:false};align();draw(0)}
function dot(x,y,r,a,soft=false){if(r<=0||a<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(soft){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(250,253,255,'+a+')');g.addColorStop(.45,'rgba(250,253,255,'+(a*.68)+')');g.addColorStop(1,'rgba(250,253,255,0)');ctx.fillStyle=g}else ctx.fillStyle='rgba(250,253,255,'+a+')';ctx.fill()}
// C3 only: original SVG foliage/trunk occlude rear snow, front snow stays visible.
const treeMask=[...tree.children].filter(n=>n.localName==='path'&&n.hasAttribute('fill')&&n.getAttribute('fill')!=='none').map(n=>new Path2D(n.getAttribute('d')));
const frontSnow=[];
function depthDot(x,y,r,a,soft,rear){if(rear)dot(x,y,r,a,soft);else frontSnow.push([x,y,r,a,soft])}
function maskRearSnow(){const m=tree.getScreenCTM();if(!m)return;const b=cv.getBoundingClientRect();ctx.save();ctx.globalCompositeOperation='destination-out';ctx.globalAlpha=1;ctx.fillStyle='#000';ctx.transform(m.a,m.b,m.c,m.d,m.e-b.left,m.f-b.top);for(const path of treeMask)ctx.fill(path);ctx.restore()}
function finishDepth(){maskRearSnow();for(const args of frontSnow)dot(...args);frontSnow.length=0}
function driftVeil(x,y,rx,ry,a){if(a<=0)return;ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(237,246,249,'+a+')');g.addColorStop(.5,'rgba(237,246,249,'+(a*.55)+')');g.addColorStop(1,'rgba(237,246,249,0)');ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()}
function fall(dt,kind,combined=false,swirl=0){for(const p of ps){const l=p.layer;let vx=3,vy=14,r=.8,a=p.opacity*.7,soft=false;if(kind==='base'){vx=5+3*Math.sin(clock*1.1+p.phase);vy=12+12*l+p.speed*5;r=(.7+l*.45)*p.size}else if(kind==='a'){vx=(2+l*3)*Math.sin(clock*(.52+l*.18)+p.phase);vy=[9,18,30][l]*p.speed;r=[.8,1.55,4.7][l]*p.size;a*=l===2?.58:1;soft=l===2}else if(kind==='b'){vx=9+5*Math.sin(clock*.4+p.phase);vy=9+8*l;r=(.65+l*.4)*p.size;a*=.6}else{vx=4+5*Math.sin(clock*.45+p.phase);vy=8+7*l;r=[.7,1.25,3.1][l]*p.size;soft=l===2;a*=.8;const dx=p.x-pointer.x,dy=p.y-pointer.y;const rr=Math.max(50,Math.min(w,h)*.32),influence=Math.max(0,1-Math.hypot(dx,dy)/rr)*pointer.strength;vx+=influence*(-dy/rr*26+8);vy+=influence*dx/rr*24}if(combined&&pointer.strength>0){const dx=p.x-pointer.x,dy=p.y-pointer.y,rr=Math.max(50,Math.min(w,h)*.32),influence=Math.max(0,1-Math.hypot(dx,dy)/rr)*pointer.strength*swirl;vx+=influence*(-dy/rr*26+8);vy+=influence*dx/rr*24}p.x+=vx*dt;p.y+=vy*dt;if(p.y>h+12)Object.assign(p,flake(l,false));if(p.x>w+10)p.x=-8;if(p.x<-10)p.x=w+8;if(kind==='c'||combined)depthDot(p.x,p.y,r,a,soft,l===0||(l===1&&p.phase<Math.PI));else dot(p.x,p.y,r,a,soft)}}
function groundGusts(weight=1){if(weight<=.001)return;for(const p of packets){const t=(clock/8.5+p.phase)%1;const life=Math.pow(Math.sin(Math.PI*t),1.6),x=(-.24+1.48*t)*w,y=(.82+p.shift+.045*Math.sin(t*6+p.phase*10))*h,rx=w*.15,ry=h*.075;driftVeil(x,y,rx*1.25,ry*.9,.20*life*weight);for(const q of p.points){const xx=x+q.u*rx+Math.sin(clock*1.1+q.p)*w*.012,yy=y+q.v*ry*.47+Math.sin(q.u*4+clock*.8+q.p)*ry*.34,edge=Math.max(0,1-Math.hypot(q.u*.7,q.v*.63));dot(xx,yy,q.r,q.a*life*edge*.93*weight,q.r>1.25)}}}
function treeAnchor(){const m=tree.getScreenCTM(),b=scene.getBoundingClientRect();if(!m)return {x:w*.62,y:h*.78};const p=new DOMPoint(0,-39).matrixTransform(m);return{x:p.x-b.left,y:p.y-b.top}}
function localEddies(dt,weight=1){const anchor=treeAnchor();pointer.strength=clamp(pointer.strength+dt*(pointer.active?2.0:-.9),0,1);const rx=clamp(w*.16,55,150),ry=clamp(h*.105,22,50);for(const q of eddy){const t=(clock*.075+q.phase)%1,angle=t*Math.PI*2+q.p*.1,life=Math.sin(t*Math.PI);const x=anchor.x+Math.cos(angle)*rx*q.r+Math.sin(clock*.27+q.p)*12,y=anchor.y+Math.sin(angle)*ry*q.r+Math.sin(angle*2+q.p)*5;depthDot(x,y,q.size,q.a*life*.85*weight,q.size>1.4,Math.sin(angle)<0)}}
// Experiment 17: active-visible time, not wall-clock time. Smooth envelopes avoid resets.
function smooth01(x){x=clamp(x,0,1);return x*x*(3-2*x)}
function envelope(t,start,end,ramp){return smooth01((t-start)/ramp)*smooth01((end-t)/ramp)}
// First gust arrives early; later intervals vary rather than repeat at a fixed cadence.
function fusionGust(t){if(t<28)return envelope(t,6,17,2.4)*.85;const phase=(t-28)%100;return Math.max(envelope(phase,10,21,3)*.82,envelope(phase,45,55,2.7)*.74,envelope(phase,80,92,3)*.87)}
function layers17(dt){
 const engaged=treeHover||treeFocus;
 if(engaged){treeHold+=dt;if(treeHold>=.65)exploreUntil=clock+10}else treeHold=0;
 const goal=engaged||clock<exploreUntil?1:0;exploreLevel+= (goal-exploreLevel)*(1-Math.exp(-dt*(goal?2.1:.85)));
 if(motionMode==='fusion'){const discovered=(engaged&&treeHold>=.65)||clock<exploreUntil;fusionLevel+=(Number(discovered)-fusionLevel)*(1-Math.exp(-dt*(discovered?2.1:.85)));return {gust:fusionGust(clock),swirl:.12+.82*fusionLevel};}
 if(motionMode==='nature')return {gust:envelope(clock%28,6,17,2.4)*.85,swirl:.32+.48*exploreLevel};
 if(motionMode==='explore')return {gust:envelope(clock,12,23,2.4),swirl:exploreLevel};
 return {gust:motionMode==='b'?1:0,swirl:motionMode==='c'?1:0};
}
let currentLayers={gust:0,swirl:0};
function report17(){}
function clearSnow(){ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.restore()}
function draw(dt){frontSnow.length=0;clearSnow();if(!enabled||reduced.matches||!w||!h){currentLayers={gust:0,swirl:0};report17();return}clock+=dt;currentLayers=layers17(dt);if(motionMode==='b'){fall(dt,'b');groundGusts()}else if(motionMode==='c'){fall(dt,'c');localEddies(dt);finishDepth()}else if(motionMode==='nature'||motionMode==='explore'||motionMode==='fusion'){fall(dt,'a',true,currentLayers.swirl);groundGusts(currentLayers.gust);localEddies(dt,currentLayers.swirl);finishDepth()}else fall(dt,motionMode);report17()}
function tick(t){frame=0;if(disposed||!scene.isConnected)return;if(!enabled||reduced.matches){draw(0);last=0;return}if(!visible||document.hidden)return;try{draw(last?Math.min(.05,(t-last)/1000):0);last=t;frame=requestAnimationFrame(tick)}catch(error){broken=svg;cleanup();console.warn('Living Valley: original artwork restored',error);later()}}function wake(){if(disposed||!scene.isConnected)return;if(!enabled||reduced.matches){stop();draw(0);return}if(!frame&&visible&&!document.hidden){last=0;frame=requestAnimationFrame(tick)}}function stop(){cancelAnimationFrame(frame);frame=0;last=0}

 function align(){const halo=skyWash.firstElementChild,cx=moon.getAttribute('cx');if(halo&&halo.getAttribute('cx')!==cx)halo.setAttribute('cx',cx)}
 const ro=new ResizeObserver(()=>{try{reset(true);wake()}catch(error){broken=svg;cleanup();console.warn('Living Valley: original artwork restored',error);later()}}),io=new IntersectionObserver(([entry])=>{visible=!!entry?.isIntersecting;visible?wake():stop()}),mo=new MutationObserver(align);
 disposeMotion=()=>{stop();ro.disconnect();io.disconnect();mo.disconnect()};
 function resetInteraction(){pointer.active=false;treeHover=false;treeFocus=false;treeHold=0}
 function nearTree(e){const b=scene.getBoundingClientRect(),a=treeAnchor();return Math.hypot(e.clientX-b.left-a.x,e.clientY-b.top-a.y)<Math.max(45,Math.min(w,h)*.20)}
 scene.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const b=scene.getBoundingClientRect();pointer.x=e.clientX-b.left;pointer.y=e.clientY-b.top;pointer.active=true;treeHover=nearTree(e)||!!e.target.closest?.('.ch-entry')},{...opt,passive:true});
 scene.addEventListener('pointerleave',resetInteraction,{...opt,passive:true});scene.addEventListener('focusin',e=>{treeFocus=!!e.target.closest?.('.ch-entry')},opt);scene.addEventListener('focusout',()=>{treeFocus=false},opt);
 scene.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!e.target.closest?.('a,button')&&nearTree(e))exploreUntil=clock+10},{...opt,passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();resetInteraction()}else wake()},opt);
 reduced.addEventListener('change',()=>{stop();clearSnow();if(!reduced.matches&&enabled){draw(0);wake()}},opt);
 variant='d';e18Art();motionMode='fusion';enabled=P.resolve().snow;visible=false;scene.append(cv);scene.classList.add('ws-living-valley');ro.observe(scene);io.observe(scene);mo.observe(moon,{attributes:true,attributeFilter:['cx']});reset();wake();
 return {scene,svg,seasonal,dispose:cleanup,sync(){const on=P.resolve().snow;if(on!==enabled){enabled=on;stop();draw(0);wake()}if(reduced.matches)clearSnow();align()}};
 }catch(error){cleanup();throw error}
}
function sync(){queued=false;const next=target();if(current&&(!next||next.scene!==current.scene||next.svg!==current.svg||broken===current.svg)){current.dispose();current=null}if(!next)return;if(current){current.sync();return}if(broken===next.svg)return;try{current=mountValley(next.scene,next.svg,next.seasonal);if(!current)broken=next.svg}catch(error){broken=next.svg;console.warn('Living Valley: original artwork retained',error)}}
function later(){if(!queued){queued=true;queueMicrotask(sync)}}
new MutationObserver(later).observe(main,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});new MutationObserver(later).observe(root,{attributes:true,attributeFilter:['data-ws-edition','data-season','data-ws-ch-snow','data-theme','lang']});document.addEventListener('ws-edition-changed',later);window.addEventListener('pageshow',later);later();
})();
