/* Safari browser chrome uses the real shared theme background.
   Never infer a second palette from angel scene names. */
(()=>{'use strict';
 const root=document.documentElement;
 if(root.dataset.goldySafariChrome!=='english')return;
 const meta=document.querySelector('meta[name="theme-color"]');
 if(!meta)return;
 function update(){
   // The root background is already bound in CSS to --goldy-page-bg.
   // Reading the resolved color keeps browser metadata and the painted canvas identical.
   const tint=getComputedStyle(root).backgroundColor;
   if(tint&&meta.content!==tint)meta.content=tint;
 }
 let queued=false;
 function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;update()})}
 // The canonical onboarding palette sets the existing CSS variable on html/body.
 // Observe only the source attributes, not the entire document or the meta we write.
 const observer=new MutationObserver(schedule);
 for(const node of [root,document.body])if(node)observer.observe(node,{attributes:true,attributeFilter:['style','class','data-goldy-active-theme','data-marketing-palette']});
 for(const event of ['pageshow','storage','wm-companions-change','goldy:languagechange'])window.addEventListener(event,schedule);
 update();
})();
