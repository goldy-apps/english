/* Fourth lesson: contextual word meaning and word class. */
(() => {
  'use strict';
  // Lesson 3 only. Keep same-context synonyms out of the wrong choices.
  const lesson3WrongByClass={
    n:['围巾','门铃','船票','蜡烛','水壶'],
    v:['扫地','敲门','擦桌子','折纸','浇花'],
    a:['粉红的','带条纹的','圆形的','容易碎的','透明的'],
    r:['悄悄地','慢吞吞地','故意地','几乎不','反复地'],
    o:['你的东西','我们的东西','谁','没有一个','两者都'],
    d:['第五个','没有一个','另一个','两者都','每一个','五'],
    p:['远离……','在……下方','绕过……','在……之间','为了……'],
    c:['即使','除非','虽然','因为','所以'],
    i:['嘘','哎哟','呸','唉','呜呼']
  };
  const lesson3ContextWrong={
    'both':['每一个','没有一个','曾经'],
    'each':['两者都','没有一个','曾经'],
    'half':['所有','没有一个','曾经'],
    'less':['更多的','两者都','曾经'],
    'many':['没有一个','两者都','在这里'],
    'more':['更少的','两者都','曾经'],
    'most':['没有一个','两者都','曾经'],
    'much':['没有一个','两者都','在这里'],
    'some':['没有一个','每一个','曾经'],
    'bank:河岸':['银行','蛋糕','卡片'],
    'book:v':['一本书','签名','搬运'],
    'like:v':['点赞','大约','搬运'],
    'like:n':['预订','大约','拒绝'],
    'like:a':['不同的','点赞','大约'],
    'like:r':['准确地','点赞','向下'],
    'like:p':['远离……','点赞','向下'],
    'like:c':['因为','点赞','大约'],
    'down:r':['向上','曾经','每一个'],
    'down:p':['逆着','曾经','每一个'],
    'once:r':['一旦','向下','很多'],
    'once:c':['一次、曾经','向下','许多的'],
    'well:r':['很差','曾经','每一个'],
    'well:i':['向下','曾经','每一个'],
    'than':['从、来自','在这里','曾经'],
    'till':['从、来自','向下','曾经'],
    'what':['谁','在这里','曾经'],
    'that':['每一个','向下','曾经'],
    'this':['每一个','向下','曾经'],
    'hers':['他的东西','我的东西','我们的东西'],
    'mine':['他的东西','她的东西','我们的东西'],
    'ours':['我的东西','她的东西','你的东西'],
    'they':['我（主格）','我们（主格）','他（主格）'],
    'them':['我（宾格）','我们（宾格）','他（宾格）'],
    'none':['每一个','一半的人或物','大多数'],
    'whom':['哪儿','什么时候','为什么'],
    'your':['我的','他的','她的'],
    'yeah':['不是','等等','小声点'],
    'when':['除非','即使','而且'],
    'noun':['连词','形容词','副词'],
    'verb':['名词','介词','代词'],
    'adjective':['代词','连词','介词'],
    'adverb':['形容词','限定词','名词'],
    'pronoun':['副词','介词','连词'],
    'determiner':['动词','名词','感叹词'],
    'preposition':['形容词','名词','感叹词'],
    'conjunction':['介词','名词','代词'],
    'interjection':['介词','限定词','名词']
  };
  function lesson3Distractors(word,use){
    const overrides=lesson3ContextWrong[word.en+':'+use.zh]||
      lesson3ContextWrong[word.en+':'+use.part]||lesson3ContextWrong[word.en];
    if(overrides)return overrides.slice();
    const pool=lesson3WrongByClass[use.part];
    const offset=[...use.id].reduce((sum,ch)=>sum+ch.charCodeAt(0),0)%pool.length;
    const canonical=label=>label.replace(/（[^）]*）/g,'').trim().split(/[、，；/／]/);
    const accepted=word.uses.flatMap(item=>canonical(item.zh));
    return pool.slice(offset).concat(pool.slice(0,offset))
      .filter(label=>!canonical(label).some(x=>accepted.includes(x))).slice(0,3);
  }
  function makeClassroom(courseData){
  const {number,words,targets,classes}=courseData;
  // 20261130-0038: only the third classroom reads revised explanations.
  // Original question data, IDs, answer signatures and shared courses are untouched.
  const lesson3Revision=number===3?window.WMLesson3Revision:null;
  const teachingData=courseData.classroomView||(lesson3Revision?lesson3Revision.apply(courseData):courseData);
  const lesson3Overview=lesson3Revision?lesson3Revision.overview(WMVocabulary4.lesson3):WMVocabulary4.lesson3;
  const key='goldy-vocabulary-4:practice';
  const modes=['meaning','class'];
  const questions=words.flatMap(word=>word.uses.flatMap(use=>modes.map(mode=>({
    word,use,mode,id:use.id+'-'+mode,
    signature:JSON.stringify([use.sentence,mode==='class'?use.part:(number===3?(use.quizSignatureZh??use.quizSignatureGloss??use.zh):use.zh)])
  }))));
  // Third lesson: teach all meanings first, then word classes; preserve IDs and signatures.
  if(number===3){
    questions.sort((a,b)=>modes.indexOf(a.mode)-modes.indexOf(b.mode));
    const seen=new Set();
    for(const q of questions){
      const key=JSON.stringify([q.mode,q.word.en.toLowerCase(),q.use.sentence.trim().toLowerCase(),q.mode==='class'?q.use.part:q.use.zh]);
      if(seen.has(key))throw Error('Duplicate Lesson 3 question: '+key);
      seen.add(key);
    }
  }
  const focus=number===4?[
    ['___ milk','不可数','可数'],['___ lion','可数','不可数'],['___ news','不可数','可数'],
    ['___ shoe','可数','不可数'],['___ rice','不可数','可数'],['___ plan','可数','不可数']
  ]:number===5?[
    ['___ book','a','an','some'],['___ old book','an','a','some'],['___ unit','a','an','some'],
    ['___ hour','an','a','some'],['___ milk（一些牛奶）','some','a','an']
  ]:number===7?[
    ['I like it.','like','实义动词'],['You look happy.','look','系动词'],
    ['Do you like it?','Do','助动词'],['You must go.','must','情态动词'],
    ['Look at the bird.','Look','实义动词'],['They are ready.','are','系动词']
  ]:[];
  questions.unshift(...focus.map(([sentence,second,third,fourth],i)=>{
    const noun=number===5||number===4;
    return {id:'focus-'+number+'-'+i,signature:sentence,mode:'focus',
      word:{en:noun?'___':second,uses:[]},use:{sentence,zh:noun?second:third},
      alternatives:noun?[third,fourth].filter(Boolean):['实义动词','系动词','助动词','情态动词']};
  }));
  function read(){
    try { return JSON.parse(localStorage.getItem(key) || '{}') || {}; }
    catch { return {}; }
  }
  function pending(record){
    return questions.filter(q=>record[q.id]!==q.signature);
  }
  const complete=()=>number===4?!!window.WMNounSplitPractice?.complete(4):number===6?!!window.WMNounSplitPractice?.complete(6):!pending(read()).length&&(!!read().__goldyReplay||!window.WMQuizReview?.outstanding(String(number)));

  function node(tag,text,cls){
    const el=document.createElement(tag);
    if(text)el.textContent=text;
    if(cls)el.className=cls;
    return el;
  }
  function button(text,action,cls='a1-button'){
    const el=node('button',text,cls);
    el.type='button';el.onclick=action;
    return el;
  }
  const en=text=>({text,locale:'en-GB'});
  const zh=text=>({text,locale:'zh-CN'});
  function bolded(host,text,words){
    const re=new RegExp('\\b('+words.map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')\\b','gi');
    const frag=document.createDocumentFragment();
    let last=0,m;
    while((m=re.exec(text))){
      if(m.index>last)frag.append(document.createTextNode(text.slice(last,m.index)));
      const b=document.createElement('strong');b.textContent=m[0];frag.append(b);
      last=m.index+m[0].length;
    }
    if(last<text.length)frag.append(document.createTextNode(text.slice(last)));
    host.append(frag);return host;
  }
  function highlight(host,text,word){
    const test=new RegExp('\\b'+word+'(?:ed)?\\b','i');
    const found=test.exec(text);
    if(!found){host.textContent=text;return host;}
    host.append(text.slice(0,found.index),node('mark',found[0]),text.slice(found.index+found[0].length));
    return host;
  }
  const examplesByUse={
    'book:n':'前面有冠词 a，这里指一本书，是读的对象',
    'book:v':'和 a room 搭配，表示预订房间这个动作',
    'cold:a':'描述 day，告诉我们那一天有多冷',
    'cold:n':'和 a、bad 组成名词短语，指得的一场感冒',
    'fast:r':'修饰 run，告诉我们跑得怎么样',
    'fast:a':'描述 train，说明那趟列车的速度',
    'well:r':'修饰 speak，告诉我们英语说得怎么样',
    'this:d':'在 page 前说明是哪一页',
    'this:o':'单独指眼前的东西，在句中作主语',
    'that:c':'把 you are busy 接到 I know 后，说明我知道什么',
    'they:o':'代替前面提到的人，在 study 前作主语',
    'from:p':'带出 my sister，说明信是从谁那里来的',
    'when:c':'把表示时间的从句 when you arrive 和主句 Call me 连起来',
    'yeah:i':'用来回应对方，表达同意'
  };
  const prepData=number===3?window.WMLesson3Prepositions:null;
  const prepCard=(word,use)=>use.part==='p'?prepData?.cards[word.en]:null;
  const cardGloss=(word,use)=>prepCard(word,use)?.meaning||use.gloss;
  const cardTranslation=(word,use)=>prepCard(word,use)?.translation||use.sentenceZh;
  function explanation(word,use){
    const prep=prepCard(word,use);if(prep)return prep.explanation;
    if(use.silent)return '';
    if(use.note)return use.note;
    if(word.exampleOnly)
      return use.part==='d'?'这个词放在名词前，帮助读者判断所指的是任意一个还是特指对象。它是限定词中的冠词。':'';
    const phrase=use.phrase;
    if(use.part==='v'&&['must','will'].includes(word.en))
      return '在「'+phrase+'」中，'+word.en+' 放在主要动词前，表示'+use.zh+'。它是情态动词。';
    const specific=examplesByUse[word.en+':'+use.part];
    if(specific)return '在这句里，'+word.en+' '+specific+'，所以是'+use.label+'。';
    const role=use.part==='r'?'补充说明「'+use.zh+'」这一用法，修饰句中的动作、性质或整句话':classes[use.part].reason;
    return '在「'+phrase+'」里，'+word.en+' 表示「'+use.zh+'」，'+role+'，所以是'+use.label+'。';
  }
  function narration(word,use,includeWord=true){
    // 朗读必须逐字对上屏幕上的每一行，顺序也按屏幕从上到下
    const parts=[...(includeWord?[en(word.en)]:[]),zh((number===3&&use.part==='v'?'动词':use.label)+(number===3?' · ':'，')+cardGloss(word,use)),en(use.sentence),zh(cardTranslation(word,use))];
    if(use.skeleton)parts.push(zh('语法结构：'+use.skeleton));
    const why=explanation(word,use);
    if(why)parts.push(zh(why));
    const prep=prepCard(word,use);if(prep)parts.push(...prepData.narration(prep));
    return parts;
  }
  const cardNarration=(word,uses)=>uses.flatMap((use,i)=>narration(word,use,number!==3||i===0));
  const multi=(number===3?WMVocabulary4.targets:targets).filter(word=>new Set(word.uses.map(use=>use.part)).size>1);
  function mount(root){
    const audio=WMA1Audio;
    const course=WMClassroomCatalog.lessons.find(lesson=>lesson.number===number);
    const splitPage=window.WMNounCourseNav?.page(number)||0;
    const audioStatus=node('p','','a1-status');
    audioStatus.setAttribute('role','status');
    let playing,token=0,markEl=null;
    function clearMark(){markEl?.classList.remove('is-reading');markEl=null;}
    function stop(){
      token++;
      playing?.paint(false);
      playing=null;
      clearMark();
      audio.stop();
    }
    function speaker(label,id,parts,segments,expand,visibleQueue){
      audio.registerNarration(id,parts);
      if(segments)segments.forEach((part,i)=>audio.registerNarration(id+'-segment-'+i,part));
      const control=button('',async()=>{
        const wasPlaying=playing===control;
        stop();
        if(wasPlaying)return;
        if(expand)expand.open=true;
        if(visibleQueue){const parts=visibleQueue();if(!parts.length)return;audio.registerNarration(id,parts);}
        const current=token;
        playing=control;control.paint(true);audioStatus.textContent='';
        let ok=true;
        if(segments){
          ok=audio.playSections?await audio.playSections(...segments.map((_,i)=>'section-'+id+'-segment-'+i)):await audio.play(...segments.map((_,i)=>'section-'+id+'-segment-'+i));
        }else ok=await audio.play('section-'+id);
        if(current!==token)return;
        playing=null;control.paint(false);
        if(ok===false)audioStatus.textContent='点读未完成，请重试。';
      },'a1-speaker');
      control.paint=isPlaying=>{
        control.setAttribute('aria-pressed',String(isPlaying));
        WMStudyIcons.set(control,isPlaying?'stop':'speaker',isPlaying?'停止朗读':label);
      };
      control.paint(false);
      if(expand)control.addEventListener('click',ev=>{ev.preventDefault();ev.stopPropagation();});
      return control;
    }
    function groupSpeaker(label,id,items,details,grid){
      items.forEach(({word,uses},i)=>audio.registerNarration(id+'-'+i,cardNarration(word,uses)));
      if(number===3){const caption=details.querySelector('summary .a1-vocab-caption')?.textContent;if(caption)audio.registerNarration(id+'-caption',[zh(caption)]);}
      const control=button('',async()=>{
        const wasPlaying=playing===control;
        stop();
        if(wasPlaying)return;
        const current=token;
        playing=control;control.paint(true);audioStatus.textContent='';
        if(!details.open)details.open=true;
        await Promise.resolve();
        if(!grid.childElementCount)grid.append(...items.map(({word,uses})=>card(word,uses,id)));
        let failed=0;
        if(number===3&&details.querySelector('summary .a1-vocab-caption')?.textContent){await audio.play('section-'+id+'-caption');if(current!==token)return;}
        for(let i=0;i<items.length;i++){
          if(current!==token)return;
          clearMark();
          const el=grid.children[i];
          if(el){el.classList.add('is-reading');markEl=el;el.scrollIntoView({block:'center',behavior:'smooth'});}
          const ok=await audio.play('section-'+id+'-'+i);
          if(current!==token)return;
          if(ok===false){
            audioStatus.textContent='这一段有词没读出来，先往后读。';
            if(++failed>=3){audioStatus.textContent='点读未完成，请重试。';break;}
          } else failed=0;
        }
        if(current!==token)return;
        clearMark();playing=null;control.paint(false);
      },'a1-speaker');
      control.addEventListener('click',ev=>{ev.preventDefault();ev.stopPropagation();});
      control.paint=isPlaying=>{
        control.setAttribute('aria-pressed',String(isPlaying));
        WMStudyIcons.set(control,isPlaying?'stop':'speaker',isPlaying?'停止朗读':label);
      };
      control.paint(false);
      return control;
    }
    function heading(title,id,parts,tag='h2',segments){
      const row=node('div','','a1-block-heading');
      row.append(node(tag,title),speaker('朗读'+title,id,parts,segments));
      return row;
    }
    function prepDetails(host,word,prep){
      const section=node('div','','a1-preposition-details');
      section.style.cssText='display:grid;gap:8px;margin-top:12px;padding-top:10px;border-top:1px solid currentColor;';
      for(const b of prepData.blocks(prep)){
        if(b.kind==='grid'){
          const grid=node('div','','a1-preposition-grid');
          grid.style.cssText='display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.72fr) minmax(0,1fr);gap:5px;align-items:stretch;';
          const cell=(t,mid,header=false)=>{const e=node(header?'strong':'span',t);e.style.cssText='min-width:0;overflow-wrap:anywhere;text-align:center;padding:6px 3px;border-radius:6px;'+(mid&&!header?'background:#fff0bd;color:#725000;':'');if(!header&&!mid)e.style.border='1px solid rgba(128,128,128,.35)';return e;};
          b.headers.forEach((t,i)=>grid.append(cell(t,i===1,true)));
          for(const r of b.rows){r.slice(0,3).forEach((t,i)=>grid.append(cell(t,i===1)));const trans=node('p',r[3],'a1-class-translation');trans.style.cssText='grid-column:1/-1;text-align:center;margin:0 0 4px;';grid.append(trans);}
          section.append(grid);
        }else if(b.kind==='heading')section.append(node('strong',b.text));
        else if(b.kind==='example')section.append(highlight(node('p','','a1-vocabulary-example'),b.text,word.en));
        else if(b.kind==='formula')section.append(node('p',b.text,'a1-vocabulary-skeleton'));
        else section.append(node('p',b.text,b.kind==='translation'?'a1-class-translation':''));
      }
      host.append(section);
    }
    function card(word,uses,prefix){
      const card=node('article','','a1-vocabulary-word');
      card.append(heading(word.en,prefix+'-'+word.id,cardNarration(word,uses),'h3'));
      for(const use of uses){
        const box=node('div','','a1-vocabulary-use');
        box.append(
          node('p',(number===3&&use.part==='v'?'动词':use.label)+' · '+cardGloss(word,use)),
          highlight(node('p','','a1-vocabulary-example'),use.sentence,word.en),
          node('p',cardTranslation(word,use))
        );
        if(use.skeleton)box.append(node('p','语法结构：'+use.skeleton,'a1-vocabulary-skeleton'));
        const why=explanation(word,use);
        if(why)box.append(node('p',why));
        const prep=prepCard(word,use);if(prep)prepDetails(box,word,prep);
        card.append(box);
      }
      return card;
    }
    function wordList(items,id,listSpeaker){
      const details=node('details','','a1-vocabulary-section');
      const caption=(id==='extra'?'补充词表':items.length?items[0].word.en+' – '+items.at(-1).word.en:'词表')+'（'+items.length+'）';
      const summary=node('summary');
      summary.append(node('span',caption,'a1-vocab-caption'));
      const grid=node('div','','a1-vocabulary-list');
      details.append(summary,grid);
      const build=()=>{
        if(!grid.childElementCount)grid.append(...items.map(({word,uses})=>card(word,uses,id)));
      };
      // 组喇叭的读点 id 必须逐组唯一，否则同一类词里后一组会覆盖前一组的朗读内容
      const groupKey=id+'-'+(items.length?items[0].word.id:'g');
      if(listSpeaker&&items.length)summary.append(listSpeaker(items,groupKey,details,grid));
      details.addEventListener('toggle',()=>{if(details.open)build();});
      return details;
    }
    const listSpeaker=(items,id,details,grid)=>groupSpeaker('朗读这一组的 '+items.length+' 个词',id+'-group',items,details,grid);
    const reviewIntro='同一拼写，不同词类。同一个词，换个词类，意思和用法就不一样。这一课把前面几课学过的这类词放在一起对照复习。';
    const tip=number===10?reviewIntro:number===8?'这一课全是形容词。形容词放在名词前说清它是什么样，也可以跟在 be 后面说主语的状态：a cold night（一个寒冷的夜晚），The night is cold.（夜晚很冷）。卡片只给词、义和例句和原有解说。':number===9?'这一课全是副词。副词说明动作怎么做、程度多少、时间地点：run fast（跑得快）、very cold（很冷）、Come here（来这里）。卡片只给词、义、例句和原有解说。':number===6?'这一课全是名词。卡片只给词、义和例句：能给它加 a / an、能给它起名字，它就落在名词这一类。a 与 an 怎么分，回头看第五课冠词课的说明。':number===5?'这一课讲冠词和名词怎么搭。先给一张汇总：冠词有 a、an、the 和「不加」四种，怎么选看单数可数、是否特指。然后分开讲：a 怎么用、an 怎么用、the 怎么用、什么情况不加（以及 my、your、this 这类限定词为什么不能再加冠词）。最后归拢哪些词能换着用。':number===7?'这一课按四类讲动词：实义动词、系动词、助动词、情态动词。判断时先看它后面接什么——自己带动作或状态、句子靠它撑起来的是实义动词；把主语和后面的描述连起来的是系动词；自己不表示动作、只帮忙提问否定或凑时态的是助动词；给后面动词加“必须、将会”态度的是情态动词。有的词会换类，同一个词后面接的东西不一样就可能是不同类型，课末再总结。':'这堂课按九大词类学四字母常用词。先看这一类词在句中起什么作用，再学词义和例句。判断词类时，可以观察位置，也要看它怎样和其他词搭配。';
    const intro=node('section','','a1-block');
    const introTitle=number===3?'九大词类':number===4?'这一课讲什么：可数名词与不可数名词':number===5?'本课导读':number===6?'名词在句子里起什么作用？':number===7?'动词的四种用法':number===8?'形容词在句子里起什么作用？':number===9?'副词在句子里起什么作用？':'同一拼写，不同词类';
    if(number===6&&window.WMLesson6Nouns){
      root.append(audioStatus);
      function wordCard(word,meaning,id,visibleQueue){
        const control=button('',async()=>{
          stop();const current=token;
          if(visibleQueue){const parts=visibleQueue();if(!parts.length)return;audio.registerNarration(id,parts);}
          playing=control;control.paint(true);audioStatus.textContent='';
          const ok=await audio.play('section-'+id);
          if(current!==token)return;
          playing=null;control.paint(false);
          if(ok===false)audioStatus.textContent='点读未完成，请重试。';
        },'l6-word');
        control.append(node('span',word,'l6-en'),node('span',meaning,'l6-zh'));
        control.setAttribute('aria-label',word+'，'+meaning);
        control.paint=active=>control.setAttribute('aria-pressed',String(active));
        control.paint(false);
        audio.registerNarration(id,[{...en(word),card:control},{...zh(meaning),card:control}]);
        return control;
      }
      window.WMLesson6Nouns.render(root,{node,speaker,en,zh,wordCard,stop,words,page:splitPage,vocabulary:window.WMNounSplitVocabulary});
      if(splitPage){

        audio.prewarmPage?.();
        window.addEventListener('pagehide',stop);
        return; // New classroom subdivisions only; old practice IDs and data remain available via legacyNouns=1.
      }
    }else{
      intro.append(heading(introTitle,'4ch1-intro',[tip]),node('p',tip));
      root.append(window.WMNounCourseNav.heading(number),audioStatus,intro);
    }

    const bySpelling=(a,b)=>a.en.localeCompare(b.en,'en');
    const sortedWords=[...teachingData.targets].sort(bySpelling);
    for(const [part,entry] of Object.entries(number===10||number===7||number===5||number===4||(number===6&&window.WMLesson6Nouns)?{}:classes)){
      const id='4ch1-class-'+part;
      const section=node('section','','a1-block');
      section.dataset.wordClass=part;
      const entries=sortedWords.map(word=>({word,uses:word.uses.filter(use=>use.part===part)}))
        .filter(({uses})=>uses.length);
      if(!entries.length)continue;
      const example=entries.find(({word})=>word.en===entry.example)||entries[0];
      const rest=entries.filter(item=>item!==example);
      const articles=part==='d'?teachingData.words.filter(word=>word.exampleOnly):[];
      const readEntries=items=>items.flatMap(({word,uses})=>uses.flatMap(use=>narration(word,use)));
      const L3=number===3?lesson3Overview:null;
      const blurbParts=part==='n'&&number===5&&WMVocabulary4.nounArticleIntro
        ? WMVocabulary4.nounArticleIntro.split(/\n\n+/).filter(Boolean).map(t=>t.trim())
        : [];
      let headParts=[entry.label+(entry.en?'，'+entry.en:'')+'。'+entry.intro].concat(blurbParts);
      if(L3){
        headParts=[entry.label+(entry.en?' · '+entry.en:''),(L3.defs&&L3.defs[part]?L3.defs[part]:entry.intro)];

      }
      const sectionTitle=entry.label+(entry.en?' · '+entry.en:'');
      const fullPrep=part==='p'&&!!prepData;
      if(fullPrep){
        const segments=[[zh(sectionTitle),...prepData.intro.map(zh)],cardNarration(example.word,example.uses)];
        for(let i=0;i<rest.length;i+=25){const group=rest.slice(i,i+25);segments.push([zh(group[0].word.en+' – '+group.at(-1).word.en+'（'+group.length+'）')],...group.map(({word,uses})=>cardNarration(word,uses)));}
        const top=heading(sectionTitle,id,segments.flat(),'h2',segments);
        top.querySelector('button')?.addEventListener('click',()=>{if(top.querySelector('button')?.getAttribute('aria-pressed')!=='true')section.querySelectorAll('details').forEach(d=>d.open=true);},{capture:true});
        section.append(top,...prepData.intro.map(t=>node('p',t)));
      }else section.append(heading(sectionTitle,id,headParts),
        node('p',L3&&L3.defs&&L3.defs[part]?L3.defs[part]:entry.intro));
      if(part==='n'&&number===5&&WMVocabulary4.nounArticleIntro){
        const blurb=node('div',null,'a1-vocabulary-note');
        blurbParts.forEach(function(t){blurb.append(node('p',t));});
        section.append(blurb);
      }
      section.append(card(example.word,example.uses,id));
      for(const article of articles)section.append(card(article,article.uses,id));
      const groupSize=number===3?25:number===4?25:25;
      for(let i=0;i<rest.length;i+=groupSize)section.append(wordList(rest.slice(i,i+groupSize),id,listSpeaker));
      root.append(section);
    }

    if(number===4){
      const CC=WMVocabulary4.countCourse;
      if(CC){
        function prose(label,id,lines,tag){
          const section=node('section','','a1-block');
          section.append(heading(label,id,[zh(label+'。')].concat(lines.map(zh)),tag||'h2'));
          lines.forEach(t=>section.append(node('p',t)));
          return section;
        }
        intro.replaceChildren(heading('本课导读','4ch3-intro',
          [zh('本课导读。')].concat(CC.intro.map(zh)),'h2'),
          ...CC.intro.map(t=>node('p',t)));
        root.append(prose('为什么明明不是复数，还带 s','4ch3-swhy',CC.sWhy));

        function catSection(label,id,lines,cats,kind){
          const section=node('section','','a1-block');
          section.append(heading(label,id,[zh(label+'。')].concat(lines.map(zh)),'h2'));
          lines.forEach(t=>section.append(node('p',t)));
          cats.forEach((pair,ci)=>{
            const cat=pair[0],ens=pair[1];
            const items=sortedWords.map(word=>({word,uses:word.uses.filter(use=>use.part==='n'&&use.countKind===kind&&use.countCat===cat)}))
              .filter(({word,uses})=>uses.length&&ens.indexOf(word.en)>=0);
            if(!items.length)return;
            section.append(node('h3',cat+'（'+items.length+'）','a1-vocab-caption'));
            section.append(card(items[0].word,items[0].uses,id+'-'+ci));
            if(items.length>1)section.append(wordList(items.slice(1),id+'-'+ci,listSpeaker));
          });
          root.append(section);
        }
        catSection('可数名词：能一个一个数','4ch3-count',CC.countIntro,WMVocabulary4.countMeta.countCats,'count');
        catSection('不可数名词：不能一个一个数','4ch3-uncount',CC.uncountIntro,WMVocabulary4.countMeta.uncountCats,'uncount');

        const dual=node('section','','a1-block');
        const dualId='4ch3-dual';
        dual.append(heading('同一拼写，有时可数有时不可数',dualId,[zh('同一拼写，有时可数有时不可数。')].concat(CC.dualIntro.map(zh)),'h2'));
        CC.dualIntro.forEach(t=>dual.append(node('p',t)));
        CC.dual.forEach((d,di)=>{
          const word=sortedWords.find(w=>w.en===d.en)||{id:'4ch3-'+d.en,en:d.en};
          const base=word.uses[0];
          if(!base)return;
          const mk=(side,index,kind)=>{
            const gloss=side[2].split('，')[0];
            return Object.assign({},base,{id:base.id+'-dual-'+index,gloss,zh:gloss,sentence:side[0],sentenceZh:side[1],countKind:kind,
              silent:false,note:'这一句里 '+word.en+' 指'+gloss+'，'+(kind==='count'?'是能数出来的，所以可数。':'是不能一个一个数的，所以不可数。')});
          };
          const kindOf=side=>side[2].indexOf('不可数')>=0?'uncount':'count';
          const uses=[mk(d.a,0,kindOf(d.a)),mk(d.b,1,kindOf(d.b))];
          dual.append(card(word,uses,dualId+'-'+di));
        });
        root.append(dual);

        root.append(prose('一眼判：可数还是不可数','4ch3-rule',CC.rule));
        const bridge=prose('接到下一课：冠词怎么选','4ch3-bridge',CC.bridge.concat([CC.guardNote]));
        root.append(bridge);
      }
    }
    if(number===5){
      const ART=WMVocabulary4.articleCourse;
      if(ART){
        const blocks=[['汇总：冠词和名词怎么搭','4ch2-article-intro',ART.intro,null],
          ['a 的用法','4ch2-article-a',ART.rules.a,'a'],
          ['an 的用法','4ch2-article-an',ART.rules.an,'an'],
          ['the 的用法','4ch2-article-the',ART.rules.the,'the'],
          ['不加冠词，还有限定词','4ch2-article-zero',ART.rules.zero,'zero'],
          ['最后汇总：哪些词能换着用','4ch2-article-final',ART.summary,null]];
        for(const [label,id,lines,kind] of blocks){
          const section=node('section','','a1-block');
          section.append(heading(label,id,[zh(label+'。')].concat(lines.map(zh)),'h2'));
          lines.forEach(line=>section.append(node('p',line)));
          if(kind){
            const items=sortedWords.map(word=>({word,uses:word.uses.filter(use=>use.part==='n')}))
              .filter(({uses})=>uses.length&&(kind==='zero'?(uses[0].artKind==='det'||uses[0].artKind==='none'):uses[0].artKind===kind));
            if(items.length){
              section.append(card(items[0].word,items[0].uses,id));
              for(let i=1;i<items.length;i+=25)section.append(wordList(items.slice(i,i+25),id,listSpeaker));
            }
          }
          root.append(section);
        }
      }
    }
    if(number===7){
      const groups=[['实义动词','verb-main','实义动词是最“实”的那类动词：句子里到底干了什么、有什么、知道什么，都由它说。We swim in the sea. 这句里，只有 swim 在说我们干的事；把它删掉，这句话就散了。所以它自己能把意思撑起来：后面可以不接东西（We swim.），也可以接上被做的那一样（We help our pals.）。','We swim in the sea.'],
        ['系动词','verb-link','它不在说动作，而是把前面的主语和后面的描述连起来，说明主语是什么样。所以它后面接“什么样的”，不接动作的对象：You seem sad.（对）／You seem a sad.（错）','You seem sad.'],
        ['助动词','verb-aux','它自己没有任何动作，只帮忙变问句、否定或凑时态，真正的动作在后面。所以它后面要跟真正的动词：Does she like it?','Does she like it?'],
        ['情态动词','verb-modal','它也不表示动作，只给后面的动词加上“必须、将会”这层态度。所以它后面跟动词原形，不加 to，也不加 -ed：You must go.','You must go.']];
      for(const [label,key,intro,sample] of groups){
        const id='4ch5-'+key;
        const items=[...targets].filter(w=>w.uses.some(u=>u.part==='v'&&u.sub===label)).sort(bySpelling)
          .map(word=>({word,uses:word.uses.filter(u=>u.part==='v')}));
        if(!items.length)continue;
        const section=node('section','','a1-block');
        section.append(heading(label,id,[zh(label+'。'+intro),zh('例：'+sample)],'h2'),node('p',intro),node('p','例：'+sample,'a1-vocabulary-sample'));
        const example=items[0],rest=items.slice(1);
        section.append(card(example.word,example.uses,id));
        const groupSize=label==='实义动词'?25:25;
        for(let i=0;i<rest.length;i+=groupSize)section.append(wordList(rest.slice(i,i+groupSize),id,listSpeaker));
        root.append(section);
      }
      const close=node('section','','a1-block a1-vocabulary-summary');
      const summaryLines=['最后记住两件事。','一、有些词是会变的：be（am/is/are/was/were/been）、have、do/does/did、look、feel、seem、grow、turn、keep、stay、get 这类，同一个词在不同句子里可能是系动词、助动词，也可能是实义动词，全看它后面接什么。接“什么样的”描述就是系动词（You seem sad.）；接过去分词帮忙构成完成时就是助动词（I have done my work.）；自己带动作、带对象就是实义动词（Look at the map.）。',
       '二、大部分实义动词是固定的：swim、call、help、hate 走到哪句都在说动作，不会变成别的类。','所以判断永远先看它后面那个词，再定类型，不用背单词表。'];
      close.append(heading('课末总结：哪些词会换类','4ch5-summary',[zh('课末总结：哪些词会换类')].concat(summaryLines.map(zh)),'h2'));
      summaryLines.forEach(t=>close.append(node('p',t)));
      root.append(close);
    }

    if(number===10){
      const id='4ch7-all';
      const section=node('section','','a1-block');
      const items=sortedWords.map(word=>({word,uses:word.uses}));
      for(let i=0;i<items.length;i+=10)section.append(wordList(items.slice(i,i+10),id,listSpeaker));
      root.append(section);
    }
    if(number===3&&WMVocabulary4.lesson3){
      const L3=lesson3Overview;
      const rowParts=row=>{
        const lines=[en(row[0]),zh(row[1]),zh(row[2])];
        if(row[3])lines.push(zh('示例：'),en(row[3]));
        if(row[4])lines.push(zh(row[4]));
        if(row[5])lines.push(zh(row[5]));
        return lines;
      };
      const verbParts=([label,sentence,translation,why])=>[zh(label),en(sentence),zh(translation),zh(why)];
      const title='这一课讲什么：九大词类';
      const leadParts=[zh(title),...L3.lead.map(zh)];
      const ordinary=L3.table.filter(row=>row[0]!=='Verb'),verb=L3.table.find(row=>row[0]==='Verb');
      const segments=[[...leadParts,zh('九类一览')],...ordinary.map(rowParts)];
      intro.replaceChildren(heading(title,'4ch1-intro',segments.flat(),'h2',segments),
        ...L3.lead.map(t=>node('p',t)));
      const table=node('div',null,'a1-vocabulary-note');
      table.append(node('h3','九类一览','a1-vocab-caption'));
      function renderRow(row,i,verbGroup=false){
        const line=node('div',null,'a1-class-row');
        const head=node('div','','a1-block-heading');
        const label=verbGroup?'动词基础定义':row[0]+' · '+row[1];
        const parts=verbGroup?[zh(label),...rowParts(row).slice(2)]:rowParts(row);
        head.append(node('strong',label,'a1-class-name'),speaker('朗读'+label,'4ch1-overview-'+i,parts));
        line.append(head,node('p',row[2],'a1-class-desc'));
        if(row[3]){
          const sample=node('p',null,'a1-class-sample-line');
          sample.append(node('span','示例：','a1-class-sample-label'));
          bolded(sample,row[3],(L3.tableHits&&L3.tableHits[row[0].toLowerCase()])||[]);
          line.append(sample);
          if(row[4])line.append(node('p',row[4],'a1-class-translation'));
          if(row[5])line.append(node('p',row[5],'a1-class-why'));
        }
        return line;
      }
      ordinary.forEach((row,i)=>table.append(renderRow(row,i)));
      if(verb){
        const group=node('details','','a1-vocabulary-section');
        const top=node('summary');top.append(node('span','Verb · 动词','a1-vocab-caption'));
        const verbSegments=[[en('Verb'),zh('动词'),zh('动词基础定义'),...rowParts(verb).slice(2)],...(L3.verbExamples||[]).map(verbParts)];
        top.append(speaker('朗读完整动词讲解','4ch1-overview-verb-all',verbSegments.flat(),verbSegments,group));
        group.append(top,renderRow(verb,8,true));
        (L3.verbExamples||[]).forEach((item,j)=>{
          const [label,sentence,translation,why]=item;
          const line=node('div','','a1-class-row'),subhead=node('div','','a1-block-heading');
          subhead.append(node('p',label,'a1-class-name'),speaker('朗读'+label,'4ch1-overview-verb-'+j,verbParts(item)));
          line.append(subhead,node('p',sentence,'a1-class-sample-line'),node('p',translation,'a1-class-translation'),node('p',why,'a1-class-why'));
          group.append(line);
        });
        table.append(group);
      }
      intro.append(table);
    }
    // Official classroom word lists are immutable during rendering. Cross-lesson review stays in the review queue.
    if(number===3&&WMVocabulary4.lesson3){
      const L3=lesson3Overview,id='4ch1-summary';
      const close=node('section','','a1-block a1-vocabulary-summary');
      const conclusion=L3.summaryConclusion;
      const summaryTitle='课堂知识总结：从作用判断词类';
      const itemParts=([label,rule,sentence,translation,why])=>[zh(label),zh(rule),en(sentence),zh(translation),zh(why)];
      const groups=L3.summaryGroups;
      const sections=[[zh(summaryTitle),...L3.summaryLead.map(zh)],...groups.flatMap(g=>[[en(g.word)],...g.items.map(itemParts)]),[zh(conclusion)]];
      close.append(heading(summaryTitle,id,sections.flat(),'h2',sections));
      L3.summaryLead.forEach(t=>close.append(node('p',t)));
      groups.forEach(g=>{
        const box=node('div',null,'a1-vocabulary-note');
        const parts=[[en(g.word)],...g.items.map(itemParts)];
        box.append(heading(g.word,id+'-'+g.word,parts.flat(),'h3',parts));
        g.items.forEach((item,j)=>{
          const [label,rule,sentence,translation,why]=item;
          const line=node('div','','a1-class-sample'),head=node('div','','a1-block-heading');
          head.append(node('strong',label),speaker('朗读'+g.word+' '+label,id+'-'+g.word+'-'+j,itemParts(item)));
          line.append(head,node('p',rule),highlight(node('p','','a1-vocabulary-example'),sentence,g.word),node('p',translation,'a1-class-translation'),node('p',why,'a1-class-why'));
          box.append(line);
        });
        close.append(box);
      });
      close.append(node('p',conclusion));
      root.append(close);
    }

    if(number===4){window.WMNounSplitPractice.mount(root,4);audio.prewarmPage?.();window.addEventListener('pagehide',stop);return;}
    let record=read().__goldyReplay||read(),timer,cursor=-1;
    const nav=()=>({first:()=>order.findIndex(q=>!done(q)),nextPending:i=>{for(let n=1;n<=order.length;n++){const p=(i+n)%order.length;if(!done(order[p]))return p;}return -1;},done,step:(i,d)=>Math.max(0,Math.min(order.length-1,i+d))});
    const status=node('span','','a1-assessment-status');
    status.setAttribute('role','status');
    const actions=node('div','','a1-assessment-actions');
    const task=node('section','','a1-block');task.id='a1-assessment';task.hidden=true;
    const start=button('课堂练习',open);
    const match=node('a','魔法配对','a1-button');match.href='word-match.html?level='+number+'&from=journey';
    actions.append(start,status);
    root.append(actions,task,match);
    const order=[...questions,...window.WMQuizReview.take(String(number))];
    const done=q=>q.__review?!!q.__done:record[q.id]===q.signature;

    function save(){
      try { localStorage.setItem(key,JSON.stringify({...read(),...Object.fromEntries(Object.entries(record).filter(([k,v])=>k!=='__goldyReplay'&&typeof v==='string')), ...(read().__goldyReplay?{__goldyReplay:record}:{})}));return true; }
      catch { return false; }
    }
    function refresh(left=order.filter(q=>!done(q)).length){
      const historical=complete();status.textContent=historical?'✓ 已完成':left?left+' 题待答':'✓ 已完成';
      status.classList.toggle('a1-assessment-complete',historical||!left);
    }
    function open(){
      task.hidden=false;
      if(nav)cursor=nav().first();
      draw();
      task.scrollIntoView({block:'start'});
    }
    function draw(){
      clearTimeout(timer);stop();
      const left=order.filter(q=>!done(q));
      refresh(left.length);
      if(cursor<0&&left.length)cursor=nav().first();
      if(cursor<0){
        task.replaceChildren(node('h2','✓ 已完成','a1-assessment-complete'),
          button('重新练习',()=>{localStorage.setItem(key,JSON.stringify({...read(),__goldyReplay:{}}));record={};cursor=nav().first();draw();}));
        task.append(navigationRow(order.length));return;
      }
      const current=order[cursor];
      if(current.__review){
        const block=window.WMQuizReview.question(current,{index:cursor,total:order.length,
          onRight:q=>{window.WMQuizReview.resolve(String(number),q);refresh();timer=setTimeout(()=>{cursor=nav().nextPending(cursor);draw();},850);},
          onWrong:(q,chosen)=>{window.WMQuizReview.attach(String(number),order,q,chosen);refresh();}
        });
        task.replaceChildren(...block.children,navigationRow(cursor));return;
      }
      const {id,mode,word,use,signature}=current;
      const answered=!!nav&&nav().done(current);
      const correct=mode==='class'?(number===3&&use.part==='v'?'动词':use.label):use.zh;
      const allLabels=Object.values(classes).map(entry=>entry.label);
      const startAt=nav?cursor:questions.length-left.length;
      const related=word.uses.filter(candidate=>candidate!==use).map(candidate=>mode==='class'?candidate.label:candidate.zh);
      const offset=(startAt*41)%words.length;
      const meaningChoices=Array.from({length:14},(_,index)=>words[(offset+index)%words.length].main);
      const other=mode==='focus'?current.alternatives:mode==='class'?allLabels.slice(startAt%9).concat(allLabels.slice(0,startAt%9)):meaningChoices;
      const reviewed=number===3&&window.WMLesson3Final;
      const choices=reviewed?reviewed.choices(word,use,mode,classes):number===3&&mode==='meaning'?lesson3Distractors(word,use):[...new Set([...related,...other])].filter(label=>label!==correct).slice(0,3);
      if(!reviewed)choices.splice(startAt%4,0,correct);
      const prompt=number===3&&mode==='meaning'&&use.quizPrompt?use.quizPrompt:mode==='focus'?(number===5?'选择适合填空的词。':number===4?'判断这个名词是可数还是不可数。':'高亮动词在这句里起什么作用？'):mode==='class'?'高亮词在这句里属于哪个词类？':'高亮词在这句里是什么意思？';
      const optionBox=node('div','','a1-ability-answer');
      const feedback=node('p','','a1-ability-status');
      feedback.setAttribute('role','status');
      let locked=answered;
      const options=choices.map(choice=>button(choice,()=>{
        if(locked)return;
        const ok=choice===correct;
        for(const option of options)delete option.dataset.answerResult;
        options[choices.indexOf(choice)].dataset.answerResult=ok?'correct':'wrong';
        feedback.dataset.state=ok?'correct':'wrong';
        if(!ok){
          feedback.textContent='再看看高亮词和句子里的其他词。';
          window.WMQuizReview?.append(String(number),{
            id:'4ch:'+number+':'+id+':'+mode,
            prompt,audioText:use.sentence,
            extra:use.sentence,
            choices:[...choices],
            answers:[correct],
            multi:false
          },order,null,[choice]);refresh();task.querySelector('.a1-quiz-nav')?.replaceWith(navigationRow(cursor));
          return;
        }
        locked=true;stop();
        for(const option of options)option.disabled=true;
        record[id]=signature;
        feedback.textContent=save()?'✓ Correct!':'✓ Correct! · 未能保存进度';
        void window.WMStudySound?.ding();
        refresh();
        if(nav){
          task.firstElementChild?.setAttribute('data-answered','true');
          task.querySelector('[data-assessment-check]')?.removeAttribute('hidden');
        }
        timer=setTimeout(()=>{if(nav)cursor=nav().nextPending(cursor);draw();},850);
      }));
      if(answered){
        for(const option of options)option.disabled=true;
        options[choices.indexOf(correct)].dataset.answerResult='correct';
        feedback.dataset.state='correct';feedback.textContent='✓ Correct!';
      }
      options.forEach((b,i)=>window.WMQuizReview.renderCopy(b,choices[i],'choice'));
      optionBox.append(...options);
      const title='课堂练习 · '+(startAt+1)+' / '+order.length;

      const quizUI=window.WMQuizReview,head=node('div','','a1-block-heading');
      head.append(node('h2',title),quizUI.questionSpeaker('4ch1-question-'+id,()=>quizUI.questionParts(prompt,use.sentence,choices)));
      task.replaceChildren(head,quizUI.renderCopy(node('p'),prompt),highlight(node('p','','a1-vocabulary-example goldy-quiz-copy'),use.sentence,word.en),optionBox,feedback);
      if(nav){
        const check=node('span',' ✅');
        check.hidden=!answered;
        check.dataset.assessmentCheck='';
        task.firstElementChild?.querySelector('h2')?.append(check);
        if(answered)task.firstElementChild?.setAttribute('data-answered','true');
        task.append(navigationRow(cursor));
        if(!left.length)task.append(button('返回完成页',()=>{cursor=-1;draw();}));
      }
    }
    function navigationRow(index){
      const row=node('div','','a1-assessment-actions a1-quiz-nav');
      row.style.display='flex';row.style.justifyContent='space-between';row.style.gap='12px';
      const move=delta=>{clearTimeout(timer);cursor=nav().step(index,delta);draw();};
      const prev=button('◀',()=>move(-1),'a1-button');
      const next=button('▶',()=>move(1),'a1-button');
      prev.setAttribute('aria-label','上一题');next.setAttribute('aria-label','下一题');
      prev.disabled=index<=0;next.disabled=index>=order.length-1;
      for(const control of [prev,next]){
        control.style.minWidth='44px';
        control.style.minHeight='44px';
      }
      row.append(prev,next);return row;
    }
    refresh();
    if(number===3||number===6)audio.prewarmPage?.();
    if(location.hash==='#a1-assessment')open();
    window.addEventListener('pagehide',()=>{clearTimeout(timer);stop()});
    window.addEventListener('pageshow',event=>{if(event.persisted&&!task.hidden){record=read();draw()}});
  }
  function reviewSource(useId) {
    for (const word of teachingData.words) {
      const use=word.uses.find(row=>row.id===useId);
      if (!use) continue;
      const prep=prepCard(word,use);
      return {word,use,gloss:cardGloss(word,use),translation:cardTranslation(word,use),
        explanation:explanation(word,use),definition:lesson3Overview?.defs?.[use.part]||classes[use.part]?.intro,
        prep,prepIntro:prep?prepData.intro:null};
    }
    if (number===3) {
      for (const word of courseData.words) {
        const use=word.uses.find(row=>row.id===useId);
        if (!use) continue;
        const group=lesson3Overview.summaryGroups?.find(row=>row.word===word.en);
        const summary=group?.items.find(row=>row[2]===use.sentence && row[3]===use.sentenceZh);
        if (summary) return {word,use,gloss:use.gloss,translation:use.sentenceZh,
          explanation:summary[4],definition:lesson3Overview.defs[use.part],summaryRule:summary[1]};
      }
    }
    return null;
  }
  return {mount,complete,reviewSource};
  }
  window.WMVocabularyClassrooms=Object.fromEntries(Object.entries(WMVocabulary4.courses).map(([id,c])=>[id,makeClassroom(c)]));
})();



