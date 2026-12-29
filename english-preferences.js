(()=>{
'use strict';
if(window.EnglishPreferences)return;
const en=()=>/^en/i.test(document.documentElement.dataset.goldyUserLanguage||document.documentElement.lang),t=(z,e)=>en()?e:z;
const el=(tag,cls='',txt='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=txt;return n};
const button=(txt,fn,c='action')=>{const b=el('button',c,txt);b.type='button';b.onclick=fn;return b};
const add=(n,...kids)=>{n.append(...kids);return n};
const d=el('dialog');
d.id='english-preferences';
const host=el('div'),shadow=host.attachShadow({mode:'open'}),view=el('main'),style=el('style');
document.body.append(d);d.append(host);
d.style.cssText='position:fixed!important;inset:0!important;margin:0 auto!important;width:100%!important;max-width:520px!important;height:100dvh!important;max-height:100dvh!important;padding:0!important;border:0!important;border-radius:0!important;background:var(--ge-page,var(--goldy-page-bg,#fff))!important;overflow:auto!important;overscroll-behavior:contain;transform:none!important;text-align:left;color:var(--ge-ink,var(--goldy-deep,#333))';
style.textContent=`
*{box-sizing:border-box}main{--a:var(--ge-ink,var(--goldy-deep,#333));--p:var(--ge-light,var(--goldy-light,#f5f6f7));--edge:var(--ge-edge,var(--goldy-edge,#bdbdbd));--base:var(--ge-base,var(--p));--selected:var(--ge-selected,var(--p));--page:var(--ge-page,#fff);--note:color-mix(in srgb,var(--a) 88%,#333);color:var(--a);font:16px/1.45 -apple-system,"PingFang SC",sans-serif;background:linear-gradient(150deg,var(--p),var(--page) 38%,var(--page));min-height:100dvh;padding:calc(20px + env(safe-area-inset-top)) 16px calc(30px + env(safe-area-inset-bottom));overflow-wrap:anywhere}
header,.row,.hero,.pair,.colors{display:flex;align-items:center;justify-content:space-between;gap:10px}
small{font-size:11px;font-weight:600;letter-spacing:2px;color:var(--a)}
h1,h2,h3,p{margin:0}h1{font-size:26px}h2{font-size:17px}h3{font-size:16px}
section,.card{background:#fff;border-radius:22px;padding:18px 16px;margin-top:15px;box-shadow:0 6px 22px color-mix(in srgb,var(--a) 5%,transparent);border:1px solid color-mix(in srgb,var(--edge) 25%,white)}
button,input{font:inherit;color:inherit;min-width:0;accent-color:var(--a)}
button{border:0;border-radius:13px;color:var(--a);background:var(--p);padding:10px 13px;font-size:14px;cursor:pointer;min-height:42px}
button:active{transform:scale(.97)}button:disabled{opacity:.6}.close{background:#fffc;border-radius:50%;width:42px;font-size:21px;padding:0}
.hero{background:linear-gradient(130deg,white,var(--p),color-mix(in srgb,var(--selected) 62%,white));padding:24px 18px;justify-content:flex-start}
.avatar,.orb{display:grid;place-items:center;border-radius:50%;color:white;background:linear-gradient(150deg,color-mix(in srgb,var(--a) 87%,var(--base)),var(--a));width:58px;height:58px;border:3px solid white;font:italic 32px Georgia;flex:none}
.note,p,.mkt-description{font-size:13px;color:var(--note);margin-top:6px;line-height:1.6}
.ok{color:#367962;font-size:13px}.row+.row,.line{border-top:1px solid color-mix(in srgb,var(--edge) 35%,white);margin-top:15px;padding-top:15px}
.primary,.mkt-primary{background:var(--a);color:white;width:100%;margin-top:14px;padding:13px}
.pair>*{flex:1}.pair button{margin-top:0;padding:11px 4px}.grid{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:16px 0}
.voice{display:flex;align-items:center;gap:7px;text-align:left;background:var(--page);color:var(--a);padding:14px 8px;border:1.5px solid transparent;position:relative;font-size:16px}
.orb{height:34px;width:34px;font:14px sans-serif;border:none}
.voice[aria-pressed=true]{background:var(--p);color:var(--a);border-color:var(--a)}
.voice[aria-pressed=true]:after{content:'✓';position:absolute;top:3px;right:6px;font-size:12px}
.voice span span{display:block;font-size:11px;color:var(--note)}
input:not([type=checkbox]){width:100%;margin-top:12px;padding:12px;border:1px solid var(--edge);border-radius:12px;background:var(--page)}
input[type=range]{padding:0;border:none;height:24px;margin-bottom:0}
output,.accent{color:var(--a);font-size:14px}
.colors{gap:4px;margin-top:14px;flex-wrap:wrap}.dot{width:34px;min-height:34px;border-radius:50%;padding:0;border:3px solid white;color:white}.dot[aria-pressed=true]{outline:2px solid var(--a);box-shadow:inset 0 0 0 2px white;font-size:20px;font-weight:700;text-shadow:0 1px 2px #0008}
.sample{padding:14px;background:var(--p);border-radius:14px;margin-top:14px}
.mkt-links{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px}
.switch{appearance:none;width:46px;height:28px;flex:none;border-radius:24px;margin:0;background:var(--edge);padding:3px}
.switch:checked{background:var(--a)}.switch:before{content:'';display:block;width:22px;height:22px;border-radius:50%;background:white;box-shadow:0 1px 4px #0002}.switch:checked:before{transform:translateX(18px)}
/* Training-only additions use the existing white card surfaces and active theme. */
.training-contents{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin-top:12px}
.training-contents label{display:flex;align-items:center;justify-content:center;gap:5px;min-height:44px;padding:7px 3px;border:1px solid var(--edge);border-radius:13px;background:#fff;font-size:13px;white-space:nowrap}
.training-contents label:has(input:checked){background:var(--p);border-color:var(--a);font-weight:600}
.training-contents input{margin:0;accent-color:var(--a)}
.training-play-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:12px}
.training-play-grid label{display:flex;flex-direction:column;gap:5px;font-size:13px;min-width:0}
.training-play-grid select{width:100%;min-width:0;border:1px solid var(--edge);border-radius:12px;background:var(--page);color:var(--a);font:inherit;padding:10px 7px;min-height:44px}
details{margin:12px 0}.alt{background:var(--page);color:var(--a);padding:10px 4px;border:1px solid transparent}.alt[aria-pressed=true]{border-color:var(--a);color:var(--a);background:var(--p)}summary{cursor:pointer;color:var(--a)}
/* Account-only layout from the approved My interaction preview. No settings override. */
main[data-mode=me]{padding:calc(14px + env(safe-area-inset-top)) 15px calc(20px + env(safe-area-inset-bottom))}
main[data-mode=me]>header{padding:0 3px 4px;min-height:52px}
main[data-mode=me]>.account-panel{margin-top:11px;padding:13px 14px;border-radius:20px;background:color-mix(in srgb,var(--page) 35%,white);box-shadow:0 4px 16px color-mix(in srgb,var(--a) 5%,transparent)}
main[data-mode=me]>.account-profile{display:flex;align-items:center;gap:12px;min-height:106px;padding:13px 15px;position:relative;overflow:hidden;background:linear-gradient(130deg,var(--page),var(--p),color-mix(in srgb,var(--selected) 62%,var(--page)))}
.account-profile:after{content:'✦';position:absolute;right:9px;top:-30px;font-size:112px;color:color-mix(in srgb,var(--page) 45%,transparent);pointer-events:none}
.account-profile>.avatar{width:56px;height:56px;box-shadow:0 3px 8px color-mix(in srgb,var(--a) 20%,transparent);position:relative;z-index:1}
.account-person{flex:1;min-width:0;position:relative;z-index:1}.account-person h2{font-size:20px;line-height:1.22}
.account-person .note{font-size:12px;line-height:1.45;margin:4px 0}
.account-verified{display:inline-flex;align-items:center;gap:4px;font-size:11.5px;line-height:1.2;color:var(--a);background:var(--p);border-radius:20px;padding:4px 8px}
.account-icon{display:block;width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round;flex:none}
.account-verified .account-icon{width:13px;height:13px}
.account-heading{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 4px;flex-wrap:wrap}
.account-heading h2{display:flex;align-items:center;gap:7px;font-size:17px}.account-heading .account-icon{width:20px;height:20px}
.account-tag{font-size:11px;font-weight:500;padding:4px 8px;border-radius:20px;color:var(--a);background:var(--p);line-height:1.35}
.account-item{display:flex;align-items:center;gap:10px;padding:10px 0;min-height:65px;border-bottom:1px solid color-mix(in srgb,var(--edge) 30%,white)}
.account-item:last-child{border-bottom:0;padding-bottom:1px}
.account-symbol{width:38px;height:38px;display:grid;place-items:center;border-radius:12px;background:var(--p);color:var(--a);flex:none}
.account-symbol[data-kind=official],.account-symbol[data-kind=drive],.account-symbol[data-kind=gem]{background:var(--p);color:var(--a)}
.account-symbol .account-icon{width:22px;height:22px}
.account-info{flex:1;min-width:0}.account-info h3{font-size:14.5px;line-height:1.35;font-weight:600}
.account-sub{font-size:12px;line-height:1.4;color:var(--note);margin-top:3px}
.account-status{max-width:40%;text-align:right;font-size:11.5px;line-height:1.35;color:var(--note);font-weight:600;overflow-wrap:anywhere}
.account-status.ok,.account-status[data-state=synced]{color:var(--a)}
.account-manage{min-height:44px;padding:7px 10px;white-space:normal;font-size:12px;line-height:1.25;font-weight:600;flex:none;max-width:40%}
.account-actions{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;align-items:stretch;margin-top:11px}.account-download{display:flex;align-items:center;gap:5px;justify-content:center;min-height:44px;width:100%;padding:8px 5px;margin:0;border-radius:12px;font-size:13px;line-height:1.3;overflow-wrap:anywhere}
.account-download .account-icon{width:18px;height:18px}
.account-result:empty{display:none}.account-key-details:empty{display:none}
.account-key-details:not(:empty){margin-top:10px;padding-top:8px;border-top:1px solid color-mix(in srgb,var(--edge) 30%,white)}
main[data-mode=me]>.account-actions>.account-logout{margin:0;padding:0;border:0;border-radius:0;box-shadow:none;background:transparent;min-height:0}
main[data-mode=me]>.account-actions>.account-logout>h3,main[data-mode=me]>.account-actions>.account-logout>p.mkt-description{display:none!important}
main[data-mode=me]>.account-actions>.account-logout .mkt-secondary{display:block;width:100%;min-height:44px;margin:0;padding:10px;background:var(--page);border:1px solid color-mix(in srgb,var(--edge) 35%,var(--page));border-radius:13px;font-size:14px;font-weight:600;color:var(--a)}
main[data-mode=me]>.account-actions>.account-logout .mkt-status-msg:empty{display:none}
main[data-mode=me]>.account-signin{margin-top:11px;padding:18px 14px;border-radius:20px}
main[data-mode=me] .close{width:44px;min-height:44px;flex:none;background:var(--page);color:var(--a)}
@media(max-width:355px){main[data-mode=me]{padding-inline:10px}main[data-mode=me]>.account-panel{padding:11px 10px}.account-item{gap:8px}.account-symbol{width:34px;height:34px}.account-symbol .account-icon{width:19px;height:19px}.account-info h3{font-size:14px}.account-status{max-width:39%}.account-manage{padding-inline:8px}}


/* Settings-only compact rows. Account layout stays byte-for-byte unchanged. */
.match-audio-card{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;padding:9px 12px}
.match-audio-control{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:5px;min-height:44px;min-width:0;cursor:pointer}
.match-audio-control b{font-size:13px;line-height:1.25;min-width:0}
.match-audio-control .switch{margin:0}
.voice-pair-columns{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;margin-top:7px}
.voice-pair-column{min-width:0;display:flex;flex-direction:column;gap:4px}
.voice-pair-column label{display:block;min-width:0;text-align:left;font-size:14px;line-height:1.3}
.voice-pair-column select[data-selected-voice]{border:2px solid var(--a);background:var(--p);font-weight:600}.voice-pair-column select:focus-visible,.alt:focus-visible,.voice:focus-visible,.dot:focus-visible{outline:2px solid var(--a);outline-offset:2px}.alt[aria-pressed=true]{position:relative;box-shadow:inset 0 0 0 1px var(--a);font-weight:600}.alt[aria-pressed=true]:after{content:'✓';position:absolute;right:5px;top:3px;font-size:11px}.voice-pair-column select{display:block;width:100%;min-width:0;max-width:100%;min-height:44px;padding:6px 5px;margin:4px 0 0;border:1px solid var(--edge);border-radius:10px;background:var(--page);color:var(--a);font:inherit;font-size:13px;text-overflow:ellipsis}
.voice-pair-column>button,.voice-pair-preview>button{width:100%;min-height:44px;margin:0;padding:8px 4px;line-height:1.25}
.voice-pair-preview{margin-top:5px}
@media(max-width:355px){.match-audio-card{padding:7px 10px;gap:7px}.match-audio-control{gap:4px}.voice-pair-columns{gap:6px}.voice-pair-column label{font-size:13px}}

iframe{width:100%;height:62dvh;border:0} [hidden]{display:none!important}
@media(max-width:355px){main{padding-inline:10px}section{padding:14px 11px}.orb{width:28px;height:28px}}
`;
shadow.append(style,view);
let mode,owner,release,player,repaintTheme,repaintVoice;
const user=()=>window.GoldyAccount?.state?.();
const row=(...kids)=>add(el('div','row'),...kids),note=s=>el('p','note',s),card=(...kids)=>add(el('section'),...kids);
function dispose(){repaintTheme=null;repaintVoice=null;release?.();release=null;player?.destroy?.();player=null;if(shadow.querySelector('.mkt-account'))window.GoldyAccount?.clear();view.replaceChildren()}
d.onclose=()=>{dispose();delegated=null;mode=null};
let delegated=null;
function closeDelegated(token){if(delegated?.token===token&&d.open)d.close()}
function open(which='me',auth='account',delegate=null){
 if(delegate&&delegate.isCurrent?.()!==true)return false;
 dispose();delegated=delegate;mode=which;view.dataset.mode=which;owner=user()?.uid;
 if(!d.open)d.showModal();d.scrollTop=0;
 const settings=which==='settings';window.GoldyEnglishTheme?.sync?.();
 const title=settings?t('我的设置','Settings'):owner?t('我的','Me'):t('登录与账户','Account');
 const close=button('×',()=>{d.close();if(returnGem){returnGem=false;
 try{const key='goldy.english.gem.return.v1',r=JSON.parse(sessionStorage.getItem(key)||'null'),u=user();
 if(r?.phase==='out'&&r.uid===u?.uid&&u?.emailVerified&&r.until>Date.now()){r.phase='return';sessionStorage.setItem(key,JSON.stringify(r))}else sessionStorage.removeItem(key)}catch{}
 history.back()}},'close');close.setAttribute('aria-label',t('关闭','Close'));
 view.append(add(el('header'),add(el('div'),el('small','','GOLDY · '+t('AI 英语','ENGLISH')),el('h1','',title)),close));
 if(settings)preferences();else account(auth);
}
let returnGem=false;
try{const q=new URL(location.href),ref=new URL(document.referrer);returnGem=q.searchParams.get('returnGem')==='1'&&ref.origin===q.origin&&ref.pathname==='/english/english-gem.html'}catch{}
function learningHome(group='backup',prefs='me'){
 const url=new URL('/english/index.html',location.href);if(window.GoldyEnglishGemHost&&!window.GoldyEnglishGemHost.preparePreferencesReturn?.(window))return;url.searchParams.set('view','me');url.searchParams.set('group',group);url.searchParams.set('openPrefs',prefs);url.searchParams.set('returnGem','1');location.assign(url.href)
}
function account(auth){
 const a=window.GoldyAccount,u=user();
 if(!a?.mount){view.append(note(t('账户服务尚未加载，请刷新。','Account service unavailable.')));return}
 const verified=!!u?.emailVerified;
 const mount=()=>{a.clear();return a.mount({mode:auth,lang:en()?'en':'zh',tr:t,node:el,link:button,
 field:(label,pass)=>{const i=el('input');i.type=pass?'password':'email';i.placeholder=label;i.setAttribute('aria-label',label);return add(el('label'),i)},
 go:x=>open('me',x==='back'?'account':x),finish:()=>open('me')})};
 if(!verified){
 const form=mount();form.classList.add('account-signin');
 if(!u&&auth==='account'){
 const logo=el('div','avatar','G');logo.style.margin='4px auto 14px';
 const heading=el('h2','',t('登录 Goldy Account','Sign in to Goldy Account'));heading.style.textAlign='center';
 const line=note(t('一个账号，连接你的 Goldy Apps。','One account for your Goldy Apps.'));line.style.textAlign='center';
 form.querySelectorAll(':scope > .mkt-description').forEach(n=>n.hidden=true);
 form.prepend(logo,heading,line)
 }
 view.append(form);return
 }
 // Decorative, local vector icons; text labels remain available to assistive technology.
 const paths={shield:'<path d="M12 2 3 6v6c0 5 5 9 9 10 4-1 9-5 9-10V6Z"/><path d="m8 12 3 3 5-6"/>',check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',key:'<circle cx="8" cy="15" r="5"/><path d="M12 11l9-9m-4 4 3 3m-6 0 3 3"/>',gem:'<path d="M12 2q1 9 10 10-9 1-10 10Q11 13 2 12 11 11 12 2Z"/>',device:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/>',official:'<path d="M6 18a5 5 0 0 1-1-10A7 7 0 0 1 18 7a5.5 5 0 0 1 0 11Z"/><path d="m9 13 3-3 3 3m-3-3v10"/>',drive:'<path d="m8 3 5 0 10 14-5 0L8 3Z"/><path d="m8 3-7 14 5 0 5-10M1 17l3 4h15l4-4"/>',download:'<path d="M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5"/>'};
 const icon=kind=>{const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','account-icon');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.innerHTML=paths[kind];return svg};
 const symbol=kind=>{const n=el('div','account-symbol');n.dataset.kind=kind;return add(n,icon(kind))};
 const head=(kind,label,tag='')=>{const n=add(el('div','account-heading'),add(el('h2'),icon(kind),document.createTextNode(label)));if(tag)n.append(el('span','account-tag',tag));return n};
 const info=(label,description)=>add(el('div','account-info'),el('h3','',label),el('div','account-sub',description));
 const panel=(...nodes)=>{const p=card(...nodes);p.classList.add('account-panel');return p};
 const item=(kind,label,description,control)=>add(el('div','account-item'),symbol(kind),info(label,description),control);
 const name=u.displayName||u.email?.split('@')[0]||'Goldy';
 const badge=add(el('span','account-verified'),icon('check'),document.createTextNode(t('邮箱已验证','Email verified')));
 const hero=panel(el('div','avatar',name[0].toUpperCase()),add(el('div','account-person'),el('h2','',name),note(u.email||''),badge));
 hero.classList.add('hero','account-profile');view.append(hero);
 const key=el('div','account-key-details'),bind=button(t('绑定 / 管理','Manage'),()=>{
 if(owner!==user()?.uid)return;
 if(key.childElementCount){release?.();release=null;key.replaceChildren();return}
 if(!window.GoldyGeminiAuth){key.textContent=t('密钥服务未加载，请重新打开。','Key service unavailable.');return}
 key.textContent='';release=window.GoldyGeminiAuth.mount(key,{language:()=>en()?'en':'zh',onLogin:()=>open('me')})
 },'account-manage');
 view.append(panel(head('key',t('密钥管理','API keys')),item('gem','Gemini API Key',t('查看绑定状态','View binding status'),bind),key));
 const security=panel(head('shield',t('数据安全','Data security'),t('保存与同步','Storage & sync')));
 const status=el('span','account-status');status.id='sync';status.setAttribute('role','status');
 security.append(item('device',t('本机保存','Device'),t('当前设备内的学习记录','Learning records on this device'),el('span','account-status ok',t('始终开启','Always on'))),item('official',t('Goldy 官方账号','Goldy Account'),t('账号学习记录同步','Account learning sync'),status));
 const drive=button(t('绑定 / 管理','Manage'),()=>{
 if(owner!==user()?.uid)return;
 if(window.GoldyEnglishMy?.manageDrive?.()){d.close();return}
 const url=new URL('/english/index.html?view=me&group=backup&openDrive=1',location.href);
 window.open(url.href,'_blank','noopener');
 },'account-manage');
 drive.setAttribute('aria-label',t('绑定 / 管理 Google Drive','Manage Google Drive'));
 security.append(item('drive',t('个人云盘','Personal drive'),'Google Drive',drive));
 const result=el('p','note account-result');result.setAttribute('role','status');
 const download=button('',()=>{
 if(window.GoldyEnglishGemHost&&!window.GoldyLearningSync){if(owner!==user()?.uid)return;learningHome();return}
 try{const api=window.GoldyLearningSync;if(!api?.isCurrentAccount(owner)||owner!==user()?.uid)throw Error();
 const data=api.exportOwnedLearningBackup(),url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
 const link=el('a');link.href=url;link.download='Goldy-English-'+new Date().toISOString().slice(0,10)+'.json';security.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);result.textContent=t('已请求下载，请检查文件。','Check your downloads.')}
 catch{result.textContent=t('学习记录尚未就绪，请在英语首页重试。','Retry from English home when ready.')}
 },'primary account-download');
 download.append(icon('download'),document.createTextNode(t('下载学习备份','Download learning backup')));
 view.append(security);sync();
 const native=mount();native.classList.add('account-logout');native.querySelectorAll('h3,p.mkt-description').forEach(x=>x.hidden=true);
 view.append(add(el('div','account-actions'),native,download),result)
}

function sync(){const x=shadow.querySelector('#sync');if(x){const state=window.GoldyLearningSync?.state?.();if(window.GoldyEnglishGemHost&&!window.GoldyLearningSync){x.textContent=t('英语主页查看','View in English home');return}x.dataset.state=state||'';x.textContent=({synced:t('学习记录已同步','Learning records synced'),connecting:t('连接中','Connecting'),offline:t('离线','Offline'),error:t('同步异常','Sync error')})[state]||t('同步状态待确认','Sync unconfirmed')}}
window.addEventListener('goldy-learning-sync-status',sync);
window.addEventListener('goldy:voice-selectionchange',()=>repaintVoice?.());
window.addEventListener('storage',e=>{if(['goldy.audio.multilingual.voice.v1:english','goldy.audio.voice-pair.v1:english'].includes(e.key))repaintVoice?.()});
window.addEventListener('goldy:account-state',()=>{if(d.open&&delegated&&delegated.isCurrent?.()!==true){d.close();return}if(d.open&&mode==='me'&&(owner!==user()?.uid||!!user()?.emailVerified!==!!shadow.querySelector('.hero')))open('me')});
function mountTrainingOptions(){
 // The original shared preferences captures the actual top-right gear on every page.
 // Add these sections only on the copied 10k Reading route, not My, Gem, classroom or Match.
 if(!location.pathname.endsWith('/training-reading.html')||document.body.dataset.skill!=='reading')return;
 const training=window.GoldyTrainingReadingSettings;
 if(!training?.read||!training?.update)return;
 const p=training.read(),content=el('div','training-contents'),saveStatus=note('');
 saveStatus.setAttribute('role','status');
 const sync=()=>{
  const selected=training.read().content;
  for(const b of content.querySelectorAll('input'))b.checked=selected.includes(b.value);
  for(const s of playGrid.querySelectorAll('select'))s.value=String(training.read()[s.dataset.trainingOption]);
 };
 function update(patch){
  const ok=training.update(patch);
  sync();saveStatus.textContent=ok?'':t('未保存，请确认账户已恢复。','Not saved; check your account.');
 }
 for(const [key,z,e] of [['word','听单词','Words'],['phrase','听词组','Phrases'],['sentence','听短句','Sentences']]){
  const b=el('input');b.type='checkbox';b.value=key;b.checked=p.content.includes(key);b.setAttribute('aria-label',t(z,e));
  b.onchange=()=>update({content:[...content.querySelectorAll('input:checked')].map(x=>x.value)});
  content.append(add(el('label'),b,el('span','',t(z,e))));
 }
 const playGrid=el('div','training-play-grid');
 for(const [key,z,e,choices] of [
  ['repeat','重复次数','Repeats',Array.from({length:10},(_,i)=>[i+1,t((i+1)+' 次',String(i+1))])],
  ['loop','循环模式','Loop',[['book',t('全部循环','All')],['single',t('单条循环','Item')],['off',t('播完停止','Off')]]],
  ['spell','拼写朗读','Spelling',[['off',t('不读拼写','Off')],['on',t('读拼写','On')]]],
  ['sleep','定时关闭','Sleep timer',[[0,t('关闭','Off')],...[1,2,3,4,5,6,7,8,9,10,15,20,25,30,45,60,90,120].map(n=>[n,t(n+' 分钟',n+' min')])]]
 ]){
  const select=el('select');select.dataset.trainingOption=key;select.setAttribute('aria-label',t(z,e));
  for(const [value,label] of choices){const option=el('option','',label);option.value=String(value);select.append(option)}
  select.value=String(p[key]);
  select.onchange=()=>update({[key]:['repeat','sleep'].includes(key)?Number(select.value):select.value});
  playGrid.append(add(el('label'),el('b','',t(z,e)),select));
 }
 view.append(card(el('h2','',t('听读训练 · 学习内容','Listening & Reading · Content')),content),card(el('h2','',t('播放与循环','Playback & loop')),playGrid,saveStatus));
}
function preferences(){
 const voice=window.WMMicrosoftVoice,api=window.WMGlobalSettings;
 mountTrainingOptions();
 const game=window.GoldyMatchAudio;
 if(game&&document.getElementById('match-game')){
 const block=card();block.classList.add('match-audio-card');
 for(const [key,label] of [['pronunciation',t('单词朗读','Pronunciation')],['effects',t('游戏音效','Sound effects')]]){
 const control=el('input','switch');control.type='checkbox';control.checked=game.read()[key];control.setAttribute('role','switch');control.setAttribute('aria-label',label);control.dataset.matchAudio=key;
 control.onchange=()=>{game.set(key,control.checked);control.checked=game.read()[key]};
 block.append(add(el('label','match-audio-control'),el('b','',label),control))
 }
 view.append(block)
 }
 const grid=el('div','grid'),status=note('');status.setAttribute('role','status');
 const modeLabel=el('span','accent');
 const sound=card(row(el('h2','',t('朗读音色','Reading voice')),modeLabel));
 let editingSingle=false;
 const modeRow=el('div','pair');
 const singleBtn=button(t('同一双语音色','One bilingual voice'),()=>{editingSingle=true;mark()},'alt');
 const separateBtn=button(t('分别选择','Separate voices'),()=>{
  player?.destroy?.();editingSingle=false;
  if(!voice?.voicePair?.()&&!voice?.setVoicePair?.({zh:voice.voiceFor('zh-CN'),en:voice.voiceFor('en-US')})){status.textContent=t('音色未保存','Voice not saved');return}mark()
 },'alt');
 [singleBtn,separateBtn].forEach(b=>b.style.minHeight='44px');modeRow.append(singleBtn,separateBtn);sound.append(modeRow);
 const ids=voice?.multilingualVoices||[];
 const more=el('details'),choices=el('div','grid'),caption=el('summary');
 const extra=['',...(voice?.legacyChoices?.('english')||[])];
 const voiceOptionLabel=id=>{
 if(!id)return t('沿用原声','Default');
 if(ids.includes(id)){const name=id.slice(6,-18);return t(({Xiaoxiao:'晓晓',Yunyi:'云逸',Yunfan:'云帆'})[name]||name,name)+' · '+t('中英双语','Bilingual')}
 const name=id.slice(6,-6);
 return id.startsWith('zh')?t(({Xiaoxiao:'晓晓',Xiaoyi:'晓伊',Yunxi:'云希',Yunjian:'云健'})[name]||name,name)+' · '+t('普通话专用','Mandarin'):name+' · '+(id.startsWith('en-GB')?t('英式','UK'):t('美式英语专用','US English'))
 };
 const labels=extra.map(voiceOptionLabel);
 const pairPanel=el('div','voice-pair-columns'),zhSelect=el('select'),enSelect=el('select'),pairCells={},singlePreview=el('div','pair voice-pair-preview');
 const zhPreview=button(t('▶ 试听中文','▶ Chinese'),()=>play('zh-CN'),'primary'),enPreview=button(t('▶ 试听英文','▶ English'),()=>play('en-US'));
 for(const [lang,select,locale,title] of [['zh',zhSelect,'zh-CN',t('中文朗读','Chinese voice')],['en',enSelect,'en-US',t('英文朗读','English voice')]]){
  select.setAttribute('aria-label',title);select.dataset.voicePairLang=lang;
  for(const id of voice?.voiceChoices?.(locale)||[]){const option=el('option','',voiceOptionLabel(id));option.value=id;select.append(option)}
  select.onchange=()=>{player?.destroy?.();const p=voice?.voicePair?.();if(!p||!voice.setVoicePair({...p,[lang]:select.value})){status.textContent=t('音色未保存','Voice not saved');return}mark()};
  const cell=pairCells[lang]=add(el('div','voice-pair-column'),add(el('label'),el('b','',title),select));pairPanel.append(cell)
 }
 function mark(){
  const pair=voice?.voicePair?.(),id=voice?.voiceSelection?.()||'',i=extra.indexOf(id),single=!pair||editingSingle;
  singleBtn.setAttribute('aria-pressed',String(!pair));separateBtn.setAttribute('aria-pressed',String(!!pair));
  modeLabel.textContent=pair?t('分别选择','Separate'):ids.includes(id)?t('中英双语','Bilingual'):t('沿用原声','Original');
  grid.hidden=more.hidden=!single;pairPanel.hidden=single;
  singlePreview.hidden=!single;if(single){singlePreview.append(zhPreview,enPreview)}else{pairCells.zh.append(zhPreview);pairCells.en.append(enPreview)}
  if(pair){zhSelect.value=pair.zh;enSelect.value=pair.en}
  for(const [select,value] of [[zhSelect,pair?.zh],[enSelect,pair?.en]]){
   const active=!!pair&&!!value&&select.value===value;
   if(active)select.dataset.selectedVoice=value;else delete select.dataset.selectedVoice;
   for(const option of select.options){const chosen=active&&option.value===value;option.setAttribute('aria-selected',String(chosen));option.textContent=(chosen?'✓ ':'')+voiceOptionLabel(option.value)}
  }
  [...grid.children].forEach((b,n)=>b.setAttribute('aria-pressed',String(!pair&&id===ids[n])));
  [...choices.children].forEach((b,n)=>b.setAttribute('aria-pressed',String(!pair&&n===i)));
  caption.textContent=t('沿用原有音色','Original voices')+(!pair&&i>=0?' · '+labels[i]:'');
  status.textContent=pair?(editingSingle?t('选择一个音色后才切换。','Choose a voice to switch.'):t('中文与英文分别朗读。','Independent Chinese and English voices.')):i>0?t('另一种语言沿用原声。','Other languages retain their original voice.'):''
 }
 function selectSingle(id){player?.destroy?.();editingSingle=false;if(!voice?.setVoiceSelection?.(id)){status.textContent=t('音色未保存','Voice not saved');return}mark()}
 extra.forEach((id,i)=>choices.append(button(labels[i],()=>selectSingle(id),'alt')));
 ids.forEach((id,i)=>{
  const english=id.slice(6,-18),name=({Xiaoxiao:'晓晓',Yunyi:'云逸',Yunfan:'云帆'})[english]||english,b=button('',()=>selectSingle(id),'voice');
  const orb=el('span','orb','ıⅡı');orb.style.background=({Xiaoxiao:'#d66d97',Yunyi:'#518eba',Yunfan:'#599f94'})[english];
  grid.append(add(b,orb,add(el('span'),el('b','',name),el('span','',english))))
 });
 add(more,caption,choices);sound.append(grid,more,pairPanel);repaintVoice=()=>{editingSingle=false;mark()};mark();
 async function play(locale){
 if(!voice)return status.textContent=t('语音服务未加载','Voice unavailable');
 player?.destroy?.();const p=player=new voice(new Audio());status.textContent=t('试听中…','Playing…');
 try{await p.play(locale==='zh-CN'?'每一天都是新的开始。':'Every day is a new beginning.',locale,api?.getReadingSpeed?.()||1);if(player===p)mark()}
 catch{if(player===p)status.textContent=t('试听未完成，请重试。','Playback unavailable.')}
 }
 sound.append(singlePreview,status);
 function range(box,title,low,high,step,val,change){
 const r=el('input'),out=el('output');r.type='range';r.min=low;r.max=high;r.step=step;r.value=val;r.setAttribute('aria-label',title);
 r.oninput=()=>out.textContent=change(+r.value,true);out.textContent=change(+r.value,false);
 box.append(row(el('h2','',title),out),r)
 }
 if(api){const speed=el('div','line');range(speed,t('朗读语速','Reading speed'),.5,1.5,.1,api.getReadingSpeed(),(n,set)=>{if(set)api.setReadingSpeed(n);return n.toFixed(1)+'×'});speed.append(row(note(t('慢速','Slow')),note(t('标准','Normal')),note(t('快速','Fast'))));sound.append(speed)}
 view.append(sound);
 const colors=el('div','colors'),label=el('span','accent'),themes=[['pink','玫瑰粉','Rose'],['purple','香芋紫','Lilac'],['blue','海盐蓝','Blue'],['green','薄荷绿','Mint'],['gold','香槟金','Gold'],['classic','经典','Classic'],['sapphire','深蓝','Navy']];
 function paint(id){const p=themes.find(x=>x[0]===id)||themes[0];label.textContent=t(p[1],p[2]);[...colors.children].forEach((b,i)=>{const active=themes[i]===p;b.setAttribute('aria-pressed',active);b.textContent=active?'✓':''})}
 themes.forEach(([id,z,e])=>{const b=button('',()=>{try{const api=window.GoldyEnglishTheme;if(!api?.palette||!api?.select)throw Error();localStorage.setItem('goldy.english.manualTheme',id);api.select(id);paint(theme())}catch{label.textContent=t('保存失败','Not saved')}},'dot');const palette=window.GoldyEnglishTheme?.palette?.(id);if(palette)b.style.background=palette.ink;else b.disabled=true;b.setAttribute('aria-label',t(z,e));colors.append(b)});
 repaintTheme=()=>paint(theme());repaintTheme();view.append(card(row(el('h2','',t('主题色','Theme')),label),colors));
 const font=card(),sample=add(el('div','sample'),el('b','accent','Every day is a new beginning.'),el('div','','每一天都是新的开始。'));
 range(font,t('显示字号','Text size'),80,150,5,fontValue(),(n,set)=>{if(set){try{localStorage.setItem(sizeKey,JSON.stringify({...JSON.parse(localStorage.getItem(sizeKey)||'{}'),size:n}));applyFont(n)}catch{return t('未保存','Not saved')}}sample.style.fontSize=n*.16+'px';return n+'%'});
 font.append(sample);view.append(font);
 const gem=window.GoldyEnglishGemHost;const detail=delegated?.detail||(gem?.openPreferenceDetail?kind=>gem.openPreferenceDetail(window,kind):null);
 if(detail){
 const block=card(el('h2','',t('Gem 专属设置','Gem settings')));
 for(const [kind,z,e] of [['voice','语音输入授权','Voice input consent'],['language','界面语言','Interface language'],['diagnostic','全屏诊断','Fullscreen diagnostics']])
 block.append(row(button(t(z,e),()=>{d.close();detail(kind)})));
 view.append(block)
 }
 view.append(button(t('恢复默认','Reset defaults'),()=>{if(!confirm(t('重置音色、语速、主题和字号？','Reset voice, speed, theme and text size?')))return;voice?.setVoiceSelection?.('');api?.setReadingSpeed?.(1);localStorage.removeItem('goldy.english.manualTheme');window.GoldyEnglishTheme?.sync?.();font.querySelector('input').value=100;font.querySelector('input').oninput();open('settings')},'primary'))
}
const sizeKey='goldy.display.v1.english';
function fontValue(){try{return Math.min(150,Math.max(80,Number(JSON.parse(localStorage.getItem(sizeKey)||'{}').size)||100))}catch{return 100}}
function applyFont(n){const r=document.documentElement;r.style.setProperty('--goldy-font-scale',n/100);r.style.setProperty('--goldy-font-percent',n+'%');if(n===100)delete r.dataset.goldyTextSize;else r.dataset.goldyTextSize=n;window.dispatchEvent(new CustomEvent('goldy:display-size',{detail:{size:n}}))}
function theme(){try{return window.GoldyEnglishTheme?.read?.()||document.documentElement.dataset.goldyEnglishPalette||localStorage.getItem('goldy.english.manualTheme')||'classic'}catch{return 'classic'}}
new MutationObserver(()=>repaintTheme?.()).observe(document.documentElement,{attributes:true,attributeFilter:['data-goldy-english-palette']});
const css=el('style');css.textContent='html[data-goldy-text-size] :is(.english-my-content p,.gem-msg,.mkt-description,.wm-example,.wm-sentence){font-size:calc(16px * var(--goldy-font-scale))!important}#english-preferences::backdrop{background:color-mix(in srgb,var(--ge-ink,#333) 30%,transparent);backdrop-filter:blur(6px)}';document.head.append(css);applyFont(fontValue());
window.EnglishPreferences=open;window.EnglishPreferencesCloseDelegated=closeDelegated;
if(new URLSearchParams(location.search).get('openPrefs')==='me'&&location.pathname.endsWith('/index.html')){
 let attempts=0;const timer=setInterval(()=>{const a=window.GoldyAccount;
 if(++attempts>80){clearInterval(timer);return}
 if(a?.diagnostics?.().ready===true&&(!a.state()?.uid||window.GoldyLearningSync?.identityReady?.())){
 clearInterval(timer);const u=new URL(location.href);u.searchParams.delete('openPrefs');u.searchParams.delete('returnGem');history.replaceState(history.state,'',u);open('me')
 }
 },150)
}
// Shared chrome can also open the account route automatically on PWA launch.
function followAccount(){
 const panel=document.getElementById('goldy-coachmark'),close=document.getElementById('goldy-coach-close');
 if(!panel||!close||panel.hidden||panel.dataset.accountView!=='account'||panel.dataset.accountOrigin==='first'||!window.GoldyAccount?.available||window.GoldyAccount.busy)return;
 close.click();
 if(!d.open)open('me')
}
const routeObserver=new MutationObserver(followAccount);
routeObserver.observe(document.body,{subtree:true,attributes:true,attributeFilter:['data-account-view']});
window.addEventListener('goldy:chrome-ready',followAccount);
followAccount();
if(new URLSearchParams(location.search).get('openDrive')==='1'){
 let retries=0;const timer=setInterval(()=>{
 if(++retries>80){clearInterval(timer);return}
 if(window.GoldyEnglishMy?.manageDrive?.()){
 clearInterval(timer);const url=new URL(location.href);url.searchParams.delete('openDrive');history.replaceState(history.state,'',url)
 }
 },150)
}
window.addEventListener('click',e=>{
 const b=e.target.closest?.('#goldy-header-account,#goldy-global-account-trigger,#goldy-header-settings,#goldy-global-settings-trigger,[data-route="settings"],#settings');
 if(!b||b.disabled||window.__goldyAllowNativeSettingsClick)return;
 const me=b.id.includes('account');if(me&&!window.GoldyAccount)return;
 e.preventDefault();e.stopImmediatePropagation();open(me?'me':'settings')
},true);
window.addEventListener('pagehide',()=>{if(d.open)d.close();dispose()});
})();
