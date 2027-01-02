/* Read the verified account and original course definitions; the map never writes learning records. */
(()=>{'use strict';
const sheet=document.getElementById('training-view'),track=document.getElementById('journey'),status=document.getElementById('classroom-road-status'),dialog=document.getElementById('classroom-road-dialog'),nav=WMNounCourseNav,entries=nav.entries(WMClassroomCatalog.lessons);
const ready=()=>window.GoldyLearningSync?.identityReady?.()===true,read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}},key=e=>nav.key(e.number,e.part);
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
function position(){const p=read('goldy-last-selection-v1-classroom');if(p?.level){const n=Number(p.level),k=nav.key(n,n===6?Number(p.nounPart)||6:0);if(entries.some(e=>key(e)===k))return k}const n=Number(read(window.WMJourneySelectionKey));return entries.some(e=>e.number===n)?nav.key(n,n===6?6:0):key(entries[0])}
function firstFormal(){const lesson=window.WMA1Lesson,s=read(lesson.id+':classification');if(!s)return false;if(!s.verifiedQuestions)return ['letters','sounds','words'].some(k=>s[k]?.length)?null:false;
const qs=[['letters','请选择元音字母'],['sounds','请选择元音音素'],['words','请选择以元音音素开头的单词']];return qs.every(([id,title])=>lesson[id].every(item=>s[id]?.includes(item.id)&&s.verifiedQuestions[id]?.[item.id]===JSON.stringify([title,item.kind,item.en,item.ipa,item.group])))&&(!!s.__goldyReplay||!WMQuizReview.outstanding('1'))}
function complete(e){if(!ready()||!window.WMQuizReview?.inspect)return null;try{return WMQuizReview.inspect(()=>{const n=e.number;if(n===1001)return window.WMGettingStarted?.complete?.()??null;if(n===1002)return window.WMCourseGuideData?.complete?.()??null;if(n===1)return firstFormal();if(n===2)return window.WMA1Lesson2Quiz?.complete?.()??null;if(n===201)return window.WMA1PhonicsClassroom?.complete?.()??null;if(n===6&&e.part)return window.WMNounSplitPractice?.complete?.(e.part)??null;return window.WMVocabularyClassrooms?.[n]?.complete?.()??null})}catch{return null}}
function state(done){return done===true?'✓ 课后练习已完成':done===false?'课后练习待完成':'练习进度待核对'}
function choose(e){if(!ready()||!access().allowed.has(key(e)))return;const n=e.number,p=e.part||0;const from=link=>{const u=new URL(link,location.href);u.searchParams.set('from','classroom-map');return u.pathname.split('/').pop()+u.search+u.hash};dialog.querySelector('h2').textContent=nav.title(e);dialog.querySelector('p').textContent=state(complete(e));dialog.querySelector('[data-classroom-study]').href=from(n===1002?'course-guide.html?level=1002':nav.path('sentence-game.html',n,p));dialog.querySelector('[data-classroom-practice]').href=from(nav.trainingHref('assessment',n,p));dialog.show()}
const lockSVG='<svg class="training-stage-lock" viewBox="0 0 48 52" aria-hidden="true"><path d="M12 23V16a12 12 0 0 1 24 0v7" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><rect x="3" y="18" width="42" height="31" rx="6" fill="currentColor"/></svg>';

