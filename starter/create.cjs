'use strict';
const fs=require('node:fs'),path=require('node:path');
const foundation=path.resolve(__dirname,'../tools/snow-foundation');
const read=name=>fs.readFileSync(path.join(foundation,name),'utf8');
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
function build(config){
 if(!config||typeof config.name!=='string'||!config.name.trim())throw Error('A nonempty product name is required');
 const name=escape(config.name.trim()),description=escape(config.description||'新的 Whistling Snow 作品。');
 const css=['theme.css','motion.css','feedback.css','dialog.css','footer.css'].map(read).join('\n');
 const scripts=['feedback.js','dialog.js','footer.js','observe.js','observe-consent.js'].map(read).join('\n');
 if(/<\/style/i.test(css)||/<\/script/i.test(scripts))throw Error('Unsafe inline source');
 return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${name} — Whistling Snow</title><style>
${css}
*{box-sizing:border-box}body{margin:0;color:var(--sf-color-text);background:var(--sf-color-canvas);font:var(--sf-font-size)/var(--sf-line-height) var(--sf-font-ui);--blue:var(--sf-color-accent)}main{max-width:760px;margin:auto;padding:max(24px,env(safe-area-inset-top)) 20px max(24px,env(safe-area-inset-bottom))}header small{letter-spacing:.12em;color:var(--sf-color-muted)}h1{font-size:clamp(28px,6vw,48px);margin:12px 0}.card{padding:20px;border:1px solid var(--sf-color-line);border-radius:var(--sf-radius-card);background:var(--sf-color-surface);margin-top:20px}button{font:inherit;min-height:44px;padding:9px 14px;border:1px solid var(--sf-color-control-border);background:var(--sf-color-surface);color:var(--sf-color-text);border-radius:var(--sf-radius-control);cursor:pointer}button.primary{background:var(--sf-color-accent);color:#fff}button:focus-visible{outline:2px solid var(--sf-color-accent);outline-offset:3px}.sf-dialog-overlay{position:fixed;inset:0;display:grid;place-items:center;padding:18px;background:#20304788;z-index:90}.sf-dialog-panel{background:var(--sf-color-surface);width:min(440px,100%);max-height:85dvh;overflow:auto;border-radius:var(--sf-radius-dialog);padding:20px}.sf-dialog-head{display:flex;align-items:center;justify-content:space-between;gap:12px}.sf-dialog-head h2{font-size:20px;margin:0}.sf-dialog-kicker{color:var(--sf-color-muted);font-size:11px}.sf-dialog-body,.sf-dialog-footer{margin-top:16px}.sf-dialog-error:empty{display:none}
@media(max-width:600px) and (orientation:portrait){.sf-dialog-overlay[data-presentation=auto]{align-items:end;padding:0}.sf-dialog-panel{padding-bottom:max(20px,env(safe-area-inset-bottom))}}
</style></head><body><main id="app"><header><small>WHISTLING SNOW / PRODUCT STARTER</small><h1>${name}</h1><p>${description}</p></header><section class="card" id="product-content"><h2>开始构建</h2><p>此区域留给具体产品。以下是公共组件接入示例。</p><button id="feedback">操作提示</button> <button class="primary" id="dialog">示例面板</button></section><footer class="sf-product-footer" style="margin-top:24px;padding-top:10px;border-top:1px solid var(--sf-color-line)"><span class="sf-footer-meta">WHISTLING SNOW · STARTER</span><nav class="sf-footer-actions" aria-label="产品支持"><button type="button" id="privacy" class="sf-footer-link">隐私说明</button></nav><div id="footer-stash" hidden><div id="privacy-content" class="sf-footer-panel"><section><h3>错误监控</h3><p>默认关闭。当前模板没有配置 Sentry，不会发送错误。具体产品必须单独确定数据边界并由用户主动开启。</p></section></div></div></footer></main><div id="overlay-root"></div>
<script>${scripts}
const app=document.getElementById('app'),root=document.getElementById('overlay-root'),feedback=SnowFeedback.create();
let active=null,origin=null,previousOverflow='';
function close(){if(!active)return;active.overlay.remove();active=null;app.inert=false;document.body.style.overflow=previousOverflow;origin?.focus({preventScroll:true});origin=null;}
document.getElementById('feedback').onclick=()=>feedback.show('示例操作完成。',{type:'success'});
document.getElementById('dialog').onclick=()=>{if(active)return;feedback.close();origin=document.activeElement;previousOverflow=document.body.style.overflow;active=SnowDialog.create({title:'示例面板',kicker:'SNOW FOUNDATION',presentation:'auto',onClose:close});const p=document.createElement('p');p.textContent='替换这里的内容即可开始构建产品。';active.body.append(p);root.append(active.overlay);app.inert=true;document.body.style.overflow='hidden';active.close.focus({preventScroll:true});};
SnowProductFooter.mount({stash:document.getElementById('footer-stash'),modalRoot:root,openDialog:title=>{if(active)return null;feedback.close();origin=document.activeElement;previousOverflow=document.body.style.overflow;active=SnowDialog.create({title,kicker:'SNOW FOUNDATION',presentation:'auto',onClose:close});root.append(active.overlay);app.inert=true;document.body.style.overflow='hidden';active.close.focus({preventScroll:true});return active.body;},panels:[{button:document.getElementById('privacy'),content:document.getElementById('privacy-content'),title:'隐私说明'}]});
document.addEventListener('keydown',e=>SnowDialog.handleKeys(e,active?.panel,close));
</script></body></html>\n`;
}
module.exports={build};
if(require.main===module){try{const [, , config,output]=process.argv;if(!config||!output)throw Error('Usage: node starter/create.cjs config.json output.html');const html=build(JSON.parse(fs.readFileSync(config,'utf8')));fs.writeFileSync(output,html,{flag:'wx'});console.log('Created '+output);}catch(e){console.error(e.message);process.exitCode=1;}}
