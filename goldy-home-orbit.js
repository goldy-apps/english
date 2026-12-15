/* 20261215-1512 — English home only: three equal-size half-arc shortcuts and four skill shortcuts.
   Existing angel, scene, shared chrome, progress, account and lesson implementations are untouched. */
(()=>{'use strict';
const root=document.getElementById('home-stage'),home=document.getElementById('home-view'),world=root?.querySelector('.v48-world'),scroll=root?.querySelector('.v48-scroll');
if(!root||!home||!world||!scroll||document.getElementById('goldy-home-orbit'))return;
const style=document.createElement('style');style.id='goldy-home-orbit-style';style.textContent=
'#home-stage #home-view .go-menu{--go-edge:var(--goldy-edge,var(--v62-edge,#d9a7e9));--go-ink:var(--goldy-deep,var(--v62-deep,#8a61ac));--go-light:var(--goldy-light,var(--v62-light,#fff5fb));--go-card:linear-gradient(135deg,color-mix(in srgb,#fff 70%,transparent),color-mix(in srgb,color-mix(in srgb,var(--go-edge) 52%,#fff) 70%,transparent) 49%,color-mix(in srgb,var(--go-light) 70%,transparent) 78%,color-mix(in srgb,#fff 70%,transparent));position:absolute;left:50%;transform:translateX(-50%);color:var(--go-ink);box-sizing:border-box;z-index:15;pointer-events:none;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}'+
'#home-stage #goldy-home-orbit{top:var(--go-orbit-top,54%);width:min(94%,390px);height:clamp(66px,22cqw,94px);display:grid;grid-template-columns:28px repeat(3,minmax(0,1fr)) 28px;align-items:center;gap:clamp(3px,1.2cqw,6px);touch-action:pan-y;pointer-events:auto;isolation:isolate}'+
'#home-stage #goldy-home-orbit .go-arc{position:absolute;inset:auto 2% -7px;width:96%;height:65%;overflow:visible;pointer-events:none;z-index:-1;filter:drop-shadow(0 0 5px var(--go-edge))}'+
'#home-stage #goldy-home-orbit .go-arc path{fill:none;stroke:var(--go-edge);stroke-width:2.5;stroke-linecap:round}'+
'#home-stage #goldy-home-orbit .go-arc .go-shine{stroke:#fff9dc;stroke-width:1.1}'+
'#home-stage #home-view .go-card{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;min-width:0;min-height:44px;width:100%;height:100%;border:1px solid color-mix(in srgb,var(--go-edge) 44%,white);border-radius:clamp(12px,4cqw,18px);background:var(--go-card);color:var(--go-ink);box-shadow:inset 0 1px 2px #fff,0 3px 10px color-mix(in srgb,var(--go-edge) 35%,transparent);padding:4px 1px;cursor:pointer;text-align:center;text-decoration:none;font-size:clamp(11px,3.1cqw,14px);font-weight:650;line-height:1.15;white-space:nowrap;overflow:visible;touch-action:pan-y;-webkit-tap-highlight-color:transparent;transition:background .22s,box-shadow .22s,border-color .22s,transform .22s}'+
'#home-stage #home-view .go-card svg{width:clamp(22px,6.6cqw,30px);height:clamp(22px,6.6cqw,30px);flex:none;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round}'+
'#home-stage #home-view .go-card .go-label{display:block;max-width:100%;white-space:nowrap}'+
'#home-stage #goldy-home-orbit .go-card{transform:translateY(-4px)}'+
'#home-stage #goldy-home-orbit .go-card[aria-current="true"]{transform:translateY(3px);border-color:#fff4c9;box-shadow:inset 0 0 0 1px #fff3c8,inset 0 1px 3px #fff,0 0 13px #ffedb6b0,0 5px 16px color-mix(in srgb,var(--go-edge) 65%,transparent)}'+
'#home-stage #goldy-home-orbit .go-card[aria-current="true"]::after{content:"✦";position:absolute;right:5px;top:3px;color:#fff6c9;font-size:15px;text-shadow:0 0 4px #d5a747;pointer-events:none}'+
'#home-stage #goldy-home-orbit .go-arrow{width:28px;height:44px;display:grid;place-items:center;background:transparent;border:0;color:var(--go-ink);padding:0;cursor:pointer;z-index:2;touch-action:pan-y}'+
'#home-stage #goldy-home-orbit .go-arrow svg{width:26px;height:26px;border-radius:50%;padding:4px;background:var(--go-card);border:1px solid #ffefd0;box-shadow:0 0 7px color-mix(in srgb,var(--go-edge) 65%,transparent);fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'+
'#home-stage #goldy-home-skills{top:var(--go-skill-top,79%);width:min(86%,390px);height:clamp(54px,16cqw,74px);display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(4px,1.5cqw,8px)}'+
'#home-stage #goldy-home-skills .go-card{gap:3px;border-radius:clamp(10px,3cqw,15px);font-size:clamp(10px,2.9cqw,13px)}'+
'#home-stage #goldy-home-skills .go-card svg{width:clamp(19px,5.6cqw,26px);height:clamp(19px,5.6cqw,26px)}'+
'html[data-goldy-safari-chrome="english"] #home-stage #home-view .v48-stats{top:var(--go-stats-top,var(--goldy-stats-top,79.3%))!important}'+
'#home-stage #goldy-home-orbit[data-go-en] .go-label{font-size:clamp(9px,2.65cqw,12px);letter-spacing:-.15px}'+
'#home-stage #goldy-home-skills[data-go-en] .go-label{font-size:clamp(9px,2.7cqw,12px)}'+
'#home-stage .go-card:focus-visible,#home-stage .go-arrow:focus-visible{outline:2px solid var(--go-ink);outline-offset:2px}'+
'#home-stage .go-overflow{height:0;pointer-events:none;background:transparent}'+
'@media(prefers-reduced-motion:reduce){#home-stage #home-view .go-card{transition:none}}';
document.head.append(style);
const memory=window.GoldyHomeContext?.app==='memory';const config=memory?window.parent.GoldyMemoryHomeMenu:null;if(memory&&(!config||!Array.isArray(config.rows)||config.rows.length<3))return;
const paths={match:'<rect x="3" y="4" width="7" height="9" rx="2"/><rect x="14" y="11" width="7" height="9" rx="2"/><path d="m11 16 3-3m-1-9 2-2m4 5 3-2"/>',classroom:'<path d="M12 5C8 2 4 3 2 4v15c4-2 7-1 10 1 3-2 6-3 10-1V4c-4-1-7-2-10 1v15"/><path d="m15 8 2-2m1 5 2-2"/>',practice:'<rect x="4" y="4" width="16" height="18" rx="2"/><path d="M9 3h6v4H9zM8 12l2 2 4-4m-6 8h8"/>',listening:'<path d="M3 14v-3a9 9 0 0 1 18 0v3"/><rect x="3" y="12" width="4" height="8" rx="2"/><rect x="17" y="12" width="4" height="8" rx="2"/>',speaking:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8"/>',reading:'<path d="M12 5C8 2 4 3 2 4v15c4-2 7-1 10 1 3-2 6-3 10-1V4c-4-1-7-2-10 1v15"/>',writing:'<path d="m4 16-1 5 5-1L21 7l-4-4zM14 6l4 4M13 21h9"/>',prev:'<path d="m15 5-7 7 7 7"/>',next:'<path d="m9 5 7 7-7 7"/>'};
const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+(config?.icons?.[k]||paths[k]||paths.practice)+'</svg>';
const modes=memory?config.rows:[['match','魔法配对','Magic Match','word-match.html'],['classroom','魔法课堂','Magic Class','sentence-game.html'],['practice','练习','Practice','']];
const skills=memory?[]:[['listening','听力','Listening','listening.html'],['speaking','口语','Speaking','speaking.html'],['reading','阅读','Reading','reading.html'],['writing','写作','Writing','writing.html']];
const orbit=document.createElement('section');orbit.id='goldy-home-orbit';orbit.className='go-menu';orbit.setAttribute('aria-label','学习菜单');
orbit.innerHTML='<svg class="go-arc" viewBox="0 0 320 60" preserveAspectRatio="none" aria-hidden="true"><path d="M4 10 Q 160 105 316 10"/><path class="go-shine" d="M4 10 Q 160 105 316 10"/></svg>';
const lower=document.createElement('section');lower.id='goldy-home-skills';lower.className='go-menu';lower.setAttribute('aria-label','听说读写');
const extra=document.createElement('div');extra.className='go-overflow';extra.setAttribute('aria-hidden','true');world.after(extra);
home.append(orbit,lower);if(memory)lower.style.display='none';else orbit.dataset.englishOrbit='1';
const isEn=()=>{try{return localStorage.getItem(window.GoldyHomeContext?.languageKey||'goldy.english.interface-language')==='en'}catch{return false}};
function practiceHref(){
 let prior={};try{prior=JSON.parse(localStorage.getItem('goldy-last-selection-v1-classroom')||'{}')||{}}catch{}
 const n=Number(prior.level)||Number(window.WMClassGroups?.currentLevel?.())||1,part=Number(prior.nounPart)||0;
 if(n===1002)return 'course-guide.html?level=1002#a1-assessment';
 if(n===6&&part&&window.WMNounCourseNav?.trainingHref)return WMNounCourseNav.trainingHref('assessment',n,part);
 const p=new URLSearchParams({level:String(n)});if(prior.legacyNouns==='1'||(n===6&&!part))p.set('legacyNouns','1');
 return 'sentence-game.html?'+p.toString()+'#a1-assessment';
}
function classroomHref(){try{const p=JSON.parse(localStorage.getItem('goldy-last-selection-v1-classroom')||'{}');if(Number(p?.level)===1002)return 'course-guide.html?level=1002'}catch{}return 'sentence-game.html'}
function href(row){if(memory)return '#';return row[0]==='practice'?practiceHref():row[0]==='classroom'?classroomHref():row[3]}
const selectionKey=memory?'goldy.memory.orbit.selection':'goldy-home-orbit-selection-v1';let index=1;try{const saved=sessionStorage.getItem(selectionKey);const n=modes.findIndex(r=>r[0]===saved);if(n>=0)index=n}catch{}
const arrow=(key,delta)=>{const b=document.createElement('button');b.type='button';b.className='go-arrow';b.dataset.direction=key;b.innerHTML=svg(key);b.onclick=()=>move(delta);return b};
orbit.append(arrow('prev',-1));
const cards=Array.from({length:3},()=>{const a=document.createElement('a');a.className='go-card';orbit.append(a);return a});
orbit.append(arrow('next',1));
const skillCards=skills.map(row=>{const a=document.createElement('a');a.className='go-card';a.href=row[3];lower.append(a);return a});
function setCard(a,row,selected){const label=isEn()?row[2]:row[1];a.innerHTML=svg(row[0])+'<span class="go-label">'+label+'</span>';a.href=href(row);a.dataset.mode=row[0];a.setAttribute('aria-label',label);if(selected)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')}
function render(){const en=isEn();orbit.toggleAttribute('data-go-en',en);lower.toggleAttribute('data-go-en',en);orbit.setAttribute('aria-label',en?(memory?'Memory shortcuts':'Learning shortcuts'):(memory?'记忆快捷功能':'学习菜单'));lower.setAttribute('aria-label',en?'English skills':'听说读写');orbit.querySelector('[data-direction=prev]').setAttribute('aria-label',en?'Previous':'向左滑动');orbit.querySelector('[data-direction=next]').setAttribute('aria-label',en?'Next':'向右滑动');cards.forEach((a,i)=>setCard(a,modes[(index+i-1+modes.length)%modes.length],i===1));skills.forEach((r,i)=>setCard(skillCards[i],r,false))}
function move(delta){index=(index+delta+modes.length)%modes.length;try{sessionStorage.setItem(selectionKey,modes[index][0])}catch{}render()}
let start=null,suppressUntil=0;
orbit.addEventListener('pointerdown',e=>{if(e.button!==0)return;start={x:e.clientX,y:e.clientY,id:e.pointerId};});
orbit.addEventListener('pointerup',e=>{if(!start||e.pointerId!==start.id)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;if(Math.abs(dx)>25&&Math.abs(dx)>Math.abs(dy)){suppressUntil=Date.now()+450;move(dx<0?1:-1)}});
orbit.addEventListener('pointercancel',()=>{start=null});
orbit.addEventListener('pointerleave',()=>{start=null});
orbit.addEventListener('click',e=>{if(Date.now()<suppressUntil){e.preventDefault();e.stopPropagation();return}const a=e.target.closest('.go-card');if(!a)return;const i=cards.indexOf(a);if(i!==1){e.preventDefault();move(i===0?-1:1)}else if(memory){e.preventDefault();config.open(modes[index][0])}else a.href=href(modes[index])},true);
orbit.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}});
let pending=0,tracked=null;const ro=new ResizeObserver(schedule);ro.observe(home);ro.observe(orbit);ro.observe(lower);if(!memory){const tools=home.querySelector('.side-tools'),stat=home.querySelector('.v48-stats');if(tools)ro.observe(tools);if(stat)ro.observe(stat);}
const px=(node,k,v)=>{const value=Math.round(v)+'px';if(node.style.getPropertyValue(k)!==value)node.style.setProperty(k,value)};
function align(){pending=0;if(home.hidden){extra.style.height='0px';return}const img=home.querySelector('#home-companions>.slot-0 img'),hr=home.getBoundingClientRect();if(!hr.height)return;
 let foot=hr.height*.78,center=hr.height*.55;
 if(img&&img.clientHeight&&img.clientWidth){if(img!==tracked){if(tracked)ro.unobserve(tracked);tracked=img;ro.observe(img)}const ip=img.offsetParent,ir=ip?.getBoundingClientRect(),top=(ir?ir.top+ip.clientTop-ip.scrollTop+img.offsetTop:img.getBoundingClientRect().top)-hr.top;const g=window.GoldyCalDress?.geometryFor?.(img.dataset.goldyOutfit);const h=g?.height||1520;const bounds=g?.bounds||[0,28,0,1410];const halo=top+img.clientHeight*bounds[1]/h;foot=top+img.clientHeight*bounds[3]/h;center=halo+(foot-halo)*.57;}
 const orbitTop=Math.max(0,center-orbit.offsetHeight/2),firstTop=Math.max(foot+8,orbitTop+orbit.offsetHeight+12);
 const stat=home.querySelector('.v48-stats'),base=parseFloat(root.style.getPropertyValue('--goldy-stats-top'))||hr.height*.793;
 const statsTop=memory?Math.max(base,firstTop+lower.offsetHeight+9):Math.max(firstTop,foot+8);
 const skillTop=memory?firstTop:statsTop+(stat?.offsetHeight||0)+9;
 px(home,'--go-orbit-top',orbitTop);px(home,'--go-skill-top',skillTop);px(home,'--go-stats-top',statsTop);
 if(!memory&&document.body.dataset.goldyEnglishSurface==='home'){
   const tools=home.querySelector('.side-tools'),parent=tools?.offsetParent;
   if(tools&&parent){const pr=parent.getBoundingClientRect(),height=tools.getBoundingClientRect().height;const top=hr.top+statsTop-5-height-pr.top-parent.clientTop+parent.scrollTop;px(tools,'--goldy-head-tools-top',Math.max(0,top));}
 }
 const end=memory?(stat?statsTop+stat.offsetHeight+12:skillTop+lower.offsetHeight+12):Math.max(statsTop+(stat?.offsetHeight||0),skillTop+lower.offsetHeight)+12;const extend=Math.max(0,Math.ceil(end-hr.height));if(extra.style.height!==extend+'px')extra.style.height=extend+'px';
}
function schedule(){if(!pending)pending=requestAnimationFrame(align)}
new MutationObserver(schedule).observe(home,{attributes:true,attributeFilter:['hidden']});
const companion=home.querySelector('#home-companions');if(companion)new MutationObserver(schedule).observe(companion,{childList:true,subtree:true,attributes:true,attributeFilter:['data-goldy-outfit','data-character']});
new MutationObserver(schedule).observe(root,{attributes:true,attributeFilter:['style']});
for(const e of ['resize','pageshow','load','wm-companions-change'])window.addEventListener(e,schedule);
for(const e of ['goldy:languagechange','storage'])window.addEventListener(e,()=>{render();schedule()});
render();schedule();
})();