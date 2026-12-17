(()=>{'use strict';
const mode=document.getElementById('mode'),state=document.getElementById('state'),send=document.getElementById('send'),result=document.getElementById('result');
const standalone=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches;
mode.textContent=standalone?'当前环境：桌面 APP':'当前环境：浏览器（请从桌面 APP 进入实验）';
const u=new URL(location.href);
if(u.searchParams.get('via')==='notification'){result.hidden=false;result.textContent=standalone?'已通过通知进入桌面 APP。':'已通过通知打开页面，但当前未检测到独立 APP 模式。';u.searchParams.delete('via');history.replaceState(null,'',u)}
if(!standalone){state.textContent='苹果设备必须从已安装的桌面 APP 内授权通知。浏览器无需登录，但无法代替桌面 APP 获得通知权限。';return}
if(!('serviceWorker'in navigator)||!('Notification'in window)){state.textContent='当前系统未提供通知或 Service Worker 接口。';return}
let registration;
(async()=>{try{
registration=await navigator.serviceWorker.register('./sw.js?v=20261217-1444',{scope:'./'});
if(!registration.active){const worker=registration.installing||registration.waiting;if(worker)await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('通知组件启动超时')),15000);const check=()=>{if(worker.state==='activated'){clearTimeout(timer);worker.removeEventListener('statechange',check);resolve()}else if(worker.state==='redundant'){clearTimeout(timer);reject(Error('通知组件启动失败'))}};worker.addEventListener('statechange',check);check()})}
if(!registration.active)throw Error('通知组件尚未激活');
state.textContent='通知组件已就绪。当前权限：'+Notification.permission;send.disabled=false;
}catch(e){state.textContent='初始化失败：'+e.message}})();
send.addEventListener('click',async()=>{
if(!registration?.active)return;send.disabled=true;
try{
let permission=Notification.permission;if(permission==='default')permission=await Notification.requestPermission();
if(permission!=='granted'){state.textContent='通知未获授权。请在系统设置中检查魔法英语的通知权限。';return}
await registration.showNotification('金耀魔法英语',{body:'点击这条通知，重新打开魔法英语桌面 APP。',icon:'../goldy-icon-f065b48025-192.png',tag:'goldy-launch-lab',data:{test:'goldy-launch-lab'}});
state.textContent='已请求系统显示测试通知。请返回桌面，打开通知中心并点击这条通知。';
}catch(e){state.textContent='通知发送失败：'+e.message}finally{send.disabled=false}
});
})();