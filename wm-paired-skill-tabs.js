/* Paired display only: switch to the existing native listening/reading controller.
 * Do not copy or combine study keys, types, attempts, or playback state. */
(()=>{'use strict';
const names={word:['Words','单词'],phrase:['Phrases','词组'],sentence:['Sentences','短句'],passage:['Passages','短文']};
function append({host,skill,library,stage,stop}){
 if(!host||!['listening','reading'].includes(skill)||host.hasAttribute('data-skill-paired'))return;
 const next=skill==='listening'?'reading':'listening',file=next==='reading'?'reading-study.html':'walkman.html';
 const zhPrefix=next==='reading'?'读':'听';
 host.setAttribute('data-skill-paired','');
 host.setAttribute('aria-label','Listening & Reading · 听读');
 const group=(mode,paired=false)=>{
  const label=document.createElement('span');label.className='paired-skill-caption';
  if(paired)label.dataset.pairedCaption='';
  label.textContent=mode==='reading'?'Reading · 读':'Listening · 听';
  label.setAttribute('aria-hidden','true');return label;
 };
 host.prepend(group(skill));
 const ownPrefix=skill==='reading'?'读':'听';
 for(const own of host.querySelectorAll('button[data-type]')){
  const text=names[own.dataset.type];
  if(text)own.setAttribute('aria-label',skill+' '+text[0]+' · '+ownPrefix+text[1]);
 }
 host.append(group(next,true));
 for(const t of library.types){
  const b=document.createElement('button');b.type='button';b.dataset.pairedSkill=next;b.dataset.pairedType=t;
  b.setAttribute('aria-pressed','false');b.setAttribute('aria-label',next+' '+names[t][0]+' · '+zhPrefix+names[t][1]);
  const en=document.createElement('span'),zh=document.createElement('small');
  en.textContent=names[t][0];zh.textContent=zhPrefix+names[t][1];b.append(en,zh);
  b.onclick=()=>{
   if(window.GoldyStudyIdentity&&!window.GoldyStudyIdentity.active())return;
   // Same actual stage/course; follow the original split-noun route behavior for non-word categories.
   const broaden=library.scopedPart&&library.scope!=='6:6'&&t!=='word';
   const scope=broaden?'6':library.scope,part=String(scope).startsWith('6:');
   const url=new URL(file,location.href);
   url.searchParams.set('level',part?'6':scope);
   if(part)url.searchParams.set('nounPart',String(scope).split(':')[1]);
   else if(scope==='6')url.searchParams.set('legacyNouns','1');
   url.searchParams.set('stage',broaden?'kindergarten-1':stage()||'kindergarten-1');
   url.searchParams.set('type',t);
   stop();
   // Navigation keeps the original controller's pagehide persistence and independently remembered filters.
   location.assign(url.href);
  };
  host.append(b);
 }
}
window.WMPairedSkillTabs=Object.freeze({append});
})();
