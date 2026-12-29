/* AI英语：同一词连续错三次 -> Gem 专属待完成复习。只使用当前已验证学习身份；不上传历史错题。 */
(()=>{'use strict';
const THRESHOLD=3, TOTAL=3, PREFIX='goldy.english.gem.review.v1:', EVENT='goldy-english-review-changed';
const norm=s=>String(s||'').normalize('NFKC').trim().toLowerCase().replace(/[’]/g,"'");
const wordOK=s=>/^[a-z]+(?:[-'][a-z]+)*$/i.test(s)&&s.length<=48;
const bounded=(s,n)=>typeof s==='string'?s.trim().slice(0,n):'';
function scope(){
  const learning=window.GoldyLearningSync;
  if(learning){
    if(learning.identityReady?.()!==true)return null;
    const uid=localStorage.getItem('goldy-cloud-v2:active');
    if(!uid||!learning.isCurrentAccount?.(uid))return null;
    const profile=window.GoldyAccount;
    if(profile?.diagnostics?.().ready===true&&profile.state?.()?.uid!==uid)return null;
    return uid;
  }
  const profile=window.GoldyAccount;
  const user=profile?.diagnostics?.().ready===true?profile.state?.():null;
  return user?.uid&&user.emailVerified===true?user.uid:null;
}
const key=()=>{const uid=scope();return uid?PREFIX+encodeURIComponent(uid):null};
function read(k){
  try{const raw=localStorage.getItem(k);if(raw===null)return {};const obj=JSON.parse(raw);return obj&&typeof obj==='object'&&!Array.isArray(obj)?obj:null}catch{return null}
}
function mutate(fn){
 const k=key();if(!k)return null;const db=read(k);if(!db)return null;
 const result=fn(db);if(result===null||key()!==k)return null;
 try{localStorage.setItem(k,JSON.stringify(db));window.dispatchEvent(new Event(EVENT));return result}catch{return null}
}
function record(evidence,correct=false){
 const word=bounded(evidence?.word,48), id=norm(word);if(!wordOK(id))return null;
 return mutate(db=>{
  let task=Object.hasOwn(db,id)?db[id]:null;
  if(!task||task.word!==id)task={word:id,streak:0,pending:false,progress:0,cycle:0};
  // An actual correct attempt anywhere resets that word's chronological streak.
  // A queued task is NOT dismissed by subsequent unrelated classroom practice.
  if(correct){if(!task.streak)return null;task.streak=0;db[id]=task;return task}
  task.streak=Math.min(THRESHOLD,(Number.isInteger(task.streak)?task.streak:0)+1);
  task.meaning=bounded(evidence.meaning,120)||task.meaning||'';
  task.context=bounded(evidence.context,180)||task.context||'';
  task.aspect=bounded(evidence.aspect,30)||task.aspect||'meaning';
  if(task.streak>=THRESHOLD&&!task.pending){
    task.pending=true;task.progress=0;task.cycle=(task.cycle||0)+1;task.queuedAt=Date.now();task.taught=false;delete task.dialogue;if(task.mastery)task.mastery.nextReviewAt=null;
  }
  db[id]=task;return task;
 })
}
function pending(){
 const k=key();if(!k)return [];const db=read(k);if(!db)return [];
 const now=Date.now();let due=false;
 for(const t of Object.values(db)){
  if(!t?.pending&&wordOK(t?.word)&&Number.isSafeInteger(t.mastery?.nextReviewAt)&&t.mastery.nextReviewAt<=now&&t.mastery.nextReviewAt>0){
   t.mastery.nextReviewAt=null;t.pending=true;t.progress=0;t.queuedAt=now;t.cycle=(t.cycle||0)+1;t.taught=false;delete t.dialogue;delete t.lesson;due=true;
  }
 }
 if(due){if(key()!==k)return [];try{localStorage.setItem(k,JSON.stringify(db))}catch{return []}}
 return Object.values(db).filter(t=>t?.pending===true&&wordOK(t.word)&&Number.isInteger(t.cycle)&&Number.isInteger(t.progress)&&t.progress>=0&&(t.dialogue?Number.isInteger(t.dialogue.seq)&&t.dialogue.seq>0&&t.progress<=t.dialogue.seq:t.progress<TOTAL)).sort((a,b)=>(a.queuedAt||0)-(b.queuedAt||0));
}
function update(task,action,lesson){
 if(!task||!wordOK(task.word))return null;
 return mutate(db=>{const live=Object.hasOwn(db,task.word)?db[task.word]:null;if(!live?.pending||live.cycle!==task.cycle||live.progress!==task.progress)return null;
  if(live.dialogue)return null; // Never let a stale multiple-choice client overwrite AI mastery.
  if(action==='taught'){if(typeof lesson?.text!=='string'||!lesson.text.trim())return null;const cloud=lesson.sourceModel==='@cf/openai/gpt-oss-120b'&&/^\d{8}-\d{4}$/.test(lesson.rulesRevision||'');const local=lesson.sourceModel==='local-lexicon'&&lesson.text===window.GoldyEnglishReviewQuestions?.localLesson(live)?.text;if(!cloud&&!local)return null;live.taught=true;live.lesson={text:lesson.text.slice(0,8192),sourceModel:lesson.sourceModel,...(cloud?{rulesRevision:lesson.rulesRevision}:{})}}
  // Only the UI's locally verified correct answer will request this transition.
  else if(action==='correct'&&live.taught===true){live.progress++;if(live.progress===TOTAL){live.pending=false;live.streak=0;live.completedAt=Date.now();live.taught=false;delete live.lesson}}
  else return null;
  db[task.word]=live;return {...live}
 })
}
// AI conversation progress is separate from older multiple-choice progress.
const validReply=r=>r?.sourceModel==='@cf/openai/gpt-oss-120b'&&/^\d{8}-\d{4}$/.test(r.rulesRevision||'')&&typeof r.text==='string'&&r.text.trim()&&r.text.length<=8192;
function advanceDialogue(task,reply,kind,interval=null){
 if(!task||!wordOK(task.word)||!validReply(reply)||kind==='mastered'&&(!Number.isInteger(interval)||interval<0||interval>90))return null;
 return mutate(db=>{
  const live=Object.hasOwn(db,task.word)?db[task.word]:null;
  if(!live?.pending||live.cycle!==task.cycle||live.progress!==task.progress)return null;
  const previous=live.dialogue;
  if((previous?.seq||0)!==(task.dialogue?.seq||0))return null;
  if(!previous){
   if(kind!=='teach')return null;
   // Preserve the old quiz progress for continuity, but it is not proof of AI mastery.
   live.priorQuizProgress=live.progress;live.progress=0;
  }else{
   if(previous.phase==='teach'&&!['teach','question'].includes(kind))return null;
   if(previous.phase==='question'&&!['teach','retry','pass','mastered'].includes(kind))return null;
   if(kind==='pass'||kind==='mastered')live.progress++;
  }
  live.taught=true;
  live.lesson={text:reply.text,sourceModel:reply.sourceModel,rulesRevision:reply.rulesRevision};
  live.dialogue={seq:(previous?.seq||0)+1,phase:kind==='teach'?'teach':'question',text:reply.text,lastKind:kind};
  if(kind==='mastered'){live.pending=false;live.streak=0;live.completedAt=Date.now();live.taught=false;live.mastery={at:live.completedAt,successfulApplications:live.progress,sourceModel:reply.sourceModel,nextReviewAt:interval?live.completedAt+interval*86400000:null};delete live.lesson;delete live.dialogue}
  db[task.word]=live;return {...live};
 })
}
window.GoldyEnglishReview=Object.freeze({record,pending,tracks(word){const k=key(),id=norm(word);if(!k||!wordOK(id))return false;const db=read(k);return !!db&&Object.hasOwn(db,id)},markTaught:(task,lesson)=>update(task,'taught',lesson),markCorrect:task=>update(task,'correct'),advanceDialogue,scope,EVENT,TOTAL});
})();
