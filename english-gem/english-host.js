(()=>{'use strict';
// English owns the session, conversations and drafts. No Memory data/keys, business stores, copied Firebase credentials or simulated cloud actions.
const ROUTES={gem:'english-gem.html',match:'word-match.html',class:'sentence-game.html',home:'index.html?view=me'};
const shell=document.querySelector('.gem-shell'),dialog=document.getElementById('english-gem-settings'),body=document.getElementById('eg-settings-body');if(!shell||!dialog||!window.GoldyGem)return;
const KEY='goldy.english.interface-language',GUESTKEY='goldy.english.gem.guest.v1';
let session=null,version=0,mode='autonomous',busy=false,settingDestroy=null,settingsKind='overview',acquire=null;
function read(key,store=localStorage){try{return store.getItem(key)}catch{return null}}
function write(key,value,store=localStorage){try{store.setItem(key,value);return true}catch{return false}}
const uid=()=>window.GoldyAccount?.state?.()?.uid||null;
const user=()=>window.GoldyAccount?.state?.()||null;
const ready=()=>window.GoldyAccount?.diagnostics?.().ready===true;
let guest=read(GUESTKEY,sessionStorage);if(!guest){guest='guest:'+(crypto.randomUUID?.()||Date.now()+'-'+Math.random());write(GUESTKEY,guest,sessionStorage)}
const language=()=>document.documentElement.lang.startsWith('en')?'en':'zh';
const t=(z,e)=>language()==='en'?e:z;
const node=(tag,cls,text)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(text!=null)a.textContent=text;return a};
const btn=(label,fn,cls)=>{const a=node('button',cls,label);a.type='button';a.addEventListener('click',fn);return a};
function guard(ctx){if(!ctx||session!==ctx||ctx.cancel.signal.aborted||!ready()||uid()!==ctx.account)throw Error('English account changed')}
function valid(frame){return frame===window&&!!session&&ready()&&uid()===session.account&&!session.cancel.signal.aborted}
function modelNotice(){window.GoldyGem.notify(t('Gemini 尚未绑定或暂不可用，请先验证原 Goldy Account。','Gemini is not connected or currently unavailable. Verify your Goldy Account first.'))}
function localReply(text){
 const z=/[\u3400-\u9fff]/.test(text)||language()==='zh';
 if(/^(hi|hello|hey|你好|嗨)[！!。,. ]*$/i.test(text))return z?'你好！我是 Gem，英语本地练习助手。我们可以练词汇、现在时和日常口语。':'Hello! I’m Gem, your local English practice assistant. We can practise vocabulary, present tense and daily conversation.';
 if(/^(?:(?:你是谁|你叫什么|who are you|what is your name|what's your name)[?？!]*)$/i.test(text))return z?'我是 Gem，本机规则练习助手。Gemini 是你明确选择并授权后使用的云端语言模型。':'I’m Gem, a local rule-based practice assistant. Gemini is a cloud language model used only when you explicitly select and authorize it.';
 if(/保存|删除|修改|读我的|记录|提醒|同步|云盘|save|delete|remind|sync|my data|my notes/i.test(text))return z?'这里是英语对话，我不会读取或修改学习记录、AI记忆或云盘。你的训练记录仍由原英语功能管理。':'This is English chat. I cannot read or modify learning records, AI Memory or cloud-drive data. The original English learning features still manage your records.';
 if(/词汇|单词|vocabulary|word|quiz/i.test(text))return z?'词汇练习：She is very ___ (kind / cold) to her neighbours. 哪个词更适合表示“友善”？答案：kind（友善的）；cold 表示寒冷或冷淡。试着用 kind 再造一句。':'Vocabulary practice: She is very ___ (kind / cold) to her neighbours. Answer: kind, meaning friendly and helpful. Try writing another sentence using kind.';
 if(/语法|时态|现在时|grammar|tense/i.test(text))return z?'现在时练习：I play football every Sunday. 把 I 改为 she，答案是 She plays football every Sunday. 一般现在时第三人称单数通常加 -s。':'Present simple: I play football every Sunday. Change I to she: She plays football every Sunday. For most verbs, add -s in the third-person singular.';
 if(/口语|日常|对话|speaking|conversation|dialogue/i.test(text))return z?'口语练习：A: Could I have a coffee, please? B: Certainly. Would you like milk? 请你扮演 A，用英语回答。':'Conversation practice: A: Could I have a coffee, please? B: Certainly. Would you like milk? Reply as A in English.';
 return z?'我目前是本机规则练习助手，不是通用语言模型。你可以说“词汇练习”“一般现在时”或“日常口语”，或者明确切换到已绑定的 Gemini 继续自由问答。':'I’m currently a local rule-based practice assistant, not a general language model. Try “vocabulary quiz,” “present tense,” or “daily conversation,” or explicitly switch to your connected Gemini for open-ended questions.';
}
async function send(req){
 const ctx=session;guard(ctx);
 if(req.uid!==ctx.owner||req.sessionVersion!==ctx.version||req.signal?.aborted||busy)throw Error('Invalid English session');
 const selected=mode;busy=true;
 try{
  if(selected==='autonomous')return {ok:true,text:localReply(String(req.text||''))};
  if(!ctx.account||!user()?.emailVerified||!window.GoldyGeminiAuth?.getAdapter)return {ok:false,text:t('Gemini 授权暂不可用，未发送。','Gemini authorization unavailable; nothing was sent.')};
  req.onStatus?.(t('正在核对 Gemini 授权…','Checking Gemini authorization…'));
  const adapter=await window.GoldyGeminiAuth.getAdapter(ctx.account);guard(ctx);if(!adapter||req.signal?.aborted)return {ok:false,text:t('Gemini 授权暂不可用，未发送。','Gemini authorization unavailable; nothing was sent.')};
  // Only the message just submitted in explicitly selected Gemini mode is sent. No transcript history or learning/private-app data.
  const text='You are Gemini, an English-learning conversational partner. Reply naturally to the user in their language. Do not claim access to private files, learning records, memory, or actions in other applications. Text replies only.\n\nUser: '+String(req.text||'');
  req.onStatus?.(t('等待 Gemini 回复…','Waiting for Gemini…'));
  const out=await adapter.send({text,uid:ctx.account,signal:req.signal});guard(ctx);
  if(req.signal?.aborted)throw Error('Cancelled');
  const reply=typeof out?.text==='string'?out.text.trim():'';
  return reply?{ok:true,text:reply}:{ok:false,text:t('Gemini 未返回有效回复，请重试。','Gemini returned no confirmed reply; please try again.')};
 }catch(e){guard(ctx);if(req.signal?.aborted)throw e;return {ok:false,text:t('Gemini 请求未得到确认；没有切换到 Gem 或调用其他模型。','Gemini request was not confirmed; no automatic switch to Gem or another model.')}}
 finally{busy=false}
}
function sync(){
 if(!ready()){shell.dataset.englishAccount='restoring';return}
 const account=uid(),owner=account?'uid:'+account:guest;
 if(session?.owner===owner)return;
 if(session){session.cancel.abort();window.GoldyGem.unbindProvider()}
 mode='autonomous';session={account,owner,version:++version,cancel:new AbortController()};
 shell.dataset.englishAccount=account?'signed-in':'guest';
 window.GoldyGem.bindProvider({send},{uid:owner,version},['text']);
}
function clearSettings(){settingDestroy?.();settingDestroy=null;window.GoldyAccount?.clear?.();body.replaceChildren()}
function openDialog(kind='overview'){settingsKind=kind;renderSettings(kind);if(!dialog.open)dialog.showModal()}
function renderSettings(kind='overview'){
 clearSettings();settingsKind=kind;
 dialog.querySelector('[data-eg-title]').textContent=t('Gem 设置','Gem settings');dialog.querySelector('[data-eg-close]').textContent=t('关闭','Close');
 if(kind==='gemini'){
  body.append(node('p','',t('仅主动选择 Gemini 并发送的文字会交给 Google；英语学习记录和其他应用数据不会发送。','Only text explicitly submitted to Gemini goes to Google; learning records and other apps’ data are not sent.')));
  if(typeof window.GoldyGeminiAuth?.mount==='function'){const host=node('section');body.append(host);settingDestroy=window.GoldyGeminiAuth.mount(host,{language,onLogin:()=>renderSettings('account')})}
  else body.append(node('p','',t('统一授权接口暂不可用。','Shared authorization unavailable.')));
  body.append(btn(t('返回设置','Back to settings'),()=>renderSettings()));return;
 }
 if(kind==='voice'){
 body.append(node('p','',t('点击话筒立即开始；再次点击停止并在本机转写。首次模型下载约41MB，录音不上传。系统权限由设备控制。朗读使用已有统一私密语音授权。','Tap the microphone to start, tap again to stop and transcribe locally. First model download is about 41 MB; recordings are not uploaded. Device permissions are system-controlled. Read-aloud uses existing unified private-voice authorization.')),btn(t('返回设置','Back to settings'),()=>renderSettings()));return;
 }
 if(['account','register','reset','verify'].includes(kind)){
  if(typeof window.GoldyAccount?.mount!=='function'){body.append(node('p','',t('账号暂不可用，请返回“我的”登录。','Account unavailable. Sign in from Me.')));return}
  const field=(label,password)=>{const v=node('label','',label),i=node('input');i.type=password?'password':'text';v.append(i);return v};
  const rendered=window.GoldyAccount.mount({mode:kind,lang:language(),tr:t,node,link:btn,field,go:next=>renderSettings(next==='back'?'account':next),finish:()=>{sync();renderSettings('overview')},localNoticeZh:'使用原有统一 Goldy Account；英语对话及草稿按账号仅保存在本机。',localNoticeEn:'Use your existing Goldy Account. English chat and drafts stay on this device, account-scoped.'});
  body.append(rendered,btn(t('返回设置','Back to settings'),()=>renderSettings()));return
 }
 body.append(node('p','',ready()?(uid()?t('已登录原 Goldy Account。','Signed in to Goldy Account.'):t('访客：本次浏览器会话内的对话，仅本机。','Guest: chats stay in this browser session.')):t('账号恢复尚未完成，请联网后重试。','Account restoration pending. Reconnect and retry.')));
 body.append(node('p','',t('Gem 是本地英语规则练习助手；Gemini 需明确选择并绑定。','Gem is a local English rule-based practice assistant; Gemini requires explicit selection and binding.')));
 body.append(btn(t('Goldy Account','Goldy Account'),()=>renderSettings('account')),btn(t('Gemini 授权','Gemini authorization'),()=>renderSettings('gemini')),btn(t('语音设置','Voice settings'),()=>renderSettings('voice')));
 body.append(btn(t('中文 / English','English / 中文'),()=>{const value=language()==='zh'?'en':'zh';setLanguage(value);renderSettings()}));
 body.append(btn(t('我的','Me'),()=>navigate('home')));
}
function setLanguage(value){if(!['zh','en'].includes(value)||!write(KEY,value))return false;write(KEY+'.explicit-choice','1');window.GoldyGem.setLanguage(value);document.documentElement.lang=value==='en'?'en':'zh-CN';return true}
function navigate(route){if(!ROUTES[route]||route==='gem'||window.GoldyGemInput?.canLeave?.()===false)return;location.href=ROUTES[route]}
window.GoldyEnglishGemHost=Object.freeze({
 getMode:()=>mode,
 async selectMode(frame,selected){
  if(!valid(frame)||busy)return 'unavailable';
  if(selected==='autonomous'){mode=selected;return 'selected'}
  if(selected!=='gemini-collab')return 'unavailable';const ctx=session;
  if(!ctx.account||!user()?.emailVerified){openDialog('gemini');return 'binding'}
  try{const adapter=await window.GoldyGeminiAuth?.getAdapter?.(ctx.account);guard(ctx);if(!adapter){openDialog('gemini');return 'binding'}mode=selected;return 'selected'}catch{if(session===ctx){modelNotice();return 'unavailable-notified'}return 'unavailable'}
 },
 requestMicrophone(frame){if(!valid(frame)||acquire)throw Error('English voice session unavailable');const ctx=session;const request=navigator.mediaDevices.getUserMedia({audio:true});acquire=request;return request.then(stream=>{try{guard(ctx);return stream}catch(e){stream.getTracks().forEach(t=>t.stop());throw e}}).finally(()=>{if(acquire===request)acquire=null})},
 voiceAccount(frame){const ctx=session,u=user();if(!valid(frame)||!ctx?.account||!u?.emailVerified)return null;return {uid:u.uid,emailVerified:true,getIdToken:async()=>{guard(ctx);const token=await u.getIdToken();guard(ctx);return token}}},
 composerFocus(){syncViewport()},
 setLanguage(frame,value){return frame===window&&setLanguage(value)},
 openSettings(frame){if(frame!==window||window.GoldyGemInput?.canLeave?.()===false)return false;openDialog();return true},
 navigate(frame,route){if(frame===window)navigate(route)}
});
dialog.querySelector('[data-eg-close]').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',clearSettings);
document.addEventListener('click',e=>{const b=e.target.closest('[data-english-nav]');if(b){e.preventDefault();navigate(b.dataset.englishNav)}});
window.addEventListener('goldy:account-state',sync);window.addEventListener('goldy:account-settled',sync);window.GoldyAccount?.whenReady?.().then(sync).catch(()=>{});sync();
if(read(KEY)==='en')window.GoldyGem.setLanguage('en');else window.GoldyGem.setLanguage('zh');
function syncViewport(){const h=window.visualViewport?.height||innerHeight;const root=document.documentElement;root.style.setProperty('--eg-vh',Math.round(h)+'px');const keyboard=!!window.visualViewport&&innerHeight-h>120&&document.activeElement?.tagName==='TEXTAREA';root.toggleAttribute('data-eg-keyboard',keyboard);document.querySelector('.english-main-nav').hidden=keyboard}
function syncPalette(){let scene='forest-stairs';try{scene=JSON.parse(localStorage.getItem('wm-companions-v39')||'{}').scene||scene}catch{}const colors=scene.startsWith('coast')?['#33568D','#B0C8E3','#F2F7FF','#C6DDF5']:scene==='forest'?['#286745','#9CC8A5','#F3FFF2','#C5E5C5']:['#934C6C','#E6B8CD','#FFF4F6','#F3CBDC'];const root=document.documentElement;for(const [name,v] of [['--ga-ink',colors[0]],['--ga-edge',colors[1]],['--goldy-shell-theme-light',colors[2]],['--jm-theme',colors[0]],['--jm-edge',colors[1]],['--jm-soft',colors[2]],['--jm-mid',colors[3]]])root.style.setProperty(name,v)}
syncPalette();window.addEventListener('storage',syncPalette);window.addEventListener('pageshow',syncPalette);
const deep=new URL(location.href).searchParams.get('settings');if(['1','gemini','voice','account'].includes(deep))openDialog(deep==='1'?'overview':deep);
window.visualViewport?.addEventListener('resize',syncViewport);window.addEventListener('resize',syncViewport);syncViewport();
window.addEventListener('pagehide',()=>{session?.cancel.abort();settingDestroy?.()});
})();
