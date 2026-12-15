/* Snow Foundation / Release 07 — read-only Git release boundary gate. */
'use strict';
const fs=require('node:fs');
const cp=require('node:child_process');
const assert=require('node:assert/strict');
const git=(...args)=>cp.execFileSync('git',args,{encoding:'utf8',maxBuffer:16*1024*1024});
const full=/^[0-9a-f]{40}$/;
function commit(s){assert.match(s,full,'Use full immutable commit SHA');assert.equal(git('rev-parse','--verify',s+'^{commit}').trim(),s);return s;}
function pathCheck(p){assert.ok(typeof p==='string'&&p.length&& !p.startsWith('/')&&!p.includes('\\')&&!/[\u0000-\u001f\u007f]/.test(p)&&!p.split('/').some(x=>!x||x==='.'||x==='..'), 'Invalid repository path');return p;}
function paths(arr){assert.ok(Array.isArray(arr));const set=new Set(arr.map(pathCheck));assert.equal(set.size,arr.length,'Duplicate path');return set;}
function diff(a,b){return git('diff','--name-only','--no-renames','-z',a,b,'--').split('\0').filter(Boolean).sort();}
function entry(ref,p){const r=git('--literal-pathspecs','ls-tree','-z',ref,'--',p).split('\0').filter(Boolean);if(!r.length)return null;assert.equal(r.length,1,'Expected one file');const [meta,name]=r[0].split('\t');assert.equal(name,p);const [mode,type,sha]=meta.split(' ');assert.equal(type,'blob','Only regular files supported');assert.ok(['100644','100755'].includes(mode),'Symlink or unsupported file type');return {mode,sha};}
function same(a,b,msg){assert.deepEqual(a,b,msg);}
function verify(plan){
 const base=commit(plan.base),candidate=commit(plan.candidate);
 cp.execFileSync('git',['merge-base','--is-ancestor',base,candidate],{stdio:'ignore'});
 const product=paths(plan.productFiles),test=paths(plan.candidateOnlyFiles||[]);
 assert.ok(product.size,'No product files');
 for(const p of product)assert.ok(!test.has(p),'Product/test overlap: '+p);
 same(diff(base,candidate),[...product,...test].sort(),'Candidate changes differ from explicit allowlist');
 const files=[];
 for(const p of product){const e=entry(candidate,p);assert.ok(e,'Product deletion unsupported in v1: '+p);files.push({path:p,...e});}
 if(plan.release){
  const release=commit(plan.release);
  same(git('show','-s','--format=%P',release).trim(),base,'Release must be a single-parent commit on exact base');
  same(diff(base,release),[...product].sort(),'Release changed unexpected files or omitted product files');
  for(const f of files)same(entry(release,f.path),{mode:f.mode,sha:f.sha},'Released bytes/mode mismatch: '+f.path);
 }
 return {status:'PASS',base,candidate,release:plan.release||null,productFiles:files,candidateOnlyFiles:[...test].sort(),scope:'Git path and blob boundary only; CI success, authorization, deployment and real-device validation are separate gates'};
}
module.exports={verify};
if(require.main===module){try{if(process.argv.length!==3)throw Error('Usage: node release/gate.cjs release-plan.json');console.log(JSON.stringify(verify(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))),null,2));}catch(e){console.error('FAIL:',e.message);process.exitCode=1;}}
