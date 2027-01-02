{const initWalkman=async()=>{'use strict';const live=()=>!window.GoldyStudyIdentity||window.GoldyStudyIdentity.active();const $=id=>document.getElementById(id),C=WMWalkman,KEY='wm-shared-stage-library-v6430',saved=C.read(KEY,{}),names={word:['听单词','Words'],phrase:['听词组','Phrases'],sentence:['听短句','Sentences'],passage:['听短文','Passages']};const params=new URLSearchParams(location.search);let type=params.get('type')||(params.get('level')==='3'?'word':params.has('level')?saved.type:'word')||'word';if(!C.types.includes(type))type='word';let catalog,book=null,index=0,running=false,paused=false,segmentActive=false,generation=0,loadGeneration=0,loading=false,deadline=0,timer,favoritesOnly=false;const voice=new WMMicrosoftVoice($('audio'));const studyStore=new WMStudyTools.Store('listening',WMA1Lesson.id);
let reviewScope=[];
const filters=saved.filters||{};
const lib=window.WMStageLibrary;
if(lib.scopedPart&&lib.scope!=='6:6')type='word';
const lessonScope=lib.scope==='all'?':all':lib.scopedPart?':noun-'+lib.scope:lib.number>1?':lesson-'+lib.number:'';
const progressCategory=()=>lib.byId[$('category').value]?.progressId||$('category').value;
const filterKey=()=>progressCategory()+lessonScope+':'+type;
function restoreFilter(){favoritesOnly=filters[filterKey()]===true}
voice.isUserPaused=()=>paused;
let transcript=null;
let activeReviewModule=null;
const passageHost=document.createElement('div');
const lessonSource=document.createElement('small');lessonSource.className='study-lesson-source';lessonSource.hidden=true;
$('english').after(lessonSource);lessonSource.after(passageHost);

let shownItem, meaningVisible=false, wordMeaningVisible=false;
const meaningButton=document.createElement('button');
meaningButton.type='button';
const progressActions=document.createElement('span');
progressActions.className='study-progress-actions';
$('position').after(progressActions);
const topPlay=document.createElement('button');
const bottomMeaning=document.createElement('button');
topPlay.type=bottomMeaning.type='button';
topPlay.onclick=play;
bottomMeaning.onclick=()=>meaningButton.click();
progressActions.append(topPlay,meaningButton);
const playbackRow=$('play').parentElement;
playbackRow.classList.add('study-shared-playback');
playbackRow.append(bottomMeaning);
meaningButton.onclick=()=>{
 meaningVisible=!meaningVisible;
 if(type==='word')wordMeaningVisible=meaningVisible;
 showMeaning();
};
function showMeaning(){
 $('chinese').hidden=!!transcript||!meaningVisible;
 transcript?.showMeanings(meaningVisible);
 syncMeaningButtons();
}
function syncMeaningButtons(){
 for(const button of [meaningButton,bottomMeaning]){
  button.hidden=!!transcript?.alwaysBilingual;
  button.toggleAttribute('data-review-hidden',button.hidden);
  if(button.hidden)button.style.setProperty('display','none','important');
  else button.style.removeProperty('display');
  button.setAttribute('aria-expanded',String(meaningVisible));
  WMStudyIcons.set(button,'eye',meaningVisible?'Hide meaning':'Show meaning');
 }
}
function refreshWordQueue(){
 if(type!=='word'||!book)return false;
 const current=book.items[index],identity=current&&studyStore.key(type,current),oldLength=book.items.length;
 const next=favoritesOnly?reviewQueue():studyStore.remaining(type,book.allItems);
 const found=identity?next.findIndex(x=>studyStore.key(type,x)===identity):-1;
 const changed=next.length!==oldLength||next.some((x,i)=>studyStore.key(type,x)!==studyStore.key(type,book.items[i]));
 if(changed){book.items=next;book.allLearned=!next.length;index=found>=0?found:Math.min(index,Math.max(0,next.length-1));progress[progressKey()]=index;}
 return changed&&!!current&&found<0;
}
function reviewQueue(){return studyStore.remaining(type,reviewScope,true)}
async function selectQueue(only,target,scope){
 if(scope&&scope!==lib.scope){lib.openScope(scope,$('category').value,type,{review:only,target});return}
 filters[filterKey()]=favoritesOnly=only;
 if(!only){await listBooks(book?.id);return}
 await listBooks(book?.id,{review:true,target});
}
function openStudyList(kind){
 stop();
 WMStudyTools.listDialog({store:studyStore,type,items:scopeItems(),kind,...(lib.listScope?.($('category').value,type,favoritesOnly)||{}),
  onChanged(){
   if(book){book.items=favoritesOnly?reviewQueue():studyStore.remaining(type,book.allItems);index=Math.min(index,Math.max(0,book.items.length-1))}
   show();
  },
  onAll(scope){void selectQueue(kind==='favorites',null,scope)},
  onReview(target,scope){void selectQueue(true,target,scope)}
 });
}
const learnedSplit=WMStudyTools.splitControl($('learned'),()=>openStudyList('learned')),favoriteSplit=WMStudyTools.splitControl($('favorite'),()=>openStudyList('favorites'));
const header=document.createElement('header');header.className='wm-listening-header';const heading=document.querySelector('main>h1'),back=document.querySelector('main>a'),categoryRow=document.querySelector('.study-category-row');back.before(header);header.append(back,heading,categoryRow);back.textContent='‹';back.setAttribute('aria-label','Back to My');categoryRow.classList.add('wm-header-category');$('stats').hidden=true;$('audio').removeAttribute('controls');$('audio').hidden=true;
function transport(){const full=running&&!paused&&!activeReviewModule;WMStudyIcons.set($('prev'),'previous','Previous');WMStudyIcons.set($('next'),'next','Next');WMStudyIcons.set($('play'),full?'pause':'play',full?'Pause':'Play');WMStudyIcons.set(topPlay,full?'pause':'speaker',full?'Pause':'Play full passage');
 for(const control of passageHost.querySelectorAll('[data-review-audio]')){const selected=running&&control.dataset.reviewAudio===activeReviewModule;WMStudyIcons.set(control,selected&&!paused?'pause':'speaker',selected&&!paused?'Pause section':'Play section');control.setAttribute('aria-pressed',String(selected&&!paused));}}


let lessonView=null, lessonHost=null;
const passageParts=['.study-content','.settings','.note'];
function syncLessonView(){
 if(!lessonHost)return;
 const inRoots=type==='passage'&&window.WMStageLibrary.byId[$('category').value]?.stage==='kindergarten';
 if(inRoots&&!lessonView){
  stop();
  const passages=window.WMStageLibrary.passages.filter(p=>p.stage==='kindergarten');
  lessonHost.hidden=false;
  for(const selector of passageParts)document.querySelector(selector)?.setAttribute('hidden','');
  lessonView=window.WMListeningLessons.mount(lessonHost,{passages});
 }else if(!inRoots&&lessonView){
  lessonView.destroy();
  lessonView=null;
  lessonHost.hidden=true;
  for(const selector of passageParts)document.querySelector(selector)?.removeAttribute('hidden');
 }
}
function setupLessons(){
 if(!window.WMListeningLessons)return;
 lessonHost=document.createElement('section');
 lessonHost.className='wm-listening-lessons';
 lessonHost.hidden=true;
 document.querySelector('.study-content').before(lessonHost);
 syncLessonView();
}

function progressKey(){return favoritesOnly?'favorites:'+type+':'+progressCategory()+lessonScope:book.id}
function scopeItems(){const list=(catalog?.books||[]).filter(b=>b.type===type&&b.category===$('category').value).flatMap(b=>b.items||[]);return favoritesOnly&&reviewScope.length?reviewScope:list.length?list:book?.allItems||[]}

const progress=saved.progress||{},stats=saved.stats||{plays:0,wordPlays:0,uniqueWords:{}};stats.uniqueWords??={};
function persist(){if(!live())return;try{C.write(KEY,{type,category:$('category').value,bookId:book?.id,progress,stats,filters,repeat:$('repeat').value,speed:saved.speed||1,loop:$('loop').value,spell:$('spell').value})}catch{$('status').textContent='进度保存失败，请检查浏览器存储空间'}}
function stop(){activeReviewModule=null;running=false;paused=false;segmentActive=false;generation++;voice.stop();transport()}
function counts(){$('stats').textContent='Learned words · 已学会单词：'+WMStudyTools.learnedWords('listening').size}
function findPassage(item){
 return window.WMA1Lesson2?.passages.find(row=>row.id===item?.id)||window.WMA1Passages?.find(row=>row.id===item?.id)||window.WMMiniLessons?.passages().find(row=>row.id===item?.id);
}
function updatePassage(item){
 if(item===shownItem)return;
 shownItem=item;
 meaningVisible=type==='word'&&wordMeaningVisible;
 if(transcript) {
  passageHost.replaceChildren();
  transcript=null;
 }
 const passage=type==='passage'&&findPassage(item);
 if(passage&&window.WMA1PassagePractice){
  transcript=WMA1PassagePractice.buildTranscript(passage,id=>playReviewModule(passage,id));
  passageHost.append(transcript.element);
 }
}
function show(){if(!live())return;const current=book?.items?.[index];if(current)window.WMVoiceInventory?.prioritize((type==='passage'&&findPassage(current)?.reviewAudio?.filter(part=>part.text))||[{text:current.en,locale:'en-GB'},{text:current.zh,locale:'zh-CN'}],true);transport();for(const opt of $('category').options){const c=catalog?.categories?.find(c=>c.id===opt.value);if(c)opt.textContent=c.zh}$('category').title=$('category').selectedOptions[0]?.textContent||'Category';const x=book?.items[index],source=type==='word'&&x?lib.lessonLabel?.(x):'';lessonSource.textContent=source||'';lessonSource.hidden=!source;updatePassage(x);meaningButton.disabled=bottomMeaning.disabled=topPlay.disabled=!x;if(!transcript)showMeaning();else { $('chinese').hidden=true; syncMeaningButtons();} $('english').hidden=!!transcript;$('english').style.whiteSpace=type==='passage'?'pre-line':'';$('english').textContent=x?.en||(loading?'Loading · 正在加载':favoritesOnly?'No unlearned favorites · 暂无待练收藏':book?.allLearned?'All learned · 全部已学会':'No content · 暂无内容');$('chinese').textContent=x?.zh||'';$('book-title').textContent=book?(type==='passage'?book.titleEn:book.titleZh+' · '+(book.titleEn||'')):'';$('position').textContent=x?(index+1)+' / '+book.items.length:book?'0 / 0':'';const totals=studyStore.counts(type,scopeItems());learnedSplit.update('❤️ Learned',totals.learned,!x,totals.historicalLearned||0);favoriteSplit.update((x&&studyStore.hasFavorite(type,x)?'⭐':'☆')+' Favorites',totals.favorites,!x,totals.historicalFavorites||0);$('favorite').setAttribute('aria-pressed',String(!!x&&studyStore.hasFavorite(type,x)));$('favorites-only').hidden=!favoritesOnly;$('favorites-only').textContent=type==='passage'?'All items':'All items · 普通练习';$('position').classList.toggle('is-favorites',favoritesOnly);$('position').setAttribute('aria-label',favoritesOnly?'Favorites · 收藏练习':'Regular practice · 普通练习');['play','prev','next','learned','favorite'].forEach(id=>$(id).disabled=!x);counts()}
function timeout(p,ms){return Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(Error('存储或加载超时，请重试')),ms))])}
async function readBook(entry){
 if(entry.items)return C.validate(entry);
 const response=await timeout(fetch(new URL(entry.url,new URL('content/walkman-catalog.json',location.href))),15000);
 if(!response.ok)throw Error('内容本加载失败 HTTP '+response.status);
 return C.validate(await response.json());
}
async function listBooks(prefer,{review=false,target}={}){if(!live())return;
 const scopedBooks=catalog.books.filter(b=>b.type===type&&b.category===$('category').value);
 const entries=[...new Map(scopedBooks.map(b=>[b.id,b])).values()];
 const selected=entries.find(b=>b.id===prefer)||entries[0];
 stop();
 const token=++loadGeneration;
 const group=type, reviewing=favoritesOnly;
 loading=!!selected;
 book=null;
 reviewScope=[];
 $('empty').hidden=!!selected;
 $('status').textContent='';
 show();
 if(!selected)return;
 try{
  const loaded=await readBook(selected);
  if(loaded.type!==group)throw Error('内容类型不匹配');
  const all=reviewing?await Promise.all(entries.map(entry=>entry===selected?loaded:readBook(entry))):[];
  if(!live()||token!==loadGeneration)return;
  reviewScope=all.flatMap(entry=>entry.items);
  const remaining=reviewing?reviewQueue():studyStore.remaining(group,loaded.items);
  book={...loaded,allItems:loaded.items,items:remaining,allLearned:loaded.items.length>0&&!remaining.length};
  const resume=Number(progress[progressKey()])||0;
  const position=target?remaining.findIndex(y=>studyStore.key(group,y)===studyStore.key(group,target)):review?0:resume;
  index=Math.max(0,Math.min(remaining.length-1,position));
  progress[progressKey()]=index;
  persist();
 }catch(error){
  if(!live()||token!==loadGeneration)return;
  $('status').textContent=error.message+' · 请重试 / Retry';
 }finally{
  if(live()&&token===loadGeneration){loading=false;show()}
 }
}
function rememberSelection(){window.WMLastSelection?.save({level:lib.scopedPart?'6':lib.scope,nounPart:lib.scopedPart?lib.scope.split(':')[1]:null,legacyNouns:params.get('legacyNouns'),stage:$('category').value,type});}
function tabs(){C.types.forEach(t=>{const b=document.createElement('button');const zh=document.createElement('span'),en=document.createElement('small');zh.className='type-zh';zh.textContent=names[t][0];en.textContent=names[t][1];b.append(en,zh);b.dataset.type=t;b.setAttribute('aria-pressed',String(t===type));b.onclick=()=>{if(lib.scopedPart&&lib.scope!=='6:6'&&t!=='word'){lib.openScope('6','kindergarten-1',t);return;}stop();type=t;rememberSelection();$('spell-setting').hidden=type!=='word';restoreFilter();syncLessonView();document.querySelectorAll('#types button').forEach((x,i)=>x.setAttribute('aria-pressed',String(C.types[i]===type)));listBooks();persist()};$('types').append(b)});window.WMPairedSkillTabs?.append({host:$('types'),skill:'listening',library:lib,stage:()=>$('category').value,stop})}
function audioParts(item){
 const passage=type==='passage'&&findPassage(item);
 if(passage?.reviewAudio)return passage.reviewAudio.map(({text,locale,src})=>({text,lang:locale,src}));
 if(passage)return passage.lines.flatMap(([en,zh])=>[
  ...en.split(/(\/[^/]+\/)/u).map(part=>part.trim()).filter(Boolean).map(segment=>{
   const sound=WMA1Lesson.sounds.find(x=>x.en===segment);
   return sound?{src:'audio/a1-lesson-1/'+sound.id+'.mp3'}:{text:segment,lang:'en-GB'};
  }),
  {text:zh,lang:'zh-CN'}
 ]);
 const parts=window.WMListeningLessons?.legacyAudio(item)||[{text:item.en,lang:'en-GB'},{text:item.zh,lang:'zh-CN'}];
 if(type!=='word'||$('spell').value!=='on')return parts;
 const characters=item.en.match(/[A-Za-z]/g)||[];
 return characters.length?[parts[0],{text:characters.map(letter=>letter.toUpperCase()).join(', '),lang:'en-GB'},...parts.slice(1)]:parts;
}
// Module playback uses the same voice, cancellation token and pause state as full playback.
async function playReviewModule(passage,id){if(!live())return;
 const parts=passage.reviewAudioModules?.[id];if(!parts?.length)return;
 if(activeReviewModule===id&&running){return play(true);}
 stop();activeReviewModule=id;running=true;const g=++generation;transport();
 try{voice.repeatAudio=new Map();for(const {text,locale,src} of parts){
  if(!running||g!==generation)return;
  segmentActive=false;$('status').textContent='Loading · 正在准备语音';
  await (src?voice.playFile.bind(voice,src):voice.play.bind(voice,text,locale))((window.WMGlobalSettings?.getReadingSpeed?.()??1),()=>{if(g!==generation)return;segmentActive=true;$('status').textContent='Playing · 正在播放';if(paused)$('audio').pause();});
 }if(g===generation){stop();$('status').textContent='Section finished · 本模块播放完成';}}
 catch(e){if(g===generation){stop();$('status').textContent=e.message+' · 请重试 / Retry';}}
}
async function play(moduleToggle=false){if(!live())return;if(activeReviewModule&&moduleToggle!==true)stop();if(running){paused=!paused;if(paused){$('audio').pause();transport();$('status').textContent='Paused · 已暂停'}else{
 if(segmentActive){
  const request=generation;
  $('audio').play().catch(e=>{if(request===generation){paused=true;$('status').textContent=e.message;transport()}});
 }
 $('status').textContent=segmentActive?'Playing · 正在播放':'Loading · 正在准备语音';
 transport();
}return}refreshWordQueue();if(!book?.items.length){show();return;}running=true;const g=++generation;transport();try{while(running&&g===generation){if(deadline&&Date.now()>=deadline){finishSleep();break}refreshWordQueue();if(!book.items.length){stop();show();break;}const x=book.items[index];voice.repeatAudio=new Map();for(let r=0;r<Number($('repeat').value)&&running&&g===generation;r++){for(const {text,lang:locale,src} of audioParts(x)){if(!running||g!==generation)return;segmentActive=false;$('status').textContent='Loading · 正在准备语音';await (src?voice.playFile.bind(voice,src):voice.play.bind(voice,text,locale))(window.WMGlobalSettings?.getReadingSpeed?.()||1,()=>{segmentActive=true;$('status').textContent='Playing · 正在播放';if(paused){$('audio').pause();$('status').textContent='Paused · 已暂停'}});if(!running||g!==generation)return}stats.plays++;if(type==='word'){stats.wordPlays++;stats.uniqueWords[book.id+':'+x.id]=true}persist();counts()}
if(!running||g!==generation)return;if($('loop').value!=='single'){if(index+1<book.items.length)index++;else if($('loop').value==='book')index=0;else{stop();$('status').textContent='List finished · 当前列表已播放完';break}}progress[progressKey()]=index;persist();show()}}catch(e){if(g===generation){stop();$('status').textContent=e.message+' · 请重试 / Retry'}}}
$('play').onclick=play;for(const [id,step] of [['prev',-1],['next',1]])$(id).onclick=()=>{stop();if(book?.items.length){index=(index+step+book.items.length)%book.items.length;progress[progressKey()]=index;persist();show()}};
$('learned').onclick=()=>{const item=book?.items[index];if(!item)return;try{studyStore.mark(type,item)}catch{$('status').textContent='Unable to save Learned · 未能保存，请重试';return}const resume=running&&!paused;stop();book.items=favoritesOnly?reviewQueue():studyStore.remaining(type,book.allItems);book.allLearned=!book.items.length;index=Math.min(index,Math.max(0,book.items.length-1));progress[progressKey()]=index;persist();show();$('status').textContent='❤️ Learned · This item will not appear again';if(resume&&book.items.length)void play()};
$('favorite').onclick=()=>{const item=book?.items[index];if(!item)return;let added;try{added=studyStore.toggle(type,item)}catch{$('status').textContent='Unable to save Favorites · 未能保存，请重试';return}if(favoritesOnly&&!added){const resume=running&&!paused;stop();book.items=reviewQueue();index=Math.min(index,Math.max(0,book.items.length-1));progress[progressKey()]=index;persist();show();if(resume&&book.items.length)void play()}else show()};
$('favorites-only').onclick=()=>void selectQueue(false);
 $('category').onchange=()=>{rememberSelection();restoreFilter();syncLessonView();void listBooks()};for(const id of ['repeat','loop']){$(id).value=saved[id]||$(id).value;$(id).onchange=persist}
