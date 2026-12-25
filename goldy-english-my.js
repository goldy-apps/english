/* English-only two-level My surface. Never mounts in another app's shared-home projection. */
(()=>{'use strict';
if(window.GoldyHomeContext||window.top!==window.self)return;
const groupRows=[
 ['learning','学习','Learning',[['classroom','课堂','Class','sentence-game.html'],['match','配对','Match','word-match.html'],['listening','听力','Listening','listening.html'],['speaking','口语','Speaking','speaking.html'],['reading','阅读','Reading','reading.html'],['writing','写作','Writing','writing.html'],['exam','考试','Exam','assessment.html']]],
 ['training','训练','Training',[['overview','训练','Training','legacy-home.html?goldyTrainingEmbed=1']]],
 ['ai','AI','AI',[['gem','Gem','Gem','english-gem.html'],['key','密钥','API key','english-gem.html?settings=gemini'],['voice','语音','Voice','english-gem.html?settings=voice']]],
 ['account','账户','Account',[['identity','账户','Account',''],['share','分享','Share',''],['install','安装','Install',''],['about','关于','About','']]],
 ['settings','设置','Settings',[['theme','主题','Theme',''],['language','语言','Language',''],['voice','语音','Voice',''],['shortcuts','快捷入口','Shortcuts',''],['scene','场景','Scenes',''],['angel-select','天使','Angels',''],['dress','装扮','Wardrobe','']]],
 ['security','安全','Security',[['privacy','隐私','Privacy',''],['cache','缓存','Cache',''],['rights','产权','Rights','']]],
 ['drive','云盘','Drive',[['drive-home','云盘','Drive',''],['drive-auth','授权','Authorization','']]],
 ['backup','备份','Backup',[['sync','同步','Sync',''],['backup-info','备份','Backup',''],['restore','恢复','Restore','']]],
 ['angel','天使之家','Angels',[['scene','场景','Scenes',''],['angel-select','天使','Angels',''],['dress','装扮','Wardrobe',''],['pets','宠物','Pets','']]]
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
 overview:'<path d="M3 4h18v16H3zM7 8h10m-10 4h10m-10 4h7"/>',
 growth:'<path d="M12 21V9m0 7C5 16 3 11 4 7c5 0 8 4 8 9m0-4c0-6 4-9 8-8 0 5-3 8-8 8"/>',
 statistics:'<path d="M4 20V4m0 16h16M8 17v-5m5 5V8m5 9V5"/>'
};
const node=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!=null)el.textContent=text;return el};
function en(){return (document.documentElement.dataset.goldyUserLanguage||localStorage.getItem('goldy.english.interface-language'))==='en'}
const t=(z,e)=>en()?e:z;const label=row=>row[en()?2:1];
const profileAction=(route)=>{if(!window.GoldyPersonalCenter)return false;return route};
const rows=groupRows.map(([id,z,e])=>[id,z,e,'']);
let current='learning', sub='classroom', shell, rail, content, grid, gridAnchor, originalStats, originalTools, profile, sourceLinks, frameObserver, frameResize, frameGeneration=0;
const params=new URLSearchParams(location.search);try{const saved=sessionStorage.getItem('goldy.english.my.group.v1');if(groupRows.some(g=>g[0]===saved))current=saved}catch{}if(groupRows.some(g=>g[0]===params.get('group')))current=params.get('group');
const group=()=>groupRows.find(g=>g[0]===current)||groupRows[0];
function selected(){return group()[3].find(r=>r[0]===sub)||group()[3][0]}
function btn(host,z,e,fn){const b=node('button','english-my-action',t(z,e));b.type='button';b.onclick=fn;host.append(b);return b}
function para(host,z,e){host.append(node('p','english-my-note',t(z,e)))}
function title(host,z,e){host.append(node('h3','english-my-heading',t(z,e)))}
function link(host,z,e,url){const a=node('a','english-my-action',t(z,e));a.href=url;host.append(a);return a}
function clickExisting(id){const el=document.getElementById(id);if(el){el.click();return true}return false}
function actionsForProfile(){return {account:()=>clickExisting('goldy-global-account-trigger'),theme:()=>clickExisting('goldy-global-settings-trigger'),language:()=>window.GoldyOnboarding?.chooseLanguage?.(),share:()=>clickExisting('goldy-header-share'),install:()=>window.GoldyOnboarding?.openGuide?.(),openDrive:()=>location.assign('/drive/')}}
function syncState(){return window.GoldyLearningSync?.state?.()||'unavailable'}
function syncLabel(){const names={guest:['未登录 · 本机学习记录','Guest · local learning records'],connecting:['正在连接','Connecting'],synced:['已同步','Synced'],offline:['离线 · 等待网络','Offline · awaiting network'],error:['同步异常','Sync error'],'config-error':['同步配置异常','Sync unavailable'],'local-error':['本机存储异常','Local storage error'],unavailable:['同步服务未就绪','Sync service unavailable']};return t(...(names[syncState()]||['同步状态待核验','Sync state unverified']))}
function hideProfile(){profile=null}
function cleanupFrame(){frameGeneration++;frameObserver?.disconnect();frameResize?.disconnect();frameObserver=frameResize=null}
function sourceURL(row){if(row[0]==='classroom')return sourceLinks?.classroomHref?.()||row[3];if(row[0]==='practice')return sourceLinks?.practiceHref?.()||'sentence-game.html';return row[3]}
/* Same-origin modules are rendered in the lower content region, not simulated. Only their duplicate common chrome is suppressed. Contextual learning buttons and account dialogs remain intact. */
function moduleFrame(row){const href=sourceURL(row);if(!href)return; const u=new URL(href,location.href);if(u.origin!==location.origin)return;
 const generation=++frameGeneration, container=node('section','english-my-frame-wrap');const frame=node('iframe','english-my-frame');frame.title=label(row);frame.setAttribute('allow','microphone; camera');frame.setAttribute('loading','eager');frame.src=u.href;frame.dataset.module=row[0];
 container.append(frame);if(row[0]!=='overview'){const controls=node('div','english-my-module-actions');link(controls,'全屏打开','Open full screen',u.href);container.append(controls)}content.append(container);
 function fit(){if(generation!==frameGeneration||!frame.isConnected)return;try{const d=frame.contentDocument;if(!d?.body)return;const isTraining=d.documentElement.hasAttribute('data-goldy-training-embed');if(isTraining){const app=d.getElementById('app');if(app){const h=Math.max(180,app.getBoundingClientRect().height+20);frame.style.height=Math.ceil(h)+'px'}}else frame.style.height='min(74dvh, 760px)'}catch{}}
 frame.addEventListener('load',()=>{if(generation!==frameGeneration||!frame.isConnected)return;frameObserver?.disconnect();frameResize?.disconnect();try{
   const d=frame.contentDocument;if(!d?.body||frame.contentWindow.location.origin!==location.origin)return;
   if(row[0]==='overview'&&!d.documentElement.hasAttribute('data-goldy-training-embed')){const target=new URL(frame.contentWindow.location.href);if(target.origin===location.origin&&target.pathname.startsWith('/english/')&&target.pathname!==u.pathname){location.assign(target.href);return}}
   const st=d.createElement('style');st.textContent='#goldy-nav,#goldy-english-nav,#v62-game-nav,.goldy-nav-space{display:none!important}';d.head.append(st);
   frameResize=new ResizeObserver(fit);frameResize.observe(d.getElementById('app')||d.body);
   frameObserver=new MutationObserver(fit);frameObserver.observe(d.body,{childList:true,subtree:true});fit()
 }catch{}});
}
function renderProfile(route){if(!window.GoldyPersonalCenter){para(content,'个人中心正在加载，请稍后重试。','Personal centre is loading. Please retry.');return}
 const host=node('div','english-my-profile');content.append(host);
 profile=window.GoldyPersonalCenter.mount(host,{app:'english',lang:()=>en()?'en':'zh',user:()=>window.GoldyAccount?.state?.(),brand:()=>t('金耀AI英语','Goldy AI English'),officialStatus:syncLabel,actions:actionsForProfile()});profile.open(route)}
