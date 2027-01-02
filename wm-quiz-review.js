/* 课堂练习：保留当前题，当堂与跨课复习独立持久化。 */
window.WMQuizReview=(function(){
  'use strict';
  const KEY='goldy-quiz-review';
  const FLOW=window.WMFormalCourseFlow;
  const LOCAL='goldy-quiz-review-local-v1',HISTORY='goldy-quiz-review-history-v1';let serial=0,inspection=0;
  function read(){try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');if(!v||typeof v!=='object')return {};if(FLOW.migrateQuiz(v)&&!inspection)write(v);return v}catch{return {}}}
  function write(v){try{localStorage.setItem(KEY,JSON.stringify(v))}catch{}}
  function nextKey(lesson){const n=FLOW.next(lesson);return n===null?null:String(n)}
  function record(lesson,item){
    if(!item||!item.id||!item.answers||!item.answers.length)return;
    const target=nextKey(lesson);
    if(!target)return;
    const v=read();
    const bucket=v[target]||(v[target]=[]);
    if(!bucket.some(x=>x.id===item.id))bucket.push(item);
    write(v);
  }
  function localRead(){try{return JSON.parse(localStorage.getItem(LOCAL)||'{}')||{}}catch{return {}}}
  function localWrite(v){try{localStorage.setItem(LOCAL,JSON.stringify(v))}catch{}}
  function base(item){return item.baseId||item.id}
  function append(lesson,item,order,current=null,chosen){
    const clean={...item,id:base(item),baseId:base(item)};delete clean.__review;delete clean.__local;delete clean.__done;delete clean.__formal;
    record(lesson,clean);
    try{window.WMErrorLedger?.recordQuiz(lesson,item,chosen);}catch{}
    try{const history=JSON.parse(localStorage.getItem(HISTORY)||'{}');const h=history[String(lesson)]??={};const previous=h[clean.baseId];h[clean.baseId]={id:clean.baseId,attempts:(previous?.attempts||0)+1,lastWrongAt:new Date().toISOString(),firstWrongAt:previous?.firstWrongAt||new Date().toISOString()};localStorage.setItem(HISTORY,JSON.stringify(history));}catch{}
    const v=localRead(),key=String(lesson),bucket=v[key]||(v[key]=[]);
    let pending=bucket.find(q=>q.baseId===clean.baseId&&q.id!==current?.id);
    if(!pending){pending={...clean,id:'local:'+clean.baseId+':'+Date.now().toString(36)+':'+(++serial),__review:true,__local:true};bucket.push(pending);localWrite(v);}
    if(order&&!order.some(q=>q.id===pending.id))order.push({...pending});
    return pending;
  }
  // Extra taught terms have their own stable IDs/signatures in the existing synced practice record.
  // Keep all prior core question types and signatures (including the 133 article questions).
  const FORMAL='goldy-vocabulary-4:practice';
  function formalQuestions(lesson){
    const n=Number(lesson),entry=window.WMWordBank?.registry.get(n);if(!entry||n===1001)return [];
    const extras=n===1||n===4||n===6?entry.extraWords:[];
    const pool=[...new Set(entry.words.map(w=>w.zh||w.main||w.uses?.[0]?.zh).filter(Boolean))];
    return extras.map(w=>{
      const answer=w.zh||w.main||w.uses?.[0]?.zh;
      const alternatives=pool.filter(x=>x!==answer).slice(0,3);
      const id='formal:'+n+':word:'+w.id;
      const choices=[answer,...alternatives];const shift=id.length%choices.length;choices.push(...choices.splice(0,shift));
      return {id,baseId:id,prompt:'“'+w.en+'” 的中文意思是什么？',extra:w.en,audioText:w.en,choices,answers:[answer],multi:false,__formal:true,__review:true,signature:JSON.stringify([w.en,answer])};
    });
  }
  function formalRecord(){try{return JSON.parse(localStorage.getItem(FORMAL)||'{}')||{}}catch{return {}}}
  function currentIntroNavigation(q){
    const id=String(q.baseId||q.id||'');
    const intro=window.WMGettingStarted;
    const qi=Number(/^intro-quiz-(\d+)$/.exec(id)?.[1]);
    if(!intro||!Number.isInteger(qi))return q;
    const sentence=qi>=10?intro.questionItems?.[qi-10]:null;
    // 1625 was not released. If a test save contains an old coverage-question copy,
    // refresh only the rendered question. Keep IDs, attempts, dates and raw evidence.
    if(sentence && qi>=10){
      const current=intro.displayedPracticeQuestion?.(qi);
      return current?{...q,prompt:current[0],extra:current[1],choices:[...current[2]],answers:[current[2][current[3]]],multi:false}:q;
    }
    if(qi!==1&&qi!==4&&sentence?.id!=='intro-sentence-2-0')return q;
    const current=intro.practiceQuestions[qi];if(!current)return q;
    const replaceLabel=x=>typeof x==='string'?x.replace(/\bGrowth\b/g,'Match').replace('Growth 打开魔法配对','Match（配对）打开魔法配对'):x;
    const choices=(q.choices||[]).map(replaceLabel),answers=(q.answers||[]).map(replaceLabel);
    if(sentence?.id==='intro-sentence-2-0'){
      const old=q.answers?.[0];const newAnswer=current[2][current[3]];
      return {...q,prompt:current[0],choices:(q.choices||[]).map(x=>x===old?newAnswer:replaceLabel(x)),answers:[newAnswer],extra:current[1]};
    }
    return {...q,choices,answers};
  }
  function take(lesson){return [...formalQuestions(lesson).filter(q=>formalRecord()[q.id]!==q.signature),...(read()[String(lesson)]||[]).map(x=>currentIntroNavigation({...x,__review:true})),...(localRead()[String(lesson)]||[]).map(x=>currentIntroNavigation({...x,__review:true,__local:true}))]}
  function resolve(lesson,item){
    if(item.__formal){try{localStorage.setItem(FORMAL,JSON.stringify({...formalRecord(),[item.id]:item.signature}));}catch{}}
    else if(item.__local){const v=localRead(),key=String(lesson);v[key]=(v[key]||[]).filter(q=>q.id!==item.id);localWrite(v);}
    else clear(lesson,item.id);
    try{window.WMErrorLedger?.recordQuizCorrect(lesson,item);}catch{}
    item.__done=true;
  }
  function outstanding(lesson){return take(lesson).length}
  function attach(lesson,order,item,chosen){
    append(lesson,item,order,item.__review?item:null,chosen);
  }
  function clear(lesson,id){
    const v=read();const k=String(lesson);if(!v[k])return;
    v[k]=v[k].filter(x=>x.id!==id);
    if(!v[k].length)delete v[k];
    write(v);
  }
  function count(lesson){return (read()[String(lesson)]||[]).length}

  function el(tag,text,cls){const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n}
  function btn(text,action,cls){const b=el('button',text,cls||'a1-button');b.type='button';b.onclick=action;return b}

  // One display model for ordinary and review questions. Never rewrite stored answers.
  const han=/\p{Script=Han}/u, latin=/[A-Za-z]/;
  const rawChoices=new WeakMap();
  function lines(value,kind='text'){
    const text=String(value??'');
    const result=[];
    for(const raw of text.split(/\r\n?|\n/)){
      if(!raw.trim())continue;
      const line=raw.trim();
      if(han.test(line)&&latin.test(line)){
        // Explicit bilingual separator or translated sentence in parentheses.
        const sep=line.match(/^(.+?)\s*[·｜|]\s*(.+)$/u);
        const par=line.match(/^([^\p{Script=Han}]+?)\s*[（(]([^）)]+[\p{Script=Han}][^）)]*)[）)]$/u)||line.match(/^([^\p{Script=Han}]+?)\s*[（(]([\p{Script=Han}][^）)]*)[）)]$/u);
        const tail=line.match(/^([^\p{Script=Han}]+?[?!.])\s*([\s\S]*\p{Script=Han}[\s\S]*)$/u);
        const reversed=kind==='choice'&&line.match(/^([\p{Script=Han}]{1,16})\s+([A-Za-z][A-Za-z\s'’\-/]+)$/u);
        const split=sep||par||tail||reversed;
        if(split){const a=split[1].trim(),b=split[2].trim();if(han.test(a)!==han.test(b)&&latin.test(han.test(a)?b:a)){result.push({text:han.test(a)?b:a,locale:'en-GB'},{text:han.test(a)?a:b,locale:'zh-CN'});continue;}}
      }
      result.push({text:line,locale:han.test(line)?'zh-CN':'en-GB'});
    }
    // Explicit separate Chinese/English lines: English first only for a bilingual pair.
    if(result.length===2&&result[0].locale==='zh-CN'&&result[1].locale==='en-GB')result.reverse();
    return result;
  }
  function renderCopy(node,value,kind='text'){
    const parts=lines(value,kind);node.classList.add('goldy-quiz-copy');
    if(kind==='choice')rawChoices.set(node,value);
    node.replaceChildren();const wrap=el('span','','goldy-quiz-lines');
    for(const part of parts){const line=el('span',part.text,'goldy-quiz-line');line.lang=part.locale;wrap.append(line);}
    node.append(wrap);return node;
  }
  function copyParts(node){
    const found=[...node.querySelectorAll('.goldy-quiz-line')];
    return found.length?found.map(n=>({text:n.textContent,locale:n.lang})):lines(node.textContent);
  }
  function speechParts(parts){
    return parts.flatMap(p=>{
      if(p.id)return [p];
      const text=String(p.text??'');
      const sound=window.WMA1Lesson?.sounds?.find(s=>s.en===text||s.ipa===text||'/'+s.ipa+'/'===text);
      if(sound)return [{id:sound.id}];
      const safe=window.WMMicrosoftVoice?.speechText?.(text)??text;
      return safe.trim()&&/[\p{L}\p{N}]/u.test(safe)?[{text:safe,locale:p.locale}]:[];
    });
  }
  function questionParts(prompt,extra,choices,{audioId,audioText,spelling,multi=false,selectionLabel}={}){
    const parts=[...lines(prompt),...lines(extra)];
    if(audioId)parts.push({id:audioId});
    else if(audioText&&/听|\blisten\b/i.test(String(prompt))&&!parts.some(p=>p.text.includes(audioText))&&spelling!==audioText)parts.push(...lines(audioText));
    if(spelling)parts.push(...lines(spelling));
    if(selectionLabel||multi)parts.push({text:selectionLabel||'多选',locale:'zh-CN'});
    for(const choice of choices||[])parts.push(...lines(choice,'choice'));
    return speechParts(parts);
  }
  function registerParts(id,parts){
    return parts.map((p,i)=>{const key=id+'-part-'+i;window.WMA1Audio.registerNarration(key,[p]);return 'section-'+key;});
  }
  function questionSpeaker(id,getParts){
    let active=false;const speaker=btn('',async()=>{
      if(active){window.WMA1Audio.stop();return;}
      const parts=speechParts(getParts());if(!parts.length)return;
      active=true;speaker.setAttribute('aria-pressed','true');
      window.WMStudyIcons?.set(speaker,'stop','停止朗读');
      try{const ok=await window.WMA1Audio.playSections(...registerParts(id,parts));if(ok===false&&active&&speaker.isConnected) speaker.title='朗读未完成，请重试';}
      catch{if(speaker.isConnected)speaker.title='朗读未完成，请重试';}
      finally{active=false;speaker.setAttribute('aria-pressed','false');window.WMStudyIcons?.set(speaker,'speaker','朗读题目');}
    },'a1-speaker');window.WMStudyIcons?.set(speaker,'speaker','朗读题目');return speaker;
  }

  /* 把一道跨课错题渲染成与课堂练习同款的题目块；答对/答错交给调用方处理 */
  function question(q,opts){
    const index=opts.index||0,total=opts.total||1;
    const head=el('div','','a1-block-heading');
    head.append(el('h2','课堂练习 · '+(index+1)+' / '+total));
    const speaker=questionSpeaker('review-audio-'+base(q),()=>questionParts(q.prompt,q.extra,q.choices,{audioId:q.audioId,audioText:q.audioText,spelling:q.spelling?.en,multi:q.multi}));head.append(speaker);
    const feedback=el('p','','a1-ability-status');
    feedback.setAttribute('role','status');
    const box=el('div','','a1-ability-answer');
    const selected=new Set();
    const answers=new Set(q.answers||[]);
    let submit=null,locked=!!q.__done;
    const judge=()=>{
      if(locked)return;
      locked=true;
      const picked=[...selected];
      if(picked.length===answers.size&&picked.every(v=>answers.has(v))){
        feedback.dataset.state='correct';
        feedback.textContent='✓ Correct!';
        head.querySelector('h2').append(window.WMQuizNav.badge(true));
        for(const b of box.querySelectorAll('button')){b.disabled=true;if(answers.has(rawChoices.get(b)))b.dataset.answerResult='correct';}
        if(submit)submit.disabled=true;
        void window.WMStudySound?.ding();
        opts.onRight?.(q);
        return;
      }
      feedback.dataset.state='wrong';
      feedback.textContent='再想一遍，试试其他答案。';
      for(const b of box.querySelectorAll('button'))if(selected.has(rawChoices.get(b)))b.dataset.answerResult=answers.has(rawChoices.get(b))?'correct':'wrong';
      opts.onWrong?.(q,[...selected]);
      locked=false;selected.clear();for(const b of box.querySelectorAll('button'))b.setAttribute('aria-pressed','false');if(submit)submit.disabled=true;
    };
    for(const choice of q.choices||[]){
      const b=btn(String(choice),()=>{
        if(locked)return;
        for(const b of box.querySelectorAll('button'))delete b.dataset.answerResult;
        if(q.multi){
          if(selected.has(choice))selected.delete(choice);else selected.add(choice);
          b.setAttribute('aria-pressed',String(selected.has(choice)));
          if(submit)submit.disabled=!selected.size;
          return;
        }
        selected.clear();selected.add(choice);
        b.setAttribute('aria-pressed','true');
        judge();
      });
      renderCopy(b,choice,'choice');b.setAttribute('aria-pressed','false');
      box.append(b);
    }
    if(q.multi){
      submit=btn('确认选择',judge);
      submit.disabled=true;
    }
    const parts=[head,renderCopy(el('p'),q.prompt||''),...(q.extra?[renderCopy(el('p'),q.extra)]:[])];
    if(q.spelling&&window.WMA1Phonics){const spelling=el('p','','a1-word-touch');WMA1Phonics.appendSpelling(spelling,q.spelling.en,q.spelling.ranges);parts.push(spelling);}
    if(q.multi)parts.push(el('p','多选'));
    if(q.__done){head.querySelector('h2').append(window.WMQuizNav.badge(true));feedback.textContent='✓ Correct!';feedback.dataset.state='correct';for(const b of box.querySelectorAll('button')){b.disabled=true;if(answers.has(rawChoices.get(b)))b.dataset.answerResult='correct';}}
    parts.push(box,...(submit?[submit]:[]),feedback);
    return {children:parts,item:q};
  }
  return {inspect(fn){inspection++;try{return fn()}finally{inspection--}},formalQuestions,record,take,clear,count,nextKey,question,append,resolve,attach,outstanding,renderCopy,lines,copyParts,speechParts,questionParts,registerParts,questionSpeaker};
})();
