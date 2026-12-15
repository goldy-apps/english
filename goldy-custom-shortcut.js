/* 20261215-1931 — English homepage custom shortcut, isolated from the floating orbit. */
(()=>{'use strict';
const grid=document.getElementById('goldy-home-skills'),cards=window.GoldyHomeCards;
if(!grid||!cards||window.GoldyHomeContext?.app==='memory'||document.body.dataset.goldyEnglishSurface!=='home')return;
const KEY='goldy-home-custom-shortcut-v1',nav=window.WMNounCourseNav;
const modules=[
 ['classroom','魔法课堂','Magic Class','sentence-game.html'],['match','魔法配对','Magic Match','word-match.html'],
 ['practice','练习','Practice','sentence-game.html'],['exam','考试','Exam','assessment.html'],
 ['listening','听力','Listening','listening.html'],['speaking','口语','Speaking','speaking.html'],
 ['reading','阅读','Reading','reading.html'],['writing','写作','Writing','writing.html']];
const types=['word','phrase','sentence','passage'],zhTypes=['单词','词组','短句','短文'],enTypes=['Words','Phrases','Sentences','Passages'];
const verbs={listening:'听',speaking:'说',reading:'读',writing:'写'};
const plus='<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>';
const en=()=>{try{return localStorage.getItem('goldy.english.interface-language')==='en'}catch{return false}};
const tr=(zh,eng)=>en()?eng:zh;
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch{return null}};
const lessons=(nav?.entries?.(window.WMClassroomCatalog?.lessons||[])||[]).filter(e=>e.number===1001||e.number===1002||e.number===201||e.number>=1&&e.number<=6);
const lessonKey=e=>nav.key(e.number,e.part);
const lessonLabel=e=>en()?'Lesson '+e.displayNumber:nav.shortTitle(e);
const validChoice=c=>{
 if(!c||!modules.some(m=>m[0]===c.module))return false;
 if(verbs[c.module])return types.includes(c.type)&&(!c.lesson||lessons.some(e=>lessonKey(e)===c.lesson));
 if(c.module==='exam')return !!window.WMClassGroups?.forLevel(Number(c.level));
 return lessons.some(e=>lessonKey(e)===c.lesson);
};
function target(c){
 if(!validChoice(c))return null;
 const m=modules.find(m=>m[0]===c.module),e=lessons.find(e=>lessonKey(e)===c.lesson);
 if(verbs[c.module]){
  const p=new URLSearchParams({type:c.type});
  if(e){p.set('level',e.number);if(e.part)p.set('nounPart',e.part);}
  return m[3]+'?'+p.toString();
 }
 if(c.module==='exam')return 'assessment.html?level='+encodeURIComponent(c.level);
 if(c.module==='match')return nav.trainingHref('match',e.number,e.part);
 if(c.module==='practice')return nav.trainingHref('assessment',e.number,e.part);
 return e.number===1002?'course-guide.html?level=1002':nav.path('sentence-game.html',e.number,e.part);
}
function label(c){
 if(!validChoice(c))return tr('自定义','Custom');
 const m=modules.find(m=>m[0]===c.module);
 if(verbs[c.module])return en()?m[2]+' · '+enTypes[types.indexOf(c.type)]:verbs[c.module]+zhTypes[types.indexOf(c.type)];
 if(c.module==='exam')return tr('阶段考试','Stage Exam');
 const e=lessons.find(e=>lessonKey(e)===c.lesson);
 return (en()?m[2]+' '+e.displayNumber:m[1]+' · '+e.displayNumber);
}
const button=cards.create('button');button.id='goldy-custom-shortcut';grid.append(button);
const dialog=document.createElement('dialog');dialog.id='goldy-custom-shortcut-dialog';
document.body.append(dialog);
const make=(tag,txt)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;return n};
function render(){
 const c=read()?.choice,ok=!!target(c),icon=ok?grid.querySelector('[data-mode="'+c.module+'"] svg')?.innerHTML:plus;
 cards.set(button,{id:'custom',label:label(c),icon:icon||plus});
 button.title=ok?tr('点击进入，长按编辑','Tap to open; hold to edit'):tr('设置快捷入口','Set a shortcut');
 if(ok){const edit=make('span','✎');edit.className='goldy-shortcut-edit';edit.setAttribute('aria-hidden','true');button.append(edit);}
}
function persist(choice){
 const prior=read();
 try{localStorage.setItem(KEY,JSON.stringify({choice,at:Math.max(Date.now(),Number(prior?.at||0)+1)}));}
 catch{alert(tr('未能保存快捷入口，请重试','Unable to save shortcut. Please retry.'));return}
 render();dialog.close();
}
function open(){
 const old=read()?.choice||{},form=make('form');form.method='dialog';
 const title=make('h2',tr('自定义快捷入口','Custom shortcut')),close=make('button','×');close.type='button';close.className='goldy-shortcut-close';close.setAttribute('aria-label',tr('关闭','Close'));close.onclick=()=>dialog.close();
 const header=make('header');header.append(title,close);
 const module=make('select'),course=make('select'),type=make('select'),level=make('select');
 function field(name,select){const l=make('label',name);l.append(select);return l}
 const moduleField=field(tr('学习功能','Module'),module),courseField=field(tr('课程','Lesson'),course),typeField=field(tr('练习项目','Task'),type),levelField=field(tr('考试章节','Exam section'),level);
 for(const m of modules)module.add(new Option(en()?m[2]:m[1],m[0]));
 module.value=old.module||'listening';
 for(const g of window.WMClassGroups?.groups||[]){
  const mid=g.start,final=g.start+Math.floor((g.end-g.start+1)/2);
  level.add(new Option((en()?g.en:g.zh)+tr(' · 期中',' · Midterm'),String(mid)));
  level.add(new Option((en()?g.en:g.zh)+tr(' · 期末',' · Final'),String(final)));
 }
 function configure(initial=false){
  const m=module.value,skill=!!verbs[m],exam=m==='exam',previous=initial?old.lesson:course.value,previousType=initial?old.type:type.value;
  course.replaceChildren();type.replaceChildren();
  if(skill)course.add(new Option(tr('沿用当前学习范围','Current study scope'),''));
  for(const e of lessons){if(skill&&e.part&&e.part!==6){continue}course.add(new Option(lessonLabel(e),lessonKey(e)));}
  if([...course.options].some(o=>o.value===previous))course.value=previous;
  types.forEach((t,i)=>type.add(new Option(en()?enTypes[i]:(verbs[m]||'')+zhTypes[i],t)));
  if(types.includes(previousType))type.value=previousType;
  courseField.hidden=exam;typeField.hidden=!skill;levelField.hidden=!exam;
  course.disabled=exam;type.disabled=!skill;level.disabled=!exam;
  if(initial&&old.level)level.value=String(old.level);
 }
 module.onchange=()=>configure();configure(true);
 const hint=make('p',tr('保存后点击首页快捷键直接进入；长按或点击右上角小笔可重新设置。','Tap the saved shortcut to open it; hold or tap its pencil to edit.'));
 const save=make('button',tr('保存快捷入口','Save shortcut'));save.type='submit';save.className='goldy-shortcut-save';
 form.onsubmit=e=>{e.preventDefault();const c={module:module.value,lesson:course.value,type:type.value,level:level.value};if(target(c))persist(c);else alert(tr('请选择有效的学习任务','Please select a valid task'))};
 form.append(header,moduleField,courseField,typeField,levelField,hint,save);
 if(target(old)){const clear=make('button',tr('清除快捷设置','Remove shortcut'));clear.type='button';clear.className='goldy-shortcut-clear';clear.onclick=()=>persist(null);form.append(clear)}
 dialog.replaceChildren(form);if(!dialog.open)dialog.showModal();
}
let timer=0,start=null,ignoreUntil=0;
const stop=()=>{clearTimeout(timer);timer=0;start=null};
button.addEventListener('pointerdown',e=>{if(e.button!==0)return;start={x:e.clientX,y:e.clientY};timer=setTimeout(()=>{ignoreUntil=Date.now()+1000;stop();open()},550)});
button.addEventListener('pointermove',e=>{if(start&&Math.hypot(e.clientX-start.x,e.clientY-start.y)>9)stop()});
for(const event of ['pointerup','pointercancel','pointerleave'])button.addEventListener(event,stop);
button.addEventListener('contextmenu',e=>{e.preventDefault();stop();ignoreUntil=Date.now()+600;open()});
button.addEventListener('keydown',e=>{if(e.key==='F10'&&e.shiftKey){e.preventDefault();open()}});
button.addEventListener('click',e=>{if(Date.now()<ignoreUntil)return;if(e.target.closest('.goldy-shortcut-edit')){open();return}const url=target(read()?.choice);if(url)location.href=url;else open()});
for(const event of ['goldy:languagechange','goldy-learning-sync-status','pageshow'])window.addEventListener(event,render);
window.addEventListener('storage',e=>{if(!e.key||e.key===KEY)render()});
render();
})();
