'use strict';
// Deterministic candidate builder; never deploys or enables collection.
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const assert=require('node:assert/strict');
const {build}=require('esbuild');
const root=path.resolve(__dirname,'..');
const hash=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const expectedLock='0d54de3d94cc77dd01c741fe9bf00d885f60a61c1c3ebd94647f86d3d552bd95';
const expectedSDK='d046aa73fb0ad63203be28b6611293c12068c8a511cbe40d4249f333785bc427';
const config=JSON.parse(fs.readFileSync(path.join(__dirname,'chronos-config.json'),'utf8'));
const source=fs.readFileSync(path.join(root,'tools/course-planner.html'),'utf8');
const observe=fs.readFileSync(path.join(root,'tools/snow-foundation/observe.js'),'utf8');
const consent=fs.readFileSync(path.join(root,'tools/snow-foundation/observe-consent.js'),'utf8');
const adapter=fs.readFileSync(path.join(__dirname,'chronos-consent.js'),'utf8');
const script=(id,code,attr='')=>{
  assert.ok(!/<\/script/i.test(code),'Unexpected script terminator in '+id);
  return '<script id="'+id+'"'+attr+'>\n'+code+'\n</script>\n';
};
const out=path.resolve(process.argv[2]||'observe-candidate-dist');
assert.ok(config.enabled===false&&config.dsn===''&&config.environment==='production','Candidate must remain disabled');
assert.deepEqual(config.files,['https://whistling-snow.github.io/tools/course-planner.html']);
assert.equal(hash(fs.readFileSync(path.join(root,'package-lock.json'))),expectedLock,'Dependency lock changed');
assert.equal(source.split('</head>').length,2);
assert.ok(!source.includes('id="snow-observe-sdk"'),'Use original uninstrumented product shell');
(async()=>{
 const result=await build({stdin:{contents:'export {init,globalHandlersIntegration,makeFetchTransport} from "@sentry/browser";',resolveDir:root},bundle:true,write:false,minify:true,format:'iife',globalName:'SnowObserveSDK',target:'es2020',legalComments:'inline',metafile:true});
 const bundle=result.outputFiles[0].text;
 assert.equal(hash(bundle),expectedSDK,'SDK bundle differs from browser-tested digest');
 const contributors=new Set();
 for(const output of Object.values(result.metafile.outputs)){
   for(const [input,meta] of Object.entries(output.inputs)){
     if(!meta.bytesInOutput)continue;
     const m=input.replaceAll('\\','/').match(/(?:^|\/)node_modules\/((?:@[^/]+\/)?[^/]+)\//);
     if(m)contributors.add(m[1]);
   }
 }
 assert.ok(contributors.has('@sentry/browser')&&contributors.has('@sentry/core'),'Cannot establish bundled dependency list');
 const notices=[];
 for(const name of [...contributors].sort()){
   const dir=path.join(root,'node_modules',name);
   const manifest=JSON.parse(fs.readFileSync(path.join(dir,'package.json'),'utf8'));
   const files=fs.readdirSync(dir).filter(f=>/^(licen[cs]e|notice|copying)(?:\.(txt|md|markdown))?$/i.test(f)).sort();
   assert.ok(files.some(f=>/^licen[cs]e|^copying/i.test(f)),'Missing license text: '+name);
   notices.push(name+' '+manifest.version+' ('+manifest.license+')\n'+files.map(f=>f+'\n'+fs.readFileSync(path.join(dir,f),'utf8')).join('\n\n'));
 }
 const license=notices.join('\n\n====================\n\n')+'\n';
 const startup='ChronosObserve.mount('+JSON.stringify(config)+');';
 const head=script('snow-observe-sdk',bundle)+script('snow-foundation-observe',observe)+script('snow-observe-consent',consent)+script('chronos-observe-adapter',adapter)+script('chronos-observe-config',startup)+script('snow-observe-licenses',license,' type="text/plain"');
 const html=source.replace('</head>',head+'</head>');
 assert.equal(html.replace(head,''),source,'Unexpected change to original product');
 fs.mkdirSync(out,{recursive:true});
 const files={'course-planner.html':html,'observe-sdk.js':bundle,'OBSERVE-LICENSES.txt':license,'package-lock.json':fs.readFileSync(path.join(root,'package-lock.json'))};
 for(const [name,body] of Object.entries(files))fs.writeFileSync(path.join(out,name),body);
 const manifest={status:'DISABLED_CANDIDATE',enabled:false,contributors:[...contributors].sort(),files:Object.fromEntries(Object.entries(files).map(([name,body])=>[name,{bytes:Buffer.byteLength(body),sha256:hash(body)}]))};
 fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 console.log(JSON.stringify(manifest,null,2));
 console.log('PASS frozen dependency and SDK hashes; original Chronos shell unchanged; license notices embedded; telemetry disabled');
})().catch(e=>{console.error(e);process.exitCode=1});
