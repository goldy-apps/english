/* 20261216-1426 — English homepage shortcuts: original manager, direct minus controls. */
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
const moduleIds=new Set(modules.map(m=>m[0]));
const hiddenIds=()=>new Set((Array.isArray(read()?.hiddenModules)?read().hiddenModules:[]).filter(id=>moduleIds.has(id)));
const moduleCard=id=>grid.querySelector('a.go-card[data-mode="'+id+'"]');
function syncVisibility(){const hidden=hiddenIds();for(const [id] of modules){const a=moduleCard(id);if(a)a.hidden=hidden.has(id)}}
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
const css=document.createElement('style');css.id='goldy-home-module-manager-style';css.textContent=`
#home-stage #home-view #goldy-home-skills a.go-card[hidden]{display:none!important}
#home-stage #home-view #goldy-home-skills a.go-card{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
#goldy-custom-shortcut-dialog .goldy-module-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
#goldy-custom-shortcut-dialog .goldy-module-tab{min-width:0;min-height:44px;border:1px solid var(--ge-edge,#e6b4c9);border-radius:10px;background:color-mix(in srgb,var(--ge-edge,#e6b4c9) 12%,white);color:inherit;padding:6px 1px;white-space:nowrap;font-size:clamp(10px,3.1vw,13px);line-height:1.2}
#goldy-custom-shortcut-dialog .goldy-module-tab[aria-pressed=true]{background:color-mix(in srgb,var(--ge-edge,#e6b4c9) 65%,white);font-weight:600}
#goldy-custom-shortcut-dialog .goldy-module-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;max-height:45dvh;overflow:auto;padding:2px}
#goldy-custom-shortcut-dialog .goldy-module-card{position:relative;box-sizing:border-box;min-width:0;height:94px;border-radius:12px;background:color-mix(in srgb,var(--ge-edge,#e6b4c9) 16%,white);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;padding:18px 2px 4px;color:inherit}
#goldy-custom-shortcut-dialog .goldy-module-card>svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round;flex:none}
#goldy-custom-shortcut-dialog .goldy-module-name{max-width:100%;white-space:nowrap;font-size:clamp(10px,3.1vw,13px);line-height:1.2}
#goldy-custom-shortcut-dialog .goldy-module-action{position:absolute;right:0;top:0;width:36px;height:36px;border:0;background:transparent;display:grid;place-items:center;padding:0}
#goldy-custom-shortcut-dialog .goldy-module-action svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round}
#goldy-custom-shortcut-dialog .goldy-module-action[data-hide=true]{color:#c45365}
#goldy-custom-shortcut-dialog .goldy-module-action[data-hide=false]{color:#599779}
#goldy-custom-shortcut-dialog .goldy-module-empty{grid-column:1/-1;text-align:center;padding:20px 4px}
#goldy-custom-shortcut-dialog .goldy-module-pane[hidden]{display:none!important}
#goldy-custom-shortcut-dialog .goldy-module-custom{display:grid;gap:12px}
`;document.head.append(css);
const make=(tag,txt)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;return n};
function render(){
 syncVisibility();
 const c=read()?.choice,ok=!!target(c),icon=ok?grid.querySelector('[data-mode="'+c.module+'"] svg')?.innerHTML:plus;
 cards.set(button,{id:'custom',label:label(c),icon:icon||plus});
 button.title=ok?tr('点击进入，长按编辑','Tap to open; hold to edit'):tr('设置快捷入口','Set a shortcut');
 if(ok){const edit=make('span','✎');edit.className='goldy-shortcut-edit';edit.setAttribute('aria-hidden','true');button.append(edit);}
}
function saveState(update){
 const prior=read()||{};
 try{localStorage.setItem(KEY,JSON.stringify({...prior,...update,at:Math.max(Date.now(),Number(prior.at||0)+1)}));}
 catch{alert(tr('未能保存首页设置，请重试','Unable to save home settings. Please retry.'));return false}
 render();return true;
}
function persist(choice){if(saveState({choice}))dialog.close()}
function changeHidden(id,hide){
 if(!moduleIds.has(id))return false;
 const hidden=hiddenIds();if(hide)hidden.add(id);else hidden.delete(id);
 return saveState({hiddenModules:[...hidden]});
}
function moduleManager(form,header,custom){
 const tabs=make('div');tabs.className='goldy-module-tabs';tabs.setAttribute('role','group');tabs.setAttribute('aria-label',tr('模块分类','Module categories'));
 const list=make('section');list.className='goldy-module-grid goldy-module-pane';
 custom.classList.add('goldy-module-custom','goldy-module-pane');
 let current='shown';const choices=[['shown','已展开模块','Shown modules'],['hidden','未展开模块','Hidden modules'],['custom','自定义模块','Custom module']];
 const controls=choices.map(([key,zh,eng])=>{const b=make('button',tr(zh,eng));b.type='button';b.className='goldy-module-tab';b.onclick=()=>select(key);tabs.append(b);return b});
 function select(key){current=key;controls.forEach((b,i)=>b.setAttribute('aria-pressed',String(choices[i][0]===key)));list.hidden=key==='custom';custom.hidden=key!=='custom';if(key!=='custom')draw();}
 function draw(){
  list.replaceChildren();const hidden=hiddenIds(),show=current==='shown';
  for(const [id,zh,eng] of modules){
   if(show===hidden.has(id))continue;
   const tile=make('div');tile.className='goldy-module-card';
   const icon=moduleCard(id)?.querySelector('svg')?.cloneNode(true);if(icon){icon.setAttribute('aria-hidden','true');tile.append(icon)}
   const name=make('span',tr(zh,eng));name.className='goldy-module-name';tile.append(name);
   const action=make('button');action.type='button';action.className='goldy-module-action';action.dataset.hide=String(show);action.dataset.module=id;
   action.setAttribute('aria-label',show?tr('移除 '+zh,'Remove '+eng):tr('添加 '+zh,'Add '+eng));
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');const circle=document.createElementNS(svg.namespaceURI,'circle');circle.setAttribute('cx','12');circle.setAttribute('cy','12');circle.setAttribute('r','9');const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',show?'M8 12h8':'M8 12h8M12 8v8');svg.append(circle,path);action.append(svg);
   action.onclick=()=>{if(changeHidden(id,show))draw()};tile.append(action);list.append(tile);
  }
  if(!list.childElementCount){const empty=make('p',show?tr('暂无已展开模块','No shown modules'):tr('暂无未展开模块','No hidden modules'));empty.className='goldy-module-empty';list.append(empty)}
 }
 form.append(header,tabs,list,custom);select('shown');
 form.addEventListener('submit',e=>{if(current!=='custom'){e.preventDefault();e.stopImmediatePropagation()}},true);
}
/* Replace the former long-press modal path only. The original manager,
   storage key, choice handling, and re-add actions remain untouched. */
