(()=>{'use strict';
const api='https://goldy-apps-launch.onrender.com',u=new URL(location.href),standalone=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches;
const en=u.searchParams.get('lang')==='en'||(!u.searchParams.has('lang')&&(()=>{try{return localStorage.getItem('goldy.english.interface-language')==='en'}catch{return false}})());const t=(z,e)=>en?e:z;document.documentElement.lang=en?'en':'zh-CN';
const $=id=>document.getElementById(id),heading=$('heading'),intro=$('intro'),state=$('state'),action=$('action'),reset=$('reset');
$('brand').textContent=t('金耀魔法英语','Goldy Magic English');$('back').textContent=t('返回魔法英语','Back to Goldy English');
let reg,accountReady;
async function token(){accountReady??=(async()=>{const [a,b,config]=await Promise.all([import('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js'),import('https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js'),import('/english/shared/onboarding/20261215-1332/firebase-config.js')]);const app=a.getApps().find(x=>x.name===config.goldyFirebaseAppName)||a.initializeApp(config.firebaseConfig,config.goldyFirebaseAppName);const auth=b.getAuth(app);await auth.authStateReady();return auth})();const auth=await accountReady;return auth.currentUser?.emailVerified?await auth.currentUser.getIdToken():null}
const requested=u.searchParams.get('local')==='1';

const status=s=>{state.textContent=s};
async function call(path,body){const r=await fetch(api+path,{method:body?'POST':'GET',credentials:'omit',cache:'no-store',...(body?{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(30000)});const j=await r.json();if(!r.ok){const e=Error(j.error||'request failed');e.status=r.status;throw e}return j}
function button(label,fn){action.textContent=label;action.disabled=false;action.onclick=async()=>{action.disabled=true;try{await fn()}catch(e){status(t('操作未完成：','Unable to complete: ')+e.message)}finally{action.disabled=false}}}
function bytes(s){return Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-s.length%4)%4)),x=>x.charCodeAt(0))}
const accountLink=()=>{const link=new URL('../index.html',location.href);link.searchParams.set('account','1');location.assign(link.href)};
async function browser(){
 heading.textContent=t('打开 APP','Open APP');intro.textContent=t('尚未进入桌面 APP，正在检查是否可以使用远程通知。','Not in the installed APP. Checking remote notification availability.');reset.hidden=true;
 async function send(){
  status(t('正在查找已授权的 APP…','Finding your authorized APP…'));
  const idToken=await token();
  if(!idToken){status(t('当前浏览器无法唤起桌面 APP。请从手机桌面打开魔法英语，在分享菜单点击「APP 唤醒与授权」。','This browser could not open the installed APP. Open Goldy English from the Home Screen and choose App launch & authorization.'));return}
  try{await call('/open',{idToken,lang:en?'en':'zh'});status(t('远程通知请求已提交，请点击收到的系统通知。','Remote request submitted. Tap the received system notification.'))}
  catch(e){if(e.status===404||e.status===410){status(t('尚未找到远程授权设备。请从手机桌面打开魔法英语，在分享菜单发送本地通知。','No authorized remote device found. Open Goldy English from the Home Screen and send a local notification from the share menu.'));return}throw e}
 }
 button(t('打开 APP','Open APP'),send);
 if(requested){u.searchParams.delete('local');history.replaceState(null,'',u);await action.onclick()}
}
async function active(reg){
 if(reg.active)return;
 const worker=reg.installing||reg.waiting;if(!worker)throw Error(t('通知组件尚未启动','Notification worker unavailable'));
 await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error(t('通知组件启动超时','Notification worker timeout'))),15000);const check=()=>{if(reg.active||worker.state==='activated'){clearTimeout(timer);worker.removeEventListener('statechange',check);resolve()}else if(worker.state==='redundant'){clearTimeout(timer);worker.removeEventListener('statechange',check);reject(Error(t('通知组件启动失败','Notification worker failed')))}};worker.addEventListener('statechange',check);check()})
}
async function device(){
 heading.textContent=t('APP 唤醒与授权','App launch & authorization');intro.textContent=t('由桌面 APP 自己发送系统通知，点击通知后确认进入。','Send a system notification directly from this APP, then tap it to confirm.');
 if(!('serviceWorker'in navigator)||!('Notification'in window)){status(t('当前系统不支持本地通知。','Local notifications are unavailable.'));return}
 try{
  reg=await navigator.serviceWorker.register('./sw.js?v=20261217-1621',{scope:'./'});await active(reg);
  async function local(){
   let permission=Notification.permission;if(permission==='default')permission=await Notification.requestPermission();
   if(permission!=='granted'){status(t('通知未获授权。请检查系统通知权限。','Notification permission is not granted. Check system settings.'));return}
   await reg.showNotification(t('金耀魔法英语','Goldy Magic English'),{body:t('收到 APP 打开请求，点击此处确认。','APP open request received. Tap to confirm.'),icon:'../goldy-icon-f065b48025-192.png',tag:'goldy-open',data:{type:'goldy-open',lang:en?'en':'zh',source:'local'}});
   status(t('本地通知已交给系统，请点击收到的通知。','Local notification handed to the system. Tap the notification.'));
  }
  status(Notification.permission==='granted'?t('通知已授权。','Notifications authorized.'):t('首次使用请点击授权。','Tap to authorize notifications.'));
  button(Notification.permission==='granted'?t('发送通知','Send notification'):t('授权并发送通知','Authorize and send notification'),local);
  reset.hidden=true;
  // Local delivery does not wait for account initialization or the remote service.
  if(requested){u.searchParams.delete('local');history.replaceState(null,'',u);if(Notification.permission==='granted')await action.onclick()}
  // Optional remote fallback is separate from the local operation.
  if('PushManager'in window&&Notification.permission==='granted'){
    reset.hidden=false;reset.textContent=t('启用远程通知补充','Enable remote notification fallback');
    reset.onclick=async()=>{reset.disabled=true;try{const idToken=await token();if(!idToken){status(t('本地通知无需登录；远程通知需要已有账号会话。','Local notifications need no sign-in. Remote notifications require an existing account session.'));return}const pub=await call('/key');let sub=await reg.pushManager.getSubscription();const wanted=bytes(pub.publicKey);if(sub&&(!sub.options.applicationServerKey||Array.from(new Uint8Array(sub.options.applicationServerKey)).join()!==Array.from(wanted).join())){await sub.unsubscribe();sub=null}if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:wanted});await call('/authorize',{idToken,subscription:sub.toJSON()});status(t('远程通知补充已启用。','Remote fallback enabled.'))}catch(e){status(t('远程补充未启用，不影响本地通知：','Remote fallback unavailable; local notifications are unaffected: ')+e.message)}finally{reset.disabled=false}}
  }
 }catch(e){status(t('本地通知初始化失败：','Local notification initialization failed: ')+e.message)}
}
if(u.searchParams.get('via')==='notification'){
 const palettes={
 classic:['#333333','#BDBDBD','#F5F6F7','#E5E7EB','#FFFFFF'],
 gold:['#79521E','#D8C08A','#FFF7DF','#ECD29A','#FFFDF8'],
 pink:['#934C6C','#E6B8CD','#FFF4F6','#F3CBDC','#FFF8FA'],
 green:['#286745','#9CC8A5','#F3FFF2','#C5E5C5','#F8FFF8'],
 blue:['#33568D','#B0C8E3','#F2F7FF','#C6DDF5','#F7FAFF'],
 purple:['#654280','#CBB1E2','#FAF4FF','#DCC5EF','#FAF4FF'],
 sapphire:['#264D89','#8DAED9','#EDF6FF','#A8BDE8','#F3F8FF']
 };
 let theme='purple';try{theme=localStorage.getItem('goldy.english.theme')||theme}catch{}
 const palette=Object.hasOwn(palettes,theme)?palettes[theme]:palettes.purple;
 const root=document.documentElement;root.dataset.goldyConfirm='true';
 ['ink','edge','soft','mid','bg'].forEach((name,i)=>root.style.setProperty('--confirm-'+name,palette[i]));
 document.querySelector('meta[name="theme-color"]')?.setAttribute('content',palette[4]);
 const dialog=heading.closest('section');dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-labelledby','heading');dialog.setAttribute('aria-describedby','intro');
 heading.textContent=t('确认打开 APP','Confirm open APP');intro.textContent=t('收到 APP 打开请求，点击确认继续使用。','APP open request received. Confirm to continue.');
 if(!standalone)status(t('当前未检测到桌面 APP 模式，请从桌面打开。','Not running in installed APP mode. Open from your Home Screen.'));
 button(t('确认','Confirm'),async()=>{location.replace('../index.html')});
 reset.hidden=false;reset.textContent=t('取消','Cancel');
 reset.onclick=()=>{if(history.length>1){history.back();return}location.replace('../index.html')};
 document.getElementById('back').hidden=true;
 // Keep the working notification request/worker paths unchanged.
}else if(standalone){device()}else{browser()}
})();