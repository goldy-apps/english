/* Independent 10,000-word AI pairing goals; same first-match record as Training progress. */
(()=>{
'use strict';
const progressKey='wm-training-progress-v1::goldy-10k-v1';
const goalsKey='wm-training-goals-v1::goldy-10k-v1';
const keys=['today','week','month'],defaults={today:30,week:150,month:600};
const titles=['Daily Goal','Weekly Goal','Monthly Goal'],titlesZh=['每日目标','每周目标','每月目标'],colors=['#8967ac','#719b95','#ba965f'];
const isObject=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const isGoal=x=>Number.isSafeInteger(x)&&x>=1&&x<=100000;
function ready(){
 const sync=window.GoldyLearningSync;
 if(sync?.identityReady?.()!==true||window.GoldyLearningMerge?.isKey?.(progressKey)!==true||window.GoldyLearningMerge?.isKey?.(goalsKey)!==true)return false;
 const uid=localStorage.getItem('goldy-cloud-v2:active')||'';
 return !uid||sync.isCurrentAccount?.(uid)===true;
}
function read(key){
 if(!ready())throw Error('Account restoring');
 const raw=localStorage.getItem(key);
 if(raw===null)return {};
 const data=JSON.parse(raw);
 if(!isObject(data))throw Error('Invalid training record');
 return data;
}
function summary(now=new Date()){
 const progress=read(progressKey),saved=read(goalsKey),goals={...defaults};
 for(const k of keys){if(isGoal(saved[k]?.value))goals[k]=saved[k].value}
 const day=new Date(now.getFullYear(),now.getMonth(),now.getDate());
 const week=new Date(day);week.setDate(week.getDate()-(week.getDay()+6)%7);
 const month=new Date(now.getFullYear(),now.getMonth(),1),until=+now;
 const first=progress.first??{};
 if(!isObject(first))throw Error('Invalid first-match record');
 const totals={today:0,week:0,month:0};
 for(const [id,stamp] of Object.entries(first)){
  if(!id.startsWith('voc:')||id.length<=4||!Number.isFinite(stamp)||stamp<=0||stamp>until)continue;
  if(stamp>=+day)totals.today++;
  if(stamp>=+week)totals.week++;
  if(stamp>=+month)totals.month++;
 }
 return {goals,totals};
}
function saveGoal(key,value){
 if(!keys.includes(key)||!isGoal(value))throw Error('Enter whole numbers from 1 to 100,000.');
 const saved=read(goalsKey);
 saved[key]={value,at:Math.max(Date.now(),Number(saved[key]?.at||0)+1)};
 if(!ready())throw Error('Account changed');
 localStorage.setItem(goalsKey,JSON.stringify(saved));
}
window.GoldyTrainingGoals={summary,saveGoal};
const $=id=>document.getElementById(id);
let editing=null,returnFocus=null,ownerAtEdit=null,nextDayTimer;
const en=()=>{try{return localStorage.getItem('goldy.english.interface-language')==='en'}catch{return true}};
const tr=(e,z)=>en()?e:z;
function localize(){const main=document.querySelector('main');if(!main)return;const labels=[['.back','‹ Back to Matching','‹ 返回配对'],['small','GOLDY AI ENGLISH','AI英语'],['h1','Learning Overview','学习总览'],['p:first-of-type','A little progress, every day.','每天进步一点点。'],['.label','LEARNING GOALS','学习目标']];for(const [q,e,z] of labels){const node=main.querySelector(q);if(node)node.textContent=tr(e,z)}$('editHelp').textContent=tr('Set your target number of words.','设置目标单词数量。');$('goalForm').querySelector('label').textContent=tr('Target words','目标单词');$('cancelEdit').textContent=tr('Cancel','取消');$('goalForm').querySelector('.save').textContent=tr('Save','保存')}
function drawGoals(report=summary()){
 $('goals').innerHTML=keys.map((k,i)=>{
  const actual=report.totals[k],goal=report.goals[k],pct=Math.round(actual/goal*100);
  return `<section class="goal" style="--c:${colors[i]}"><div class="row"><b>${tr(titles[i],titlesZh[i])}</b><button type="button" class="edit" data-edit="${k}" aria-label="${tr('Edit '+titles[i].toLowerCase(),'编辑'+titlesZh[i])}">${tr('Edit','编辑')}</button></div><div class="row"><div class="number">${actual.toLocaleString()} <span class="unit">/ ${goal.toLocaleString()} ${tr('words','个单词')}</span></div><b class="percent">${pct}%</b></div><div class="track"><div class="bar" style="width:${Math.min(pct,100)}%"></div></div></section>`;
 }).join('');
}
function who(){return localStorage.getItem('goldy-cloud-v2:active')||'guest'}
function openEdit(key){
 if(!ready()||!keys.includes(key))return;
 editing=key;returnFocus=key;ownerAtEdit=who();
 $('editTitle').textContent=tr('Edit '+titles[keys.indexOf(key)].toLowerCase(),'编辑'+titlesZh[keys.indexOf(key)]);
 $('goalValue').value=summary().goals[key];$('editError').textContent='';
 $('goalDialog').hidden=false;document.body.style.overflow='hidden';
 $('goalValue').focus({preventScroll:true});$('goalValue').select();
}
function closeEdit(){
 $('goalDialog').hidden=true;document.body.style.overflow='';editing=null;ownerAtEdit=null;
 document.querySelector('[data-edit="'+returnFocus+'"]')?.focus({preventScroll:true});
}
$('goals').onclick=e=>{const b=e.target.closest('[data-edit]');if(b)openEdit(b.dataset.edit)};
$('cancelEdit').onclick=closeEdit;
$('goalDialog').onclick=e=>{if(e.target===$('goalDialog'))closeEdit()};
document.addEventListener('keydown',e=>{
 if($('goalDialog').hidden)return;
 if(e.key==='Escape'){e.preventDefault();closeEdit()}
 if(e.key==='Tab'){const first=$('goalValue'),last=$('goalForm').querySelector('.save');if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}
});
$('goalForm').onsubmit=e=>{
 e.preventDefault();if(!editing||!ready()||ownerAtEdit!==who()){closeEdit();return}
 try{saveGoal(editing,Number($('goalValue').value));drawGoals();closeEdit();$('status').textContent='Goal saved.'}
 catch(e){$('editError').textContent='Could not save goal: '+e.message}
};
const sourceLevel=Number(new URLSearchParams(location.search).get('level'));
const returnParams=new URLSearchParams({training:'1',v:'20261230-1545'});
if(Number.isInteger(sourceLevel)&&sourceLevel>=1&&sourceLevel<=200)returnParams.set('level',String(sourceLevel));
$('back').href='word-match.html?'+returnParams.toString();
function refresh(){
 clearTimeout(nextDayTimer);localize();
 if(!ready()){
  $('goals').replaceChildren();closeEdit();
  $('status').textContent=['error','config-error','offline'].includes(window.GoldyLearningSync?.state?.())?'Account restoration unavailable; local data retained. Refresh to retry.':'Restoring account…';return;
 }
 if(editing&&ownerAtEdit!==who())closeEdit();
 $('status').textContent='';
 const now=new Date(),midnight=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
 nextDayTimer=setTimeout(refresh,midnight-now);
 try{drawGoals(summary(now))}catch(e){$('goals').replaceChildren();$('status').textContent='Statistics unavailable: '+e.message}
}
for(const event of ['goldy-learning-identity-ready','goldy-learning-sync-status','goldy:account-state','goldy:languagechange','pageshow','storage'])window.addEventListener(event,refresh);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});refresh();
})();
