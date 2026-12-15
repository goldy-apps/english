/* Live homepage projection. Canonical DOM, CSS and marked runtime scripts come from English index.html. */
(async()=>{'use strict';
const app=new URLSearchParams(location.search).get('app');if(app!=='destiny'||window.parent===window){document.getElementById('shared-status').textContent='Shared home requires an authorized app host.';return}
const context=Object.freeze({app,companionsKey:'goldy.destiny.companions.v1',outfitKey:'goldy.destiny.cal.outfits.v2',legacyOutfitKey:'goldy.destiny.cal.outfit.v1',jackKey:'goldy.destiny.jack.head.v1',languageKey:'goldy.destiny.interface-language'});window.GoldyHomeContext=context;
const post=data=>parent.postMessage(data,location.origin);
try{
 const response=await fetch('index.html',{cache:'no-cache'});if(!response.ok)throw Error('Home source unavailable');
 const source=new DOMParser().parseFromString(await response.text(),'text/html'),main=source.querySelector('#home-stage');if(!main)throw Error('Home source missing');
 const version=source.querySelector('meta[name=wordmatch-version]')?.content||'current';
 document.body.dataset.goldySharedHome=app;document.body.dataset.goldyPageBg='preserve';
 const links=[...source.querySelectorAll('link[rel=stylesheet]')];await Promise.all(links.map(n=>new Promise((resolve,reject)=>{const l=document.createElement('link');l.rel='stylesheet';l.href=new URL(n.getAttribute('href'),response.url).href;l.onload=resolve;l.onerror=()=>reject(Error('Stylesheet unavailable: '+l.href));document.head.append(l)})));
 const style=document.createElement('style');style.textContent=`
html,body,#home-stage,#home-stage .v48-scroll,#home-stage .v48-world,#home-stage #home-view,#home-stage .home-platform{background:transparent!important;background-image:none!important}
body[data-goldy-shared-home] #home-stage{position:relative!important;inset:auto!important;width:100%!important;height:auto!important;min-height:0!important;overflow:visible!important}
body[data-goldy-shared-home] #home-stage .v48-scroll{position:relative!important;inset:auto!important;overflow:visible!important;padding:0!important;scroll-padding:0!important}
body[data-goldy-shared-home] #home-stage .v48-world{min-height:0!important}
body[data-goldy-shared-home] :is(.journey-title,.bottom-nav,.v48-stats,.level-badge,#primary-cat,.v57-voice-button,.goldy-nav-space,#goldy-release-version){display:none!important}
`;document.head.append(style);
 document.body.replaceChildren(document.importNode(main,true));
 const scripts=[...source.querySelectorAll('script[data-goldy-home-shared][src]')];if(!scripts.length)throw Error('Shared runtime unavailable');
 for(const n of scripts){await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=new URL(n.getAttribute('src'),response.url).href;s.async=false;s.onload=resolve;s.onerror=()=>reject(Error('Runtime unavailable: '+s.src));document.body.append(s)})}
 window.GoldyCalDress?.installWardrobe(window.WMCompanions);
 const world=document.querySelector('#home-stage .v48-world');
 function publish(){const C=window.WMCompanions;if(!C||!world)return;const scene=C.read().scene;const image=new URL(C.sceneFile(scene),response.url).pathname;post({type:'goldy-shared-home-scene',scene,image,version});const height=Math.ceil(world.getBoundingClientRect().height);if(height>0)post({type:'goldy-shared-home-size',height,version})}
 function language(lang){if(!['zh','en'].includes(lang))return;document.documentElement.lang=lang==='zh'?'zh-Hans':'en';localStorage.setItem(context.languageKey,lang);window.dispatchEvent(new Event('goldy:languagechange'))}
 addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==parent)return;if(e.data?.type==='goldy-destiny-language')language(e.data.lang);if(e.data?.type==='goldy-destiny-scene-request')publish()});
 addEventListener('wm-companions-change',publish);new ResizeObserver(publish).observe(world);language(localStorage.getItem(context.languageKey)||'zh');window.dispatchEvent(new Event('wm-companions-change'));publish();
}catch(error){document.body.replaceChildren(Object.assign(document.createElement('p'),{textContent:'Shared homepage could not load. Please refresh.'}));console.error(error);post({type:'goldy-shared-home-error'})}
})();
