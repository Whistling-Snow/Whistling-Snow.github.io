// Minimal Web Push RFC 8291 + RFC 8292 implementation. No network calls here.
const enc=new TextEncoder();
export const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
export function un64(s){if(typeof s!=='string'||!/^[A-Za-z0-9_-]+$/.test(s))throw Error('bad base64url');return Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-s.length%4)%4)),c=>c.charCodeAt(0));}
export function concat(...arrays){const out=new Uint8Array(arrays.reduce((n,a)=>n+a.length,0));let i=0;for(const a of arrays){out.set(a,i);i+=a.length}return out}
async function hkdf(ikm,salt,info,size){const k=await crypto.subtle.importKey('raw',ikm,'HKDF',false,['deriveBits']);return new Uint8Array(await crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt,info},k,size*8))}
export async function encryptPayload(ua,auth,payload,fixture){
 if(ua.length!==65||ua[0]!==4||auth.length!==16||payload.length>3000)throw Error('invalid subscription');
 const recipient=await crypto.subtle.importKey('raw',ua,{name:'ECDH',namedCurve:'P-256'},false,[]);
 const sender=fixture?.pair||await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']);
 const pub=new Uint8Array(await crypto.subtle.exportKey('raw',sender.publicKey));
 const shared=new Uint8Array(await crypto.subtle.deriveBits({name:'ECDH',public:recipient},sender.privateKey,256));
 const salt=fixture?.salt||crypto.getRandomValues(new Uint8Array(16));if(salt.length!==16)throw Error('invalid salt');
 const ikm=await hkdf(shared,auth,concat(enc.encode('WebPush: info'),new Uint8Array([0]),ua,pub),32);
 const cek=await hkdf(ikm,salt,enc.encode('Content-Encoding: aes128gcm\0'),16);
 const nonce=await hkdf(ikm,salt,enc.encode('Content-Encoding: nonce\0'),12);
 const key=await crypto.subtle.importKey('raw',cek,'AES-GCM',false,['encrypt']);
 const ciphertext=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:nonce,tagLength:128},key,concat(payload,new Uint8Array([2]))));
 const header=new Uint8Array(21);header.set(salt);new DataView(header.buffer).setUint32(16,4096,false);header[20]=pub.length;
 return concat(header,pub,ciphertext);
}
export function allowedEndpoint(raw){
 try{const u=new URL(raw);if(u.protocol!=='https:'||u.username||u.password||u.port||u.hash||raw.length>2048)return null;const h=u.hostname;if((h==='push.apple.com'||h.endsWith('.push.apple.com'))&&u.pathname.length>1)return u;if(h==='fcm.googleapis.com'&&u.pathname.startsWith('/fcm/send/'))return u;if(h==='updates.push.services.mozilla.com'&&u.pathname.length>1)return u;return null}catch{return null}
}
export async function generateVapid(){const k=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);return {public_key:b64(await crypto.subtle.exportKey('raw',k.publicKey)),private_key:await crypto.subtle.exportKey('jwk',k.privateKey)}}
export async function vapidAuthorization(u,publicKey,jwk,subject){
 const pub=un64(publicKey);if(pub.length!==65||pub[0]!==4||b64(concat(new Uint8Array([4]),un64(jwk.x),un64(jwk.y)))!==publicKey)throw Error('invalid signing key');
 const key=await crypto.subtle.importKey('jwk',jwk,{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
 const head=b64(enc.encode(JSON.stringify({typ:'JWT',alg:'ES256'})));
 const claims=b64(enc.encode(JSON.stringify({aud:u.origin,exp:Math.floor(Date.now()/1000)+43200,sub:subject})));
 const msg=head+'.'+claims;const sig=new Uint8Array(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,enc.encode(msg)));if(sig.length!==64)throw Error('invalid signature');
 return 'vapid t='+msg+'.'+b64(sig)+', k='+publicKey;
}
