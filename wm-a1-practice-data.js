{ const initStudyLibrary = () => {
  'use strict';
  const lesson = WMA1Lesson, lesson2 = window.WMA1Lesson2;
  const types = ['word','phrase','sentence','passage'];
  const normalize=window.WMStudyTools.normalize;
  // 20261202 起，第一、二课的完整词库来自课程正式词表（wm-wordbank.js 生成 lesson.practice）。
  const practiceOf = entry => entry && entry.practice && entry.practice.word
    ? entry.practice
    : {word:entry.words,phrase:entry.phrases,sentence:entry.sentences,passage:entry.passages||window.WMA1Passages||[]};
  const lessons = {1:practiceOf(lesson)};
  if(window.WMGettingStarted)lessons[1001]=window.WMGettingStarted.practice;
  if(lesson2) lessons[2]=practiceOf(lesson2);
  if(window.WMA1Phonics) lessons[201]={word:WMA1Phonics.words,phrase:[],sentence:[],passage:WMA1Phonics.reviewPassages||[]};
  for(const course of Object.values(window.WMVocabulary4?.courses||{}))lessons[course.number]=course.number===6?{...course.practice,word:[...course.practice.word],phrase:[...course.practice.phrase],sentence:[...course.practice.sentence],passage:[...course.practice.passage]}:course.practice;
  for(const [number,entry] of window.WMWordBank?.registry||[])lessons[number]=entry.practice;
  for (const number of Object.keys(lessons).map(Number)) {
    const bank = lessons[number];
    // 正式词表：第一课含 14 个音素例词，第四课含 9 个单位词（见 wm-wordbank.js）。
    const taught = window.WMWordBank?.registry.get(number)?.words || bank.word;
    const wordsById = new Map(bank.word.map(word => [word.id, word]));
    const cards = number === 5 ? WMLesson5Articles.cards : null;
    lessons[number] = {
      ...bank,
      word:taught.map(taughtWord => {
        const word = wordsById.get(taughtWord.id) || taughtWord;
        if (cards && !word.articleDetailOccurrenceVocabulary && !Object.hasOwn(cards, word.en)) throw new Error('Lesson 5 training card missing: ' + word.en);
        return WMStudyWordSenses.format(word, number, cards?.[word.en]);
      })
    };
  }
  // Bilingual explanations are additive. Older sentence and review IDs are unchanged.
  for(const [number,rows] of Object.entries({...window.WMPhonemePracticeTexts,...window.WMCountabilityPracticeTexts,...window.WMPartsOverviewPracticeTexts,5:window.WMLesson5Articles?.articleSectionRows||[]})){
    const bank=lessons[number];if(!bank)continue;
    const old=new Set(bank.sentence.map(row=>normalize(row.en)));
    const incoming=rows.filter(row=>{
      const key=normalize(row.en);if(old.has(key))return false;
      old.add(key);return true;
    });
    lessons[number]={...bank,sentence:[...bank.sentence,...incoming]};
  }
  // Existing article-card bilingual teaching lines; append by kind without replacing old identities.
  for(const [number,rows] of [[5,window.WMLesson5Articles?.articleDetailRows],[3,window.WMPartsPrepositionDetailRows]])if(lessons[number]&&rows){
    const bank=lessons[number];
    for(const kind of ['phrase','sentence']){
      const seen=new Set(bank[kind].map(row=>normalize(row.en)));
      bank[kind]=[...bank[kind],...rows.filter(row=>row.kind===kind&&!seen.has(normalize(row.en))&&(seen.add(normalize(row.en)),true))];
    }
  }
  // Add practice-only support after every previously published and candidate source row.
  // Reuse the exact existing ID on duplicate spelling; never replace previous learned rows.
  for(const number of [3,5]){
    const bank=lessons[number];if(!bank)continue;
    const indices=Object.fromEntries(['phrase','sentence'].map(k=>[k,new Map(bank[k].map(x=>[normalize(x.en),x]))]));
    for(const word of bank.word){
      for(const [kind,field] of [['phrase','supportPhrase'],['sentence','supportSentence']]){
        const en=word[field],zh=word[field+'Zh'];if(!en||!zh)continue;
        const key=normalize(en);let row=indices[kind].get(key);
        if(!row){row={id:word.id+'-support-'+kind,kind,en,zh};bank[kind].push(row);indices[kind].set(key,row);}
        word[field+'Id']=row.id;
      }
    }
  }
  const splitPlan=window.WMNounStudySplit;
  const partKeys=[];
  if(splitPlan&&lessons[6]){
    const oldById=new Map(lessons[6].word.map(w=>[w.id,w]));
    const have=new Set(lessons[6].word.map(w=>normalize(w.en)));
    const scheduled=new Set();
    for(const [id,en,zh] of splitPlan.overviewAdds){
      oldById.set(id,WMStudyWordSenses.format({id,en,zh,kind:'word'},6));
      scheduled.add(normalize(en));
    }
    for(const [part,ids] of Object.entries(splitPlan.parts)){
      const key='6:'+part;
      const word=ids.map(id=>{
        const item=oldById.get(id);
        if(!item)throw Error('Missing old noun study ID: '+id);
        return item;
      });
      // Later lessons also retain their existing on-screen vocabulary cards.
      // Only Lesson 7 is being expanded to every word in the teaching prose.
      if(Number(part)>6)for(const [en,zh,partOfSpeech] of window.WMNounSplitVocabulary?.[part]||[]){
        const spelling=normalize(en);
        if(have.has(spelling)||scheduled.has(spelling))continue;
        const earlier=[1001,1,2,3,4,5].some(num=>lessons[num]?.word.some(w=>!w.articleDetailOccurrenceVocabulary&&!w.prepDetailOccurrenceVocabulary&&normalize(w.en)===spelling));
        if(earlier)continue;
        scheduled.add(spelling);
        word.push(WMStudyWordSenses.format({id:'noun-subcourse-word-'+encodeURIComponent(spelling),en,zh,partOfSpeech,kind:'word'},6));
      }
      const support=Number(part)===6?window.WMOverviewPracticeData:null;
      const reuse=(kind)=>support?.[kind].map(row=>{const old=lessons[6][kind].find(x=>normalize(x.en)===normalize(row.en)&&x.zh===row.zh);return old?{...row,id:old.id}:row;})||[];
      lessons[key]={word,phrase:reuse('phrase'),sentence:reuse('sentence'),passage:window.WMMiniLessons?.passagesForPart?.(Number(part))||[]};
      partKeys.push(key);
    }
  }
  for(const key of Object.keys(lessons))lessons[key]={...lessons[key],word:WMStudyTools.uniqueWords(lessons[key].word)};
  if(window.WMWordBank)window.WMWordBank.scoped=new Map(partKeys.map(key=>[key,{number:key,words:lessons[key].word,practice:lessons[key]}]));
  const search=new URLSearchParams(location.search);
  const selected=search.get('level');
  const requestedPart=selected==='6'&&search.get('legacyNouns')!=='1'?'6:'+(search.get('nounPart')||'6'):null;
  const scopedPart=requestedPart!==null&&partKeys.includes(requestedPart);
  const scope=scopedPart?requestedPart:Object.hasOwn(lessons,selected)?selected:'all';
  const number=scopedPart?6:Number(scope)||0;
  const labels=Object.fromEntries(WMClassroomCatalog.lessons.map(c=>{
    return [c.number,window.WMNounCourseNav?.shortTitle(c)||c.titleZh];
  }));
  if(partKeys.length){
    const nav=window.WMNounCourseNav;
    labels[6]='名词系列历史总表';
    for(const key of partKeys){
      const part=Number(key.split(':')[1]);
      labels[key]=nav.shortTitle({number:6,part});
    }
  }
  labels.all='汇总';
  const stagesOf=key=>WMClassGroups.forLevel(Number(key));
  const confirmed = ['1001','1002','1','2','3','4','5',...(partKeys.length?['6:6']:['6'])];
  const remaining = Object.keys(lessons).filter(key=>!confirmed.includes(key)&&(!partKeys.length||key!=='6'));
  const groups=[
    {id:'all-stages',stage:'all',en:'All Levels',zh:'全部等级',keys:Object.keys(lessons).filter(key=>!partKeys.length||key!=='6')},
    {id:'kindergarten-summary',stage:'kindergarten',ability:'A1',summary:true,en:'A1',zh:'入门级汇总',keys:confirmed},
    {id:'kindergarten-1',stage:'kindergarten',ability:'A1',en:'Foundations',zh:'基础学习',keys:confirmed},
    ...WMCEFR.levels.slice(1).map(level=>({
      id:level.id.toLowerCase()+'-summary',stage:level.id,ability:level.id,summary:true,en:level.id,zh:level.zh,keys:[]
    })),
    {id:'unrated-summary',stage:'unrated',ability:'unrated',summary:true,en:'Unrated',zh:'待分级汇总',keys:remaining},
    {id:'unrated-classroom',stage:'kindergarten',progressId:'kindergarten-1',ability:'unrated',en:'Classroom',zh:'后续课堂',keys:remaining.filter(key=>key!=='201')},
    {id:'primary-2',stage:'primary',ability:'unrated',en:'Phonics',zh:'拼读练习',keys:['201'].filter(key=>remaining.includes(key))},
    ...WMUnifiedCourseMeta.ranges.flatMap(stage=>[
      {id:stage.id+'-summary',stage:stage.id,ability:'unrated',en:stage.en,zh:stage.zh,keys:[]},
      ...stage.groups.map(group=>({...group,ability:'unrated',keys:[]}))
    ]).filter(group=>!['kindergarten-summary','kindergarten-1','primary-2'].includes(group.id))
  ];
  function keysFor(group){
    return groups.find(entry=>entry.id===group)?.keys || [];
  }
  function itemsFor(group,type,selection){
    const keys=keysFor(group);
    if(keys.includes(selection))return lessons[selection][type];
    const rows=keys.flatMap(key=>lessons[key][type]);
    return type==='word'?WMStudyTools.uniqueWords(rows):[...new Map(rows.map(x=>[x.miniLesson?x.id:normalize(x.en),x])).values()];
  }
  const wordSources=new Map();
  for(const [source,items] of Object.entries(lessons)){
    for(const item of items.word){
      const key=normalize(item.en);
      const found=wordSources.get(key)||[];
      if(!found.includes(source))found.push(source);
      wordSources.set(key,found);
    }
  }
  function lessonLabel(item) {
    const sources=item&&wordSources.get(normalize(item.en));
    return sources?.map(source=>labels[source]).join(' · ')||'';
  }
  const stages=groups.map(group=>({...group,...Object.fromEntries(types.map(type=>[type,itemsFor(group.id,type,scope)]))}));
  const byId=Object.fromEntries(stages.map(stage=>[stage.id,stage]));
  function resolve(id,level){
    const numeric = Number(level);
    if(scopedPart&&numeric===6){
      if(id&&keysFor(id).includes(scope))return byId[id];
      return byId[scope==='6:6'?'kindergarten-1':'unrated-classroom'];
    }
    if (numeric >= 7 && numeric <= 10 && (!id || id==='kindergarten-1' || id==='kindergarten-summary')) return byId['unrated-classroom'];
    if (id && byId[id]) return byId[id];
    if ([1001,1002].includes(numeric) || (numeric >= 1 && numeric <= 6)) return byId['kindergarten-1'];
    return byId[WMClassGroups.forLevel(numeric)?.id]||byId[id+'-summary'];
  }
  const books=stages.flatMap(group=>types.filter(type=>group[type].length).map(type=>({
    id:((group.id===stagesOf(scope)?.id&&({'1':lesson.id,'2':'goldy-a1-first-sounds-2','201':'goldy-a1-phonics-3'})[scope])||(group.progressId||group.id)+'-'+scope)+'-'+type,
    type,category:group.id,titleZh:labels[scope],titleEn:group.en,items:group[type]
  })));
  function openScope(selection,stage,type,{review=false,target}={}){
    const url=new URL(window.location.href);
    const partScope=partKeys.includes(selection);
    url.searchParams.set('level',partScope?'6':selection);
    if(partScope)url.searchParams.set('nounPart',selection.split(':')[1]);
    else url.searchParams.delete('nounPart');
    if(selection==='6'&&!partScope)url.searchParams.set('legacyNouns','1');else url.searchParams.delete('legacyNouns');
    url.searchParams.set('stage',stage);
    if(type)url.searchParams.set('type',type);
    if(review)url.searchParams.set('review','1');else url.searchParams.delete('review');
    if(target)url.searchParams.set('reviewWord',target.en);else url.searchParams.delete('reviewWord');
    window.WMLastSelection?.save({level:partScope?'6':selection,nounPart:partScope?selection.split(':')[1]:null,legacyNouns:selection==='6'&&!partScope?'1':null,stage,type});
    window.location.href=url.href;
  }
  function listScope(stage,type,favoritesOnly){
    if(type!=='word')return {};
    return {
      options:[['all',labels.all],...keysFor(stage).map(id=>[id,labels[id]])],
      initialScope:(scopedPart||scope==='1002'||favoritesOnly)?scope:'all',
      itemsForScope:selection=>itemsFor(stage,type,selection),
      itemLabel:lessonLabel
    };
  }
  window.WMStageLibrary={stages,byId,types,books,resolve,passages:[],number,scope,scopedPart,lessonLabel,openScope,listScope,lessons};
  window.WMKindergartenListening129={categories:stages,books};
  // Audit the actual exposed four-skill word lists, including each split and each summary.
  window.WMStageLibrary.auditWords=()=>{const rows=[...Object.entries(lessons).map(([scope,bank])=>({scope,word:bank.word})),...groups.flatMap(group=>['all',...group.keys].map(scope=>({scope:group.id+'/'+scope,word:itemsFor(group.id,'word',scope)})))];return rows.map(({scope,word})=>({scope,words:word.length,duplicates:word.length-new Set(word.map(w=>normalize(w.en))).size,invalid:word.filter(w=>!normalize(w.en)||!w.zh).length}));};

  window.WMA1LessonNumber=function mount(category,host,isReview=()=>false){
    const select=document.createElement('select');
    select.id='lesson-number';
    select.setAttribute('aria-label','课次');
    category.after(select);
    host.classList.add('wm-a1-lesson-picker');
    function sync(){
      const available=true;
      const options=['all',...keysFor(category.value)];
      select.replaceChildren(...options.map(value=>{
        const option=document.createElement('option');
        option.value=value;
        option.textContent=labels[value]||'—';
        return option;
      }));
      select.value=options.includes(scope)?scope:'all';
      select.disabled=!available;
    }
    select.addEventListener('change',()=>{
      if(!select.value)return;
      const active=document.querySelector('#types [aria-pressed="true"]');
      openScope(select.value,category.value,select.value==='201'?'word':active?.dataset.type,{review:isReview()});
    });
    category.addEventListener('change',()=>{
      sync();
      if(scope!=='all'&&!keysFor(category.value).includes(scope)){
        const active=document.querySelector('#types [aria-pressed="true"]');
        openScope('all',category.value,active?.dataset.type,{review:isReview()});
      }
    });
    sync();
  };
};
if(window.GoldyStudyIdentity)window.GoldyStudyIdentity.run("library",initStudyLibrary);else initStudyLibrary();
}
