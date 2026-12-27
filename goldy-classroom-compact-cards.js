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
 let pending=0;
 const schedule=()=>{if(!pending)pending=requestAnimationFrame(scan)};
 function labels(card){
  if(!card.matches('button.l6-word'))return null;
  const en=card.querySelector(':scope > .l6-en'),zh=card.querySelector(':scope > .l6-zh');
  if(!en||!zh||card.children.length!==2)return null;
  return {en,zh};
 }
 function scan(){pending=0;
  for(const grid of root.querySelectorAll(selector)){
   const children=[...grid.children];if(!children.length||!children.every(c=>labels(c)))continue;
   if(!grid.classList.contains('goldy-compact-word-grid'))grid.classList.add('goldy-compact-word-grid');
   for(const card of children){
    const {en,zh}=labels(card),english=textOf(en),chinese=textOf(zh);
    const type=/\s/u.test(english)?'phrase':'word';if(!card.classList.contains('goldy-compact-word'))card.classList.add('goldy-compact-word');card.dataset.goldyCardType=type;
    const gloss=shortGloss(chinese);
    if(gloss.review){card.dataset.goldyCardReview='long-gloss';delete zh.dataset.goldyShortGloss;}
    else{delete card.dataset.goldyCardReview;if(gloss.text!==chinese)zh.dataset.goldyShortGloss=gloss.text;else delete zh.dataset.goldyShortGloss;}
   }
  }
 }
 // Follow only the audio queue's actual card start. No text matching, vertical scroll,
 // synthetic timing, storage updates, or focus changes. A manual gesture wins for
 // that row until the user starts another narration session.
 let narrationToken=null;
 const manualRows=new WeakMap(), autoRows=new Set();
 const rowFor=el=>el?.closest?.('.goldy-compact-word-grid');
 const cancelRow=row=>{if(autoRows.delete(row))row.scrollTo({left:row.scrollLeft,behavior:'auto'});};
 const manual=event=>{const row=rowFor(event.target);if(!row)return;cancelRow(row);if(narrationToken!==null)manualRows.set(row,narrationToken);};
 for(const name of ['pointerdown','touchstart','wheel','keydown'])root.addEventListener(name,manual,{capture:true,passive:true});
 window.addEventListener('goldy:classroom-narration-stop',()=>{
  narrationToken=null;for(const row of [...autoRows])cancelRow(row);
 });
 window.addEventListener('goldy:classroom-narration-run',event=>{narrationToken=event.detail?.token??null;});
 window.addEventListener('goldy:classroom-narration-card',event=>{
  const {card,token}=event.detail||{};
  if(narrationToken===null||token!==narrationToken||!card?.isConnected||!card.classList.contains('goldy-compact-word'))return;
  const row=rowFor(card);
  if(!row||!root.contains(row)||manualRows.get(row)===token||!card.getClientRects().length||!row.clientWidth)return;
  const rr=row.getBoundingClientRect(),cr=card.getBoundingClientRect();
  const left=rr.left+row.clientLeft,right=left+row.clientWidth;
  const delta=cr.width>row.clientWidth?cr.left-left:cr.left<left?cr.left-left:cr.right>right?cr.right-right:0;
  if(Math.abs(delta)<1)return;
  const destination=Math.max(0,Math.min(row.scrollWidth-row.clientWidth,row.scrollLeft+delta));
  autoRows.add(row);
  row.scrollTo({left:destination,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 });
 // Observe actual render/lesson transitions, not our own style/data mutations.
 new MutationObserver(schedule).observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','class']});
 addEventListener('resize',schedule,{passive:true});addEventListener('pageshow',schedule);document.fonts?.ready.then(schedule);schedule();
 window.GoldyClassroomCompactCards={audit(){return [...root.querySelectorAll('.goldy-compact-word')].map(c=>({type:c.dataset.goldyCardType,en:textOf(c.querySelector('.l6-en')),zh:c.querySelector('.l6-zh').dataset.goldyShortGloss||textOf(c.querySelector('.l6-zh')),review:c.dataset.goldyCardReview||null}));}};
})();