const owner=window.GoldyStudyIdentity?.sessionOwner();const sleepKey=window.GoldyStudyIdentity?(owner?'goldy-listening-sleep-v2:'+owner:null):'goldy-listening-sleep-v1';
function rememberSleep(mins,until){if(!live()||!sleepKey)return;try{if(!until)sessionStorage.removeItem(sleepKey);else sessionStorage.setItem(sleepKey,JSON.stringify({mins,until}));}catch{}}
function finishSleep(){if(!live())return;clearTimeout(timer);deadline=0;rememberSleep(0,0);stop();lessonView?.stop();$('sleep').value='0';window.dispatchEvent(new Event('goldy-sleep-timer-change'));$('timer-status').textContent='Timer ended · 定时已停止';$('status').textContent='Timer ended · 定时已停止';}
function resumeSleep(until){clearTimeout(timer);deadline=until;if(!deadline){$('timer-status').textContent='Sleep timer off · 已取消定时';return;}if(deadline<=Date.now()){finishSleep();return;}timer=setTimeout(finishSleep,deadline-Date.now());$('timer-status').textContent='Stops at '+new Date(deadline).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})+' · 将在此时停止';}
function applySleep(){const mins=Number($('sleep').value),until=mins?Date.now()+mins*60000:0;rememberSleep(mins,until);resumeSleep(until);}
function restoreSleep(){if(!live()||!sleepKey)return;let savedTimer;try{savedTimer=JSON.parse(sessionStorage.getItem(sleepKey)||'null');}catch{}const valid=savedTimer&&Number.isFinite(savedTimer.until)&&Array.from($('sleep').options).some(o=>Number(o.value)===savedTimer.mins&&savedTimer.mins>0);if(!valid)return;$('sleep').value=String(savedTimer.mins);resumeSleep(savedTimer.until);window.dispatchEvent(new Event('goldy-sleep-timer-change'));}
$('spell').value=saved.spell==='on'?'on':'off';
$('spell-setting').hidden=type!=='word';
$('spell').onchange=persist;
$('sleep').onchange=applySleep;restoreSleep();
function syncWordQueue(){if(!live())return;if(type!=='word'||!book)return;const resume=running&&!paused;if(refreshWordQueue()){stop();show();if(resume&&book.items.length)void play();}else show();}
window.addEventListener('storage',event=>{if(!event.key||event.key===studyStore.learnedKey||event.key===studyStore.favoriteKey)syncWordQueue();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncWordQueue();if(deadline&&Date.now()>=deadline)finishSleep()});window.addEventListener('pagehide',()=>{persist();stop();lessonView?.stop()});window.addEventListener('pageshow',e=>{if(live()&&e.persisted){studyStore.refresh();listBooks(book?.id)}});
window.GoldyStudyIdentity?.onInvalidate(()=>{++loadGeneration;clearTimeout(timer);deadline=0;stop();voice.cancelNext?.();lessonView?.destroy();});try{catalog=window.WMKindergartenListening129;if(!catalog?.books?.length)throw Error('听力内容未加载，请刷新重试');
catalog.categories.forEach(c=>{const o=document.createElement('option');o.value=c.id;o.textContent=c.en+' · '+c.zh;$('category').append(o)});
tabs();const routeParams=new URLSearchParams(location.search);
const route=WMStageLibrary.resolve(routeParams.get('stage'),Number(routeParams.get('level')));
const group=route||WMStageLibrary.resolve(saved.category)||WMStageLibrary.resolve('kindergarten');
$('category').value=group.id;rememberSelection();
if(!lessonScope&&!saved.filters&&saved.favoritesOnly&&type===saved.type&&group.id===saved.category)filters[filterKey()]=true;
restoreFilter();
if(lib.scope==='all')favoritesOnly=false;
if(params.get('review')==='1')favoritesOnly=true;
WMA1LessonNumber($('category'),$('category').parentElement,()=>favoritesOnly);setupLessons();
await listBooks(saved.bookId,{target:favoritesOnly&&params.get('reviewWord')?{en:params.get('reviewWord')}:undefined});
}catch(e){$('status').textContent=e.message}show();};
if(window.GoldyStudyIdentity)window.GoldyStudyIdentity.run("controller",initWalkman);else initWalkman();
}
