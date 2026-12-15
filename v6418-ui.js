
(()=>{'use strict';for(const [rel,size,href] of [['icon','32x32','goldy-icon-f065b48025-32.png'],['apple-touch-icon','180x180','goldy-icon-f065b48025-180.png'],['manifest','','goldy-icons-f065b48025.webmanifest']]){let n=document.querySelector('link[rel="'+rel+'"]');if(!n){n=document.createElement('link');n.rel=rel;document.head.append(n)}n.href=href;if(size)n.sizes=size}let n=document.querySelector('meta[name="apple-mobile-web-app-title"]');if(!n){n=document.createElement('meta');n.name='apple-mobile-web-app-title';document.head.append(n)}n.content='Goldy English';})();
/* V64.18: one navigation and bilingual presentation across game pages. */
(()=>{'use strict';
const paths={home:'<path d="M6 17L20 5l14 12v17H6Z"/><path d="M15 34V23h10v11"/><path d="M20 14c-3-4-8 0-4 4l4 4 4-4c4-4-1-8-4-4Z"/>',growth:'<path d="M20 35V18"/><path d="M20 22C10 22 7 17 8 9c8-1 13 3 12 13Z"/><path d="M20 20c0-9 5-13 13-12 0 8-4 13-13 12Z"/>',class:'<rect x="5" y="6" width="12" height="12" rx="3"/><rect x="23" y="6" width="12" height="12" rx="3"/><rect x="5" y="24" width="12" height="12" rx="3"/><rect x="23" y="24" width="12" height="12" rx="3"/>',me:'<circle cx="20" cy="13" r="7"/><path d="M8 35v-3c0-8 5-13 12-13s12 5 12 13v3"/>'};
const entries=[['home','Home','首页','index.html'],['growth','Match','配对','word-match.html'],['class','Class','课堂','sentence-game.html'],['me','Me','我的','legacy-home.html']];
const file=location.pathname.split('/').pop()||'index.html';
const active=file==='index.html'?'home':file==='word-match.html'?'growth':['sentence-game.html','magic-classroom.html','level-road.html','level-activities.html','growth-road.html','assessment.html'].includes(file)?'class':'me';
let nav;
function theme(){let scene='forest-stairs';try{scene=JSON.parse(localStorage.getItem('wm-companions-v39')||'{}').scene||scene}catch{}
 const family=scene.startsWith('coast')?'coast':scene.startsWith('city')?'blossom':'forest';
 const colors={coast:['#8bd8e7','#427ca4','#f1fbff'],blossom:['#eda6ce','#9a609f','#fff3f7'],forest:['#d9a7e9','#8a61ac','#fff5fb']}[family];
 ['edge','deep','light'].forEach((k,i)=>document.documentElement.style.setProperty('--goldy-'+k,colors[i]));
}
function levelWording(text){return text.replace(/关卡/g,'等级').replace(/第\s*(\d+(?:\s*[—–-]\s*\d+)?)\s*关/g,'第$1级').replace(/(\d+)关/g,'$1级').replace(/下一关/g,'下一等级').replace(/上一关/g,'上一等级').replace(/本关/g,'本级').replace(/通关之路/g,'等级之路').replace(/闯关/g,'等级挑战');}
function levelLabels(){
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let text;
 while((text=walker.nextNode())){if(text.parentElement?.closest('script,style,textarea,[contenteditable]'))continue;const next=levelWording(text.nodeValue||'');if(next!==text.nodeValue)text.nodeValue=next;}
 for(const n of document.querySelectorAll('[aria-label],[title],[placeholder]'))for(const key of ['aria-label','title','placeholder']){const value=n.getAttribute(key);if(value){const next=levelWording(value);if(next!==value)n.setAttribute(key,next)}}
}
function labels(){
 levelLabels();
 // Reorder interface labels only; leave lesson sentences, answer choices and fields intact.
 const known=[['成长之路','Our Growth Journey'],['当前阶段','Current Stage'],['我的PTE成绩与目标','My PTE Scores and Goals'],['我的英语等级与能力','My English Level & Ability'],['听力','Listening'],['口语','Speaking'],['阅读','Reading'],['写作','Writing'],['设置','Settings'],['账户','Account'],['返回','Back'],['收听','Listen'],['播放','Play'],['上一条','Previous'],['下一条','Next'],['重新拼写','Try again'],['主课主题','Course theme']];
 const scope='h1,h2,h3,button,a,label,.bilingual-head,.metric-heading,.metric-caption,.pte-heading,.stage-card .stack,.item-name';
 for(const n of document.querySelectorAll(scope)){
  if(n.closest('#goldy-nav,.assessment-options,#exam-options,#answer-area,#pieces,#built,.wm-options,.match-board,.match-targets,.wm-sentence,.wm-words,.wm-story,textarea,input,select'))continue;
  if(n.dataset.goldyLabel==='1')continue;
  // Existing strong/small or title/subtitle pairs retain all data and event handlers.
  const main=n.querySelector(':scope > strong,:scope > h2,:scope > h3,:scope > span'),sub=n.querySelector(':scope > small,:scope > p');
  if(main&&sub&&/[\u3400-\u9fff]/.test(main.textContent)&&/[A-Za-z]/.test(sub.textContent)&&!/[\u3400-\u9fff]/.test(sub.textContent)){
   const t=main.textContent;main.textContent=sub.textContent;sub.textContent=t;n.dataset.goldyLabel='1';continue;
  }
  const direct=[...n.childNodes].find(x=>x.nodeType===3&&x.textContent.trim());
  if(sub&&direct&&/[\u3400-\u9fff]/.test(direct.textContent)&&/^[A-Za-z0-9 ·&—–-]+$/.test(sub.textContent.trim())){
   const cn=direct.textContent.trim();direct.textContent=sub.textContent.trim();sub.textContent=cn;n.dataset.goldyLabel='1';continue;
  }
  if(n.children.length)continue;
  const t=n.textContent.trim();if(t.length>90||!/[\u3400-\u9fff]/.test(t)||!/[A-Za-z]/.test(t))continue;
  const pair=known.find(([cn,en])=>{const clean=t.replace(/[‹←▶🎤·/]/gu,' ').replace(/\s+/g,' ').trim();return clean===cn+' '+en||clean===en+' '+cn;});
  if(!pair)continue;
  const en=document.createElement('span'),zh=document.createElement('small');en.textContent=pair[1];zh.textContent=pair[0];en.className='goldy-en';zh.className='goldy-zh';n.replaceChildren(en,zh);n.classList.add('goldy-bilingual');n.dataset.goldyLabel='1';
 }
}
function boot(){
 if(window.top!==window.self)return;
 document.body.classList.add('goldy-unified');theme();
 nav=document.createElement('nav');nav.id='goldy-nav';nav.setAttribute('data-goldy-main-nav','');nav.setAttribute('aria-label','Main navigation 主导航');
 for(const [key,en,zh,url] of entries){const a=document.createElement('a');a.href=url;a.dataset.page=key;a.setAttribute('aria-label',en+' '+zh);if(key===active)a.setAttribute('aria-current','page');a.innerHTML='<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[key]+'</svg><span>'+en+'</span>';nav.append(a)}document.body.append(nav);
 const spacer=document.createElement('div');spacer.className='goldy-nav-space';spacer.setAttribute('aria-hidden','true');document.body.append(spacer);
 const syncNavSpace=()=>{if(!nav.hidden&&nav.offsetHeight)document.documentElement.style.setProperty('--goldy-nav-space',nav.offsetHeight+'px')};new ResizeObserver(syncNavSpace).observe(nav);syncNavSpace();
 function navLanguage(){let v;try{v=localStorage.getItem('goldy.english.interface-language')}catch{}if(!['zh','en'].includes(v))return;for(const [key,en,zh] of entries){const a=nav.querySelector('[data-page="'+key+'"] span');if(a){const next=v==='zh'?zh:en;if(a.textContent!==next)a.textContent=next;}}}navLanguage();window.addEventListener('goldy:languagechange',navLanguage);window.addEventListener('storage',navLanguage);
 function introState(){nav.hidden=!!document.querySelector('#intro:not([hidden])');}
 introState();const intro=document.getElementById('intro');if(intro)new MutationObserver(introState).observe(intro,{attributes:true,attributeFilter:['hidden']});
 labels();let queued=false;
 const obs=new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;labels()})});obs.observe(document.body,{childList:true,subtree:true,characterData:true});
 for(const event of ['storage','pageshow','wm-companions-change'])window.addEventListener(event,theme);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();



