/* Adapter for the copied original Reading page: source only the 10k Training catalog.
   Reuse original study store methods, scoped favorite/order records, custom learned record
   so legacy classroom statistics cannot accidentally count these words. */
(()=>{
'use strict';
const access=window.GoldyTrainingAccess;
const course='goldy-10k-v1';
const learnedKey='wm-training-reading-learned-v1::'+course;
function init(){
 const stages=Array.from({length:200},(_,i)=>{
  const n=i+1,word=access.rows.slice(i*50,n*50).map(r=>({id:'voc:'+r.en,en:r.en,zh:r.zh,short:r.short,phrase:r.phrase,sentence:r.sentence,stage:n}));
  return {id:String(n),progressId:'training-'+n,en:'Level '+access.group(n),zh:'第'+n+'级',stage:n,word,phrase:[],sentence:[],passage:[]};
 });
 const byId=Object.fromEntries(stages.map(x=>[x.id,x]));
 window.WMStageLibrary={number:0,scope:'training',scopedPart:false,types:['word'],stages,byId,allWords:stages.flatMap(s=>s.word),resolve:(stage,n)=>byId[String(stage||n||1)],lessonLabel:()=>''};
}
class Store extends WMStudyTools.Store{
 constructor(){super('reading',course);this.learnedKey=learnedKey;this.refresh()}
 // Reuse the existing 10k matching-favorite scope, keep the separate learned flag
 // out of WMLearningStats' legacy scope enumeration. No original course records.
 key(type,item){return type+'|'+String(item.en||'').normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase()}
}
window.GoldyTrainingReadingStore=Store;
window.GoldyStudyIdentity.run('library',init);
})();