let mapObserver=null,initial=true;
// Preserve previously reached courses and verified completion; never fabricate a pass.
// The two introductory guides do not gate entry to the first formal course.
function access(){
 const done=new Map(entries.map(e=>[key(e),complete(e)]));
 const last=entries.findIndex(e=>key(e)===position());
 const formal=entries.findIndex(e=>e.number===1);
 let frontier=Math.max(formal,last);
 entries.forEach((e,i)=>{if(done.get(key(e))===true)frontier=Math.max(frontier,Math.min(i+1,entries.length-1))});
 while(frontier<entries.length-1&&done.get(key(entries[frontier]))===true)frontier++;
 const allowed=new Set(entries.slice(0,frontier+1).map(key));
 const current=last>=0&&last<=frontier&&done.get(key(entries[last]))!==true?key(entries[last]):key(entries.find((e,i)=>i<=frontier&&i>=formal&&done.get(key(e))!==true)||entries[frontier]);
 return {done,allowed,current};
}
function trainingVine(journey){
 const NS='http://www.w3.org/2000/svg',root=document.createElementNS(NS,'svg');
 root.classList.add('training-vine');root.setAttribute('aria-hidden','true');
 root.setAttribute('preserveAspectRatio','none');journey.prepend(root);
 function svg(tag,attrs){const node=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,String(v));return node}
 function draw(){
  if(!sheetOpen()||!journey.isConnected||!journey.clientWidth)return;
  const scale=600/journey.clientWidth,rect=journey.getBoundingClientRect(),rows=[...journey.querySelectorAll('details>summary')].map((s,i)=>({top:(s.getBoundingClientRect().top-rect.top)*scale,height:s.offsetHeight*scale,side:i%2? -1:1}));
  if(!rows.length)return;
  const bottom=rows.at(-1).top+rows.at(-1).height;
  root.setAttribute('viewBox','0 0 600 '+journey.clientHeight*scale);root.replaceChildren();
  const defs=svg('defs',{}),gradient=svg('linearGradient',{id:'training-vine-green',x1:0,y1:0,x2:1,y2:0});
  for(const [offset,color] of [['0%','#416c53'],['35%','#7cae75'],['65%','#c4df9a'],['100%','#527d5a']])gradient.append(svg('stop',{offset,'stop-color':color}));defs.append(gradient);root.append(defs);
  let stem='M 300 '+Math.max(0,rows[0].top-12);
  rows.forEach(({top,height,side},i)=>{
   const end=i<rows.length-1?rows[i+1].top:bottom-4;
   stem+=' C '+(300-side*100)+' '+(top+height*.28)+' '+(300-side*100)+' '+(top+height*.73)+' 300 '+(top+height);
   if(end>top+height+1)stem+=' L 300 '+end;
  });
  root.append(svg('path',{d:stem,fill:'none',stroke:'#e9f8d366','stroke-width':29,'stroke-linecap':'round'}),svg('path',{d:stem,fill:'none',stroke:'url(#training-vine-green)','stroke-width':16,'stroke-linecap':'round'}),svg('path',{d:stem,fill:'none',stroke:'#e0efbd9c','stroke-width':2.4,'stroke-linecap':'round'}));
  function leaf(x,y,angle,size=1){const g=svg('g',{transform:`translate(${x} ${y}) rotate(${angle}) scale(${size})`});g.append(svg('path',{d:'M 0 0 C -14 -42 -55 -54 -78 -39 C -69 -8 -28 12 0 0 Z',fill:'#76a580',stroke:'#ebf8d9','stroke-width':1.5}),svg('path',{d:'M -2 -1 Q -37 -27 -70 -36',fill:'none',stroke:'#e4efbe','stroke-width':1.4}),svg('path',{d:'M -25 -14 l -1 -14 M -39 -23 l -15 4',fill:'none',stroke:'#c7dfad','stroke-width':1}));root.append(g)}
  rows.forEach(({top,height,side})=>{
   const cy=top+height*.57;
   root.append(svg('path',{d:`M 300 ${cy+42} Q ${300+side*65} ${cy+5} ${300+side*125} ${cy+27}`,fill:'none',stroke:'#71996c','stroke-width':6,'stroke-linecap':'round'}),svg('path',{d:`M 300 ${cy+18} Q ${300-side*85} ${cy+44} ${300-side*133} ${cy+66}`,fill:'none',stroke:'#8eb47a','stroke-width':5,'stroke-linecap':'round'}));
   leaf(300+side*72,cy+22,side>0?155:-12,.72);leaf(300-side*64,cy+53,side>0?5:170,.88);leaf(296,cy-55,side>0?145:20,.58);
   const flower=svg('g',{transform:`translate(${300+side*83} ${cy-5})`});
   for(let k=0;k<5;k++)flower.append(svg('ellipse',{cx:0,cy:-8,rx:4.5,ry:9,fill:k%2?'#f7f0ff':'#fffdf4',stroke:'#e5cfed','stroke-width':.6,transform:`rotate(${k*72})`}));flower.append(svg('circle',{cx:0,cy:0,r:4,fill:'#ebd5a1'}));root.append(flower);
  });
 }
 draw();requestAnimationFrame(draw);mapObserver=new ResizeObserver(draw);mapObserver.observe(journey);return draw;
}
function trainingActor(summary,n){
 const C=window.WMCompanions;if(!ready()||!C?.read||!C?.setImage)return;
 const id=C.read().slots[0];if(!id)return;
 const host=document.createElement('div');host.className='training-current-angel';host.setAttribute('aria-label','Level 1 · Current learning stage');
 const img=document.createElement('img');img.className='training-angel-image';img.alt=C.catalog.find(c=>c.id===id)?.name||'Current angel';C.setImage(img,id);
 const caption=document.createElement('div');caption.className='training-current-label';caption.textContent='Learning Here';
 const sub=document.createElement('small');sub.textContent='正在这里学习';caption.append(sub);host.append(img,caption);summary.append(host);
}

