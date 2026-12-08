/* Original, synthesized, opt-in ornament Foley. No media requests or automatic playback. */
(()=>{'use strict';let context=null,master=null,voice=null,serial=0,last=-Infinity;const P=window.WSChristmasPreferences;
// Public-domain Jingle Bells chorus, one note per accepted bell touch.
const bellMelody=[76,76,76,76,76,76,76,79,72,74,76,77,77,77,77,77,76,76,76,76,74,74,76,74,79,76,76,76,76,76,76,76,79,72,74,76,77,77,77,77,77,76,76,76,76,79,79,77,74,72];
// Traditional public-domain We Wish You a Merry Christmas, in C: main phrase and Good Tidings.
const merryMelody=[67,72,72,74,72,71,69,69,69,74,74,76,74,72,71,67,67,76,76,77,76,74,72,69,67,67,69,74,71,72,67,72,72,72,71,71,72,71,69,67,74,76,74,74,72,72,79,79,79,79,81,74,71,72];
const melodyKey='ws-christmas-bell-melody-v1';let melody='jingle',bellStep=0;try{if(localStorage.getItem(melodyKey)==='merry')melody='merry'}catch{}
function switchMelody(){melody=melody==='jingle'?'merry':'jingle';bellStep=0;silence();try{localStorage.setItem(melodyKey,melody)}catch{}play('switch')}
window.addEventListener('storage',e=>{if(e.key===melodyKey){const next=e.newValue==='merry'?'merry':'jingle';if(next!==melody){melody=next;bellStep=0;silence()}}});
const sequence=()=>melody==='merry'?merryMelody:bellMelody;
const tones={switch:[[1720,.24,.26],[2580,.10,.18]],gleam:[[1040,.42,.22],[1590,.12,.12]],snow:[[1450,.30,.16],[2110,.12,.10]],moon:[[620,.36,.24],[1030,.10,.13]],warmth:[[1120,.35,.22],[1740,.12,.14]]};
function available(){return !!(window.AudioContext||window.webkitAudioContext)}
function enabled(){return P.resolve().sound&&!document.hidden}
function init(){if(!available()||!enabled())return null;if(!context||context.state==='closed'){const C=window.AudioContext||window.webkitAudioContext;context=new C();master=context.createGain();master.gain.value=.095;master.connect(context.destination)}return context}
function stopVoice(){if(!voice)return;const v=voice;voice=null;for(const source of v.sources){try{source.stop()}catch{}}try{v.gain.disconnect()}catch{}}
function silence(){serial++;stopVoice();last=-Infinity}
function prime(){try{const c=init();if(c?.state==='suspended'||c?.state==='interrupted')Promise.resolve(c.resume()).catch(()=>{})}catch{}}
function bellStrike(c,at,g,sources){
// Small bright hanging bell: dominant upper modes, sharp clapper, short airy decay.
const modes=[[1720,.29,.12],[1731,.045,.09],[2846,.18,.075],[3892,.105,.053],[3911,.032,.045],[4870,.075,.033],[5890,.044,.022],[6870,.021,.014],[7850,.009,.009]];
const midi=sequence()[bellStep];
const pitch=440*2**((midi-57)/12);
const variation=(pitch/1720)*(1+(Math.random()-.5)*.002);
for(const [f,a,tau] of modes){const o=c.createOscillator(),e=c.createGain();o.type='sine';o.frequency.value=f*variation;e.gain.setValueAtTime(.0001,at);e.gain.linearRampToValueAtTime(a,at+.0009);e.gain.exponentialRampToValueAtTime(Math.max(.0001,a*Math.exp(-.47/tau)),at+.47);e.gain.linearRampToValueAtTime(0,at+.50);o.connect(e);e.connect(g);sources.push(o);o.start(at);o.stop(at+.505)}
const len=Math.ceil(c.sampleRate*.018),buffer=c.createBuffer(1,len,c.sampleRate),d=buffer.getChannelData(0);let prev=0;for(let i=0;i<len;i++){const x=Math.random()*2-1;d[i]=(x-.58*prev)*Math.exp(-i/(c.sampleRate*.0018));prev=x}const n=c.createBufferSource(),f=c.createBiquadFilter(),e=c.createGain();n.buffer=buffer;f.type='bandpass';f.frequency.value=4400;f.Q.value=1.2;e.gain.value=.12;n.connect(f);f.connect(e);e.connect(g);sources.push(n);n.start(at);n.stop(at+.018)
}
function play(id){if(!enabled()||(!tones[id]&&id!=='unsent'&&id!=='bell'))return;const stamp=performance.now();if(stamp-last<115)return;last=stamp;const token=++serial;try{const c=init();if(!c)return;const start=()=>{if(token!==serial||!enabled()||c.state!=='running')return;stopVoice();const at=c.currentTime+.012,g=c.createGain();g.connect(master);const sources=[];voice={gain:g,sources};const end=at+(id==='bell'?.54:id==='unsent'?.22:.36);g.gain.setValueAtTime(1,at);g.gain.setValueAtTime(1,end-.025);g.gain.linearRampToValueAtTime(0,end);
if(id==='bell'){bellStrike(c,at,g,sources);bellStep=(bellStep+1)%sequence().length}else if(id==='unsent'){const length=Math.floor(c.sampleRate*.18),buffer=c.createBuffer(1,length,c.sampleRate),data=buffer.getChannelData(0);let previous=0;for(let i=0;i<length;i++){previous=.62*previous+.38*(Math.random()*2-1);data[i]=previous}const src=c.createBufferSource(),filter=c.createBiquadFilter(),env=c.createGain();src.buffer=buffer;filter.type='bandpass';filter.frequency.value=1250;filter.Q.value=.7;env.gain.setValueAtTime(.0001,at);env.gain.linearRampToValueAtTime(.24,at+.025);env.gain.exponentialRampToValueAtTime(.018,at+.11);env.gain.exponentialRampToValueAtTime(.0001,at+.18);src.connect(filter);filter.connect(env);env.connect(g);sources.push(src);src.start(at);src.stop(at+.18)}else{for(const [f,a,d] of tones[id]){const osc=c.createOscillator(),env=c.createGain();osc.type='sine';osc.frequency.value=f;env.gain.setValueAtTime(.0001,at);env.gain.exponentialRampToValueAtTime(a,at+.012);env.gain.exponentialRampToValueAtTime(.0001,at+d);osc.connect(env);env.connect(g);sources.push(osc);osc.start(at);osc.stop(at+d+.005)}}const v=voice;let remaining=sources.length;for(const s of sources)s.onended=()=>{if(--remaining===0){if(voice===v)voice=null;try{g.disconnect()}catch{}}};};if(c.state==='running')start();else Promise.resolve(c.resume()).then(start).catch(()=>{})}catch{silence()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()});window.addEventListener('pagehide',silence);window.WSChristmasSound={available,prime,play,silence,switchMelody};})();
