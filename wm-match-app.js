/* UI, pronunciation and effects for the independent Word Match game. */
(()=>{
'use strict';
const pane=document.querySelector('#match-game'),barrier=document.documentElement?.dataset.goldyLearningIdentityBarrier==='1';
if(!pane)return;
function boot(){'use strict';
if(window.T10&&!window.T10.activate())return false;
// A map-only entry is read-only: no engine/load/board/round/score side effects.
if(window.T10&&new URLSearchParams(location.search).get('map')==='1'){
 pane.style.display='none';pane.setAttribute('aria-hidden','true');
 return window.T10.openLanding();
}
const T=window.T10,DATA=T?.data||window.WMMatchData,Engine=window.WMMatchEngine,KEY=DATA?.courseId?'wm-wordmatch-v35::'+DATA.courseId:'wm-wordmatch-v35',root=document.getElementById('match-game');if(!root||!DATA||!Engine)return;
const $=id=>document.getElementById(id),stage=root.querySelector('.match-stage'),board=$('board'),effects=$('effects');
let store;try{store=JSON.parse(localStorage.getItem(KEY)||'null');if(!store){const legacy=JSON.parse(localStorage.getItem('wm-wordmatch-v35')||localStorage.getItem('wm-wordmatch-v32')||'{}');const previous=DATA.courseId?{total:legacy.total,bestCombo:legacy.bestCombo,pronunciation:legacy.pronunciation,effects:legacy.effects}:legacy;store={...previous,rounds:{}}}}catch{}if(!store||typeof store!=='object'||Array.isArray(store))store={};store.rounds=store.rounds&&typeof store.rounds==='object'?store.rounds:{};store.completed=store.completed&&typeof store.completed==='object'?store.completed:{};store.total=Number.isSafeInteger(store.total)?store.total:0;store.bestCombo=Number.isSafeInteger(store.bestCombo)?store.bestCombo:0;store.pronunciation=store.pronunciation!==false;store.effects=store.effects!==false;
const params=new URLSearchParams(location.search),requested=!T&&Number(params.get('level'))===6&&params.get('legacyNouns')!=='1'?6006:Number(params.get('level'));if(!store.v6493 && DATA.levels.some(plan=>plan.level===201)){
 const previous=store.rounds[4]||store.completedRounds?.[4];
 for(const name of ['rounds','completed','completedRounds','completedReviews','replaying']){
  const states=store[name];if(!states)continue;
  if(states[3]!==undefined){states[201]=states[3];if(states[201]&&typeof states[201]==='object'&&'level' in states[201])states[201].level=201;}
  delete states[3];delete states[4];
 }
 if(previous)for(const level of [3,4,5]){
  const accepted=new Set(DATA.levels.find(p=>p.level===level).sourceWordIds);
  const retained=(previous.done||[]).filter(id=>accepted.has(id));
  store.rounds[level]={...previous,level,done:retained,pairs:retained.length,batchFormat:0,finished:false,
    completedAt:null,score:0,correct:0,attempts:0,combo:0,ordinary:0,bestCombo:0,
    reviewOut:(previous.reviewOut||[]).filter(id=>accepted.has(id))};
 }
 if(store.level===3)store.level=201;else if(store.level===4)store.level=3;
 store.v6493=true;
}
store=window.WMMatchSaveRecovery?.recover(KEY,store,localStorage,window.GoldyLearningMerge)||store;
const splitPart=n=>T?0:window.WMNounCourseNav?.trainingPart(n)||0;
const displayOrder=n=>T?n:(splitPart(n)?window.WMNounCourseNav.displayed(6,splitPart(n)):window.WMNounCourseNav?.displayed(n))|| (n===1001?1:n>=1&&n<=5?n+2:n===201?4.5:n===6?8:n>=7&&n<=10?n+11:n+20);const displayLabel=n=>n===201?'拼读':String(displayOrder(n));const choiceLabel=n=>window.WMNounCourseNav?.shortTitle({number:splitPart(n)?6:n,part:splitPart(n)})||displayLabel(n);// Compact topics keyed by the existing match IDs, not the on-screen lesson numbers.
const levelTopics={1001:'入门指南',1002:'课程指引',1:'字母与音素',2:'单词首音',3:'词类入门',4:'可数与不可数名词',5:'冠词与名词',6:'名词分类',7:'动词四种用法',8:'形容词用法',9:'副词用法',10:'一词多词类'};
function levelTopic(n){
 const full=window.WMClassroomCatalog?.lessons.find(lesson=>lesson.number===n)?.titleZh||'';
 return window.WMNounCourseNav?.shortTopic(splitPart(n)?6:n,splitPart(n))||levelTopics[n]||full.split(' · ').at(-1).replace(/^第[一二三四五六七八九十百零\d]+课[：:]?\s*/, '')||'课堂词汇';
}const FLOW=T?.flow||window.WMFormalCourseFlow,lessonOrder=FLOW.formal.filter(n=>DATA.levels.some(p=>p.level===n));
const nextLevel=n=>{const next=FLOW.next(n);return lessonOrder.includes(next)?next:undefined};
const previousLevel=n=>FLOW.previous(n);
const validLevel=n=>DATA.levels.some(p=>p.level===n),explicitLevel=params.has('level')||params.get('from')==='journey'||params.get('choose')==='1';function levelCompleted(n){const snap=store.completedRounds?.[n]||(store.rounds[n]?.finished?store.rounds[n]:null);if([1001,1002].includes(n)||window.WMPartsArticlesMatchOccurrences?.[n]?.length||splitPart(n)||(n===6&&window.WMNounTrainingData?.[6])){const official=DATA.levels.find(p=>p.level===n)?.sourceWordIds||[];return !!snap?.finished&&Array.isArray(snap.levelWords)&&official.every(id=>snap.levelWords.includes(id));}return store.completed[n]===true||store.rounds[n]?.finished===true;}
if(!T&&store.level===6&&params.get('legacyNouns')!=='1')store.level=6006;
let initial=explicitLevel&&validLevel(requested)?requested:(validLevel(store.level)&&store.level!==201)?store.level:validLevel(requested)?requested:validLevel(1001)?1001:1;
if(T&&!T.unlocked(initial))initial=T.maxUnlocked()||1;
let accountedScore=0;let game,locked=false,session=0,lastFocus=null,dialogOpen=false,trainingUnlockAtStart=0;const tileNodes=new Map();const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false;const score=v=>(v/10).toFixed(1);
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
function btn(text,action,cls=''){const b=el('button',cls,text);b.type='button';b.onclick=action;return b;}
function announce(text){$('match-status').textContent=text;}
store.completedRounds ??= {};
store.replaying ??= {};
// Persist next-class reviews as soon as a wrong pair (or existing hint review) happens.
store.crossReviews??={};store.crossReviewMigrated??=false;
if(!T&&FLOW.migrateMatch(store)){try{localStorage.setItem(KEY,JSON.stringify(store))}catch{}}
function scheduleCross(level,word,item){
 const target=nextLevel(level);if(!target||!item)return;
 const id=item.reviewOrigin||word.replace(/^(review:)+/,'');
 const bucket=store.crossReviews[target]??={};
 // Keep the exact source card definition, not a later lesson's recycled word ID.
 bucket[id]={...item,reviewSourceCourse:item.reviewSourceCourse||level,reviewSourceId:item.reviewSourceId||item.reviewOrigin||word};
}
if(!store.crossReviewMigrated){
 for(const level of lessonOrder){
  const prior=store.rounds[level]||store.completedRounds[level],legacy=store.completedReviews?.[level];
  const target=nextLevel(level);
  if(!target||store.completed[target]||store.rounds[target]?.finished)continue;
  for(const word of new Set([...(legacy?.words||[]),...(prior?.reviewOut||[])])){
   const source=prior?.reviewItems?.[word]||legacy?.items?.[word]||DATA.levels.find(p=>p.level===level)?.wordOverrides?.[word]||DATA.words[word];
   if(source)scheduleCross(level,word,{...source,zh:prior?.meanings?.[word]||legacy?.meanings?.[word]||source.zh});
  }
 }
 store.crossReviewMigrated=true;
}
function completedReview(level){
 const bucket=store.crossReviews[level]||{};
 return {words:Object.keys(bucket),items:bucket,meanings:Object.fromEntries(Object.entries(bucket).map(([key,item])=>[key,item.zh]))};
}
function clearCross(result){
 if(result.kind!=='match'||result.assisted)return;
 const bucket=store.crossReviews[game.level];if(!bucket)return;
 for(const card of result.previous.filter(t=>result.ids.includes(t.id))){
  const id=game.item(card.word)?.reviewOrigin||card.word.replace(/^(review:)+/,'');if(bucket[id]&&game.s.incomingReviews?.includes(card.word))delete bucket[id];
 }
}
function save(){if(T&&!T.valid())return;store.total+=game.s.score-accountedScore;accountedScore=game.s.score;store.rounds[game.level]=game.snapshot();store.level=game.level;try{if(!T)localStorage.setItem(window.WMJourneySelectionKey||'wm-journey-selection-v21',String(splitPart(game.level)?6:game.level))}catch{}store.bestCombo=Math.max(store.bestCombo,game.s.bestCombo);if(game.s.finished){
 store.completed[game.level]=true;
 store.completedRounds[game.level]=game.snapshot();
 delete store.replaying[game.level];
 store.completedReviews??={};
 if(game.s.completedAt||!store.completedReviews[game.level])store.completedReviews[game.level]={words:game.s.reviewOut,meanings:game.s.meanings,items:game.s.reviewItems};
}try{localStorage.setItem(KEY,JSON.stringify(store));if(!T)window.WMMatchResults?.publish(game.s);}catch{announce('Progress could not be saved · 进度暂时无法保存');}}
const PALETTES=[['#22c8f7','#087bd5','#fff','#326291'],['#ffd943','#dc9713','#653405','#fff3b3'],['#f466bf','#b72c86','#fff','#88396f'],['#b57af0','#7842bb','#fff','#6f3ca4'],['#94e840','#50a520','#3b255b','#dbffab']];
function palette(t){const n=Number(t.id.split('-').pop());return PALETTES[(n*7+game.level)%PALETTES.length];}
function entry(id){
 const item=game.item(id),saved=game.s.meanings?.[id]||game.plan.meanings?.[id]||item.zh;
 return {...item,zh:item.pairType==='classification'?(DATA.classificationLabel?.(saved)||saved):saved};
}
function tileText(t){return entry(t.word)[t.lang];}
// Cross-level training cards may use review: IDs; use the original lexicon ID.
function trainingWordId(word){const item=game.item(word);return item?.id||word;}
function tileCaption(t){
 const item=entry(t.word);
 if(t.lang!=='en')return '';
 // This is the question type, not the correct answer. Do not reveal countability.
 if(item.pairType==='countability')return '可数性';
 if(item.pairType==='article')return '';
 if(item.pairType==='meaning')return '释义';
 if(item.kind==='word'&&item.pairType)return item.pairType==='word-class'?'词类':'First sound';
 return '';
}
function plainMatchGloss(value){
 // Old snapshots and some source rows include part-of-speech prefixes. Clean the presentation only.
 const tag=window.WMStudyWordSenses?.tag;
 if(!tag||typeof value!=='string')return value;
 const row=[];let part='',depth=0;
 for(const ch of value){
  if('（([【'.includes(ch))depth++;
  if('）)]】'.includes(ch))depth=Math.max(0,depth-1);
  if(!depth&&'；;'.includes(ch)){row.push(part);part='';}else part+=ch;
 }
 row.push(part);
 if(!row.some(text=>tag.test(text.trim())))return value;
 return row.map(text=>text.trim().replace(tag,'').trim()).filter(Boolean).join('；')||value;
}
function cardContent(t){return window.WMMatchCardLayout.resolve(entry(t.word));}
function tileDisplay(t){const c=cardContent(t);return t.lang==='en'?c.q:c.a;}
function tileLabel(t){const c=cardContent(t);return t.lang==='en'&&c.tag?c.q+' · '+c.tag:tileDisplay(t);}
function motion(n,frames,options={}){if(!n)return Promise.resolve();if(reduced||!n.animate)return Promise.resolve();try{return n.animate(frames,{duration:450,easing:'cubic-bezier(.2,.7,.3,1)',...options}).finished.catch(()=>{});}catch{return Promise.resolve();}}
function capture(){return new Map([...tileNodes].map(([id,n])=>[id,{x:parseFloat(n.style.left)||0,y:parseFloat(n.style.top)||0}]));}
function layout(){const w=board.clientWidth||stage.clientWidth*.86||335,h=board.clientHeight||stage.clientHeight*.387||335,gap=Math.max(4,w*.015);return {w,h,gap,cw:(w-gap*3)/4,ch:(h-gap*7)/8};}
let wordMeasureContext;
function measureWord(text,font,weight=750){if(wordMeasureContext===undefined){try{wordMeasureContext=document.createElement('canvas').getContext?.('2d')||null;}catch{wordMeasureContext=null;}}if(wordMeasureContext){wordMeasureContext.font=weight+' '+font+'px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';return wordMeasureContext.measureText(text).width;}return [...text].reduce((w,c)=>w+(/[\u3400-\u9fff]/.test(c)?1:/[il' .]/.test(c)?.32:/[mwMW]/.test(c)?.9:.65),0)*font;}
function fitTile(node,t,cw,ch){
 const item=entry(t.word),card=cardContent(t),title=t.lang==='en'?card.q:card.a,tag=t.lang==='en'?card.tag:'',focus=t.lang==='en'?card.focus:'';
 const maxSize=Math.min(20,cw*.27,ch*.50);
 node.classList.remove('match-tile-readable-scroll','match-tile-wrapped','match-tile-fixed-zh','match-tile-meaning-en','match-tile-meaning-compact','match-tile-stacked');
 node.classList.add('match-tile-two-lines');node.style.whiteSpace='';node.style.lineHeight='';node.style.letterSpacing='';node.scrollTop=0;
 const cs=getComputedStyle(node),w=Math.max(1,cw-parseFloat(cs.paddingLeft||0)-parseFloat(cs.paddingRight||0)-parseFloat(cs.borderLeftWidth||0)-parseFloat(cs.borderRightWidth||0)-1),h=Math.max(1,ch-parseFloat(cs.paddingTop||0)-parseFloat(cs.paddingBottom||0)-parseFloat(cs.borderTopWidth||0)-parseFloat(cs.borderBottomWidth||0)-1);
 const measure=(text,size)=>measureWord(text,size,650);
 const paint=result=>{
 node.style.fontSize=result.size+'px';node.replaceChildren();
 for(const text of result.lines){
  const line=el('span','match-card-line');
  if(t.lang==='zh'&&item.kind==='sound-word'&&text===title){WMA1Phonics.appendSpelling(line,title,item.ranges);}
  else if(focus){const re=new RegExp('(^|[^A-Za-z])('+focus.replace(/[.*+?^${}()|[\\]\\]/g,'\\$&')+')(?=$|[^A-Za-z])','i'),m=re.exec(text);if(m){const at=m.index+m[1].length;line.append(text.slice(0,at),el('strong','match-card-focus',m[2]),text.slice(at+m[2].length));}else line.textContent=text;}
  else line.textContent=text;
  node.append(line);
 }
 return result.ok&&node.children.length<=2&&[...node.children].every(x=>x.scrollWidth<=x.clientWidth+1)&&node.scrollHeight<=node.clientHeight+1;
 };
 let result=window.WMMatchCardLayout.choose(title,tag,w,h,measure,maxSize);
 let actualOK=paint(result);
 // Canvas cannot always predict the actual fallback font or inline highlighting on this device.
 // Correct model error using the actual rendered DOM, without a fixed font floor.
 for(let attempt=0;result.ok&&!actualOK&&attempt<12;attempt++){
   const ratio=Math.min(1,...[...node.children].map(x=>x.clientWidth/Math.max(1,x.scrollWidth)),node.clientHeight/Math.max(1,node.scrollHeight));
   result={...result,size:result.size*Math.min(.975,ratio*.985)};
   actualOK=paint(result);
 }
 node.dataset.cardFit=actualOK?'ok':'blocked';
}

function layoutTargets(){const host=$('targets'),width=host.clientWidth||stage.clientWidth*.75||292;host.querySelectorAll('.target-row').forEach(row=>{const cells=[...row.children],gap=3,tick=Math.max(5.5,(stage.clientWidth||390)*.018),fixed=cells.length*(tick+3)+gap*(cells.length-1),available=Math.max(1,width-fixed-8),max=Math.min(12,Math.max(9,(stage.clientWidth||390)*.03)),sizes=cells.map(n=>measureWord(n.querySelector('.target-label').textContent,max)),sum=sizes.reduce((a,b)=>a+b,0),scale=Math.min(1,available/Math.max(1,sum)),font=max*scale*.96;row.style.gap=gap+'px';cells.forEach((cell,i)=>{cell.style.flex='0 0 '+(tick+3+(available*(sizes[i]/Math.max(1,sum))))+'px';cell.style.fontSize=font+'px';const mark=cell.querySelector('.tick');mark.style.width=tick+'px';mark.style.height=tick+'px';mark.style.fontSize=Math.max(5,tick*.85)+'px';});});}
function renderBoard(old=null,{initial=false,newIds=[]}={}){window.WMVoiceInventory?.prioritize(game.s.board.flatMap(t=>tileSpeech(t).map(p=>({text:p.text,locale:p.lang}))),true);const m=layout(),live=new Set(game.s.board.map(t=>t.id)),animations=[];for(const [id,n]of tileNodes)if(!live.has(id)){n.remove();tileNodes.delete(id);}game.s.board.forEach((t,i)=>{let n=tileNodes.get(t.id);if(!n){n=btn(tileText(t),()=>tap(t.id),'match-tile');n.dataset.tileId=t.id;n.dataset.word=t.word;n.dataset.lang=t.lang;tileNodes.set(t.id,n);board.append(n);}const p=palette(t);['--tile','--shade','--ink','--text-shadow'].forEach((k,j)=>n.style.setProperty(k,p[j]));const position=Number.isInteger(t.slot)?t.slot:i,x=position%4*(m.cw+m.gap),y=Math.floor(position/4)*(m.ch+m.gap);n.style.left=x+'px';n.style.top=y+'px';n.style.width=m.cw+'px';n.style.height=m.ch+'px';n.classList.toggle('selected',game.selected===t.id);n.setAttribute('aria-pressed',String(game.selected===t.id));n.setAttribute('aria-label',tileLabel(t)+(t.lang==='en'?' · English':entry(t.word).pairType==='meaning'?' · 中文':''));fitTile(n,t,m.cw,m.ch);
 if(initial||newIds.includes(t.id)){const dropOrder=initial?i:newIds.indexOf(t.id),tilt=(i%2?1:-1)*(7+(i*3)%8);animations.push(motion(n,[{transform:`translate(${(i%3-1)*12}px,${-y-m.ch-35-(i%5)*10}px) rotate(${tilt}deg)`,opacity:0},{offset:.78,transform:'translate(0,3px) rotate(-1deg)',opacity:1},{offset:.9,transform:'translate(0,-3px) rotate(.4deg)'},{transform:'translate(0,0) rotate(0)'}],{duration:480+(i%4)*45,delay:dropOrder*90,fill:'backwards'}));}
 else if(old?.has(t.id)){const prev=old.get(t.id);if(prev.x!==x||prev.y!==y)animations.push(motion(n,[{transform:`translate(${prev.x-x}px,${prev.y-y}px) rotate(-1deg)`},{offset:.82,transform:'translate(0,3px)'},{transform:'translate(0,0)'}],{duration:420+Math.min(180,Math.abs(prev.y-y))}));}
 });return Promise.all(animations);}
function renderTargets(){const host=$('targets');host.replaceChildren();host.hidden=true;document.querySelector('.target-heading')?.setAttribute('hidden','');}
function renderNumbers(){if(T)return T.numbers(game.level);const counter=$('level-pair-progress');if(counter)counter.textContent=game.s.pairs+'/'+game.s.levelWords.length;const text=score(store.total);$('game-score').textContent=text;$('game-score').style.setProperty('--match-score-size',Math.max(1.7,Math.min(4.3,31/Math.max(1,text.length)))+'cqw');$('game-combo').textContent='×'+game.s.combo;$('level-number').textContent=String(displayOrder(game.level));$('level-chinese').textContent='';$('choose-level').setAttribute('aria-label','选择课次 · '+choiceLabel(game.level));}
function helpTitle(started=true){if(started)$('howto-controls').hidden=true;$('help-heading').replaceChildren(document.createTextNode(started?'Word Meaning ':'How to Play '),el('small','',started?'单词释义':'游戏说明'));}
function message(word,meaning){$('matched-pair').hidden=true;$('feedback-word').hidden=!word;$('feedback-meaning').hidden=!meaning;$('feedback-word').textContent=word;$('feedback-meaning').textContent=meaning;}
const rules=[['Match English and Chinese','字母和音素配类别。每个单词分别配首音类别和中文释义。'],['Clear every word to finish this level','本关课堂的单词及上一级薄弱词配完，棋盘清空即可晋级。'],['Ten pairs per batch','每批十组拆成二十张独立卡片一起洗牌。补牌时从洗好的队头逐张发，有几个空位就补几张。'],['Review weak words','原定牌发完后，有空位就自动补入队尾复习牌，直到独立配对成功。下一关再混入词池巩固一次。'],['New Batch','当前未配完的卡退到队尾，从队头逐张发牌补满棋盘。退回的卡之后还要配完。'],['Score bonuses at 10, 20 and 30 in a row','连续配对正确10、20、30次，分别获得额外积分。']];
let rulePage=0;
function showRules(page){rulePage=Math.max(0,Math.min(rules.length-1,page));helpTitle(false);message(...rules[rulePage]);$('howto-controls').hidden=false;$('howto-page').textContent=(rulePage+1)+' / '+rules.length;$('howto-prev').disabled=rulePage===0;$('howto-next').disabled=rulePage===rules.length-1;}
function hintCostEffect(){const r=$('game-score').getBoundingClientRect(),base=stageRect(),n=el('div','hint-cost','−1');n.style.left=(r.left+r.width/2-base.left)+'px';n.style.top=(r.top+r.height-base.top)+'px';effects.append(n);setTimeout(()=>n.remove(),2350);}
function styleCard(n,t){const colors=palette(t);['--tile','--shade','--ink','--text-shadow'].forEach((key,j)=>n.style.setProperty(key,colors[j]));n.textContent=tileLabel(t);}

/* V64.95: the matched pair itself drops into the blank space beside the angel, knocks together like two heads, sprays gold dust, then stays. The original tiles are lifted, never rebuilt. */
const pairShowcase=el('div','pair-showcase');pairShowcase.setAttribute('aria-label','Matched cards · 已配对卡片');stage.append(pairShowcase);
function pairShowcaseGold(cards){
 const base=stageRect(),a=cards[0].getBoundingClientRect(),b=cards[1].getBoundingClientRect();
 const burst=el('div','pair-burst');
 burst.style.left=((a.left+a.width/2+b.left+b.width/2)/2-base.left)+'px';
 burst.style.top=((a.top+a.height/2+b.top+b.height/2)/2-base.top)+'px';
 burst.append(el('b',''));
 for(let i=0;i<28;i++){
  const spark=el('i',''),angle=(i/28)*360+(Math.random()*8-4),dist=24+Math.random()*48;
  spark.style.setProperty('--a',angle.toFixed(1)+'deg');
  spark.style.setProperty('--d',dist.toFixed(1)+'px');
  spark.style.width=(3+Math.random()*2).toFixed(1)+'px';
  spark.style.height=(7+Math.random()*7).toFixed(1)+'px';
  spark.style.animationDelay=(Math.random()*90).toFixed(0)+'ms';
  burst.append(spark);
 }
 stage.append(burst);
 setTimeout(()=>burst.remove(),1100);
}
async function showcasePair(ids,rects,tiles){
 if(!ids||ids.length<2||!tiles)return;
 const nodes=ids.map(id=>tileNodes.get(id));
 if(nodes.some(n=>!n))return;
 const base=stageRect(),box=pairShowcase.getBoundingClientRect();
 pairShowcase.replaceChildren();
 const gapW=box.width*.06,cardW=(box.width-gapW)/2,cardH=Math.min(84,Math.max(52,stage.clientWidth*.165));
 const left0=box.left-base.left+(box.width-(cardW*2+gapW))/2,top0=box.top-base.top+(box.height-cardH)/2;
 const slots=[{x:left0,y:top0},{x:left0+cardW+gapW,y:top0}];
 const cards=[];
 for(let i=0;i<2;i++){
  const n=nodes[i],src={x:rects[i].left-base.left,y:rects[i].top-base.top,w:rects[i].width,h:rects[i].height};
  tileNodes.delete(ids[i]);
  n.classList.remove('selected','hinted');
  const spoken=tileSpeech(tiles[i]);n.onclick=()=>enqueueTileParts(spoken);
  n.style.position='absolute';n.style.left=src.x+'px';n.style.top=src.y+'px';n.style.width=src.w+'px';n.style.height=src.h+'px';n.style.opacity='1';n.style.margin='0';n.style.zIndex='34';n.style.transform='none';
  stage.append(n);
  cards.push(n);
 }
 if(reduced){
  cards.forEach((n,i)=>{pairShowcase.append(n);n.style.position='';n.style.left='';n.style.top='';n.style.width=cardW+'px';n.style.height=cardH+'px';n.style.zIndex='';fitTile(n,tiles[i],cardW,cardH);});
 }else{
  await Promise.all(cards.map((n,i)=>{
   const s=slots[i],tx=s.x-src0(rects[i],base).x,ty=s.y-src0(rects[i],base).y;
   return motion(n,[{transform:'translate(0,0) scale(1) rotate('+(i?-6:6)+'deg)'},{offset:.72,transform:'translate('+tx+'px,'+(ty+9)+'px) scale('+(cardW/rects[i].width)+','+(cardH/rects[i].height)+') rotate(0)'},{transform:'translate('+tx+'px,'+ty+'px) scale('+(cardW/rects[i].width)+','+(cardH/rects[i].height)+')'}],{duration:560,easing:'cubic-bezier(.42,0,.72,1)'});
  }));
  cards.forEach((n,i)=>{
   pairShowcase.append(n);
   n.style.position='';n.style.left='';n.style.top='';n.style.transform='none';
   n.style.width=cardW+'px';n.style.height=cardH+'px';n.style.zIndex='';
   fitTile(n,tiles[i],cardW,cardH);
  });
 }
 const bump=Promise.all(cards.map((n,i)=>motion(n,[{transform:'translateX(0) scale(1)'},{offset:.3,transform:'translateX('+(i?-15:15)+'px) scaleX(.93) scaleY(.97)'},{offset:.52,transform:'translateX('+(i?-4:4)+'px) scale(1.015)'},{transform:'translateX(0) scale(1)'}],{duration:400,easing:'cubic-bezier(.4,0,.2,1)'})));
 if(!reduced)setTimeout(()=>pairShowcaseGold(cards),110);
 await bump;
}
function src0(r,base){return {x:r.left-base.left,y:r.top-base.top};}

function clearHint(){board.querySelectorAll('.hinted').forEach(n=>n.classList.remove('hinted'));}
let audioContext=null;function tone(kind){if(!store.effects)return;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;audioContext??=new C();audioContext.resume?.().catch?.(()=>{});const notes=kind==='win'?[523,659,784,1047]:kind==='wrong'?[190,155]:kind==='combo'?[659,784,1047]:[660,880];notes.forEach((hz,i)=>{const o=audioContext.createOscillator(),gain=audioContext.createGain(),at=audioContext.currentTime+i*.075;o.type='sine';o.frequency.value=hz;gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(.035,at+.01);gain.gain.exponentialRampToValueAtTime(.0001,at+.14);o.connect(gain);gain.connect(audioContext.destination);o.start(at);o.stop(at+.16);});}catch{}}
// V37: confirmed English word -> uploaded clip -> original cheer -> applause.
const speechDeadline=(promise,ms)=>{let timer;return Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Audio effect timeout')),ms)})]).finally(()=>clearTimeout(timer));};
let speechQueue=[],speakingEpoch=null,speechEpoch=0,activeSpeechKind=null,onlineVoice=null,effectSource=null;
try{if(window.WMMicrosoftVoice)onlineVoice=new WMMicrosoftVoice($('match-audio'),{standardEnglish:!!T});}catch{}
const cueFiles={excellent:'wm-cheer-excellent.mp3',amazing:'wm-cheer-amazing.mp3',unbelievable:'wm-cheer-unbelievable.mp3',applause:'wm-match-kids-applause.mp3'},cueBuffers=new Map(),cueBytes=new Map();
for(const [name,file]of Object.entries(cueFiles))cueBytes.set(name,typeof fetch==='function'?fetch(file+'?v=36').then(r=>{if(!r.ok)throw Error('sound');return r.arrayBuffer();}).catch(()=>null):Promise.resolve(null));
async function playEffect(name,epoch){
 if(!store.effects||epoch!==speechEpoch)return;
 try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;audioContext??=new C();await speechDeadline(audioContext.resume(),1500);const bytes=await speechDeadline(cueBytes.get(name),1800);if(!bytes||epoch!==speechEpoch||!store.effects)return;let buffer=cueBuffers.get(name);if(!buffer){buffer=await speechDeadline(audioContext.decodeAudioData(bytes.slice(0)),1500);cueBuffers.set(name,buffer);}if(epoch!==speechEpoch||!store.effects)return;
 await new Promise(resolve=>{const source=audioContext.createBufferSource(),gain=audioContext.createGain();let finished=false,timer;const done=()=>{if(finished)return;finished=true;clearTimeout(timer);if(effectSource===source)effectSource=null;resolve();};source.buffer=buffer;gain.gain.value=name==='applause'?.7:.9;source.connect(gain);gain.connect(audioContext.destination);effectSource=source;source.onended=done;timer=setTimeout(()=>{try{source.stop();}catch{}done();},Math.ceil(buffer.duration*1000)+1500);source.start();});
 }catch{}
}
async function playLine(item,epoch){
 if(!store.pronunciation||epoch!==speechEpoch)return;
 // Lesson 3 tile, matched word and hint audio must use the exact visible text.
 if(item.audioId && (item.kind==='tile'||!(game.level===3 && item.kind==='word'))){
  // 老逻辑：有录音就播录音。新增词条可能没有登记录音，播不出来时回落到朗读，保证每张卡都能读。
  let played=false;
  try{played=await window.WMA1Audio?.play(item.audioId)===true;}catch{played=false;}
  if(played||epoch!==speechEpoch)return;
}
 try{if(!onlineVoice)throw Error('Microsoft voice unavailable');await onlineVoice.play(item.text,item.lang,item.kind==='cheer'?1:.88);}
 catch(e){if(epoch===speechEpoch&&['word','tile'].includes(item.kind)&&e?.name!=='AbortError')announce('Microsoft voice unavailable; tap the word to retry · 微软配音暂不可用，请再点单词重试');}
}
async function pumpSpeech(){
 const epoch=speechEpoch;if(speakingEpoch===epoch)return;speakingEpoch=epoch;
 try{while(speechQueue.length&&epoch===speechEpoch){const item=speechQueue.shift();activeSpeechKind=item.kind;if(item.kind==='recording'||item.kind==='applause')await playEffect(item.name,epoch);else {try{await speechDeadline(playLine(item,epoch),45000);}catch{if(epoch===speechEpoch){window.WMA1Audio?.stop();onlineVoice?.stop();}}}}}
 finally{if(speakingEpoch===epoch){activeSpeechKind=null;speakingEpoch=null;if(speechQueue.length)void pumpSpeech();}}
}
// A new click replaces stale card speech; complete articles are spoken once.
function tileSpeech(t){
 const item=entry(t.word);
 const title=WMMicrosoftVoice.speechText(t.lang==='en'&&cardContent(t).focus?item.en:tileDisplay(t)).replace(/（[^）]*）|\([^)]*\)/gu,'').trim();
 if(!title)return [];
 const isolated=t.lang==='en'&&['sound','letter'].includes(item.kind);
 return [{text:title,lang:/\p{Script=Han}/u.test(title)?'zh-CN':'en-GB',kind:'tile',...(isolated?{audioId:item.id}:{})}];
}
function enqueueTileParts(parts){
 if(!store.pronunciation)return;
 stopSpeech();
 speechQueue.push(...parts);void pumpSpeech();
}
function sayTile(t){enqueueTileParts(tileSpeech(t));}
function matchedSpeech(result,clicked){
 const pair=result.previous.filter(item=>result.ids.includes(item.id));
 const en=pair.find(item=>item.lang==='en'),zh=pair.find(item=>item.lang==='zh');
 if(en&&zh&&entry(en.word).pairType==='article'){
  const text=WMMicrosoftVoice.filledText(tileText(en),tileText(zh));
  return text?[{text,lang:'en-GB',kind:'word'}]:[];
 }
 return clicked?tileSpeech(clicked):[];
}
function matchedWord(result,clicked){
 if(store.pronunciation)enqueueTileParts(matchedSpeech(result,clicked));
}
function celebrate(text,large,bonus){
 // Keep every confirmed word and its celebration together; never interrupt speech.
 const items=[];
 if(store.effects)items.push({kind:'recording',name:large?'unbelievable':bonus===5?'amazing':'excellent'});
 if(store.pronunciation)items.push({text,lang:'en-GB',kind:'cheer'});
 if(large&&store.effects)items.push({kind:'applause',name:'applause'});
 speechQueue.push(...items);void pumpSpeech();
}
function stopSpeech(){window.WMA1Audio?.stop();speechEpoch++;speechQueue=[];try{onlineVoice?.stop();}catch{}stopApplause();}
function stopApplause(){try{effectSource?.stop();}catch{}effectSource=null;}
function stageRect(){return stage.getBoundingClientRect();}
function midpoint(rect,base){return {x:rect.left-base.left+rect.width/2,y:rect.top-base.top+rect.height/2};}
async function wordFlight(result,rects){
 // Both original tiles disappear in place. Only a non-review English word flies.
 const fading=result.ids.map(id=>motion(tileNodes.get(id),[{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.7)'}],{duration:180}));
 await Promise.all([result.assisted?null:window.WMMatchSentences?.match(result,rects),...fading]);
}
async function collideCards(cards){
 const reach=Math.max(18,stage.clientWidth*.07),touch=1;
 await Promise.all(cards.map((n,i)=>motion(n,[{transform:`translateX(${i?reach:-reach}px) rotate(${i?5:-5}deg)`},{transform:`translateX(${i?-touch:touch}px) rotate(0)`}],{duration:260,easing:'cubic-bezier(.5,0,1,.6)'})));
 const base=stageRect(),left=cards[0].getBoundingClientRect(),right=cards[1].getBoundingClientRect(),glow=el('div','collision-gold');glow.style.left=((left.left+left.width+right.left)/2-base.left)+'px';glow.style.top=((left.top+right.top)/2+(left.height+right.height)/4-base.top)+'px';
 for(let i=0;i<11;i++){const star=el('i','collision-star',i%3===0?'✧':'✦'),angle=i/11*Math.PI*2,d=8+(i*7%22);star.style.setProperty('--gx',Math.cos(angle)*d+'px');star.style.setProperty('--gy',Math.sin(angle)*d+'px');star.style.setProperty('--gs',i%3===0?'16px':'11px');glow.append(star);}effects.append(glow);setTimeout(()=>glow.remove(),2550);
 await Promise.all(cards.map((n,i)=>motion(n,[{transform:`translateX(${i?-touch:touch}px) scaleX(.94)`},{offset:.45,transform:`translateX(${i?7:-7}px) rotate(${i?2:-2}deg)`},{transform:'translateX(0) rotate(0) scaleX(1)'}],{duration:320})));
}
async function scoreFlight(result,rects){const base=stageRect(),start={x:rects.reduce((n,r)=>n+r.left+r.width/2,0)/2-base.left,y:rects.reduce((n,r)=>n+r.top+r.height/2,0)/2-base.top},end=midpoint($('game-score').getBoundingClientRect(),base);const text='+'+score(result.base)+(result.bonus?'  +'+score(result.bonus):'');const cls='flying-score'+(result.firstTarget?' target':'')+(result.bonus===5?' bonus5':result.bonus===10?' bonus10':'');const n=el('div',cls,text);n.style.left=start.x+'px';n.style.top=start.y+'px';effects.append(n);await motion(n,[{transform:'translate(-50%,-50%) scale(.7)',opacity:0},{offset:.12,transform:'translate(-50%,-65%) scale(1.08)',opacity:1},{offset:.72,transform:'translate(-50%,-95%) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${end.x-start.x}px),calc(-50% + ${end.y-start.y}px)) scale(.35)`,opacity:0}],{duration:1600});n.remove();}
function particles(x,y,n=15){const colors=['#fff4a0','#f59fd5','#a6f4ff','#f0cdff'];for(let i=0;i<n;i++){const dot=el('i','spark');dot.style.left=x+'px';dot.style.top=y+'px';dot.style.setProperty('--spark',colors[i%colors.length]);effects.append(dot);const a=i/n*Math.PI*2,d=35+(i*17%70);motion(dot,[{transform:'scale(.4)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d+40}px) rotate(${i*50}deg) scale(.5)`,opacity:0}],{duration:650+i%4*90}).then(()=>dot.remove());}}
function cheer(result){if(!result.bonus||result.combo===10)return;effects.querySelector('.combo-cheer')?.remove();const large=result.bonus===10,count=game.s.combo,spoken=({3:'Three',5:'Five',10:'Ten'})[count]||String(count),english=large?spoken+' in a row! Amazing!':result.bonus===5?spoken+' in a row! Amazing!':'Wow! '+spoken.toLowerCase()+' in a row!',zh=large?'势不可挡！':result.bonus===5?'太厉害了！':'真棒！';const n=el('div','combo-cheer',english);n.append(el('small','',zh));effects.append(n);motion(n,[{transform:'scale(.55)',opacity:0},{offset:.2,transform:'scale(1.08)',opacity:1},{offset:.7,transform:'scale(1)',opacity:1},{transform:'translateY(-20px) scale(1.02)',opacity:0}],{duration:1650}).then(()=>n.remove());particles(stage.clientWidth*.5,stage.clientHeight*.32,large?28:result.bonus===5?20:9);if(large){for(const side of ['girl','boy']){const s=el('div','kid-cheer '+side,'★ ✦ ★');effects.append(s);motion(s,[{transform:'translateY(6px) scale(.6)',opacity:0},{offset:.3,transform:'translateY(-7px) scale(1.15)',opacity:1},{offset:.7,transform:'translateY(-2px) scale(1)',opacity:1},{transform:'translateY(-15px)',opacity:0}],{duration:1100}).then(()=>s.remove());}tone('win');}else tone('combo');celebrate(english,large,result.bonus);}
async function tap(id){if(T&&!T.valid())return;const t=game.s.board.find(x=>x.id===id);if(!t||dialogOpen||game.s.finished)return;if(locked){sayTile(t);return;}clearHint();helpTitle();message(t.lang==='en'?tileText(t):'',t.lang==='zh'?tileText(t):'');const old=capture(),previousCards=game.s.board.slice(),result=game.select(id);if(result.kind!=='match')sayTile(t);if(T&&result.kind==='wrong')for(const w of result.reviewWords)T.star(trainingWordId(w));if(result.kind==='selected'){renderBoard();return;}if(result.kind==='wrong')for(const word of result.reviewWords)scheduleCross(game.level,word,game.s.reviewItems[word]);else clearCross(result);try{if(result.kind==='wrong'){const cards=result.ids.map(id=>previousCards.find(card=>card.id===id)).filter(Boolean).map(card=>({wordId:card.word,side:card.lang,text:tileText(card)}));for(const word of result.reviewWords)window.WMErrorLedger?.recordMatch(game.level,game.item(word),'wrong',{wordId:word,cards});}}catch{}save();if(result.kind==='wrong'){let favoritesFailed=false;try{WMStudyTools.matchFavorites(result.reviewWords.filter(word=>game.item(word).kind==='word').map(word=>({en:game.item(word).en,zh:game.item(word).match||entry(word).zh})),game.plan.group||game.plan.stage||'kindergarten',DATA.courseId)}catch{favoritesFailed=true}locked=true;const refill=renderBoard(null,{newIds:result.newIds});renderNumbers();tone('wrong');announce('Try again · 配对错误，连消重新计算'+(favoritesFailed?' · Favorites not saved，收藏未保存，请重试':''));await Promise.all(result.ids.map(id=>motion(tileNodes.get(id),[{transform:'translateX(0)'},{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'translateX(-3px)'},{transform:'translateX(0)'}],{duration:280})));await refill;locked=false;return;}
if(result.kind!=='match')return;const matched=game.item(result.word);const fresh=!result.assisted&&T?.mark(trainingWordId(result.word));if(!result.assisted){try{if(matched?.pairType)window.WMErrorLedger?.recordMatch(game.level,matched,'correct',{wordId:result.word});}catch{}if(!T&&matched?.kind==='word'&&matched.pairType==='meaning')window.WMLearningStats?.recordWord('match',matched.en);}locked=true;const token=session;const rects=result.ids.map(id=>{const r=tileNodes.get(id).getBoundingClientRect(),t=result.previous.find(t=>t.id===id);return {left:r.left,top:r.top,width:r.width,height:r.height,lang:t.lang};});result.ids.forEach(id=>{const n=tileNodes.get(id);n.classList.remove('selected');if(result.firstTarget)n.style.opacity='.12';});tone('match');matchedWord(result,t);cheer(result);void pumpSpeech();void showcasePair(result.ids,rects,result.ids.map(id=>result.previous.find(x=>x.id===id)));const scoreAnimation=T||result.assisted?Promise.resolve():scoreFlight(result,rects);await wordFlight(result,rects);if(token!==session)return;save();renderTargets();await renderBoard(old,{newIds:result.newIds});await scoreAnimation;if(token!==session)return;renderNumbers();locked=false;announce(result.assisted?'Hint-assisted · 提示配对，待独立复习':'Matched · 配对成功'+' +'+(T?Number(fresh):score(result.base+result.bonus)));if(result.finished)showFinish(false,true);else if(!game.availablePairs())await doNewBatch(true);}
function closeDialog(){if(game.s.finished&&$('dialog').dataset.kind==='finish')return;$('dialog').hidden=true;dialogOpen=false;lastFocus?.focus?.({preventScroll:true});}
function openDialog(title,kind){if(kind!=='finish')stopSpeech();lastFocus=document.activeElement;dialogOpen=true;$('dialog-title').textContent=title;$('dialog-content').replaceChildren();$('dialog').dataset.kind=kind;$('dialog').hidden=false;$('close-dialog').hidden=kind==='finish';$('close-dialog').focus?.({preventScroll:true});return $('dialog-content');}
function chooseLevel(){if(T)return T.map(game.level);
 if(locked)return;
 const host=openDialog('Choose a level · 选择关卡','levels'),grid=el('div','level-grid');
 for(const i of lessonOrder.filter(level=>level!==201)){
  const label=displayLabel(i),topic=levelTopic(i),done=levelCompleted(i),current=i===game.level;
  const b=btn(undefined,()=>{load(i);},'match-level-choice');
  b.dataset.preserveCourseLabel='true';b.dataset.completed=String(done);
  b.classList.toggle('current',current);
  if(current)b.setAttribute('aria-current','true');
  const line=el('span','match-level-name',label);
  if(done){const tick=el('span','match-level-check','✓');tick.setAttribute('aria-hidden','true');line.append(tick);}
  b.append(line,el('span','match-level-topic',topic));
  b.setAttribute('aria-label',label+'，'+topic+(done?'，已完成':''));
  b.title=topic;
  grid.append(b);
 }
 host.append(grid);
}
function setMatchAudio(key,value){
 if(!['pronunciation','effects'].includes(key)||typeof value!=='boolean')return;
 store[key]=value;if(!store[key]&&key==='pronunciation')stopSpeech();if(!store[key]&&key==='effects'){speechQueue=speechQueue.filter(x=>!['recording','applause'].includes(x.kind));stopApplause();}
 save()
}
window.GoldyMatchAudio=Object.freeze({
 read:()=>({pronunciation:!!store.pronunciation,effects:!!store.effects}),
 set:setMatchAudio
});
function settings(){if(locked)return;const host=openDialog('Settings · 设置','settings');for(const [key,en,zh]of [['pronunciation','Pronunciation','单词朗读'],['effects','Sound effects','游戏音效']]){const row=el('div','setting-row');row.append(el('span','',en+' · '+zh));const b=btn(store[key]?'On 开':'Off 关',()=>{setMatchAudio(key,!store[key]);b.textContent=store[key]?'On 开':'Off 关';b.setAttribute('aria-pressed',String(store[key]));});b.setAttribute('aria-pressed',String(store[key]));row.append(b);host.append(row);}const total=el('p','','Total game points · 累计游戏积分：'+score(store.total)),best=el('p','','Best combo · 最高连消：'+store.bestCombo);total.style.fontSize=best.style.fontSize='14px';host.append(total,best);}
function showFinish(revisited=false,actualCompletion=false){if(T){
 T.numbers(game.level);
 if(!actualCompletion){T.map(game.level);return}
 tone('win');celebrate('Wow! Well done! Level complete!',true,10);
 T.finish(game.level,trainingUnlockAtStart<=game.level&&T.unlocked(game.level+1));return
 }
 const stars=Engine.stars(game.s.bestCombo),host=openDialog(nextLevel(game.level)&&game.level%window.WMClassGroups?.classSize===0?'Learning Stage Complete · 学习阶段完成':'Level Complete! · 本关完成','finish'),summary=el('div','finish-compact'),top=el('div','finish-top'),title=el('div','finish-copy'),headline=el('div','finish-headline');
 headline.append(el('span','victory','✌️'),el('strong','',revisited?'本关已完成 · Level Complete':'Level Complete!'),el('span','party-poppers','🎉'.repeat(stars)));title.append(headline,el('small','','本级全部词已完成 · Board Cleared'));const metric=el('div','finish-metric');metric.append(el('strong','',score(game.s.score)),el('small','','得分 · 最高连消 '+game.s.bestCombo));top.append(title,metric);
 const actions=el('div','finish-actions');if(nextLevel(game.level))actions.append(btn('Next 下一关 ›',()=>load(nextLevel(game.level)),'finish-next'));const practiceButton=btn('Classroom Practice 课堂练习',()=>{const part=splitPart(game.level);location.href=window.WMNounCourseNav?.trainingHref('assessment',part?6:game.level,part)||'sentence-game.html?level='+game.level+'#a1-assessment';});practiceButton.dataset.preserveCourseLabel='true';actions.append(practiceButton,btn('Replay 重玩',()=>load(game.level,true)),btn('Home 首页',()=>{location.href='index.html';}));
 const fireworks=el('div','finish-fireworks');fireworks.setAttribute('aria-hidden','true');for(let j=0;j<3;j++){const burst=el('span','finish-burst');burst.style.setProperty('--burst-x',[15,50,85][j]+'%');burst.style.setProperty('--burst-y',[22,7,26][j]+'px');for(let i=0;i<10;i++){const ray=el('i');ray.style.setProperty('--angle',i*36+'deg');ray.style.setProperty('--delay',j*.15+'s');burst.append(ray);}fireworks.append(burst);}
 summary.append(fireworks,top,actions);for(const cls of ['left','top','right']){const star=el('span','finish-bling '+cls,'✦');star.setAttribute('aria-hidden','true');summary.append(star);}summary.setAttribute('aria-label',stars+'星通关');host.append(summary);actions.querySelector('button')?.focus({preventScroll:true});
}
function load(level,restart=false){
 if(T&&(!T.valid()||!T.unlocked(level)))return;
 if(T)trainingUnlockAtStart=T.maxUnlocked();
 if(!T)window.WMLastSelection?.save({level,legacyNouns:level===6?'1':null});
 session++;stopSpeech();stopApplause();if(game)save();
 const previousRound=store.rounds[level];
 const savedComplete=store.completedRounds[level]||(previousRound?.finished?previousRound:null);
 const hasNewReview=Object.keys(store.crossReviews[level]||{}).length>0;
 const official=DATA.levels.find(p=>p.level===level)?.sourceWordIds||[];
 const needsAdded=!!savedComplete?.finished&&Array.isArray(savedComplete.levelWords)&&official.some(id=>!savedComplete.levelWords.includes(id));
 const revisited=!needsAdded&&!restart&&!hasNewReview&&!store.replaying[level]&&(([1001,1002].includes(level)||window.WMPartsArticlesMatchOccurrences?.[level]?.length||splitPart(level)||(level===6&&window.WMNounTrainingData?.[6]))?levelCompleted(level):(!!savedComplete||store.completed[level]===true));
 let prior=restart||(hasNewReview&&previousRound?.finished)?null:revisited?savedComplete:previousRound;
 if(!restart&&needsAdded&&(!previousRound||previousRound.finished)){
   prior={...savedComplete,finished:false,batchFormat:0,completedAt:null};store.replaying[level]=true;
 }
 // Preserve the old round in place; transfer only proven completed cards with identical IDs.
 if(level===6006&&!restart&&!prior){const old=store.rounds[6]||store.completedRounds[6];if(old?.schema===6427&&old.courseId===DATA.courseId&&Array.isArray(old.done)&&Array.isArray(old.levelWords)){
  const pending=new Set([...(old.reviewPending||[]),...(old.reviewQueue||[]),...Object.keys(old.reviewItems||{})]);const done=old.done.filter(id=>official.includes(id)&&old.levelWords.includes(id)&&!pending.has(id));
  prior={...old,level:6006,levelWords:official,done,pairs:done.length,finished:false,batchFormat:0,score:0,completedAt:null,board:[],queue:[],reviewOut:[],reviewPending:[],reviewQueue:[],reviewItems:{},incomingItems:{},incomingReviews:[],ratingEligible:false};}}
 const review=completedReview(level);
 game=new Engine(DATA,{level,snapshot:prior,seed:Date.now()+level*421,reviews:review?.words,reviewMeanings:review?.meanings,reviewItems:review?.items});
 if(restart||(hasNewReview&&previousRound?.finished))store.replaying[level]=true;
 if(revisited&&!game.s.finished){
  // A previous build could overwrite the round after saving the completion flag.
  Object.assign(game.s,{board:[],queue:[],reviewQueue:[],reviewPending:[],done:game.s.levelWords.slice(),
   pairs:game.s.levelWords.length,finished:true,score:0,bestCombo:store.bestCombo,completedAt:null});
 }
 accountedScore=game.s.score;
 locked=true;dialogOpen=false;$('dialog').hidden=true;$('close-dialog').hidden=false;
 effects.replaceChildren();pairShowcase.replaceChildren();tileNodes.clear();board.replaceChildren();
 renderTargets();renderNumbers();helpTitle(false);showRules(0);
 window.WMMatchSentences?.init(game,text=>{stopSpeech();if(store.pronunciation){
  speechQueue.push({text,lang:'en-GB',kind:'sentence',audioId:game.plan.lessons.find(row=>row.en===text)?.id});void pumpSpeech();
 }});
 save();
 try{
  const u=new URL(location.href);
  u.searchParams.set('level',game.level);u.searchParams.delete('from');u.searchParams.delete('choose');
  history.replaceState(null,'',u.pathname+u.search);
 }catch{}
 window.WMGuardianRound={engine:game};
 if(game.s.finished){locked=false;showFinish(revisited);return;}
 const round=session;
 const savedBoard=Array.isArray(prior?.board)&&prior.board.length>0;
 // Resizing or reopening a persisted round must not animate or redeal saved cards.
 void renderBoard(null,{initial:!savedBoard}).then(()=>{
  if(round!==session)return;
  locked=false;
  if(!savedBoard&&!game.s.finished&&!game.availablePairs())void doNewBatch(true);
 });
 window.dispatchEvent(new CustomEvent('wm-match-round-start'));
}
$('hint').onclick=async()=>{if(T&&!T.valid())return;if(locked||dialogOpen||game.s.finished)return;clearHint();const pair=game.useHint();if(!pair.length){await doNewBatch(true);return;}const hintedWord=game.s.board.find(t=>pair.includes(t.id)&&t.lang==='en');if(hintedWord){const word=hintedWord.word,item=game.item(word),cards=pair.map(id=>game.s.board.find(t=>t.id===id)).filter(Boolean).map(card=>({wordId:card.word,side:card.lang,text:tileText(card)}));if(T)T.star(trainingWordId(word));if(item.kind==='word')try{window.WMStudyTools?.matchFavorites([{en:item.en,zh:item.match||entry(word).zh}],game.plan.group||game.plan.stage||'kindergarten',DATA.courseId)}catch{}scheduleCross(game.level,word,game.s.reviewItems[word]);try{window.WMErrorLedger?.recordMatch(game.level,item,'hint',{wordId:word,cards});}catch{}}save();renderNumbers();if(!T)hintCostEffect();for(const id of pair)tileNodes.get(id)?.classList.add('hinted');
 const selected=pair.map(id=>game.s.board.find(t=>t.id===id)).filter(Boolean);
 const english=selected.find(t=>t.lang==='en'),chinese=selected.find(t=>t.lang==='zh');
 if(english&&chinese&&store.pronunciation){enqueueTileParts([...tileSpeech(english),...tileSpeech(chinese)]);}
 announce('The highlighted blocks form a pair · 发光的两个词块可以配对');};async function doNewBatch(automatic=false){
 if(T&&!T.valid())return;
 if(locked||dialogOpen||game.s.finished)return;
 if(!automatic&&!game.s.queue.length){
  announce('No cards waiting · 暂无待发卡片，请继续配对');
  return;
 }
 const round=session;
 locked=true;
 clearHint();
 game.newBatch();
 save();
 helpTitle();
 message('','');
 await renderBoard(null,{initial:true});
 if(round!==session)return;
 if(!game.availablePairs()){
  const newIds=game.recoverPair();
  if(newIds.length){
   save();
   await renderBoard(null,{newIds});
   if(round!==session)return;
  }
 }
 locked=false;
 tone('match');
 announce(automatic?'No pair: changed batch automatically · 当前无配对，已自动换一批':'New batch dealt · 已从待发队列换入卡片');
}
$('shuffle').onclick=()=>doNewBatch(false);$('howto-prev').onclick=()=>showRules(rulePage-1);$('howto-next').onclick=()=>showRules(rulePage+1);$('choose-level').onclick=chooseLevel;$('settings').onclick=settings;window.addEventListener('wm-match-sentence-selection',save);$('close-dialog').onclick=closeDialog;$('dialog').onclick=e=>{if(e.target===$('dialog'))closeDialog();};$('dialog').addEventListener('keydown',e=>{if(e.key==='Escape')closeDialog();if(e.key==='Tab'){const list=[...$('dialog').querySelectorAll('button,a,input')].filter(n=>!n.hidden&&!n.disabled),first=list[0],last=list[list.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});let pendingFit=0;
function scheduleCardFit(){
 if(!game||pendingFit)return;
 pendingFit=requestAnimationFrame(()=>{pendingFit=0;if(game){renderBoard();layoutTargets();}});
}
const resizeObserver=window.ResizeObserver?new ResizeObserver(scheduleCardFit):null;
resizeObserver?.observe(board);
window.addEventListener('resize',scheduleCardFit,{passive:true});
document.fonts?.ready.then(scheduleCardFit);window.addEventListener('pagehide',()=>{session++;save();stopSpeech();stopApplause();resizeObserver?.disconnect();if(pendingFit){cancelAnimationFrame(pendingFit);pendingFit=0;}});window.addEventListener('pageshow',e=>{if(e.persisted){resizeObserver?.observe(board);scheduleCardFit();}});document.addEventListener('visibilitychange',()=>{if(document.hidden){stopSpeech();stopApplause();}});load(initial);T?.init(()=>game.level,n=>load(n,!!store.completed[n]));

let invalidated=false;
function invalidateMatch(){if((!window.GoldyLearningSync?.identityReady?.()||(T&&!T.valid()))&&!invalidated){invalidated=true;session++;locked=true;stopSpeech();stopApplause();if(T){T.invalidate();$('dialog').hidden=true;pairShowcase.replaceChildren();effects.replaceChildren();board.replaceChildren();}}}
for(const event of ['goldy-learning-identity-ready','goldy-learning-sync-status','goldy:account-state','pageshow'])window.addEventListener(event,invalidateMatch);
return true;

}
if(!barrier){boot();return;}
const hint=document.createElement('p');hint.setAttribute('role','status');hint.style.cssText='text-align:center;padding:18px 12px;color:inherit;';pane.before(hint);
let started=false,revoked=false,gateApplied=false,oldAria=null;
const privacyStyle=document.createElement('style');privacyStyle.textContent='[data-goldy-learning-pending],[data-goldy-learning-pending] *{visibility:hidden!important;pointer-events:none!important}';document.head.append(privacyStyle);
function settle(){
 const ready=window.GoldyLearningSync?.identityReady?.()===true;
 if(ready&&revoked){location.reload();return;}
 if(!ready||(started&&window.T10&&!window.T10.valid())){
  if(started&&window.T10){revoked=true;window.T10.invalidate();}
  if(!gateApplied){gateApplied=true;oldAria=pane.getAttribute('aria-hidden');pane.setAttribute('data-goldy-learning-pending','1');pane.setAttribute('aria-hidden','true');}hint.hidden=false;
  const status=window.GoldyLearningSync?.state?.();hint.textContent=['error','offline','config-error'].includes(status)?'账户恢复暂不可用，原记录保留，请刷新重试。 · Account restoration unavailable; local data retained. Refresh to retry.':'正在恢复账户… · Restoring account…';
  return;
 }
 if(revoked){location.reload();return;}
 if(!started){started=boot()!==false;if(!started){if(!gateApplied){gateApplied=true;oldAria=pane.getAttribute('aria-hidden');pane.setAttribute('aria-hidden','true');pane.setAttribute('data-goldy-learning-pending','1');}hint.hidden=false;hint.textContent='训练记录暂不可用，原记录保留，请刷新。 · Training record unavailable; refresh to retry.';return;}}
 if(gateApplied){gateApplied=false;pane.removeAttribute('data-goldy-learning-pending');if(oldAria===null)pane.removeAttribute('aria-hidden');else pane.setAttribute('aria-hidden',oldAria);}
 hint.hidden=true;
}
window.addEventListener('goldy-learning-identity-ready',settle);
window.addEventListener('goldy-learning-sync-status',settle);
window.addEventListener('goldy:account-state',settle);
window.addEventListener('pageshow',settle);
settle();
})();


