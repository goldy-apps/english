/* The existing 10k catalog: 200 stages, length-based group boundaries. */
(()=>{
'use strict';
if(!new URLSearchParams(location.search).has('training')&&!location.pathname.endsWith('/training-reading.html'))return;
const ranges=Object.freeze([0,8,28,58,92,125,153,173,200]);
const rows=window.GoldyLexicon;
if(!Array.isArray(rows)||rows.length!==10000)throw Error('Training lexicon unavailable');
const ids=Array.from({length:200},(_,i)=>rows.slice(i*50,i*50+50).map(r=>'voc:'+r.en));
const group=n=>ranges.findIndex(x=>x>=n);
const count=(first,n)=>(ids[n-1]||[]).filter(id=>Number.isFinite(first?.[id])&&first[id]>0).length;
function maxUnlocked(first){let n=1;while(n<200&&count(first,n)===50)n++;return n}
function currentFirst(){
 if(window.GoldyLearningSync?.identityReady?.()!==true)throw Error('Account restoring');
 const uid=localStorage.getItem('goldy-cloud-v2:active')||'';
 if(uid&&window.GoldyLearningSync.isCurrentAccount?.(uid)!==true)throw Error('Account changed');
 const raw=localStorage.getItem('wm-training-progress-v1::goldy-10k-v1');
 const first=raw===null?{}:JSON.parse(raw).first;
 if(!first||typeof first!=='object'||Array.isArray(first))throw Error('Invalid training progress');
 return first;
}
window.GoldyTrainingAccess=Object.freeze({ranges,rows,group,count,maxUnlocked,currentFirst});
})();
