/* Study entry point only. The real learning account callback gates both route-scoped
 * library construction and private controller startup. Other pages don't opt in. */
(()=>{'use strict';
const html=document.documentElement;
if(html.dataset.goldyLearningIdentityBarrier!=='1')return;
const gates=new Map(),cleanup=new Set();
let loaded=false,started=false,revoked=false,root,hint;
html.setAttribute('data-goldy-study-pending','');
const style=document.createElement('style');style.textContent='html[data-goldy-study-pending] [data-goldy-study-content],html[data-goldy-study-pending] [data-goldy-study-content] *{visibility:hidden!important;pointer-events:none!important}';document.head.append(style);
const verified=()=>window.GoldyLearningSync?.identityReady?.()===true;
const active=()=>verified()&&!revoked;
function conceal(){html.setAttribute('data-goldy-study-pending','');if(hint){hint.hidden=false;const state=window.GoldyLearningSync?.state?.();hint.textContent=['error','offline','config-error'].includes(state)?'账户恢复暂不可用，原记录保留，请刷新重试。 · Account restoration unavailable; local data retained. Refresh to retry.':'正在恢复账户… · Restoring account…';}}
function reveal(){html.removeAttribute('data-goldy-study-pending');hint.hidden=true;}
function settle(){
 if(!loaded)return;
 if(!verified()){
  conceal();
  if(started&&!revoked){revoked=true;for(const fn of cleanup){try{fn()}catch(e){console.warn('Study cleanup',e?.name||'error')}}for(const d of document.querySelectorAll('.goldy-listen-dialog[open]'))d.close();for(const d of document.querySelectorAll('.wm-study-list-overlay'))d.remove();if(root.contains(document.activeElement))document.activeElement.blur?.();}
  return;
 }
 if(revoked){location.reload();return;}
 if(started||!gates.has('library')||!gates.has('controller'))return;
 started=true;
 try{
  window.WMMiniLessons?.build?.();
  gates.get('library')();
  const result=gates.get('controller')();
  Promise.resolve(result).then(()=>{if(active()){window.WMThreeStepPicker?.refresh?.();reveal();}}).catch(()=>{if(active())hint.textContent='练习加载失败，请刷新。 · Practice could not load; refresh to retry.'});
 }catch(e){hint.textContent='练习加载失败，请刷新。 · Practice could not load; refresh to retry.';console.error(e);}
}
window.GoldyStudyIdentity={run(name,fn){if(!gates.has(name)){gates.set(name,fn);settle();}},onInvalidate(fn){cleanup.add(fn);},active,sessionOwner(){if(!active())return null;const uid=localStorage.getItem('goldy-cloud-v2:active')||'';return uid?(GoldyLearningSync.isCurrentAccount(uid)?'uid:'+encodeURIComponent(uid):null):'guest';}};
for(const e of ['goldy-learning-identity-ready','goldy-learning-sync-status','goldy:account-state','pageshow'])window.addEventListener(e,settle);
function mount(){root=document.querySelector('[data-goldy-study-content]');if(!root)return;hint=document.createElement('p');hint.setAttribute('role','status');hint.style.cssText='text-align:center;padding:18px 12px;color:inherit;';root.before(hint);loaded=true;conceal();settle();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
