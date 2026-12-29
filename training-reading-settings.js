/* Shared playback settings for learning pages. Keeps speech synthesis and recorded input separate. */
(() => {
  'use strict';
  const displaySource = document.currentScript?.src;
  if (location.pathname.startsWith('/english/') && displaySource&&!document.currentScript?.hasAttribute('data-goldy-settings-capabilities-only')) {
    const root = new URL('shared/profile/current/', displaySource);
    const css = document.createElement('link'); css.rel='stylesheet'; css.href=new URL('goldy-display-settings.css?v=20261217-0642',root).href;document.head.append(css);
    const script=document.createElement('script');script.src=new URL('goldy-display-settings.js?v=20261217-0642',root).href;
    script.onload=()=>{const adapter=document.createElement('script');adapter.src=new URL('goldy-english-display-adapter.js?v=20261217-0642',displaySource).href;document.head.append(adapter)};
    document.head.append(script);
  }
  const accountOnly = document.currentScript?.hasAttribute('data-goldy-account-only') || false;
  const capabilitiesOnly=document.currentScript?.hasAttribute('data-goldy-settings-capabilities-only');
  const STORAGE_KEY = 'wm-training-reading-settings-v1::goldy-10k-v1';
  const pageReady=()=>window.GoldyLearningSync?.identityReady?.()===true&&window.GoldyLearningMerge?.isKey?.(STORAGE_KEY)===true;
  function readLocal(){if(!pageReady())return {};try{return JSON.parse(localStorage.getItem(STORAGE_KEY)||'{}')||{}}catch{return {}}}
  function writeLocal(patch){if(!pageReady())return false;try{localStorage.setItem(STORAGE_KEY,JSON.stringify({...readLocal(),...patch,at:Date.now()}));return true}catch{return false}}
  function readTraining(){const r=readLocal(),content=Array.isArray(r.content)?r.content.filter(x=>['word','phrase','sentence'].includes(x)):['word','phrase','sentence'];return {content,repeat:Number.isInteger(r.repeat)&&r.repeat>=1&&r.repeat<=10?r.repeat:3,loop:['book','single','off'].includes(r.loop)?r.loop:'book',sleep:Number.isInteger(r.sleep)&&r.sleep>=0&&r.sleep<=120?r.sleep:0,spell:r.spell==='on'?'on':'off'}}
  function updateTraining(patch){
    if(!patch||typeof patch!=='object'||Array.isArray(patch))return false;
    const valid={};
    for(const [k,value] of Object.entries(patch)){
      if(k==='content'&&Array.isArray(value)&&value.every(x=>['word','phrase','sentence'].includes(x)))valid[k]=[...new Set(value)];
      else if(k==='repeat'&&Number.isInteger(value)&&value>=1&&value<=10)valid[k]=value;
      else if(k==='loop'&&['book','single','off'].includes(value))valid[k]=value;
      else if(k==='spell'&&['on','off'].includes(value))valid[k]=value;
      else if(k==='sleep'&&Number.isInteger(value)&&value>=0&&value<=120)valid[k]=value;
      else return false;
    }
    if(!Object.keys(valid).length||!writeLocal(valid))return false;
    window.dispatchEvent(new Event('goldy:training-settings-changed'));return true;
  }
  window.GoldyTrainingReadingSettings=Object.freeze({read:readTraining,update:updateTraining});
  // Only this copied page overrides the existing Microsoft preference methods.
  const Voice=window.WMMicrosoftVoice;
  if(Voice){const inheritedPair=Voice.voicePair.bind(Voice),inheritedSelection=Voice.voiceSelection.bind(Voice);
    Voice.voicePair=()=>{const r=readLocal();return r.voiceMode==='separate'?r.pair:r.voiceMode==='single'?null:inheritedPair()};
    Voice.voiceSelection=()=>{const r=readLocal();return r.voiceMode==='single'?(r.voice||''):r.voiceMode==='separate'?(r.pair?.en||''):inheritedSelection()};
    Voice.setVoicePair=p=>{if(!p||!Voice.voiceChoices('zh-CN').includes(p.zh)||!Voice.voiceChoices('en-US').includes(p.en))return false;const ok=writeLocal({voiceMode:'separate',pair:{mode:'separate',zh:p.zh,en:p.en}});if(ok){Voice.voiceChanged();window.dispatchEvent(new Event('goldy:training-settings-changed'))}return ok};
    Voice.setVoiceSelection=v=>{if(v!==''&&!Voice.multilingualVoices.includes(v)&&!Voice.legacyChoices('english').includes(v))return false;const ok=writeLocal({voiceMode:'single',voice:v});if(ok){Voice.voiceChanged();window.dispatchEvent(new Event('goldy:training-settings-changed'))}return ok};
  }
  const DEFAULT_SPEED = 1;
  const clampSpeed = value => Math.min(1.5, Math.max(0.5, Math.round(Number(value) * 10) / 10));

  function readSpeed() {
    try {
      const current = readLocal().readingSpeed;
      const legacy = JSON.parse(localStorage.getItem('goldy-global-learning-settings-v1') || '{}').readingSpeed;
      const saved = current ?? legacy;
      return Number.isFinite(Number(saved)) && Number(saved) >= 0.5 && Number(saved) <= 1.5
        ? clampSpeed(saved) : DEFAULT_SPEED;
    } catch { return DEFAULT_SPEED; }
  }

  let speed = readSpeed();
  function updateControls() {
    document.querySelectorAll('[data-goldy-speed]').forEach(input => { input.value = speed.toFixed(1); });
    document.querySelectorAll('[data-goldy-speed-value]').forEach(output => { output.textContent = speed.toFixed(1) + '×'; });
    document.querySelectorAll('[data-goldy-voice-config]').forEach(syncVoiceControls);
  }
  function setSpeed(value) {
    speed = clampSpeed(value);
    if(!writeLocal({readingSpeed:speed})){speed=readSpeed();return speed;}
    window.dispatchEvent(new Event('goldy:training-settings-changed'));
    updateControls();
    for (const instance of window.WMMicrosoftVoice?.foreground || []) {
      if (instance.isLearningNarration && instance.audio && !instance.audio.paused) instance.audio.playbackRate = speed;
    }
    document.querySelectorAll('audio[data-goldy-reading-audio]').forEach(audio => { audio.playbackRate = speed; });
    window.dispatchEvent(new CustomEvent('goldy:reading-speedchange', { detail: { speed } }));
    return speed;
  }
  const MULTILINGUAL_CHOICES=[['','沿用原有声音 · Keep current voices'],['zh-CN-XiaoxiaoMultilingualNeural','晓晓 · Xiaoxiao（中英双语 Bilingual）'],['zh-CN-XiaoyouMultilingualNeural','晓悠 · Xiaoyou（中英双语 Bilingual）'],['zh-CN-YunyiMultilingualNeural','云逸 · Yunyi（中英双语 Bilingual）'],['zh-CN-YunfanMultilingualNeural','云帆 · Yunfan（中英双语 Bilingual）'],['zh-CN-XiaoxiaoNeural','晓晓 · Xiaoxiao（原普通话 Mandarin）'],['zh-CN-XiaoyiNeural','晓伊 · Xiaoyi（原普通话 Mandarin）'],['zh-CN-YunxiNeural','云希 · Yunxi（原普通话 Mandarin）'],['zh-CN-YunjianNeural','云健 · Yunjian（原普通话 Mandarin）'],['en-GB-SoniaNeural','Sonia（原英式英语 British English）'],['en-GB-RyanNeural','Ryan（原英式英语 British English）'],['en-US-JennyNeural','Jenny（原美式英语 US English）'],['en-US-AriaNeural','Aria（原美式英语 US English）'],['en-US-GuyNeural','Guy（原美式英语 US English）']];
  let previewPlayer=null;
  const voiceLabel=id=>(MULTILINGUAL_CHOICES.find(([value])=>value===id)?.[1]||id).replace('原美式英语 US English','美式英语专用 US English').replace('原普通话 Mandarin','普通话专用 Mandarin').replace('原英式英语 British English','英式英语专用 British English');
  const optionList=ids=>ids.map(v=>`<option value="${v}">${voiceLabel(v)}</option>`).join('');
  const selectStyle='display:block;width:100%;min-width:0;max-width:100%;min-height:44px;margin:5px 0;font:inherit;border-radius:8px;padding:6px;color:var(--ge-ink);background:var(--ge-page);border:1px solid var(--ge-edge)';
  function syncVoiceControls(root){
    const voice=window.WMMicrosoftVoice;if(voice?.voiceApp?.()!=='english')return;
    const pair=voice.voicePair?.();const editingSingle=root.dataset.showSingle==='1'&&!!pair;
    root.querySelector('[data-goldy-single-controls]').hidden=!!pair&&!editingSingle;
    root.querySelector('[data-goldy-pair-controls]').hidden=!pair||editingSingle;
    const showPair=!!pair&&!editingSingle;
    const cells=root.querySelector('[data-goldy-pair-controls]'),previewRow=root.querySelector('[data-goldy-single-preview]');
    cells.style.display=showPair?'grid':'none';previewRow.hidden=showPair;previewRow.style.display=showPair?'none':'flex';
    for(const [lang,locale] of [['zh','zh-CN'],['en','en-US']]){const preview=root.querySelector('[data-goldy-voice-preview="'+locale+'"]'),target=showPair?root.querySelector('[data-goldy-pair-column="'+lang+'"]'):previewRow;if(preview&&target&&preview.parentNode!==target)target.append(preview)}

    root.querySelector('[data-goldy-voice-mode=separate]').setAttribute('aria-pressed',String(!!pair));
    root.querySelector('[data-goldy-voice-mode=single]').setAttribute('aria-pressed',String(!pair));
    root.querySelectorAll('[data-goldy-voice-mode]').forEach(button=>{const active=button.getAttribute('aria-pressed')==='true';button.style.borderColor=active?'var(--ge-ink)':'var(--ge-edge)';button.style.background=active?'var(--ge-light)':'var(--ge-page)';button.style.color='var(--ge-ink)';button.style.fontWeight=active?'600':''});
    const single=root.querySelector('[data-goldy-multi-voice]');
    if(pair)single.selectedIndex=-1;else single.value=voice.voiceSelection()||'';
    if(pair){root.querySelector('[data-goldy-pair-lang=zh]').value=pair.zh;root.querySelector('[data-goldy-pair-lang=en]').value=pair.en}
    for(const [select,value,active] of [[single,voice.voiceSelection()||'',!pair],[root.querySelector('[data-goldy-pair-lang=zh]'),pair?.zh,!!pair],[root.querySelector('[data-goldy-pair-lang=en]'),pair?.en,!!pair]]){
      const chosen=active&&select.value===value;
      if(chosen)select.dataset.selectedVoice=value;else delete select.dataset.selectedVoice;
      select.style.border=chosen?'2px solid var(--ge-ink)':'1px solid var(--ge-edge)';select.style.background=chosen?'var(--ge-light)':'var(--ge-page)';select.style.fontWeight=chosen?'600':'';
      for(const option of select.options){const selectedHere=chosen&&option.value===value;option.setAttribute('aria-selected',String(selectedHere));const label=option.dataset.baseLabel||(option.dataset.baseLabel=option.textContent);option.textContent=(selectedHere?'✓ ':'')+label}
    }
    root.querySelector('[data-goldy-mode-note]').textContent=editingSingle?'选择一个音色后才切换 · Choose a voice to switch':pair?'中文和英文分别朗读 · Independent Chinese and English voices':'同一双语音色 / 沿用原音色 · One bilingual voice / Original selection';
  }
  function voiceControlsMarkup(){
    const voice=window.WMMicrosoftVoice;if(voice?.voiceApp?.()!=='english')return '';
    const selected=voice.voiceSelection(),pair=voice.voicePair?.();
    return `<section class="gws-speed" data-goldy-voice-config aria-label="朗读音色 · Reading voice"><strong>朗读音色 · Reading voice</strong>
    <div style="display:flex;gap:6px;margin-top:8px">
    <button class="gws-reset" style="flex:1;margin:0;min-height:44px" type="button" data-goldy-voice-mode="single" aria-pressed="${!pair}">同一双语音色<br>One bilingual voice</button>
    <button class="gws-reset" style="flex:1;margin:0;min-height:44px" type="button" data-goldy-voice-mode="separate" aria-pressed="${!!pair}">分别选择<br>Separate voices</button></div>
    <p data-goldy-mode-note class="gws-note">${pair?'中文和英文分别朗读 · Independent Chinese and English voices':'同一双语音色 / 沿用原音色 · One bilingual voice / Original selection'}</p>
    <div data-goldy-single-controls ${pair?'hidden':''}><select data-goldy-multi-voice aria-label="朗读音色 · Reading voice" style="${selectStyle}">${MULTILINGUAL_CHOICES.filter(([v])=>!voice.isRetiredEnglishVoice(v)).map(([v,label])=>`<option value="${v}" ${selected===v?'selected':''}>${label}</option>`).join('')}</select><p class="gws-note">原单语选择保留另一语言原配音 · Original single-language choices retain the other automatic voice.</p></div>
    <div data-goldy-pair-controls style="display:${pair?'grid':'none'};grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px;margin:5px 0" ${pair?'':'hidden'}><div data-goldy-pair-column="zh" style="min-width:0;display:flex;flex-direction:column"><label style="font-size:13px;line-height:1.3">中文 / Chinese<select data-goldy-pair-lang="zh" aria-label="中文朗读 · Chinese voice" style="${selectStyle};font-size:13px;text-overflow:ellipsis">${optionList(voice.voiceChoices('zh-CN'))}</select></label></div><div data-goldy-pair-column="en" style="min-width:0;display:flex;flex-direction:column"><label style="font-size:13px;line-height:1.3">英文 / English<select data-goldy-pair-lang="en" aria-label="英文朗读 · English voice" style="${selectStyle};font-size:13px;text-overflow:ellipsis">${optionList(voice.voiceChoices('en-US'))}</select></label></div></div>
    <div data-goldy-single-preview style="display:flex;gap:6px"><button class="gws-reset" style="flex:1;margin:0;min-height:44px;padding:7px 4px;font-size:13px;line-height:1.25;background:var(--ge-page);color:var(--ge-ink);border:1px solid var(--ge-edge)" type="button" data-goldy-voice-preview="zh-CN">试听中文</button><button class="gws-reset" style="flex:1;margin:0;min-height:44px;padding:7px 4px;font-size:13px;line-height:1.25;background:var(--ge-page);color:var(--ge-ink);border:1px solid var(--ge-edge)" type="button" data-goldy-voice-preview="en-US">Preview English</button></div><p class="gws-note" data-goldy-voice-status role="status" aria-live="polite"></p></section>`;
  }
  // Embedded My modules are inserted after the initial settings script. Render selected pair on first paint.
  const voiceObserver=new MutationObserver(rows=>{for(const row of rows)for(const node of row.addedNodes)if(node.nodeType===1){if(node.matches?.('[data-goldy-voice-config]'))syncVoiceControls(node);node.querySelectorAll?.('[data-goldy-voice-config]').forEach(syncVoiceControls)}});
  const observeVoiceControls=()=>{if(document.body)voiceObserver.observe(document.body,{childList:true,subtree:true})};
  if(document.body)observeVoiceControls();else document.addEventListener('DOMContentLoaded',observeVoiceControls,{once:true});
  function voiceAction(e){
    const voice=window.WMMicrosoftVoice,control=e.target.closest?.('[data-goldy-voice-mode]');if(!control||voice?.voiceApp?.()!=='english')return;
    const root=control.closest('[data-goldy-voice-config]');if(!root)return;
    previewPlayer?.destroy();previewPlayer=null;
    if(control.dataset.goldyVoiceMode==='single'){root.dataset.showSingle='1';syncVoiceControls(root);return}
    root.dataset.showSingle='';
    if(!voice.voicePair()&&!voice.setVoicePair({zh:voice.voiceFor('zh-CN'),en:voice.voiceFor('en-US')})){root.querySelector('[data-goldy-voice-status]').textContent='未保存，请重试 · Not saved'}
    syncVoiceControls(root)
  }
  async function previewSelectedVoice(button){
    const voice=window.WMMicrosoftVoice;if(voice?.voiceApp?.()!=='english')return;
    const locale=button.dataset.goldyVoicePreview;if(!['zh-CN','en-US'].includes(locale))return;
    const status=button.closest('section')?.querySelector('[data-goldy-voice-status]');
    previewPlayer?.destroy();const player=new voice(new Audio());previewPlayer=player;
    if(status)status.textContent='正在播放 · Playing…';
    try{await player.play(locale==='zh-CN'?'你好，欢迎使用金耀智能。':'Hello, welcome to Goldy AI.',locale,1);if(previewPlayer===player&&status)status.textContent='';}
    catch(e){if(previewPlayer===player&&status)status.textContent=e?.name==='AbortError'?'':'试听失败，请重试 · Preview unavailable';}
  }
  function speedControlMarkup() {
    return `<section class="gws-speed" aria-label="Reading Speed 朗读语速" style="--gws-purple:var(--ge-ink,#8960AD);--gws-muted:var(--ge-ink,#77747c);--gws-line:var(--ge-edge,#e6e3e8);--gws-ink:var(--ge-ink,#25232a)">
      <strong>Reading Speed</strong><p class="gws-zh">朗读语速</p>
      <output class="gws-value" data-goldy-speed-value>${speed.toFixed(1)}×</output>
      <input class="gws-range" data-goldy-speed type="range" min="0.5" max="1.5" step="0.1" value="${speed.toFixed(1)}" aria-label="朗读语速">
      <div class="gws-marks"><span>慢速</span><span>正常</span><span>快速</span></div>
      <button class="gws-reset" type="button" data-goldy-speed-reset style="background:var(--ge-page,#fff);color:var(--ge-ink,#25232a);border-color:var(--ge-edge,#e6e3e8)">恢复默认语速</button>
      <p class="gws-note">仅当前听读训练生效，自动保存</p>
    </section>${voiceControlsMarkup()}`;
  }
  function ensureDialog() {
    let dialog = document.getElementById('goldy-global-settings');
    if (dialog) return dialog;
    dialog = document.createElement('dialog');
    dialog.id = 'goldy-global-settings';
    dialog.className = 'gws-dialog';
    dialog.setAttribute('aria-labelledby', 'gws-title');
    const hasHomeSettings = Boolean(document.querySelector('.top-bar,[data-goldy-english-me] #app .me-overview'));
    const hasGameSettings = Boolean(document.getElementById('settings')) && !hasHomeSettings;
    const advanced = hasHomeSettings
      ? '<button class="gws-more" type="button" data-goldy-more-settings>更多声音设置 · More sound settings</button>'
      : hasGameSettings ? '<button class="gws-more" type="button" data-goldy-game-settings>更多游戏设置 · Game settings</button>' : '';
    dialog.innerHTML = `<header class="gws-head"><h2 id="gws-title">⚙ Settings · 设置</h2><button class="gws-close" type="button" aria-label="关闭设置">×</button></header><hr><section class="gws-speed training-content-settings"><strong>学习内容 · Learning Content</strong><div class="training-content-options"><label><input type="checkbox" data-tr-content="word">听单词</label><label><input type="checkbox" data-tr-content="phrase">听词组</label><label><input type="checkbox" data-tr-content="sentence">听短句</label></div></section><section class="gws-speed training-play-settings"><strong>播放与循环 · Playback</strong><div><label>重复次数<select data-tr-setting="repeat">${Array.from({length:10},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+' 次</option>').join('')}</select></label><label>循环模式<select data-tr-setting="loop"><option value="book">全部循环</option><option value="single">单条循环</option><option value="off">播完停止</option></select></label><label>拼写朗读<select data-tr-setting="spell"><option value="off">不读拼写</option><option value="on">读拼写</option></select></label><label>定时关闭<select data-tr-setting="sleep"><option value="0">关闭</option>${[1,2,3,4,5,6,7,8,9,10,15,20,25,30,45,60,90,120].map(n=>'<option value="'+n+'">'+n+' min</option>').join('')}</select></label></div></section>${speedControlMarkup()}${advanced}`;
    document.body.append(dialog);
    window.GoldyEnglishTheme?.mountPicker?.(dialog);
    dialog.querySelector('.gws-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    dialog.querySelector('[data-goldy-more-settings]')?.addEventListener('click', () => {
      dialog.close();
      window.WordMatchHome?.navigate?.('settings');
    });
    dialog.querySelector('[data-goldy-game-settings]')?.addEventListener('click', () => {
      dialog.close();
      window.__goldyAllowNativeSettingsClick = true;
      document.getElementById('settings')?.click();
      window.__goldyAllowNativeSettingsClick = false;
    });
    return dialog;
  }
  function open() {
    if(!pageReady())return;
    const dialog = ensureDialog();
    const p=readTraining();
    dialog.querySelectorAll('[data-tr-content]').forEach(b=>b.checked=p.content.includes(b.dataset.trContent));
    dialog.querySelectorAll('[data-tr-setting]').forEach(b=>b.value=String(p[b.dataset.trSetting]));
    speed=readSpeed();
    window.GoldyEnglishTheme?.mountPicker?.(dialog);
    updateControls();
    window.dispatchEvent(new Event('goldy:settings-open'));
    if (!dialog.open) dialog.showModal();
  }
  function openAccount() {
    if (location.pathname.split('/').pop() === 'legacy-home.html' && window.WordMatchHome?.navigate) {
      window.WordMatchHome.navigate('login');
      window.scrollTo({top:0,behavior:'instant'});
      return;
    }
    const destination = new URL('legacy-home.html', location.href);
    destination.searchParams.set('account', '1');
    destination.searchParams.set('return', location.pathname + location.search + location.hash);
    location.assign(destination.href);
  }
  function addAccountEntry() {
    if (document.getElementById('goldy-global-account-trigger')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'goldy-global-account-trigger';
    button.className = 'gws-trigger gws-account-trigger' + (accountOnly ? ' gws-account-only' : '');
    button.setAttribute('aria-label', 'Account 登录账号');
    button.title = 'Account · 登录账号';
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3-6 8-6s8 2 8 6"/></svg>';
    button.addEventListener('click', openAccount);
    document.body.append(button);
  }
  function addEntry() {
    addAccountEntry();
    if (accountOnly) return;
    if (document.getElementById('goldy-global-settings-trigger')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'goldy-global-settings-trigger';
    button.className = 'gws-trigger';
    button.setAttribute('aria-label', 'Settings 设置');
    button.title = 'Settings · 设置';
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 3h4l.6 2.5 2 .9 2.3-1.2 2 3.5-1.8 1.7v2.3l1.8 1.7-2 3.5-2.3-1.2-2 .9L14 21h-4l-.6-2.5-2-.9-2.3 1.2-2-3.5 1.8-1.7v-2.3L3.1 8.7l2-3.5 2.3 1.2 2-.9Z"/><circle cx="12" cy="12" r="3"/></svg>';
    button.addEventListener('click', open);
    document.body.append(button);
  }

  if (accountOnly) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addAccountEntry, { once: true });
    else addAccountEntry();
    return;
  }

  document.addEventListener('change',event=>{const target=event.target;if(!target.matches('[data-goldy-multi-voice],[data-goldy-pair-lang]'))return;const voice=window.WMMicrosoftVoice,root=target.closest('[data-goldy-voice-config]');if(voice?.voiceApp?.()!=='english'||!root)return;previewPlayer?.destroy();previewPlayer=null;let saved=false;if(target.matches('[data-goldy-multi-voice]')){if(target.selectedIndex>=0)saved=voice.setVoiceSelection(target.value)}else{const pair=voice.voicePair();if(pair)saved=voice.setVoicePair({...pair,[target.dataset.goldyPairLang]:target.value})}if(saved)root.dataset.showSingle='';else root.querySelector('[data-goldy-voice-status]').textContent='未保存，请重试 · Not saved';updateControls();});
  document.addEventListener('input', event => {
    if (event.target.matches('[data-goldy-speed]')) setSpeed(event.target.value);
  });
  document.addEventListener('click', event => {
    if(event.target.closest('[data-goldy-voice-mode]')){voiceAction(event);return}
    if (event.target.closest('[data-goldy-speed-reset]')) setSpeed(DEFAULT_SPEED);
    const voicePreview=event.target.closest('[data-goldy-voice-preview]');if(voicePreview){void previewSelectedVoice(voicePreview);return;}
    const legacySettings = event.target.closest('[data-route="settings"]');
    if (legacySettings) { event.preventDefault(); event.stopImmediatePropagation(); open(); return; }
    if (event.target.closest('#settings') && !window.__goldyAllowNativeSettingsClick) {
      event.preventDefault(); event.stopImmediatePropagation(); open();
    }
  }, true);
  window.addEventListener('storage', event => {
    if (['goldy.audio.multilingual.voice.v1:english','goldy.audio.voice-pair.v1:english'].includes(event.key)){updateControls();return;}
    if (event.key !== STORAGE_KEY) return;
    speed = readSpeed();
    updateControls();
    window.dispatchEvent(new CustomEvent('goldy:reading-speedchange', { detail: { speed } }));
  });
  document.addEventListener('change',e=>{
    const b=e.target;if(!b.matches?.('[data-tr-content],[data-tr-setting]'))return;
    const dialog=b.closest('#goldy-global-settings');if(!dialog)return;
    let patch;
    if(b.matches('[data-tr-content]'))patch={content:[...dialog.querySelectorAll('[data-tr-content]:checked')].map(x=>x.dataset.trContent)};
    else {const k=b.dataset.trSetting;patch={[k]:['repeat','sleep'].includes(k)?Number(b.value):b.value};}
    updateTraining(patch);
  });
  for(const e of ['goldy-learning-identity-ready','goldy-learning-sync-status','goldy:account-state'])window.addEventListener(e,()=>{if(!pageReady())document.getElementById('goldy-global-settings')?.close();else{speed=readSpeed();updateControls()}});
  window.addEventListener('goldy:voice-selectionchange',()=>{document.querySelectorAll('[data-goldy-voice-config]').forEach(root=>{root.dataset.showSingle=''});updateControls()});
  window.WMGlobalSettings = {
    getReadingSpeed: () => speed,
    setReadingSpeed: setSpeed,
    speedControlMarkup,
    open
  };

  if(!capabilitiesOnly){if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addEntry, { once: true });else addEntry();}
})();
