/* Shared playback settings for learning pages. Keeps speech synthesis and recorded input separate. */
(() => {
  'use strict';
  const displaySource = document.currentScript?.src;
  if (location.pathname.startsWith('/english/') && displaySource) {
    const root = new URL('shared/profile/current/', displaySource);
    const css = document.createElement('link'); css.rel='stylesheet'; css.href=new URL('goldy-display-settings.css?v=20261217-0642',root).href;document.head.append(css);
    const script=document.createElement('script');script.src=new URL('goldy-display-settings.js?v=20261217-0642',root).href;
    script.onload=()=>{const adapter=document.createElement('script');adapter.src=new URL('goldy-english-display-adapter.js?v=20261217-0642',displaySource).href;document.head.append(adapter)};
    document.head.append(script);
  }
  const accountOnly = document.currentScript?.hasAttribute('data-goldy-account-only') || false;
  const STORAGE_KEY = 'goldy-global-learning-settings-v1';
  const DEFAULT_SPEED = 1;
  const clampSpeed = value => Math.min(1.5, Math.max(0.5, Math.round(Number(value) * 10) / 10));

  function readSpeed() {
    try {
      const current = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}').readingSpeed;
      const legacy = JSON.parse(localStorage.getItem('word-match-home-preview-v1') || '{}').voiceSpeed;
      const saved = current ?? legacy;
      return Number.isFinite(Number(saved)) && Number(saved) >= 0.5 && Number(saved) <= 1.5
        ? clampSpeed(saved) : DEFAULT_SPEED;
    } catch { return DEFAULT_SPEED; }
  }

  let speed = readSpeed();
  function updateControls() {
    document.querySelectorAll('[data-goldy-speed]').forEach(input => { input.value = speed.toFixed(1); });
    document.querySelectorAll('[data-goldy-speed-value]').forEach(output => { output.textContent = speed.toFixed(1) + '×'; });
    document.querySelectorAll('[data-goldy-multi-voice]').forEach(input=>{input.value=window.WMMicrosoftVoice?.voiceSelection?.()||''});
  }
  function setSpeed(value) {
    speed = clampSpeed(value);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ readingSpeed: speed })); } catch {}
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
  function voiceControlsMarkup(){
    if(window.WMMicrosoftVoice?.voiceApp?.()!=='english')return '';
    const selected=window.WMMicrosoftVoice.voiceSelection();
    return `<section class="gws-speed" aria-label="朗读音色 · Reading voice"><strong>朗读音色 · Reading voice</strong><p class="gws-note">双语音色用同一声音；原单语音色仅在对应语言使用，另一语言沿用原自动配音。 · Bilingual voices use one voice; original single-language voices use the original automatic voice for the other language.</p><select data-goldy-multi-voice aria-label="朗读音色 · Reading voice" style="width:100%;min-height:40px;margin:6px 0;font:inherit;border-radius:8px;padding:6px">${MULTILINGUAL_CHOICES.map(([v,label])=>`<option value="${v}" ${selected===v?'selected':''}>${label}</option>`).join('')}</select><div style="display:flex;gap:6px"><button class="gws-reset" style="flex:1;margin:0" type="button" data-goldy-voice-preview="zh-CN">试听中文</button><button class="gws-reset" style="flex:1;margin:0" type="button" data-goldy-voice-preview="en-US">Preview English</button></div><p class="gws-note" data-goldy-voice-status role="status" aria-live="polite"></p></section>`;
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
    return `<section class="gws-speed" aria-label="Reading Speed 朗读语速">
      <strong>Reading Speed</strong><p class="gws-zh">朗读语速</p>
      <output class="gws-value" data-goldy-speed-value>${speed.toFixed(1)}×</output>
      <input class="gws-range" data-goldy-speed type="range" min="0.5" max="1.5" step="0.1" value="${speed.toFixed(1)}" aria-label="朗读语速">
      <div class="gws-marks"><span>慢速</span><span>正常</span><span>快速</span></div>
      <button class="gws-reset" type="button" data-goldy-speed-reset>恢复默认语速</button>
      <p class="gws-note">调整后全局生效，自动保存</p>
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
    dialog.innerHTML = `<header class="gws-head"><h2 id="gws-title">⚙ Settings · 设置</h2><button class="gws-close" type="button" aria-label="关闭设置">×</button></header><hr>${speedControlMarkup()}${advanced}`;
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
    const dialog = ensureDialog();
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

  document.addEventListener('change',event=>{if(!event.target.matches('[data-goldy-multi-voice]'))return;const voice=window.WMMicrosoftVoice;if(voice?.voiceApp?.()!=='english')return;previewPlayer?.destroy();previewPlayer=null;if(!voice.setVoiceSelection(event.target.value)){const status=event.target.closest('section')?.querySelector('[data-goldy-voice-status]');if(status)status.textContent='未保存，请重试 · Not saved';}updateControls();});
  document.addEventListener('input', event => {
    if (event.target.matches('[data-goldy-speed]')) setSpeed(event.target.value);
  });
  document.addEventListener('click', event => {
    if (event.target.closest('[data-goldy-speed-reset]')) setSpeed(DEFAULT_SPEED);
    const voicePreview=event.target.closest('[data-goldy-voice-preview]');if(voicePreview){void previewSelectedVoice(voicePreview);return;}
    const legacySettings = event.target.closest('[data-route="settings"]');
    if (legacySettings) { event.preventDefault(); event.stopImmediatePropagation(); open(); return; }
    if (event.target.closest('#settings') && !window.__goldyAllowNativeSettingsClick) {
      event.preventDefault(); event.stopImmediatePropagation(); open();
    }
  }, true);
  window.addEventListener('storage', event => {
    if (event.key==='goldy.audio.multilingual.voice.v1:english'){updateControls();return;}
    if (event.key !== STORAGE_KEY) return;
    speed = readSpeed();
    updateControls();
    window.dispatchEvent(new CustomEvent('goldy:reading-speedchange', { detail: { speed } }));
  });
  window.WMGlobalSettings = {
    getReadingSpeed: () => speed,
    setReadingSpeed: setSpeed,
    speedControlMarkup,
    open
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addEntry, { once: true });
  else addEntry();
})();
