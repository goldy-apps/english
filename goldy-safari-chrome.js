/* Keep Safari's real canvas and legacy browser theme-color in sync.
   Scene family follows the existing English scene source; no storage writes. */
(()=>{'use strict';
 const root=document.documentElement;
 if(root.dataset.goldySafariChrome!=='english')return;
 const meta=document.querySelector('meta[name="theme-color"]');
 function update(){
   let scene='forest-stairs';
   try{scene=window.WMCompanions?.read()?.scene||JSON.parse(localStorage.getItem('wm-companions-v39')||'{}').scene||scene}catch{}
   const tint=scene.startsWith('coast')?'#FAFCFF':scene.startsWith('city')?'#FFFBFD':'#FDFBFF';
   if(root.style.getPropertyValue('--goldy-safari-tint')!==tint)root.style.setProperty('--goldy-safari-tint',tint);
   if(meta&&meta.content!==tint)meta.content=tint;
 }
 for(const event of ['pageshow','storage','wm-companions-change','goldy:languagechange'])window.addEventListener(event,update);
 update();
})();
