(()=>{
if(!new URLSearchParams(location.search).has('training'))return;
document.documentElement.dataset.goldyTrainingCopies='1';
const rows=window.GoldyLexicon,levels=[],words={},ranges=[0,8,28,58,92,125,153,173,200];
for(let n=1;n<=200;n++){
 const sourceWordIds=[],meanings={};
 for(const r of rows.slice((n-1)*50,n*50)){
 const id='voc:'+r.en;
 sourceWordIds.push(id);meanings[id]=r.short;
 words[id]={id,en:r.en,zh:r.short,kind:'word',pairType:'meaning',matchKey:r.short};
 }
 levels.push({level:n,sourceWordIds,meanings,lessons:[],group:n,stage:'words'});
}
const data={words,levels,courseId:'goldy-10k-v1',version:6427,fillerIds:[]};
const flow={formal:levels.map(l=>l.level),next:n=>n+1,previous:n=>n-1};
// New training record goes through the same verified GoldyLearningSync proxy as
// the existing match/learning saves. Do not claim or merge 2035's old raw buckets.
const key='wm-training-progress-v1::goldy-10k-v1';
const empty=()=>({stars:{},first:{},positions:{}});
let owner=null,progress=null,revoked=false;
function currentOwner(){
 try{const sync=window.GoldyLearningSync;
 if(sync?.identityReady?.()!==true)return null;
 const uid=localStorage.getItem('goldy-cloud-v2:active')||'';
 return uid?(sync.isCurrentAccount?.(uid)===true?'uid:'+encodeURIComponent(uid):null):'guest';}catch{return null}
}
function valid(){return !!progress&&!revoked&&owner!==null&&currentOwner()===owner}
function activate(){
 if(owner!==null)return valid();
 const verified=currentOwner();if(!verified||window.GoldyLearningMerge?.isKey?.(key)!==true)return false;
 try{
  const raw=localStorage.getItem(key),data=raw===null?empty():JSON.parse(raw);
  if(!data||typeof data!=='object'||Array.isArray(data)||!['stars','first','positions'].every(k=>data[k]&&typeof data[k]==='object'&&!Array.isArray(data[k])))throw Error('invalid training record');
  if(currentOwner()!==verified)return false;
  owner=verified;progress=data;return true;
 }catch{return false}
}
function save(){if(!valid())return false;try{localStorage.setItem(key,JSON.stringify(progress));return true}catch{if(valid())alert('本机未能保存学习进度，请检查存储空间。');return false}}
function count(n){return valid()?(levels[n-1]?.sourceWordIds||[]).filter(id=>Number.isFinite(progress.first[id])&&progress.first[id]>0).length:0}
function maxUnlocked(){if(!valid())return 0;let n=1;while(n<200&&count(n)===50)n++;return n}
function unlocked(n){return valid()&&Number.isInteger(n)&&n>=1&&n<=maxUnlocked()}
const lockSVG='<svg class="training-stage-lock" viewBox="0 0 48 52" aria-hidden="true"><path d="M12 23V16a12 12 0 0 1 24 0v7" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><rect x="3" y="18" width="42" height="31" rx="6" fill="currentColor"/></svg>';
function mark(id){if(!valid()||!Object.hasOwn(words,id)||progress.first[id])return false;progress.first[id]=Date.now();if(!save()){if(progress)delete progress.first[id];return false}return true}
function star(id){if(!valid()||!Object.hasOwn(words,id))return false;const prior=progress.stars[id];progress.stars[id]=true;if(!save()){if(progress){if(prior===undefined)delete progress.stars[id];else progress.stars[id]=prior}return false}return true}
const sheet=document.createElement('dialog');sheet.id='training-view';document.body.append(sheet);
const $=s=>sheet.querySelector(s);
let timer,sleep,seq=0,active=1,go,voice=null,onStop=null,mapObserver=null,unlockTimer=null,trainingTransition=false;
function stop(){seq++;clearTimeout(timer);voice?.cancelNext?.();voice?.stop?.();onStop?.();}
function disposeVoice(){stop();voice?.destroy?.();voice=null;onStop=null;}
function closeSettings(){for(const d of document.querySelectorAll?.('.goldy-listen-dialog[open]')||[])d.close();}
function clearRoadActor(){for(const img of sheet.querySelectorAll('.training-angel-image'))window.GoldyCalDress?.clear?.(img)}
function close(){clearTimeout(unlockTimer);unlockTimer=null;trainingTransition=false;mapObserver?.disconnect();mapObserver=null;clearRoadActor();disposeVoice();clearTimeout(sleep);closeSettings();if(sheet.open)sheet.close()}
function invalidate(){revoked=true;close();sheet.replaceChildren();progress=null;}
function guard(){if(valid())return true;if(owner!==null&&!revoked)invalidate();return false;}
for(const e of ['goldy-learning-identity-ready','goldy-learning-sync-status','goldy:account-state','pageshow'])window.addEventListener(e,()=>{if(owner!==null&&!valid()&&!revoked)invalidate()});
window.addEventListener('pagehide',close);
sheet.addEventListener('cancel',close);
function page(title,body){
 if(!guard())return false;
 clearTimeout(unlockTimer);unlockTimer=null;trainingTransition=false;mapObserver?.disconnect();mapObserver=null;clearRoadActor();disposeVoice();clearTimeout(sleep);closeSettings();
 sheet.innerHTML='<header><button id="tv-back" aria-label="返回">‹</button><b>'+title+'</b></header>'+body;
 $('#tv-back').onclick=close;if(!sheet.open)sheet.showModal();sheet.scrollTop=0;return true
}
function stats(){
 if(!guard())return;
 page('WORDS LEARNED','<section class="tv-stats"><div></div><article> <p></p><strong></strong> words</article><small>每个单词仅在首次配对成功时计入。</small></section>');
 for(const [i,name] of ['Today','This Week','This Month','All Time'].entries()){
 const b=document.createElement('button');b.textContent=name;$('.tv-stats div').append(b);
 b.onclick=()=>{if(!guard())return;let d=new Date();d.setHours(0,0,0,0);if(i===1)d.setDate(d.getDate()-(d.getDay()+6)%7);if(i===2)d.setDate(1);
 $('.tv-stats strong').textContent=Object.values(progress.first).filter(t=>i===3||t>=+d).length;
 $('.tv-stats p').textContent=i===3?'Total Words Learned':'New Words '+name;
 for(const x of b.parentElement.children)x.classList.toggle('sel',x===b)};
 if(!i)b.click()
 }
}
const level=n=>ranges.findIndex(x=>x>=n),label=l=>l===1?'1～3个字母':l===8?'10个及以上字母':(l+2)+'个字母';
// Same layered botanical stem, leaf shapes, branching foliage and selected companion
// as the original growth-road (v6419-journey.js), adapted to eight training groups.
function trainingVine(journey){
 const NS='http://www.w3.org/2000/svg',root=document.createElementNS(NS,'svg');
 root.classList.add('training-vine');root.setAttribute('aria-hidden','true');
 root.setAttribute('preserveAspectRatio','none');journey.prepend(root);
 function svg(tag,attrs){const node=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,String(v));return node}
 function draw(){
  if(!sheet.open||!journey.isConnected||!journey.clientWidth)return;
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
 const C=window.WMCompanions;if(!valid()||!C?.read||!C?.setImage)return;
 const id=C.read().slots[0];if(!id)return;
 const host=document.createElement('div');host.className='training-current-angel';host.setAttribute('aria-label','Level '+level(n)+' · Current learning stage');
 const img=document.createElement('img');img.className='training-angel-image';img.alt=C.catalog.find(c=>c.id===id)?.name||'Current angel';C.setImage(img,id);
 const caption=document.createElement('div');caption.className='training-current-label';caption.textContent='Learning Here';
 const sub=document.createElement('small');sub.textContent='正在这里学习';caption.append(sub);host.append(img,caption);summary.append(host);
}
function map(n){
 if(!guard())return;
 n=Math.max(1,Math.min(n,maxUnlocked()));
 page('进阶之路 · Path to Mastery','<div id="journey"></div>');
 for(let l=8;l>=1;l--){
 const a=ranges[l-1]+1,b=ranges[l],d=document.createElement('details');
 const groupLocked=!unlocked(a);d.dataset.trainingGroup=String(l);d.innerHTML='<summary><span>Level '+l+(groupLocked?'<i class="training-group-lock">'+lockSVG+'</i>':'')+'<small>'+label(l)+' · '+(b-a+1)+'关</small></span></summary><div class="pearls"></div>';if(groupLocked){d.dataset.locked='true';d.firstChild.setAttribute('aria-disabled','true');d.firstChild.setAttribute('aria-label','Level '+l+' 未解锁');d.firstChild.onclick=e=>{e.preventDefault()}}
 $('#journey').append(d);
 if(l===level(n)){d.firstChild.setAttribute('aria-current','step');trainingActor(d.firstChild,n)}
 for(let j=a;j<=b;j++){
 const btn=document.createElement('button');btn.type='button';btn.dataset.trainingLevel=String(j);btn.textContent=j;
 const completed=count(j)===50;btn.className=[j===n?'current':'',completed?'done':''].filter(Boolean).join(' ');
 if(completed){const check=document.createElement('i');check.className='training-stage-check';check.setAttribute('aria-hidden','true');check.textContent='✓';btn.append(check);btn.setAttribute('aria-label','第'+j+'级 已完成')}
 if(!unlocked(j)){btn.classList.add('training-locked');btn.innerHTML='<span>'+j+'</span>'+lockSVG;btn.setAttribute('aria-disabled','true');btn.setAttribute('aria-label','第'+j+'级 未解锁');btn.onclick=()=>{btn.classList.remove('training-lock-shake');void btn.offsetWidth;btn.classList.add('training-lock-shake')}}else btn.onclick=()=>choose(j);d.lastChild.append(btn)
 }
 d.ontoggle=()=>{if(groupLocked&&d.open){d.open=false;return}if(d.open){for(const e of sheet.querySelectorAll('details'))if(e!==d)e.open=false;requestAnimationFrame(()=>d.scrollIntoView({block:'center'}))}};
 d.open=l===level(n)
 }
 const draw=trainingVine($('#journey'));
 for(const detail of $('#journey').querySelectorAll('details'))detail.addEventListener('toggle',()=>requestAnimationFrame(draw));
}
// A real completed round (including replays) triggers celebration; opening a saved
// completed round only opens the map. Locks are purely visual and never change data.
function finish(n,newlyUnlocked=false){
 if(!guard()||!unlocked(n))return;
 map(n);
 const next=n+1<=200&&unlocked(n+1)?n+1:null;
 const overlay=document.createElement('div');overlay.className='training-celebration';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','通关成功 · Level Complete');
 const card=document.createElement('article');card.className='training-win-card';
 const fireworks=document.createElement('div');fireworks.className='finish-fireworks';fireworks.setAttribute('aria-hidden','true');
 for(let j=0;j<3;j++){const burst=document.createElement('span');burst.className='finish-burst';burst.style.setProperty('--burst-x',[15,50,85][j]+'%');burst.style.setProperty('--burst-y',[22,7,26][j]+'px');for(let i=0;i<10;i++){const ray=document.createElement('i');ray.style.setProperty('--angle',i*36+'deg');ray.style.setProperty('--delay',j*.15+'s');burst.append(ray)}fireworks.append(burst)}
 const confetti=document.createElement('div');confetti.className='training-confetti';confetti.setAttribute('aria-hidden','true');
 for(let i=0;i<48;i++){const piece=document.createElement('i');piece.style.setProperty('--x',((i*37)%100)+'%');piece.style.setProperty('--delay',(i%12)*.06+'s');piece.style.setProperty('--drift',((i%2?1:-1)*(15+i%31))+'px');piece.style.setProperty('--spin',((i%2?1:-1)*(250+i*17))+'deg');piece.style.setProperty('--piece',['#f6cf71','#f69dcc','#87d9e8','#abcde8','#a7d99f','#e5b0ee'][i%6]);confetti.append(piece)}
 const badge=document.createElement('div');badge.className='training-win-badge';badge.textContent='✓';
 const heading=document.createElement('h2');heading.textContent='Wow! Well done!';
 const subtitle=document.createElement('p');subtitle.className='training-win-subtitle';subtitle.textContent='哇哦，你真棒！';
 const completed=document.createElement('p');completed.className='training-win-complete';completed.textContent='第 '+n+' 级通关成功 · Level '+n+' Complete!';
 const detail=document.createElement('p');detail.className='training-win-detail';detail.textContent=count(n)===50?'50 / 50 个单词配对成功':'本次挑战完成';
 const advance=document.createElement('button');advance.type='button';advance.className='training-win-next';advance.textContent=next?'下一关 · Next Level ›':'查看进阶之路 · View Path';
 const review=document.createElement('button');review.type='button';review.className='training-win-map';review.textContent='返回进阶之路 · Back to Path';
 card.append(fireworks,badge,heading,subtitle,completed,detail,advance);if(next)card.append(review);overlay.append(confetti,card);sheet.append(overlay);
 const mapBody=$('#journey'),head=sheet.querySelector('header');mapBody.inert=true;head.inert=true;
 function dismiss(){overlay.remove();mapBody.inert=false;head.inert=false}
 review.onclick=dismiss;
 advance.onclick=()=>{
  if(!guard()||!overlay.isConnected)return;
  advance.disabled=true;
  if(!next||!unlocked(next)){dismiss();return}
  dismiss();map(next);trainingTransition=true;
  // The actual next level is already unlocked. Animate its old lock shattering,
  // then open it only after the learner expressly chose Next.
  const target=sheet.querySelector('[data-training-level="'+next+'"]');
  if(!target){if(guard()&&unlocked(next)){close();go(next)}return}
  let started=false;
  function enter(){if(started||!guard()||!sheet.open||!target.isConnected||!unlocked(next))return;started=true;close();go(next)}
  requestAnimationFrame(()=>{
   if(!guard()||!sheet.open||!target.isConnected)return;
   target.scrollIntoView({block:'nearest'});
   if(newlyUnlocked){
    const breakLock=document.createElement('i');breakLock.className='training-break-lock';breakLock.setAttribute('aria-hidden','true');
    breakLock.innerHTML='<span class="training-lock-half training-lock-left">'+lockSVG+'</span><span class="training-lock-half training-lock-right">'+lockSVG+'</span><span class="training-break-spark">✦</span>';target.append(breakLock);target.classList.add('training-unlocked-glow');
   }else target.classList.add('training-next-pulse');
   unlockTimer=setTimeout(enter,matchMedia('(prefers-reduced-motion: reduce)').matches?80:newlyUnlocked?1050:430);
  });
 };
 advance.focus({preventScroll:true});
}
function choose(n){
 if(trainingTransition||!guard()||!unlocked(n))return;
 const m=document.createElement('div');m.className='tv-mask';
 m.innerHTML='<article>Level '+level(n)+' · '+label(level(n))+'<h2>第 '+n+' 关</h2><p>已学会 '+count(n)+' / 50 个单词</p><div><button><svg viewBox="0 0 24 24"><path d="M7 6H17Q21 6 22 17Q22 22 16 16H8Q2 22 2 17Q3 6 7 6ZM6 11H10M8 9V13M15 10H17M17 13H19"/></svg>去闯关</button><button><svg viewBox="0 0 24 24"><path d="M3 15V11a9 9 0 0118 0v4"/><rect x="3" y="12" width="5" height="9" rx="2"/><rect x="16" y="12" width="5" height="9" rx="2"/></svg>去训练</button></div></article>';
 sheet.append(m);m.onclick=e=>{if(e.target===m)m.remove()};
 const [match,study]=m.querySelectorAll('button');
 match.onclick=()=>{if(!guard()||!unlocked(n))return;close();go(n)};study.onclick=()=>{if(guard()&&unlocked(n)){close();location.href='training-reading.html?level='+n+'&v=20261230-1005'}}
}
// The card HTML is copied from walkman.html's actual Listening Practice card;
// the Reading choice container and answer classes/styles are from reading-study.html.
// Only the top selectors and selected content are new, as requested.
function learn(n){
 if(!guard()||!unlocked(n))return;
 active=n;const l=level(n),list=rows.slice(50*n-50,n*50);
 let i=Math.max(0,list.findIndex(r=>'voc:'+r.en===progress.positions[n]?.wordId));
 let part=0,show=false,visible=true,favoritesOnly=false,running=false,paused=false,segmentActive=false,deadline=0,answerTimer=null;
 let answerPosition=-1,answerStreak=0;const answerCounts=[0,0,0,0];
 page('听读训练 · Listening & Reading',`<div class="tv-study wm-study-page">
 <div class="two tv-stage-selectors"><select id="lv" aria-label="等级"></select><select id="st" aria-label="关卡"></select></div>
 <section class="study-content"><div class="study-top-tools"><button id="learned" type="button">❤️ Learned 0</button><button id="favorite" type="button" aria-pressed="false">☆ Favorites 0</button></div><p id="empty" hidden>No content available</p><div class="study-progress-row"><p id="position"></p><span class="study-progress-actions"><button id="top-play" type="button">Play</button><button id="meaning-toggle" type="button">Show meaning</button></span><button id="favorites-only" type="button" aria-pressed="false">Favorites only</button></div><h2 id="english"></h2><p id="chinese"></p><div class="controls study-shared-playback"><button id="prev">Previous / 上一条</button><button id="play">Play / 播放</button><button id="next">Next / 下一条</button><button id="bottom-meaning" type="button">Show meaning</button></div><audio id="audio" controls playsinline data-goldy-reading-audio></audio><p id="status" role="status"></p></section>
 <div id="answers" class="answers" aria-label="Reading · 单词释义选择"></div>
 <section class="tv-content-settings"><strong>学习内容 / Learning Content</strong>
 <div class="tv-content-checks"><label><input type="checkbox" data-content="word" checked>单词</label><label><input type="checkbox" data-content="phrase" checked>词组</label><label><input type="checkbox" data-content="sentence" checked>短句</label></div></section>
 <section class="settings"><label>Repeats · 每条英中重复<select id="repeat"><option value="1">1</option><option value="2">2</option><option value="3" selected>3</option><option value="4">4</option><option value="5">5</option><option value="6">6</option><option value="7">7</option><option value="8">8</option><option value="9">9</option><option value="10">10</option></select></label><label>Loop · 循环<select id="loop"><option value="book">All · 全部循环</option><option value="single">Item · 单条循环</option><option value="off">Off · 播完停止</option></select></label><label>Sleep timer · 定时关闭<select id="sleep"><option value="0">Off · 不定时</option><option value="1">1 min</option><option value="2">2 min</option><option value="3">3 min</option><option value="4">4 min</option><option value="5">5 min</option><option value="6">6 min</option><option value="7">7 min</option><option value="8">8 min</option><option value="9">9 min</option><option value="10">10 min</option><option value="11">11 min</option><option value="12">12 min</option><option value="13">13 min</option><option value="14">14 min</option><option value="15">15 min</option><option value="16">16 min</option><option value="17">17 min</option><option value="18">18 min</option><option value="19">19 min</option><option value="20">20 min</option><option value="21">21 min</option><option value="22">22 min</option><option value="23">23 min</option><option value="24">24 min</option><option value="25">25 min</option><option value="26">26 min</option><option value="27">27 min</option><option value="28">28 min</option><option value="29">29 min</option><option value="30">30 min</option><option value="31">31 min</option><option value="32">32 min</option><option value="33">33 min</option><option value="34">34 min</option><option value="35">35 min</option><option value="36">36 min</option><option value="37">37 min</option><option value="38">38 min</option><option value="39">39 min</option><option value="40">40 min</option><option value="41">41 min</option><option value="42">42 min</option><option value="43">43 min</option><option value="44">44 min</option><option value="45">45 min</option><option value="46">46 min</option><option value="47">47 min</option><option value="48">48 min</option><option value="49">49 min</option><option value="50">50 min</option><option value="51">51 min</option><option value="52">52 min</option><option value="53">53 min</option><option value="54">54 min</option><option value="55">55 min</option><option value="56">56 min</option><option value="57">57 min</option><option value="58">58 min</option><option value="59">59 min</option><option value="60">60 min</option><option value="90">90 min</option><option value="120">120 min</option></select></label><label id="spell-setting">Spelling / 拼写朗读<select id="spell"><option value="off">Off / 不读拼写</option><option value="on">On / 读拼写</option></select></label><p id="timer-status"></p></section>
 <button id="toMatch" type="button">去闯关</button></div>`);
 for(let k=1;k<=8;k++)$('#lv').add(new Option('Level '+k+' · '+label(k),k,false,k===l));
 for(let k=ranges[l-1]+1;k<=ranges[l];k++)$('#st').add(new Option('第 '+k+' 关',k,false,k===n));
 $('#lv').onchange=e=>{if(guard())learn(ranges[e.target.value-1]+1)};$('#st').onchange=e=>{if(guard())learn(+e.target.value)};
 $('#toMatch').onclick=()=>{if(!guard())return;close();go(n)};
 $('#learned').onclick=stats;
 const boxes=[...sheet.querySelectorAll('[data-content]')],audio=$('#audio'),playButton=$('#play');
 let old={};try{old=JSON.parse(localStorage.getItem('wm-shared-stage-library-v6430')||'{}')||{}}catch{}
 const prior=progress.settings||{};
 const repeat=Number(prior.repeat??old.repeat);
 $('#repeat').value=String(Number.isInteger(repeat)&&repeat>=1&&repeat<=10?repeat:3);
 $('#loop').value=['book','single','off'].includes(prior.loop??old.loop)?prior.loop??old.loop:'book';
 $('#spell').value=(prior.spell??old.spell)==='on'?'on':'off';
 if(Array.isArray(prior.content))boxes.forEach(b=>{b.checked=prior.content.includes(b.dataset.content)});
 function settingsSave(){if(!guard())return;progress.settings={at:Date.now(),repeat:$('#repeat').value,loop:$('#loop').value,spell:$('#spell').value,content:boxes.filter(x=>x.checked).map(x=>x.dataset.content)};save()}
 if(window.WMMicrosoftVoice)voice=new WMMicrosoftVoice(audio,{standardEnglish:true});
 if(voice)voice.isUserPaused=()=>paused;
 const icon=(button,type,label)=>window.WMStudyIcons?.set?WMStudyIcons.set(button,type,label):(button.textContent=label);
 icon($('#prev'),'previous','Previous');icon($('#next'),'next','Next');
 function transport(){
  icon(playButton,running&&!paused?'pause':'play',running&&!paused?'Pause':'Play');
  icon($('#top-play'),running&&!paused?'pause':'speaker',running&&!paused?'Pause':'Play');
  for(const b of [playButton,$('#top-play')])b.disabled=!window.WMMicrosoftVoice||!boxes.some(x=>x.checked)||!current();
  for(const b of [$('#bottom-meaning'),$('#meaning-toggle')]){icon(b,'eye',show?'Hide meaning':'Show meaning');b.setAttribute('aria-expanded',String(show))}
 }
 function current(){const r=list[i];return r&&(!favoritesOnly||progress?.stars['voc:'+r.en])?r:null}
 function parts(){const r=current();return r?[[r.en,r.zh],r.phrase,r.sentence].map((x,j)=>x&&boxes[j].checked&&Array.isArray(x)&&x[0]&&x[1]?{pair:x,kind:boxes[j].dataset.content}:null).filter(Boolean):[]}
 function display(){
  if(!guard())return;
  const p=parts()[part];$('#english').textContent=visible?p?.pair[0]||(current()?'当前所选内容暂无可核实资料':'暂无收藏单词'):'••••';
  $('#chinese').textContent=p?.pair[1]||'';$('#chinese').hidden=!show;transport()
 }
 function status(text){if(guard())$('#status').textContent=text}
 function toggleFavorite(r=current()){
  if(!guard()||!r)return;const id='voc:'+r.en,prior=progress.stars[id];
  if(prior){delete progress.stars[id];if(!save()){if(progress)progress.stars[id]=prior;return}}
  else if(!star(id))return;
  if(favoritesOnly&&!progress.stars[id]){stop();i=findNext(1)??i}
  render()
 }
 function autoFavorite(r){
  if(!guard()||!star('voc:'+r.en))return;
  try{window.WMStudyTools?.matchFavorites([{en:r.en,zh:r.zh}],n,data.courseId)}catch{status('收藏同步暂不可用，请重试')}
  updateCounts()
 }
 function updateCounts(){if(!guard())return;const r=current();$('#learned').textContent='❤️ Learned '+Object.keys(progress.first).length;
  $('#favorite').textContent=(r&&progress.stars['voc:'+r.en]?'★':'☆')+' Favorites '+Object.keys(progress.stars).length;
  $('#favorite').setAttribute('aria-pressed',String(!!(r&&progress.stars['voc:'+r.en])));$('#favorite').disabled=!r;
  $('#favorites-only').setAttribute('aria-pressed',String(favoritesOnly));$('#favorites-only').textContent=favoritesOnly?'All words':'Favorites only'}
 function shuffle(items){const a=items.slice();for(let j=a.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a}
 const familySets=['all any few lot per one two six ten','he her him his it its me my our she us we who you','ago now often yet day end','far here near out off up on in way','bad big dry fit hot ill low mad new odd old raw red sad shy wet','act add ask beg buy cry cut dig die eat fix fly fry get hit lay let lie mix nod opt owe pay put rip rob run say see sit sue try use win'].map(x=>new Set(x.split(' ')));
 const family=x=>familySets.findIndex(set=>set.has(x.toLowerCase()));
 const meanings=text=>String(text||'').split(/[；;、，,／/]/u).map(t=>t.replace(/（[^）]*）|\([^)]*\)/g,'').replace(/^[^：:]{1,10}[：:]/u,'').trim()).filter(Boolean);
 function readingOptions(r){
  const accepted=meanings(r.zh),candidates=shuffle(list.filter(x=>x!==r&&x.zh!==r.zh&&x.short!==r.short&&!meanings(x.zh).some(m=>accepted.includes(m)||m===r.short)&&!accepted.includes(x.short)));
  const preferred=candidates.filter(x=>family(x.en)===family(r.en)),choices=[];
  for(const x of [...preferred,...candidates]){if(!choices.some(y=>y.zh===x.zh)&&choices.length<3)choices.push(x)}
  const size=choices.length+1,allowed=Array.from({length:size},(_,k)=>k).filter(k=>size===1||answerStreak<2||k!==answerPosition);
  const low=Math.min(...allowed.map(k=>answerCounts[k])),pool=allowed.filter(k=>answerCounts[k]<=low+1),pos=pool[Math.floor(Math.random()*pool.length)];
  answerCounts[pos]++;answerStreak=pos===answerPosition?answerStreak+1:1;answerPosition=pos;const result=shuffle(choices);result.splice(pos,0,r);return result
 }
 function render(){
  if(!guard())return;
  clearTimeout(answerTimer);const r=current();
  if(r){progress.positions[n]={wordId:'voc:'+r.en,at:Date.now()};save()}
  part=0;updateCounts();$('#position').textContent=r?(i+1)+' / 50':'0 / 50';$('#prev').disabled=$('#next').disabled=!r;display();
  const answers=$('#answers');answers.replaceChildren();
  if(!r)return;
  for(const choice of readingOptions(r)){
   const b=document.createElement('button');b.type='button';b.className='answer rs-choice';b.textContent=choice.zh;
   b.onclick=()=>{if(!guard()||current()!==r)return;for(const button of answers.children)delete button.dataset.state;
    try{window.GoldyEnglishReview?.record({word:r.en,meaning:r.short||r.zh,context:r.sentence?.[0],aspect:'meaning'},choice===r)}catch{}
    if(choice!==r){b.dataset.state='wrong';autoFavorite(r);status('Try again · 请再试一次');return}
    b.dataset.state='correct';status('Correct · 回答正确');
    // Do not interrupt ongoing whole-word listening. Idle reading practice
    // retains the original automatic advance after a correct answer.
    if(!running){clearTimeout(answerTimer);answerTimer=setTimeout(()=>{if(guard()&&current()===r&&!running)move(1)},850)}
   };answers.append(b)
  }
 }
 function findNext(by,wrap=true){
  for(let delta=1;delta<=50;delta++){const next=i+by*delta;if(!wrap&&(next<0||next>=50))return null;const k=(next%50+50)%50;if(!favoritesOnly||progress.stars['voc:'+list[k].en])return k}return null
 }
 function move(by){if(!guard())return;stop();const next=findNext(by);if(next!==null)i=next;show=false;render()}
 $('#prev').onclick=()=>move(-1);$('#next').onclick=()=>move(1);
 function toggleMeaning(){if(!guard())return;show=!show;display()}
 $('#bottom-meaning').onclick=$('#meaning-toggle').onclick=toggleMeaning;
 $('#favorite').onclick=()=>toggleFavorite();
 $('#favorites-only').onclick=()=>{if(!guard())return;stop();favoritesOnly=!favoritesOnly;if(favoritesOnly&&!progress.stars['voc:'+list[i].en])i=findNext(1)??i;render()};
 for(const b of boxes)b.onchange=()=>{if(!guard())return;stop();settingsSave();render()};
 for(const id of ['repeat','loop','spell'])$('#'+id).onchange=()=>settingsSave();
 function finishSleep(){if(!guard())return;stop();deadline=0;$('#sleep').value='0';$('#sleep').dispatchEvent(new Event('goldy-listening-refresh'));$('#timer-status').textContent='Timer ended · 定时已停止';status('Timer ended · 定时已停止')}
 $('#sleep').onchange=e=>{if(!guard())return;clearTimeout(sleep);const mins=+e.target.value;deadline=mins?Date.now()+mins*60000:0;$('#timer-status').textContent=mins?'After '+mins+' min · '+mins+' 分钟后停止':'';if(mins)sleep=setTimeout(finishSleep,mins*60000)};
 window.GoldyListeningControls?.mount(sheet);
 onStop=()=>{running=false;paused=false;segmentActive=false;clearTimeout(answerTimer);if(valid()&&sheet.open)transport()};
 async function play(){
  if(!guard())return;
  if(!voice){status('Microsoft voice unavailable · 微软朗读不可用');return}
  if(running){paused=!paused;if(segmentActive){if(paused)audio.pause();else audio.play().catch(()=>{if(guard()){paused=true;transport();status('请点击音频播放键，再重试')}})}transport();status(paused?'Paused · 已暂停':'Playing · 正在播放');return}
  if(!boxes.some(x=>x.checked)||!current())return;
  const token=++seq;running=true;paused=false;transport();
  function alive(){return token===seq&&running&&guard()}
  async function waitResume(){while(paused&&alive())await new Promise(r=>setTimeout(r,80));return alive()}
  async function speak(text,locale){
   if(!await waitResume())return;
   segmentActive=false;status('Loading · 正在准备语音');
   await voice.play(text,locale,window.WMGlobalSettings?.getReadingSpeed?.()||1,()=>{if(!alive())return;segmentActive=true;status('Playing · 正在播放');if(paused)audio.pause()});
  }
  try{let empty=0;while(alive()){
   if(deadline&&Date.now()>=deadline){finishSleep();break}
   const ps=parts();if(!ps.length){if(++empty>=50||$('#loop').value==='single'){status('当前所选内容暂无可核实资料');break}}else empty=0;
   for(let k=0;k<ps.length;k++){
    if(!alive())return;part=k;display();const [en,zh]=ps[k].pair;
    for(let repetition=0;repetition<Number($('#repeat').value);repetition++){
     await speak(en,'en-US');if(!alive())return;
     if(ps[k].kind==='word'&&$('#spell').value==='on'){const letters=en.match(/[A-Za-z]/g)||[];if(letters.length){await speak(letters.map(x=>x.toUpperCase()).join(', '),'en-US');if(!alive())return}}
     await speak(zh,'zh-CN');if(!alive())return
    }
   }
   if($('#loop').value!=='single'){const next=findNext(1,$('#loop').value==='book');if(next===null){status('List finished · 当前列表已播放完');break}i=next;render()}
  }}catch(e){if(alive())status('Microsoft voice unavailable · 微软朗读暂不可用，请重试')}finally{if(token===seq&&guard()){running=false;paused=false;segmentActive=false;part=0;display()}}
 }
 playButton.onclick=$('#top-play').onclick=play;
 render()
}
function bind(el,fn){el.style.setProperty('pointer-events','auto','important');el.tabIndex=0;el.setAttribute('role','button');el.onclick=fn;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn()}}}
function init(get,load){
 if(!guard())return;
 go=load;
 const q=s=>document.querySelector(s);
 const title=q('.game-title');title.querySelector('strong').textContent='Training';
 title.setAttribute('aria-label','Training · Words Learned');
 const openWords=()=>{if(guard())location.href='training-words.html?level='+Math.min(get(),maxUnlocked())+'&v=20261230-1005'};
 bind(title,openWords);const meter=q('#level-pair-progress');meter.setAttribute('aria-label','Words Learned · Training progress');bind(meter,openWords);
 q('.score-label span').textContent='本关';q('.combo-label span').textContent='去训练';
 const reading=q('.combo-label');reading.setAttribute('aria-label','Training · Reading Practice');
 bind(reading,()=>{if(guard())location.href='training-reading.html?level='+Math.min(get(),maxUnlocked())+'&v=20261230-1005'});q('#choose-level').onclick=()=>map(get());
}
function numbers(n){
 if(!guard())return;
 for(const [id,t] of Object.entries({'game-score':count(n)+'/50','level-number':n+'/200','game-combo':'Training','level-pair-progress':Object.keys(progress.first).length+' / 10,000'}))document.getElementById(id).textContent=t
}
window.T10={data,flow,activate,valid,invalidate,mark,star,init,numbers,map,finish,learn,count,maxUnlocked,unlocked};
})();
