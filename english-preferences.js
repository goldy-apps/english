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
.colors{gap:4px;margin-top:14px;flex-wrap:wrap}.dot{width:34px;min-height:34px;border-radius:50%;padding:0;border:3px solid white;color:white}.dot[aria-pressed=true]{outline:2px solid var(--a)}
.sample{padding:14px;background:var(--p);border-radius:14px;margin-top:14px}
.mkt-links{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px}
.switch{appearance:none;width:46px;height:28px;flex:none;border-radius:24px;margin:0;background:var(--edge);padding:3px}
.switch:checked{background:var(--a)}.switch:before{content:'';display:block;width:22px;height:22px;border-radius:50%;background:white;box-shadow:0 1px 4px #0002}.switch:checked:before{transform:translateX(18px)}
details{margin:12px 0}.alt{background:var(--page);color:var(--a);padding:10px 4px;border:1px solid transparent}.alt[aria-pressed=true]{border-color:var(--a);color:var(--a);background:var(--p)}summary{cursor:pointer;color:var(--a)}
iframe{width:100%;height:62dvh;border:0} [hidden]{display:none!important}
@media(max-width:355px){main{padding-inline:10px}section{padding:14px 11px}.orb{width:28px;height:28px}}
`;
shadow.append(style,view);
let mode,owner,release,player,repaintTheme;
const user=()=>window.GoldyAccount?.state?.();
const row=(...kids)=>add(el('div','row'),...kids),note=s=>el('p','note',s),card=(...kids)=>add(el('section'),...kids);
function dispose(){repaintTheme=null;release?.();release=null;player?.destroy?.();player=null;if(shadow.querySelector('.mkt-account'))window.GoldyAccount?.clear();view.replaceChildren()}
d.onclose=()=>{dispose();mode=null};
function open(which='me',auth='account'){
 dispose();mode=which;owner=user()?.uid;
 if(!d.open)d.showModal();d.scrollTop=0;
 const settings=which==='settings';window.GoldyEnglishTheme?.sync?.();
 const title=settings?t('我的设置','Settings'):owner?t('我的','Me'):t('登录与账户','Account');
 const close=button('×',()=>d.close(),'close');close.setAttribute('aria-label',t('关闭','Close'));
 view.append(add(el('header'),add(el('div'),el('small','','GOLDY · '+t('AI 英语','ENGLISH')),el('h1','',title)),close));
 if(settings)preferences();else account(auth);
}
function account(auth){
 const a=window.GoldyAccount,u=user();
 if(!a?.mount){view.append(note(t('账户服务尚未加载，请刷新。','Account service unavailable.')));return}
 const verified=!!u?.emailVerified;
 const mount=()=>{a.clear();return a.mount({mode:auth,lang:en()?'en':'zh',tr:t,node:el,link:button,
 field:(label,pass)=>{const i=el('input');i.type=pass?'password':'email';i.placeholder=label;i.setAttribute('aria-label',label);return add(el('label'),i)},
 go:x=>open('me',x==='back'?'account':x),finish:()=>open('me')})};
 if(!verified){
 const form=mount();
 if(!u&&auth==='account'){
 const logo=el('div','avatar','G');logo.style.margin='4px auto 14px';
 const heading=el('h2','',t('登录 Goldy Account','Sign in to Goldy Account'));heading.style.textAlign='center';
 const line=note(t('一个账号，连接你的 Goldy Apps。','One account for your Goldy Apps.'));line.style.textAlign='center';
 form.querySelectorAll(':scope > .mkt-description').forEach(n=>n.hidden=true);
 form.prepend(logo,heading,line)
 }
 view.append(form);return
 }
 const name=u.displayName||u.email?.split('@')[0]||'Goldy';
 const hero=card(el('div','avatar',name[0].toUpperCase()),add(el('div'),el('h2','',name),note(u.email||''),el('div','ok',t('✓ 邮箱已验证','✓ Verified'))));hero.classList.add('hero');view.append(hero);
 const key=el('div'),bind=button(t('绑定 / 管理','Manage'),()=>{
 if(owner!==user()?.uid)return;
 if(key.childElementCount){release?.();release=null;key.replaceChildren();return}
 if(!window.GoldyGeminiAuth){key.textContent=t('密钥服务未加载，请重新打开。','Key service unavailable.');return}
 key.textContent='';release=window.GoldyGeminiAuth.mount(key,{language:()=>en()?'en':'zh',onLogin:()=>open('me')})
 });
 view.append(card(el('h2','',t('密钥管理','API keys')),add(el('div','row line'),el('b','','✦ Gemini API Key'),bind),key));
 const security=card(row(el('h2','',t('数据安全','Data security')),el('span','accent',t('保存与同步','Storage & sync'))));
 const status=note('');status.id='sync';
 security.append(add(el('div','row line'),el('b','',t('本机保存','Device')),el('span','ok',t('始终开启','Always on'))),row(el('b','',t('Goldy 官方账号','Goldy Account')),status));
 security.append(button(t('绑定 / 管理 Google Drive','Manage Google Drive'),()=>{
 if(owner!==user()?.uid)return;
 if(window.GoldyEnglishMy?.manageDrive?.()){d.close();return}
 const url=new URL('/english/index.html?view=me&group=backup&openDrive=1',location.href);
 window.open(url.href,'_blank','noopener');
 }),note(t('绑定云盘仅用于授权，暂不自动备份英语学习记录。','Drive authorization does not automatically back up learning records.')));
 const result=note('');
 security.append(button(t('下载学习记录备份','Download learning backup'),()=>{
 try{const api=window.GoldyLearningSync;if(!api?.isCurrentAccount(owner)||owner!==user()?.uid)throw Error();
 const data=api.exportOwnedLearningBackup(),url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
 const link=el('a');link.href=url;link.download='Goldy-English-'+new Date().toISOString().slice(0,10)+'.json';security.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);result.textContent=t('已请求下载，请检查文件。','Check your downloads.')}
 catch{result.textContent=t('学习记录尚未就绪，请在英语首页重试。','Retry from English home when ready.')}
 },'primary'),result);
 view.append(security);sync();
 const native=mount();native.querySelectorAll('h3,p.mkt-description').forEach(x=>x.hidden=true);view.append(native)
}
function sync(){const x=shadow.querySelector('#sync');if(x){const state=window.GoldyLearningSync?.state?.();x.textContent=({synced:t('学习记录已同步','Learning records synced'),connecting:t('连接中','Connecting'),offline:t('离线','Offline'),error:t('同步异常','Sync error')})[state]||t('同步状态待确认','Sync unconfirmed')}}
window.addEventListener('goldy-learning-sync-status',sync);
window.addEventListener('goldy:account-state',()=>{if(d.open&&mode==='me'&&(owner!==user()?.uid||!!user()?.emailVerified!==!!shadow.querySelector('.hero')))open('me')});
function preferences(){
 const voice=window.WMMicrosoftVoice,api=window.WMGlobalSettings;
 const game=window.GoldyMatchAudio;
 if(game&&document.getElementById('match-game')){
 const block=card(el('h2','','Match'));
 for(const [key,label] of [['pronunciation',t('单词朗读','Pronunciation')],['effects',t('游戏音效','Sound effects')]]){
 const control=el('input','switch');control.type='checkbox';control.checked=game.read()[key];control.setAttribute('role','switch');control.setAttribute('aria-label',label);control.dataset.matchAudio=key;
 control.onchange=()=>{game.set(key,control.checked);control.checked=game.read()[key]};
 block.append(add(el('label','row line'),el('b','',label),control))
 }
 view.append(block)
 }
 const grid=el('div','grid'),status=note('');status.setAttribute('role','status');
 const sound=card(row(el('h2','',t('朗读音色','Reading voice')),el('span','accent',t('中英双语','Bilingual'))),grid);
 const ids=['Xiaoxiao','Xiaoyou','Yunyi','Yunfan'].map(n=>'zh-CN-'+n+'MultilingualNeural');
 const more=el('details'),choices=el('div','grid'),caption=el('summary');
 const extra=['',...(voice?.legacyChoices?.('english')||[])];
 const labels=extra.map(id=>{
 if(!id)return t('沿用原声','Default');
 const name=id.slice(6,-6);
 return id.startsWith('zh')?t(({Xiaoxiao:'晓晓',Xiaoyi:'晓伊',Yunxi:'云希',Yunjian:'云健'})[name]||name,name)+' · '+t('普通话','ZH'):name+' · '+(id.startsWith('en-GB')?'UK':'US')
 });
 function mark(){
 const id=voice?.voiceSelection?.()||'',i=extra.indexOf(id);
 [...grid.children].forEach((b,n)=>b.setAttribute('aria-pressed',id===ids[n]));
 [...choices.children].forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
 caption.textContent=t('更多音色','More voices')+(i>=0?' · '+labels[i]:'');
 status.textContent=i>0?t('另一种语言沿用原声。','Other languages retain their original voice.'):''
 }
 extra.forEach((id,i)=>{
 const b=button(labels[i],()=>{player?.destroy?.();if(!voice?.setVoiceSelection?.(id)){status.textContent=t('音色未保存','Voice not saved');return}mark()},'alt');
 choices.append(b)
 });
 add(more,caption,choices);sound.append(more);
 ids.forEach((id,i)=>{
 const name=['晓晓','晓悠','云逸','云帆'][i],english=id.slice(6,-18);
 const b=button('',()=>{player?.destroy?.();if(!voice?.setVoiceSelection?.(id)){status.textContent=t('音色未保存','Voice not saved');return}mark()},'voice');
 const orb=el('span','orb','ıⅡı');orb.style.background=['#d66d97','#9476ce','#518eba','#599f94'][i];
 grid.append(add(b,orb,add(el('span'),el('b','',name),el('span','',english))))
 });mark();
 async function play(locale){
 if(!voice)return status.textContent=t('语音服务未加载','Voice unavailable');
 player?.destroy?.();const p=player=new voice(new Audio());status.textContent=t('试听中…','Playing…');
 try{await p.play(locale==='zh-CN'?'每一天都是新的开始。':'Every day is a new beginning.',locale,api?.getReadingSpeed?.()||1);if(player===p)mark()}
 catch{if(player===p)status.textContent=t('试听未完成，请重试。','Playback unavailable.')}
 }
 sound.append(add(el('div','pair'),button(t('▶ 试听中文','▶ Chinese'),()=>play('zh-CN'),'primary'),button(t('▶ 试听英文','▶ English'),()=>play('en-US'))),status);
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
 view.append(button(t('恢复默认','Reset defaults'),()=>{if(!confirm(t('重置音色、语速、主题和字号？','Reset voice, speed, theme and text size?')))return;voice?.setVoiceSelection?.('');api?.setReadingSpeed?.(1);localStorage.removeItem('goldy.english.manualTheme');window.GoldyEnglishTheme?.sync?.();font.querySelector('input').value=100;font.querySelector('input').oninput();open('settings')},'primary'))
}
const sizeKey='goldy.display.v1.english';
function fontValue(){try{return Math.min(150,Math.max(80,Number(JSON.parse(localStorage.getItem(sizeKey)||'{}').size)||100))}catch{return 100}}
function applyFont(n){const r=document.documentElement;r.style.setProperty('--goldy-font-scale',n/100);r.style.setProperty('--goldy-font-percent',n+'%');if(n===100)delete r.dataset.goldyTextSize;else r.dataset.goldyTextSize=n;window.dispatchEvent(new CustomEvent('goldy:display-size',{detail:{size:n}}))}
function theme(){try{return window.GoldyEnglishTheme?.read?.()||document.documentElement.dataset.goldyEnglishPalette||localStorage.getItem('goldy.english.manualTheme')||'classic'}catch{return 'classic'}}
new MutationObserver(()=>repaintTheme?.()).observe(document.documentElement,{attributes:true,attributeFilter:['data-goldy-english-palette']});
const css=el('style');css.textContent='html[data-goldy-text-size] :is(.english-my-content p,.gem-msg,.mkt-description,.wm-example,.wm-sentence){font-size:calc(16px * var(--goldy-font-scale))!important}#english-preferences::backdrop{background:color-mix(in srgb,var(--ge-ink,#333) 30%,transparent);backdrop-filter:blur(6px)}';document.head.append(css);applyFont(fontValue());
window.EnglishPreferences=open;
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