const stage=document.getElementById('home-stage'),removeLayer=make('div');
removeLayer.id='goldy-home-remove-layer';removeLayer.hidden=true;stage.append(removeLayer);
let editing=false,hold=null,blockClick=null,layoutFrame=0;
const removeButtons=new Map();
for(const [id,zh,english] of modules){
 const minus=make('button');minus.type='button';minus.dataset.removeId=id;
 minus.setAttribute('aria-label',tr('从首页移除'+zh,'Remove '+english+' from Home'));
 minus.onclick=e=>{e.preventDefault();e.stopPropagation();if(!editing)return;if(changeHidden(id,true))scheduleRemoveLayout();};
 minus.hidden=true;removeButtons.set(id,minus);removeLayer.append(minus);
}
function layoutRemoveButtons(){layoutFrame=0;if(!editing)return;
 const sr=stage.getBoundingClientRect(),hr=stage.querySelector(':scope > [data-goldy-header-anchor]')?.getBoundingClientRect(),navRect=document.getElementById('goldy-nav')?.getBoundingClientRect();
 const top=Math.max(sr.top,hr?.bottom||sr.top),bottom=Math.min(sr.bottom,navRect?.top||sr.bottom);
 for(const [id,minus] of removeButtons){const card=moduleCard(id);const r=card?.getBoundingClientRect();
  minus.hidden=!card||card.hidden||!r||!r.width||r.top<top||r.top+28>bottom||r.right<=sr.left||r.left>=sr.right;
  if(!minus.hidden){minus.style.left=(r.left-sr.left+1)+'px';minus.style.top=(r.top-sr.top+1)+'px';}
 }
}
function scheduleRemoveLayout(){if(editing&&!layoutFrame)layoutFrame=requestAnimationFrame(layoutRemoveButtons);}
function exitRemoveMode(){editing=false;removeLayer.hidden=true;for(const minus of removeButtons.values())minus.hidden=true;}
function removeMenu(id){if(!moduleIds.has(id)||hiddenIds().has(id)||dialog.open)return;editing=true;removeLayer.hidden=false;scheduleRemoveLayout();}
function cancelHold(){if(hold)clearTimeout(hold.timer);hold=null}
function holdCard(e){const a=e.target.closest?.('a.go-card[data-mode]');return a&&grid.contains(a)&&moduleIds.has(a.dataset.mode)?a:null}
function invokeHold(a){cancelHold();blockClick={id:a.dataset.mode,until:Date.now()+1200};removeMenu(a.dataset.mode)}
grid.addEventListener('pointerdown',e=>{const a=holdCard(e);if(!a||e.button!==0||!e.isPrimary)return;cancelHold();blockClick=null;hold={id:e.pointerId,x:e.clientX,y:e.clientY,timer:setTimeout(()=>invokeHold(a),550)}},true);
grid.addEventListener('pointermove',e=>{if(hold&&hold.id===e.pointerId&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>9)cancelHold()},true);
for(const event of ['pointerup','pointercancel'])grid.addEventListener(event,e=>{if(hold&&hold.id===e.pointerId)cancelHold()},true);
grid.addEventListener('pointerleave',e=>{if(e.target===grid)cancelHold()});
grid.addEventListener('click',e=>{const a=holdCard(e);if(a&&(editing||(blockClick?.id===a.dataset.mode&&Date.now()<blockClick.until))){e.preventDefault();e.stopImmediatePropagation();blockClick=null}},true);
grid.addEventListener('contextmenu',e=>{const a=holdCard(e);if(a){e.preventDefault();invokeHold(a)}},true);
grid.addEventListener('keydown',e=>{const a=holdCard(e);if(a&&(e.key==='ContextMenu'||e.key==='F10'&&e.shiftKey)){e.preventDefault();invokeHold(a)}},true);
document.addEventListener('pointerdown',e=>{if(editing&&!removeLayer.contains(e.target)&&!holdCard(e))exitRemoveMode();},true);
document.addEventListener('keydown',e=>{if(editing&&e.key==='Escape'){e.preventDefault();exitRemoveMode();}},true);
stage.addEventListener('scroll',scheduleRemoveLayout,true);window.addEventListener('resize',scheduleRemoveLayout);window.addEventListener('pagehide',exitRemoveMode);
new ResizeObserver(scheduleRemoveLayout).observe(grid);
new MutationObserver(scheduleRemoveLayout).observe(grid,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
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
 const custom=make('section');custom.append(moduleField,courseField,typeField,levelField,hint,save);moduleManager(form,header,custom);
 if(target(old)){const clear=make('button',tr('清除快捷设置','Remove shortcut'));clear.type='button';clear.className='goldy-shortcut-clear';clear.onclick=()=>persist(null);custom.append(clear)}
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
