(() => {
  'use strict';
  function boot(){
  const lesson = WMA1Lesson, audio = WMA1Audio;
  const root = document.getElementById('root');
  const classes = {1001:window.WMGettingStarted,2:window.WMA1Lesson2Classroom,...window.WMVocabularyClassrooms,201:window.WMA1PhonicsClassroom};
  const available=WMClassroomCatalog.lessons.filter(item=>item.number===1||item.number===1002||classes[item.number]);
  const parameters=new URLSearchParams(location.search);
  const requested=Number(parameters.get('level') || (location.hash==='#a1-assessment'?1:1001));
  if(available.some(x=>x.number===requested)&&!parameters.has('practice'))window.WMLastSelection?.save({level:requested,nounPart:requested===6&&parameters.get('legacyNouns')!=='1'?(parameters.get('nounPart')||'6'):null,legacyNouns:parameters.get('legacyNouns')});
  if(requested===1002){const skill={listening:'walkman',reading:'reading-study',speaking:'speaking-study',writing:'writing-study'}[parameters.get('practice')];location.replace(skill?skill+'.html?level=1002&type=word':'course-guide.html?level=1002'+location.hash);return;}
  const splitNav=window.WMNounCourseNav;
  const nounPage=splitNav?.page(requested)||0;
  const practicePages={listening:'walkman',reading:'reading-study',speaking:'speaking-study',writing:'writing-study'};
  const practice=practicePages[parameters.get('practice')];
  if(([1001,1,2,3,4,5,7,8,9,10,201].includes(requested)||requested===6)&&practice){
    location.replace((splitNav?splitNav.path(practice+'.html',requested,nounPage):practice+'.html?level='+requested)+'&type=word');
    return;
  }

  function read(key){
    try{return JSON.parse(localStorage.getItem(key)||'null')||{}}
    catch{return {}}
  }

  const back=document.querySelector('.a1-nav a');
  if(back){
    back.href=parameters.get('from')==='classroom-map'?'classroom-road.html':splitNav?splitNav.path('level-activities.html',requested,nounPage,requested===6&&!nounPage):'level-activities.html?level='+requested;
    splitNav.mountPicker(back,requested,nounPage,available);
  }
  if (classes[requested]) {
    classes[requested].mount(root);
    if(nounPage>=6)window.WMNounSplitPractice?.mount(root,nounPage);
    window.WMClassroomTrainingFooter?.mount(root,{number:requested,part:nounPage,complete:()=>nounPage>=6?window.WMNounSplitPractice?.complete(nounPage):classes[requested]?.complete?.()});
    return;
  }
  if (requested !== lesson.number) {
    root.textContent = '第 ' + requested + ' 课暂无内容。';
    return;
  }

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  function button(text, action, className = 'a1-button') {
    const node = element('button', text, className);
    node.type = 'button';
    node.onclick = action;
    return node;
  }

  const status = element('p', '', 'a1-status');
  status.setAttribute('role', 'status');
  let activeSpeaker, request = 0;
  function mark(speaker, playing) {
    if (!speaker) return;
    speaker.setAttribute('aria-pressed', String(playing));
    WMStudyIcons.set(speaker, playing ? 'stop' : 'speaker', playing ? '停止朗读' : speaker.dataset.playLabel);
  }
  function stop() {
    request++;
    audio.stop();
    mark(activeSpeaker, false);
    activeSpeaker = undefined;
  }
  async function play(ids, speaker) {
    const toggling = speaker && activeSpeaker === speaker;
    stop();
    if (toggling) return;
    const current = request;
    activeSpeaker = speaker;
    mark(speaker, true);
    status.textContent = '';
    if (!await audio.play(...ids) && current === request) status.textContent = '点读失败，请再试一次。';
    if (current === request) {
      mark(speaker, false);
      activeSpeaker = undefined;
    }
  }

  // The practice renderer still uses the original native sound buttons below.
  function tile(label,id){return button(label,()=>void play([id]),'a1-tile');}
  const speechScopes=[];
  const hide='goldy-filter-hidden';
  const spoken=(tag,text,lang,native='')=>{
    const el=element(tag,text);el.lang=lang;el.dataset.phonemeSpeech='1';
    if(native)el.dataset.nativeSound=native;
    return el;
  };
  function unit(en,zh,role='theory',tag='p'){
    const el=element('div','','a1-phoneme-pair');el.dataset.displayRole=role;
    el.append(spoken(tag,en,'en'),spoken('p',zh,'zh-CN'));
    return el;
  }
  const scopeNotes=scope=>[...scope.querySelectorAll('[data-phoneme-speech]')].filter(n=>!n.closest('.'+hide+', [hidden]')).map(n=>n.dataset.nativeSound?{id:n.dataset.nativeSound}:{text:n.textContent,locale:n.lang==='en'?'en-GB':'zh-CN'});
  function scopedRead(id,scope,speaker=null){
    const entries=scopeNotes(scope);if(!entries.length)return;
    audio.registerNarration('phoneme-visible-'+id,entries);
    return play(['section-phoneme-visible-'+id],speaker);
  }
  function scopeSpeaker(id,scope,label){
    const b=button('',()=>void scopedRead(id,scope,b),'a1-speaker');
    b.dataset.playLabel=label;mark(b,false);speechScopes.push([b,scope]);return b;
  }
  let nativeSerial=0;
  function exampleTile(label,id,meaning='',role='example'){
    const key='clip-'+(++nativeSerial);
    const card=button('',()=>void scopedRead(key,card),'a1-tile'+(meaning?' a1-context-tile':''));
    card.dataset.displayRole=meaning&&role==='example'?'keywords':role;card.append(spoken('span',label,'en',id));
    if(meaning)card.append(spoken('small',meaning,'zh-CN'));
    speechScopes.push([card,card]);return card;
  }
  const wordMeaning = item => item.zh;
  const words = new Map(lesson.words.map(item=>[item.en,item]));
  const am = words.get('am');
  const sections = element('div');
  const soundsBySymbol = new Map(lesson.sounds.map(sound=>[sound.ipa,sound]));
  const placedLetters = new Set();
  const lettersBySound = new Map(Object.entries({
    'æ':'A','b':'B','k':'CKQ','d':'D','e':'E','f':'F','ɡ':'G','h':'H','ɪ':'I',
    'dʒ':'J','l':'L','m':'M','n':'N','ɒ':'O','p':'P','r':'R','s':'SX','t':'T',
    'ʌ':'U','v':'V','w':'W','j':'Y','z':'Z'
  }));
  const articulation = {
    'æ':'把嘴张开一些，舌头放低，气流顺着嘴里出来。','m':'双唇轻轻合上，让声音从鼻子出来。',
    'p':'双唇先合上再放开，感觉一小股气出来。','s':'让气流挤过舌尖和上齿附近的窄缝。',
    'iː':'嘴角略向两边，舌头前部抬高，把这个音稍稍拉长。','ɪ':'舌头前部抬起，嘴和舌头放松一点，发一个短音。',
    'ə':'放松嘴和舌头，轻轻发一个短音。','ŋ':'舌头后部贴近上方，声音从鼻子出来。',
    'e':'舌头前部稍微抬起，嘴比发 /æ/ 时张得小一些。',
    'ɑː':'口腔张开，舌头偏后，把声音稍微拉长。',
    'ɒ':'舌头靠后，嘴张开，嘴唇稍圆，发一个短音。',
    'ɔː':'嘴唇收圆，舌头靠后，把这个音稍稍拉长。',
    'ʊ':'嘴唇轻轻收圆，舌头后部抬起一点，发一个短音。',
    'uː':'嘴唇收圆，舌头抬高，把这个音稍稍拉长。',
    'ʌ':'嘴自然张开，舌头放松在口腔中间，发一个短音。',
    'ɜː':'嘴和舌头放松在中间位置，让声音持续一小会儿。',
    'eɪ':'先发前半段，接着把舌头抬高一点，让声音滑到后半段。',
    'aɪ':'先张开嘴，再把舌头前部往上抬，两个部分连成一个音节。',
    'ɔɪ':'嘴唇先收圆，接着向两边放松，舌头滑向前上方。',
    'əʊ':'从放松的嘴形起步，慢慢收圆嘴唇。',
    'aʊ':'先张开嘴，再慢慢收圆嘴唇。',
    'ɪə':'舌头前部先抬起来，再放松回到中间。',
    'eə':'从嘴稍张开的前元音起步，舌头滑向中间。',
    'ʊə':'嘴唇先稍微收圆，再放松。听两个部分连起来的声音。',
    'b':'双唇先合上，再放开。和 /p/ 比一比，这个音带声带振动。',
    't':'舌尖先抵住上齿背后的齿龈，再放开。',
    'd':'舌尖先抵住齿龈再放开，留意带声的感觉。',
    'k':'舌头后部先抵住软腭，再放开。',
    'ɡ':'舌头后部先抵住软腭再放开，留意带声的感觉。',
    'f':'上牙轻碰下唇，让气流从窄缝擦过去。',
    'v':'上牙轻碰下唇，让气流擦过去，同时让声带振动。',
    'θ':'舌尖轻靠上门牙，让气流从缝里出去。',
    'ð':'舌尖轻靠上门牙，让气流从缝里出去，同时让声带振动。',
    'z':'嘴形和 /s/ 接近，同时让声带振动。',
    'ʃ':'舌头前部抬起，嘴唇轻轻收圆，让气流从较靠后的位置擦过去。',
    'ʒ':'嘴形和 /ʃ/ 接近，同时让声带振动。',
    'h':'放松嘴巴，轻轻呼气，马上接到后面的元音音素。',
    'tʃ':'舌头先挡住气流，再留出一道窄缝，让气流擦出去。',
    'dʒ':'舌头先挡住气流，再让气流擦出去。和 /tʃ/ 相比，这个音带声。',
    'n':'舌尖抵住齿龈，声音从鼻子出来。',
    'l':'舌尖碰到齿龈，气流从舌头两侧出去。',
    'r':'舌尖抬起，靠近上方，舌尖和上方之间留一点空隙。',
    'j':'把舌头前部抬向上腭，然后马上滑向后面的元音音素。',
    'w':'先收圆嘴唇，再马上滑进后面的元音音素。'
  };
  function explain(sound) {
    const ipa = sound.exampleIpa;
    const position = ipa === sound.ipa ? '这个词的整个读音' :
      ipa.startsWith(sound.ipa) ? '这个词开头的音' :
      ipa.endsWith(sound.ipa) ? '这个词末尾的音' : '这个词中间的音';
    let text = '点 ' + sound.example + '（' + sound.exampleZh + '），听' + position + '。找找拼写里的 ' +
      sound.spelling.split(', ')[0] + '，听听它在词里怎么读。';
    if (sound.ipa === 'ə' || sound.ipa === 'eɪ') {
      text = '点 a（一个），听它的' + (sound.ipa === 'ə' ? '弱读。说话时轻轻带过这个词，常听到这个短音。' : '强读。单独说这个词或特意强调时，可以听到这个音。');
    }
    if (sound.ipa === 'k') text += '在 car（汽车）里，字母 c 也表示这个音。点 Q 听字母名，开头也能听到这个音。';
    if (sound.ipa === 'v') text = '听 of（……的）的结尾。这里写的是 f，却读成这个音。再点 V 听字母名，开头也能听到这个音。';
    if (sound.ipa === 'z') text = '听 is（是）的结尾。这里写的是 s，发的是这个带振动的声音。再点 Z 听字母名，开头也能听到这个音。';
    if (sound.ipa === 'j') text += '再听 my（我的）的词尾。这里也写 y，但你听到的是元音音素 /aɪ/。';
    if (sound.ipa === 'm') text += '再点 am（是），这一次把注意力放在词尾。';
    if (sound.ipa === 's') text = '先听 so（所以）的开头。再比较 ox（公牛）的词尾，字母 x 在这里合起来表示 /k/ 和 /s/。';
    return (articulation[sound.ipa] ? articulation[sound.ipa] + ' ' : '') + text;
  }

  const articulationEn={
    'æ':'Open your mouth and keep your tongue low. Let the air flow out through your mouth.',
    m:'Close your lips gently and let the sound come out through your nose.',
    p:'Close your lips, then open them and release a little puff of air.',
    s:'Let the air hiss through a narrow gap near the front of your mouth.',
    'iː':'Spread your lips slightly, raise the front of your tongue and hold the sound a little longer.',
    'ɪ':'Raise the front of your tongue a little. Keep your mouth relaxed and make a short sound.',
    'ə':'Relax your mouth and tongue and make a short, light sound.',
    'ŋ':'Raise the back of your tongue and let the sound come out through your nose.',
    e:'Raise the front of your tongue slightly. Open your mouth less than for /æ/.',
    'ɑː':'Open your mouth, keep your tongue back and hold the sound a little longer.',
    'ɒ':'Keep your tongue back, open your mouth, round your lips slightly and make a short sound.',
    'ɔː':'Round your lips, keep your tongue back and hold the sound a little longer.',
    'ʊ':'Round your lips slightly, raise the back of your tongue a little and make a short sound.',
    'uː':'Round your lips, raise your tongue and hold the sound a little longer.',
    'ʌ':'Open your mouth naturally and make a short sound with your tongue relaxed.',
    'ɜː':'Keep your mouth and tongue relaxed in a central position and hold the sound a little.',
    'eɪ':'Start with the first sound, then move your tongue slightly higher to glide into the second.',
    'aɪ':'Open your mouth first, then raise the front of your tongue in one syllable.',
    'ɔɪ':'Start with rounded lips, then relax them as your tongue glides forward and up.',
    'əʊ':'Start with a relaxed mouth, then gradually round your lips.',
    'aʊ':'Open your mouth first, then gradually round your lips.',
    'ɪə':'Raise the front of your tongue first, then relax towards the centre.',
    'eə':'Start with a slightly open front vowel, then glide towards the centre.',
    'ʊə':'Start with slightly rounded lips, then relax them. Listen to how the two parts join.',
    b:'Close your lips and release them. Unlike /p/, this sound uses your voice.',
    t:'Touch the ridge behind your upper teeth with your tongue tip, then release it.',
    d:'Touch that ridge with your tongue tip and release it. Feel the voice in the sound.',
    k:'Touch the soft roof of your mouth with the back of your tongue, then release it.',
    'ɡ':'Touch the soft roof with the back of your tongue, then release it with your voice.',
    f:'Touch your lower lip lightly with your upper teeth and let the air hiss through.',
    v:'Let air pass between your upper teeth and lower lip. Use your voice at the same time.',
    'θ':'Put your tongue tip lightly against your upper front teeth and let the air pass through.',
    'ð':'Do the same with your tongue tip, but use your voice as the air passes through.',
    z:'Use a mouth position like /s/ and add your voice.',
    'ʃ':'Raise the front of your tongue and round your lips a little. Let the air hiss farther back than for /s/.',
    'ʒ':'Use a mouth position like /ʃ/ and add your voice.',
    h:'Relax your mouth, breathe out gently, then move directly into the following vowel.',
    'tʃ':'Stop the air with your tongue, then release it through a narrow gap.',
    'dʒ':'Stop and release the air in the same way, but use your voice.',
    n:'Touch the ridge behind your upper teeth with your tongue tip and let the sound come through your nose.',
    l:'Touch the ridge with your tongue tip. Let the air pass around the sides of your tongue.',
    r:'Bring your tongue tip up without touching the roof of your mouth.',
    j:'Raise the front of your tongue towards the roof of your mouth, then glide into the following vowel.',
    w:'Round your lips, then glide immediately into the following vowel.'
  };
  function explainEn(sound){
    const {ipa,exampleIpa,example,spelling}=sound;
    const where=exampleIpa===ipa?'the whole word':exampleIpa.startsWith(ipa)?'the sound at the start':exampleIpa.endsWith(ipa)?'the sound at the end':'the sound in the middle';
    let text='Tap '+example+' and listen for '+where+'. Find '+spelling.split(', ')[0]+' in the spelling and listen to how it sounds.';
    if(ipa==='ə')text='Tap a to hear its weak form. This short sound is common when a is unstressed in speech.';
    if(ipa==='eɪ')text='Tap a to hear its strong form. Listen for this sound when a is said on its own or stressed.';
    if(ipa==='k')text+=' In car, the letter c also represents this sound. Tap Q to hear it at the start of the letter name.';
    if(ipa==='v')text='Listen to the end of of. The word is written with f but ends in this sound. Tap V to hear the same sound at the start of the letter name.';
    if(ipa==='z')text='Listen to the end of is. The letter s represents this voiced sound here. Tap Z to hear it at the start of the letter name.';
    if(ipa==='j')text+=' Now listen to the end of my. This y represents the vowel sound /aɪ/.';
    if(ipa==='m')text+=' Tap am again and listen to the sound at the end.';
    if(ipa==='s')text='Listen to the start of so, then the end of ox. The letter x in ox represents the two sounds /k/ and /s/.';
    return (articulationEn[ipa]?articulationEn[ipa]+' ':'')+text;
  }
  const sectionEn={
   intro:['Hear the Difference Between Vowels and Consonants',
    'Listen to am slowly. It starts with /æ/ and ends with /m/. These are the two phonemes in the word.',
    'Say /æ/ with your mouth open so the air flows freely. That is a vowel. Now say /m/. Your lips close and block the air in your mouth, so the sound comes through your nose. That is a consonant.',
    'Some consonants narrow the passage for air. Try /s/ and listen to the air hiss through the gap. We will hear twenty vowel sounds and then twenty-four consonant sounds.',
    'Tap a letter on its own to hear its name. Tap a whole word to hear the sound the letter represents in that word.'],
   vowels:['20 Vowel Sounds','Listen to the sound at the top, then tap the words below and find the sound in each one. Try repeating it.','The first twelve are single vowel sounds. The last eight glide from one sound to another within one syllable.'],
   consonants:['24 Consonant Sounds','Listen to the sound at the top, then find where it occurs in each word. Notice how your lips and tongue move as you repeat it.']
  };
  function heading(container,en,zh,id,tag='h2'){
    const h=element('header','','a1-block-heading');
    h.append(unit(en,zh,'heading',tag),scopeSpeaker(id,container,'朗读'+zh));return h;
  }
  const overview=element('section','','a1-block');
  overview.append(heading(overview,'Hear All 44 Sounds','先听一遍 44 个音素','overview'),
    unit('Listen to the vowel sounds first, then the consonant sounds.','先听元音音素，再听辅音音素。'));
  for(const [category,en,zh] of [['vowel','20 Vowel Sounds','20 个元音音素'],['consonant','24 Consonant Sounds','24 个辅音音素']]){
    const group=element('div','','a1-pool');
    group.append(...lesson.sounds.filter(item=>item.group===category).map(item=>exampleTile(item.en,item.id,'','example')));
    overview.append(unit(en,zh,'heading','h3'),group);
  }
  sections.append(overview);
  function listeningSummary(titleEn,titleZh,items){
    const block=element('section','','a1-block a1-listening-summary');
    const names=lesson.labels[items[0].kind];
    const english=items[0].kind==='letter'?['Vowel Letters','Consonant Letters']:['Words Starting with a Vowel Sound','Words Starting with a Consonant Sound'];
    block.append(heading(block,titleEn,titleZh,'summary-'+items[0].kind));
    for(const [i,g] of ['vowel','consonant'].entries()){
      const group=element('section');const grid=element('div','','a1-pool');
      for(const item of items.filter(item=>item.group===g))grid.append(exampleTile(item.en,item.id,item.kind==='word'?wordMeaning(item):''));
      group.append(heading(group,english[i],names[g],'summary-'+items[0].kind+'-'+i,'h3'),grid);block.append(group);
    }
    return block;
  }
  for(const section of lesson.sections){
    const block=element('section','','a1-block');const [title,...english]=sectionEn[section.id];
    block.append(heading(block,title,section.title,section.id),...section.lines.map((line,i)=>unit(english[i],line,section.id==='intro'&&i<3?'example':'theory')));
    if(section.id==='intro'){
      const grid=element('div','','a1-pool');
      grid.append(exampleTile(am.en,am.id,am.zh),...['æ','m','s'].map(ipa=>soundsBySymbol.get(ipa)).map(sound=>exampleTile(sound.en,sound.id)));
      block.append(grid);
    }else{
      for(const sound of lesson.sounds.filter(item=>item.group+'s'===section.id)){
        const group=element('article','','a1-sound'),controls=element('div','','a1-pool'),cards=element('div','','a1-pool');
        controls.append(exampleTile(sound.en,sound.id,'','heading'),scopeSpeaker(sound.id,group,'朗读 '+sound.en+' 整组'));
        group.append(controls,unit(explainEn(sound),explain(sound),'example'));
        for(const letter of [...(lettersBySound.get(sound.ipa)||'')].map(ch=>lesson.letters.find(item=>item.en===ch))){
          if(placedLetters.has(letter.id))continue;
          placedLetters.add(letter.id);cards.append(exampleTile(letter.en+' '+letter.lower,letter.id));
        }
        const examples=lesson.words.filter(word=>word.theme?word.firstSound===sound.id:word.phonemes.includes(sound.id));
        const ex=words.get(sound.example);if(ex&&!examples.includes(ex))examples.unshift(ex);
        if(sound.ipa==='j'){const my=words.get('my');cards.append(exampleTile(my.en,my.id,wordMeaning(my)));}
        if(!ex)cards.append(exampleTile(sound.example,sound.id+'-example',sound.exampleZh));
        for(const word of examples){
          const id=word.en==='a'&&sound.ipa==='ə'?'weak-a':word.en==='a'&&sound.ipa==='eɪ'?'strong-a':word.id;
          cards.append(exampleTile(word.en,id,wordMeaning(word)));
        }
        group.append(cards);block.append(group);
      }
    }
    sections.append(block);
    if(section.id==='vowels')sections.append(listeningSummary('Vowel and Consonant Letters','听元音字母和辅音字母的区别',lesson.letters));
  }
  const questions = [
    {id:'letters', title:'请选择元音字母', items:lesson.letters},
    {id:'sounds', title:'请选择元音音素', items:lesson.sounds},
    {id:'words', title:'请选择以元音音素开头的单词', items:lesson.words}
  ];
  const quiz = element('section', '', 'a1-block');
  quiz.id = 'a1-assessment';
  quiz.hidden = true;
  const key = lesson.id + ':classification';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch {}
  // The old save stored IDs only. Use the V64.82 assessment to verify those answers.
  const previousQuestions = {
    letters: { title: "请选择元音字母", items: {
      "letter-a": ["letter","A","eɪ","vowel"],
      "letter-b": ["letter","B","biː","consonant"],
      "letter-c": ["letter","C","siː","consonant"],
      "letter-d": ["letter","D","diː","consonant"],
      "letter-e": ["letter","E","iː","vowel"],
      "letter-f": ["letter","F","ef","consonant"],
      "letter-g": ["letter","G","dʒiː","consonant"],
      "letter-h": ["letter","H","eɪtʃ","consonant"],
      "letter-i": ["letter","I","aɪ","vowel"],
      "letter-j": ["letter","J","dʒeɪ","consonant"],
      "letter-k": ["letter","K","keɪ","consonant"],
      "letter-l": ["letter","L","el","consonant"],
      "letter-m": ["letter","M","em","consonant"],
      "letter-n": ["letter","N","en","consonant"],
      "letter-o": ["letter","O","əʊ","vowel"],
      "letter-p": ["letter","P","piː","consonant"],
      "letter-q": ["letter","Q","kjuː","consonant"],
      "letter-r": ["letter","R","ɑː","consonant"],
      "letter-s": ["letter","S","es","consonant"],
      "letter-t": ["letter","T","tiː","consonant"],
      "letter-u": ["letter","U","juː","vowel"],
      "letter-v": ["letter","V","viː","consonant"],
      "letter-w": ["letter","W","ˈdʌbəl.juː","consonant"],
      "letter-x": ["letter","X","eks","consonant"],
      "letter-y": ["letter","Y","waɪ","consonant"],
      "letter-z": ["letter","Z","zed","consonant"]
    } },
    sounds: { title: "请选择元音音素", items: {
      "sound-1": ["sound","/iː/","iː","vowel"],
      "sound-2": ["sound","/ɪ/","ɪ","vowel"],
      "sound-3": ["sound","/e/","e","vowel"],
      "sound-4": ["sound","/æ/","æ","vowel"],
      "sound-5": ["sound","/ɑː/","ɑː","vowel"],
      "sound-6": ["sound","/ɒ/","ɒ","vowel"],
      "sound-7": ["sound","/ɔː/","ɔː","vowel"],
      "sound-8": ["sound","/ʊ/","ʊ","vowel"],
      "sound-9": ["sound","/uː/","uː","vowel"],
      "sound-10": ["sound","/ʌ/","ʌ","vowel"],
      "sound-11": ["sound","/ɜː/","ɜː","vowel"],
      "sound-12": ["sound","/ə/","ə","vowel"],
      "sound-13": ["sound","/eɪ/","eɪ","vowel"],
      "sound-14": ["sound","/aɪ/","aɪ","vowel"],
      "sound-15": ["sound","/ɔɪ/","ɔɪ","vowel"],
      "sound-16": ["sound","/əʊ/","əʊ","vowel"],
      "sound-17": ["sound","/aʊ/","aʊ","vowel"],
      "sound-18": ["sound","/ɪə/","ɪə","vowel"],
      "sound-19": ["sound","/eə/","eə","vowel"],
      "sound-20": ["sound","/ʊə/","ʊə","vowel"],
      "sound-21": ["sound","/p/","p","consonant"],
      "sound-22": ["sound","/b/","b","consonant"],
      "sound-23": ["sound","/t/","t","consonant"],
      "sound-24": ["sound","/d/","d","consonant"],
      "sound-25": ["sound","/k/","k","consonant"],
      "sound-26": ["sound","/ɡ/","ɡ","consonant"],
      "sound-27": ["sound","/f/","f","consonant"],
      "sound-28": ["sound","/v/","v","consonant"],
      "sound-29": ["sound","/θ/","θ","consonant"],
      "sound-30": ["sound","/ð/","ð","consonant"],
      "sound-31": ["sound","/s/","s","consonant"],
      "sound-32": ["sound","/z/","z","consonant"],
      "sound-33": ["sound","/ʃ/","ʃ","consonant"],
      "sound-34": ["sound","/ʒ/","ʒ","consonant"],
      "sound-35": ["sound","/h/","h","consonant"],
      "sound-36": ["sound","/tʃ/","tʃ","consonant"],
      "sound-37": ["sound","/dʒ/","dʒ","consonant"],
      "sound-38": ["sound","/m/","m","consonant"],
      "sound-39": ["sound","/n/","n","consonant"],
      "sound-40": ["sound","/ŋ/","ŋ","consonant"],
      "sound-41": ["sound","/l/","l","consonant"],
      "sound-42": ["sound","/r/","r","consonant"],
      "sound-43": ["sound","/j/","j","consonant"],
      "sound-44": ["sound","/w/","w","consonant"]
    } },
    words: { title: "请选择以元音音素开头的单词", items: {
      "word-1": ["word","a","ə; eɪ","vowel"],
      "word-2": ["word","I","aɪ","vowel"],
      "word-3": ["word","am","æm; əm","vowel"],
      "word-4": ["word","an","æn; ən","vowel"],
      "word-5": ["word","as","æz; əz","vowel"],
      "word-6": ["word","at","æt; ət","vowel"],
      "word-7": ["word","be","biː","consonant"],
      "word-8": ["word","by","baɪ","consonant"],
      "word-9": ["word","do","duː; də","consonant"],
      "word-10": ["word","go","ɡəʊ","consonant"],
      "word-11": ["word","he","hiː","consonant"],
      "word-12": ["word","if","ɪf","vowel"],
      "word-13": ["word","in","ɪn","vowel"],
      "word-14": ["word","is","ɪz; əz","vowel"],
      "word-15": ["word","it","ɪt","vowel"],
      "word-16": ["word","me","miː","consonant"],
      "word-17": ["word","my","maɪ","consonant"],
      "word-18": ["word","no","nəʊ","consonant"],
      "word-19": ["word","of","ɒv; əv","vowel"],
      "word-20": ["word","OK","əʊˈkeɪ","vowel"],
      "word-21": ["word","on","ɒn","vowel"],
      "word-22": ["word","or","ɔː; ə","vowel"],
      "word-23": ["word","ox","ɒks","vowel"],
      "word-24": ["word","so","səʊ","consonant"],
      "word-25": ["word","to","tuː; tə","consonant"],
      "word-26": ["word","up","ʌp","vowel"],
      "word-27": ["word","us","ʌs; əs","vowel"],
      "word-28": ["word","we","wiː","consonant"],
      "word-29": ["word","ad","æd","vowel"],
      "word-30": ["word","ah","ɑː","vowel"],
      "word-31": ["word","hi","haɪ","consonant"],
      "word-32": ["word","oh","əʊ","vowel"],
      "word-33": ["word","ex","eks","vowel"],
      "word-34": ["word","re","reɪ; riː","consonant"],
      "word-35": ["word","ta","tɑː","consonant"],
      "word-36": ["word","aw","ɔː","vowel"],
      "word-37": ["word","ax","æks","vowel"],
      "word-38": ["word","eh","eɪ","vowel"],
      "word-39": ["word","er","ɜː","vowel"],
      "word-40": ["word","ew","iːw","vowel"],
      "word-41": ["word","ha","hɑː","consonant"],
      "word-42": ["word","hm","m̩","consonant"],
      "word-43": ["word","ho","həʊ","consonant"],
      "word-44": ["word","ma","mɑː","consonant"],
      "word-45": ["word","mm","m̩","consonant"],
      "word-46": ["word","oi","ɔɪ","vowel"],
      "word-47": ["word","ow","aʊ","vowel"],
      "word-48": ["word","oy","ɔɪ","vowel"],
      "word-49": ["word","pa","pɑː","consonant"],
      "word-50": ["word","sh","ʃ","consonant"],
      "word-51": ["word","uh","ʌ","vowel"],
      "word-52": ["word","um","ʌm","vowel"],
      "word-53": ["word","ya","jə","consonant"],
      "word-54": ["word","yo","jəʊ","consonant"],
      "a1-match-part-vowel": ["word","vowel","vəʊəl","consonant"],
      "a1-match-part-consonant": ["word","consonant","kɒnsənənt","consonant"],
      "a1-match-part-sound": ["word","sound","saʊnd","consonant"],
      "a1-match-part-letter": ["word","letter","letə","consonant"],
      "a1-match-part-first": ["word","first","fɜːst","consonant"],
      "a1-theme-word": ["word","word","wɜːd","consonant"],
      "a1-theme-question": ["word","question","kwestʃən","consonant"],
      "a1-theme-answer": ["word","answer","ɑːnsə","vowel"],
      "a1-theme-all": ["word","all","ɔːl","vowel"],
      "a1-theme-and": ["word","and","ænd","vowel"],
      "a1-theme-can": ["word","can","kæn","consonant"],
      "a1-theme-for": ["word","for","fɔː","consonant"],
      "a1-theme-letters": ["word","letters","letəz","consonant"],
      "a1-theme-one": ["word","one","wʌn","consonant"],
      "a1-theme-put": ["word","put","pʊt","consonant"],
      "a1-theme-say": ["word","say","seɪ","consonant"],
      "a1-theme-set": ["word","set","set","consonant"],
      "a1-theme-sounds": ["word","sounds","saʊndz","consonant"],
      "a1-theme-ten": ["word","ten","ten","consonant"],
      "a1-theme-the": ["word","the","ðiː","consonant"],
      "a1-theme-too": ["word","too","tuː","consonant"],
      "a1-theme-use": ["word","use","juːz","consonant"],
      "a1-theme-words": ["word","words","wɜːdz","consonant"],
      "a1-theme-yes": ["word","yes","jes","consonant"],
      "a1-theme-you": ["word","you","juː","consonant"]
    } },
  };
  const order = [...questions,...window.WMQuizReview.take('1')];
  const quizStatus = element('span','','a1-assessment-status');
  quizStatus.setAttribute('role','status');
  const quizButton = button('课堂练习',startQuiz);
  const signature = (question,item) => JSON.stringify([question.title,item.kind,item.en,item.ipa,item.group]);
  const current = new Map(questions.map(question=>[question.id,
    new Map(question.items.map(item=>[item.id,signature(question,item)]))]));
  function previousSignature(section,id) {
    if (Object.hasOwn(saved,'verifiedQuestions')) return saved.verifiedQuestions?.[section]?.[id];
    const snapshot = previousQuestions[section];
    const item = snapshot?.items[id];
    return item && JSON.stringify([snapshot.title,...item]);
  }
  function verifiedAnswers() {
    return new Map(questions.map(({id})=>[id,new Set(
      (Array.isArray(saved[id]) ? saved[id] : []).filter(itemId=>{
        const expected = current.get(id).get(itemId);
        return expected !== undefined && expected === previousSignature(id,itemId);
      })
    )]));
  }
  let answers = saved.__goldyReplay?new Map(questions.map(({id})=>[id,new Set(saved.__goldyReplay[id]||[])])):verifiedAnswers();
  const answersFor = id => answers.get(id);
  function remainingQuestion() {
    return order.findIndex(q=>q.__review?!q.__done:answersFor(q.id).size!==q.items.length);
  }
  function updateQuizStatus() {
    const remaining = questions.reduce((count,{id,items})=>count+items.length-answersFor(id).size,0)+order.filter(q=>q.__review&&!q.__done).length;
    const started = questions.some(({id})=>answersFor(id).size > 0);
    quizStatus.hidden = remaining > 0 && !started && !questions.some(({id})=>Array.isArray(saved[id])&&saved[id].length);
    const historical=questions.every(({id,items})=>items.every(item=>saved[id]?.includes(item.id)&&previousSignature(id,item.id)===current.get(id).get(item.id)))&&(!!saved.__goldyReplay||!order.some(q=>q.__review&&!q.__done));
    quizStatus.hidden=historical?false:quizStatus.hidden;
    quizStatus.classList.toggle('a1-assessment-complete',historical||!remaining);
    quizStatus.textContent = historical?'✓ 已完成':remaining ? '还有 '+remaining+' 题待补答' : '✓ 已完成';
  }
  function save() {
    const old=verifiedAnswers();
    const historical=id=>new Set([...old.get(id),...answersFor(id)]);
    saved.verifiedQuestions = Object.fromEntries(questions.map(({id})=>[id,
      Object.fromEntries([...historical(id)].map(itemId=>[itemId,current.get(id).get(itemId)]))
    ]));
    for (const {id} of questions) saved[id] = [...historical(id)];
    if(saved.__goldyReplay)saved.__goldyReplay=Object.fromEntries(questions.map(({id})=>[id,[...answersFor(id)]]));
    updateQuizStatus();
    try { localStorage.setItem(key,JSON.stringify(saved)); } catch {}
  }

  function shuffle(items) {
    const result = items.slice();
    for (let n = result.length - 1; n > 0; n--) {
      const j = Math.floor(Math.random() * (n + 1));
      [result[n],result[j]] = [result[j],result[n]];
    }
    return result;
  }
  let quizTimer;
  function showQuiz(index) {
    clearTimeout(quizTimer);
    stop();
    quiz.hidden = false;
    const question = order[index];
    if(question.__review){
      quiz.classList.remove('a1-word-assessment');
      const block=window.WMQuizReview.question(question,{index,total:order.length,
        onRight:item=>{window.WMQuizReview.resolve('1',item);updateQuizStatus();quizTimer=setTimeout(()=>{const next=remainingQuestion();showQuiz(next<0?index:next);},850);},
        onWrong:(item,chosen)=>{window.WMQuizReview.attach('1',order,item,chosen);updateQuizStatus();}
      });
      quiz.replaceChildren(...block.children,window.WMQuizNav.row(index,order.length,delta=>showQuiz(index+delta)));
      return;
    }
    const isWordQuiz = question.id === 'words';
    quiz.classList.toggle('a1-word-assessment', isWordQuiz);
    const pool = element('div', '', isWordQuiz ? 'a1-pool a1-word-pool' : 'a1-pool');
    if (isWordQuiz) {
      pool.tabIndex = 0;
      pool.setAttribute('role', 'region');
      pool.setAttribute('aria-label', '待分类的单词');
    }
    const feedback = element('p');
    feedback.setAttribute('role','status');
    const classified = answersFor(question.id);
    const groups = element('div', '', 'a1-classification');
    const buckets = new Map();
    let selection, selectedButton;
    let completed = false;
    function advance() {
      if (index < order.length - 1) showQuiz(index + 1);
      else quiz.replaceChildren(element('h2','第 1 课练习完成'),
        button('重新练习',()=>{saved.__goldyReplay={};answers=new Map(questions.map(({id})=>[id,new Set()]));save();showQuiz(0);}),
        window.WMQuizNav?.row(order.length-1,order.length,delta=>{
          const target=Math.max(0,Math.min(order.length-1,index+delta));
          showQuiz(target);
        }));
    }
    function choose(group) {
      if (completed) return;
      if (!selection) { feedback.textContent = '请先点下面的一张卡片。'; return; }
      for (const [name, answer] of categoryButtons) {
        delete answer.dataset.answerResult;
        if (name === group) answer.dataset.answerResult = selection.group === group ? 'correct' : 'wrong';
      }
      if (selection.group !== group) {
        feedback.dataset.state='wrong';
        feedback.textContent = '再听一遍，试试另一个分类。';
        const labels = lesson.labels[selection.kind] || {};
        window.WMQuizReview?.append('1',{
          id:'l1:'+selection.id,audioId:selection.id,
          prompt:'“'+selection.en+'”属于哪一类？',
          choices:Object.values(labels),
          answers:[labels[selection.group]||selection.group],
          multi:false
        },order,null,[labels[group]||group]);
        return;
      }
      const label = selection.kind === 'word' ? selection.en+'（'+selection.zh+'）' : selection.en;
      buckets.get(group).append(tile(label,selection.id));
      classified.add(selection.id);
      save();
      if(selection.kind==='word')window.WMLearningStats?.recordWord('classroom',selection.en);
      selectedButton.remove();
      selection = selectedButton = null;
      feedback.textContent = '✓ Correct! · ' + classified.size + ' / ' + question.items.length;
      feedback.dataset.state = 'correct';
      void window.WMStudySound?.ding();
      if (classified.size === question.items.length) {
        completed = true;
        quizTimer = setTimeout(advance,850);
      }
    }
    const categoryButtons = new Map();
    for (const [group, label] of Object.entries(lesson.labels[question.items[0].kind])) {
      const frame = element('div', '', 'a1-category');
      const list = element('div', '', 'a1-pool');
      buckets.set(group, list);
      const answer = button(label,()=>choose(group));
      categoryButtons.set(group,answer);
      frame.append(answer,list);
      groups.append(frame);
    }
    for (const item of shuffle(question.items)) {
      const label = item.kind === 'word' ? item.en+'（'+item.zh+'）' : item.en;
      if (classified.has(item.id)) {
        buckets.get(item.group).append(tile(label,item.id));
        continue;
      }
      const card = button(label,()=>{
        if (completed) return;
        for (const answer of categoryButtons.values()) delete answer.dataset.answerResult;
        selectedButton?.setAttribute('aria-pressed','false');
        selection = item;
        selectedButton = card;
        card.setAttribute('aria-pressed','true');
        void play([item.id]);
      },'a1-tile');
      card.setAttribute('aria-pressed','false');
      pool.append(card);
    }
    const questionDone = classified.size === question.items.length;
    const quizTitle = element('h2','课堂练习 ' + (index + 1) + ' / ' + order.length);
    if (window.WMQuizNav) quizTitle.append(window.WMQuizNav.badge(questionDone));
    quiz.replaceChildren(quizTitle,
      element('p',question.title),element('p',index===0 ?
        '先听名字，认出字母，再选它的类别。Y 在字母分类里放入辅音字母框，它在不同单词里可以表示不同的音。' :
        index===1 ? '先听单音，再选元音音素或辅音音素。' : '先听整个单词，再判断首音素是元音音素还是辅音音素。'),
      groups, pool, feedback);
    feedback.className='a1-ability-status';
    if (questionDone) {
      feedback.dataset.state='correct';
      feedback.textContent='✓ Correct! · '+classified.size+' / '+question.items.length;
    }
    if (window.WMQuizNav) quiz.append(window.WMQuizNav.row(index,order.length,delta=>{
      const target=Math.max(0,Math.min(order.length-1,index+delta));
      if (target!==index) showQuiz(target);
    }));
  }
  function startQuiz() {
    const next = remainingQuestion();
    showQuiz(next === -1 ? Math.max(0,order.length-1) : next);
    quiz.scrollIntoView({block:'start'});
  }
  const closing = element('section', '', 'a1-block');
  const closingTitle = '课末知识点｜元音字母与首音素';
  const closingLines = [
    '元音字母是写出来的字母，元音音素是读出来的声音。一个单词以元音字母开头，首音素也可能是辅音音素。',
    'an umbrella（一把伞）和 a university（一所大学）都以元音字母 u 开头。',
    'umbrella 的首音素是元音音素 /ʌ/，所以说 an umbrella。',
    'university 的首音素是辅音音素 /j/，和 yes 的首音一样，所以说 a university。',
    '选 a 或 an 时，听紧接着的词的首音素。元音音素开头用 an，辅音音素开头用 a。'
  ];
  const closingEn=[
    'A vowel letter is written; a vowel sound is spoken. A word can start with a vowel letter and still begin with a consonant sound.',
    'An umbrella and a university both start with the vowel letter u.',
    'Umbrella starts with the vowel sound /ʌ/, so we say an umbrella.',
    'University starts with the consonant sound /j/, like yes, so we say a university.',
    'Choose a or an by listening to the first sound of the following word. Use an before a vowel sound and a before a consonant sound.'
  ];
  closing.append(heading(closing,'Review: Vowel Letters and First Sounds',closingTitle,'closing'),
    ...closingLines.map((line,i)=>unit(closingEn[i],line,i>=1&&i<=3?'example':'theory')));
  sections.append(closing); // Full word bank remains available in four-skill practice.
  const quizActions=element('div','','a1-assessment-actions');
  quizActions.append(quizButton,quizStatus);updateQuizStatus();
  const title=splitNav.heading(1,0,'Letters and Sounds');
  const titleText=title.querySelector('h1');titleText.replaceChildren(spoken('span','Letters and Sounds','en'),spoken('small','字母与音素','zh-CN'));
  titleText.dataset.displayRole='heading';
  const intro=unit('Meet the 44 English Sounds','认识 44 个英语音素');
  sections.prepend(intro);
  const total=scopeSpeaker('whole',sections,'朗读整课');
  const top=element('div','','a1-block-heading a1-phoneme-title');top.append(title,total);
  root.append(top,status,sections,quizActions,quiz);
  const empty=element('p','Choose classroom content.',hide);empty.setAttribute('role','status');
  function apply(m){
    stop();
    const any=WMClassroomDisplay.any(m);
    sections.classList.toggle(hide,!any);
    sections.dataset.displayLanguage=m.chinese&&!m.english?'zh':m.english&&!m.chinese?'en':'both';
    for(const roleNode of sections.querySelectorAll('[data-display-role]')){
      const role=roleNode.dataset.displayRole;
      roleNode.classList.toggle(hide,!WMClassroomDisplay.roleVisible(m,role));
    }
    for(const n of sections.querySelectorAll('[data-phoneme-speech]')){
      const role=n.closest('[data-display-role]')?.dataset.displayRole||'theory';
      const structural=n.dataset.nativeSound&&role==='heading';
      n.classList.toggle(hide,!(structural?any:WMClassroomDisplay.allowed(m,n.lang==='en'?'en-GB':'zh-CN',role)));
    }
    for(const [control,scope] of speechScopes){
      const enabled=any&&scopeNotes(scope).length>0;
      control.disabled=!enabled;
      if(control.classList.contains('a1-tile'))control.classList.toggle('a1-phoneme-unused',!enabled);
    }
    titleText.firstChild.classList.toggle(hide,m.chinese&&!m.english);
    titleText.lastChild.classList.toggle(hide,m.english&&!m.chinese);
    empty.classList.toggle(hide,any);
  }
  if(window.WMClassroomDisplay){const filter=WMClassroomDisplay.mount({after:top,onChange:apply});filter.bar.after(empty);apply(filter.mode);}
  window.WMClassroomTrainingFooter?.mount(root,{number:requested,part:nounPage});
  if (location.hash === '#a1-assessment') startQuiz();
}
if(document.documentElement.dataset.goldyLearningIdentityBarrier==='1')window.GoldyClassroomIdentity.run(boot);else boot();
})();
