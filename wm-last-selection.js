/* Last chosen stable course and tab, separately for each account/skill. */
(()=>{'use strict';
 const modules={'sentence-game.html':'classroom','course-guide.html':'classroom','word-match.html':'match','walkman.html':'listening','speaking-study.html':'speaking','reading-study.html':'reading','training-reading.html':'reading','writing-study.html':'writing'};
 const file=location.pathname.split('/').pop(),module=modules[file];if(!module)return;
 const barrier=['classroom','reading','speaking','writing','listening'].includes(module)&&document.documentElement.dataset.goldyLearningIdentityBarrier==='1';const ready=()=>!barrier||window.GoldyLearningSync?.identityReady?.()===true;
 const key='goldy-last-selection-v1-'+module,fields=['level','nounPart','legacyNouns','stage','type'];
 const get=()=>{if(!ready())return null;try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}};
 const clean=o=>Object.fromEntries(fields.filter(k=>o[k]!==undefined&&o[k]!==null&&String(o[k])!=='').map(k=>[k,String(o[k])]));
 function save(values){if(!ready())return;const next=clean(values),old=get();if(!next.level)return;if(old&&fields.every(k=>(old[k]||'')===(next[k]||'')))return;try{localStorage.setItem(key,JSON.stringify({...next,at:Math.max(Date.now(),Number(old?.at||0)+1)}))}catch{}}
 const url=new URL(location.href),params=url.searchParams,explicit=params.has('level')||params.has('nounPart')||params.has('stage')||(params.has('type')&&!['listening','speaking','reading','writing'].includes(module))||params.has('practice')||params.has('lesson')||params.has('from')||params.has('choose')||params.get('map')==='1'||!!url.hash;
 const original=url.pathname+url.search+url.hash;let applied=false,derived=false;
 function restore(){
 if(!ready()){if(derived){history.replaceState(history.state,'',original);derived=false;}applied=false;return;}
 if(applied)return;applied=true;const previous=get(),restored=new URL(original,location.origin),params=restored.searchParams;
 if(!explicit&&file!=='course-guide.html'&&previous?.level){for(const [k,v] of Object.entries(clean(previous)))if(!params.has(k))params.set(k,v);history.replaceState(history.state,'',restored.pathname+restored.search+restored.hash);derived=true;}
 if(file==='course-guide.html')save({level:1002});
 }
 window.WMLastSelection={module,get,save,explicit};
 if(barrier)window.addEventListener('goldy-learning-identity-ready',restore);restore();
})();
