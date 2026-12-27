/* English-only two-level My surface. Never mounts in another app's shared-home projection. */
(()=>{'use strict';
if(window.GoldyHomeContext||window.top!==window.self)return;
// Memory 0807 settingsGroups and angelGroups, app-specific actions adapted below.
const groupRows=[
 ['training','训练','Training',[['overview','训练','Training','legacy-home.html?goldyTrainingEmbed=1&v=20261227-1941']]],
 ['ai','AI','AI',[['gemini','密钥','API key'],['gem','Gem','Gem'],['voice','话筒','Microphone'],['local','本地','Local']]],
 ['account','账户','Account',[['identity','账户','Account'],['share','分享','Share'],['about','关于','About'],['contact','联系','Contact'],['rights','产权','IP']]],
 ['settings','设置','Settings',[['theme','主题','Theme'],['language','语言','Language'],['time','时间','Time'],['guide','指引','Guide'],['install','安装','Install'],['voice','语音','Voice'],['shortcuts','快捷入口','Shortcuts']]],
 ['security','安全','Security',[['privacy','隐私','Privacy'],['lock','锁屏','Lock screen'],['cache','缓存','Cache']]],
 ['backup','备份','Backup',[['targets','备份','Backup'],['drive','云盘','Drive','/drive/?goldyEnglishEmbed=auth'],['migration','迁移','Migration']]],
 ['angel','天使之家','Angel home',[['scene','切换场景','Scenes'],['angel-select','我的天使','My angels'],['dress','装扮','Wardrobe'],['pet','我的宠物','My pets']]]
];

const icons={
 learning:'<path d="M12 5C8 2 4 3 2 4v15c4-2 7-1 10 1 3-2 6-3 10-1V4c-4-1-7-2-10 1v15"/>',
 training:'<path d="M9 3h6v4H9zM5 5h14v16H5zM8 12l2 2 4-4m-6 8h8"/>',
 ai:'<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/>',
 account:'<circle cx="12" cy="7" r="4"/><path d="M4 22v-3a8 8 0 0 1 16 0v3"/>',
 settings:'<circle cx="12" cy="12" r="4"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M19 5l-3 3M5 19l3-3"/>',
 security:'<path d="M12 3l8 3v7c0 4-4 7-8 9-4-2-8-5-8-9V6z"/>',
 drive:'<path d="M6 18a5 5 0 0 1-1-10 7 7 0 0 1 13-1 5 5 0 0 1 1 11z"/>',
 backup:'<path d="M6 18a5 5 0 0 1-1-10 7 7 0 0 1 13-1 5 5 0 0 1 1 11M12 20V10m-4 4 4-4 4 4"/>',
 angel:'<path d="M12 3 3 11v10h18V11zM9 21v-7h6v7"/>',
 classroom:'<path d="M12 5C8 2 4 3 2 4v15c4-2 7-1 10 1 3-2 6-3 10-1V4c-4-1-7-2-10 1v15"/>',
 match:'<rect x="3" y="4" width="7" height="9" rx="2"/><rect x="14" y="11" width="7" height="9" rx="2"/><path d="m11 16 3-3m-1-9 2-2m4 5 3-2"/>',
 listening:'<path d="M3 13v-2a9 9 0 0 1 18 0v2m-18 0h4v7H3zm18 0h-4v7h4z"/>',
 speaking:'<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 12a7 7 0 0 0 14 0M12 19v3"/>',
 reading:'<path d="M3 5h7l2 2 2-2h7v14h-7l-2 2-2-2H3zM12 7v14"/>',
 writing:'<path d="M14 4H4v16h16V10m-11 4 5-1 7-7-4-4-7 7z"/>',
 exam:'<path d="M6 3h12v18H6zM9 8h6m-6 4h6m-6 4h6"/>',
 scene:'<path d="M3 5h18v14H3zM4 17l5-6 4 4 3-3 4 5"/><circle cx="17" cy="8" r="1.5"/>',
 'angel-select':'<circle cx="12" cy="7" r="3"/><path d="M7 13c2-2 8-2 10 0l2 8H5zM7 15C2 15 2 5 7 10m10 5c5 0 5-10 0-5"/>',
 dress:'<path d="m9 3-5 3-2 5 5 2v8h10v-8l5-2-2-5-5-3-3 4z"/>',
 pets:'<circle cx="7" cy="8" r="2.5"/><circle cx="17" cy="8" r="2.5"/><circle cx="3.5" cy="13" r="2"/><circle cx="20.5" cy="13" r="2"/><path d="M6 19c0-7 12-7 12 0 0 3-12 3-12 0z"/>',
 'drive-home':'<path d="M6 18a5 5 0 0 1-1-10 7 7 0 0 1 13-1 5 5 0 0 1 1 11z"/>',
 'drive-auth':'<circle cx="8" cy="8" r="5"/><path d="m12 12 9 9m-5-5 3-3m-6 0 3-3"/>',
 overview:'<path d="M3 4h18v16H3zM7 8h10m-10 4h10m-10 4h7"/>',
 growth:'<path d="M12 21V9m0 7C5 16 3 11 4 7c5 0 8 4 8 9m0-4c0-6 4-9 8-8 0 5-3 8-8 8"/>',
 statistics:'<path d="M4 20V4m0 16h16M8 17v-5m5 5V8m5 9V5"/>'
};
Object.assign(icons,{
 identity:icons.account,about:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',contact:'<path d="M3 5h18v14H3zM3 5l9 8 9-8"/>',rights:icons.security,
 theme:'<circle cx="12" cy="12" r="9"/><path d="M8 9h.01M12 6h.01M16 9h.01M7 14h.01"/>',
 language:'<path d="M3 5h12M9 3v2M5 5c0 7 6 11 10 12M13 5c0 6-4 10-9 14M14 21l4-10 4 10"/>',
 time:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 3"/>',
 guide:'<path d="M3 4h8v16H3zM13 4h8v16h-8z"/>',share:'<path d="M12 15V3m-4 4 4-4 4 4M8 10H5v11h14V10h-3"/>',
 install:'<path d="M12 15V3m-4 4 4-4 4 4M8 10H5v11h14V10h-3"/>',pet:icons.pets
});

const node=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!=null)el.textContent=text;return el};
function en(){return (document.documentElement.dataset.goldyUserLanguage||localStorage.getItem('goldy.english.interface-language'))==='en'}
const t=(z,e)=>en()?e:z;const L=t;const label=row=>row[en()?2:1];
const profileAction=(route)=>{if(!window.GoldyPersonalCenter)return false;return route};
const rows=groupRows.map(([id,z,e])=>[id,z,e,'']);
let current='training', sub='overview', shell, rail, content, grid, gridAnchor, originalStats, originalTools, profile, sourceLinks, frameObserver, frameResize, frameGeneration=0,inlineCleanup=null,renderEpoch=0,accountMode='account',secondary=null,frameDriveCleanup=null;
const params=new URLSearchParams(location.search);try{const saved=sessionStorage.getItem('goldy.english.my.group.v1');if(groupRows.some(g=>g[0]===saved))current=saved}catch{}if(groupRows.some(g=>g[0]===params.get('group')))current=params.get('group');
const group=()=>groupRows.find(g=>g[0]===current)||groupRows[0];
function selected(){return group()[3].find(r=>r[0]===sub)||group()[3][0]}
function btn(host,z,e,fn){if(typeof e==='function'){fn=e;e=z}const b=node('button','english-my-action',t(z,e));b.type='button';b.onclick=fn;host.append(b);return b}
function para(host,z,e){host.append(node('p','english-my-note',t(z,e)))}
function title(host,z,e){host.append(node('h3','english-my-heading',t(z,e)))}
function link(host,z,e,url){const a=node('a','english-my-action',t(z,e));a.href=url;host.append(a);return a}
function clickExisting(id){const el=document.getElementById(id);if(el){el.click();return true}return false}
function actionsForProfile(){return {account:()=>clickExisting('goldy-global-account-trigger'),theme:()=>clickExisting('goldy-global-settings-trigger'),language:()=>window.GoldyOnboarding?.chooseLanguage?.(),share:()=>clickExisting('goldy-header-share'),install:()=>window.GoldyOnboarding?.openGuide?.(),openDrive:()=>openSub('drive','drive-home')}}
function syncState(){return window.GoldyLearningSync?.state?.()||'unavailable'}
function syncLabel(){const names={guest:['未登录 · 本机学习记录','Guest · local learning records'],connecting:['正在连接','Connecting'],synced:['已同步','Synced'],offline:['离线 · 等待网络','Offline · awaiting network'],error:['同步异常','Sync error'],'config-error':['同步配置异常','Sync unavailable'],'local-error':['本机存储异常','Local storage error'],unavailable:['同步服务未就绪','Sync service unavailable']};return t(...(names[syncState()]||['同步状态待核验','Sync state unverified']))}
function hideProfile(){profile=null;inlineCleanup?.();inlineCleanup=null;renderEpoch++}
function waitInline(test,fn){const epoch=renderEpoch;let n=0;const run=()=>{if(epoch!==renderEpoch)return;if(test()){fn();return}if(++n<60)setTimeout(run,100);else para(content,'组件加载失败，请刷新后重试。','Module failed to load. Refresh and try again.')};run()}
function openSub(g,id){current=g;sub=id;render();rail.scrollLeft=0;const track=document.querySelector('#goldy-home-orbit .go-track'),cards=track&&[...track.querySelectorAll('[data-mode='+g+']')];if(cards?.length){const slot=cards[Math.floor(cards.length/2)].parentElement;track.scrollTo({left:slot.offsetLeft+(slot.offsetWidth-track.clientWidth)/2,behavior:'instant'})}}
function mountGallery(row){waitInline(()=>typeof window.GoldyCalDress?.memoryMountChoices==='function',()=>{const draw=()=>{content.replaceChildren();window.GoldyCalDress.memoryMountChoices(content,row[0],en()?'en':'zh',draw)};draw()})}
function settingStatus(host){const info=node('p','mt-meta','');info.setAttribute('role','status');host.append(info);return info}
function renderGuide(host){const target=node('section','memory-setting-guide');host.append(target);
 const mount=()=>{target.replaceChildren();const ok=window.GoldyOnboarding?.profile?.mountInstall?.(target,()=>openSub('settings','theme'));if(!ok){target.append(node('p','mt-meta',L('安装指引暂未就绪，请刷新后重试。','Installation guide unavailable. Please refresh.')));btn(target,L('重试','Retry'),mount)}};
 waitInline(()=>typeof window.GoldyOnboarding?.profile?.mountInstall==='function',()=>{mount();inlineCleanup=()=>window.GoldyOnboarding?.profile?.unmountInstall?.()});
}
function renderMemoryThemes(host,o){
 const p=o?.profile,all=p?.getThemes?.()||[];
 if(!all.length){host.append(node('p','mt-meta',L('主题组件正在加载，请稍后重试。','Theme component is loading. Try again.')));return}
 const grid=node('div','memory-theme-grid'),cards=[];grid.setAttribute('role','group');grid.setAttribute('aria-label',L('主题色板','Theme palettes'));host.append(grid);
 for(const [key,z,e,base,ink,edge,soft,mid] of all){
  const card=node('button','memory-theme-choice');card.type='button';card.dataset.theme=key;card.setAttribute('aria-pressed',String(p.getTheme?.()===key));
  const miniature=node('span','memory-theme-mini');for(const [k,v] of Object.entries({base,ink,edge,soft,mid}))miniature.style.setProperty('--preview-'+k,v);
  miniature.setAttribute('aria-hidden','true');miniature.append(node('span','mini-top'),node('span','mini-body'),node('span','mini-nav'));
  const colors=node('span','memory-theme-swatches');colors.setAttribute('aria-hidden','true');for(const color of [base,ink,edge,soft,mid]){const swatch=node('i');swatch.style.backgroundColor=color;colors.append(swatch)}
  card.append(miniature,colors,node('span','memory-theme-label',key==='gold'?L('月光暖金','Moonlight Gold'):L(z,e)));cards.push(card);grid.append(card);
  card.onclick=()=>{o?.setTheme?.(key);for(const c of cards)c.setAttribute('aria-pressed',String(p.getTheme?.()===c.dataset.theme));window.dispatchEvent(new Event('goldy:english-my-layout'))};
 }
}
const APPLE_SHARE_PATH='<path d="M12 15V3m-4 4 4-4 4 4M8 10H5v11h14V10h-3"/>';
function memoryShareIcon(b){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.7');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('aria-hidden','true');svg.innerHTML=APPLE_SHARE_PATH;b.prepend(svg);return b}
function renderAccountLocal(host,o){const u=window.GoldyAccount?.state?.(),signed=!!u?.uid;const card=node('div','memory-local-account');if(signed){const name=u.displayName||u.email||'Goldy Account';card.append(node('strong','',name));if(u.email&&u.email!==name)card.append(node('p','',u.email));card.append(node('p','mt-meta',u.emailVerified?L('邮箱已验证','Email verified'):L('邮箱尚未验证','Email not verified')))}else card.append(node('p','',L('尚未登录 Goldy Account','Not signed in to Goldy Account')));host.append(card);btn(host,signed?L('管理账户','Manage account'):L('登录账户','Sign in'),()=>window.EnglishPreferences?window.EnglishPreferences('me'):window.GoldyOnboarding?.openAccount?.());}
function renderShareLocal(host){const url=window.GoldyOnboarding?.profile?.getShareUrl?.()||new URL('./',location.href).href;const msg=node('p','mt-meta',url);host.append(msg);const actions=node('div','memory-binding-actions');host.append(actions);memoryShareIcon(btn(actions,L('分享应用','Share app'),async()=>{try{if(navigator.share)await navigator.share({title:L('AI英语','Goldy AI English'),url});else{await navigator.clipboard.writeText(url);msg.textContent=L('已复制链接','Link copied')}}catch(e){if(e.name!=='AbortError')msg.textContent=L('请长按复制网址：','Press and hold to copy: ')+url}}));btn(actions,L('复制链接','Copy link'),async()=>{try{await navigator.clipboard.writeText(url);msg.textContent=L('已复制链接','Link copied')}catch{msg.textContent=url}});memoryShareIcon(btn(actions,L('添加到主屏幕','Add to Home Screen'),()=>openSub('settings','guide')))}
function renderGeminiBinding(host){
 const box=node('section','memory-gemini-binding');host.append(box);const api=window.GoldyGeminiAuth;
 if(typeof api?.mount!=='function'){box.textContent=L('密钥绑定组件未加载，请刷新本页。','Binding component not loaded. Refresh this page.');return}
 const release=api.mount(box,{language:()=>L('zh','en'),onLogin:()=>window.EnglishPreferences?window.EnglishPreferences('me'):window.GoldyOnboarding?.openAccount?.()});
 // Keep the canonical form, submit callback, consent, account guard and status handling.
 const form=box.querySelector('form'),bind=form?.querySelector('button[type=submit]'),retry=[...box.children].find(n=>n.tagName==='BUTTON'&&n.textContent===L('刷新绑定状态','Refresh binding')),unbind=[...box.children].find(n=>n.tagName==='BUTTON'&&n.textContent===L('解除绑定','Unbind'));
 if(form&&bind&&retry&&unbind){const row=node('div','memory-binding-actions'),linkedRow=node('div','memory-binding-actions');linkedRow.hidden=true;form.append(row);row.append(bind,retry);box.insertBefore(linkedRow,unbind);linkedRow.append(unbind);const adjust=()=>{if(form.hidden){linkedRow.hidden=false;if(retry.parentNode!==linkedRow)linkedRow.append(retry)}else{linkedRow.hidden=true;if(retry.parentNode!==row)row.append(retry)}};const observer=new MutationObserver(adjust);observer.observe(form,{attributes:true,attributeFilter:['hidden']});adjust();inlineCleanup=()=>{observer.disconnect();release?.()};return}
 if(typeof release==='function')inlineCleanup=release;
}

function cleanupFrame(){frameDriveCleanup?.();frameDriveCleanup=null;frameGeneration++;frameObserver?.disconnect();frameResize?.disconnect();frameObserver=frameResize=null}
function verifiedDriveUid(){try{const u=window.GoldyAccount?.state?.();return window.GoldyAccount?.diagnostics?.().ready===true&&u?.emailVerified===true&&u.uid?u.uid:null}catch{return null}}
function driveEntry(row){return row[0].startsWith('drive-')||row[0]==='drive'}
function renderDriveSignIn(){const section=node('section','memory-inline-setting');section.append(node('h3','',L('个人云盘授权','Personal Drive authorization')),node('p','mt-meta',L('请先在 AI英语登录并验证 Goldy Account。同一账户核验之前不会读取云盘。','Sign in and verify Goldy Account in AI English first. No Drive data is read until both accounts match.')));btn(section,'登录账户','Sign in',()=>window.EnglishPreferences?window.EnglishPreferences('me'):window.GoldyOnboarding?.openAccount?.());content.append(section)}
function sourceURL(row){if(driveEntry(row))return '/english/drive-embed.html?goldyEnglishEmbed='+(row[0]==='drive-home'?'cloud':'auth')+'&goldy-rev=20261226-1357';if(row[0]==='classroom')return sourceLinks?.classroomHref?.()||row[3];if(row[0]==='practice')return sourceLinks?.practiceHref?.()||'sentence-game.html';return row[3]}
/* Same-origin modules are rendered in the lower content region, not simulated. Only their duplicate common chrome is suppressed. Contextual learning buttons and account dialogs remain intact. */
function moduleFrame(row,driveSafe=false){const driveOwner=driveEntry(row)?verifiedDriveUid():null;if(driveEntry(row)&&!driveOwner){renderDriveSignIn();return}if(driveOwner&&!driveSafe){const epoch=frameGeneration,notice=node('p','mt-meta',L('正在核对安全云盘入口…','Checking secure Drive entry…'));notice.setAttribute('role','status');content.append(notice);(async()=>{try{if(navigator.onLine===false||!navigator.serviceWorker||await navigator.serviceWorker.getRegistration(new URL('/english/drive-embed.html',location.origin)))throw Error('Projection route controlled or offline');if(epoch!==frameGeneration||verifiedDriveUid()!==driveOwner||selected()[0]!==row[0]||!notice.isConnected)return;notice.remove();moduleFrame(row,true)}catch{if(epoch!==frameGeneration||!notice.isConnected)return;notice.textContent=L('暂时无法确认安全云盘入口，未读取云盘。请联网后重新打开，或使用正式云盘应用。','Secure Drive entry cannot be verified; no Drive data read. Reopen online or use the official Drive app.');link(content,'打开 AI云盘','Open AI Drive','/drive/')}})();return}const href=sourceURL(row);if(!href)return; const u=new URL(href,location.href);if(u.origin!==location.origin)return;
 const generation=++frameGeneration, container=node('section','english-my-frame-wrap');const frame=node('iframe','english-my-frame');frame.title=label(row);frame.setAttribute('allow','microphone; camera');frame.setAttribute('loading','eager');frame.src=u.href;frame.dataset.module=row[0];const training=row[0]==='overview'&&current==='training',learning=current==='learning';if(learning){frame.dataset.englishLearningEmbed='1';frame.style.height='0px';frame.style.visibility='hidden'}if(training){frame.style.height='0px';frame.style.visibility='hidden'}let driveStatus=null;if(driveOwner){frame.dataset.englishDrive='1';frame.dataset.englishDriveOwner=driveOwner;frame.style.height='0px';frame.style.visibility='hidden';driveStatus=node('p','mt-meta',L('正在核对统一账户…','Verifying the same Goldy Account…'));driveStatus.setAttribute('role','status');container.append(driveStatus)}
 container.append(frame);content.append(container);
 function fit(){if(generation!==frameGeneration||!frame.isConnected)return;if(frame.dataset.englishDrive){try{const d=frame.contentDocument,child=frame.contentWindow.GoldyAccount?.state?.(),gate=d.body?.dataset.englishDriveGate;if(verifiedDriveUid()!==driveOwner||gate==='blocked'||gate==='verified'&&(!child?.emailVerified||child.uid!==driveOwner)){frame.style.visibility='hidden';frame.style.height='0px';driveStatus.hidden=false;driveStatus.textContent=L('账户核验未通过，未读取云盘。请核对同一 Goldy Account 后重新打开。','Accounts do not match. No Drive data read. Verify the same account and reopen.');return}if(gate!=='verified'||frame.contentWindow.GoldyEnglishDriveEmbedGuard?.valid()!==true)return;const app=d.querySelector('#app');if(app?.children.length){const r=app.getBoundingClientRect(),h=Math.ceil(Math.max(r.bottom,app.scrollHeight+r.top,d.body.getBoundingClientRect().bottom));if(h>0){if(frame.style.height!==h+'px')frame.style.height=h+'px';frame.style.visibility='visible';driveStatus.hidden=true}}}catch{driveStatus.hidden=false;driveStatus.textContent=L('云盘组件暂未就绪，请重新打开。','Drive component unavailable. Reopen this page.')}return}if(generation!==frameGeneration||!frame.isConnected)return;try{const d=frame.contentDocument;if(!d?.body)return;if(learning){if(!d.documentElement.hasAttribute('data-goldy-english-learning-embed'))return;const main=d.querySelector('#root,#match-game,[data-goldy-study-content],main');if(!main||!main.children.length)return;const r=main.getBoundingClientRect(),base=Math.max(Math.max(main.scrollHeight,r.height)+Math.max(0,r.top),d.body.getBoundingClientRect().bottom,d.documentElement.getBoundingClientRect().bottom),scroll=d.scrollingElement.scrollHeight,h=Math.ceil(Math.max(base,scroll>frame.contentWindow.innerHeight&&scroll<=base+128?scroll:0));if(h>0){if(frame.style.height!==h+'px')frame.style.height=h+'px';frame.style.visibility='visible'}return}const isTraining=d.documentElement.hasAttribute('data-goldy-training-embed');if(isTraining){const app=d.getElementById('app');if(app){const h=Math.ceil(Math.max(app.scrollHeight,app.getBoundingClientRect().height));if(training&&h>0&&app.children.length){if(frame.style.height!==h+'px')frame.style.height=h+'px';frame.style.visibility='visible'}}}else frame.style.height='min(74dvh, 760px)'}catch{}}
 function bindDrive(){if(generation!==frameGeneration||!frame.isConnected)return;const d=frame.contentDocument,app=d?.getElementById('app');if(app){frameObserver?.disconnect();frameResize?.disconnect();frameResize=new ResizeObserver(()=>requestAnimationFrame(fit));frameResize.observe(app);frameObserver=new MutationObserver(()=>requestAnimationFrame(fit));frameObserver.observe(d.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-english-drive-gate']})}else{driveStatus.textContent=L('云盘安全组件暂未部署，未连接。','Secure Drive component not deployed. Not connected.')}fit()}
 if(driveOwner){const onReady=e=>{if(e.origin===location.origin&&e.source===frame.contentWindow&&e.data?.type==='goldy:english-drive-embed-ready')bindDrive()};window.addEventListener('message',onReady);frameDriveCleanup=()=>window.removeEventListener('message',onReady)}
 frame.addEventListener('load',()=>{if(generation!==frameGeneration||!frame.isConnected)return;frameObserver?.disconnect();frameResize?.disconnect();try{
   const d=frame.contentDocument;if(!d?.body||frame.contentWindow.location.origin!==location.origin)return;if(frame.dataset.englishDrive){bindDrive();return}
   if(learning&&!d.documentElement.hasAttribute('data-goldy-english-learning-embed')){const target=new URL(frame.contentWindow.location.href);if(target.origin===location.origin&&target.pathname.startsWith('/english/')&&target.pathname!==u.pathname){location.assign(target.href);return}}
   if(row[0]==='overview'&&!d.documentElement.hasAttribute('data-goldy-training-embed')){const target=new URL(frame.contentWindow.location.href);if(target.origin===location.origin&&target.pathname.startsWith('/english/')&&target.pathname!==u.pathname){location.assign(target.href);return}}
   const st=d.createElement('style');st.textContent='#goldy-nav,#goldy-english-nav,#v62-game-nav,[data-goldy-main-nav],.goldy-nav-space{display:none!important}'+(current==='learning'?'#goldy-onboarding,[data-goldy-header-anchor],.goldy-header-controls{display:none!important}':'');d.head.append(st);
   frameResize=new ResizeObserver(training||learning?()=>requestAnimationFrame(fit):fit);frameResize.observe(learning?d.querySelector('#root,#match-game,[data-goldy-study-content],main')||d.body:d.getElementById('app')||d.body);
   frameObserver=new MutationObserver(learning?()=>requestAnimationFrame(fit):fit);frameObserver.observe(d.body,{childList:true,subtree:true});fit()
 }catch{}});
 if(training){
  const ready=()=>{if(generation!==frameGeneration||!frame.isConnected)return;try{const d=frame.contentDocument;if(d?.documentElement.hasAttribute('data-goldy-training-embed')&&d.getElementById('app')?.children.length){fit();return}if(d?.readyState==='complete'&&d.URL!=='about:blank')return}catch{return}requestAnimationFrame(ready)};
  requestAnimationFrame(ready)
 }
}
function renderProfile(route){if(!window.GoldyPersonalCenter){waitInline(()=>!!window.GoldyPersonalCenter,()=>renderProfile(route));return}
 const section=node('section','memory-inline-setting');section.append(node('h3','',label(selected())));content.append(section);const host=node('div','english-my-profile memory-privacy-content');section.append(host);
 profile=window.GoldyPersonalCenter.mount(host,{app:'english',layout:'website',lang:()=>en()?'en':'zh',user:()=>window.GoldyAccount?.state?.(),brand:()=>t('AI英语','Goldy AI English'),officialStatus:syncLabel,actions:actionsForProfile()});profile.open(route)}
function exportBackup(host=content){try{const backup=window.GoldyLearningSync.exportOwnedLearningBackup();const blob=new Blob([JSON.stringify(backup,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='Goldy-English-Learning-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);para(host,'学习记录已生成本地备份文件。','A local learning backup file was generated.')}catch{para(host,'请先登录并确认本人英语同步账户后再导出。','Sign into the verified current English learning account before exporting.')}}
function statusModule(){title(content,'英语学习记录','English learning records');const p=node('p','english-my-sync-status',syncLabel());p.setAttribute('role','status');content.append(p);para(content,'既有 Goldy Account 学习同步保持不变；只显示真实连接状态。','Existing Goldy Account learning sync is unchanged. This is its actual connection state.');btn(content,'管理账户','Manage account',()=>clickExisting('goldy-global-account-trigger'))}

const ENGLISH_RELEASE='20261227-1941';
function englishFreshUpdateUrl(base,now){const u=new URL('index.html',base);u.searchParams.set('view','me');u.searchParams.set('group','account');u.searchParams.set('release-check',String(now));return u}
function readFullscreenEvidence(){
 const round=n=>Number.isFinite(n)?String(Math.round(n*10)/10):'—', dims=(w,h)=>round(w)+'×'+round(h);
 const meta=name=>document.querySelector('meta[name="'+name+'"]')?.content||'—';
 const ua=navigator.userAgent||'',ios=ua.match(/(?:iPhone|iPad|iPod).*?OS ([\d_]+)/i),android=ua.match(/Android ([\d.]+)/i);
 const os=ios?'iOS/iPadOS '+ios[1].replace(/_/g,'.'):/Macintosh/.test(ua)&&navigator.maxTouchPoints>1?'iPadOS (version —)':android?'Android '+android[1]:'Other / —';
 const mode=['standalone','fullscreen','minimal-ui','browser'].find(x=>matchMedia('(display-mode: '+x+')').matches)||'—';
 const vv=window.visualViewport,root=document.documentElement,body=document.body,frame=document.querySelector('.english-my-frame');
 const probe=document.createElement('div');probe.setAttribute('aria-hidden','true');probe.style.cssText='position:fixed;top:0;left:0;width:0;height:0;box-sizing:content-box;visibility:hidden;pointer-events:none;overflow:hidden;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
 let insets='—';try{body.append(probe);const c=getComputedStyle(probe);insets=[c.paddingTop,c.paddingRight,c.paddingBottom,c.paddingLeft].join(' / ')}finally{probe.remove()}
 const describe=(label,n)=>{if(!n)return label+': —';const r=n.getBoundingClientRect(),c=getComputedStyle(n);return label+': '+dims(r.width,r.height)+' @ '+round(r.x)+','+round(r.y)+' | scroll '+round(n.scrollTop)+'/'+round(Math.max(0,n.scrollHeight-n.clientHeight))+' '+c.overflowY+' '+c.position};
 const rc=getComputedStyle(root),bc=getComputedStyle(body);let scene='—';try{const m=rc.backgroundImage.match(/url\(["']?([^"'()]+)["']?\)/);if(m)scene=decodeURIComponent(new URL(m[1],location.href).pathname.split('/').pop())}catch{}
 return ['Goldy AI English '+ENGLISH_RELEASE,'OS: '+os,'standalone: '+(typeof navigator.standalone==='boolean'?String(navigator.standalone):'—')+' | display: '+mode,'screen: '+dims(screen.width,screen.height)+' | inner: '+dims(innerWidth,innerHeight),'VV: '+(vv?dims(vv.width,vv.height)+' @ '+round(vv.offsetLeft)+','+round(vv.offsetTop)+' scale '+round(vv.scale):'—'),'safe top/right/bottom/left: '+insets,'viewport: '+meta('viewport'),'Apple capable: '+meta('apple-mobile-web-app-capable')+' | bar: '+meta('apple-mobile-web-app-status-bar-style'),'theme-color: '+meta('theme-color'),'window scroll: '+round(window.scrollX)+','+round(window.scrollY),describe('html',root),describe('body',body),describe('main',document.querySelector('main')),describe('iframe',frame),'scene: '+scene+' | '+rc.backgroundAttachment+' / '+rc.backgroundSize,'canvas: '+rc.backgroundColor+' | body: '+bc.backgroundColor].join('\n');
}
function renderFullscreenDiagnostics(host,actions=host){
 const panel=node('div','memory-fullscreen-diagnostics');panel.hidden=true;const toggle=btn(actions,L('全屏诊断','Fullscreen diagnostics'),()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)refresh()});toggle.setAttribute('aria-expanded','false');
 const note=node('p','mt-meta',L('仅显示技术指标，无账号或学习内容，不上传；网页不能读取原生状态栏像素。','Technical readings only, no account or learning data and no upload. Web pages cannot read native status-bar pixels.'));
 const report=node('pre','','');report.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;font:11px/1.32 ui-monospace,monospace;margin:8px 0;padding:8px;border:1px solid var(--ga-edge);border-radius:8px';report.setAttribute('aria-live','polite');
 const controls=node('div','memory-binding-actions'),status=node('p','mt-meta','');status.setAttribute('role','status');
 function refresh(){report.textContent=readFullscreenEvidence();status.textContent=''}
 btn(controls,L('重新读取','Refresh readings'),refresh);btn(controls,L('复制诊断','Copy diagnostics'),async()=>{try{await navigator.clipboard.writeText(report.textContent);status.textContent=L('诊断已复制','Diagnostics copied')}catch{try{const range=document.createRange();range.selectNodeContents(report);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range)}catch{}status.textContent=L('请手动长按复制上方文字','Please copy the text above manually')}});
 panel.append(note,report,controls,status);host.append(panel)
}
function renderAboutLocal(host){
 host.append(node('strong','',L('AI英语','Goldy AI English')),node('p','',L('英语课程、训练及学习记录。','English lessons, training and learning records.')),node('p','mt-meta',L('当前版本：','Current version: ')+ENGLISH_RELEASE));
 const status=settingStatus(host),actions=node('div','memory-binding-actions memory-about-actions');host.append(actions);let onlineVersion=null,checking=false;
 const update=btn(actions,L('立即更新','Update now'),()=>{
  if(!onlineVersion||onlineVersion<=ENGLISH_RELEASE)return;
  if(!location.pathname.endsWith('/index.html')&&!location.pathname.endsWith('/english/')){status.textContent=L('请先完成正在进行的编辑或同步并确认草稿已保存，再更新。','Finish editing or syncing and confirm the draft is saved before updating.');return}
  // This is an explicit user action. The unique query bypasses every released Memory SW navigation allowlist.
  location.replace(englishFreshUpdateUrl(location.href,Date.now()).href)
 });
 update.disabled=true;
 async function checkUpdate(){
  if(checking)return;checking=true;onlineVersion=null;update.disabled=true;status.textContent=L('正在检查…','Checking…');
  try{const res=await fetch(englishFreshUpdateUrl(location.href,Date.now()),{cache:'no-store'});if(!res.ok)throw Error('unavailable');
   const doc=new DOMParser().parseFromString(await res.text(),'text/html'),version=doc.querySelector('script[data-app="english"][data-version]')?.dataset.version;
   if(!/^\d{8}-\d{4}$/.test(version||''))throw Error('missing version');onlineVersion=version;
   status.textContent=L('线上版本：','Online version: ')+version+(version===ENGLISH_RELEASE?L('（已是最新）',' (up to date)'):version>ENGLISH_RELEASE?L('（有新版本）',' (update available)'):L('（线上版本较旧）',' (online version is older)'));update.disabled=version<=ENGLISH_RELEASE;
  }catch{status.textContent=L('无法确认线上版本，请稍后重试。','Could not verify online version. Try again.')}finally{checking=false}
 }
 btn(actions,L('检查更新','Check updates'),checkUpdate);
 renderFullscreenDiagnostics(host,actions)
}
function renderContactLocal(host){const email='goldyyangapps@gmail.com';host.append(node('p','',L('意见建议及问题反馈','Suggestions and issue feedback')),node('p','',email));const msg=settingStatus(host);btn(host,L('复制联系邮箱','Copy email address'),async()=>{try{await navigator.clipboard.writeText(email);msg.textContent=L('已复制邮箱','Email copied')}catch{msg.textContent=email}})}

function renderLocal(row){
 const id=row[0],o=window.GoldyOnboarding;
 if(current==='angel'){mountGallery(row);return}
 if(current==='security'&&(id==='privacy'||id==='cache')){renderProfile(id==='privacy'?'security':'cache');return}
 const section=node('section','memory-inline-setting');section.append(node('h3','',label(row)));content.append(section);
 if(current==='account'){
  if(id==='identity'){renderAccountLocal(section,o);return}
  if(id==='about'){renderAboutLocal(section);return}
  if(id==='share'){renderShareLocal(section);return}
  if(id==='contact'){renderContactLocal(section);return}
  if(id==='rights'){section.append(node('strong','',L('AI英语 · 知识产权','Goldy AI English · Intellectual property')),node('p','',L('请尊重他人的版权和隐私，仅上传您有权使用的内容。','Respect copyright and privacy. Upload only content you have permission to use.')));link(section,L('完整知识产权保护声明','Full intellectual property statement'),L('完整知识产权保护声明','Full intellectual property statement'),'/ip/?app=english&lang='+(en()?'en':'zh'));renderContactLocal(section);return}
 }
 if(current==='ai'){
  if(id==='gemini'){waitInline(()=>typeof window.GoldyGeminiAuth?.mount==='function',()=>renderGeminiBinding(section));return}
  if(id==='gem'){section.append(node('p','mt-meta',L('在聊天顶部点击魔法蛋切换 Gemini 或 Gem。','Tap the magic egg at the top of chat to choose Gemini or Gem.')));link(section,'打开 Gem','Open Gem','english-gem.html?v='+ENGLISH_RELEASE);return}
  if(id==='voice'){para(section,'点话筒直接录音，再点结束并在本机转成文字；直接点发送可完成录音、转写并发送文字。录音不上传，首次需要下载约41MB本机模型及运行库，后续复用缓存。系统麦克风权限由设备管理；朗读由顶部喇叭控制。','Tap the microphone to record, then tap again to transcribe locally. Tap Send to finish and send the text. Audio is not uploaded; first use downloads a local model and runtime (~41 MB), cached for reuse. Device microphone permission is system-managed; the chat speaker controls read-aloud.');return}
  if(id==='local'){para(section,'Gem 本地模式使用现有英语规则练习，不自动切换至 Gemini；通用本地模型尚未配置时会明确提示。','Gem Local uses existing English practice rules. It never switches automatically to Gemini; a missing general local model is reported explicitly.');link(section,'打开 Gem','Open Gem','english-gem.html?v='+ENGLISH_RELEASE);return}
 }
 if(current==='security'&&id==='lock'){para(section,'AI英语尚未接入独立的应用锁屏功能。请使用设备系统的锁屏与解锁保护；现有账号及数据设置保持不变。','English has no connected app-specific screen lock yet. Use your device lock and unlock protection; account and data settings are unchanged.');return}
 if(current==='settings'){
  if(id==='theme'){waitInline(()=>!!window.GoldyOnboarding?.profile?.getThemes,()=>renderMemoryThemes(section,window.GoldyOnboarding));return}
  if(id==='language'){for(const [key,z] of [['zh','简体中文'],['en','English']])btn(section,z,()=>window.GoldyOnboarding?.setLanguage?.(key));return}
  if(id==='time'){section.append(node('p','mt-meta',L('英语学习记录沿用设备本地时间。记忆的时间分类规则不适用于英语课程。','English learning records use device-local time. Memory time classification does not apply to English lessons.')));section.append(node('p','mt-meta',Intl.DateTimeFormat().resolvedOptions().timeZone));return}
  if(id==='guide'||id==='install'){renderGuide(section);return}
  if(id==='voice'){waitInline(()=>typeof window.WMGlobalSettings?.speedControlMarkup==='function',()=>{const host=node('div','english-my-speed');host.innerHTML=window.WMGlobalSettings.speedControlMarkup();section.append(host)});return}
  if(id==='shortcuts'){grid.hidden=false;grid.style.removeProperty('display');grid.dataset.englishMyGrid='true';section.append(grid);return}
 }
 if(current==='backup'){
  if(id==='targets'){section.remove();renderProfile('security');const actions=node('div','memory-binding-actions');content.append(actions);btn(actions,'管理账户','Manage account',()=>window.EnglishPreferences?window.EnglishPreferences('me'):window.GoldyOnboarding?.openAccount?.());btn(actions,'下载学习记录备份','Download learning backup',()=>exportBackup(content));return}
  const status=node('p','english-my-sync-status',syncLabel());status.setAttribute('role','status');section.append(status);
  const local=node('label','memory-target'),locked=node('input');locked.type='checkbox';locked.checked=true;locked.disabled=true;local.append(locked,node('span','',L('本机（必保留）','Local device (always retained)')));section.append(local);
  para(section,'本机与已有官方学习同步保持不变。个人云盘用于管理个人文件，不存储英语应用数据。','Existing local and official learning sync remains unchanged. Personal Drive manages personal files, not English application data.');
  if(id==='migration')para(section,'登录同一个已验证的 Goldy Account，可由现有学习同步服务恢复可用记录；旧测试记录不会被导入。','Sign in to the same verified Goldy Account to restore available records via existing learning sync; old test records are not imported.');
  const actions=node('div','memory-binding-actions');section.append(actions);btn(actions,'管理账户','Manage account',()=>window.EnglishPreferences?window.EnglishPreferences('me'):window.GoldyOnboarding?.openAccount?.());btn(actions,'下载学习记录备份','Download learning backup',()=>exportBackup(section));return;
 }
 para(section,'该入口暂未接通。','This feature is not yet connected.')
}

function render(keepModule=false){if(!shell)return;const driveFrame=current==='drive'&&[...content.querySelectorAll('iframe[data-english-drive]')].find(f=>verifiedDriveUid()===f.dataset.englishDriveOwner&&f.contentWindow.GoldyEnglishDriveEmbedGuard?.valid()===true);if(!keepModule&&!driveFrame){cleanupFrame();hideProfile();if(grid?.dataset.englishMyGrid){delete grid.dataset.englishMyGrid;gridAnchor.after(grid);grid.hidden=true;grid.style.setProperty('display','none','important')}}
 shell.dataset.primary=current;secondary.render();

 const row=selected();content.dataset.module=row[0];if(driveFrame){driveFrame.dataset.module=row[0];driveFrame.title=label(row);driveFrame.contentWindow.postMessage({type:'goldy:english-drive-view',view:row[0]==='drive-auth'?'auth':'cloud'},location.origin);window.dispatchEvent(new Event('goldy:english-my-layout'));return}if(!keepModule){content.replaceChildren();if(row[3]||row[0]==='practice'){moduleFrame(row)}else renderLocal(row)}else {const f=content.querySelector('iframe');if(f)f.title=label(row);const l=content.querySelector('.english-my-module-actions a');if(l)l.textContent=t('全屏打开','Open full screen')}window.dispatchEvent(new Event('goldy:english-my-layout'))
}
function open(id){if(!groupRows.some(g=>g[0]===id))return false;if(current===id&&shell?.dataset.ready)return true;current=id;try{sessionStorage.setItem('goldy.english.my.group.v1',id)}catch{}sub=group()[3][0][0];if(shell){shell.dataset.ready='yes';render();rail.scrollLeft=0}return true}
function bindTrainingViewport(){
 const stage=document.getElementById('home-stage'),anchor=stage?.querySelector(':scope > [data-goldy-header-anchor]');if(!stage||!anchor)return;
 const sync=()=>{const inset=Math.max(0,Math.ceil(anchor.getBoundingClientRect().bottom-stage.getBoundingClientRect().top));const value=inset+'px';if(stage.style.getPropertyValue('--english-training-header-inset')!==value)stage.style.setProperty('--english-training-header-inset',value)};
 const observer=new ResizeObserver(sync);observer.observe(anchor);observer.observe(stage);window.addEventListener('resize',sync);window.addEventListener('pageshow',sync);sync()
}
function bindRailSwipe(bar){
 let start=null,block=0;
 const reset=()=>{start=null};
 bar.addEventListener('touchstart',e=>{
   reset();block=0;
   if(e.touches.length!==1||bar.hasAttribute('data-goldy-editing'))return;
   const p=e.touches[0];start={x:p.clientX,y:p.clientY,left:bar.scrollLeft};
 },{passive:true});
 bar.addEventListener('touchmove',e=>{
   if(!start||e.touches.length!==1||bar.hasAttribute('data-goldy-editing'))return reset();
   const p=e.touches[0],dx=p.clientX-start.x,dy=p.clientY-start.y;
   if(!start.pan){
    if(Math.max(Math.abs(dx),Math.abs(dy))<8)return;
    if(Math.abs(dy)>=Math.abs(dx))return reset();
    start.pan=true;
   }
   if(e.cancelable)e.preventDefault();
   bar.scrollLeft=start.left-dx;block=Date.now()+350;
 },{passive:false});
 for(const name of ['touchend','touchcancel'])bar.addEventListener(name,reset,{passive:true});
 bar.addEventListener('click',e=>{if(e.detail&&Date.now()<block){e.preventDefault();e.stopImmediatePropagation()}},true)
}
function mount(home,oldGrid,helpers){if(shell)return;sourceLinks=helpers;grid=oldGrid;gridAnchor=document.createComment('original shortcut grid position');grid.before(gridAnchor);grid.hidden=true;grid.style.setProperty('display','none','important');originalStats=home.querySelector('.v48-stats');originalTools=home.querySelector('.side-tools');if(originalStats){originalStats.dataset.englishMyHidden='stats';originalStats.style.setProperty('display','none','important')}if(originalTools){originalTools.dataset.englishMyHidden='tools';for(const [k,v] of [['visibility','hidden'],['opacity','0'],['pointer-events','none']])originalTools.style.setProperty(k,v,'important')}
 shell=node('section','english-my-module-stack goldy-home-card-host');rail=node('nav','english-my-sub go-menu goldy-home-skill-cards');bindRailSwipe(rail);rail.setAttribute('aria-label',t('二级菜单，左右滑动','Submenu, swipe horizontally'));content=node('div','english-my-content');shell.append(rail,content);home.append(shell);secondary=window.GoldyEnglishSecondaryMenu.mount(rail,{get preferenceOwner(){const u=window.GoldyAccount?.state?.();return u?.uid?'uid:'+u.uid:'device'},get activeGroup(){return current},get lowerRows(){return current==='training'?[]:group()[3]},get selectedSub(){return sub},get en(){return en()},select(id){sub=id},open(id){sub=id;render()},icon(row){return icons[row[0]]||'<rect x="4" y="4" width="16" height="18" rx="2"/><path d="M9 3h6v4H9zM8 12l2 2 4-4m-6 8h8"/>'}});document.documentElement.dataset.englishMy='1';bindTrainingViewport();sub=group()[3][0][0];shell.dataset.ready='yes';render();
 for(const ev of ['goldy:languagechange','goldy:brand-languagechange'])window.addEventListener(ev,()=>{if(!shell)return;const old=rail.scrollLeft;render(!!content.querySelector('iframe'));rail.scrollLeft=old});
 for(const ev of ['goldy-learning-sync-status','goldy:account-settled'])window.addEventListener(ev,()=>{const n=shell?.querySelector('.english-my-sync-status');if(n)n.textContent=syncLabel();profile?.refresh?.();if(current==='account'&&sub==='identity'&&shell?.isConnected)render();else if(ev==='goldy:account-settled'&&shell?.isConnected){if(current==='drive'||current==='backup'&&sub==='drive'){const f=content.querySelector('iframe[data-english-drive]');if(f&&verifiedDriveUid()!==f.dataset.englishDriveOwner){cleanupFrame();content.replaceChildren()}render();return}const prior=sub;secondary.render();if(prior!==sub)render()}})
}
window.GoldyEnglishMy=Object.freeze({rows,icons,manageDrive(){if(!shell||!verifiedDriveUid())return false;openSub('backup','drive');content.scrollIntoView({block:'nearest'});return true},get active(){return current},open,mount,get stack(){return shell}});
})();
