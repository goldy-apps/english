(()=>{'use strict';
const url=new URL(location.href);
if(url.searchParams.get('goldy-confirm')!=='1')return;
const root=document.documentElement;
root.dataset.goldyLaunchConfirm='1';
function init(){
 const en=url.searchParams.get('lang')==='en'||(!url.searchParams.has('lang')&&(()=>{try{return localStorage.getItem('goldy.english.interface-language')==='en'}catch{return false}})());
 const t=(zh,english)=>en?english:zh;
 const dialog=document.createElement('dialog');dialog.id='goldy-launch-confirm';dialog.setAttribute('aria-labelledby','glc-title');dialog.setAttribute('aria-describedby','glc-description');
 const logo=document.createElement('img');logo.className='glc-logo';logo.src='/english/goldy-icon-f065b48025-180.png';logo.alt=t('金耀魔法英语','Goldy Magic English');
 const title=document.createElement('h2');title.id='glc-title';title.textContent=t('确认打开 APP','Confirm open APP');
 const description=document.createElement('p');description.id='glc-description';description.textContent=t('收到 APP 打开请求，点击确认继续使用。','APP open request received. Confirm to continue.');
 const actions=document.createElement('div');actions.className='glc-actions';
 const cancel=document.createElement('button'),confirm=document.createElement('button');cancel.type=confirm.type='button';cancel.textContent=t('取消','Cancel');confirm.textContent=t('确认','Confirm');confirm.dataset.confirm='1';
 actions.append(cancel,confirm);dialog.append(logo,title,description,actions);document.body.append(dialog);
 let closed=false;
 function dismiss(back){if(closed)return;closed=true;const clean=new URL(location.href);clean.searchParams.delete('goldy-confirm');clean.searchParams.delete('lang');history.replaceState(history.state,'',clean.href);delete root.dataset.goldyLaunchConfirm;if(dialog.open)dialog.close();dialog.remove();if(back&&history.length>1)history.back();}
 cancel.onclick=()=>dismiss(true);confirm.onclick=()=>dismiss(false);dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss(true)});
 try{dialog.showModal()}catch{dialog.setAttribute('open','')}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();