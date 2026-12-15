'use strict';
const assert=require('node:assert/strict');
const {verify}=require('./gate.cjs');
const plan=require('./fixtures/chronos-dialog.json');
assert.equal(verify(plan).status,'PASS');
assert.equal(verify({...plan,release:undefined}).productFiles.length,6);
const rejects=[
 {...plan,productFiles:plan.productFiles.slice(1)},
 {...plan,productFiles:[...plan.productFiles,'index.html']},
 {...plan,productFiles:[...plan.productFiles,plan.candidateOnlyFiles[0]]},
 {...plan,candidateOnlyFiles:[]},
 {...plan,release:plan.candidate},
 {...plan,release:plan.base},
 {...plan,base:'main'},
 {...plan,productFiles:[...plan.productFiles,'../escape']},
 {...plan,productFiles:[...plan.productFiles,plan.productFiles[0]]},
];
for(const p of rejects)assert.throws(()=>verify(p));
console.log('PASS historical release, pre-release plan, nine rejection cases');
