/* Only ordinary bilingual classroom vocabulary/phrase cards; not grammar
   explanations, phonetic pairs, exercises, match board or source vocabulary. */
(()=>{'use strict';
 if(document.body.dataset.goldyEnglishStudy!=='classroom'||document.body.hasAttribute('data-goldy-shared-home'))return;
 const root=document.getElementById('root');if(!root)return;
 const selector='.l6-wordgrid,.guide-phrases';
 const han=s=>(String(s).match(/\p{Script=Han}/gu)||[]).length;
 // Keep original sense units; never cut a Chinese word or fabricate a meaning.
 // Long indivisible glosses require editorial review before formal release.
 function shortGloss(raw){
  const s=String(raw).trim(),parts=s.split(/[；;、，,\/／]+/u).map(t=>t.trim()).filter(Boolean);
  if(!parts.length)return {text:s,review:!s};
  const first=parts[0];if(han(first)>8)return {text:s,review:true};
  const joined=parts.slice(0,2).join('；');
  return {text:han(joined)<=8?joined:first,review:false};
 }
 const textOf=el=>el.textContent.trim();
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 function fit(el,value){
  const width=el.clientWidth;if(width<1||!value)return;
  const style=getComputedStyle(el),max=11.5;
  if(ctx){ctx.font=`${style.fontWeight||500} ${max}px ${style.fontFamily}`;const m=ctx.measureText(value).width;
   const size=m>width-1?max*(width-1)/m:max;
   const next=Math.max(.1,size).toFixed(3)+'px';if(el.style.getPropertyValue('--goldy-card-font-size')!==next)el.style.setProperty('--goldy-card-font-size',next);
  }
 }
 const observed=new WeakSet();let pending=0;
 const schedule=()=>{if(!pending)pending=requestAnimationFrame(scan)};
 const resize=new ResizeObserver(schedule);resize.observe(root);
 function labels(card){
  if(!card.matches('button.l6-word'))return null;
  const en=card.querySelector(':scope > .l6-en'),zh=card.querySelector(':scope > .l6-zh');
  if(!en||!zh||card.children.length!==2)return null;
  return {en,zh};
 }
 function scan(){pending=0;
  for(const grid of root.querySelectorAll(selector)){
   const children=[...grid.children];if(!children.length||!children.every(c=>labels(c)))continue;
   if(!grid.classList.contains('goldy-compact-word-grid'))grid.classList.add('goldy-compact-word-grid');if(!observed.has(grid)){observed.add(grid);resize.observe(grid);}
   let prev=null;
   for(const card of children){
    const {en,zh}=labels(card),english=textOf(en),chinese=textOf(zh);
    const type=/\s/u.test(english)?'phrase':'word';if(!card.classList.contains('goldy-compact-word'))card.classList.add('goldy-compact-word');card.dataset.goldyCardType=type;
    // New run starts on its own row, without reordering or moving any cards.
    card.dataset.goldyCardRowStart=String(prev!==type);prev=type;
    const gloss=shortGloss(chinese);
    if(gloss.review){card.dataset.goldyCardReview='long-gloss';delete zh.dataset.goldyShortGloss;}
    else{delete card.dataset.goldyCardReview;if(gloss.text!==chinese)zh.dataset.goldyShortGloss=gloss.text;else delete zh.dataset.goldyShortGloss;}
    fit(en,english);fit(zh,gloss.text);
   }
  }
 }
 // Observe actual render/lesson transitions, not our own style/data mutations.
 new MutationObserver(schedule).observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','class']});
 addEventListener('resize',schedule,{passive:true});addEventListener('pageshow',schedule);document.fonts?.ready.then(schedule);schedule();
 window.GoldyClassroomCompactCards={audit(){return [...root.querySelectorAll('.goldy-compact-word')].map(c=>({type:c.dataset.goldyCardType,en:textOf(c.querySelector('.l6-en')),zh:c.querySelector('.l6-zh').dataset.goldyShortGloss||textOf(c.querySelector('.l6-zh')),review:c.dataset.goldyCardReview||null}));}};
})();
