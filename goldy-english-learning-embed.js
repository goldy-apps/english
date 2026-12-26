/* Local learning pages only. The parent owns shared chrome, not the lesson controls. */
(()=>{'use strict';try{const frame=window.frameElement;if(window.top===window.self||!frame||frame.dataset.englishLearningEmbed!=='1'||parent.location.origin!==location.origin||!/^\/english\/(?:index\.html)?$/.test(parent.location.pathname))return}catch{return}
 const root=document.documentElement;root.setAttribute('data-goldy-english-learning-embed','');
 const style=document.createElement('style');style.textContent=`
 html[data-goldy-english-learning-embed],html[data-goldy-english-learning-embed][data-goldy-fullscreen="english"],html[data-goldy-english-learning-embed] body{height:auto!important;min-height:0!important;max-height:none!important;background:transparent!important;background-image:none!important;overflow:visible!important}
 html[data-goldy-english-learning-embed] body{position:relative!important;inset:auto!important;padding-top:0!important;padding-bottom:0!important;margin:0!important}
 html[data-goldy-english-learning-embed] :is(#goldy-release-version,#goldy-onboarding,[data-goldy-header-anchor],#goldy-nav,#goldy-english-nav,#v62-game-nav,[data-goldy-main-nav],.goldy-nav-space){display:none!important}
 html[data-goldy-english-learning-embed] :is(main,#root,[data-goldy-study-content],#match-game){min-height:0!important;max-height:none!important;margin-top:0!important;margin-bottom:0!important;padding-bottom:0!important}
 `;document.head.append(style);
})();
