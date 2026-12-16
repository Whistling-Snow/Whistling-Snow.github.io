// Public, synthetic test vectors from RFC 8291 Appendix A; never production keys.
import assert from 'node:assert/strict';
import {b64,un64,encryptPayload,allowedEndpoint,generateVapid,vapidAuthorization} from './push-crypto.mjs';
const pub=un64('BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8');
const privateKey=await crypto.subtle.importKey('jwk',{kty:'EC',crv:'P-256',x:b64(pub.slice(1,33)),y:b64(pub.slice(33)),d:'yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw',ext:true},{name:'ECDH',namedCurve:'P-256'},false,['deriveBits']);
const publicKey=await crypto.subtle.importKey('raw',pub,{name:'ECDH',namedCurve:'P-256'},true,[]);
const ua=un64('BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4');
const ciphertext=await encryptPayload(ua,un64('BTBZMqHH6r4Tts7J_aSIgg'),un64('V2hlbiBJIGdyb3cgdXAsIEkgd2FudCB0byBiZSBhIHdhdGVybWVsb24'),{pair:{privateKey,publicKey},salt:un64('DGv6ra1nlYgDCS1FRnbzlw')});
assert.equal(b64(ciphertext.slice(86)),'8pfeW0KbunFT06SuDKoJH9Ql87S1QUrdirN6GcG7sFz1y1sqLgVi1VhjVkHsUoEsbI_0LpXMuGvnzQ');
assert.equal(ciphertext[20],65);
for(const e of ['http://web.push.apple.com/test','https://web.push.apple.com.evil.invalid/test','https://web.push.apple.com@evil.invalid/test','https://web.push.apple.com:8443/test','https://127.0.0.1/test'])assert.equal(allowedEndpoint(e),null);
const url=allowedEndpoint('https://web.push.apple.com/synthetic');assert.ok(url);
const k=await generateVapid();const auth=await vapidAuthorization(url,k.public_key,k.private_key,'https://little-us.ckx0047.workers.dev');
const jwt=auth.match(/^vapid t=([^,]+), k=/)[1];const parts=jwt.split('.');
const verifyKey=await crypto.subtle.importKey('raw',un64(k.public_key),{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
assert.equal(await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},verifyKey,un64(parts[2]),new TextEncoder().encode(parts.slice(0,2).join('.'))),true);
assert.equal(JSON.parse(new TextDecoder().decode(un64(parts[1]))).aud,url.origin);
console.log('RFC8291 ciphertext, VAPID signature, endpoint allowlist: passed');
