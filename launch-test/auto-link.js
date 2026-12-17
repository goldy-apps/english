(()=>{'use strict';
const api='https://goldy-apps-launch.onrender.com';
const standalone=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches;
if(!standalone||!('serviceWorker'in navigator)||!('Notification'in window)||!('PushManager'in window))return;
let busy=false,lastSync=0,lastUid='',priorUser=null;
function bytes(s){return Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-s.length%4)%4)),x=>x.charCodeAt(0))}
async function call(path,body){const r=await fetch(api+path,{method:body?'POST':'GET',credentials:'omit',cache:'no-store',...(body?{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('launch service unavailable');return r.json()}
async function active(reg){if(reg.active)return;const worker=reg.installing||reg.waiting;if(!worker)throw Error('worker unavailable');await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('worker timeout')),12000);const check=()=>{if(reg.active||worker.state==='activated'){clearTimeout(timeout);worker.removeEventListener('statechange',check);resolve()}else if(worker.state==='redundant'){clearTimeout(timeout);worker.removeEventListener('statechange',check);reject(Error('worker redundant'))}};worker.addEventListener('statechange',check);check()})}
async function sync(){
if(busy)return;busy=true;
try{
const account=await window.GoldyAccount?.whenReady?.();if(!account?.ready)return;
const user=account.user;const old=priorUser;priorUser=user||null;
if(!user?.emailVerified){
 if(old){const reg=await navigator.serviceWorker.getRegistration('/english/launch-test/');const sub=reg?.scope===new URL('/english/launch-test/',location.origin).href?await reg.pushManager.getSubscription():null;if(sub){try{await call('/revoke',{idToken:await old.getIdToken(),subscription:sub.toJSON()})}catch{}await sub.unsubscribe()}}
 lastUid='';lastSync=0;return
}
if(Notification.permission!=='granted')return;
if(lastUid===user.uid&&Date.now()-lastSync<300000)return;
const reg=await navigator.serviceWorker.register('/english/launch-test/sw.js?v=20261217-1621',{scope:'/english/launch-test/'});await active(reg);
let sub=await reg.pushManager.getSubscription();const pub=await call('/key');const wanted=bytes(pub.publicKey);
if(sub&&(!sub.options.applicationServerKey||Array.from(new Uint8Array(sub.options.applicationServerKey)).join()!==Array.from(wanted).join())){await sub.unsubscribe();sub=null}
// Prior system permission only; never silently request notification permission.
if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:wanted});
if(window.GoldyAccount.state()?.uid!==user.uid)return;
await call('/authorize',{idToken:await user.getIdToken(),subscription:sub.toJSON()});lastUid=user.uid;lastSync=Date.now();
}catch{}finally{busy=false}}
window.addEventListener('goldy:account-settled',()=>{lastSync=0;sync()});window.addEventListener('pageshow',sync);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')sync()});sync();
})();