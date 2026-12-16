/* Actual English Me and gear use a single shared settings renderer. */
(()=>{'use strict';if(window.GoldyEnglishProfile)return;
let me=null,meHost=null,dialog=null,settings=null;
const lang=()=>String(document.documentElement.dataset.goldyUserLanguage||document.documentElement.lang).startsWith('en')?'en':'zh';
const tr=(z,e)=>lang()==='en'?e:z;
const close=()=>{if(dialog?.open)dialog.close()};
const external=fn=>()=>{close();fn()};
const legal=kind=>{const url=new URL('/english/'+kind+'/',location.origin);url.searchParams.set('lang',lang());location.assign(url.href)};
function share(){if(!window.GoldyEnglishDisplay?.originalShortcut('share'))document.getElementById('goldy-header-share')?.click()}
const options=()=>({app:'english',lang,user:()=>window.GoldyAccount?.state?.(),brand:()=>tr('金耀魔法英语','Goldy Magic English'),officialStatus:()=>tr('原有学习同步保持不变','Existing learning sync remains unchanged'),actions:{account:external(()=>window.GoldyOnboarding?.openAccount()),settings:()=>open('settings'),theme:external(()=>window.GoldyOnboarding?.openTheme()),language:external(()=>window.GoldyEnglishDisplay?.invoke('language')),shortcuts:external(()=>window.GoldyEnglishDisplay?.open('shortcuts',()=>open('settings'))),font:external(()=>window.GoldyEnglishDisplay?.open('font',()=>open('settings'))),speed:external(()=>window.WMGlobalSettings?.openSpeed()),share:external(share),install:external(()=>window.GoldyOnboarding?.openGuide()),privacy:()=>legal('privacy'),terms:()=>legal('terms')}});
function open(route='settings'){
 if(route==='account'){close();window.GoldyOnboarding?.openAccount();return}
 if(!dialog){dialog=document.createElement('dialog');dialog.id='goldy-unified-settings';dialog.className='goldy-profile-dialog';dialog.setAttribute('aria-label',tr('设置','Settings'));const host=document.createElement('div');dialog.append(host);document.body.append(dialog);settings=window.GoldyPersonalCenter.mount(host,{...options(),initialRoute:'settings',onBack:close});}
 dialog.setAttribute('aria-label',tr('设置','Settings'));settings.open(route);if(!dialog.open)dialog.showModal();
}
function attach(){const app=document.getElementById('app');if(!app||!document.body.hasAttribute('data-goldy-english-me')||!app.querySelector('.me-overview'))return;
 let host=app.querySelector('[data-goldy-personal-center]');if(!host){host=document.createElement('div');host.dataset.goldyPersonalCenter='';app.append(host)}
 if(host!==meHost){meHost=host;me=window.GoldyPersonalCenter.mount(host,options())}else me?.refresh();
 const route=new URLSearchParams(location.search).get('goldyProfile');if(route){const u=new URL(location.href);u.searchParams.delete('goldyProfile');history.replaceState(history.state,'',u.href);if(['settings','security','cache','about','account'].includes(route))open(route)}
}
function footer(){if(document.body?.dataset.goldyEnglishSurface!=='home')return;const main=document.querySelector('#home-stage .v48-scroll')||document.getElementById('home-stage');if(!main)return;let nav=main.querySelector('[data-goldy-legal-links]');if(!nav){nav=document.createElement('nav');nav.className='goldy-legal-links';nav.dataset.goldyLegalLinks='';const version=main.querySelector('#goldy-release-version');main.insertBefore(nav,version||null)}
 nav.setAttribute('aria-label',tr('法律信息','Legal information'));nav.replaceChildren();for(const [id,z,e] of [['privacy','隐私政策','Privacy Policy'],['terms','服务条款','Terms of Service']]){const a=document.createElement('a');a.href='/english/'+id+'/?lang='+lang();a.textContent=tr(z,e);nav.append(a)}
}
function refresh(){attach();settings?.refresh();footer()}
window.GoldyEnglishProfile={open,refresh};for(const e of ['goldy-me-render','goldy:languagechange','goldy:account-settled','pageshow'])window.addEventListener(e,refresh);document.addEventListener('DOMContentLoaded',refresh,{once:true});refresh();
})();
