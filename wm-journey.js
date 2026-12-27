(()=>{'use strict';const J=window.WMJourney,$=s=>document.querySelector(s),params=new URLSearchParams(location.search),NS='http://www.w3.org/2000/svg';
const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
if($('#stage-links')){const spots=[[3,83,29,11],[67,69.5,29,12],[3,55.5,29,12],[67,42,29,11],[9,29,27,10],[64,15.3,28,10]];J.stages.forEach((stage,i)=>{const [x,y,w,h]=spots[i],a=make('a','stage-link');a.href='level-road.html?stage='+stage.id;a.style.cssText=`left:${x}%;top:${y}%;width:${w}%;height:${h}%`;a.setAttribute('aria-label',stage.zh+' · '+stage.en);a.append(make('span','sr-only',stage.zh+' · '+stage.en));$('#stage-links').append(a)})}
const cefrPage = $('#level-cards') && params.has('cefr');
if (cefrPage) {
 const level = WMCEFR.levels.find(entry=>entry.id===params.get('cefr'));
 if (!level) { location.replace('growth-road.html'); return; }
 const heading = $('#stage-heading');
 const cards = $('#level-cards');
 heading.textContent = level.id+' · '+level.zh;
 if (level?.id==='A1') {
  const list = make('article','level-card goldy-basic-course-list');
  list.append(make('h3','','基础学习'));
  const nav=window.WMNounCourseNav;
  const lessons=WMClassroomCatalog.lessons.filter(entry=>WMCEFR.forLesson(entry.number));
  const visible=nav?nav.entries(lessons).filter(entry=>nav.isA1(entry.number,entry.part)):lessons;
  for (const lesson of visible) {
   const link = make('a','level-node',nav?nav.shortTitle(lesson):lesson.titleZh);
   link.href = nav?nav.path('level-activities.html',lesson.number,lesson.part):'level-activities.html?level='+lesson.number;
   list.append(link);
   if(lesson.number===1001&&nav&&!visible.some(e=>e.number===1002)){
    const reserved=make('a','level-node',nav.guide.titleZh);
    reserved.href=nav.guide.href;list.append(reserved);
   }
  }
  cards.append(list);
 } else {
  cards.append(make('p','grade-note','该等级的课程待编排。'));
 }
}
if($('#level-cards')&&!cefrPage){
 const stage=J.stages.find(s=>s.id===params.get('stage'))||J.stages[0],heading=$('#stage-heading');heading.append(document.createTextNode(stage.zh),make('small','',stage.en));
 let group=Math.max(0,Math.min(Math.ceil(stage.classes.length/3)-1,Number(params.get('group'))||0));let observer;
 function vine(grid){const nodes=[...grid.querySelectorAll('.level-node')],rect=grid.getBoundingClientRect();if(!rect.width)return;const svg=grid.querySelector('svg');svg.replaceChildren();svg.setAttribute('viewBox',`0 0 ${rect.width} ${rect.height}`);const pts=nodes.map(n=>{const r=n.getBoundingClientRect();return [r.left-rect.left+r.width/2,r.top-rect.top+r.height/2]});let path='';pts.forEach(([x,y],i)=>{if(!i)path=`M${x},${y}`;else{const [px,py]=pts[i-1];path+=Math.abs(y-py)<3?` Q${(px+x)/2},${y-6} ${x},${y}`:` C${px+(px<rect.width/2?-25:25)},${py} ${x+(x<rect.width/2?-25:25)},${y} ${x},${y}`}});const line=document.createElementNS(NS,'path');line.setAttribute('d',path);line.setAttribute('fill','none');line.setAttribute('stroke','#92ad6d');line.setAttribute('stroke-width','4');line.setAttribute('stroke-linecap','round');svg.append(line);pts.forEach(([x,y],i)=>{if(i===pts.length-1)return;const [nx,ny]=pts[i+1],leaf=document.createElementNS(NS,'ellipse');leaf.setAttribute('cx',(x+nx)/2);leaf.setAttribute('cy',(y+ny)/2-5);leaf.setAttribute('rx','5');leaf.setAttribute('ry','2.4');leaf.setAttribute('fill','#83a45e');leaf.setAttribute('transform',`rotate(-30 ${(x+nx)/2} ${(y+ny)/2-5})`);svg.append(leaf)})}
 function render(){observer?.disconnect();$('#level-cards').replaceChildren();$('#grade-tabs').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-selected',String(i===group)));const begin=group*3;
 stage.classes.slice(begin,begin+3).forEach((name,slot)=>{const ci=begin+slot,start=stage.groups[ci].start,end=stage.groups[ci].end,card=make('article','level-card'),head=make('header','class-head'),h=make('h3','',name);h.append(make('small','',stage.groups[ci].en.split(' · ').at(-1)));head.append(h,make('span','class-range',`第${start}—${end}关`));card.append(head);const grid=make('div','level-grid'),svg=document.createElementNS(NS,'svg');svg.classList.add('vine-svg');svg.setAttribute('aria-hidden','true');grid.append(svg);
 for(let n=0;start+n<=end;n++){const row=Math.floor(n/5),col=row%2===0?n%5:4-n%5,id=start+n,a=make('a','level-node',String(id));a.href='level-activities.html?level='+id;a.style.gridRow=String(row+1);a.style.gridColumn=String(col+1);a.dataset.ready=String(!!J.level(id).theme);a.dataset.complete=document.documentElement.dataset.goldyLearningIdentityBarrier==="1"&&window.GoldyLearningSync?.identityReady?.()!==true?"false":String(Object.values(J.progress(id)).some(x=>x>=(J.level(id).theme?.questionCount||J.level(id).theme?.sourceLessons?.length||10)));a.setAttribute('aria-label','第'+id+'关'+(!J.level(id).theme?' · 内容待编排':''));grid.append(a)}card.append(grid);
 const exams=make('nav','exams');for(const n of (stage.unified?[]:[start,start+20])){const b=J.block(n),a=make('a','exam-link',b.kind);a.href=J.href(n,'assessment');a.append(make('small','',b.kindEn),make('small','',`第${b.start}—${b.end}关`));exams.append(a)}card.append(exams);if(!J.level(start).theme)card.append(make('p','grade-note','Lessons coming later · 后续关卡内容待编排'));$('#level-cards').append(card)});
 const update=()=>document.querySelectorAll('.level-grid').forEach(vine);if(window.ResizeObserver){observer=new ResizeObserver(update);document.querySelectorAll('.level-grid').forEach(g=>observer.observe(g))}requestAnimationFrame(update);
 }
 if(stage.classes.length>3){for(let i=0;i<Math.ceil(stage.classes.length/3);i++){const b=make('button','',`${i*3+1}—${Math.min(i*3+3,stage.classes.length)} 学习阶段`);b.type='button';b.setAttribute('role','tab');b.onclick=()=>{group=i;history.replaceState(null,'','level-road.html?stage='+stage.id+'&group='+i);render()};$('#grade-tabs').append(b)}let sx;$('#grade-tabs').addEventListener('touchstart',e=>sx=e.touches[0].clientX,{passive:true});$('#grade-tabs').addEventListener('touchend',e=>{if(sx===undefined)return;const dx=e.changedTouches[0].clientX-sx;sx=undefined;if(Math.abs(dx)>40){const next=Math.max(0,Math.min(Math.ceil(stage.classes.length/3)-1,group+(dx<0?1:-1)));if(next!==group){group=next;render()}}},{passive:true})}render();window.addEventListener('pagehide',()=>observer?.disconnect());window.addEventListener('pageshow',render);if(document.documentElement.dataset.goldyLearningIdentityBarrier==='1'){window.addEventListener('goldy-learning-identity-ready',render);window.addEventListener('storage',e=>{if(e.key&&e.key.startsWith('goldy-cloud-v2:u:')&&window.GoldyLearningSync?.identityReady?.())render()})}
}
if($('#activity-links')){const n=J.integer(params.get('level'),J.selected()),l=J.level(n),b=J.block(n);J.saveSelected(n);$('#activity-back').href=WMCEFR.forLesson(n)?WMCEFR.levelUrl('A1'):'level-road.html?stage='+l.stage.id+'&group='+Math.floor(l.classIndex/3);const context=$('#activity-context');context.append(make('span','',`${WMCEFR.label(n)} · 第${n}关 · ${l.theme?.themeZh||l.className}`),make('small','',l.theme?.themeEn||l.stage.en));
 const entries=[...(window.WMUnifiedCourseMeta?[['classroom','魔法课堂','Magic Classroom']]:[]),['match','单词消消乐','Magic Match'],['listening','听力练习','Listening Practice'],['speaking','口语练习','Speaking Practice'],['reading','阅读练习','Reading Practice'],['writing','写作练习','Writing Practice'],['assessment','去测评','Assessment']],progress=J.progress(n),hasBlock=window.WM_LISTENING_BANK.levels.some(x=>x.level>=b.start&&x.level<=b.end);
 entries.forEach(([id,zh,en],i)=>{const a=make('a','activity-link'),ready=window.WMUnifiedCourseMeta?(['match','classroom'].includes(id)||!!WMCEFR.forLesson(n)&&['listening','speaking','reading','writing'].includes(id)):id==='assessment'?hasBlock:id==='match'?!!l.theme:!!l.legacyTheme;a.dataset.activity=id;a.append(make('span','',zh),make('small','',en));a.append(make('span','entry-state',id==='assessment'?`第${b.start}—${b.end}关测评`:progress[id]>=(['match','classroom'].includes(id)?(l.theme?.questionCount||10):(l.legacyTheme?.sourceLessons.length||10))?'✓ Completed · 已完成':''));if(ready)a.href=J.href(n,id);else{a.setAttribute('aria-disabled','true');a.setAttribute('role','link');a.tabIndex=0;const notice=()=>{$('#availability').textContent='This training has not been mapped to the five-sentence course yet. · 此项训练尚未接入五句课程。'};a.onclick=notice;a.onkeydown=e=>{if(e.key==='Enter')notice()}}$('#activity-links').append(a)});if(!l.theme)$('#availability').textContent='当前已上线第1—'+window.WM_LISTENING_BANK.levels.length+'关；后续关卡沿用相同入口。 · More lessons coming later.';
}
})();
