/* English classroom startup only. Public header/navigation remain available. */
(()=>{'use strict';
if(document.documentElement.dataset.goldyLearningIdentityBarrier!=='1')return;
const root=document.getElementById('root');
if(!root)return;
const back=document.querySelector('.a1-nav a'),originalBack=back?.getAttribute('href');
const hint=document.createElement('p');hint.setAttribute('role','status');hint.style.cssText='text-align:center;padding:18px 12px;color:inherit;';root.before(hint);
const style=document.createElement('style');style.textContent='[data-goldy-learning-pending],[data-goldy-learning-pending] *{visibility:hidden!important;pointer-events:none!important}';document.head.append(style);
let boot,started=false,hidden=false,oldAria=null,activeBack=null,picker=null,pickerDisabled=false;
function settle(){
 const ready=window.GoldyLearningSync?.identityReady?.()===true;
 if(!ready){
  if(!hidden){
   hidden=true;oldAria=root.getAttribute('aria-hidden');root.setAttribute('data-goldy-learning-pending','1');root.setAttribute('aria-hidden','true');
   if(started){picker=document.querySelector('.a1-nav select');if(picker){pickerDisabled=picker.disabled;picker.disabled=true;picker.style.visibility='hidden';picker.setAttribute('aria-hidden','true');}activeBack=back?.getAttribute('href');if(back&&originalBack!==null)back.setAttribute('href',originalBack);window.WMA1Audio?.stop?.();if(root.contains(document.activeElement))document.activeElement.blur?.();}
  }
  hint.hidden=false;
  const state=window.GoldyLearningSync?.state?.();hint.textContent=['error','offline','config-error'].includes(state)?'账户恢复暂不可用，原记录保留，请刷新重试。 · Account restoration unavailable; local data retained. Refresh to retry.':'正在恢复账户… · Restoring account…';
  return;
 }
 if(hidden){hidden=false;root.removeAttribute('data-goldy-learning-pending');if(oldAria===null)root.removeAttribute('aria-hidden');else root.setAttribute('aria-hidden',oldAria);if(started&&back&&activeBack!==null)back.setAttribute('href',activeBack);if(picker){picker.disabled=pickerDisabled;picker.style.removeProperty('visibility');picker.removeAttribute('aria-hidden');picker=null;}}
 hint.hidden=true;
 if(!started&&boot){started=true;boot();}
}
window.GoldyClassroomIdentity={run(fn){if(typeof fn!=='function'||boot)return;boot=fn;settle();}};
for(const e of ['goldy-learning-identity-ready','goldy-learning-sync-status','goldy:account-state'])window.addEventListener(e,settle);
settle();
})();
