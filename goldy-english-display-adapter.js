/* English adapter: actual common header controls, existing Me route, and settings. */
(()=>{'use strict';if(window.GoldyEnglishDisplay)return;
const isHome=()=>document.body?.dataset.goldyEnglishSurface==='home',isEn=()=>String(document.documentElement.dataset.goldyUserLanguage||document.documentElement.lang).startsWith('en');
const openProfile=route=>{const u=new URL('legacy-home.html',location.href);u.searchParams.set('goldyProfile',route);location.assign(u.href)};
const action=(id)=>document.getElementById(id)?.click();
function language(){const d=document.createElement('dialog');d.className='gds-dialog';const h=document.createElement('h2');h.textContent=isEn()?'Language':'语言设置';d.append(h);for(const [k,label] of [['zh','简体中文'],['en','English']]){const b=document.createElement('button');b.type='button';b.className='gds-reset';b.textContent=label;b.onclick=()=>{window.GoldyOnboarding?.setLanguage(k);d.close()};d.append(b)}d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal()}
const instance=window.GoldyDisplaySettings.mount({app:'english',isHome,lang:()=>isEn()?'en':'zh',brand:()=>isEn()?'Goldy Magic English':'金耀魔法英语',logo:'/english/goldy-icon-f065b48025-180.png',actions:{share:()=>action('goldy-header-share'),account:()=>window.GoldyOnboarding?.openAccount(),theme:()=>window.GoldyOnboarding?.openTheme(),language,install:()=>window.GoldyOnboarding?.openGuide(),security:()=>openProfile('security'),cache:()=>openProfile('cache'),about:()=>openProfile('about'),speed:()=>{window.WMGlobalSettings?.open();document.querySelector('.gws-speed')?.scrollIntoView({block:'nearest'})}},applySize:()=>window.dispatchEvent(new Event('resize'))});
window.GoldyEnglishDisplay=instance;
function addMenu(){const d=document.getElementById('goldy-global-settings');if(d)instance.mountSettings(d,()=>window.WMGlobalSettings?.open())}
window.addEventListener('goldy:settings-open',addMenu);window.addEventListener('goldy:languagechange',()=>{if(document.getElementById('goldy-global-settings')?.open)addMenu()});addMenu();
})();
