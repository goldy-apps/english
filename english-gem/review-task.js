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
  if(correct){if(task.pending||!task.streak)return null;task.streak=0;db[id]=task;return task}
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
  if(recoverTeacherCompletion(t,now)){due=true;continue}
  if(!t?.pending&&wordOK(t?.word)&&Number.isSafeInteger(t.mastery?.nextReviewAt)&&t.mastery.nextReviewAt<=now&&t.mastery.nextReviewAt>0){
   t.mastery.nextReviewAt=null;t.pending=true;t.progress=0;t.queuedAt=now;t.cycle=(t.cycle||0)+1;t.taught=false;delete t.dialogue;delete t.lesson;due=true;
  }
 }
 if(due){if(key()!==k)return [];try{localStorage.setItem(k,JSON.stringify(db))}catch{return []}}
 return Object.values(db).filter(t=>t?.pending===true&&wordOK(t.word)&&Number.isInteger(t.cycle)&&Number.isInteger(t.progress)&&t.progress>=0&&(t.dialogue?Number.isInteger(t.dialogue.seq)&&t.dialogue.seq>0&&t.progress<=t.dialogue.seq:t.progress<TOTAL)).sort((a,b)=>(a.queuedAt||0)-(b.queuedAt||0));
}
// Separate manual lessons.
const COURSE_PROTOCOL=3, courseState=(task)=>[2,COURSE_PROTOCOL].includes(task?.dialogue?.protocol)?task.dialogue.courseState:null;
const validReply=r=>['@cf/openai/gpt-oss-120b','gemini-bound'].includes(r?.sourceModel)&&/^\d{8}-\d{4}$/.test(r.rulesRevision||'')&&typeof r.text==='string'&&r.text.trim()&&r.text.length<=8192;
function courseTransition(task,kind,next){
 const old=courseState(task);
 if(!old)return kind==='teach'&&next==='teach1';
 const stage=/^(?:teach|review)([1-4])$/.exec(old);
 if(stage){const n=Number(stage[1]);if(kind==='teach'&&next==='review'+n)return true;
  if(n<4)return kind==='teach'&&next==='teach'+(n+1);
  return kind==='question'&&next==='guide';
 }
 if(old==='guide')return kind==='teach'&&next==='remediate'||['retry','pass'].includes(kind)&&next==='guide'||kind==='pass'&&next==='test';
 if(old==='test')return kind==='teach'&&next==='remediate'||['retry','pass'].includes(kind)&&['guide','test'].includes(next)||kind==='mastered'&&next==='mastered';
 if(old==='remediate')return kind==='teach'&&next==='remediate'||kind==='question'&&next==='guide';
 return false;
}
function nextDialogue(task,reply,kind,interval,next,learnerReply=''){
 if(!validReply(reply)||!courseTransition(task,kind,next)||kind==='mastered'&&(!Number.isInteger(interval)||interval<0||interval>90))return null;
 const previous=task.dialogue, legacy=!courseState(task);
 const progress=(legacy?0:task.progress)+(kind==='pass'||kind==='mastered'?1:0);
 const dialogue={protocol:COURSE_PROTOCOL,seq:(previous?.seq||0)+1,courseState:next,
   phase:kind==='teach'?'teach':'question',text:reply.text,lastKind:kind,lastLearnerReply:bounded(learnerReply,700)};
 return {progress,dialogue,lesson:{text:reply.text,sourceModel:reply.sourceModel,rulesRevision:reply.rulesRevision},pending:kind!=='mastered'};
}
// Protocol 4. A model grades the current answer only. The client chooses the next activity.
function plan(task,grade,teacherComplete=false){
 const d=task.dialogue?.protocol===4?task.dialogue:null;
 if(!d)return grade==='start'?{stage:1,step:'practice',passed:[],final:0}:null;
 const {stage,step,passed,final}=d;
 if(teacherComplete&&grade==='correct'&&((step==='test'&&new Set([...passed,stage]).size===5)||(step==='final'&&passed.length===5)))return {stage:5,step:'done',passed:[1,2,3,4,5],final:step==='final'?final+1:0};
 if(!['wrong','more','correct'].includes(grade))return null;
 if(grade==='wrong')return {stage,step:'practice',passed:passed.filter(n=>n!==stage),final};
 if(grade==='more')return {stage,step,passed,final};
 if(step==='practice')return {stage,step:'test',passed,final};
 if(step==='test'){
  const done=[...new Set([...passed,stage])];
  return done.length===5?{stage:final||1,step:'final',passed:done,final:final||1}:
    {stage:stage+1,step:'practice',passed:done,final:0};
 }
 if(step==='final'&&passed.length===5&&stage===final)
  return {stage:Math.min(5,stage+1),step:stage===5?'done':'final',passed,final:final+1};
 return null;
}
const stateName=p=>p.step+':'+p.stage;
const fingerprint=q=>norm(q).replace(/[\p{P}\p{Z}\s]/gu,'');
function gatedUpdate(task,reply,kind,interval,next,answer){
 const d=task.dialogue?.protocol===4?task.dialogue:null;
 const p=plan(task,kind,reply.adaptiveTeacher===true&&reply.complete===true);
 if(!p||next!==stateName(p)||!validReply(reply))return null;
 if(d&&(!answer.trim()||(/^(?:继续|我懂了|懂了|下一步|next)[。.!！ ]*$/i.test(answer.trim())||!reply.adaptiveTeacher&&/^(?:ok|yes)[。.!！ ]*$/i.test(answer.trim()))))return null;
 const complete=p.step==='done';
 const questions=d?.questions||[],q=fingerprint(reply.exercise);
 if(complete?(!Number.isInteger(interval)||interval<1||interval>90):(!q||(questions.includes(q)&&!(reply.adaptiveTeacher&&p.step==='practice'))))return null;
 const history=[...(d?.history||[])];
 if(d)history.push({stage:d.stage,step:d.step,grade:kind,answer:bounded(answer,400),question:d.exercise,feedback:bounded(reply.feedback,320)});
 const dialogue={...p,protocol:4,seq:(task.dialogue?.seq||0)+1,courseState:next,text:reply.text,
  exercise:reply.exercise,questions:complete?questions:[...questions,q],history,...(d?.invalidatedGrades?.length?{invalidatedGrades:d.invalidatedGrades}:{})};
 return {dialogue,progress:p.passed.length,pending:!complete,lesson:{text:reply.text,sourceModel:reply.sourceModel,rulesRevision:reply.rulesRevision}};
}
// A rendered completion claim is not evidence by itself. Pair it with the
// actual five independent passed assessments and the persisted model receipt.
function completionClaim(text,word){
 if(typeof text!=='string'||!wordOK(word))return false;
 const target=new RegExp('(?:^|[^a-z])'+word+'(?:[^a-z]|$)','i');
 if(!target.test(text))return false;
 return /(?:恭喜.{0,18}完成|已经完成|已完成|顺利完成|成功完成)[^。！？\n]{0,100}(?:所有|全部)[^。！？\n]{0,30}(?:阶段|课程)|(?:所有|全部)[^。！？\n]{0,20}(?:学习阶段|学习环节|阶段)[^。！？\n]{0,20}(?:已经完成|已完成|全部通过)|congratulations[^.!?\n]{0,160}(?:complet(?:e|ed|ing)|finish(?:ed|ing))[^.!?\n]{0,80}(?:all|every)[^.!?\n]{0,45}(?:stages|steps|lessons)|(?:you(?:'ve| have) (?:successfully )?(?:completed|finished))[^.!?\n]{0,100}(?:all|every)[^.!?\n]{0,45}(?:stages|steps)/i.test(text);
}
function finishRow(live,dialogue,sourceModel,interval,now=Date.now()){
 live.lastReview=dialogue;live.pending=false;live.streak=0;live.progress=dialogue.passed?.length||live.progress;live.completedAt=now;live.taught=false;
 live.mastery={at:now,successfulApplications:live.progress,sourceModel,nextReviewAt:interval?now+interval*86400000:null};
 delete live.lesson;delete live.dialogue;
}
function recoverTeacherCompletion(task,now){
 const d=task?.dialogue;if(!task?.pending||d?.protocol!==4||task.lesson?.sourceModel!=='gemini-bound'||!wordOK(task.word))return false;
 const evidence=new Set((d.history||[]).filter(h=>h.step==='test'&&h.grade==='correct'&&typeof h.answer==='string'&&h.answer.trim()).map(h=>h.stage));
 const saved=d.savedGrade,quote=[d.lastTutorMessage,saved?.feedback,d.text].filter(Boolean).join('\n');
 if(saved?.kind==='correct'&&d.step==='test'&&saved.answer?.trim()&&completionClaim(saved.feedback||d.lastTutorMessage,task.word))evidence.add(d.stage);
 if(![1,2,3,4,5].every(n=>evidence.has(n)))return false;
 if(d.step!=='done'&&!completionClaim(quote,task.word))return false;
 const interval=Number.isInteger(saved?.interval)&&saved.interval>=1&&saved.interval<=90?saved.interval:3;
 const history=[...(d.history||[])];
 if(saved?.kind==='correct'&&saved.answer?.trim())history.push({stage:d.stage,step:d.step,grade:'correct',answer:bounded(saved.answer,400),question:d.exercise,feedback:bounded(saved.feedback,320)});
 const complete={...d,stage:5,step:'done',courseState:'done:5',passed:[1,2,3,4,5],history,recoveredTeacherCompletion:true};
 delete complete.savedGrade;
 finishRow(task,complete,task.lesson.sourceModel,interval,now);return true;
}
// A confirmed grade survives failure of the separate next-exercise request.
function replaceExercise(task,reply,remedial=false,repairInvalid=false,preserveGrade=false){
 return mutate(db=>{
  const live=db[task.word],d=live?.dialogue;
  if(!live?.pending||live.cycle!==task.cycle||d?.protocol!==4||d.seq!==task.dialogue.seq||(d.savedGrade&&!repairInvalid&&!preserveGrade)||!validReply(reply))return null;
  if(preserveGrade&&(!d.savedGrade||d.savedGrade.kind!=='correct'||d.step!=='practice'||repairInvalid||remedial))return null;
  const q=fingerprint(reply.exercise);
  if(!q||q===fingerprint(d.exercise)||(d.questions||[]).includes(q))return null;
  // Keep confirmed earlier stages and history. A question does not award a grade.
  if(remedial){d.help={exercise:d.exercise,step:d.step};d.step='practice';d.courseState=stateName(d);d.passed=d.passed.filter(n=>n!==d.stage);live.progress=d.passed.length;}
  if(preserveGrade){const saved=d.savedGrade;d.history=[...(d.history||[]),{stage:d.stage,step:d.step,grade:saved.kind,answer:bounded(saved.answer,400),question:d.exercise,feedback:bounded(saved.feedback,320)}];delete d.savedGrade;}
  if(repairInvalid&&d.savedGrade){d.invalidatedGrades=[...(d.invalidatedGrades||[]),{question:d.exercise,...d.savedGrade}];delete d.savedGrade;}
  d.seq++;d.questions=[...(d.questions||[]),q];d.exercise=reply.exercise;d.text=reply.text;delete d.lastTutorMessage;delete d.unstructuredTeacherTurn;
  live.lesson={text:d.text,sourceModel:reply.sourceModel,rulesRevision:reply.rulesRevision};
  return d.text;
 });
}
function rememberTeacherTurn(task,message,ungraded=false){
 return mutate(db=>{const live=db[task.word],d=live?.dialogue;if(!live?.pending||live.cycle!==task.cycle||d?.protocol!==4||d.seq!==task.dialogue.seq)return null;d.lastTutorMessage=bounded(message,1500);d.unstructuredTeacherTurn=!!ungraded;return true;});
}
function saveGrade(task,grade){
 return mutate(db=>{
  const live=db[task.word];
  if(!live?.pending||live.cycle!==task.cycle||live.dialogue?.protocol!==4||
    live.dialogue.seq!==task.dialogue.seq||live.dialogue.savedGrade||!plan(live,grade.kind))return null;
  live.dialogue.savedGrade=grade;
  return true;
 });
}
// The learner submits a fresh answer while a previous non-passing grade
// is waiting for a next activity. Keep that confirmed evidence and reopen
// the same visible question; a passed grade is never undone.
function reopenTeacherAnswer(task,answer,manual=false){
 const apply=d=>{
  const saved=d?.savedGrade;
  if(!saved||!['wrong','more'].includes(saved.kind)||!String(answer||'').trim())return null;
  d.history=[...(d.history||[]),{stage:d.stage,step:d.step,grade:saved.kind,answer:bounded(saved.answer,400),question:d.exercise,feedback:bounded(saved.feedback,320)}];
  delete d.savedGrade;
  return true;
 };
 if(manual)return apply(task.dialogue);
 const result=mutate(db=>{
  const live=db[task.word],d=live?.dialogue;
  if(!live?.pending||live.cycle!==task.cycle||d?.protocol!==4||d.seq!==task.dialogue?.seq||
   d.savedGrade?.answer!==task.dialogue.savedGrade?.answer||d.savedGrade?.kind!==task.dialogue.savedGrade?.kind)return null;
  return apply(d);
 });
 if(result)apply(task.dialogue);
 return result;
}
function advanceDialogue(task,reply,kind,interval=null,next,learnerReply=''){
 if(!task||!wordOK(task.word))return null;
 return mutate(db=>{
  const live=Object.hasOwn(db,task.word)?db[task.word]:null;
  if(!live?.pending||live.cycle!==task.cycle||live.progress!==task.progress)return null;
  if((live.dialogue?.seq||0)!==(task.dialogue?.seq||0))return null;
  // Use the actual persisted learner answer, not the recovery command.
  const saved=live.dialogue?.savedGrade;
  if(saved&&saved.kind!==kind)return null;
  const updated=gatedUpdate(live,reply,kind,interval,next,saved?.answer||learnerReply);if(!updated)return null;
  if(live.dialogue?.protocol!==4){
   // The old unstructured teaching/quiz progress is retained for continuity
   // but never treated as proof that the newly required parts were taught.
   if(live.dialogue){live.priorDialogueProgress=live.progress;live.priorDialogue=live.dialogue;}
   else live.priorQuizProgress=live.progress;
  }
  live.progress=updated.progress;live.taught=true;live.lesson=updated.lesson;live.dialogue=updated.dialogue;
  if(!updated.pending)finishRow(live,updated.dialogue,reply.sourceModel,interval)
  db[task.word]=live;return {...live};
 })
}
// Deliberate lessons may use the same genuine mastery receipt without ever
// manufacturing a wrong attempt or clearing a separately queued review.
function recordManualMastery(task,reply,kind,interval,next){
 if(kind!=='mastered'||!task||!wordOK(task.word)||!nextDialogue(task,reply,kind,interval,next))return null;
 return mutate(db=>{
  const live=Object.hasOwn(db,task.word)?db[task.word]:null;
  if(live?.pending)return null; // An existing wrong-word task is independent.
  const now=Date.now(),row=live||{word:task.word,streak:0,pending:false,progress:0,cycle:0};
  row.mastery={at:now,successfulApplications:task.progress+1,sourceModel:reply.sourceModel,nextReviewAt:interval?now+interval*86400000:null};
  db[task.word]=row;return {...row};
 })
}
function recordManualTeacherMastery(task,reply,kind,interval,next,answer){
 const completed=gatedUpdate(task,reply,kind,interval,next,answer);if(!completed||completed.pending)return null;
 return mutate(db=>{const live=db[task.word],row=live||{word:task.word,streak:0,pending:false,progress:0,cycle:0};if(row.pending&&row.dialogue){row.priorDialogue=row.dialogue;row.priorDialogueProgress=row.progress;}finishRow(row,completed.dialogue,reply.sourceModel,interval);db[task.word]=row;return true;});
}
window.GoldyEnglishReview=Object.freeze({replaceExercise,rememberTeacherTurn,teacherNext:gatedUpdate,recordManualTeacherMastery,completionClaim,saveGrade,reopenTeacherAnswer,plan,stateName,fingerprint,record,pending,tracks(word){const k=key(),id=norm(word);if(!k||!wordOK(id))return false;const db=read(k);return !!db&&Object.hasOwn(db,id)},advanceDialogue,courseTransition,courseState,nextDialogue,recordManualMastery,scope,EVENT,TOTAL});
})();
