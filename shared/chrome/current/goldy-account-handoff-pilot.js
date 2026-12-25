/* Explicit Goldy Account owner-only handoff pilot. No business data, credentials copy or background polling. */
const HOST='https://goldy-account-handoff-374148900270.asia-southeast1.run.app';
const PROJECT='goldy-apps-account',NAME='goldy-period-account',MAX_AGE=300000;
const tokenShape=/^[A-Za-z0-9_-]{43}$/;
const supported=new Set(['memory','drive']);
const b64=bytes=>btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
export const pilotKey=app=>'goldy.account.handoff.pilot.v1:'+app+':'+NAME;
export function getPilotApp(loc){
 if(loc?.origin!=='https://goldy-apps.github.io')return null;
 const m=String(loc.pathname||'').match(/^\/(memory|drive)\/(?:index\.html)?$/);
 return m&&supported.has(m[1])?m[1]:null;
}
export function pilotEnabled(loc){
 const app=getPilotApp(loc),flags=new URLSearchParams(loc?.search||'').getAll('goldy-handoff-pilot');
 return app&&flags.length===1&&flags[0]==='1'?app:null;
}
const validAuth=auth=>auth?.app?.name===NAME&&auth.app.options?.projectId===PROJECT;
export function createHandoffPilot({app,auth,sdk,storage=window.sessionStorage,cryptoImpl=window.crypto,clock=Date.now,fetchImpl=window.fetch.bind(window)}){
 if(!supported.has(app)||!validAuth(auth)||typeof sdk?.signInWithCustomToken!=='function'||typeof sdk?.beforeAuthStateChanged!=='function')throw Error('pilot/unavailable');
 const key=pilotKey(app);let epoch=0,prepareSerial=0,flight=false,controller=null,expected=null,prepared=null;
 function forget(){try{storage.removeItem(key);return true}catch{return false}}
 function invalidate(){epoch++;prepareSerial++;prepared=null;expected=null;controller?.abort();forget()}
 function observe(user){if(user&&(!expected||user.uid!==expected||user.emailVerified!==true))invalidate()}
 function pending(){
  let record;try{record=JSON.parse(storage.getItem(key)||'null')}catch{return null}
  if(!record)return null;
  if(record.app!==app||!tokenShape.test(record.ticket)||!tokenShape.test(record.verifier)||!tokenShape.test(record.challenge)||!Number.isSafeInteger(record.created)||clock()-record.created<0||clock()-record.created>=MAX_AGE){forget();return null}
  return record
 }
 const urlFor=record=>{const u=new URL('/connect',HOST);u.hash=new URLSearchParams({ticket:record.ticket,challenge:record.challenge,app}).toString();return u.href};
 async function prepare(){
  if(flight||auth.currentUser||pending())throw Error('pilot/account-or-pending');
  const generation=epoch,serial=++prepareSerial,ticket=b64(cryptoImpl.getRandomValues(new Uint8Array(32))),verifier=b64(cryptoImpl.getRandomValues(new Uint8Array(32)));
  const challenge=b64(new Uint8Array(await cryptoImpl.subtle.digest('SHA-256',new TextEncoder().encode(verifier))));
  if(auth.currentUser||generation!==epoch||serial!==prepareSerial||pending())throw Error('pilot/account-or-pending');
  prepared={app,ticket,verifier,challenge};return {href:urlFor(prepared),ticket}
 }
 function start(ticket){
  if(flight||auth.currentUser||pending()||!prepared||prepared.ticket!==ticket)return false;
  const record={...prepared,created:clock()};prepared=null;
  try{storage.setItem(key,JSON.stringify(record));const saved=pending();return saved?.ticket===record.ticket}catch{return false}
 }
 async function redeem(){
  if(flight||auth.currentUser)return {status:'account'};
  const record=pending();if(!record)return {status:'expired'};
  const generation=epoch;
  flight=true;controller=new AbortController();
  let timeout,unblock,secret='';
  const current=()=>epoch===generation&&!auth.currentUser;
  try{
   timeout=setTimeout(()=>controller?.abort(),25000);
   const r=await fetchImpl(HOST+'/api/handoff/redeem',{method:'POST',cache:'no-store',credentials:'omit',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify({app,ticket:record.ticket,verifier:record.verifier}),signal:controller.signal});
   if(!current()){invalidate();return {status:'account'}}
   if(r.status===409){
    if(!pending())return {status:'expired'};
    // Pending/expired/used share a server status; no automatic retry.
    return {status:'pending'}
   }
   if(r.status!==200){invalidate();return {status:'restart'}}
   const data=await r.json();
   if(!current()||pending()?.ticket!==record.ticket){invalidate();return {status:'account'}}
   if(typeof data?.uid!=='string'||!data.uid||data.uid.length>128||typeof data?.customToken!=='string'||data.customToken.length<20||data.customToken.length>8192){invalidate();return {status:'restart'}}
   // One-use ticket consumed. Do not persist, display or log the resulting Firebase custom token.
   if(!forget()){invalidate();return {status:'restart'}}
   secret=data.customToken;data.customToken='';
   expected=data.uid;
   unblock=sdk.beforeAuthStateChanged(auth,next=>{
    // Preserve sign-out and never overwrite an existing session. Wrong/unverified users cannot enter app state.
    if(!next){if(auth.currentUser)invalidate();return}
    if(!current()||next.uid!==expected||next.emailVerified!==true)throw Error('pilot/account-changed')
   });
   if(!current()){invalidate();return {status:'account'}}
   const credential=await sdk.signInWithCustomToken(auth,secret);secret='';
   const user=credential?.user;
   if(epoch!==generation||!user||user.uid!==expected||user.emailVerified!==true||auth.currentUser?.uid!==expected||auth.currentUser?.emailVerified!==true){
    // The blocking hook prevents wrong users. If SDK reports an inconsistent result, do not claim success.
    // Never sign out a distinct concurrently authenticated user.
    if(user&&auth.currentUser===user&&(user.uid!==expected||user.emailVerified!==true)){try{await sdk.signOut(auth)}catch{}}
    invalidate();return {status:'account'}
   }
   return {status:'success'}
  }catch{
   // A lost redeem response might have consumed the ticket; never retry it automatically.
   invalidate();return {status:'restart'}
  }finally{secret='';expected=null;try{unblock?.()}catch{}clearTimeout(timeout);controller=null;flight=false}
 }
 function mount(host,{tr:t,run,isBusy,onSuccess,isVisible}){
  const doc=host.ownerDocument,zone=doc.createElement('section');zone.className='mkt-account-handoff-pilot';host.append(zone);
  const line=(z,e,cls='mkt-description')=>{const p=doc.createElement('p');p.className=cls;p.textContent=t(z,e);return p};
  function message(status,output){const pairs={
   pending:['尚未核对到中央确认，或请求已失效。返回登录中心确认后可再次手动核对。','Central approval is not yet confirmed, or the request is invalid. Return to the centre and check manually.'],
   expired:['连接请求已过期，请重新发起。','Connection expired. Start again.'],
   restart:['连接无法完成，请重新发起测试或使用原登录方式。','Could not complete the connection. Restart the pilot or use regular sign-in.'],
   account:['本机账号已变化，不会替换原登录。','The local account changed. The existing sign-in will not be replaced.'],
   success:['统一账号核对成功，使用本机原登录空间。','Account verified and restored in this app.']
  };output.textContent=t(...(pairs[status]||pairs.restart))}
  function draw(){
   if(!zone.parentNode||auth.currentUser)return;
   zone.replaceChildren();zone.append(line('统一账号接力（仅所有者测试）','Goldy Account handoff (owner-only pilot)'),line('在新窗口使用原账号，经登录中心一次确认后返回本 APP 核对。不会替换现有账号或复制密码。','Use your existing account in the login centre, approve once, then return to verify in this app. Existing sign-in and passwords are not copied or replaced.'));
   const output=line('','', 'mkt-status-msg');output.setAttribute('role','status');
   const entry=doc.createElement('a');entry.className='mkt-secondary';entry.target='_blank';entry.rel='noopener noreferrer';entry.textContent=t('打开统一登录中心','Open shared sign-in centre');
   const resume=doc.createElement('button');resume.type='button';resume.className='mkt-secondary';resume.textContent=t('返回后核对登录','Verify after returning');
   const cancel=doc.createElement('button');cancel.type='button';cancel.className='mkt-link';cancel.textContent=t('取消并重新发起','Cancel and restart');
   function pendingControls(active){resume.hidden=!active;cancel.hidden=!active}
   resume.onclick=()=>{if(isBusy()||auth.currentUser)return;void run(async()=>{const result=await redeem();message(result.status,output);if(result.status==='success'){if(isVisible())onSuccess();return}if(!pending()){draw();const n=zone.querySelector('[role=status]');if(n)message(result.status,n)}})};
   cancel.onclick=()=>{if(isBusy())return;invalidate();draw()};
   zone.append(entry,resume,cancel,output);
   const record=pending();
   if(record){entry.href=urlFor(record);pendingControls(true);entry.onclick=e=>{if(isBusy()||auth.currentUser||!pending())e.preventDefault()};return}
   pendingControls(false);entry.setAttribute('aria-disabled','true');
   entry.onclick=e=>e.preventDefault();
   prepare().then(item=>{
    if(!entry.isConnected||auth.currentUser)return;
    entry.href=item.href;entry.removeAttribute('aria-disabled');
    entry.onclick=e=>{if(isBusy()||auth.currentUser||!start(item.ticket)){e.preventDefault();message('restart',output);return}pendingControls(true);output.textContent=t('请确认后返回本 APP，再点击核对登录。','Approve in the login centre, return to this app, then select Verify.')};
   }).catch(()=>{if(entry.isConnected)message('restart',output)})
  }
  draw();return zone
 }
 return {prepare,start,pending,redeem,invalidate,observe,mount};
}
