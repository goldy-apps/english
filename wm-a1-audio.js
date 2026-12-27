/* Text uses the existing reader; isolated sounds can use an already installed clip. */
(() => {
  'use strict';
  const player = new Audio();
  player.dataset.goldyReadingAudio='true';
  window.addEventListener('goldy:reading-speedchange',event=>{if(!player.paused)player.playbackRate=event.detail?.speed||1;});
  const reader = new WMMicrosoftVoice(new Audio());
  const lesson = WMA1Lesson;
  const items = new Map(lesson.all.map(item => [item.id,item]));
  const sections = new Map(lesson.sections.map(section => [section.id,section]));
  const sounds = new Map(lesson.sounds.map(item => [item.en,item.id]));
  const lessonNarration = new Map();
  // Card association is private to the live DOM; never persist it in voice resources.
  const narrationCards = new WeakMap();
  const en = text => ({text,locale:'en-GB'});
  const zh = text => ({text,locale:'zh-CN'});
  const local = id => ({id});
  let token = 0;
  let interrupt;
  const onDemand=()=>document.body?.dataset.goldyVoicePolicy==='on-demand';
  function stop() {
    token++;
    window.dispatchEvent(new CustomEvent("goldy:classroom-narration-stop",{detail:{token}}));
    player.pause();
    interrupt?.();
    reader.cancelNext?.();
    reader.stop();
  }
  function narration(line) {
    return line.split(/(\/[^/\s]+\/|[A-Za-z]+(?:[ 、][A-Za-z]+)*)/u)
      .flatMap(part => {
        const text = part.trim();
        if (!text || !/[\p{L}\p{N}]/u.test(text)) return [];
        if (sounds.has(text)) return [local(sounds.get(text))];
        if (text === '/æm/') return [en('am')];
        if (/^[A-Za-z]/.test(text)) return [en(text.replaceAll('、',', '))];
        return [zh(text)];
      });
  }
  function task(id) {
    if (id === 'all-phonemes-v6473') return local(id);
    const item = items.get(id);
    if (item?.kind === 'sound') return local(id);
    if (item?.kind === 'letter') return en(({A:'ay',H:'aitch',Z:'zed'})[item.en] || item.en);
    if (item) return en(item.en);
    const fourth = /^4ch\d+-word-(.*?)-use-(\d+)(?:-(?:noun|adj))?$/.exec(id);
    if (fourth) {
      const word=window.WMVocabulary4?.words.find(item=>item.en===fourth[1]);
      const use=word?.uses[Number(fourth[2])];
      return use ? en(word.uses.length>1 ? use.phrase : word.en) : null;
    }
    if (/^4ch\d+-/.test(id)) {
      const plain = /^4ch\d+-(?:word|count)-(.+)$/.exec(id);
      if (plain) {
        const key = plain[1]
          .replace(/-use-\d+$/,'')
          .replace(/-(?:noun|adj)$/,'')
          .replace(/-\d+$/,'');
        const word=window.WMVocabulary4?.words.find(item=>item.en===key);
        if (word) return en(word.en);
        const countEntry=window.WMVocabulary4?.countCourse?.words?.find?.(item=>item.en===key);
        if (countEntry) return en(countEntry.en);
      }
    }
    if (id.startsWith('3yy3-word-')) {
      const word=window.WMA1Phonics?.words.find(item=>item.id===id);
      return word?en(word.en):null;
    }
    if (id.startsWith('2yy2-word-')) return en(id.slice('2yy2-word-'.length));
    if(id==='weak-a')return local(sounds.get('/ə/'));
    if(id==='strong-a')return local(sounds.get('/eɪ/'));
    if (id === 'example-yes' || id === 'example-my') return en(id.slice('example-'.length));
    const linked = items.get(id.replace(/-(example|context)$/,''));
    const text = id.endsWith('-example') ? linked?.example : linked?.context;
    return text ? en(text) : null;
  }
  function playSound(id,rate) {
    WMMicrosoftVoice.audioMode('playback');
    return new Promise(resolve => {
      let finished = false;
      const finish = ok => {
        if (finished) return;
        finished = true;
        clearTimeout(timeout);
        player.onended = player.onerror = null;
        interrupt = undefined;
        if (!ok) player.pause();
        resolve(ok);
      };
      const timeout = setTimeout(() => finish(false),id === 'all-phonemes-v6473' ? 65000 : 12000);
      interrupt = () => finish(false);
      player.onended = () => finish(true);
      player.onerror = () => finish(false);
      player.src = 'audio/a1-lesson-1/' + id + '.mp3';
      player.playbackRate = rate;
      player.play().catch(() => finish(false));
    });
  }
  function getQueue(id){
    const sectionId=id.startsWith('section-')?id.slice('section-'.length):'';
    const section=sections.get(sectionId);
    return lessonNarration.get(sectionId)||(section?section.lines.flatMap(narration):[task(id)]);
  }
  async function playQueue(rate,continueOnFailure,...ids){
    rate=window.WMGlobalSettings?.getReadingSpeed?.()??rate;
    stop();const current=token,queues=ids.map(getQueue);let failed=false;
    window.dispatchEvent(new CustomEvent("goldy:classroom-narration-run",{detail:{token:current}}));
    for(let j=0;j<queues.length;j++){
      const queue=queues[j];
      for(let i=0;i<queue.length;i++){
        const entry=queue[i];if(current!==token)return false;
        if(!entry){failed=true;if(!continueOnFailure)return false;break;}
        const next=queue[i+1]||queues[j+1]?.[0];
        const warm=()=>{if(!onDemand()&&current===token&&next&&!next.id)reader.prepareNext?.(next.text,next.locale);};
        // Only a real playback start for a registered, exact card can move a row.
        const started=()=>{
          if(current!==token)return;
          const card=narrationCards.get(entry);
          if(card?.isConnected)window.dispatchEvent(new CustomEvent("goldy:classroom-narration-card",{detail:{card,token:current}}));
          warm();
        };
        let ok=true;
        if(entry.id){const pending=playSound(entry.id,rate);warm();ok=await pending;}
        else try{await reader.play(entry.text,entry.locale,rate,started)}catch{ok=false;}
        if(current!==token)return false;
        if(!ok){failed=true;if(!continueOnFailure){reader.cancelNext?.();return false;}break;}
      }
    }
    reader.cancelNext?.();return current===token&&!failed;
  }
  const playAt=(rate,...ids)=>playQueue(rate,false,...ids);
  window.addEventListener('pagehide',()=>{stop();reader.cancelPageWarm?.();});
  function registerNarration(id, parts) {
    lessonNarration.set(id, parts.flatMap(part=>{
      if(typeof part==='string')return narration(part);
      if(!part.locale)return [task(part.id)];
      const {card,...entry}=part;
      if(card?.matches?.('button.l6-word'))narrationCards.set(entry,card);
      return [entry];
    }));
    if(!onDemand())window.WMVoiceInventory?.prioritize(lessonNarration.get(id));
  }
  function prewarmPage(){
    if(onDemand())return;
    const entries=[...lessonNarration.entries()];
    const priority=id=>id.startsWith('4ch1-intro')?0:id.startsWith('4ch1-overview')?1:id.startsWith('4ch1-class')?2:id.startsWith('4ch1-summary')?4:3;
    entries.sort((a,b)=>priority(a[0])-priority(b[0]));
    reader.warmPage?.(entries.flatMap(([,parts])=>parts));
  }
  window.WMA1Audio = {resources:()=>[...sections.values()].flatMap(s=>s.lines.flatMap(narration)).concat([...lessonNarration.values()].flat(),[...items.keys()].map(task)).filter(p=>p?.text),prewarmPage,play:(...ids) => playAt(1,...ids),playAt,playSections:(...ids)=>playQueue(1,true,...ids),stop,registerNarration};
})();


