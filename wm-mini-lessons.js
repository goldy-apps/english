/* One passage for each verified error, with completion tied to the error count. */
window.WMMiniLessons = (() => {
  'use strict';
  const KEY = 'goldy-mini-lessons-v1';
  const rendered = new Map(), splitPassages=new Map();
  const passagesForPart=part=>{if(!splitPassages.has(part))splitPassages.set(part,[]);return splitPassages.get(part);};
  const normalize = text => String(text || '').toLowerCase().replace(/[\p{P}\p{S}]/gu,' ').trim().replace(/\s+/g,' ');
  function read() {
    try {
      const registry=JSON.parse(localStorage.getItem(KEY) || '{}');
      return registry && typeof registry==='object' && !Array.isArray(registry) ? registry : {};
    }
    catch { return {}; }
  }
  function write(value) {
    try {
      const json = JSON.stringify(value);
      if (json !== localStorage.getItem(KEY)) localStorage.setItem(KEY,json);
    } catch {}
  }
  function target(course,record) {
    const part=window.WMNounCourseNav?.trainingPart(course);if(part)return passagesForPart(part);
    if(course===6&&/^noun-(?:occ|part)-6-/.test(String(record?.evidence?.sourceId)))return passagesForPart(6);
    const formal=window.WMWordBank?.registry.get(course);if(formal)return formal.practice.passage;
    if (course===1001) return window.WMGettingStarted?.practice?.passage || [];
    if (course===1) return window.WMA1Lesson?.practice?.passage || window.WMA1Passages;
    if (course===201 && window.WMA1Phonics) return (window.WMA1Phonics.reviewPassages ||= []);
    if (course===2) return window.WMA1Lesson2?.practice?.passage || window.WMA1Lesson2?.passages;
    return window.WMVocabulary4?.courses?.[course]?.practice?.passage;
  }
  function stableId(entry) {
    let hash = 14695981039346656037n;
    for (const character of entry.key) {
      hash = BigInt.asUintN(64,(hash ^ BigInt(character.codePointAt(0)))*1099511628211n);
    }
    return 'mini-review-'+entry.course+'-'+entry.aspect+'-'+hash.toString(36);
  }
  // A completed legacy passage may have counted only one raw ledger key.
  // Adding another historical alias at upgrade is not a new wrong answer.
  // Require a recorded wrong event strictly after the actual completion time;
  // never advance doneCount or rewrite the historic completion date on upgrade.
  const timeOf = value => {const t=Date.parse(value||'');return Number.isFinite(t)?t:-Infinity;};
  function hasNewWrong(entry, completion) {
    const done=timeOf(completion.doneAt);
    const last=Math.max(timeOf(entry.lastAt),...(entry.wrongs||[]).map(w=>timeOf(w?.at)));
    return Number.isFinite(done) && last>done;
  }
  // Before the stable course-ID fix, Walkman used the introduction ID as its
  // storage scope. Restore only exact learned passage IDs, never words or other
  // progress. Preserve the actual learned timestamp and leave the source intact.
  // A per-record marker prevents re-learning an item the user later unlearns.
  function restoreLegacyLearned(record) {
    if(!record?.doneAt || !record.id || record.legacyLearnedScopeRestored) return;
    const oldScope='goldy-getting-started-1', scope=window.WMA1Lesson?.id;
    if(scope!=='goldy-a1-letter-sounds-1')return;
    const itemKey='passage|'+record.id;
    const learned='wm-listening-learned-v6444::', order='wm-study-order-v6460-listening::';
    const parse=key=>{const x=JSON.parse(localStorage.getItem(key)||'{}');return x&&typeof x==='object'&&!Array.isArray(x)?x:{};};
    try {
      if(parse(learned+oldScope)[itemKey]!==true)return;
      const current=parse(learned+scope), oldOrder=parse(order+oldScope), date=oldOrder.learned?.[itemKey];
      const currentOrder=parse(order+scope);let orderChanged=false;
      if(currentOrder.legacyIntroImportedV1?.learned?.[itemKey]===true&&current[itemKey]!==true){
        record.legacyLearnedScopeRestored=true;return;
      }
      if(Number.isFinite(date)&&!Object.hasOwn(currentOrder.learned||{},itemKey)) {
        currentOrder.learned={...currentOrder.learned,[itemKey]:date};orderChanged=true;
      }
      const day=oldOrder.learnedDays?.[itemKey];
      if(typeof day==='string'&&day&&!Object.hasOwn(currentOrder.learnedDays||{},itemKey)) {
        currentOrder.learnedDays={...currentOrder.learnedDays,[itemKey]:day};orderChanged=true;
      }
      if(orderChanged)localStorage.setItem(order+scope,JSON.stringify(currentOrder));
      if(current[itemKey]!==true) {
        current[itemKey]=true;
        localStorage.setItem(learned+scope,JSON.stringify(current));
      }
      record.legacyLearnedScopeRestored=true;
    } catch {} // a failed write is retried; never erase the old completed record
  }
  function gapKey(){if(!window.GoldyStudyIdentity)return 'goldy-review-content-gaps-v1';const owner=window.GoldyStudyIdentity.sessionOwner();return owner?'goldy-review-content-gaps-v2:'+owner:null;}
  function build() {
    if(window.GoldyStudyIdentity&&!window.GoldyStudyIdentity.active())return 0;
    if(!/(?:^|\/)walkman\.html$/i.test(location.pathname))return 0;
    const ledger = window.WMErrorLedger;
    const library = window.WMMiniLessonLibrary;
    if (!ledger || !library) return 0;
    const registry = read();
    const records = registry.passages ||= {};
    const latest = new Map();
    const gaps = {};
    const safeBuild=(entry,variant)=>{try{return library.build({entry,variant})||{missing:['未返回教学资料']}}catch(error){return {missing:['生成异常：'+String(error.message||error)]}}};
    for (const record of Object.values(records)) {
      if (!record?.evidence) continue;
      restoreLegacyLearned(record);
      const existing = latest.get(record.key);
      if (!existing || record.variant > existing.variant) latest.set(record.key,record);
    }
    const threshold = ledger.config().threshold;
    for (const entry of ledger.entries()) {
      if (entry.count < threshold) continue;
      // Newly tracked word errors are assigned to Gem instead of generating a
      // duplicate new legacy passage. Existing passages and history still render.
      const targetWord=ledger.reviewWord?.(entry.matchEvidence)||ledger.reviewWord?.(entry.evidence);
      if(targetWord&&window.GoldyEnglishReview?.tracks(targetWord.word))continue;
      const previous = [entry.key,...(entry.aliases||[])].map(key=>latest.get(key)).filter(Boolean).sort((a,b)=>b.variant-a.variant||String(b.doneAt||'').localeCompare(String(a.doneAt||''))).at(0);
      if (previous?.doneAt) {
        // Variant numbers were local to each old alias; the latest completion
        // across those aliases, not the largest variant number, is the cutoff.
        const keys=new Set([entry.key,...(entry.aliases||[])]);
        const completion=Object.values(records).filter(r=>r?.doneAt&&keys.has(r.key))
          .sort((a,b)=>timeOf(b.doneAt)-timeOf(a.doneAt))[0]||previous;
        if(!hasNewWrong(entry,completion))continue;
        if(previous.key===entry.key && entry.count<=previous.doneCount)continue;
      }
      const variant = previous ? previous.variant+(previous.doneAt?1:0) : 1;
      const base = stableId(entry);
      const id = previous&&!previous.doneAt?previous.id:variant===1?base:base+'-r'+variant;
      if (records[id] && ![entry.key,...(entry.aliases||[])].includes(records[id].key)) {
        gaps[entry.key]=['短文标识冲突，原记录保留'];
        continue;
      }
      const result = safeBuild(entry,variant);
      if (result.missing?.length) gaps[entry.key]=result.missing;
      if (!result.passage) continue;
      records[id] = {...records[id], id, key:entry.key, course:entry.course, aspect:entry.aspect,
        variant, count:entry.count, quiz:entry.quiz, match:entry.match, evidence:entry.evidence, matchEvidence:entry.matchEvidence, aliases:entry.aliases};
    }
    for (const record of Object.values(records)) {
      if (!record?.evidence) continue;
      const result = safeBuild(record,record.variant);
      if(result.missing?.length)gaps[record.key]=result.missing;
      if (!result.passage) continue;
      const passage = {...result.passage,id:record.id};
      const list=target(record.course,record);
      if (rendered.has(passage.id)) {
        const position=list?.findIndex(item=>item.id===passage.id);
        if (position>=0) list[position]=passage;
      } else list?.push(passage);
      rendered.set(passage.id,passage);
    }
    write(registry);
    WMMiniLessons.gaps = gaps;
    // Keep pending content gaps across reloads; no personal answers leave the device.
    try{const key=gapKey();if(!key)return rendered.size;const pending=JSON.parse(localStorage.getItem(key)||'{}');for(const entry of [...Object.values(records),...ledger.entries()]){if(Object.hasOwn(gaps,entry.key)){pending[entry.key]={course:entry.course,aspect:entry.aspect,sourceId:entry.evidence?.sourceId,missing:gaps[entry.key]};}else if(entry.count>=threshold){delete pending[entry.key];}}localStorage.setItem(key,JSON.stringify(pending));}catch{}

    return rendered.size;
  }
  function markDone(id) {
    const registry = read();
    const record = registry.passages?.[id];
    if (!record?.evidence || record.doneAt) return;
    const current = window.WMErrorLedger?.entries().find(entry=>entry.key===record.key||entry.aliases?.includes(record.key));
    record.doneCount = current?.count ?? record.count;
    record.doneAt = new Date().toISOString();
    write(registry);
  }
  function hookStore() {
    const Store = window.WMStudyTools?.Store;
    if (!Store || Store.prototype.__miniLessonsHooked) return;
    const graduate = Store.prototype.graduate;
    Store.prototype.graduate = function(type,item) {
      const result = graduate.call(this,type,item);
      if (type==='passage' && item?.miniLesson && item.id) markDone(item.id);
      return result;
    };
    Store.prototype.__miniLessonsHooked = true;
  }
  return {build,refresh:build,read,normalize,markDone,hookStore,passagesForPart, audit:()=>{try{return JSON.parse((gapKey()&&localStorage.getItem(gapKey()))||'{}')}catch{return {}}},passages:()=>[...rendered.values()],gaps:{}};
})();
if(!window.GoldyStudyIdentity)window.WMMiniLessons.build();
window.WMMiniLessons.hookStore();