function exportBackup(){try{const backup=window.GoldyLearningSync.exportOwnedLearningBackup();const blob=new Blob([JSON.stringify(backup,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='Goldy-English-Learning-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);para(content,'学习记录已生成本地备份文件。','A local learning backup file was generated.')}catch{para(content,'请先登录并确认本人英语同步账户后再导出。','Sign into the verified current English learning account before exporting.')}}
function statusModule(){title(content,'英语学习记录','English learning records');const p=node('p','english-my-sync-status',syncLabel());p.setAttribute('role','status');content.append(p);para(content,'既有 Goldy Account 学习同步保持不变；只显示真实连接状态。','Existing Goldy Account learning sync is unchanged. This is its actual connection state.');btn(content,'管理账户','Manage account',()=>clickExisting('goldy-global-account-trigger'))}
function renderLocal(row){
 if(current==='account'){
  if(row[0]==='identity'){renderProfile('me');return}if(row[0]==='about'){renderProfile('about');return}
  if(row[0]==='share'){title(content,'分享应用','Share app');btn(content,'分享 AI英语','Share AI English',()=>clickExisting('goldy-header-share'));return}
  if(row[0]==='install'){title(content,'添加到主屏幕','Add to Home Screen');btn(content,'打开系统安装指引','Installation guide',()=>window.GoldyOnboarding?.openGuide?.());return}
 }
 if(current==='security'){
  if(row[0]==='privacy'){renderProfile('security');return}if(row[0]==='cache'){renderProfile('cache');return}
  title(content,'知识产权保护','Intellectual property');link(content,'查看正式知识产权政策','View intellectual property policy','/ip/?app=english&lang='+(en()?'en':'zh'));return
 }
 if(current==='drive'){
  title(content,'我的个人云盘','My personal Drive');para(content,'使用同一 Goldy Account 进入独立的云盘应用管理个人文件；英语自己的学习同步仍由既有 Goldy 服务处理。','Use the same Goldy Account to manage your files in the Drive app. Existing English learning sync remains with Goldy.');
  link(content,'打开 AI云盘','Open AI Drive','/drive/');if(row[0]==='drive-auth')para(content,'绑定与长期授权由云盘应用管理；本页不请求新的 Google 权限。','Drive authorization is managed by the Drive app; this page requests no new Google scope.');return
 }
 if(current==='backup'){statusModule();if(row[0]==='backup-info'){para(content,'本机与官方学习同步沿用现有机制。可主动下载本人学习记录备份；个人云盘仅用于管理用户文件。','Existing local and official learning sync is retained. Download a backup of your own records explicitly; personal Drive is for user files.');btn(content,'下载学习记录备份','Download learning backup',exportBackup)}if(row[0]==='restore')para(content,'使用同一个已验证账户登录，原同步服务会恢复可用的学习记录；不会清空旧数据。','Sign into the same verified account to restore available learning records through the existing sync service. Existing data is not erased.');return}
 if(current==='settings'||current==='angel'||current==='ai'){
  title(content,row[1],row[2]);
  if(row[0]==='shortcuts'){grid.hidden=false;grid.style.removeProperty('display');grid.dataset.englishMyGrid='true';content.append(grid);return}
  if(row[0]==='language'){for(const [k,z,e] of [['zh','简体中文','Simplified Chinese'],['en','英文','English']])btn(content,z,e,()=>window.GoldyOnboarding?.setLanguage?.(k));return}
  if(row[0]==='theme'||row[0]==='voice'){btn(content,'打开现有设置','Open existing settings',()=>clickExisting('goldy-global-settings-trigger'));return}
  const actions={'scene':'scenes-button','angel-select':'characters-button','dress':'wardrobe-button'};
  if(actions[row[0]]){btn(content,row[1],row[2],()=>clickExisting(actions[row[0]]));return}
  if(row[0]==='pets'){btn(content,'打开宠物管理','Open pets',()=>{const b=document.querySelector('#home-stage .bottom-nav [data-tab="pets"]');b?.click()});return}
 }
 para(content,'该入口暂未接通。','This feature is not yet connected.')
}
function render(keepModule=false){if(!shell)return;if(!keepModule){cleanupFrame();hideProfile();if(grid?.dataset.englishMyGrid){delete grid.dataset.englishMyGrid;gridAnchor.after(grid);grid.hidden=true;grid.style.setProperty('display','none','important')}}
 shell.dataset.primary=current;rail.hidden=current==='training';rail.replaceChildren();for(const row of (current==='training'?[]:group()[3])){const b=window.GoldyHomeCards.create();window.GoldyHomeCards.set(b,{id:row[0],label:label(row),icon:icons[row[0]]||icons[current]||icons.overview,selected:row[0]===sub,open:()=>{if(sub!==row[0]){const scroll=rail.scrollLeft;sub=row[0];render();rail.scrollLeft=scroll}}});b.classList.add('english-my-sub-card');b.setAttribute('aria-pressed',String(row[0]===sub));rail.append(b)}
 const row=selected();if(!keepModule){content.replaceChildren();if(row[3]||row[0]==='practice'){moduleFrame(row)}else renderLocal(row)}else {const f=content.querySelector('iframe');if(f)f.title=label(row);const l=content.querySelector('.english-my-module-actions a');if(l)l.textContent=t('全屏打开','Open full screen')}window.dispatchEvent(new Event('goldy:english-my-layout'))
}
function open(id){if(!groupRows.some(g=>g[0]===id))return false;if(current===id&&shell?.dataset.ready)return true;current=id;try{sessionStorage.setItem('goldy.english.my.group.v1',id)}catch{}sub=group()[3][0][0];if(shell){shell.dataset.ready='yes';render();rail.scrollLeft=0}return true}
function mount(home,oldGrid,helpers){if(shell)return;sourceLinks=helpers;grid=oldGrid;gridAnchor=document.createComment('original shortcut grid position');grid.before(gridAnchor);grid.hidden=true;grid.style.setProperty('display','none','important');originalStats=home.querySelector('.v48-stats');originalTools=home.querySelector('.side-tools');if(originalStats){originalStats.dataset.englishMyHidden='stats';originalStats.style.setProperty('display','none','important')}if(originalTools){originalTools.dataset.englishMyHidden='tools';for(const [k,v] of [['visibility','hidden'],['opacity','0'],['pointer-events','none']])originalTools.style.setProperty(k,v,'important')}
 shell=node('section','english-my-module-stack goldy-home-card-host');rail=node('nav','english-my-sub go-menu');rail.setAttribute('aria-label',t('二级菜单，左右滑动','Submenu, swipe horizontally'));content=node('div','english-my-content');shell.append(rail,content);home.append(shell);document.documentElement.dataset.englishMy='1';sub=group()[3][0][0];shell.dataset.ready='yes';render();
 for(const ev of ['goldy:languagechange','goldy:brand-languagechange'])window.addEventListener(ev,()=>{if(!shell)return;const old=rail.scrollLeft;render(!!content.querySelector('iframe'));rail.scrollLeft=old});
 for(const ev of ['goldy-learning-sync-status','goldy:account-settled'])window.addEventListener(ev,()=>{const n=shell?.querySelector('.english-my-sync-status');if(n)n.textContent=syncLabel();profile?.refresh?.()})
}
window.GoldyEnglishMy=Object.freeze({rows,icons,get active(){return current},open,mount,get stack(){return shell}});
})();
