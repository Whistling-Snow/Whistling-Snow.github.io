// Test-only adapter for the existing Supabase owner/session + invited guest identity contract.
// No login screen, production storage access, token persistence or hard-coded credential.
export const APP_URL='https://fiqovmuvvshygsvgjfjq.supabase.co';
const validGuest=v=>typeof v==='string'&&/^[0-9a-f]{64}$/.test(v)?v:null;
export async function createSiteHost({client,readGuest,subscribeGuest,schedule=fn=>setTimeout(fn,0)}={}){
 if(location.origin!=="https://whistling-snow.github.io"||!client||String(client.supabaseUrl).replace(/\/$/,'')!==APP_URL||typeof client.rpc!=='function'||typeof client.auth?.onAuthStateChange!=='function'||typeof client.auth?.getSession!=='function'||typeof readGuest!=='function'||typeof subscribeGuest!=='function')throw Error('TEST_HOST_REQUIRED');
 let closed=false,known=false,ownerSession=true,sessionKey=null,userId=null,fingerprint=null,guest=null,revision=0,queued=false;
 const listeners=new Set();
 function notify(){if(closed||queued||!listeners.size)return;queued=true;schedule(()=>{queued=false;if(!closed)for(const fn of [...listeners])fn()})}
 function setSession(session,{unknown=false}={}){
  if(closed)return;
  const key=typeof session?.access_token==='string'&&session.access_token?session.access_token:null;
  const id=typeof session?.user?.id==='string'&&session.user.id?session.user.id:null;
  const has=unknown||!!session;
  if(unknown||!known||has!==ownerSession||key!==sessionKey||id!==userId){revision++;ownerSession=has;sessionKey=key;userId=id;known=!unknown;fingerprint=has&&known&&key&&id?'session-'+revision:null;notify()}
 }
 function pullGuest(){if(closed)return;let next=null;try{next=validGuest(readGuest())}catch{}if(next!==guest){guest=next;notify()}}
 function readIdentity(){if(closed||!known)return {ownerSession:true,ownerFingerprint:null};return ownerSession?{ownerSession:true,ownerFingerprint:fingerprint}:{ownerSession:false,guestToken:guest}}
 function subscribeIdentity(fn){if(closed||typeof fn!=='function')throw Error('SUBSCRIPTION');listeners.add(fn);return ()=>listeners.delete(fn)}
 let authSub=null,guestSub=null;
 function close(){if(closed)return;closed=true;sessionKey=userId=fingerprint=guest=null;listeners.clear();try{authSub?.unsubscribe()}catch{}try{guestSub?.()}catch{}}
 try{
  const sub=client.auth.onAuthStateChange((_event,session)=>setSession(session));
  authSub=sub?.data?.subscription;if(typeof authSub?.unsubscribe!=='function')throw Error('AUTH_SUBSCRIPTION_REQUIRED');
  guestSub=subscribeGuest(pullGuest);if(typeof guestSub!=='function')throw Error('GUEST_SUBSCRIPTION_REQUIRED');pullGuest();
  const captured=revision;
  try{const {data,error}=await client.auth.getSession();if(revision===captured){if(error||!data||!Object.prototype.hasOwnProperty.call(data,'session'))setSession(null,{unknown:true});else setSession(data.session)}}catch{if(revision===captured)setSession(null,{unknown:true})}
  return Object.freeze({client,readIdentity,subscribeIdentity,close});
 }catch(e){close();throw e}
}
