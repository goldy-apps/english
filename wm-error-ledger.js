/* Store exact original question and card evidence alongside the existing counters. */
window.WMErrorLedger = (() => {
  'use strict';
  const KEY = 'goldy-error-ledger-v1';
  const CFG = 'goldy-error-ledger-config-v1';
  const read = (key) => {
    try { return JSON.parse(localStorage.getItem(key) || '{}') || {}; }
    catch { return {}; }
  };
  const write = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch {}
  };
  function config() {
    let override = 0;
    try { override = Number(new URLSearchParams(location.search).get('miniThreshold')); } catch {}
    const stored=Number(read(CFG).threshold);
    // 3 was the accidental pre-release default; migrate that untouched value to 5.
    const effective=override||(!stored||stored===3?5:stored);
    return {threshold: Math.max(2, Math.min(6, effective))};
  }
  function setThreshold(n) {
    write(CFG, {threshold: Math.max(2, Math.min(6, Number(n) || 5))});
  }

  function resolveItem(lesson, item) {
    const id = String(item.baseId || item.id || '');
    if(id.startsWith('guide-v2-')||id.startsWith('guide-quiz-'))return {course:1002,aspect:'meaning',sourceId:id};
    const focused=/^noun-focus-(4|6)-([a-z-]+)-/.exec(id);if(focused)return {course:Number(focused[1])===4?4:6006,aspect:item.kind||focused[2],sourceId:id};
    const nounPart=/^noun-part-(\d+)-/.exec(id);
    if(nounPart&&Number(nounPart[1])>=6&&Number(nounPart[1])<=15)return {course:6000+Number(nounPart[1]),aspect:'meaning',sourceId:id};
    if(id.startsWith('intro-'))return {course:1001,aspect:'meaning',sourceId:id};
    const formal=/^formal:(\d+):word:(.+)$/.exec(id);if(formal)return {course:Number(formal[1]),aspect:'meaning',sourceId:id};
    const basic = /^l([12]):(.+)$/.exec(id);
    if (basic) {
      const course = Number(basic[1]);
      return {course, aspect: course === 1 ? 'letters' : 'spelling', sourceId: basic[2]};
    }
    if (id.startsWith('phon:')) return {course:201,aspect:'spelling',sourceId:id.slice(5)};
    const vocabulary = /^4ch:(\d+):(.+):(meaning|class|focus|article)$/.exec(id);
    if (!vocabulary) return null;
    const course = Number(vocabulary[1]);
    const mode = vocabulary[3];
    const aspect = mode === 'focus' ? (course === 4 ? 'countability' : course === 5 ? 'article' : 'class') : mode;
    return {course, aspect, sourceId: vocabulary[2]};
  }

  function keyFor(source, channel, context) {
    if (source.course===1 && source.aspect==='letters') {
      return JSON.stringify([1,'letters',source.sourceId.replace(/-type$/,'')]);
    }
    if (source.course===3 && ['class','meaning'].includes(source.aspect)) {
      const course=window.WMVocabulary4?.courses?.[3];
      const id=source.sourceId.replace(/-(?:class|meaning|type)$/,'');
      const found=course?.words.flatMap(word=>word.uses).filter(use=>
        channel==='quiz' ? use.id===id && use.sentence===context :
          use.id.replace('-use-','-')===id);
      if (found?.length===1) return JSON.stringify([3,source.aspect,found[0].id,found[0].sentence]);
    }
    return JSON.stringify([channel,source.course,source.aspect,source.sourceId,context || '']);
  }

  function quizEvidence(lesson, item, chosen) {
    const source = resolveItem(lesson, item);
    if (!source || !item.choices?.length || !item.answers?.length) return null;
    return {...source, key: keyFor(source,'quiz',item.extra || item.audioText),
      channel: 'quiz', question: {id: item.baseId || item.id, prompt: item.prompt, context: item.extra || item.audioText,
        choices: [...item.choices], answers: [...item.answers], chosen, why: item.why, audioId: item.audioId}};
  }

  const matchAspects = {
    meaning:'meaning', 'word-class':'class', classification:'letters', countability:'countability', article:'article'
  };
  function matchEvidence(course, item, details) {
    if (!Number.isInteger(course) || course < 1 || !item || !details?.wordId) return null;
    const aspect = matchAspects[item.pairType];
    // Cross-course repeats retain the source course and original card ID. Do not
    // guess these for historical cards that never recorded provenance.
    const originalCourse=Number(item.reviewSourceCourse);
    const provenOrigin=Number.isInteger(originalCourse)&&originalCourse>0&&!!item.reviewSourceId;
    if(provenOrigin)course=originalCourse;
    const sourceId = String(provenOrigin?item.reviewSourceId:details.wordId);
    if (!aspect) return null;
    const source={course,aspect:course===2&&aspect==='letters'?'spelling':aspect,sourceId};
    return {...source,key:keyFor(source,'match',item.context),
      channel: 'match', drawnPair: details.cards, ...(details.hint===true?{reason:'hint'}:{}), item: {id: item.id, en: item.en, zh: item.zh,
        context: item.sourceText||item.context, pairType: item.pairType, reviewOrigin: provenOrigin?undefined:item.reviewOrigin,
        reviewSourceCourse:provenOrigin?course:undefined,reviewSourceId:provenOrigin?sourceId:undefined}};
  }

  // Resolve only a genuine English word from the original visible task. Never
  // guess a target from arbitrary words in a long prompt or a user's wrong answer.
  function reviewWord(e) {
    if(!e || e.aspect==='letters')return null;
    const wordOK=s=>typeof s==='string'&&/^[A-Za-z]+(?:[-'’][A-Za-z]+)*$/.test(s.trim())&&s.trim().length<=48;
    const norm=s=>String(s||'').normalize('NFKC').trim().toLowerCase();
    const q=e.question, card=e.item, bank=window.WMWordBank?.registry?.get(e.course);
    const words=[...(bank?.words||[]),...(bank?.extraWords||[]),...(window.WMVocabulary4?.courses?.[e.course]?.words||[])];
    const original=String(e.sourceId||'');
    const formal=/^formal:\d+:word:(.+)$/.exec(original);
    const source=formal?.[1]||original.replace(/-(?:meaning|class|type)$/,'');
    const matched=words.filter(w=>w?.id===source||(w.uses||[]).some(u=>u.id===source||u.id?.replace('-use-','-')===source));
    let word=card?.en;
    if(!wordOK(word)){
      if(matched.length&&matched.every(w=>norm(w.en)===norm(matched[0].en))&&wordOK(matched[0].en))word=matched[0].en;
      else if(wordOK(q?.context))word=q.context;
      else {const quoted=String(q?.prompt||'').match(/[“"]([A-Za-z]+(?:[-'’][A-Za-z]+)*)[”"]/g)||[];if(quoted.length===1)word=quoted[0].slice(1,-1);}
    }
    if(!wordOK(word))return null;
    let meaning=e.aspect==='meaning'?(card?.zh||q?.answers?.find(a=>/[\u3400-\u9fff]/.test(a))):'';
    const candidates=words.filter(w=>norm(w.en)===norm(word));
    if(!meaning&&candidates.length===1)meaning=candidates[0].zh||candidates[0].main||candidates[0].uses?.[0]?.zh;
    return {word:word.trim(),meaning:typeof meaning==='string'&&/[\u3400-\u9fff]/.test(meaning)?meaning:'',context:typeof card?.context==='string'?card.context:typeof q?.context==='string'?q.context:'',aspect:e.aspect};
  }
  function record(evidence, correct = false) {
    if (!evidence) return;
    try{const word=reviewWord(evidence);if(word)window.GoldyEnglishReview?.record(word,correct)}catch{}
    const db = read(KEY);
    const entry = db[evidence.key];
    if (correct && !entry) return;
    const now = new Date().toISOString();
    const next = entry || {key:evidence.key, course:evidence.course, aspect:evidence.aspect,
      count:0, quiz:0, match:0, streak:0, correct:0, firstAt:now, wrongs:[]};
    if (correct) {
      next.streak++;
      next.correct++;
    } else {
      next.count++;
      next[evidence.channel]++;
      next.streak = 0;
      next.lastAt = now;
      next.wrongs = [...next.wrongs, {at:now, chosen:evidence.question?.chosen, cards:evidence.drawnPair,...(evidence.reason==='hint'?{reason:'hint'}:{})}].slice(-5);
      if (evidence.channel==='match') next.matchEvidence=evidence;
      if (evidence.channel==='quiz' || !next.evidence?.question) next.evidence=evidence;
    }
    db[evidence.key] = next;
    write(KEY, db);
    return next;
  }

  // Never change the raw ledger keys: older devices still sync them. Merge views only
  // when stable classroom evidence proves the same course, item, and knowledge point.
  function learningPoint(e) {
    if(!e)return null;
    const course=Number(e.course),source=String(e.sourceId||''),q=e.question,card=e.item;
    const norm=s=>String(s||'').normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
    const bank=window.WMWordBank?.registry.get(course);
    const point=(aspect,id)=>JSON.stringify(['learning-point-v1',course,aspect,id]);
    if(e.aspect==='meaning'){
      if(course===1001){
        const data=window.WMGettingStarted?.practice;
        if(!data)return null;
        const all=window.WMGettingStarted.questionItems||[...data.word,...data.phrase,...data.sentence];
        const qi=/^intro-quiz-(\d+)$/.exec(source);
        const mi=/^intro-match-(\d+)$/.exec(source),pi=/^intro-phrase-match-(\d+)$/.exec(source);
        const item=qi&&Number(qi[1])>=10?all[Number(qi[1])-10]:mi?data.word[Number(mi[1])]:pi?data.phrase[Number(pi[1])]:
          window.WMGettingStarted.additions?.find(row=>'intro-match-'+row.id===source);
        if(item&&norm(q?.answers?.[0]||card?.zh)===norm(item.zh)&&(!card||norm(card.en)===norm(item.en)))return point('meaning',item.id);
      }
      const formal=/^formal:(\d+):word:(.+)$/.exec(source);
      if(formal&&Number(formal[1])===course){
        const item=bank?.words.find(w=>w.id===formal[2]);
        if(item&&norm(q?.answers?.[0])===norm(item.zh||item.main||item.uses?.[0]?.zh))return point('meaning',item.id);
      }
      if(card&&bank){
        // A matching card may use a legacy or supplemental card ID. Verify the exact
        // displayed English + Chinese against one unambiguous formal extra word.
        const hits=bank.extraWords.filter(w=>norm(w.en)===norm(card.en)&&norm(w.zh||w.main||w.uses?.[0]?.zh)===norm(card.zh));
        if(hits.length===1)return point('meaning',hits[0].id);
      }
    }
    // Existing vocabulary questions and pair cards share a verified use ID, not
    // just a spelling. Different meanings, word classes and grammar stay distinct.
    if(course>=3&&course<=10&&['meaning','class'].includes(e.aspect)){
      const id=source.replace(/-(?:meaning|class|type)$/,'');
      const hits=(window.WMVocabulary4?.courses?.[course]?.words||[]).flatMap(w=>(w.uses||[]).filter(u=>q?u.id===id&&u.sentence===q.context:u.id.replace('-use-','-')===id&&(!card||norm(w.en)===norm(card.en))).map(u=>({w,u})));
      if(hits.length===1)return point(e.aspect,hits[0].u.id);
    }
    return null;
  }
  function aggregate(raw){
    const groups=new Map();
    for(const row of raw){
      const key=learningPoint(row.evidence)||learningPoint(row.matchEvidence)||row.key;
      const previous=groups.get(key);
      if(!previous){groups.set(key,{...row,key,aliases:[row.key],wrongs:[...(row.wrongs||[])]});continue;}
      const later=String(row.lastAt||'')>=String(previous.lastAt||'');
      const oldest=[previous.firstAt,row.firstAt].filter(Boolean).sort()[0];
      const quizEvidence=[previous.evidence,row.evidence].filter(e=>e?.question).sort((a,b)=>String(a===row.evidence?row.lastAt:previous.lastAt).localeCompare(String(b===row.evidence?row.lastAt:previous.lastAt))).at(-1);
      groups.set(key,{...previous,key,aliases:[...previous.aliases,row.key],
        count:(previous.count||0)+(row.count||0),quiz:(previous.quiz||0)+(row.quiz||0),match:(previous.match||0)+(row.match||0),correct:(previous.correct||0)+(row.correct||0),
        // A per-channel correct streak cannot establish a combined chronological streak.
        streak:0,firstAt:oldest,lastAt:later?row.lastAt:previous.lastAt,
        evidence:quizEvidence||(later?row.evidence:previous.evidence)||previous.evidence||row.evidence,
        matchEvidence:(later?row.matchEvidence:previous.matchEvidence)||previous.matchEvidence||row.matchEvidence,
        wrongs:[...previous.wrongs,...(row.wrongs||[])].sort((a,b)=>String(a.at).localeCompare(String(b.at))).slice(-5)});
    }
    return [...groups.values()];
  }
  function entries() {
    // Reuse historical quiz counts only where the exact question still survives
    // in a review queue. Keep all unattributable legacy entries in their own keys.
    const db = read(KEY);
    const history = read('goldy-quiz-review-history-v1');
    const queues = [read('goldy-quiz-review'), read('goldy-quiz-review-local-v1')];
    const recovery = new Map();
    for (const item of queues.flatMap(queue => Object.values(queue).flat())) {
      if (!item) continue;
      const evidence = quizEvidence(null, item);
      if (!evidence) continue;
      const id = item.baseId || item.id;
      const rows = Object.values(history).map(lesson => lesson?.[id]).filter(Boolean);
      if (!rows.length) continue;
      if (!recovery.has(id)) recovery.set(id, new Map());
      recovery.get(id).set(evidence.key, {evidence, rows});
    }
    for (const candidates of recovery.values()) {
      if (candidates.size !== 1) continue;
      const {evidence, rows} = candidates.values().next().value;
      if (db[evidence.key]) continue;
      const count = rows.reduce((sum, row) => sum + (row.attempts || 0), 0);
      db[evidence.key] = {key:evidence.key, course:evidence.course, aspect:evidence.aspect, count,
        quiz:count, match:0, correct:0, streak:0, recovered:true, evidence,
        lastAt:rows.map(row=>row.lastWrongAt).sort().at(-1)};
    }
    return aggregate(Object.values(db).filter(entry => Number.isInteger(entry?.course) && entry.course >= 1));
  }

  return {config, setThreshold, resolveItem, entries, reviewWord,
    recordQuiz(lesson, item, chosen) { return record(quizEvidence(lesson, item, chosen)); },
    recordQuizCorrect(lesson, item) { return record(quizEvidence(lesson, item), true); },
    recordMatch(lesson, item, mode, details) { return record(matchEvidence(Number(lesson), item, {...details,hint:mode==='hint'}), mode === 'correct'); }};
})();
