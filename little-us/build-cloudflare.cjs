// Cloudflare Pages/Workers build: publish ONLY current Little Us release assets.
const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const out = path.join(root, 'dist-cloudflare');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const write = (name, value) => fs.writeFileSync(path.join(out, name), value);

const sourceHtml = read('launch.html');
const cssMatch = sourceHtml.match(/href="\.\/(launch-v[\w.-]+\.css)"/);
const jsMatch = sourceHtml.match(/src="\.\/(launch-v[\w.-]+\.js)"/);
if (!cssMatch || !jsMatch) {
  throw new Error('Could not determine active versioned CSS/JS assets from launch.html.');
}
const activeCss = cssMatch[1];
const activeJs = jsMatch[1];

const cspTarget = 'connect-src https://fiqovmuvvshygsvgjfjq.supabase.co;';
if (!sourceHtml.includes(cspTarget)) {
  throw new Error('Unexpected CSP format in launch.html; update build-cloudflare.cjs.');
}
const html = sourceHtml.replace(
  cspTarget,
  "connect-src 'self' https://fiqovmuvvshygsvgjfjq.supabase.co;"
);

const manifest = JSON.parse(read('launch.webmanifest'));
manifest.id = './';
manifest.start_url = './';
manifest.scope = './';

let sw = read('launch-sw.js');
if (
  !sw.includes("new URL('launch.html',root).href") ||
  !sw.includes("['launch.html',") ||
  !sw.includes("new URL('launch.html?open='+tab,root).href")
) {
  throw new Error('Unexpected service worker shell format in launch-sw.js; update build-cloudflare.cjs.');
}
if (!sw.includes(activeCss) || !sw.includes(activeJs)) {
  throw new Error(`launch-sw.js does not match active assets (${activeCss}, ${activeJs}).`);
}
sw = sw
  .replace("new URL('launch.html',root).href", "new URL('./',root).href")
  .replace("['launch.html',", "['./',")
  .replace("new URL('launch.html?open='+tab,root).href", "new URL('./?open='+tab,root).href");

const assets = ['launch-art-v1.js', activeJs, activeCss, 'icon.svg', 'apple-touch-icon.png'];
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const name of assets) fs.copyFileSync(path.join(root, name), path.join(out, name));

write('index.html', html);
write('launch.webmanifest', JSON.stringify(manifest, null, 2) + '\n');
write('launch-sw.js', sw);
write('_headers', `/*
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
write('_redirects', '/launch.html / 302\n/launch / 302\n');
write('404.html', '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>Little Us</title><p>这里没有内容。<a href="/">返回 Little Us</a></p></html>');
console.log(`Little Us Cloudflare release (${activeJs}, ${activeCss}): ${out}`);
