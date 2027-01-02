/* V64.47 independent study: bookmarks, counts, English/Chinese dictation, guarded auto advance. */
{const initStudyController=()=>{'use strict';
const live=()=>!window.GoldyStudyIdentity||window.GoldyStudyIdentity.active();
const $=id=>document.getElementById(id),params=new URLSearchParams(location.search),skill=document.body.dataset.skill==='query'?params.get('skill'):document.body.dataset.skill;
const sharedLibrary=document.body.dataset.skill==='writing'&&window.WMGuidedWriting?WMGuidedWriting.enrichLibrary(window.WMStageLibrary):window.WMStageLibrary;
function withIntroWritingSentences(library){
 // Keep the source lesson, all other skills and the writing progress identity unchanged.
 const replacements=new Map([
  ['intro-sentence-brand-2',{en:'Choose the correct answer.',zh:'选择正确的答案。'}],
  ['intro-sentence-brand-3',{en:'Tap a card to hear the word.',zh:'点击卡片听单词的发音。'}]
 ]);
 const stages=library.stages.map(stage=>{
  if(!stage.sentence.some(row=>replacements.has(row.id)))return stage;
  return {...stage,sentence:stage.sentence.map(row=>replacements.has(row.id)
    ?{...row,...replacements.get(row.id),writingSourceEn:row.en}:row)};
 });
 return {...library,stages,byId:{...library.byId,...Object.fromEntries(stages.map(stage=>[stage.id,stage]))}};
}
const lib=skill==='writing'?withIntroWritingSentences(sharedLibrary):sharedLibrary;
if(!['listening','speaking','reading','writing'].includes(skill))throw Error('Unknown skill');
const KEY='wm-training-reading-position-v1::goldy-10k-v1',store=new GoldyTrainingReadingStore(),names={word:['Words','单词'],phrase:['Phrases','词组'],sentence:['Sentences','短句'],passage:['Passages','短文']};let saved={};try{saved=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch{}
const READING_SETTINGS_KEY='wm-training-reading-settings-v1::goldy-10k-v1';
function readReadingSettings(){try{return JSON.parse(localStorage.getItem(READING_SETTINGS_KEY)||'{}')||{}}catch{return {}}}
let readingRevealOpen=skill==='reading'&&readReadingSettings().readingRevealOpen===true;
function setReadingRevealOpen(open){
 if(skill!=='reading'||!live())return;
 readingRevealOpen=!!open;
 try{localStorage.setItem(READING_SETTINGS_KEY,JSON.stringify({...readReadingSettings(),readingRevealOpen,at:Date.now()}))}catch{}
}
const maxUnlocked=()=>GoldyTrainingAccess.maxUnlocked(GoldyTrainingAccess.currentFirst());
const requested=Number(params.get('level'));
const routedStage=(params.has('stage')||params.has('level'))?lib.resolve(params.get('stage'),requested):null;
const guidedStage=params.get('lesson')&&lib.stages.find(s=>s.passage.some(x=>x.guidedLesson===params.get('lesson')));
const directPTE=skill==='reading'&&params.get('from')==='journey'&&window.WMUnifiedCourseData?.units?.[requested-1]?.kind==='pte';
let stage=(guidedStage&&lib.byId[guidedStage.id])||(routedStage&&lib.byId[routedStage.id])||lib.byId[lib.resolve(saved.stage)?.id]||lib.stages[0],type=lib.types.includes(params.get('type'))?params.get('type'):directPTE?'sentence':requested===201?'word':(skill==='reading'||params.has('level'))&&lib.types.includes(saved.type)?saved.type:'word',favoritesOnly=false,index=0,epoch=0,locked=false,entryUI=null,revealed=false,usedShow=false,hadWrong=false,audioEpoch=0,advanceTimer=null,lessonView=null,passageView=null,usedManual=false,usedListen=false;
if(Number(stage.id)>maxUnlocked())stage=lib.byId[String(maxUnlocked())];type='word';
const filters=saved.filters||{};
const lessonScope=lib.scope==='all'?':all':lib.scopedPart?':noun-'+lib.scope:lib.number>1?':lesson-'+lib.number:'';
const progressStage=()=>stage.progressId||stage.id;
const filterKey=()=>progressStage()+lessonScope+':'+type;
if(!lessonScope&&!saved.filters&&saved.favoritesOnly&&stage.id===saved.stage&&type===saved.type)filters[filterKey()]=true;
favoritesOnly=params.get('review')==='1'||(lib.scope!=='all'&&filters[filterKey()]===true);
const indices=saved.indices||{},positions=saved.positions||{},voice=new WMMicrosoftVoice($('audio'),{standardEnglish:true}),norm=s=>String(s||'').toLowerCase().replace(/[’‘]/g,"'").replace(/[^\p{L}\p{N}'\s-]/gu,'').trim().replace(/\s+/g,' '),words=s=>s.match(/[A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*/g)||[],items=()=>store.remaining(type,favoritesOnly&&type==='word'?lib.allWords:stage[type],favoritesOnly),item=()=>items()[index],key=()=>progressStage()+lessonScope+':'+type+(favoritesOnly?':favorites':''),shuffle=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
document.title=skill[0].toUpperCase()+skill.slice(1)+' Practice · Goldy Magic English';
const context=document.querySelector('.context'),categoryLabel=context.querySelector('label');context.classList.add('study-category-row');categoryLabel.classList.add('study-category-label');for(const child of [...categoryLabel.childNodes])if(child.nodeType===3)child.remove();$('stage').setAttribute('aria-label','Learning stage');
const tools=document.createElement('div');tools.className='study-top-tools';const learnedButton=document.createElement('button'),favoriteButton=document.createElement('button');learnedButton.id='study-learned';favoriteButton.id='study-favorite';learnedButton.type=favoriteButton.type='button';context.before(tools);tools.append(learnedButton,favoriteButton,context);const categoryHost=document.querySelector('.header .total');if(categoryHost){categoryHost.classList.add('wm-header-category');categoryHost.replaceChildren(context)}
const itemRow=document.createElement('div');itemRow.className='study-progress-row';const countLabel=document.createElement('span'),filterButton=document.createElement('button');countLabel.id='study-item-count';filterButton.id='study-favorites-only';filterButton.type='button';const progressActions=document.createElement('span');progressActions.className='study-progress-actions';
const progressListen=document.createElement('button'),progressReveal=document.createElement('button');
progressListen.type=progressReveal.type='button';progressListen.onclick=listen;
progressReveal.onclick=()=>$('reveal').click();
progressActions.append(progressListen,progressReveal);
WMStudyIcons.set(progressListen,'speaker','Listen again');
itemRow.append(countLabel,filterButton);tools.after(itemRow);$('answer-progress').hidden=true;
const questionHost=document.querySelector('.question');
const actionRow=document.createElement('div');actionRow.className='study-entry-actions';const oldTools=$('listen').closest('.tools');actionRow.append($('listen'),$('reveal'));oldTools?.remove();document.querySelector('.question').after(actionRow);
const entrySkill=skill==='speaking'||skill==='writing';
const readingPlayback=skill==='reading'?createReadingPlayback():null;
let readingPlaying=false,readingPaused=false,readingSegmentActive=false,readingIntent='idle';
if(readingPlayback)voice.isUserPaused=()=>readingPaused;
function createReadingPlayback(){
 const row=document.createElement('div');
 row.className='controls study-shared-playback';
 const buttons={};
 for(const [id,icon,label,action] of [
  ['prev','previous','Previous',()=>navigate(-1)],
  ['play','play','Play',toggleReading],
  ['next','next','Next',()=>navigate(1)],
  ['reveal','eye','Show answer',()=>$('reveal').click()]
 ]){
  const button=document.createElement('button');button.type='button';button.onclick=action;
  WMStudyIcons.set(button,icon,label);buttons[id]=button;row.append(button);
 }
 return {row,...buttons};
}
function syncReadingPlayback(){
 if(!readingPlayback)return;
 WMStudyIcons.set(readingPlayback.play,readingPlaying&&!readingPaused?'pause':'play',readingPlaying&&!readingPaused?'Pause':'Play');
 const disabled=$('listen').disabled || !!passageView?.answered;
 readingPlayback.play.disabled=disabled;
 readingPlayback.prev.disabled=readingPlayback.next.disabled=!item();
 readingPlayback.reveal.disabled=$('reveal').disabled;
 readingPlayback.reveal.setAttribute('aria-expanded',String(revealed));
 const label=passageView?'meaning':'answer';
 WMStudyIcons.set(readingPlayback.reveal,'eye',(revealed?'Hide ':'Show ')+label);
}
function toggleReading(){
 if(!readingPlaying){void listen(true);return}
 const audio=$('audio');
 readingPaused=!readingPaused;readingIntent=readingPaused?'paused':'running';
 if(readingSegmentActive){
  if(readingPaused)audio.pause();
  else {
   const request=audioEpoch;
   audio.play().catch(()=>{if(request===audioEpoch){readingPaused=true;readingIntent='paused';syncReadingPlayback()}});
  }
 }
 $('status').textContent=readingPaused?'Paused':readingSegmentActive?'Playing':'Loading audio';
 syncReadingPlayback();
}
function navigate(step){
 const count=items().length;
 if(!count)return;
 index=(index+step+count)%count;draw();
}
const lessonSource=document.createElement('small');lessonSource.className='study-lesson-source';$('prompt').after(lessonSource);
const wordFeedback=document.createElement('div');wordFeedback.className='wm-word-feedback';$('input-area').append(wordFeedback);
function mountTrainingSelectors(){
 const host=$('training-stage-row'),g=document.createElement('select'),n=$('stage'),challenge=document.createElement('button');
 const R=GoldyTrainingAccess.ranges;
 g.setAttribute('aria-label','Level');n.setAttribute('aria-label','Stage · 第几级');challenge.type='button';challenge.textContent='去挑战';challenge.setAttribute('aria-label','Challenge · 去挑战');
 host.append(g,n,challenge);context.hidden=true;
 function fill(){
  const unlocked=maxUnlocked(),group=GoldyTrainingAccess.group(Number(stage.id));
  g.replaceChildren(...Array.from({length:8},(_,i)=>{const o=new Option('Level '+(i+1),i+1,false,i+1===group);o.disabled=R[i]+1>unlocked;return o}));
  n.replaceChildren(...lib.stages.slice(R[group-1],R[group]).map(st=>{const o=new Option(st.zh,st.id,false,st.id===stage.id);o.disabled=Number(st.id)>unlocked;return o}));
  challenge.disabled=Number(stage.id)>unlocked;const back=document.querySelector('.header .back');if(back)back.href='word-match.html?training=1&map=1&level='+encodeURIComponent(stage.id);
 }
 g.onchange=()=>{if(!live())return;const target=R[Number(g.value)-1]+1;if(target>maxUnlocked()){fill();return}persist();stage=lib.byId[String(target)];favoritesOnly=filters[filterKey()]===true;index=restoreIndex();fill();draw()};
 challenge.onclick=()=>{if(!live()||Number(stage.id)>maxUnlocked())return;persist();stop();location.href='word-match.html?training=1&level='+encodeURIComponent(stage.id)+'&v=20261230-1545'};
 fill();
}
function restoreIndex(){const queue=items(),id=positions[key()],i=queue.findIndex(x=>x.id===id);return i>=0?i:Math.min(indices[key()]||0,Math.max(0,queue.length-1))}
function rememberSelection(){}
function persist(){if(!live())return;indices[key()]=index;const current=item();if(current)positions[key()]=current.id;try{localStorage.setItem(KEY,JSON.stringify({stage:stage.id,type,indices,positions,correct:saved.correct||0,filters}))}catch{}}
function icon(mic=false){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">'+(mic?'<rect x="8" y="2" width="8" height="13" rx="4"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8"/>':'<path d="M11 5 6 9H3v6h3l5 4zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>')+'</svg>'}
const mic=new WMSpeechInput.Session({prepare(){voice.stop()},target:()=>passageView?.expected||item()?.en||'',collectPhrases:()=>!!passageView?.expected,matchPhrase:text=>!!passageView?.matches(text),onState:s=>{WMStudyIcons.set($('mic'),s==='idle'?'mic':'stop',s==='idle'?'Read aloud':s==='listening'?'Stop recording':'Stop microphone');$('mic').setAttribute('aria-pressed',String(s!=='idle'))},onStatus:s=>{if(!locked)$('status').textContent=type==='passage'?s.split(' · ')[0]:s},onText:(text,final,raw)=>{if(!live()||locked)return;if(passageView){
 const entry=$('entry');
 entry.value=raw;
 if(final)passageView.checkEntry(raw,true);
 else passageView.clearFeedback();
 return
 }$('entry').value=text;if(final){if(skill!=='writing'||revealed)WMWordFeedback.render(wordFeedback,item()?.en||'',text);judge(true,true)}}});
function stop(preserveReading=false){if(!preserveReading){readingIntent='idle';}if(!ongoingAuto&&!preserveReading){clearTimeout(sleepTimer);playDeadline=0}epoch++;audioEpoch++;readingPlaying=readingPaused=readingSegmentActive=false;syncReadingPlayback();clearTimeout(advanceTimer);voice.stop();void mic.cancel();clearTimeout(typed.timer)}
let sleepTimer=null,playDeadline=0,ongoingAuto=false,suppressAutoOnce=false;
async function listen(continuous=false){
 if(!live())return;
 const x=item();if(!x||locked)return;
 if(continuous===true&&skill==='reading')readingIntent='running';
 const pref=window.GoldyTrainingReadingSettings?.read?.()||{content:['word','phrase','sentence'],repeat:3,loop:'book',sleep:0,spell:'off'};
 const parts=window.GoldyTrainingContent.parts(x,pref.content);
 if(!parts.length){
  // A passage-only/short-sentence-only queue may contain words without that type.
  // Continuous playback advances only to a real matching item, and never substitutes another category.
  if(continuous===true&&pref.loop!=='single'&&pref.content.length){
   const queue=items(),limit=pref.loop==='book'?queue.length-1:queue.length-index-1;
   for(let step=1;step<=limit;step++){const next=(index+step)%queue.length;
    if(window.GoldyTrainingContent.parts(queue[next],pref.content).length){index=next;ongoingAuto=true;draw();return;}}
  }
  ongoingAuto=false;stop();$('status').textContent='No selected content · 暂无所选内容';return
 }
 const run=continuous===true,t=++audioEpoch;readingPlaying=true;readingPaused=readingSegmentActive=false;syncReadingPlayback();voice.stop();
 await mic.cancel();if(t!==audioEpoch||!live())return;
 if(run&&!playDeadline&&pref.sleep>0){playDeadline=Date.now()+pref.sleep*60000;clearTimeout(sleepTimer);sleepTimer=setTimeout(()=>{stop();$('status').textContent='Timer ended · 定时已停止'},pref.sleep*60000)}
 const status=$('status'),alive=()=>t===audioEpoch&&live();
 const pauseWait=async()=>{while(readingPaused&&alive())await new Promise(r=>setTimeout(r,80));return alive()};
 const onStart=()=>{if(!alive())return;readingSegmentActive=true;if(readingPaused)$('audio').pause();status.textContent=readingPaused?'Paused':'Playing · 正在播放'};
 async function speak(text,locale){if(!await pauseWait())return;readingSegmentActive=false;status.textContent='Loading audio · 正在准备语音';await voice.play(text,locale,1,onStart)}
 try{
  do{
   for(const [kind,[en,zh]] of parts){
    if(!alive())return;$('prompt').textContent=en;$('translation').textContent=zh;$('translation').hidden=!revealed;
    for(let j=0;j<(run?pref.repeat:1);j++){await speak(en,'en-US');if(!alive())return;
     if(kind==='word'&&pref.spell==='on'){await speak(en.match(/[A-Za-z]/g)?.map(x=>x.toUpperCase()).join(', ')||en,'en-US');if(!alive())return}
     if(revealed){await speak(zh,'zh-CN');if(!alive())return}
    }
   }
  }while(run&&pref.loop==='single'&&alive());
  if(await pauseWait()){status.textContent='';if(run&&pref.loop!=='single'){
    const queue=items(),next=index+1;
    if(next<queue.length||pref.loop==='book'){index=next%queue.length;ongoingAuto=true;draw();return}
    status.textContent='List finished · 当前列表已播放完';
   }}
 }catch(e){if(alive()&&e?.name!=='AbortError')status.textContent='Tap Play to retry · 请点播放重试'}
 finally{if(alive()){readingIntent='idle';readingPlaying=readingPaused=readingSegmentActive=false;$('prompt').textContent=x.en;$('translation').textContent=x.zh;syncReadingPlayback();clearTimeout(sleepTimer);playDeadline=0}}
}

function selectQueue(only,target,scope){
 persist();
 if(scope&&scope!==lib.scope){lib.openScope(scope,stage.id,type,{review:only,target});return}
 favoritesOnly=only;
 filters[filterKey()]=only;
 const queue=items();
 index=target?Math.max(0,queue.findIndex(x=>store.key(type,x)===store.key(type,target))):only?0:indices[key()]||0;
 draw();
}
function openStudyList(kind){
 const former=item();
 stop();
 WMStudyTools.listDialog({store,type,items:kind==='favorites'&&type==='word'?lib.allWords:stage[type],kind,...(lib.listScope?.(stage.id,type,favoritesOnly)||{}),
  ...(kind==='favorites'&&type==='word'?{itemLabel:x=>'第'+x.stage+'级 · Stage '+x.stage}:{}),
  onChanged(){const queue=items();index=Math.min(index,Math.max(0,queue.length-1));if(former){const i=queue.findIndex(x=>store.key(type,x)===store.key(type,former));if(i>=0)index=i}draw()},
  onAll(scope){selectQueue(kind==='favorites',null,scope)},
  onReview(target,scope){selectQueue(true,target,scope)}
 });
}
const learnedSplit=WMStudyTools.splitControl(learnedButton,()=>openStudyList('learned')),favoriteSplit=WMStudyTools.splitControl(favoriteButton,()=>openStudyList('favorites'));
function updateTools(current){if($('total'))$('total').textContent=store.counts('word',lib.allWords).learned;const x=current||item(),counts=store.counts(type,stage[type]);learnedSplit.update('❤️ Learned',counts.learned,!x,counts.historicalLearned||0);favoriteSplit.update((x&&store.hasFavorite(type,x)?'⭐':'☆')+' Favorites',type==='word'?store.remaining(type,lib.allWords,true).length:counts.favorites,!x,counts.historicalFavorites||0);favoriteButton.setAttribute('aria-pressed',String(!!x&&store.hasFavorite(type,x)));filterButton.textContent=type==='passage'?'All items':'All items · 普通练习';filterButton.hidden=!favoritesOnly;countLabel.classList.toggle('is-favorites',favoritesOnly);countLabel.setAttribute('aria-label',favoritesOnly?'Favorites · 收藏练习':'Regular practice · 普通练习');countLabel.textContent=(x?index+1:0)+' / '+items().length}
learnedButton.onclick=()=>{const x=item();if(!x)return;try{store.mark(type,x)}catch{$('status').textContent='Unable to save Learned · 未能保存，请重试';return}stop(skill==='reading');index=Math.min(index,Math.max(0,items().length-1));persist();draw()};
favoriteButton.onclick=()=>{const x=item();if(!x)return;let added;try{added=store.toggle(type,x)}catch{$('status').textContent='Unable to save Favorites · 未能保存，请重试';return}if(!added&&!items().some(y=>store.key(type,y)===store.key(type,x))){stop(skill==='reading');index=Math.min(index,Math.max(0,items().length-1));persist();draw()}else updateTools()};
filterButton.onclick=()=>selectQueue(false);
const manualFavorites=()=>type==='word'&&['listening','speaking','reading'].includes(skill);
function wrong(){if(locked)return;hadWrong=true;let groupingFailed=false;if(['reading','writing'].includes(skill)&&item()&&(!manualFavorites()||skill==='reading')){try{store.favorite(type,item());updateTools()}catch{groupingFailed=true}}$('status').dataset.state='wrong';$('input-area').dataset.state='wrong';$('status').textContent=groupingFailed?'Please try again · 收藏未能保存，请稍后重试':'Please try again · 请修改后重答'}
function win(voiceInput=false){if(!live())return;if(locked||!item())return;locked=true;saved.correct=(saved.correct||0)+1;const x=item(),before=index;stop(skill==='reading');void window.WMStudySound?.ding();const t=epoch;let removed=false,saveFailed=false;
 if(manualFavorites()||['reading','writing'].includes(skill)||(skill==='speaking'&&voiceInput&&!hadWrong&&!usedManual&&!usedListen)){
  try{
   if(!hadWrong&&!usedShow){store.graduate(type,x);removed=true}
   else if(!manualFavorites()||(skill==='reading'&&hadWrong))store.favorite(type,x)
  }catch{saveFailed=true}
 }
 $('status').dataset.state='correct';$('input-area').dataset.state='correct';$('status').textContent=saveFailed?(type==='passage'?'✓ Correct! Progress could not be saved.':'✓ Correct · 分组保存失败，请稍后重试'):'✓ Correct!';$('listen').disabled=$('reveal').disabled=$('mic').disabled=true;syncProgressActions();if($('total'))$('total').textContent=store.counts('word',lib.allWords).learned;const displayPosition=countLabel.textContent;updateTools(x);countLabel.textContent=displayPosition;learnedButton.disabled=favoriteButton.disabled=true;persist();
 // Learning and error reviews remain in the independent 10k route.
 advanceTimer=setTimeout(()=>{if(t!==epoch)return;const remaining=items();if(remaining.length){const currentIndex=remaining.findIndex(y=>store.key(type,y)===store.key(type,x));index=removed||currentIndex<0?Math.min(before,remaining.length-1):(currentIndex+1)%remaining.length}else index=0;persist();draw()},850);
}

function judge(final=false,voiceInput=false){if(!live())return;const target=item();if(locked||!target)return;const text=$('entry').value;
 const written=value=>norm(target.id?.startsWith('3yy3-word-')?value.normalize('NFD').replace(/\p{M}/gu,'').replaceAll('œ','oe'):value);
 if(written(text)===written(target.en)||(voiceInput&&window.WMSpeechMatch?.equivalent(text,item().en))){void win(voiceInput);return}if(final&&norm(text))wrong()}
function typed(){if(!live())return;if(locked||!item()||passageView?.answered)return;
 if(passageView){
  usedManual=true;audioEpoch++;voice.stop();if(mic.state!=='idle')void mic.cancel();
  $('status').textContent='';
  passageView.checkEntry($('entry').value,false);
  return;
 }
 if(skill==='speaking')usedManual=true;if(skill!=='writing'||revealed)WMWordFeedback.render(wordFeedback,item().en,$('entry').value);audioEpoch++;voice.stop();if(mic.state!=='idle')void mic.cancel();$('status').textContent='';$('status').dataset.state='';judge(false);clearTimeout(typed.timer);const target=words(item().en),actual=words($('entry').value);if(actual.length>=target.length&&actual.length&&actual.at(-1).length>=target.at(-1).length&&!norm(item().en).startsWith(norm($('entry').value)))typed.timer=setTimeout(()=>judge(true),1000)}
// Balance successive reading-word answers without exposing a predictable cycle.
const readingAnswerCounts=[0,0,0,0];
let lastReadingWord,lastReadingPosition=-1,readingStreak=0;
const wordFamilies={
 count:new Set('all any few lot per one two six ten'.split(' ')),
 pronoun:new Set('he her him his it its me my our she us we who you'.split(' ')),
 time:new Set('ago now often yet day end'.split(' ')),
 place:new Set('far here near out off up on in way'.split(' ')),
 quality:new Set('bad big dry fit hot ill low mad new odd old raw red sad shy wet'.split(' ')),
 verbs:new Set('act add ask beg buy cry cut dig die eat fix fly fry get hit lay let lie mix nod opt owe pay put rip rob run say see sit sue try use win'.split(' '))
};
function wordFamily(value){
 const word=value.toLowerCase();
 for(const [family,words] of Object.entries(wordFamilies))if(words.has(word))return family;
 return 'other';
}
function readingWordOptions(word,pool){
 const simplify=text=>text.replace(/（[^）]*）|\([^)]*\)/g,'').trim();
 const parts=text=>text.split(/[；;、，,／/]/u).map(simplify).filter(Boolean);
 const accepted=parts(word.zh);
 const candidates=shuffle(pool.filter(item=>item.zh!==word.zh&&(word.meaningParts||item.meaningParts?!WMStudyWordSenses.overlaps(word,item):!parts(item.zh).some(value=>accepted.includes(value)))&&(lib.number!==3||!window.WMLesson3Final||window.WMLesson3Final.allowAbilityDistractor(word,item,'word'))));
 const family=wordFamily(word.en);
 const sameFamily=candidates.filter(item=>wordFamily(item.en)===family);
 const seen=new Set([word.zh]);
 const distractors=[];
 for(const item of [...sameFamily,...candidates]){
  if(seen.has(item.zh))continue;
  seen.add(item.zh);distractors.push(item.zh);
  if(distractors.length===3)break;
 }
 const size=distractors.length+1;
 if(word.id!==lastReadingWord||lastReadingPosition>=size){
  const open=Array.from({length:size},(_,i)=>i).filter(i=>size===1||readingStreak<2||i!==lastReadingPosition);
  const floor=Math.min(...open.map(i=>readingAnswerCounts[i]));
  const eligible=open.filter(i=>readingAnswerCounts[i]<=floor+1);
  const selected=eligible[Math.floor(Math.random()*eligible.length)];
  readingAnswerCounts[selected]++;
  readingStreak=selected===lastReadingPosition?readingStreak+1:1;
  lastReadingPosition=selected;
  lastReadingWord=word.id;
 }
 const options=shuffle(distractors);
 options.splice(lastReadingPosition,0,word.zh);
 return options;
}
function renderInstructionChecks(x){
 const answers=$('answers'), checks=[['action','题目要我做什么？'],['response','我要怎么答？']];
 const pteRows=window.WMUnifiedCourseData.units.filter(unit=>unit.kind==='pte').flatMap(unit=>unit.lessons);
 let correct=0;
 for(const [key,label] of checks){
  const section=document.createElement('section'), title=document.createElement('p');
  section.className='pte-comprehension';title.textContent=label;section.append(title);
  const value=x.checks[key];
  const others=[...new Set(shuffle(pteRows).map(row=>row.checks[key]).filter(option=>option!==value))].slice(0,2);
  for(const choice of shuffle([value,...others])){
   const button=document.createElement('button');button.type='button';button.className='answer rs-choice';button.textContent=choice;
   button.onclick=()=>{
    if(locked||button.disabled)return;
    for(const option of section.querySelectorAll('button')){delete option.dataset.state;delete option.dataset.answerResult;}
    if(choice!==value){button.dataset.state='wrong';button.dataset.answerResult='wrong';wrong();return}
    button.dataset.state='correct';button.dataset.answerResult='correct';section.querySelectorAll('button').forEach(b=>b.disabled=true);
    if(++correct===checks.length){$('translation').hidden=false;void win()}
   };
   section.append(button);
  }
  answers.append(section);
 }
 if(x.tip){
  const tip=document.createElement('p');tip.lang='en';tip.textContent=x.tip.en;
  $('prompt').after(tip);tip.className='pte-instruction-tip';
 }
}
function syncProgressActions() {
 syncReadingPlayback();
 const reveal=$('reveal'), label=passageView?'meaning':'answer';
 progressListen.disabled=$('listen').disabled;
 progressReveal.hidden=!!item()?.personalReview;
 progressReveal.toggleAttribute('data-review-hidden',progressReveal.hidden);
 if(progressReveal.hidden)progressReveal.style.setProperty('display','none','important');
 else progressReveal.style.removeProperty('display');
 progressReveal.disabled=reveal.disabled;
 progressReveal.setAttribute('aria-expanded',String(revealed));
 WMStudyIcons.set(progressReveal,'eye',(revealed?'Hide ':'Show ')+label);
}
function draw(){if(!live())return;const x=item();const settle=window.WMViewportStability?.begin()||(()=>{});try{drawContent()}finally{syncProgressActions();settle()}}
function mountEntry(){
 if(!entryUI)entryUI=new WMPracticeUI.Entry($('entry'),{
  clear:$('clear'),onManual:()=>{audioEpoch++;voice.stop();if(mic.state!=='idle')void mic.cancel()},
  onChange:typed,isLocked:()=>locked||$('entry').disabled||!!passageView?.answered,open:skill==='writing'
 });
 if($('entry').selectionStart!==0||$('entry').selectionEnd!==0)$('entry').setSelectionRange(0,0);
 actionRow.replaceChildren(entryUI.toggle,$('listen'),$('reveal'),$('mic'));
 WMStudyIcons.set(entryUI.toggle,'keyboard','English keyboard');
 $('input-area').insertBefore(actionRow,wordFeedback);
 entryUI.toggle.disabled=$('clear').disabled=$('entry').disabled;
 if($('entry').disabled)entryUI.suspend();else entryUI.resume();
 $('entry').oninput=typed;
 $('entry').onkeydown=e=>{
  if(e.key!=='Enter'||e.shiftKey)return;
  e.preventDefault();
  if(passageView)passageView.checkEntry($('entry').value,true);
  else judge(true);
 };
}
function drawContent(){
 if ($('reveal').hasAttribute('data-review-hidden')) $('reveal').style.removeProperty('display');
 $('reveal').removeAttribute('data-review-hidden');
 if(readingPlayback){
  readingPlayback.reveal.hidden=false;
  if(readingPlayback.reveal.hasAttribute('data-review-hidden'))readingPlayback.reveal.style.removeProperty('display');
  readingPlayback.reveal.removeAttribute('data-review-hidden');
 }document.querySelector('.pte-instruction-tip')?.remove();lessonView?.destroy();lessonView=null;if(passageView){questionHost.after(actionRow);passageView.destroy();passageView=null;}usedManual=false;usedListen=false;stop(skill==='reading');actionRow.hidden=false;locked=false;usedShow=false;hadWrong=false;index=Math.max(0,Math.min(Math.max(0,items().length-1),index));const x=item();const source=type==='word'&&x?lib.lessonLabel?.(x):'';lessonSource.textContent=source||'';lessonSource.hidden=!source;$('answers').replaceChildren();$('pieces').replaceChildren();$('built').replaceChildren();$('entry').value='';wordFeedback.replaceChildren();$('status').textContent='';$('status').dataset.state='';$('input-area').dataset.state='';revealed=skill==='reading'&&readingRevealOpen&&!!x&&!x.personalReview;if(revealed)usedShow=true;WMStudyIcons.set($('reveal'),'eye',revealed?'Hide answer':'Show answer');$('reveal').setAttribute('aria-expanded',String(revealed));$('stage').value=stage.id;for(const opt of $('stage').options){const st=lib.byId[opt.value];opt.textContent=st.zh}$('stage').title=$('stage').selectedOptions[0]?.textContent||'Category';if($('level-label'))$('level-label').textContent=stage.en;if($('level-en'))$('level-en').textContent=stage.zh;if($('total'))$('total').textContent=store.counts('word',lib.allWords).learned;$('position').textContent=stage.en+' · '+stage.zh;$('answer-progress').textContent=(x?index+1:0)+' / '+items().length;updateTools();$('listen').disabled=$('reveal').disabled=$('mic').disabled=!x;$('translation').textContent=x?.zh||'';$('translation').hidden=!x||!(revealed||skill==='speaking');$('prompt').hidden=false;$('prompt').lang=skill==='writing'?'zh-CN':'en';$('prompt').textContent=!x?(favoritesOnly?'No favorites · 暂无待练收藏':stage[type].length?'All learned · 全部已学会':'No material available · 暂无内容'):skill==='listening'?'Listen and choose the meaning · 听音选择句意':skill==='writing'?x.zh:x.en;WMStudyIcons.set($('listen'),'speaker','Listen again');WMStudyIcons.set($('prev'),'previous','Previous');WMStudyIcons.set($('next'),'next','Next');$('mic').hidden=!entrySkill;WMStudyIcons.set($('mic'),'mic','Read aloud');$('input-area').hidden=!entrySkill;$('entry').disabled=!x;$('reveal').hidden=false;if($('finish'))$('finish').hidden=true;document.querySelectorAll('#types button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.type===type)));if(readingPlayback)questionHost.append(readingPlayback.row);if(!x){stop();if(entrySkill)mountEntry();else{entryUI?.suspend();actionRow.hidden=true}return;}
if(skill==='reading'||skill==='listening'){
 questionHost.after(actionRow);
 actionRow.replaceChildren($('listen'),$('reveal'));
 actionRow.hidden=true;
}
if(type==='passage'&&x.lines&&window.WMA1PassagePractice){
 $('prompt').hidden=true;$('translation').hidden=true;
 $('reveal').hidden=!!x.personalReview;
 $('reveal').toggleAttribute('data-review-hidden',!!x.personalReview);
 if(x.personalReview)$('reveal').style.setProperty('display','none','important');
 if(readingPlayback){
  readingPlayback.reveal.hidden=!!x.personalReview;
  readingPlayback.reveal.toggleAttribute('data-review-hidden',!!x.personalReview);
  if(x.personalReview)readingPlayback.reveal.style.setProperty('display','none','important');
 }
 WMStudyIcons.set($('reveal'),'eye','Show meaning');
 const speaking=skill==='speaking';
 passageView=window.WMA1PassagePractice.mount({host:$('answers'),transcriptHost:questionHost,passage:x,skill,
  entryArea:entrySkill?$('input-area'):null,
  onNext(){if(entrySkill){stop();$('entry').value='';$('status').textContent='';}},
  onComplete(wrongAnswer){hadWrong=wrongAnswer;void win(speaking&&!usedManual)}});
 if(revealed)passageView.showMeanings(true);
 if(readingPlayback)questionHost.append(readingPlayback.row);
 if(entrySkill)mountEntry();
 else {
  entryUI?.destroy();entryUI=null;$('input-area').hidden=true;
  actionRow.replaceChildren($('listen'),$('reveal'));
  actionRow.hidden=true;
 }
 persist();return;
}
if(skill==='writing'&&stage.stage==='kindergarten'&&type==='passage'&&x.guidedLesson){
 entryUI?.destroy();entryUI=null;$('input-area').hidden=true;actionRow.hidden=true;$('prompt').hidden=true;$('translation').hidden=true;$('listen').disabled=$('reveal').disabled=true;
 lessonView=WMGuidedWriting.mount({host:$('answers'),id:x.guidedLesson,onRestart:draw,onComplete:({restored=false}={})=>{if(locked)return;locked=true;if(!restored)saved.correct=(saved.correct||0)+1;if($('total'))$('total').textContent=store.counts('word',lib.allWords).learned;$('status').textContent='✓ Lesson complete · 本课学习完成';$('status').dataset.state='correct';learnedButton.disabled=favoriteButton.disabled=true;persist();const t=epoch;advanceTimer=setTimeout(()=>{if(t!==epoch)return;const list=items();index=list.length?(index+1)%list.length:0;persist();draw()},850)}});persist();return;
 }
 if(skill==='reading'&&x.checks){renderInstructionChecks(x);persist();return}
 if(['listening','reading'].includes(skill)){let options;if(skill==='reading'&&type==='word'){options=readingWordOptions(x,lib.byId[String(x.stage)]?.word||stage[type])}else{const candidates=shuffle(stage[type].filter(y=>y.zh!==x.zh&&(type!=='word'||(!x.meaningParts&&!y.meaningParts)||!WMStudyWordSenses.overlaps(x,y))&&(lib.number!==3||!window.WMLesson3Final||window.WMLesson3Final.allowAbilityDistractor(x,y,type)))),unique=[x.zh];for(const c of candidates){if(!unique.includes(c.zh))unique.push(c.zh);if(unique.length===4)break}options=shuffle(unique)}for(const zh of options){const b=document.createElement('button');b.type='button';b.className='answer rs-choice';b.textContent=zh;b.onclick=()=>{if(locked)return;document.querySelectorAll('#answers button').forEach(n=>{delete n.dataset.state;delete n.dataset.answerResult;});try{window.GoldyEnglishReview?.record({word:x.en,meaning:x.short||x.zh,context:x.sentence?.[0],aspect:'meaning'},zh===x.zh)}catch{}if(zh===x.zh){b.dataset.state='correct';b.dataset.answerResult='correct';void win()}else{b.dataset.state='wrong';b.dataset.answerResult='wrong';wrong()}};$('answers').append(b)}}else mountEntry();
persist();const auto=ongoingAuto,skip=suppressAutoOnce;ongoingAuto=false;suppressAutoOnce=false;if(skill==='reading'){if(!skip&&readingIntent==='running')void listen(true)}else if(!skip)void listen(auto);}
for(const s of lib.stages){const o=document.createElement('option');o.value=s.id;o.textContent=s.zh;$('stage').append(o)}for(const t of []){const b=document.createElement('button');b.type='button';b.dataset.type=t;b.innerHTML=names[t][0]+'<small>'+({listening:'听',speaking:'说',reading:'读',writing:'写'})[skill]+names[t][1]+'</small>';b.onclick=()=>{if(lib.scopedPart&&lib.scope!=='6:6'&&t!=='word'){lib.openScope('6','kindergarten-1',t);return;}persist();type=t;rememberSelection();favoritesOnly=filters[filterKey()]===true;index=restoreIndex();draw()};$('types').append(b)}$('stage').onchange=()=>{persist();stage=lib.byId[$('stage').value];if(Number(stage.id)>maxUnlocked())stage=lib.byId[String(maxUnlocked())];rememberSelection();favoritesOnly=filters[filterKey()]===true;index=restoreIndex();draw()};$('listen').onclick=listen;$('mic').onclick=()=>{if(!locked&&item()&&!passageView?.answered)mic.toggle()};$('reveal').onclick=()=>{const x=item();if(!x||locked)return;if(!revealed)usedShow=true;revealed=!revealed;setReadingRevealOpen(revealed);syncProgressActions();if(passageView){passageView.showMeanings(revealed);$('reveal').setAttribute('aria-expanded',String(revealed));WMStudyIcons.set($('reveal'),'eye',revealed?'Hide meaning':'Show meaning');return;}$('reveal').setAttribute('aria-expanded',String(revealed));WMStudyIcons.set($('reveal'),'eye',revealed?'Hide answer':'Show answer');$('prompt').lang=skill==='writing'&&!revealed?'zh-CN':'en';$('prompt').textContent=revealed?x.en:skill==='listening'?'Listen and choose the meaning · 听音选择句意':skill==='writing'?x.zh:x.en;$('translation').textContent=x.zh;$('translation').hidden=!(revealed||skill==='speaking');if(skill==='writing'){if(revealed)WMWordFeedback.render(wordFeedback,x.en,$('entry').value);else wordFeedback.replaceChildren()}};for(const [id,d]of [['prev',-1],['next',1]])$(id).onclick=()=>navigate(d);window.addEventListener('storage',event=>{if(!live())return;if(type==='word'&&(!event.key||event.key===store.learnedKey||event.key===store.favoriteKey)){store.refresh();index=Math.min(index,Math.max(0,items().length-1));draw();}});window.addEventListener('pagehide',()=>{persist();lessonView?.destroy();stop()});window.addEventListener('pageshow',e=>{if(live()&&e.persisted){store.refresh();draw()}});document.addEventListener('visibilitychange',()=>{if(document.hidden&&skill!=='reading')stop()});window.addEventListener('goldy:training-settings-changed',()=>{if(live()){stop(skill==='reading');suppressAutoOnce=skill!=='reading';draw()}});window.GoldyStudyIdentity?.onInvalidate(()=>{stop();voice.cancelNext?.();lessonView?.destroy();passageView?.destroy();entryUI?.destroy();delete window.WMStagePracticeDebug;});$('stage').value=stage.id;rememberSelection();mountTrainingSelectors();index=restoreIndex();if(favoritesOnly&&params.get('reviewWord')){index=Math.max(0,items().findIndex(x=>(x.writingSourceEn&&x.en===params.get('reviewWord'))||store.key(type,x)===store.key(type,{en:params.get('reviewWord')})))}if(directPTE&&type==='sentence'){const first=items().findIndex(x=>x.checks&&x.classroomLevel===requested);if(first>=0)index=first}if(skill==='writing'&&stage.stage==='kindergarten'&&type==='passage'&&params.get('lesson')){const at=items().findIndex(x=>x.guidedLesson===params.get('lesson'));if(at>=0)index=at}draw();window.WMStagePracticeDebug={get state(){return {skill,stage:stage.id,type,index,locked,remaining:items().length,current:item()?.en,readingIntent,readingPlaying,readingPaused,favoritesOnly,usedShow,hadWrong,keyboardOpen:!!entryUI?.opened,usedManual,usedListen,guidedLesson:lessonView?.state,counts:store.counts(type,stage[type])}},judge,listen};};
if(window.GoldyStudyIdentity)window.GoldyStudyIdentity.run("controller",initStudyController);else initStudyController();
}