const sheetOpen=()=>sheet.hasAttribute('open');
document.documentElement.toggleAttribute('data-goldy-map-standalone',navigator.standalone===true||matchMedia('(display-mode: standalone)').matches);
function render(){
 if(dialog.open)dialog.close();
 const keepScroll=sheet.scrollTop;
 if(!sheetOpen())sheet.setAttribute('open','');
 mapObserver?.disconnect();
 for(const img of track.querySelectorAll('.training-angel-image'))window.GoldyCalDress?.clear?.(img);
 track.replaceChildren();
 if(!ready()){status.hidden=false;status.textContent=['error','offline','config-error','local-error'].includes(window.GoldyLearningSync?.state?.())?'账户恢复暂不可用，原记录保留，请刷新重试。 · Account restoration unavailable; local data retained. Refresh to retry.':'正在恢复账户… · Restoring account…';return}
 status.hidden=true;
 const {done,allowed,current}=access();
 for(let l=4;l>=1;l--){
  const d=document.createElement('details'),locked=l!==1;d.dataset.classroomGroup=String(l);
  d.innerHTML='<summary><span>Level '+l+(locked?'<i class="training-group-lock">'+lockSVG+'</i>':'')+'<small>'+(locked?'尚未开放':'21课 · 拼读附课')+'</small></span></summary><div class="pearls"></div>';
  if(locked){d.dataset.locked='true';d.firstChild.setAttribute('aria-disabled','true');d.firstChild.setAttribute('aria-label','Level '+l+' 未解锁');d.firstChild.onclick=e=>e.preventDefault()}
  track.append(d);
  if(l===1){
   d.firstChild.setAttribute('aria-current','step');trainingActor(d.firstChild,1);
   for(const e of entries){
    const k=key(e),number=e.number===201?'拼读':String(e.displayNumber||nav.displayed(e.number,e.part)),btn=el('button','classroom-road-node',number);
    btn.type='button';btn.dataset.courseKey=k;btn.title=nav.title(e);
    if(k===current){btn.classList.add('current');btn.setAttribute('aria-current','step')}
    if(done.get(k)===true){btn.classList.add('done');btn.dataset.complete='true';const check=el('i','training-stage-check','✓');check.setAttribute('aria-hidden','true');btn.append(check);btn.setAttribute('aria-label',nav.title(e)+' 已完成')}
    if(!allowed.has(k)){btn.classList.add('training-locked');btn.innerHTML='<span>'+number+'</span>'+lockSVG;btn.setAttribute('aria-disabled','true');btn.setAttribute('aria-label',nav.title(e)+' 未解锁');btn.onclick=()=>{btn.classList.remove('training-lock-shake');void btn.offsetWidth;btn.classList.add('training-lock-shake')}}
    else btn.onclick=()=>choose(e);
    d.lastChild.append(btn);
   }
  }
  d.ontoggle=()=>{if(locked&&d.open){d.open=false;return}if(d.open){for(const other of track.querySelectorAll('details'))if(other!==d)other.open=false;}};
  d.open=l===1;
 }
 const draw=trainingVine(track);
 for(const detail of track.querySelectorAll('details'))detail.addEventListener('toggle',()=>requestAnimationFrame(draw));
 if(initial){initial=false;requestAnimationFrame(()=>{sheet.scrollTop=sheet.scrollHeight})}
 else sheet.scrollTop=keepScroll;
}
function back(){try{const r=new URL(document.referrer);if(r.origin===location.origin&&r.href!==location.href&&r.searchParams.get('from')!=='classroom-map'&&history.length>1){history.back();return}}catch{}location.href='english-gem.html'}
const scrim=document.createElement('div');scrim.id='classroom-road-scrim';scrim.setAttribute('aria-hidden','true');document.body.append(scrim);scrim.onclick=()=>dialog.close();document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dialog.open){e.preventDefault();dialog.close()}else if(e.key==='Escape'&&sheetOpen()&&!document.querySelector('dialog:modal')){e.preventDefault();back()}});dialog.querySelector('button').onclick=()=>dialog.close();dialog.onclick=e=>{if(e.target===dialog)dialog.close()};document.querySelector('#tv-back').onclick=back;sheet.addEventListener('cancel',e=>{e.preventDefault();back()});for(const name of ['goldy-learning-identity-ready','goldy-learning-sync-status','goldy:account-state','pageshow','storage','wm-assessment-updated'])window.addEventListener(name,render);render();
})();
