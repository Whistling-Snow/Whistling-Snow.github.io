// Build only the main-site test surface. Never publish parallel tools from this branch.
import {mkdir,cp,copyFile,writeFile,rm} from 'node:fs/promises';
import {resolve} from 'node:path';
const branch=process.env.CF_PAGES_BRANCH;
if(branch&&branch!=='collection-integration-test-v1')throw Error('Not the Collection test branch');
const out=resolve('_collection_preview');
await rm(out,{recursive:true,force:true});
await mkdir(out,{recursive:true});
await copyFile('index.html',resolve(out,'index.html'));
await cp('assets',resolve(out,'assets'),{recursive:true});
await writeFile(resolve(out,'_headers'),'/*\n  X-Robots-Tag: noindex, nofollow\n  Referrer-Policy: strict-origin-when-cross-origin\n');
await writeFile(resolve(out,'robots.txt'),'User-agent: *\nDisallow: /\n');
await writeFile(resolve(out,'404.html'),'<!doctype html><meta charset="utf-8"><title>Collection test</title><p>此路径未纳入收藏馆测试站。</p><a href="/#collection">返回收藏馆</a>');
console.log('Collection preview built; no tools directories included.');
