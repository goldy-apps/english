/* New Lesson 2 renderer. The shared training footer is not reimplemented. */
(()=>{'use strict';
function boot(){
const data=window.WMCourseGuideData, audio=window.WMA1Audio;
const root=document.getElementById('root'),nav=window.WMNounCourseNav;
if(!data||!root||!audio||!nav)throw Error('Lesson 2 dependencies missing');
const mk=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;};
const markLang=(el,lang)=>{el.lang=lang;return el;};
const en=(txt,tag='p',cls='l6-en')=>markLang(mk(tag,cls,txt),'en');
const zh=(txt,tag='p',cls='l6-zh')=>markLang(mk(tag,cls,txt),'zh-CN');
const shell=mk('div','l6-shell l6-overview wm-intro guide-shell');root.append(shell);
const status=mk('p','a1-status');status.setAttribute('role','status');
let active=null,run=0,seq=0;
let display=null;const visibilityClass="goldy-filter-hidden";
const roleFor=e=>e.closest("[data-display-role]")?.dataset.displayRole||(e.closest("h1,h2,h3,.guide-head-copy")?"heading":"theory");
const localeFor=e=>e.lang==="en"?"en-GB":"zh-CN";
const visible=e=>!e.closest("."+visibilityClass+",[hidden]");
function mark(b,playing){b.setAttribute('aria-pressed',String(playing));const label=playing?'停止朗读':b.dataset.guideLabel;if(window.WMStudyIcons)WMStudyIcons.set(b,playing?'stop':'speaker',label);else{b.textContent=playing?'■':'♪';b.setAttribute('aria-label',label);}}
function stop(){run++;audio.stop();if(active)mark(active,false);active=null;}
function speech(section){return [...section.querySelectorAll('[lang="en"],[lang="zh-CN"]')].filter(e=>visible(e)&&!e.closest('#a1-assessment,.goldy-classroom-footer,.a1-assessment-actions')).map(e=>({text:e.textContent.trim(),locale:e.classList.contains('goldy-course-code')&&display?.mode.english&&!display?.mode.chinese?'en-GB':localeFor(e),card:e.closest('button.l6-word')})).filter(p=>p.text);}
function speak(key,parts,label,liveTarget=null){const b=mk('button','a1-speaker');b.type='button';b.dataset.guideLabel=label;mark(b,false);audio.registerNarration(key,parts);b.addEventListener('click',async()=>{const was=active===b;stop();status.textContent='';if(was)return;const currentParts=liveTarget?speech(liveTarget):parts;if(!currentParts.length)return;audio.registerNarration(key,currentParts);const token=run;active=b;mark(b,true);let success=false;try{success=await audio.play('section-'+key);}catch{}finally{if(token===run){mark(b,false);active=null;if(!success)status.textContent='朗读未能播放，请再试一次。';}}});return b;}
function bilingual(r,cls='guide-line'){const el=mk('div',cls);el.append(en(r.en),zh(r.zh));return el;}
function head(r,tag='h2',prefix=''){const h=mk('header','guide-head'),copy=mk('div','guide-head-copy');copy.append(en(prefix+r.en,tag,'l6-heading l6-en'),zh(r.zh));h.append(copy);return h;}
function attachSpeaker(h,target,label,key){h.append(speak(key,speech(target),label,target));}
const top=head({en:'Course Guide',zh:'课程指引'},'h1');const code=mk('p','goldy-course-code','2');code.lang='zh-CN';top.firstElementChild.prepend(code);top.querySelector('h1').classList.add('goldy-course-theme');shell.append(top);
const content=mk('div','guide-sections');shell.append(content);
function wordCard(r){const key='guide-card-'+(++seq);const b=mk('button','l6-word guide-word');b.type='button';b.append(en(r.en,'span'),zh(r.zh,'span'));b.onclick=()=>{stop();const parts=speech(b);if(!parts.length)return;audio.registerNarration(key,parts);audio.play('section-'+key);};return b;}
function exampleCard(s,i){const box=mk('div','guide-example'),h=head(data.exampleLabel,'h3');box.dataset.displayRole='example';if(i===8){box.classList.add('guide-sentence-example');for(const r of s.body){const title=mk('div','guide-sentence-title');title.append(en(r.en,'h3'),zh(r.zh));box.append(title);}}box.append(h);for(const r of s.examples)box.append(bilingual(r));attachSpeaker(h,box,'朗读示例','guide-example-'+i);return box;}
function flow(s){const f=mk('ol','guide-flow');s.steps.forEach((step,i)=>{const li=mk('li','guide-step'),n=mk('span','guide-step-number',String(i+1)),copy=mk('div','guide-step-copy'),title=mk('div','guide-step-title');title.append(en(step.heading.en,'strong'),zh(step.heading.zh,'span'));copy.append(title);for(const r of step.body||[])copy.append(bilingual(r));if(step.skills){const grid=mk('div','guide-skill-example');grid.dataset.displayRole='example';const icons=['headphones','mic','book','pencil'];step.skills.forEach((sk,j)=>{const item=mk('div','guide-skill-row'),ico=mk('span','guide-skill-icon');ico.setAttribute('aria-hidden','true');const svg=['<path d="M3 14v-3a9 9 0 0 1 18 0v3M3 13h2v7H3zM19 13h2v7h-2z"/>','<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M9 22h6"/>','<path d="M12 5v16M12 5C9 2 4 3 2 4v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-2-1-7-2-10 1Z"/>','<path d="m14 5 5 5M4 20l1-6L16 3a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3L10 19l-6 1Z"/>'];ico.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+svg[j]+'</svg>';const c=mk('div','guide-skill-copy');c.append(en(sk.heading.en,'strong'),zh(sk.heading.zh,'span'));for(const r of sk.body)c.append(bilingual(r));item.append(ico,c);grid.append(item);});copy.append(grid);}li.append(n,copy);f.append(li);});return f;}
function vocabulary(s,i){const box=mk('div','guide-vocab'),heading=head({en:'Key Words',zh:'重点单词'},'h3');heading.dataset.displayRole='keywords';box.append(heading);const grid=mk('div','l6-wordgrid guide-words');grid.dataset.displayRole='keywords';s.cards.forEach(r=>grid.append(wordCard(r)));box.append(grid);const shorts=mk('div','guide-phrases'),longs=mk('div','guide-long-phrases');shorts.dataset.displayRole='example';longs.dataset.displayRole='example';let n=0;for(const p of s.phraseCards){if(p.en.length<=18&&p.en.split(/\s+/).length<=3&&p.zh.length<=10){shorts.append(wordCard(p));}else{const r=mk('div','guide-long-row'),copy=bilingual(p);r.append(copy,speak('guide-phrase-'+i+'-'+(++n),[{text:p.en,locale:'en-GB'},{text:p.zh,locale:'zh-CN'}],'朗读词组',copy));longs.append(r);}}if(shorts.children.length)box.append(shorts);if(longs.children.length)box.append(longs);attachSpeaker(heading,box,'朗读本节重点词汇','guide-vocab-'+i);return box;}
data.sections.forEach((s,index)=>{const i=index+1,section=mk('section','guide-section'),h=head(s.heading,'h2',String(i).padStart(2,'0')+' · ');section.append(h);if(i!==8)for(const r of s.body)section.append(bilingual(r));section.append(exampleCard(s,i));if(s.steps.length)section.append(flow(s));section.append(vocabulary(s,i));content.append(section);attachSpeaker(h,section,'朗读：'+s.heading.zh,'guide-section-'+i);});
attachSpeaker(top,shell,'朗读全课','guide-all');shell.append(status);
function applyDisplay(mode){
 stop();status.textContent='';const showTheory=mode.chinese||mode.english;shell.dataset.displayLanguage=mode.chinese&&!mode.english?'zh':mode.english&&!mode.chinese?'en':'both';
 for(const e of content.querySelectorAll('[lang="en"],[lang="zh-CN"]'))e.classList.toggle(visibilityClass,!window.WMClassroomDisplay.allowed(mode,localeFor(e),roleFor(e)));
 for(const e of content.querySelectorAll('[data-display-role]'))e.classList.toggle(visibilityClass,!WMClassroomDisplay.roleVisible(mode,e.dataset.displayRole));
 for(const e of content.querySelectorAll('.guide-section > .guide-line'))e.classList.toggle(visibilityClass,!showTheory);
 // A flow may contain tagged example blocks. In example-only mode keep those blocks,
 // not the procedural teaching text or empty vocabulary cards.
 for(const e of content.querySelectorAll('.guide-flow .guide-step'))e.classList.toggle(visibilityClass,!showTheory&&!(mode.examples&&e.querySelector('[data-display-role="example"]')));
 for(const e of content.querySelectorAll('.guide-flow .guide-step-copy > .guide-line,.guide-flow .guide-step-title'))e.classList.toggle(visibilityClass,!showTheory);
 for(const e of content.querySelectorAll('.guide-flow'))e.classList.toggle(visibilityClass,!showTheory&&!(mode.examples&&e.querySelector('[data-display-role="example"]')));
 for(const e of content.querySelectorAll('.guide-vocab'))e.classList.toggle(visibilityClass,!mode.keyWords&&!mode.examples);
 content.classList.toggle(visibilityClass,!WMClassroomDisplay.any(mode));
 // Keep the identity code independent of the language switch. The title is identification,
 // but its spoken language follows the same display choice.
 const enTitle=top.querySelector('h1'),zhTitle=top.querySelector('.l6-zh');
 enTitle.classList.toggle(visibilityClass,mode.chinese&&!mode.english);
 zhTitle.classList.toggle(visibilityClass,mode.english&&!mode.chinese);
 const mainSpeaker=top.querySelector('.a1-speaker');if(mainSpeaker)mainSpeaker.disabled=!WMClassroomDisplay.any(mode);
 emptyNote.classList.toggle(visibilityClass,WMClassroomDisplay.any(mode));
 requestAnimationFrame(fitCards);
}
const emptyNote=mk('p','goldy-filter-hidden','Choose classroom content.');emptyNote.setAttribute('role','status');
display=window.WMClassroomDisplay.mount({after:top,onChange:applyDisplay});display.bar.after(emptyNote);applyDisplay(display.mode);

function fitCards(){for(const label of shell.querySelectorAll('.guide-word .l6-en')){label.style.fontSize='';const card=label.closest('.guide-word'),limit=card.clientWidth-8;let size=parseFloat(getComputedStyle(label).fontSize);while(label.scrollWidth>limit&&size>9){size-=.5;label.style.fontSize=size+'px';}}}
requestAnimationFrame(fitCards);document.fonts?.ready.then(fitCards);window.addEventListener('resize',fitCards);
const back=document.querySelector('.a1-nav a');back.href=new URLSearchParams(location.search).get('from')==='classroom-map'?'classroom-road.html':'level-activities.html?level=1002';
nav.mountPicker(back,1002,0,WMClassroomCatalog.lessons);
const actions=mk('div','a1-assessment-actions'),start=mk('button','a1-button','课堂练习');start.type='button';start.dataset.classroomPractice='1002';actions.append(start);shell.append(actions);
const panel=mk('section','a1-block intro-quiz-panel');panel.id='a1-assessment';panel.hidden=true;shell.append(panel);
const id=data.id,practiceQuestions=data.practiceQuestions;let cleanup;
function openPractice(){cleanup?.();stop();panel.hidden=false;cleanup=renderPractice(panel,mk,{speak,stopActive:stop});requestAnimationFrame(()=>panel.scrollIntoView({block:'start'}));}
start.onclick=()=>{const url=new URL(location.href);url.hash='a1-assessment';history.replaceState(null,'',url);openPractice();};
window.WMClassroomTrainingFooter.mount(root,{number:1002,complete:data.complete});
if(location.hash==='#a1-assessment')openPractice();
window.addEventListener('hashchange',()=>{if(location.hash==='#a1-assessment')openPractice();});
window.addEventListener('pagehide',()=>{cleanup?.();stop();});
window.addEventListener('goldy-learning-identity-ready',()=>{if(document.documentElement.dataset.goldyLearningIdentityBarrier==='1'&&!window.GoldyLearningSync?.identityReady?.()){cleanup?.();stop();}});
function displayedPracticeQuestion(index){
 const source=practiceQuestions[index];if(!source)return null;
 const q=[source[0],source[1],[...source[2]],source[3]];
 // Preserve the existing rotation and answer-position mapping.
 const shift=(index+1)%q[2].length;
 if(shift){const options=q[2].slice();q[2].splice(0,q[2].length,...options.slice(shift),...options.slice(0,shift));q[3]=(q[3]-shift+options.length)%options.length;}
 return q;
}
function renderPractice(panel,mk,{speak,stopActive}){
 const questions=practiceQuestions.map((_,index)=>displayedPracticeQuestion(index));
 const key=id+':assessment';let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
 const reviews=new Map((window.WMQuizReview?.take(1002)||[]).map(q=>[q.id,q]));
 const order=[...new Set((Array.isArray(saved.order)?saved.order:[]).filter(i=>Number.isInteger(i)?i>=0&&i<questions.length:reviews.has(i)))];
 for(let i=0;i<questions.length;i++)if(!order.includes(i))order.push(i);
 for(const qid of reviews.keys())if(!order.includes(qid))order.push(qid);
 let pos=Math.max(0,Math.min(order.length-1,Number(saved.pos)||0)),timer;
 const correct=saved.correct&&typeof saved.correct==='object'?saved.correct:{};
 const save=()=>{try{localStorage.setItem(key,JSON.stringify({order,pos,correct}));return true;}catch{return false;}};
 const done=i=>typeof i==='string'?reviews.get(i)?.__done===true:correct[i]===true;
 const allDone=()=>questions.every((_,i)=>correct[i]===true)&&!(window.WMQuizReview?.outstanding(1002)||0);
 const progress=()=> '课堂练习 · '+(pos+1)+' / '+order.length;
 const nav=()=>window.WMQuizNav.row(pos,order.length,delta=>{
  clearTimeout(timer);pos+=delta;save();draw();
 });
 function reviewAppend(evidence,chosen,origin=null){
  const pending=window.WMQuizReview?.append(1002,evidence,null,origin,chosen);
  if(pending){reviews.set(pending.id,pending);if(!order.includes(pending.id))order.push(pending.id);}
  save();panel.querySelector('.a1-quiz-nav')?.replaceWith(nav());
 }
 function advance(){
  clearTimeout(timer);timer=setTimeout(()=>{
   for(let n=1;n<order.length;n++){
    const next=(pos+n)%order.length;
    if(!done(order[next])){pos=next;save();draw();return;}
   }
   draw();
  },850);
 }
 function finishButton(){
  const b=mk('button','a1-button intro-quiz-finish','Finish · 完成');b.type='button';
  b.onclick=()=>{
   if(!allDone()||!save())return;
   try{localStorage.setItem(id+':complete','1');window.dispatchEvent(new Event('wm-assessment-updated'));draw();}catch{}
  };
  return b;
 }
 function draw(){
  clearTimeout(timer);stopActive();
  const qi=order[pos];const q=questions[qi];
  if(typeof qi==='string'){
   const item=reviews.get(qi);
   const block=window.WMQuizReview.question(item,{index:pos,total:order.length,onRight:r=>{window.WMQuizReview.resolve(1002,r);save();advance();},onWrong:(r,chosen)=>reviewAppend(r,chosen,r)});
   panel.replaceChildren(...block.children,nav());
   if(allDone())panel.append(finishButton());
   return;
  }
  if(!q)return;
  const head=mk('div','a1-block-heading intro-quiz-heading'),title=mk('h2','',progress());
  title.append(window.WMQuizNav.badge(done(qi)));
  const quizUI=window.WMQuizReview;
  head.append(title,quizUI.questionSpeaker('guide-question-'+qi,()=>quizUI.questionParts(q[0],q[1],q[2])));
  const prompt=mk('div','intro-quiz-prompt');
  const english=quizUI.renderCopy(mk('p','intro-quiz-en'),q[0]);english.lang='en';
  const chinese=quizUI.renderCopy(mk('p','intro-quiz-zh'),q[1]);chinese.lang='zh-CN';prompt.append(english,chinese);
  const choices=mk('div','a1-ability-answer'),status=mk('p','a1-ability-status intro-quiz-status');
  status.setAttribute('role','status');
  const buttons=q[2].map((text,i)=>{
   const b=quizUI.renderCopy(mk('button','a1-button'),text,'choice');b.type='button';
   b.onclick=()=>{
    if(done(qi))return;
    const evidence={id:'guide-quiz-'+qi,baseId:'guide-quiz-'+qi,prompt:q[0],choices:q[2],answers:[q[2][q[3]]],extra:q[1],kind:'meaning'};
    for(const other of choices.children)delete other.dataset.answerResult;
    if(i===q[3]){
     window.WMErrorLedger?.recordQuizCorrect(1002,evidence);correct[qi]=true;
     const saved=save();markRight(saved?'✓ Correct!':'答对了，但未能保存进度');
     if(saved)advance();
    }else{
     b.dataset.answerResult='wrong';status.dataset.state='wrong';status.textContent='Try again · 再试一次';
     reviewAppend(evidence,[q[2][i]]);title.textContent=progress();
    }
   };
   return b;
  });
  function markRight(message){
   title.querySelector('.a1-quiz-check').replaceWith(window.WMQuizNav.badge(true));
   buttons[q[3]].dataset.answerResult='correct';for(const b of buttons)b.disabled=true;
   status.dataset.state='correct';status.textContent=message;
  }
  choices.append(...buttons);
  if(done(qi))markRight('✓ 已答对');
  panel.replaceChildren(head,prompt,choices,status,nav());
  if(allDone()){
   let completed=false;try{completed=localStorage.getItem(id+':complete')==='1';}catch{}
   panel.append(completed?mk('p','a1-assessment-complete','✓ 已完成'):finishButton());
  }
 }
 draw();return ()=>{clearTimeout(timer);stopActive();};
}

}
if(document.documentElement.dataset.goldyLearningIdentityBarrier==='1')window.GoldyClassroomIdentity.run(boot);else boot();
})();
