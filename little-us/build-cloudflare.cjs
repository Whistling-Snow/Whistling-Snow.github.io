// Cloudflare Pages build: publish ONLY Little Us release assets, no other studio files.
const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const out = path.join(root, 'dist-cloudflare');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const write = (name, value) => fs.writeFileSync(path.join(out, name), value);
const assets = ['launch-art-v1.js','launch-v025.js','launch-v024.css','icon.svg','apple-touch-icon.png'];
const html = read('launch.html').replace('launch-v022.css','launch-v024.css').replace("connect-src https:","connect-src 'self' https:").replace('launch-v022.js','launch-v025.js').replace('V0.2.2','V0.2.5').replace('<button class="full" id="login-button"','<label id="remember-wrap" hidden><input type="checkbox" id="remember-session"> 在我的设备上记住登录（30天）</label><button class="full" id="login-button"').replace('前台自动续期；关闭应用或刷新后仍需登录。','勾选后尝试记住登录；服务暂不可用时仅本次临时登录。请勿在公共设备使用。').replace('页面保留时自动续期，关闭后仍需登录。','可选择记住登录；退出账号会清除本机登录。');
const manifest = JSON.parse(read('launch.webmanifest'));
let sw = read('launch-sw.js');
if (!sw.includes("new URL('launch.html',root).href") || !sw.includes("['launch.html',")) throw new Error('Unexpected service worker shell format; update Cloudflare build.');
sw = sw.replace("new URL('launch.html',root).href","new URL('./',root).href").replace("['launch.html',","['./',");
sw = sw.replace('little-us-launch-shell-v2','little-us-launch-shell-v5').replace('launch-v022.js','launch-v025.js').replace('launch-v022.css','launch-v024.css');
manifest.id = './';
manifest.start_url = './';
manifest.scope = './';
fs.mkdirSync(out,{recursive:true});
for (const name of assets) fs.copyFileSync(path.join(root,name),path.join(out,name));
write('index.html',html.replace(/<a href="\.\/" class="back-link">返回绘本预览<\/a>/g,''));
write('launch.webmanifest',JSON.stringify(manifest,null,2)+'\n');
write('launch-sw.js',sw);
write('_headers',`/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: no-referrer
  X-Robots-Tag: noindex, nofollow
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; worker-src 'self'; img-src 'self' data:; connect-src 'self' https://fiqovmuvvshygsvgjfjq.supabase.co; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
/
  Cache-Control: no-cache
/launch-sw.js
  Cache-Control: no-cache
/launch.webmanifest
  Cache-Control: no-cache
/launch-art-v1.js
  Cache-Control: public, max-age=31536000, immutable
`);
write('_redirects','/launch.html / 302\n/launch / 302\n');
write('404.html','<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>Little Us</title><p>这里没有内容。<a href="/">返回 Little Us</a></p></html>');
console.log('Little Us Cloudflare release: '+out);
