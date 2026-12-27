(()=>{'use strict';
// English owns the session, conversations and drafts. No Memory data/keys, business stores, copied Firebase credentials or simulated cloud actions.
const ROUTES={gem:'english-gem.html',match:'word-match.html',class:'sentence-game.html',home:'index.html?view=me'};
const shell=document.querySelector('.gem-shell'),dialog=document.getElementById('english-gem-settings'),body=document.getElementById('eg-settings-body');if(!shell||!dialog||!window.GoldyGem)return;
const KEY='goldy.english.interface-language',GUESTKEY='goldy.english.gem.guest.v1';
let session=null,version=0,mode='autonomous',busy=false,settingDestroy=null,settingsKind='overview',acquire=null;
let bfcacheRestore=false,bfcacheGeneration=0,historyReturn=false,parentDelegate=null;
const RETURN_KEY='goldy.english.gem.return.v1';let selectedBindingRevision=null;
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
// One English line followed by its equivalent Chinese line. UI language
// controls only interface labels, never the learning reply language.
function bilingual(en,zh){return en+'\n'+zh}
function localReply(text){
 const q=text.trim();
 if(/^(?:早上好|早安|good morning)[！!。,. ]*$/i.test(q))return bilingual('Good morning! How’s your day going so far?','早上好！今天过得怎么样？');
 if(/^(?:下午好|good afternoon)[！!。,. ]*$/i.test(q))return bilingual('Good afternoon! What have you been up to today?','下午好！你今天都做了些什么？');
 if(/^(?:晚上好|good evening)[！!。,. ]*$/i.test(q))return bilingual('Good evening! How was your day?','晚上好！今天过得怎么样？');
 if(/^(?:hi|hello|hey|你好|嗨)[！!。,. ]*$/i.test(q))return bilingual('Hi! How’s everything going?','你好呀！最近怎么样？');
 if(/^(?:你好吗|你怎么样|how are you|how are you doing|how's it going)[?？!。 ]*$/i.test(q))return bilingual('I’m doing well, thanks! How about you? You can say, “I’m great, thank you.”','我很好，谢谢！你呢？你可以用英语说：“我很好，谢谢你。”');
 if(/^(?:谢谢|谢谢你|thanks|thank you|thank you very much)[！!。,. ]*$/i.test(q))return bilingual('You’re welcome! Keep practising a little every day.','不客气！每天坚持练习一点点。');
 if(/^(?:(?:你是谁|你叫什么|who are you|what is your name|what's your name)[?？!]*)$/i.test(q))return bilingual('I’m Gem, your local English practice partner. For open-ended conversation, you can explicitly choose your connected Gemini.','我是 Gem，你的本地英语练习伙伴。如果想自由深入地聊天，可以主动切换到已绑定的 Gemini。');
 if(/保存|删除|修改|读我的|记录|提醒|同步|云盘|save|delete|remind|sync|my data|my notes/i.test(q))return bilingual('This is English chat. I cannot read or modify your learning records, AI Memory or cloud-drive data. Your learning records remain managed by the existing English features.','这里是英语对话，我不会读取或修改学习记录、AI记忆或云盘。你的训练记录仍由原英语功能管理。');
 if(/词汇|单词|vocabulary|word|quiz/i.test(q))return bilingual('Vocabulary practice: She is very ___ (kind / cold) to her neighbours.','词汇练习：她对邻居非常___（友善／冷淡）。')+'\n\n'+bilingual('Answer: kind, meaning friendly and helpful. Try writing another sentence using kind.','答案：kind，意思是友善、乐于助人。试着用这个词再造一句。');
 if(/语法|时态|现在时|grammar|tense/i.test(q))return bilingual('Present simple: I play football every Sunday.','一般现在时：我每个星期日都踢足球。')+'\n\n'+bilingual('Change I to she: She plays football every Sunday. For most verbs, add -s in the third-person singular.','把 I 换成 she：她每个星期日都踢足球。一般现在时第三人称单数的动词通常加 -s。');
 if(/口语|日常|对话|speaking|conversation|dialogue/i.test(q))return bilingual('A: Could I have a coffee, please?','A：请给我一杯咖啡，好吗？')+'\n\n'+bilingual('B: Certainly. Would you like milk?','B：当然。你需要加牛奶吗？')+'\n\n'+bilingual('Now try replying as A in English.','现在请你扮演 A，用英语回答。');
 return bilingual('Could you tell me a little more? You can also give me a sentence to practise.','能再说具体一点吗？也可以发给我一句英文，或者选点餐、旅行、购物来练习。');
}
async function send(req){
 const ctx=session;guard(ctx);
 if(req.uid!==ctx.owner||req.sessionVersion!==ctx.version||req.signal?.aborted||busy)throw Error('Invalid English session');
 const selected=mode;busy=true;
 try{
  if(selected==='autonomous')return {ok:true,text:window.EnglishTutor.respond(req,localReply)};
  if(!ctx.account||!user()?.emailVerified||!window.GoldyGeminiAuth?.getAdapter)return {ok:false,text:bilingual('Gemini authorization is unavailable. Nothing was sent.','Gemini 授权暂不可用，未发送。')};
  req.onStatus?.(t('正在核对 Gemini 授权…','Checking Gemini authorization…'));
  const adapter=await window.GoldyGeminiAuth.getAdapter(ctx.account);guard(ctx);if(!adapter||req.signal?.aborted)return {ok:false,text:bilingual('Gemini authorization is unavailable. Nothing was sent.','Gemini 授权暂不可用，未发送。')};
  // Only the message just submitted in explicitly selected Gemini mode is sent. No transcript history or learning/private-app data.
  const text='You are Gemini in Goldy AI English, a warm, natural bilingual conversational partner. Answer the actual question first, whether the user speaks Chinese or English. ALWAYS give every short English sentence or paragraph followed immediately on its own new line by its accurate, natural Simplified Chinese equivalent. Separate pairs with a blank line. Do not use language headings or mix the two languages on a single line. Use clear conversational English; adapt to the user’s ability. When useful, gently add one short corrected phrase or alternative in the same bilingual format, without interrupting the conversation or forcing a lesson. Both languages must convey the same meaning. This applies even if the user asks in only one language or changes the interface language. No unrelated lesson or repetitive self-introduction. Do not claim access to private files, learning records, memory, or actions in other applications. Text replies only.\n\nUser: '+String(req.text||'');
  req.onStatus?.(t('等待 Gemini 回复…','Waiting for Gemini…'));
  const out=await adapter.send({text,uid:ctx.account,signal:req.signal});guard(ctx);
  if(req.signal?.aborted)throw Error('Cancelled');
  const reply=typeof out?.text==='string'?out.text.trim():'';
  if(!reply)return {ok:false,text:bilingual('Gemini returned no confirmed reply. Please try again.','Gemini 未返回有效回复，请重试。')};
  const lines=reply.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  const hasEnglish=lines.some(x=>/[A-Za-z]{2,}/.test(x)&&!/[\u3400-\u9fff]/.test(x));
  const hasChinese=lines.some(x=>/[\u3400-\u9fff]/.test(x));
  if(!hasEnglish||!hasChinese)return {ok:true,text:reply+'\n\n'+bilingual('Gemini’s reply was not fully bilingual. You can ask it to answer again in both languages.','Gemini 的回复未包含完整双语。你可以请它再用中英双语回答。')};
  return {ok:true,text:reply};
 }catch(e){guard(ctx);if(req.signal?.aborted)throw e;return {ok:false,text:bilingual('Gemini’s response was not confirmed. No automatic switch to Gem or another model was made.','Gemini 请求未得到确认；没有切换到 Gem 或调用其他模型。')}}
 finally{busy=false}
}
function closeParentDelegate(){
 if(parentDelegate){try{window.parent?.EnglishPreferencesCloseDelegated?.(parentDelegate)}catch{}parentDelegate=null}
}
function preparePreferencesReturn(frame){
 if(!valid(frame)||busy||window.GoldyGemInput?.canLeave?.()===false)return false;
 try{sessionStorage.removeItem(RETURN_KEY);
 if(mode==='gemini-collab'&&session.account&&user()?.emailVerified&&selectedBindingRevision!==null)sessionStorage.setItem(RETURN_KEY,JSON.stringify({uid:session.account,mode,revision:selectedBindingRevision,phase:'out',until:Date.now()+5*60*1000}));
 return true}catch{return false}
}
function bindRestored(ctx){
 const bind=()=>{guard(ctx);window.GoldyGem.bindProvider({send},{uid:ctx.owner,version:ctx.version},['text'])};
 let ticket;try{ticket=JSON.parse(sessionStorage.getItem(RETURN_KEY)||'null');sessionStorage.removeItem(RETURN_KEY)}catch{}
 const returning=historyReturn||performance.getEntriesByType('navigation')[0]?.type==='back_forward';historyReturn=false;
 if(!returning||ticket?.phase!=='return'||ticket.mode!=='gemini-collab'||ticket.uid!==ctx.account||!Number.isSafeInteger(ticket.revision)||!Number.isFinite(ticket.until)||ticket.until<Date.now()||ticket.until>Date.now()+5*60*1000||!user()?.emailVerified){bind();return}
 Promise.resolve(window.GoldyGeminiAuth?.status?.()).then(async status=>{
 guard(ctx);if(!status?.bound||status.revision!==ticket.revision)return null;
 const adapter=await window.GoldyGeminiAuth.getAdapter(ctx.account);guard(ctx);return adapter
 }).then(adapter=>{
 guard(ctx);if(adapter){mode='gemini-collab';selectedBindingRevision=ticket.revision}else{mode='autonomous';selectedBindingRevision=null}bind();if(!adapter)modelNotice()
 }).catch(()=>{if(session===ctx&&!ctx.cancel.signal.aborted){mode='autonomous';selectedBindingRevision=null;try{bind();modelNotice()}catch{}}})
}
function sync(){if(bfcacheRestore)return;if(!ready()){closeParentDelegate();if(session&&!session.cancel.signal.aborted){session.cancel.abort();window.GoldyGem.unbindProvider()}shell.dataset.englishAccount='restoring';return}const account=uid(),owner=account?'uid:'+account:guest,sameOwner=session?.owner===owner;if(sameOwner&&!session.cancel.signal.aborted)return;if(session){session.cancel.abort();window.GoldyGem.unbindProvider()}if(!sameOwner){closeParentDelegate();window.EnglishTutor.reset();mode='autonomous';selectedBindingRevision=null;}session={account,owner,version:++version,cancel:new AbortController()};shell.dataset.englishAccount=account?'signed-in':'guest';bindRestored(session);}
function clearSettings(){settingDestroy?.();settingDestroy=null;window.GoldyAccount?.clear?.();body.replaceChildren()}
function layoutDiagnostic(){
 const d=document.documentElement, v=window.visualViewport, nav=document.querySelector('.english-main-nav');
 const probe=document.createElement('div');
 probe.style.cssText='position:absolute;top:0;left:0;width:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);height:100lvh;box-sizing:border-box;';
 document.body.append(probe);
 const c=getComputedStyle(probe), round=n=>Number.isFinite(n)?Math.round(n):null;
 const lines=[
 'Version: '+shell.dataset.version,
 'Standalone: '+(navigator.standalone===true||matchMedia('(display-mode: standalone)').matches),
 'Screen: '+round(screen.width)+' × '+round(screen.height),
 'Inner: '+round(innerWidth)+' × '+round(innerHeight),
 'Visual: '+round(v?.width)+' × '+round(v?.height)+'; offset '+round(v?.offsetTop),
 'Document: '+round(d.clientHeight)+'; scroll '+round(d.scrollHeight),
 'Large viewport: '+round(probe.getBoundingClientRect().height),
 'Safe top/bottom: '+c.paddingTop+' / '+c.paddingBottom,
 'Shell bottom: '+round(shell.getBoundingClientRect().bottom),
 'Navigation bottom: '+round(nav?.getBoundingClientRect()?.bottom),
 'Keyboard: '+d.hasAttribute('data-eg-keyboard')
 ];
 probe.remove();return lines.join('\n');
}
function openDialog(kind='overview'){settingsKind=kind;renderSettings(kind);if(!dialog.open){if(document.documentElement.dataset.egInlineSettings==='1')dialog.show();else dialog.showModal()}}
function renderSettings(kind='overview'){
 clearSettings();settingsKind=kind;
 dialog.querySelector('[data-eg-title]').textContent=t('Gem 设置','Gem settings');dialog.querySelector('[data-eg-close]').textContent=t('关闭','Close');
 if(kind==='language'){body.append(btn(t('中文 / English','English / 中文'),()=>{setLanguage(language()==='zh'?'en':'zh');dialog.close();openUnified('settings')}),btn(t('返回设置','Back to settings'),()=>{dialog.close();openUnified('settings')}));return}
 if(kind==='diagnostic'){const pre=node('pre','',layoutDiagnostic());pre.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px;line-height:1.45;';body.append(pre,btn(t('返回设置','Back to settings'),()=>{dialog.close();openUnified('settings')}));return}
 if(kind==='gemini'){
  body.append(node('p','',t('仅主动选择 Gemini 并发送的文字会交给 Google；英语学习记录和其他应用数据不会发送。','Only text explicitly submitted to Gemini goes to Google; learning records and other apps’ data are not sent.')));
  if(typeof window.GoldyGeminiAuth?.mount==='function'){const host=node('section');body.append(host);settingDestroy=window.GoldyGeminiAuth.mount(host,{language,onLogin:()=>renderSettings('account')})}
  else body.append(node('p','',t('统一授权接口暂不可用。','Shared authorization unavailable.')));
  body.append(btn(t('返回设置','Back to settings'),()=>renderSettings()));return;
 }
 if(kind==='voice'){
 const info=node('p','',t('点话筒录音，点输入框右侧箭头转写并发送文字，点 × 取消。语音经现有 Microsoft Azure 即时转写，不下载41MB模型、不保存音频附件。沿用已选识别语言，未设置时跟随界面语言。每次最长45秒，试点个人每天10分钟、总计每月4小时，现有免费额度不足时暂停，不自动升级收费。系统麦克风权限由设备控制。取消、静默、失败、超时不会发送。','Tap to record, tap Send to transcribe and send text, or × to cancel. Existing Microsoft Azure transcribes without a 41 MB model download or audio attachment. Uses your saved language or the interface language. 45 seconds per clip; pilot allowance 10 minutes per person daily and 4 total hours monthly. Existing free quota may run out sooner; no automatic paid upgrade. System permissions remain device-controlled. Cancel, silence, error or timeout sends nothing.'));const state=node('p','',t('正在核对语音授权…','Checking voice authorization…'));const revoke=btn(t('撤销云语音授权','Revoke cloud voice consent'),async()=>{revoke.disabled=true;const ok=await window.GoldyGemInput?.revokeCloud?.();if(ok)state.textContent=t('已撤销。下次录音结束发送时可重新授权。','Revoked. Consent again when finishing the next recording.');else state.textContent=t('未确认撤销，请重试。','Revocation unconfirmed; retry.');revoke.disabled=!!ok});revoke.hidden=true;body.append(info,state,revoke,btn(t('返回设置','Back to settings'),()=>{dialog.close();openUnified('settings')}));const display=()=>{if(!state.isConnected)return;const v=window.GoldyGemInput?.getVoiceStatus?.();state.textContent=v?.consent?t('云语音已授权。','Cloud voice authorized.'):v?.serverConsent?t('本机已停止，服务器撤销待确认。','Stopped on this device; server revocation unconfirmed.'):t('未确认云语音授权；首次点发送时可授权。','Cloud voice consent unconfirmed; consent when finishing the first recording.');revoke.hidden=!(v?.consent||v?.serverConsent)};void window.GoldyGemInput?.refreshVoice?.().then(display,display);display();return;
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
 const details=node('details','eg-layout-diagnostic'),summary=node('summary','',t('全屏诊断','Fullscreen diagnostic')),pre=node('pre');
 pre.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px;line-height:1.45;';
 details.append(summary,pre);details.addEventListener('toggle',()=>{if(details.open)pre.textContent=layoutDiagnostic()});body.append(details);

}
function setLanguage(value){if(!['zh','en'].includes(value)||!write(KEY,value))return false;write(KEY+'.explicit-choice','1');window.GoldyGem.setLanguage(value);document.documentElement.lang=value==='en'?'en':'zh-CN';return true}
function openUnified(which='settings'){
 if(window.GoldyGemInput?.canLeave?.()===false)return false;
 if(!valid(window)){window.GoldyGem.notify(t('正在恢复账户，请稍后再打开设置。','Restoring account; please reopen settings shortly.'));return false}
 try{const p=window.parent;if(p!==window&&p.location.origin===location.origin&&p.location.pathname.startsWith('/english/')&&typeof p.EnglishPreferences==='function'){
 const ctx=session;const isCurrent=()=>valid(window)&&session===ctx&&p.GoldyAccount?.diagnostics?.().ready===true&&(p.GoldyAccount.state()?.uid||null)===ctx.account&&(!ctx.account||p.GoldyAccount.state()?.emailVerified===true&&user()?.emailVerified===true);
 if(!isCurrent()){window.GoldyGem.notify(t('请核对同一已验证账号。','Verify the same account first.'));return false}
 closeParentDelegate();const token={};parentDelegate=token;
 p.EnglishPreferences(which,'account',{token,isCurrent,detail:kind=>{if(isCurrent()&&['voice','language','diagnostic'].includes(kind))openDialog(kind)}});return true
 }}catch{}
 if(typeof window.EnglishPreferences!=='function'){window.GoldyGem.notify(t('共同设置尚未加载，请重试。','Shared settings not ready. Please retry.'));return false}
 window.EnglishPreferences(which);return true
}
function navigate(route){if(!ROUTES[route]||route==='gem'||window.GoldyGemInput?.canLeave?.()===false)return;location.href=ROUTES[route]}
window.GoldyEnglishGemHost=Object.freeze({
 getMode:()=>mode,preparePreferencesReturn,
 async selectMode(frame,selected){
  if(!valid(frame)||busy)return 'unavailable';
  if(selected==='autonomous'){mode=selected;selectedBindingRevision=null;return 'selected'}
  if(selected!=='gemini-collab')return 'unavailable';const ctx=session;
  if(!ctx.account||!user()?.emailVerified){openDialog('gemini');return 'binding'}
  try{const status=await window.GoldyGeminiAuth?.status?.();guard(ctx);const adapter=status?.bound?await window.GoldyGeminiAuth?.getAdapter?.(ctx.account):null;guard(ctx);if(!adapter||!Number.isSafeInteger(status.revision)){openDialog('gemini');return 'binding'}mode=selected;selectedBindingRevision=status.revision;return 'selected'}catch{if(session===ctx){modelNotice();return 'unavailable-notified'}return 'unavailable'}
 },
 requestMicrophone(frame){if(!valid(frame)||acquire)throw new DOMException('English voice session unavailable','InvalidStateError');const ctx=session;const request=navigator.mediaDevices.getUserMedia({audio:true});acquire=request;return request.then(stream=>{try{guard(ctx);return stream}catch(e){stream.getTracks().forEach(t=>t.stop());throw e}}).finally(()=>{if(acquire===request)acquire=null})},
 voiceAccount(frame){const ctx=session,u=user();if(!valid(frame)||!ctx?.account||!u?.emailVerified)return null;return {uid:u.uid,emailVerified:true,getIdToken:async()=>{guard(ctx);const token=await u.getIdToken();guard(ctx);return token}}},
 composerFocus(){syncViewport()},
 setLanguage(frame,value){return frame===window&&setLanguage(value)},
 openSettings(frame){return frame===window&&openUnified('settings')},
 openPreferenceDetail(frame,kind){if(!valid(frame)||window.GoldyGemInput?.canLeave?.()===false||!['voice','language','diagnostic'].includes(kind))return false;openDialog(kind);return true},
 navigate(frame,route){if(frame===window)navigate(route)}
});
dialog.querySelector('[data-eg-close]').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',clearSettings);
document.addEventListener('click',e=>{const b=e.target.closest('[data-english-nav]');if(b){e.preventDefault();if(b.dataset.englishNav==='home'&&b.closest('.gem-history-panel'))openUnified('me');else navigate(b.dataset.englishNav)}});
window.addEventListener('goldy:account-state',sync);window.addEventListener('goldy:account-settled',sync);window.GoldyAccount?.whenReady?.().then(sync).catch(()=>{});sync();
if(read(KEY)==='en')window.GoldyGem.setLanguage('en');else window.GoldyGem.setLanguage('zh');
function syncViewport(){window.GoldyEnglishGemViewport?.()}
function syncPalette(){let scene='forest-stairs';try{scene=JSON.parse(localStorage.getItem('wm-companions-v39')||'{}').scene||scene}catch{}const canonical=window.GoldyEnglishTheme?.palette?.();const colors=canonical?[canonical.ink,canonical.edge,canonical.light,canonical.selected]:scene.startsWith('coast')?['#33568D','#B0C8E3','#F2F7FF','#C6DDF5']:scene==='forest'?['#286745','#9CC8A5','#F3FFF2','#C5E5C5']:['#934C6C','#E6B8CD','#FFF4F6','#F3CBDC'];const root=document.documentElement;for(const [name,v] of [['--ga-ink',colors[0]],['--ga-edge',colors[1]],['--goldy-shell-theme-light',colors[2]],['--jm-theme',colors[0]],['--jm-edge',colors[1]],['--jm-soft',colors[2]],['--jm-mid',colors[3]]])root.style.setProperty(name,v)}
syncPalette();window.addEventListener('storage',syncPalette);window.addEventListener('pageshow',syncPalette);window.addEventListener('goldy:themechange',syncPalette);
const deep=new URL(location.href).searchParams.get('settings');if(['1','gemini','voice','account'].includes(deep)){if(deep==='1'||deep==='account'){const attempt=()=>{if(valid(window))openUnified(deep==='1'?'settings':'me')};window.GoldyAccount?.whenReady?.().then(attempt).catch(()=>{});if(valid(window))attempt()}else openDialog(deep)}
syncViewport();
window.addEventListener('pageshow',async event=>{if(!event.persisted)return;historyReturn=true;const generation=++bfcacheGeneration;bfcacheRestore=true;shell.dataset.englishAccount='restoring';session?.cancel.abort();window.GoldyGem.unbindProvider();try{await window.GoldyAccount?.whenReady?.();await new Promise(resolve=>requestAnimationFrame(resolve))}catch{}if(generation!==bfcacheGeneration)return;bfcacheRestore=false;sync()});window.addEventListener('pagehide',()=>{closeParentDelegate();bfcacheGeneration++;bfcacheRestore=false;session?.cancel.abort();settingDestroy?.();settingDestroy=null});
})();
