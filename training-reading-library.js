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
  const n=i+1,word=access.rows.slice(i*50,n*50).map(r=>({id:'voc:'+r.en,en:r.en,zh:r.zh,short:r.short,phrase:r.phrase,sentence:r.sentence,passage:r.passage,stage:n}));
  return {id:String(n),progressId:'training-'+n,en:'Level '+access.group(n),zh:'第'+n+'级',stage:n,word,phrase:[],sentence:[],passage:[]};
 });
 const byId=Object.fromEntries(stages.map(x=>[x.id,x]));
 window.WMStageLibrary={number:0,scope:'training',scopedPart:false,types:['word'],stages,byId,allWords:stages.flatMap(s=>s.word),resolve:(stage,n)=>byId[String(stage||n||1)],lessonLabel:()=>''};
}
class Store extends WMStudyTools.Store{
 constructor(){super('reading',course);this.learnedKey=learnedKey;this.refresh();this.catalogByKey=new Map(window.WMStageLibrary.allWords.map(x=>[this.key('word',x),x]))}
 // Reuse the existing 10k matching-favorite scope, keep the separate learned flag
 // out of WMLearningStats' legacy scope enumeration. No original course records.
 key(type,item){return type+'|'+String(item.en||'').normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase()}
 remaining(type,items,only=false){
  if(type!=='word')return super.remaining(type,items,only);
  if(only)return this.sorted(type,items,'favorites');
  this.refresh();
  // Favorites from earlier stages, including newly re-added learned words,
  // belong to regular learning too. Keep the original 50-word stage intact.
  const review=this.sorted(type,Object.keys(this.favorites).filter(k=>this.favorites[k]).map(k=>this.catalogByKey.get(k)).filter(Boolean),'favorites');
  const queue=new Map();
  for(const x of items)if(!this.hasLearned(type,x)||this.hasFavorite(type,x))queue.set(this.key(type,x),x);
  for(const x of review)if(!queue.has(this.key(type,x)))queue.set(this.key(type,x),x);
  return [...queue.values()];
 }
 counts(type,items){
  if(type!=='word')return super.counts(type,items);
  this.refresh();const seen=new Set();let learned=0,favorites=0;
  for(const item of items){
   const id=this.key(type,item);if(seen.has(id))continue;seen.add(id);
   if(this.learned[id])learned++;if(this.favorites[id])favorites++;
  }
  return {learned,favorites}
 }
}
window.GoldyTrainingReadingStore=Store;
window.GoldyStudyIdentity.run('library',init);
})();