/* 20261215-1531 — canonical user-selected palette across English routes, not scene-derived. */
(()=>{'use strict';
if(!/^\/english(?:\/|$)/.test(location.pathname))return;
const key='goldy.english.theme',palettes=[["classic","经典","Classic","#FFFFFF","#333333","#BDBDBD","#F5F6F7","#E5E7EB"],["gold","香槟流金","Champagne Gold","#D9B36A","#79521E","#D8C08A","#FFF7DF","#ECD29A"],["pink","流金珠光粉","Pearl Pink","#E8A4C0","#934C6C","#E6B8CD","#FFF4F6","#F3CBDC"],["green","流金翡翠绿","Emerald Green","#85BF9B","#286745","#9CC8A5","#F3FFF2","#C5E5C5"],["blue","冰蓝琉璃","Crystal Blue","#9DBCE5","#33568D","#B0C8E3","#F2F7FF","#C6DDF5"],["purple","紫晶流光","Amethyst","#B79AD9","#654280","#CBB1E2","#FAF4FF","#DCC5EF"],["sapphire","深蓝星光","Sapphire Blue","#7298CD","#264D89","#8DAED9","#EDF6FF","#A8BDE8"]],pages={classic:'#FFFFFF',gold:'#FFFDF8',pink:'#FFFBFD',green:'#FDFFFD',blue:'#FAFCFF',purple:'#FDFBFF',sapphire:'#FAFCFF'};
const root=document.documentElement,read=()=>{try{return localStorage.getItem(key)||'purple'}catch{return 'purple'}};
const get=id=>palettes.find(p=>p[0]===id)||palettes.find(p=>p[0]==='purple');
const style=document.createElement('style');style.id='goldy-english-theme-runtime';style.textContent="\n/* One user-selected English palette. Scene artwork remains independent. */\nhtml[data-goldy-english-palette],html[data-goldy-english-palette] body,\nhtml[data-goldy-english-palette] :is(#home-stage,#match-game,#match-game .match-stage,#root,.l6-shell,.l6-overview,.wm-study-page,.wm-game,.wm-screen,#app,#goldy-nav,#goldy-english-nav,#v62-game-nav){\n --goldy-edge:var(--ge-edge)!important;--goldy-deep:var(--ge-ink)!important;--goldy-light:var(--ge-light)!important;\n --goldy-shell-theme-light:var(--ge-light)!important;--goldy-page-bg:var(--ge-page)!important;--goldy-theme-color:var(--ge-ink)!important;\n --gh-ink:var(--ge-ink)!important;--gh-border:var(--ge-edge)!important;--gh-soft:var(--ge-light)!important;--gh-selected:var(--ge-selected)!important;\n --ga-ink:var(--ge-ink)!important;--ga-edge:var(--ge-edge)!important;--ga-soft:var(--ge-light)!important;--ga-light:var(--ge-light)!important;--ga-mid:var(--ge-selected)!important;--ga-deep:var(--ge-base)!important;\n --training-edge:var(--ge-edge)!important;--training-deep:var(--ge-ink)!important;--training-light:var(--ge-light)!important;\n --me-edge:var(--ge-edge)!important;--me-deep:var(--ge-ink)!important;--me-light:var(--ge-light)!important;\n --v62-edge:var(--ge-edge)!important;--v62-deep:var(--ge-ink)!important;--v62-light:var(--ge-light)!important;\n --v41-edge:var(--ge-edge)!important;--v41-core:var(--ge-ink)!important;--v41-panel:var(--ge-light)!important;\n --v50-edge:var(--ge-edge)!important;--v50-core:var(--ge-ink)!important;--v50-paper:var(--ge-light)!important;\n --v6412-edge:var(--ge-edge)!important;--v6412-deep:var(--ge-ink)!important;--v6412-light:var(--ge-light)!important;\n --l6-purple:var(--ge-ink)!important;--l6-line:var(--ge-edge)!important;--l6-bg:var(--ge-light)!important;\n --study-panel:var(--ge-light)!important;--study-text:var(--ge-ink)!important;--accent:var(--ge-ink)!important;\n}\nhtml[data-goldy-english-palette] body #match-game .match-stage{\n --top-light:var(--ge-light)!important;--top-wood:var(--ge-selected)!important;--top-mid:var(--ge-edge)!important;\n --top-rim-light:#fff8df!important;--top-rim:var(--ge-edge)!important;--top-branch:var(--ge-ink)!important;--top-badge-light:var(--ge-base)!important;--top-badge:var(--ge-ink)!important;--top-grain:var(--ge-edge)!important;--top-ink:var(--ge-ink)!important;--top-shadow:var(--ge-ink)!important;--top-petal:var(--ge-light)!important;\n}\nhtml[data-goldy-english-palette]:not([data-goldy-safari-chrome]){background-color:var(--ge-page)!important}\nhtml[data-goldy-english-palette] body.a1-classroom,html[data-goldy-english-palette] body:has(#match-game){background-color:var(--ge-page)!important}\nhtml[data-goldy-english-palette] body[data-goldy-common-shell][data-goldy-header-app=\"english\"] #goldy-onboarding.goldy-header-controls{\n background:color-mix(in srgb,var(--ge-light) 70%,transparent 30%)!important;\n background-image:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;box-shadow:none!important;\n --gh-ink:var(--ge-ink)!important;--gh-border:var(--ge-edge)!important;--gh-soft:var(--ge-light)!important;--gh-selected:var(--ge-selected)!important;\n}\nhtml[data-goldy-english-palette] body[data-goldy-common-shell] [data-goldy-header-anchor]{background:transparent!important;background-image:none!important;box-shadow:none!important;backdrop-filter:none!important}\nhtml[data-goldy-english-palette] body[data-goldy-common-shell] #goldy-onboarding.goldy-header-controls::before,\nhtml[data-goldy-english-palette] body[data-goldy-common-shell] #goldy-onboarding.goldy-header-controls::after{display:none!important;content:none!important}\nhtml[data-goldy-english-palette] body :is(#goldy-nav,#goldy-english-nav){background:color-mix(in srgb,var(--ge-light) 70%,transparent 30%)!important;backdrop-filter:none!important;box-shadow:none!important;border-color:var(--ge-edge)!important}\nhtml[data-goldy-english-palette] body :is(#goldy-nav,#goldy-english-nav) :is(a,button)[aria-current]{color:var(--ge-ink)!important}\nhtml[data-goldy-english-palette] body.a1-classroom #root :is(.a1-block,.l6-overview,.guide-shell,.guide-section){border-color:var(--ge-edge)!important}\nhtml[data-goldy-english-palette] body.a1-classroom #root :is(.intro-brand,.l6-hero,.l6-example,.guide-example,.guide-skill-example){background:linear-gradient(145deg,var(--ge-light),color-mix(in srgb,var(--ge-selected) 35%,white),#fffdfb)!important;border-color:var(--ge-edge)!important}\nhtml[data-goldy-english-palette] body.a1-classroom #root :is(.a1-kicker,.goldy-course-code,.a1-speaker,.a1-listen,.goldy-classroom-filter button,.intro-brand h2,.intro-brand h3,.intro-brand .l6-mainword,.l6-shell .l6-word,.l6-shell .l6-mainword .l6-en,.l6-overview .l6-word .l6-en){color:var(--ge-ink)!important}\nhtml[data-goldy-english-palette] body.a1-classroom #root .goldy-classroom-filter button{border-color:var(--ge-edge)!important;background:var(--ge-light)!important;white-space:nowrap}\nhtml[data-goldy-english-palette] body.a1-classroom #root .goldy-classroom-filter button[aria-pressed=\"true\"]{background:var(--ge-selected)!important}\nhtml[data-goldy-english-palette] body.a1-classroom #root :is(.a1-tile,.a1-ipa-touch,.a1-compare-word,.a1-context):not([data-correct]):not(.correct):not(.wrong){border-color:var(--ge-edge);color:var(--ge-ink);background:var(--ge-light)}\nhtml[data-goldy-english-palette] body.a1-classroom #root :is(.a1-tile,.a1-context)[aria-pressed=\"true\"]{background:var(--ge-selected);color:var(--ge-ink)}\nhtml[data-goldy-english-palette] body.a1-classroom #root :is(.a1-button,.a1-quiz-nav .a1-button){border-color:var(--ge-edge);background:var(--ge-ink);color:white}\nhtml[data-goldy-english-palette] body[data-goldy-english-me] #app :is(.metric-card,.pte-card,.metric-value,.stage-card,.journey){border-color:var(--ge-edge);background:linear-gradient(145deg,#fff,var(--ge-light));color:var(--ge-ink)}\nhtml[data-goldy-english-palette] body.wm-study-page :is(.wm-study-list,.study-category-row select,.wm-step-select){border-color:var(--ge-edge)!important;color:var(--ge-ink)!important;background:var(--ge-light)}\nhtml[data-goldy-english-palette] #goldy-global-settings{--gws-purple:var(--ge-ink);--gws-ink:var(--ge-ink);--gws-line:var(--ge-edge);--gws-light:var(--ge-light)}\n.goldy-global-theme-picker{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 14px;color:var(--ge-ink);font-size:14px;white-space:nowrap}\n.goldy-global-theme-picker select{min-width:0;max-width:70%;font:inherit;color:var(--ge-ink);border:1px solid var(--ge-edge);border-radius:9px;padding:8px;background:var(--ge-light)}\n"+"\nhtml[data-goldy-english-palette],html[data-goldy-english-palette] body,html[data-goldy-english-palette] #app{\n --goldy-theme-base:var(--ge-base)!important;--ga-white:#fff!important;\n --ga-gradient:linear-gradient(125deg,var(--ge-base),#fff 40%,var(--ge-light) 72%,var(--ge-base))!important;\n --ga-selected:linear-gradient(135deg,var(--ge-light),var(--ge-selected),var(--ge-light))!important;--ga-action:var(--ga-selected)!important;\n --deep:var(--ge-ink)!important;--purple:var(--ge-ink)!important;--sub:color-mix(in srgb,var(--ge-ink) 72%,white)!important;--panel:var(--ge-light)!important;--line:var(--ge-edge)!important;\n}\nhtml[data-goldy-english-palette] body.a1-classroom #root :is(.intro-brand-title .l6-heading,.intro-brand-kicker,.intro-brand-story-head .l6-en){color:var(--ge-ink)!important}\nhtml[data-goldy-english-palette] body.a1-classroom #root :is(.intro-brand-term,.intro-brand-row:last-child,.intro-brand-story){border-color:var(--ge-edge)!important}\nhtml[data-goldy-english-palette] body.a1-classroom #root .intro-brand-term:nth-child(-n+2){border-left-color:#c9a557!important}\nhtml[data-goldy-english-palette] .wm-study-page :is(.wm-study-list,.study-category-row select,.wm-step-select){border-color:var(--ge-edge)!important;color:var(--ge-ink)!important;background:var(--ge-light)}\n";document.head.append(style);
function sync(){const p=get(read()),id=p[0],values={'--ge-base':p[3],'--ge-ink':p[4],'--ge-edge':p[5],'--ge-light':p[6],'--ge-selected':p[7],'--ge-page':pages[id]};
 for(const [k,v] of Object.entries(values))if(root.style.getPropertyValue(k)!==v)root.style.setProperty(k,v);
 if(root.dataset.goldyEnglishPalette!==id)root.dataset.goldyEnglishPalette=id;
 for(const select of document.querySelectorAll('[data-goldy-theme-picker]'))if(select.value!==id)select.value=id;
 return id;
}
function select(id){const p=get(id);try{localStorage.setItem(key,p[0])}catch{}window.GoldyOnboarding?.setTheme?.(p[0]);sync();window.dispatchEvent(new CustomEvent('goldy:themechange',{detail:{theme:p[0]}}))}
function mountPicker(dialog){if(dialog.querySelector('[data-goldy-theme-picker]')){sync();return}
 const label=document.createElement('label');label.className='goldy-global-theme-picker';
 let en=false;try{en=localStorage.getItem('goldy.english.interface-language')==='en'}catch{}
 const caption=document.createElement('span');caption.textContent=en?'Theme':'主题色';
 const picker=document.createElement('select');picker.dataset.goldyThemePicker='1';picker.setAttribute('aria-label',caption.textContent);
 for(const p of palettes)picker.append(new Option(en?p[2]:p[1],p[0]));
 picker.onchange=()=>select(picker.value);label.append(caption,picker);const speed=dialog.querySelector('.gws-speed');if(speed)speed.before(label);else dialog.append(label);sync();
}

function fitCourseNav(){
 const nav=document.querySelector('body[data-goldy-english-study="classroom"] .a1-nav');if(!nav)return;
 const ctx=document.createElement('canvas').getContext('2d');if(!ctx)return;
 const fit=()=>{for(const el of nav.querySelectorAll(':scope > a,:scope > select')){
   const text=el.tagName==='SELECT'?(el.selectedOptions[0]?.textContent||''):el.textContent.trim();
   const s=getComputedStyle(el),available=el.clientWidth-(parseFloat(s.paddingLeft)||0)-(parseFloat(s.paddingRight)||0)-(el.tagName==='SELECT'?12:0);
   if(available<=0||!text)continue;
   const base=Math.min(14,Math.max(10,innerWidth*.0315));ctx.font=s.fontWeight+' '+base+'px '+s.fontFamily;
   const measured=ctx.measureText(text).width;const size=Math.floor(Math.min(base,base*available/Math.max(1,measured))*10)/10;
   const value=Math.max(8,size)+'px';if(el.style.fontSize!==value)el.style.fontSize=value;
 }};
 const ro=new ResizeObserver(fit);ro.observe(nav);
 nav.addEventListener('change',fit);new MutationObserver(fit).observe(nav,{subtree:true,childList:true,characterData:true});
 for(const e of ['resize','pageshow','goldy:languagechange'])window.addEventListener(e,fit);
 fit();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fitCourseNav,{once:true});else fitCourseNav();

window.GoldyEnglishTheme={read:()=>get(read())[0],sync,select,mountPicker};
sync();function boot(){sync();new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['data-goldy-active-theme','data-marketing-palette']});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
for(const e of ['goldy:themechange','wm-companions-change','load'])window.addEventListener(e,sync);
window.addEventListener('pageshow',()=>{const id=sync();window.GoldyOnboarding?.setTheme?.(id);});
window.addEventListener('storage',e=>{if(!e.key||e.key===key){const id=sync();window.GoldyOnboarding?.setTheme?.(id);}});
})();