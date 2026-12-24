(()=>{'use strict';
if(window.top!==window||!/^\/english\/(?:index\.html)?$/.test(location.pathname))return;
const api='https://goldy-apps-launch.onrender.com';const language=()=>{try{return localStorage.getItem('goldy.english.interface-language')==='en'?'en':'zh'}catch{return 'zh'}};
const standalone=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches;
// Browser entry is independent of the once-per-day installation guide.
// A notification click is the result of an existing wake request, not a new browser entry.
const entryUrl=new URL(location.href);
const notified=entryUrl.searchParams.get('goldy-notified')==='1'||entryUrl.searchParams.get('goldy-confirm')==='1';
if(notified){entryUrl.searchParams.delete('goldy-notified');entryUrl.searchParams.delete('goldy-confirm');try{history.replaceState(history.state,'',entryUrl.href)}catch{}}
if(!standalone){
 if(notified)return;
 let inFlight=false,attempted=false;
 function report(state,code){
   document.documentElement.dataset.goldyLaunchState=state;
   if(code!=null)document.documentElement.dataset.goldyLaunchCode=String(code);
   window.dispatchEvent(new CustomEvent('goldy:launch-status',{detail:{state,code}}));
 }
 async function openFromBrowser(){
   if(inFlight||attempted||document.visibilityState==='hidden')return;
   inFlight=true;attempted=true;report('checking');
   try{
     const account=await window.GoldyAccount?.whenReady?.();
     if(!account?.ready){report('account-unavailable');return}
     const user=account.user;
     if(!user?.emailVerified){report('no-account-session');return}
     const idToken=await user.getIdToken();
     const requestId=crypto.randomUUID(),payload=JSON.stringify({idToken,requestId,app:'english',lang:language()});
     let dedup=false;try{const h=await fetch(api+'/healthz',{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(4000)});dedup=h.ok&&(await h.json()).requestIdDedup===true}catch{}
     if(window.GoldyAccount.state?.()?.uid!==user.uid){report('account-changed');return}
     const submit=()=>fetch(api+'/open',{method:'POST',headers:{'Content-Type':'application/json'},body:payload,credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(30000)});
     let r;try{r=await submit()}catch(error){if(!dedup||window.GoldyAccount.state?.()?.uid!==user.uid)throw error;r=await submit()}
     report(r.status===202?'request-accepted':r.status===404||r.status===410?'no-authorized-device':r.status===401?'account-not-authorized':r.status===429?'rate-limited':r.status===409?'request-already-registered':'request-failed',r.status);
   }catch{report('request-failed')}finally{inFlight=false}
 }
 window.addEventListener('pageshow',e=>{if(e.persisted){attempted=false;openFromBrowser()}});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&!attempted)openFromBrowser()});
 // Do not navigate away, request permissions, open a popup or impersonate an installed PWA.
 openFromBrowser();
 return;
}
if(!('serviceWorker'in navigator)||!('Notification'in window)||!('PushManager'in window))return;
let busy=false,lastSync=0,lastUid='',lastLocale='',priorUser=null,syncAgain=false;
function bytes(s){return Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-s.length%4)%4)),x=>x.charCodeAt(0))}
async function call(path,body){const r=await fetch(api+path,{method:body?'POST':'GET',credentials:'omit',cache:'no-store',...(body?{headers:{'Content-Type':'application/json'},body:JSON.stringify({...body,app:'english'})}:{}),signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('launch service unavailable');return r.json()}
async function active(reg){if(reg.active)return;const worker=reg.installing||reg.waiting;if(!worker)throw Error('worker unavailable');await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('worker timeout')),12000);const check=()=>{if(reg.active||worker.state==='activated'){clearTimeout(timeout);worker.removeEventListener('statechange',check);resolve()}else if(worker.state==='redundant'){clearTimeout(timeout);worker.removeEventListener('statechange',check);reject(Error('worker redundant'))}};worker.addEventListener('statechange',check);check()})}
async function sync(){
if(busy){syncAgain=true;return}busy=true;
try{
const account=await window.GoldyAccount?.whenReady?.();if(!account?.ready)return;
const user=account.user;const old=priorUser;priorUser=user||null;
if(!user?.emailVerified){
 if(old){const reg=await navigator.serviceWorker.getRegistration('/english/launch-test/');const sub=reg?.scope===new URL('/english/launch-test/',location.origin).href?await reg.pushManager.getSubscription():null;if(sub){try{await call('/revoke',{idToken:await old.getIdToken(),subscription:sub.toJSON()})}catch{}await sub.unsubscribe()}}
 lastUid='';lastLocale='';lastSync=0;return
}
if(Notification.permission!=='granted')return;
if(lastUid===user.uid&&lastLocale===language()&&Date.now()-lastSync<300000)return;
const reg=await navigator.serviceWorker.register('/english/launch-test/sw.js?v=20261217-1821',{scope:'/english/launch-test/'});await active(reg);
let sub=await reg.pushManager.getSubscription();const pub=await call('/key');const wanted=bytes(pub.publicKey);
if(sub&&(!sub.options.applicationServerKey||Array.from(new Uint8Array(sub.options.applicationServerKey)).join()!==Array.from(wanted).join())){await sub.unsubscribe();sub=null}
// Prior system permission only; never silently request notification permission.
if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:wanted});
if(window.GoldyAccount.state()?.uid!==user.uid)return;
const locale=language();await call('/authorize',{idToken:await user.getIdToken(),subscription:sub.toJSON(),lang:locale});lastUid=user.uid;lastLocale=locale;lastSync=Date.now();
}catch{}finally{busy=false;if(syncAgain){syncAgain=false;void sync()}}}
window.addEventListener('goldy:brand-languagechange',e=>{if(e.detail?.app==='english'){lastSync=0;void sync()}});window.addEventListener('goldy:account-settled',()=>{lastSync=0;sync()});window.addEventListener('pageshow',sync);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')sync()});sync();
})();
