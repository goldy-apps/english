const {icon,escapeHTML} = (()=>{
// Local SVG icons: no external fonts, images or CDN required.
const p = {
  'user':'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3-6 8-6s8 2 8 6"/>',
  'settings':'<path d="M12 2.5l1.7 2.1 2.7-.1.6 2.6 2.5 1.1-.8 2.6 1.4 2.2-1.8 2-0.1 2.7-2.6.6-1.3 2.4-2.5-.8-2.2 1.4-2-1.8-2.7-.1-.6-2.6-2.4-1.3.8-2.5-1.4-2.2 1.8-2 .1-2.7 2.6-.6 1.3-2.4 2.5.8z"/><circle cx="12" cy="12" r="3"/>',
  'cap':'<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c3 3 9 3 12 0v-5M22 9v7"/>',
  'bookcheck':'<path d="M4 5c3-2 6-2 8 0 2-2 5-2 8 0v14c-3-2-6-2-8 0-2-2-5-2-8 0zM12 5v14"/><path d="m15 10 1.5 1.5L19 9"/>',
  'clipboard':'<rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 4V2h6v2m-6 8 2 2 4-4"/>',
  'rocket':'<path d="M14 4c3-1 5-1 7-1 0 5-2 10-7 14l-5-5c1-3 3-6 5-8zM9 12l-4 1-2 5 5-2m5 0-1 5-5 1 1-4"/><circle cx="16" cy="9" r="2"/><path d="M6 18c-2 1-3 3-3 5 2 0 4-1 5-3"/>',
  'chevron':'<path d="m9 6 6 6-6 6"/>',
  'back':'<path d="m15 18-6-6 6-6"/>',
  'headphones':'<path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14v5a2 2 0 0 0 2 2h2v-7H6a2 2 0 0 0-2 2m16-2v5a2 2 0 0 1-2 2h-2v-7h2a2 2 0 0 1 2 2"/>',
  'mic':'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4m-4 0h8"/>',
  'book':'<path d="M4 5c3-2 6-2 8 0 2-2 5-2 8 0v14c-3-2-6-2-8 0-2-2-5-2-8 0zM12 5v14"/>',
  'pencil':'<path d="m4 20 4-.5L20 7.5 16.5 4 4.5 16zM14.5 6l3.5 3.5M3 21h18"/>',
  'volume':'<path d="M4 9h4l5-4v14l-5-4H4zM17 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12"/>',
  'mute':'<path d="M4 9h4l5-4v14l-5-4H4zM17 9l5 6m0-6-5 6"/>',
  'lock':'<rect x="5" y="10" width="14" height="12" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'
};
function icon(name, className='') {
  return `<svg class="icon ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p[name]||p.chevron}</svg>`;
}
function escapeHTML(value) { return String(value).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

return {icon,escapeHTML};
})();
const {header} = (()=>{

function header(logged=false){
 if(document.body.hasAttribute("data-goldy-english-me"))return "";
 return `<header class="top-bar"><div class="brand me-brand"><img src="goldy-magic-logo.png" alt="Goldy AI English AI英语"></div></header>`;
}

return {header};
})();
const {stageCard} = (()=>{

function stageCard(){
 const current=window.WMClassGroups?.currentLevel();
 const cefr=WMCEFR.forLesson(current);
 const [cn,en]=cefr?[cefr.zh,cefr.id]:['待分级','Unrated'];
 return `<button type="button" class="stage-card stage-link" data-quick="learn" aria-label="继续当前学习周">${icon('cap','stage-icon')}<div class="stack small"><div class="stage-label">Current Stage</div><small>当前阶段</small></div><div class="stage-value">${escapeHTML(en)}</div><div class="stage-en">${escapeHTML(cn)}</div></button>`;
}

return {stageCard};
})();
const {progressCards} = (()=>{

function progressCards(data){
 let count=window.WMPracticeAssessment?.allSkillsMastered?.()||0;try{count=window.WMLearningStats?.summary('all').total??count}catch{}
 const exams=(Array.isArray(data.examScores)?data.examScores:[]).filter(n=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=100);
 const average=exams.length? (exams.reduce((a,b)=>a+b,0)/exams.length).toFixed(1).replace(/\.0$/,'') :null;
 return `<div class="metrics-grid">
  <button type="button" class="metric-card metric-button" data-quick="match">${icon('bookcheck','metric-icon')}<div class="metric-heading"><strong>Words Eliminated</strong><small>已消灭的单词数</small></div><div class="metric-value"><strong>${count} Words</strong><small>${count} 个</small></div><div class="metric-caption"><span>Total Words Learned</span><small>累计学会单词</small></div></button>
  <button type="button" class="metric-card metric-button" data-route="results">${icon('clipboard','metric-icon')}<div class="metric-heading"><strong>Average Exam Score</strong><small>综合考试成绩</small></div><div class="metric-value"><strong>${average===null?'Pending':average+' Points'}</strong><small>${average===null?'待评估':average+' 分'}</small></div><div class="metric-caption"><span>Average of All Exams</span><small>所有考试的平均分</small></div></button>
 </div>`;
}

return {progressCards};
})();
const {journeyButton,journeyPage} = (()=>{

function journeyButton(){return `<button type="button" class="journey" data-quick="learn"><span class="journey-icon">${icon('rocket')}</span><span class="journey-text"><strong>Magic Journey</strong><small>魔法之旅</small></span>${icon('chevron','journey-chevron')}</button>`;}
function journeyPage(){
 const entries=WMCEFR.levels.map(level=>`<a class="stage-item" href="${WMCEFR.levelUrl(level.id)}"><div class="item-name"><strong>${level.id}</strong><small>${level.zh}</small></div>${icon('chevron','lock-icon')}</a>`);
 return `<div class="inner-panel"><div class="bilingual-head"><h3>能力等级</h3><p>CEFR Levels</p></div><div class="journey-list">${entries.join('')}<button type="button" class="stage-item legacy-course-link">旧课程档案 · 待分级</button></div></div>`;
}

return {journeyButton,journeyPage};
})();
const {skills,pteSummary} = (()=>{

const skills=[
 {id:'listening',cn:'听力',en:'Listening',ability:'Light of Wisdom',abilityCn:'启蒙之光',target:100,icon:'headphones'},
 {id:'speaking',cn:'口语',en:'Speaking',ability:'Blessed Voice',abilityCn:'祝福之声',target:100,icon:'mic'},
 {id:'reading',cn:'阅读',en:'Reading',ability:'Magic Awakening',abilityCn:'魔法唤醒',target:100,icon:'book'},
 {id:'writing',cn:'写作',en:'Writing',ability:'Guardian Halo',abilityCn:'守护之环',target:100,icon:'pencil'}
];
// Show the first progress block in each combined card; all four records and practice routes remain independent.
const skillPairs=[
 {id:'listening-reading',en:'Listening & Reading',cn:'听读',primary:'listening',members:['listening','reading']},
 {id:'speaking-writing',en:'Speaking & Writing',cn:'说写',primary:'writing',members:['speaking','writing']}
];
function pteSummary(data,pending=false){
 const disabled=pending?'disabled aria-disabled="true"':'';
 const member=s=>{
  const record=pending?null:window.WMPracticeAssessment?.summary(s.id);
  const score=record?record.score:0,mastered=record?record.mastered:0;
  const gap=Math.round(Math.max(0,100-score)*100)/100;
  return `<button type="button" data-route="${s.id}" ${disabled} class="pte-pair-skill ${s.id}"><div class="pte-heading">${icon(s.icon)}<span><strong>${s.ability}</strong></span>${icon('chevron','pte-chevron')}</div><div class="skill-domain">${s.en}</div><div class="progress-track" role="progressbar" aria-label="${s.en} skill progress" aria-valuemin="0" aria-valuemax="100" ${pending?'':'aria-valuenow="'+score+'"'}><span style="width:${score}%"></span></div><div class="pte-detail"><span>Current: ${pending?"—":score.toFixed(2)} / 100</span></div><div class="pte-detail"><strong>Target: 100</strong></div><div class="pte-detail"><span>Gap: ${pending?"—":gap.toFixed(2)}</span></div><div class="pte-detail skill-words"><span>${pending?"—":mastered.toLocaleString('en-US')} / 10,000 Words</span></div></button>`;
 };
 return `<section class="section angel-skills"><div class="bilingual-head"><h2>English Skill Levels</h2></div><div class="pte-grid">${skillPairs.map(pair=>`<div class="pte-card pte-paired ${pair.members[0]}" data-skill-pair="${pair.id}"><button class="pte-pair-title" type="button" data-route="${pair.primary}" ${disabled} aria-label="${pair.en} · ${pair.cn}"><span>${pair.en}<small>${pair.cn}</small></span>${icon('chevron','pte-chevron')}</button>${member(skills.find(s=>s.id===pair.members[0]))}</div>`).join('')}</div></section>`;
}

return {skills,pteSummary};
})();
const {subpage} = (()=>{


function subpage(page, data){
 const skill=skills.find(s=>s.id===page);
 let name='',english='',content='';
 if(skill){
 name=`${skill.cn}题库`; english=`${skill.en} Question Bank`;
 content=`<div class="placeholder">${icon(skill.icon,'placeholder-icon')}<h3>${skill.cn}练习</h3><p>${skill.en} Practice</p><div class="placeholder-notice"><strong>题库尚未接入</strong><small>Question Bank Not Connected Yet</small></div></div>`;
 }else if(page==='words'){
 name='已消灭的单词数';english='Words Eliminated';
 const learned=new Set((data.learnedWords||[]).map(x=>String(x).toLowerCase())).size;
 const seen=new Set((data.wordsSeen||[]).map(x=>String(x).toLowerCase())).size;
 const days=new Set(data.studyDays||[]).size;
 const eliminated=Math.max(learned, Number(data.wordsEliminated)||0);
 content=`<div class="wm-stats-grid"><div class="wm-stat">${icon('calendar')}<strong>${days} 天</strong><span>坚持学习</span><small>Days of Learning</small></div><div class="wm-stat">${icon('bookcheck')}<strong>${seen} 个</strong><span>见过的单词</span><small>Words Seen</small></div><div class="wm-stat">${icon('cap')}<strong>${learned} 个</strong><span>学习了的单词</span><small>Words Learned</small></div><div class="wm-stat">${icon('clipboard')}<strong>${eliminated} 个</strong><span>累计消灭</span><small>Words Eliminated</small></div></div><button class="primary-action" data-route="journey">去消灭更多单词<small>Learn More Words</small></button>`;
 }else if(page==='results'){
 name='综合考试成绩';english='Exam Results';
 const history=(data.examHistory||[]).filter(x=>x&&Number.isFinite(Number(x.score))&&[20,40].includes(Number(x.week))&&x.skill==='pte-exam');
 const avg=history.length?(history.reduce((a,b)=>a+Number(b.score),0)/history.length).toFixed(1).replace(/\.0$/,''):'—';
 const best=history.length?Math.max(...history.map(x=>Number(x.score))):'—';
 const stageNames={junior:'历史学习阶段 1',middle:'历史学习阶段 2',senior:'历史学习阶段 3',primary:'历史学习阶段 4',juniorHigh:'历史学习阶段 5',seniorHigh:'历史学习阶段 6',university:'历史学习阶段 7',postgraduate:'历史学习阶段 8'};
 const sorted=history.slice().reverse();
 content=`<div class="wm-stats-grid wm-exam-stats"><div class="wm-stat"><strong>${avg}</strong><span>平均分</span><small>Average</small></div><div class="wm-stat"><strong>${history.length}</strong><span>参加考试</span><small>Exams Taken</small></div><div class="wm-stat"><strong>${best}</strong><span>最高分</span><small>Highest Score</small></div></div><p class="secondary-info">只统计期中、期末正式考试，不计练习题成绩。</p><div class="wm-exam-list">${sorted.length?sorted.map((x,i)=>`<div class="wm-exam-row"><div><strong>${stageNames[x.grade]||escapeHTML(String(x.grade||'未知阶段'))} · ${Number(x.week)===20?'期中考试':'期末考试'}</strong><small>${x.at?escapeHTML(String(x.at).slice(0,10)):''}</small></div><b>${x.score} 分</b><button type="button" class="wm-mini-action" data-exam-grade="${escapeHTML(String(x.grade||''))}" data-exam-week="${Number(x.week)}" data-exam-block="${escapeHTML(String(x.blockId||''))}">重新考试</button></div>`).join(''):'<div class="placeholder-notice">尚无正式期中或期末考试成绩。完成考试后会自动显示在这里。</div>'}</div><button class="primary-action" type="button" data-route="journey">去参加更多考试</button><button class="secondary-action" type="button" data-route="mistakes">错题巩固练习</button>`;
 }else if(page==='mistakes'){
 name='考试错题巩固练习';english='Exam Mistake Review';
 const mistakes=(data.examMistakes||[]);
 content=`<div class="inner-panel"><h3>考试错题记录：${mistakes.length} 道</h3><p class="secondary-info">只汇总正式期中、期末考试错题。考试完成后原考试页也会提供同题型巩固训练。</p>${mistakes.length?mistakes.slice(-30).reverse().map((q,i)=>`<div class="wm-exam-row"><div><strong>${escapeHTML(String(q.word||q.topic||q.type||'考试错题'))}</strong><small>正确答案：${escapeHTML(String(q.answer||q.cn||''))}</small></div></div>`).join(''):'<p class="secondary-info">尚无可回顾的历史错题；以前的考试没有保存逐题记录，不能自动恢复。</p>'}<button class="primary-action" type="button" data-route="journey">进入考试与错题训练</button></div>`;
 }else if(page==='register'||page==='login'){
 name=window.WMAuth?.user?'账户':page==='register'?'注册':'登录';
 english=window.WMAuth?.user?'Account':page==='register'?'Register':'Log In';
 content=accountPanel(page);
 }else if(page==='journey'){
 name='成长之路';english='Level Up'; content='__JOURNEY__';
 }else if(page==='settings'){
 name='设置';english='Settings';
 content=`<div class="inner-panel"><div class="setting-row"><span>声音<small>Sound</small></span><button class="toggle" data-action="sound" type="button">${data.sound?'开启':'关闭'}<small>${data.sound?'On':'Off'}</small></button></div><label class="input-label" for="accent">英语口音 · English Accent</label><select id="accent" class="input"><option value="en-GB" ${data.accent==='en-GB'?'selected':''}>英式英语 · British English</option><option value="en-US" ${data.accent==='en-US'?'selected':''}>美式英语 · American English</option></select><label class="input-label" for="azureVoice" style="margin-top:12px">AI 英语配音角色 · English Voice</label><select id="azureVoice" class="input">${(data.accent==='en-GB'?[['en-GB-SoniaNeural','Sonia · 英式女声'],['en-GB-RyanNeural','Ryan · 英式男声']]:[['en-US-JennyNeural','Jenny · 美式女声'],['en-US-AriaNeural','Aria · 美式女声'],['en-US-GuyNeural','Guy · 美式男声']]).map(v=>`<option value="${v[0]}" ${data.azureVoice===v[0]?'selected':''}>${v[1]}</option>`).join('')}</select><label class="input-label" for="azureChineseVoice" style="margin-top:12px">AI 中文配音角色 · Chinese Voice</label><select id="azureChineseVoice" class="input">${[['zh-CN-XiaoxiaoNeural','晓晓 · 中文女声'],['zh-CN-XiaoyiNeural','晓伊 · 中文女声'],['zh-CN-YunxiNeural','云希 · 中文男声']].map(v=>`<option value="${v[0]}" ${data.azureChineseVoice===v[0]?'selected':''}>${v[1]}</option>`).join('')}</select><button type="button" class="secondary-action" data-action="voice-test">试听所选AI声音 · Preview Voice</button>${window.WMGlobalSettings?.speedControlMarkup?.()||''}<p class="secondary-info">Azure在线AI英语朗读：播放速度只影响播放，不重新生成音频；相同文本及配音角色共用云端缓存。</p></div>`;
 }else {name='首页';english='Home';}
 return `<section class="subpage ${page==='results'?'v6431-results':['login','register'].includes(page)?'wm-auth-page':''}"><div class="subhead"><button type="button" data-route="home" class="back" aria-label="返回首页">${icon('back')}</button><div class="bilingual-head"><h2>${name}</h2><p>${english}</p></div></div>${content}<button type="button" data-route="home" class="back-home">返回首页<small>Back to Home</small></button></section>`;
}

return {subpage};
})();

async function loadFeature(route,container,context){
 if(route!=='journey')return null;
 return mountKindergarten(container,context);
}
function mountKindergarten(container,context){
 let closed=false;
 const holder=document.createElement('section');holder.className='subpage';
 holder.innerHTML=subpage('journey',context.data).replace('__JOURNEY__',journeyPage());
 container.append(holder);
 const EXAM_HTML="<!doctype html><html lang=\"zh-CN\"><head><meta charset=\"UTF-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\"><style>\n*{box-sizing:border-box}body{margin:0;padding:15px 12px 5px;font-family:-apple-system,BlinkMacSystemFont,'PingFang SC',sans-serif;color:#613596;background:#fdfbff}.shell{max-width:660px;margin:auto}.head{border-radius:16px;padding:18px;background:#efe4ff}h1{font-size:21px;margin:4px 0 8px}p{line-height:1.7}.muted{color:#916fae;font-size:13px}.panel{border:1px solid #e2d3f1;border-radius:14px;padding:14px;margin-top:12px;background:white}.question{font-weight:700;font-size:17px;line-height:1.7}.options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin-top:14px}button{font:inherit;cursor:pointer;min-width:0;white-space:normal;overflow-wrap:anywhere;border:1px solid #d8c5ed;background:#faf7ff;color:#603497;border-radius:10px;padding:13px 8px}button:disabled{opacity:.5}.action{width:100%;margin-top:12px;background:#dec8fa;font-weight:700}.feedback{padding:12px;border-radius:10px;background:#f7f0ff;margin-top:12px}.progress{display:flex;justify-content:space-between;color:#9876b6;font-size:13px}.hidden{display:none!important}.row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.tiles button{min-width:38px;font-size:17px;font-weight:700}.answer{border:1px dashed #bd99df;border-radius:9px;padding:12px;min-height:48px;margin-top:12px;overflow-wrap:anywhere}.good{color:#277a50}.bad{color:#b34753}\n.stage-link{width:100%;font:inherit;cursor:pointer}.stage-link:focus-visible{outline:3px solid #8c5aca}.wm-stats-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:15px 0}.wm-exam-stats{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.wm-stat{border:1px solid #e4d4f6;border-radius:15px;background:#fff;text-align:center;padding:15px 5px;display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0;color:#613493}.wm-stat svg{height:24px;width:24px}.wm-stat strong{font-size:25px}.wm-stat span{font-size:13px;font-weight:600}.wm-stat small{font-size:10px;color:#9c81b6}.wm-exam-list{display:flex;flex-direction:column;gap:10px;margin:14px 0}.wm-exam-row{background:white;border:1px solid #e3d5f5;border-radius:13px;padding:12px;display:flex;align-items:center;gap:9px}.wm-exam-row>div{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}.wm-exam-row strong{font-size:12px}.wm-exam-row small{font-size:10px;color:#9478b6}.wm-exam-row b{font-size:15px;white-space:nowrap}.wm-mini-action{font:inherit;font-size:11px;color:#643b9c;background:#f5eeff;border:1px solid #d8c4f0;border-radius:9px;padding:8px;white-space:nowrap}</style></head><body><main class=\"shell\"><header class=\"head\"><div>单词消消乐 · PTE 基础能力模拟考试</div><h1 id=\"title\">分级模拟考试</h1><div class=\"muted\" id=\"intro\">20道题 · 分级练习 · 错题同类强化5次</div></header><section class=\"panel\" id=\"stage\"></section></main><script>\nlet grade,week,pool=[],exam=[],i=0,results=[],remedials=[],phase='exam',rindex=0,remCount=0,choiceIndex=[],selected=[],locked=false;const el=id=>document.getElementById(id);const clean=s=>String(s||'').replace(/（[^）]*）/g,'').replace(/\\([^)]*\\)/g,'').trim();const escape=s=>String(s).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[c]));\nfunction say(v){const V=parent.WMMicrosoftVoice;if(!V)return;const audio=window.__goldyAudio||(window.__goldyAudio=new Audio());const voice=window.__goldyVoice||(window.__goldyVoice=new V(audio));voice.play(v,'en-GB',.88).catch(()=>{})}\nfunction shuffle(array,seed){return array.map((v,j)=>({v,k:(j*37+seed*19)%97})).sort((a,b)=>a.k-b.k).map(x=>x.v)}\nfunction startExam(g,w){grade=g;week=w;const src=parent.WM_DRAFT_LESSONS||{};const indices=w===20?Array.from({length:18},(_,j)=>j+2):Array.from({length:19},(_,j)=>j+21);pool=indices.map(k=>({week:k,...src[g+'-'+k]})).filter(x=>x.vocabulary?.length&&x.story);if(!pool.length){el('stage').textContent='题库暂未准备好';return}el('title').textContent=(w===20?'期中考试':'期末考试')+' · '+({junior:'学习阶段 1',middle:'学习阶段 2',senior:'学习阶段 3'}[g]||'旧课程');exam=[];for(let j=0;j<20;j++)exam.push(makeQuestion(['audio','topic','reading','spelling'][j%4],j));draw()}\nfunction makeQuestion(type,j,override){const l=pool[(j*7+3)%pool.length];const pair=l.vocabulary[(j*3+1)%l.vocabulary.length];const w=pair[0],cn=clean(pair[1]);const all=pool.flatMap(x=>x.vocabulary||[]).map(x=>({w:x[0],cn:clean(x[1])})).filter(x=>x.cn&&x.w);const distract=all.filter(x=>x.cn!==cn&&x.w!==w).slice((j*11)%Math.max(1,all.length-4)).slice(0,3).map(x=>x.cn);const others=[...new Set([...distract,...all.map(x=>x.cn)])].filter(x=>x!==cn).slice(0,3);const opts=shuffle([cn,...others],j);return {type,word:w,cn,story:l.story,topic:l.titleZh,opts,answer:cn,week:l.week}}\nfunction question(){return phase==='exam'?exam[i]:remedials[rindex]}\nfunction finishAnswer(ok){if(locked)return;locked=true;const q=question();parent.WMPracticeAssessment?.record({skill:q.type==='reading'?'reading':q.type==='spelling'?'writing':'listening',id:'course:'+grade+':'+q.type+':'+q.word,word:q.word,level:'A1',correct:ok});const feedback=el('feedback');feedback.classList.remove('hidden');feedback.className='feedback '+(ok?'good':'bad');feedback.textContent=(ok?'✓ 正确！':'✗ 错误。')+' 正确答案：'+(q.type==='spelling'?q.word:q.answer);el('next').classList.remove('hidden');el('next').textContent=phase==='exam'?(i===19?'查看成绩':'下一题 →'):(rindex===remedials.length-1?'完成错题训练':'下一道巩固题 →');if(phase==='exam')results[i]={ok,q};else remCount+=ok?1:0;}\nfunction draw(){locked=false;const q=question();const stage=el('stage');stage.replaceChildren();if(!q)return;const progress=document.createElement('div');progress.className='progress';progress.textContent=phase==='exam'?'正式练习 '+(i+1)+' / 20':'错题强化 '+(rindex+1)+' / '+remedials.length;stage.append(progress);const name=document.createElement('h2');name.style.fontSize='17px';name.textContent={audio:'听力：听单词选含义',topic:'听力：听短文选主题',reading:'阅读：理解单词含义',spelling:'写作：拼出听到的单词'}[q.type];stage.append(name);const prompt=document.createElement('div');prompt.className='question';prompt.textContent=q.type==='audio'?'请听英文录音，选择正确的中文含义。':q.type==='topic'?'请听完整短文，选择录音的主要话题。':q.type==='reading'?'阅读这个英文单词，选出正确的中文含义：'+q.word:'请听单词，然后按正确顺序拼写。';stage.append(prompt);\nif(q.type!=='reading'){const b=document.createElement('button');b.className='action';b.textContent='🔊 播放录音 · Listen';b.onclick=()=>say(q.type==='topic'?q.story:q.word);stage.append(b)}\nif(q.type==='topic'){const opts=[q.topic,...pool.filter(x=>x.titleZh!==q.topic).slice(0,3).map(x=>x.titleZh)];q.answer=q.topic;optionButtons(stage,shuffle(opts,i+5),q.answer)}else if(q.type!=='spelling')optionButtons(stage,q.opts,q.answer);else spell(stage,q);\nconst fb=document.createElement('div');fb.id='feedback';fb.className='feedback hidden';stage.append(fb);const next=document.createElement('button');next.id='next';next.className='action hidden';next.onclick=()=>{if(phase==='exam'){if(i<19){i++;draw()}else showScore()}else if(rindex<remedials.length-1){rindex++;draw()}else showDone()};stage.append(next)}\nfunction optionButtons(stage,opts,answer){const grid=document.createElement('div');grid.className='options';for(const val of opts){const b=document.createElement('button');b.textContent=val;b.onclick=()=>finishAnswer(val===answer);grid.append(b)}stage.append(grid)}\nfunction spell(stage,q){let picks=[];const chars=shuffle([...q.word.toLowerCase()],i+37);const box=document.createElement('div');box.className='answer';stage.append(box);const row=document.createElement('div');row.className='row tiles';stage.append(row);const buttons=[];chars.forEach((c,j)=>{const b=document.createElement('button');b.textContent=c;b.onclick=()=>{if(locked)return;picks.push({c,j});b.disabled=true;box.textContent=picks.map(x=>x.c).join('');if(picks.length===chars.length)finishAnswer(box.textContent.toLowerCase()===q.word.toLowerCase())};row.append(b);buttons.push(b)});const reset=document.createElement('button');reset.textContent='重新排列';reset.className='action';reset.onclick=()=>{if(locked)return;picks=[];box.textContent='';buttons.forEach(b=>b.disabled=false)};stage.append(reset)}\nfunction showScore(){const score=results.filter(x=>x.ok).length*5;parent.postMessage({source:'wordmatch-course',type:'exam',grade,week,skill:'pte-exam',score,mistakes:results.filter(x=>!x.ok).map(x=>({type:x.q.type,word:x.q.word,cn:x.q.cn,answer:x.q.answer,topic:x.q.topic}))},'*');const wrong=results.filter(x=>!x.ok);const stage=el('stage');stage.replaceChildren();const h=document.createElement('h2');h.textContent='模拟考试成绩：'+score+' / 100';stage.append(h);const p=document.createElement('p');p.textContent=wrong.length?'答错 '+wrong.length+' 道；每道错题将安排5道同题型、不同内容的巩固练习。':'20道题全部正确，做得很好！';stage.append(p);if(wrong.length){remedials=[];wrong.forEach((r,n)=>{for(let k=0;k<5;k++){const quest=makeQuestion(r.q.type,(n*11+k+2));if(quest.type===r.q.type&&quest.word===r.q.word)quest.word=pool[(n+k+1)%pool.length].vocabulary[0][0];remedials.push(quest)}});const b=document.createElement('button');b.className='action';b.textContent='开始错题巩固（'+remedials.length+'题）';b.onclick=()=>{phase='remedial';rindex=0;remCount=0;draw()};stage.append(b)}else{const b=document.createElement('button');b.className='action';b.textContent='重新考试';b.onclick=()=>{phase='exam';i=0;results=[];draw()};stage.append(b)}}\nfunction showDone(){const stage=el('stage');stage.replaceChildren();const h=document.createElement('h2');h.textContent='本次错题强化完成';stage.append(h);const p=document.createElement('p');p.textContent='共完成 '+remedials.length+' 道同类型巩固练习，正确 '+remCount+' 道。考试原始成绩不因复习而改变。';stage.append(p);const b=document.createElement('button');b.className='action';b.textContent='重新做20题模拟考试';b.onclick=()=>{phase='exam';i=0;results=[];draw()};stage.append(b)}\n<\/script></body></html>\n";
 const original=holder.innerHTML;
 const firstStage=holder.querySelector('.legacy-course-link');
 if(!firstStage)return null;
 firstStage.style.cursor='pointer';firstStage.setAttribute('role','button');firstStage.tabIndex=0;
 let frame=null, lessonFrame=null, back=null, toMap=null;
 function size(f){if(!f||f.hidden)return;try{const d=f.contentDocument;const children=[...d.body.children].filter(x=>getComputedStyle(x).display!=='none');const last=children.at(-1);const rect=last?.getBoundingClientRect();const height=rect?rect.bottom:0;f.style.height=Math.max(160,Math.ceil(height+16))+'px'}catch(e){}}
 // These documents are legacy navigation and exercise templates. Translate their
 // stage captions at the archive entry, with the grade IDs and week records intact.
 function archiveStageLabels(html){
  const labels = [
   ['幼儿园小班','学习阶段 1'], ['Kindergarten Learning Journey','Legacy Learning Journey'],
   ['Kindergarten Curriculum','Legacy Curriculum'], ['Kindergarten','Legacy Course'],
   ['幼儿园','旧课程'], ['小学 · Primary School','待分级路线 2 · Unrated Route 2'],
   ['小班','学习阶段 1'], ['中班','学习阶段 2'], ['大班','学习阶段 3'],
   ['Junior Class','Learning Stage 1'], ['Middle Class','Learning Stage 2'], ['Senior Class','Learning Stage 3']
  ];
  for(const [legacy,display] of labels) html=html.replaceAll(legacy,display);
  return html;
 }
 function mkFrame(src,title){let f=document.createElement('iframe');f.title=title;f.style.cssText='border:0;display:block;width:100%;min-height:160px;background:white;';const base=new URL('./',window.location.href).href;f.srcdoc=archiveStageLabels(src).replace('<head>','<head><base href="'+base+'">');return f;}
 function goMap(){if(lessonFrame){lessonFrame.contentWindow?.goldyStopLegacyCourseVoice?.();lessonFrame.hidden=true;lessonFrame.style.display="none";}if(toMap){toMap.hidden=true;}frame.hidden=false;frame.style.display="block";back.hidden=false;size(frame);window.scrollTo(0,0)}
 function openLesson(week,grade){
  if(lessonFrame){lessonFrame.contentWindow?.goldyStopLegacyCourseVoice?.();lessonFrame.remove();toMap?.remove();lessonFrame=null;toMap=null;}
  if(!lessonFrame){
   toMap=document.createElement('button');toMap.className='back';toMap.style.cssText='display:block;margin:12px 0 0;padding:11px 12px;width:100%;border-radius:12px;background:#eadbfa;color:#623594;text-align:center';toMap.textContent='← 返回课程地图';toMap.onclick=goMap;lessonFrame=mkFrame((week===20||week===40)?EXAM_HTML:LESSON_HTML,(week===20||week===40)?'PTE分级模拟考试':'V13教学课程');holder.append(lessonFrame);holder.append(toMap);

   lessonFrame.addEventListener('load',()=>{if(closed)return;configureLesson();new ResizeObserver(()=>size(lessonFrame)).observe(lessonFrame.contentDocument.body);new MutationObserver(()=>requestAnimationFrame(()=>size(lessonFrame))).observe(lessonFrame.contentDocument.body,{childList:true,subtree:true,attributes:false});});
  }
  function configureLesson(){const d=lessonFrame.contentDocument,w=lessonFrame.contentWindow;if(week===20||week===40){w?.startExam?.(grade,week);frame.hidden=true;frame.style.display='none';back.hidden=true;lessonFrame.hidden=false;lessonFrame.style.display='block';toMap.hidden=false;size(lessonFrame);window.scrollTo(0,0);return;}if(!w?.WORD_MATCH_KG_DATA)return;
   Object.assign(w.WORD_MATCH_KG_DATA.lessons,window.WM_DRAFT_LESSONS);
   d.querySelector('#gradeSelect').value=grade;d.querySelector('#weekSelect').value=String(week);
   d.querySelector('#weekSelect').dispatchEvent(new Event('change',{bubbles:true}));
   if(!d.querySelector('#wm-integration')){let s=d.createElement('style');s.id='wm-integration';s.textContent='.selects{display:none!important}.vocab b{overflow-wrap:anywhere;word-break:break-word;font-size:clamp(10px,2.7vw,13px)}.vocab small{overflow-wrap:anywhere;word-break:break-word}.foot,.translation,.story,.panel,.work,.muted{overflow-wrap:anywhere;word-break:break-word;white-space:normal}.vocab button{overflow:hidden}.app>.back{display:none!important}.hero{display:flow-root!important;height:auto!important;min-height:0!important;margin-bottom:18px!important;overflow:visible!important}#lesson{display:flow-root;clear:both;min-width:0}.nav{clear:both!important;position:relative!important;z-index:1!important;margin:0 0 12px!important;grid-template-columns:repeat(3,minmax(0,1fr))!important}.nav button{min-width:0;max-width:100%;overflow-wrap:anywhere}#pte-groups{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;max-width:100%}#pte-ex .row{display:flex!important;flex-wrap:wrap!important;max-width:100%;gap:6px}#pte-ex .row>button{min-width:0!important;max-width:100%;flex:1 1 30%;overflow-wrap:anywhere;white-space:normal}#pte-ex,.panel{min-width:0;max-width:100%;overflow-wrap:anywhere}body{overflow-x:hidden}';d.head.append(s)}
   // Beginner practice: kindergarten teaches its own weekly words and short phrases before formal PTE tasks.
   const pteGroups=d.querySelector('#pte-groups');
   if(pteGroups){const panel=pteGroups.closest('section');if(panel)panel.remove();}
   if(false){const panel=null;
    if(panel&&!panel.dataset.wmBeginner){panel.dataset.wmBeginner='1';panel.replaceChildren();
     const heading=d.createElement('h2');heading.textContent='PTE 预备训练 · 从零开始';panel.append(heading);
     const intro=d.createElement('p');intro.className='muted';intro.textContent='旧课程先练听懂单词、认识短句和简单跟读。正式PTE长篇听力总结等题型将在高级阶段逐步学习。';panel.append(intro);
     const task=d.createElement('div');task.className='work';task.style.cssText='max-width:100%;min-width:0;overflow-wrap:anywhere';panel.append(task);
     const words=(w.WORD_MATCH_KG_DATA.lessons[grade+'-'+week]||{}).vocabulary||[];
     const cards=words.slice(0,Math.min(5,words.length));let k=0;
     const title=d.createElement('h3');const play=d.createElement('button');play.className='outline';play.textContent='🔊 听一听 · Listen';const explain=d.createElement('p');explain.className='muted';const opts=d.createElement('div');opts.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-width:100%';const feedback=d.createElement('p');feedback.className='muted';task.append(title,play,explain,opts,feedback);
     function drawBasic(){if(!cards.length){task.textContent='本周词汇暂未填写';return;}let word=cards[k%cards.length];title.textContent='第 '+(k+1)+' / '+cards.length+' 题 · 听音选中文';explain.textContent='先听英语单词，再选择正确的中文意思。';feedback.textContent='';opts.replaceChildren();play.onclick=()=>{const V=window.WMMicrosoftVoice;if(!V)return;const voice=w.__goldyVoice||(w.__goldyVoice=new V(new Audio()));voice.play(word[0],'en-GB',.88).catch(()=>{});};const distract=cards.filter(x=>x!==word).slice(0,3);const candidates=[word,...distract].sort((a,b)=>((a[0].length*7+k)%11)-((b[0].length*7+k)%11));for(const pair of candidates){const b=d.createElement('button');b.className='outline';b.style.cssText='min-width:0;white-space:normal;overflow-wrap:anywhere;padding:10px';b.textContent=pair[1];b.onclick=()=>{if(pair===word){feedback.textContent='✓ 答对了！ '+word[0]+' · '+word[1];b.disabled=true;const next=d.createElement('button');next.className='outline';next.textContent=k+1<cards.length?'下一题 →':'再练一次 ↻';next.onclick=()=>{k=(k+1)%cards.length;drawBasic()};feedback.append(' ',next);}else feedback.textContent='再听一次，试试看。';};opts.append(b)}}drawBasic();
    }
   }
   frame.hidden=true;frame.style.display="none";back.hidden=true;lessonFrame.hidden=false;lessonFrame.style.display="block";toMap.hidden=false;size(lessonFrame);window.scrollTo(0,0);
  }
  if(lessonFrame.contentDocument?.readyState==='complete'&&lessonFrame.contentWindow.WORD_MATCH_KG_DATA)configureLesson();
  else lessonFrame.addEventListener('load',configureLesson,{once:true});
 }
 function openMap(){
  holder.replaceChildren();back=document.createElement('button');back.className='back';back.style.cssText='display:block;margin-top:12px';back.textContent='← 返回成长之路';back.onclick=()=>{holder.innerHTML=original;const x=holder.querySelector('.legacy-course-link');x.style.cursor='pointer';x.addEventListener('click',openMap);x.setAttribute('role','button');x.tabIndex=0; x.addEventListener('keydown',e=>{if(e.key==='Enter')openMap()});};
  frame=mkFrame(NAV_HTML,'旧课程导航V1');holder.append(frame);holder.append(back);
  frame.addEventListener('load',()=>{
   if(closed)return;const d=frame.contentDocument;
   d.querySelector('#enter')?.click();if(!d.querySelector('#wm-linewrap')){const st=d.createElement('style');st.id='wm-linewrap';st.textContent='.foot,.details,.sub,.weekstatus,.week strong,.weeken{overflow-wrap:anywhere;word-break:break-word;white-space:normal}.week{min-width:0}';d.head.append(st)}
   function grade(){return ({'学习阶段 1':'junior','学习阶段 2':'middle','学习阶段 3':'senior'})[d.querySelector('#crumb')?.textContent]||'junior'}
   function labels(){const g=grade(); d.querySelectorAll('.week').forEach(btn=>{const i=Number(btn.dataset.week);const lesson=window.WM_DRAFT_LESSONS?.[g+'-'+i];if(lesson){btn.querySelector('.weekstatus').textContent=lesson.titleZh;btn.classList.add('demo')}else if(g==='junior'&&i===1){btn.classList.add('demo')}});size(frame)}
   d.addEventListener('click',e=>{let card=e.target.closest('.week');if(card){const week=Number(card.dataset.week),g=grade();if(window.WM_DRAFT_LESSONS?.[g+'-'+week]||g==='junior'&&week===1){e.preventDefault();e.stopImmediatePropagation();openLesson(week,g);return}}
     if(e.target.closest('[data-class],[data-go]'))setTimeout(labels,0);
   },true);
   new ResizeObserver(()=>size(frame)).observe(d.body);labels();
  });
 }
 if(wmQuickMode==='learn'||wmQuickMode==='match'){
   const current=wmCurrentWeek();
   // Embed the lesson directly without requiring stage/map clicks.
   frame=document.createElement('div');frame.hidden=true;frame.style.display='none';
   back=document.createElement('button');back.hidden=true;back.style.display='none';
   holder.replaceChildren();
   openLesson(current.week,current.grade);
   if(wmQuickMode==='match'){
     const goMatchWhenReady=()=>{const d=lessonFrame?.contentDocument;if(!d)return false;const trigger=d.getElementById('goMatch');if(!trigger)return false;trigger.click();size(lessonFrame);return true};
     lessonFrame.addEventListener('load',()=>setTimeout(goMatchWhenReady,100),{once:true});
     setTimeout(goMatchWhenReady,350);
   }
   // Small link to the existing kindergarten course map.
   const mapLink=document.createElement('button');mapLink.type='button';mapLink.className='wm-map-tiny';mapLink.textContent='‹ 历史学习阶段 1 · 课程地图';
   mapLink.style.cssText='font-size:12px;padding:5px 8px;border:0;background:transparent;color:#7953ab;display:block;margin:4px 0 8px';
   mapLink.onclick=()=>{wmQuickMode='map';context.navigate('journey')};
   holder.prepend(mapLink);
   return ()=>{closed=true;try{lessonFrame?.contentWindow?.goldyStopLegacyCourseVoice?.()}catch(e){}holder.remove()};
 }
 if(wmQuickMode==='map'){openMap();return ()=>{closed=true;holder.remove()};}
 firstStage.addEventListener('click',openMap);
 firstStage.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openMap()}});
 return ()=>{closed=true;try{lessonFrame?.contentWindow?.goldyStopLegacyCourseVoice?.()}catch(e){}holder.remove()};
}








const WM_WEEK_KEY='wordmatch-current-week-v2';
function wmCurrentWeek(){try{const x=JSON.parse(localStorage.getItem(WM_WEEK_KEY)||'{}');return {grade:['junior','middle','senior'].includes(x.grade)?x.grade:'junior',week:Math.max(1,Math.min(40,Number(x.week)||1))}}catch{return {grade:'junior',week:1}}}
function wmSaveWeek(grade,week){try{localStorage.setItem(WM_WEEK_KEY,JSON.stringify({grade,week}))}catch{}}
let wmQuickMode='learn';
const storageKey='word-match-home-preview-v1';
const homeBarrier=document.documentElement.dataset.goldyLearningIdentityBarrier==="1";
const homeOwnerReady=()=>!homeBarrier||window.GoldyLearningSync?.identityReady?.()===true;
const safeRead=()=>{if(!homeOwnerReady())return {};try{return JSON.parse(localStorage.getItem(storageKey)||'{}')}catch{return {}}};
const makeHomeData=stored=>({nickname:typeof stored.nickname==='string'?stored.nickname:'',sound:stored.sound!==false,accent:stored.accent==='en-GB'?'en-GB':'en-US',voiceChoice:typeof stored.voiceChoice==='string'?stored.voiceChoice:'',voiceSpeed:[0.75,0.9,1,1.15,1.3].includes(Number(stored.voiceSpeed))?Number(stored.voiceSpeed):1,learnedWords:Array.isArray(stored.learnedWords)?stored.learnedWords:[],examHistory:Array.isArray(stored.examHistory)?stored.examHistory:[],passedLevels:Array.isArray(stored.passedLevels)?stored.passedLevels:[],
 stage:stored.stage||null,wordsEliminated:Array.isArray(stored.learnedWords)?new Set(stored.learnedWords).size:0,examScores:Array.isArray(stored.examHistory)?stored.examHistory.map(x=>x.score):Array.isArray(stored.examScores)?stored.examScores:[],pteScores:stored.pteScores||{},azureVoice:window.WMMicrosoftVoice?.isRetiredEnglishVoice(stored.azureVoice)?(stored.accent==='en-GB'?'en-GB-SoniaNeural':'en-US-JennyNeural'):(stored.azureVoice||''),azureChineseVoice:window.WMMicrosoftVoice?.isRetiredYunjian?.(stored.azureChineseVoice)?'zh-CN-YunxiNeural':window.WMMicrosoftVoice?.isRetiredEnglishVoice(stored.azureChineseVoice)?'zh-CN-XiaoxiaoNeural':(stored.azureChineseVoice||'zh-CN-XiaoxiaoNeural'),wordsSeen:Array.isArray(stored.wordsSeen)?stored.wordsSeen:[],studyDays:Array.isArray(stored.studyDays)?stored.studyDays:[],examMistakes:Array.isArray(stored.examMistakes)?stored.examMistakes:[]});
const data=makeHomeData(safeRead());
let homeHydrated=homeOwnerReady();
function hydrateOwnedHome(){if(!homeOwnerReady())return false;if(!homeHydrated){Object.assign(data,makeHomeData(safeRead()));homeHydrated=true;}return true;}
const authReturnKey='wm-auth-return';
const signupKey='goldy-auth-pending-verification';
window.WMAuth={user:null,status:'正在连接账户…',pending:false};
let wmFirebase=null;
let wmAuthInit=null;
let returnToAccount=false;
try{
 returnToAccount=sessionStorage.getItem(authReturnKey)==='1';
 sessionStorage.removeItem(authReturnKey);
}catch{}
let page='home';
// Account entry uses the original authentication UI; a safe in-app return path keeps the originating course.
const accountEntryParams=new URLSearchParams(location.search);
const openedFromGlobalAccount=accountEntryParams.get('account')==='1';
function globalAccountReturn(){
 if(!openedFromGlobalAccount)return null;
 const value=accountEntryParams.get('return');
 if(!value)return null;
 try{
  const url=new URL(value,location.origin);
  const appRoot=new URL('./',location.href);
  const allowed=new Set(['index.html','english-gem.html','word-match.html','sentence-game.html','assessment.html','course-guide.html','walkman.html','speaking-study.html','reading-study.html','writing-study.html','growth-road.html','learning-stats.html','level-road.html','level-activities.html','classroom-road.html']);
  const file=url.pathname.slice(appRoot.pathname.length);
  return url.origin===location.origin&&url.pathname.startsWith(appRoot.pathname)&&(file===''||allowed.has(file))?url.href:null;
 }catch{return null;}
}

function learningSyncPanel(){
 const state=window.GoldyLearningSync?.state();
 const labels={
  connecting:'正在连接学习存档…', synced:'学习记录已同步。',
  pending:'学习记录已保存在本机，正在同步。', offline:'离线中，学习记录将在联网后同步。',
  'config-error':'云端存档暂不可用，请检查 Firebase 数据库和权限。',
  'local-error':'本机存储写入失败，请检查浏览器空间后重试。',
  error:'云端同步暂未完成，系统会重试。'
 };
 const legacy=window.GoldyLearningSync?.legacyAvailable();
 const migrate=legacy?'<button class="secondary-action" type="button" data-learning-import>导入这台设备的旧学习记录</button>':'';
 return '<p class="secondary-info" role="status">'+(labels[state]||'学习记录保存在本机。')+'</p>'+migrate;
}
function needsLegacyPassword(user){
 return Boolean(user?.email && user.providerData?.some(p=>p.providerId==='google.com') &&
  !user.providerData.some(p=>p.providerId==='password'));
}
function authCrest(title,caption){
 return `<div class="wm-auth-hero">
  <div class="wm-auth-orbit" aria-hidden="true">
   <svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="24" stroke="currentColor" opacity=".6"/><circle cx="32" cy="32" r="20" stroke="currentColor" opacity=".3" stroke-dasharray="1 3"/><path d="M32 17c2.2 8.8 6.2 12.8 15 15-8.8 2.2-12.8 6.2-15 15-2.2-8.8-6.2-12.8-15-15 8.8-2.2 12.8-6.2 15-15Z" fill="currentColor"/><path d="M48 12v9m-4.5-4.5h9M15 43v8m-4-4h8" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>
  </div>
  <p class="wm-auth-brand">Goldy AI English</p><h3>${title}</h3><p class="wm-auth-caption">${caption}</p>
 </div>`;
}
function accountPanel(route){
 const {user,status,pending}=window.WMAuth||{};
 const message=`<p id="authStatus" class="secondary-info wm-auth-status" role="status">${escapeHTML(status||'')}</p>`;
 const disabled=pending?' disabled':'';
 if(user){
  const verify=user.emailVerified?'':'<button class="secondary-action" type="button" data-auth="verify">重发验证邮件 · Resend verification</button>';
  const setup=needsLegacyPassword(user)?`<details class="wm-auth-email-form" ${WMAuth.legacyRecent?'open':''}><summary>为原账号设置游戏密码 · Set a game password</summary>
  <p class="secondary-info">用同一邮箱加游戏密码登录，原有进度不变。请勿填写邮箱本身的密码。</p>
  <form class="wm-auth-fields" data-auth-form="set-game-password"><label class="input-label" for="authGamePassword">新游戏密码 · New game password</label>
  <input id="authGamePassword" class="input" type="password" autocomplete="new-password" minlength="6" required>
  <button class="secondary-action" type="submit" data-auth-submit${disabled}>保存游戏密码 · Save game password</button></form>
  ${WMAuth.legacyRecent?`<button class="secondary-action" type="button" data-auth="legacy-reauth"${disabled}>验证原账号 · Verify existing account</button>`:''}</details>`:'';
  return `<section class="inner-panel wm-account wm-auth-signed" aria-label="账户">${authCrest('我的魔法档案','My Learning Account')}<p class="wm-auth-badge">✓ 已登录 · Signed in</p><p id="authUserInfo" class="wm-auth-email">${escapeHTML(user.email||user.displayName||'学习账户')}</p>${message}${setup}<div class="wm-auth-actions">${verify}<button class="secondary-action" type="button" data-auth="logout"${disabled}>退出登录 · Log out</button></div><div id="goldy-learning-status">${learningSyncPanel()}</div></section>`;
 }
 const register=route==='register';
 const legacy=`<details class="wm-auth-email-form"><summary>旧账号迁移 · Existing account migration</summary>
 <p class="secondary-info">仅限以前用 Google 登录又没有游戏密码的玩家。请先登录原账号，再设游戏密码。不要重新注册。</p>
 <button class="secondary-action" type="button" data-auth="legacy-google"${disabled}>登录原账号 · Recover existing account</button></details>`;
 return `<section class="inner-panel wm-account" aria-label="账户">
 ${authCrest(register?'开启英语魔法之旅':'欢迎回到AI英语',register?'Create your learning account':'Welcome back, learner')}
 ${message}
 <form class="wm-auth-fields" data-auth-form="${register?'signup':'login'}" novalidate>
 <label class="input-label" for="authEmail">邮箱 · Email</label><input id="authEmail" class="input" type="email" autocomplete="username" inputmode="email" autocapitalize="none" spellcheck="false" placeholder="you@example.com" required>
 <label class="input-label" for="authPassword">游戏密码 · Game password</label><input id="authPassword" class="input" type="password" autocomplete="${register?'new-password':'current-password'}"${register?' minlength="6"':''} required aria-describedby="authPasswordTip">
 <p class="secondary-info" id="authPasswordTip">${register?'请设一个至少 6 位的游戏密码，不要用邮箱本身的密码。':'请输入你为本游戏设置的密码，不是邮箱密码。'}</p>
 <button class="primary-action" type="submit" data-auth-submit${disabled}>${register?'创建游戏账号 · Create game account':'邮箱登录 · Email log in'}</button>
 </form>
 ${register?'':`<button class="secondary-action wm-auth-text" type="button" data-auth="reset"${disabled}>忘记游戏密码 · Reset game password</button>`}
 <button class="secondary-action wm-auth-text" type="button" data-route="${register?'login':'register'}">${register?'已有账号？登录 · Log in':'注册账户 · Create account'}</button>
 ${register?'':legacy}
 <p class="wm-auth-note"><span aria-hidden="true">✦</span> 登录后，学习进度可在不同设备同步。</p></section>`;
}
function authStatus(message) {
 WMAuth.status=message;
 const node=document.getElementById('authStatus');
 if(node)node.textContent=message;
}
function syncAuthUser(user,message){
 const previous=WMAuth.user;
 WMAuth.user=user;
 WMAuth.status=message||(user?(user.emailVerified?'':'请验证邮箱。'):'');
 if(previous?.uid!==user?.uid) WMAuth.legacyRecent=false;
 if(previous?.uid!==user?.uid||previous?.emailVerified!==user?.emailVerified||needsLegacyPassword(previous)!==needsLegacyPassword(user)){
  if(page==='login'||page==='register'){
   if(user&&page==='register')void navigate('login');
   else drawFallback(page);
   window.scrollTo({top:0,behavior:'instant'});
  }else if(page==='home')drawHome();
 }
 authStatus(WMAuth.status);
}
function authError(error){
 switch(error.code){
  case 'auth/popup-closed-by-user':
  case 'auth/cancelled-popup-request':
   return '已取消 Google 登录。';
  case 'auth/unauthorized-domain':
   return '当前网站尚未获准使用 Google 登录。';
  case 'auth/operation-not-allowed':
   return '该登录方式暂未启用，请联系游戏管理员。';
  case 'auth/email-already-in-use':
   return '这个邮箱已有账号。请返回登录或使用「旧账号迁移」，不要重复注册。';
  case 'auth/invalid-email':
   return '邮箱地址不正确，请检查。';
  case 'auth/weak-password':
   return '游戏密码至少需要 6 位。';
  case 'auth/password-does-not-meet-requirements':
   return '这个密码不符合要求。请试用包含大小写字母和数字的较长密码。';
  case 'auth/too-many-requests':
   return '尝试过于频繁，请稍后再试。';
  case 'auth/network-request-failed':
   return '网络连接失败，请重试。';
  case 'auth/invalid-credential':
   return '邮箱或密码不正确，请重试。';
  default:
   return '操作失败：'+(error.code||error.message||'请重试。');
 }
}
function pendingSignup(user) {
 try{
  const row=JSON.parse(sessionStorage.getItem(signupKey)||'null');
  if(!row)return false;
  if(Date.now()-row.at>300000){sessionStorage.removeItem(signupKey);return false;}
  return Boolean(user?.email && user.email.toLowerCase()===row.email);
 }catch{return false;}
}
function clearPendingSignup(){
 try{sessionStorage.removeItem(signupKey)}catch{}
}
async function sendNewAccountVerification(user,{fallback=false}={}){
 const pending=pendingSignup(user);
 if(!pending&&!fallback)return;
 // Before the sync layer reloads into this UID, do not send a request that the reload may interrupt.
 if(!window.GoldyLearningSync?.isCurrentAccount(user.uid))return;
 clearPendingSignup();
 if(user.emailVerified){authStatus('账号已创建，邮箱已验证。');return;}
 authStatus('账号已创建，正在发送验证邮件…');
 try{
  await wmFirebase.sdk.sendEmailVerification(user);
  if(wmFirebase.auth.currentUser?.uid===user.uid)authStatus('账号已创建，验证邮件已发送。请查看收件箱和垃圾邮件。');
 }catch{
  if(wmFirebase.auth.currentUser?.uid===user.uid)authStatus('账号已创建，但验证邮件未发送。请点「重发验证邮件」。');
 }
}
async function initWMFirebase(){
 if(wmFirebase)return;
 if(wmAuthInit)return wmAuthInit;
 wmAuthInit=wireWMFirebase();
 try{return await wmAuthInit;}finally{wmAuthInit=null;}
}
async function wireWMFirebase(){
 try{
  const {auth,sdk}=await window.GoldyLearningSync.connect();
  wmFirebase={auth,sdk};
  sdk.onAuthStateChanged(auth,user=>{
   if(user?.uid!==WMAuth.user?.uid||user?.emailVerified!==WMAuth.user?.emailVerified){
    syncAuthUser(user);
   }else if(!WMAuth.pending&&WMAuth.status==='正在连接账户…')authStatus('');
   if(user)void sendNewAccountVerification(user);
  });
  if(returnToAccount){
   try{
    const result=await sdk.getRedirectResult(auth);
    if(result?.user)syncAuthUser(result.user,'原账号已验证。请设置游戏密码，以后可直接用邮箱登录。');
    else if(auth.currentUser)syncAuthUser(auth.currentUser,'已恢复登录。');
    else authStatus('未完成 Google 登录，请重试。');
   }catch(error){authStatus(authError(error))}
  }
 }catch(error){authStatus('暂时无法连接账户，请重试。')}
}
async function wmAuthAction(action){
 if(WMAuth.pending)return;
 const emailInput=document.getElementById('authEmail');
 const passwordInput=document.getElementById('authPassword');
 const email=emailInput?.value.trim()||'';
 const password=passwordInput?.value||'';
 if(['signup','login','reset'].includes(action)){
  if(!email){authStatus('请填写你的邮箱地址。');emailInput?.focus();return;}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){authStatus('邮箱地址格式不正确，请检查 @ 和后缀。');emailInput?.focus();return;}
 }
 if(['signup','login'].includes(action)&&!password){authStatus('请填写游戏密码，不是邮箱的密码。');passwordInput?.focus();return;}
 if(action==='signup'&&password.length<6){authStatus('游戏密码至少需要 6 位。');passwordInput?.focus();return;}
 WMAuth.pending=true;
 document.querySelectorAll('[data-auth], [data-auth-submit]').forEach(button=>button.disabled=true);
 let signupStarted=false;
 try{
  if(!wmFirebase){
   authStatus('正在连接账户服务…');
   try{await initWMFirebase();}catch{}
   if(!wmFirebase){authStatus('连不上账户服务，请检查网络后重试。');return;}
  }
  const {sdk,auth}=wmFirebase;
  if(action==='signup')authStatus('正在创建游戏账号…');
  else if(action==='login')authStatus('正在登录…');
  else if(action==='reset')authStatus('正在请求重置邮件…');
  if(action==='legacy-google'){
   const provider=new sdk.GoogleAuthProvider();
   authStatus('正在验证原账号…');
   let result;
   try{result=await sdk.signInWithPopup(auth,provider)}
   catch(error){
    if(!['auth/popup-blocked','auth/operation-not-supported-in-this-environment'].includes(error.code))throw error;
    try{sessionStorage.setItem(authReturnKey,'1')}catch{}
    await sdk.signInWithRedirect(auth,provider);
    return;
   }
   syncAuthUser(result.user,'原账号已验证。请设置游戏密码，以后可直接用邮箱登录。');
  }else if(action==='set-game-password'){
   const current=auth.currentUser;
   const input=document.getElementById('authGamePassword');
   const newPassword=input?.value||'';
   if(!needsLegacyPassword(current)||current.uid!==WMAuth.user?.uid)throw Error('请先登录需要迁移的原账号。');
   if(newPassword.length<6)throw Error('游戏密码至少 6 位。');
   try{
    await sdk.updatePassword(current,newPassword);
   }catch(error){
    if(error.code!=='auth/requires-recent-login')throw error;
    WMAuth.legacyRecent=true;
    if(page==='login'||page==='register') drawFallback(page);
    authStatus('请先点「验证原账号」，验证后重新输入游戏密码。');
    return;
   }
   if(auth.currentUser?.uid!==current.uid)return;
   WMAuth.legacyRecent=false;
   if(input) input.value='';
   WMAuth.user=auth.currentUser;
   if(page==='login'||page==='register') drawFallback(page);
   authStatus('游戏密码已保存。以后可用原邮箱和游戏密码登录，学习记录不变。');
  }else if(action==='legacy-reauth'){
   const current=auth.currentUser;
   if(!WMAuth.legacyRecent||!needsLegacyPassword(current)||current.uid!==WMAuth.user?.uid)return;
   const provider=new sdk.GoogleAuthProvider();
   provider.setCustomParameters({login_hint:current.email});
   await sdk.reauthenticateWithPopup(current,provider);
   if(auth.currentUser?.uid!==current.uid)return;
   authStatus('原账号已验证，请重新输入并保存游戏密码。');
  }else if(action==='signup'){
   let saved=false;
   try{sessionStorage.setItem(signupKey,JSON.stringify({email:email.toLowerCase(),at:Date.now()}));saved=true;}catch{}
   signupStarted=true;
   const result=await sdk.createUserWithEmailAndPassword(auth,email,password);
   signupStarted=false;
   if(window.GoldyLearningSync?.isCurrentAccount(result.user.uid)){
    if(pendingSignup(result.user)||!saved){
     syncAuthUser(result.user,'账号已创建。');
     await sendNewAccountVerification(result.user,{fallback:!saved});
    }
   }
  }else if(action==='login'){
   const result=await sdk.signInWithEmailAndPassword(auth,email,password);
   syncAuthUser(result.user,result.user.emailVerified?'邮箱登录成功。':'请打开验证邮件完成邮箱验证。');
  }else if(action==='reset'){
   if(!email)throw Error('请先输入邮箱。');
   await sdk.sendPasswordResetEmail(auth,email);
   authStatus('如果该邮箱已注册，请到收件箱或垃圾邮件里查看重置链接。');
  }else if(action==='verify'){
   if(!auth.currentUser)throw Error('请先登录。');
   await sdk.sendEmailVerification(auth.currentUser);
   authStatus('验证邮件已重新发送。');
  }else if(action==='logout'){
   await sdk.signOut(auth);
   syncAuthUser(null,'已退出登录。');
  }
 }catch(error){
  if(signupStarted)clearPendingSignup();
  try{sessionStorage.removeItem(authReturnKey)}catch{}
  authStatus(authError(error));
 }finally{
  WMAuth.pending=false;
  document.querySelectorAll('[data-auth], [data-auth-submit]').forEach(button=>button.disabled=false);
 }
}
document.addEventListener('submit',e=>{
 const form=e.target.closest?.('[data-auth-form]');
 if(!form)return;
 e.preventDefault();
 void wmAuthAction(form.dataset.authForm);
});
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-auth]');
 if(button)void wmAuthAction(button.dataset.auth);
 if(e.target.closest('[data-learning-import]')){
  if(!confirm('确认把这台设备原先的学习记录合并到当前登录的账号？'))return;
  try{window.GoldyLearningSync.importLegacy()}catch{authStatus('旧学习记录暂未导入，请检查本机存储后重试。')}
 }
});
window.addEventListener('goldy-learning-sync-status',()=>{
 const panel=document.getElementById('goldy-learning-status');
 if(panel)panel.innerHTML=learningSyncPanel();
});
let cleanup=null;
let token=0;
const app=document.getElementById('app');

function meAbilityStats(data,pending=false){
 if(pending)return '<nav class="me-home-stats" aria-label="Learning abilities">'+["English Academy","Words Learned","Golden Radiance"].map((label,i)=>'<button disabled aria-disabled="true" class="v57-stat v57-'+["level","score","ability"][i]+'"><b>'+label+'</b><strong class="v57-value">—</strong><div class="v57-progress" aria-hidden="true"><div class="v57-progress-fill"></div></div></button>').join("")+"</nav>";
 const cefr=WMCEFR.forLesson(window.WMClassGroups?.currentLevel());
 let count=window.WMPracticeAssessment?.allSkillsMastered?.()||0;try{count=window.WMLearningStats?.summary('all').total??count}catch{}
 const exams=(Array.isArray(data.examScores)?data.examScores:[]).filter(n=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=100);
 const average=exams.length?(exams.reduce((a,b)=>a+b,0)/exams.length).toFixed(1).replace(/\.0$/,''):null;
 const entries=[['English Academy',cefr ? cefr.id+' · '+cefr.zh : '待分级','data-route="journey"','v57-level me-stage-value'],['Words Learned',count+' Words','data-learning-stats="true"','v57-score'],['Golden Radiance',average===null?'Pending':average+' Points','data-route="results"','v57-ability']];
 return `<nav class="me-home-stats" aria-label="Learning abilities">${entries.map(([label,value,route,cls])=>{const stats=cls==='v57-score',tag=stats?'a':'button',attrs=stats?'href="learning-stats.html?v=64.56" data-learning-stats="true"':'type="button" '+route;return `<${tag} class="v57-stat ${cls}" ${attrs}><b>${label}</b><strong class="v57-value">${escapeHTML(value)}</strong><div class="v57-progress" aria-hidden="true"><div class="v57-progress-fill"></div></div></${tag}>`}).join('')}</nav>`;
}
function drawHome(){
 app.classList.remove('beach-home');
 const pending=!hydrateOwnedHome();
 const summary={...data,pteScores:{...data.pteScores}};
 if(!pending)for(const skill of skills){const estimate=window.WMPracticeAssessment?.summary(skill.id);if(estimate)summary.pteScores[skill.id]=estimate.score;}
 app.innerHTML=`${header(Boolean(window.WMAuth?.user))}<section class="section me-overview">${document.documentElement.hasAttribute('data-goldy-training-embed')?'':'<div class="me-stage-row"><div id="me-companions" aria-label="My angel and golden egg"></div></div>'}${meAbilityStats(data,pending)}</section>${pteSummary(summary,pending)}`;
 if(!pending)app.querySelector('.me-home-stats')?.after(WMCEFR.renderSteps(WMCEFR.forLesson(WMClassGroups.currentLevel())?.id));
 window.dispatchEvent(new Event('goldy-me-render'));
}
function fitBeachHome(){
 const viewport=app.querySelector('.home-viewport'),scene=app.querySelector('.home-scene');if(!viewport||!scene)return;
 const style=getComputedStyle(app);const width=app.clientWidth-(parseFloat(style.paddingLeft)||0)-(parseFloat(style.paddingRight)||0);app.style.setProperty('--opening-scenery',getComputedStyle(scene).backgroundImage);const scale=width/852;scene.style.transform='scale('+scale+')';viewport.style.height=(1846*scale)+'px';
}
window.addEventListener('resize',fitBeachHome);
window.addEventListener('pageshow',()=>{if(page==='home'&&homeOwnerReady()){try{const stored=JSON.parse(localStorage.getItem(storageKey)||'{}');for(const field of ['wordsEliminated','learnedWords','examScores','passedLevels','pteScores'])if(stored[field]!==undefined)data[field]=stored[field]}catch(e){}drawHome()}});
function drawFallback(route){
 if(page!==route) return;
 const output=subpage(route,data);
 app.innerHTML=route==='journey'?output.replace('__JOURNEY__',journeyPage()):output;
}
async function navigate(route){
 if(!hydrateOwnedHome()&&!["home","login","register"].includes(route))return;
 if(route==='journey'){location.href='growth-road.html';return;}
 if(['listening','speaking','reading','writing'].includes(route)){location.href='./'+route+'.html?v=20';return;}
 ++token; const thisToken=token;
 if(cleanup){try{cleanup()}catch(err){console.warn('Module cleanup',err)}cleanup=null;}
 page=route;
 if(route==='home'){drawHome();return;}
 app.classList.remove('beach-home');
 // Render the existing bilingual preview immediately, while checking for the optional module.
 drawFallback(route);
 // Only subpages get replaced: current home layout is never regenerated by a feature module.
 const preview=app.innerHTML;
 const featureRoot=document.createElement('div');
 const placeholder=document.createElement('div');
 const result=await loadFeature(route,featureRoot,{
   data,
   updateHomeData,
   goHome:()=>navigate('home'),
   navigate,
   emitUpdate:(detail)=>updateHomeData(detail)
 },()=>{});
 if(thisToken!==token){if(result)result();return;}
 if(featureRoot.childNodes.length){app.replaceChildren(featureRoot);cleanup=result;}
 else if(route!=='login'&&route!=='register') {app.innerHTML=preview;}

}
app.addEventListener('change',e=>{if(!hydrateOwnedHome())return;if(e.target.id==='accent'){data.accent=e.target.value;data.voiceChoice='';data.azureVoice='';save();navigate('settings')}if(e.target.id==='voiceChoice'){data.voiceChoice=e.target.value;save()}if(e.target.id==='azureVoice'){data.azureVoice=e.target.value;save()}if(e.target.id==='azureChineseVoice'){data.azureChineseVoice=e.target.value;save()}});
app.addEventListener('click',e=>{
 if(!hydrateOwnedHome()&&!['login','register'].includes(page))return;
 const quick=e.target.closest('[data-quick]');if(quick){if(quick.dataset.quick==='match'){window.WordMatchStandalone.open();return;}wmQuickMode='learn';navigate('journey');window.scrollTo({top:0,behavior:'instant'});return;}
 const route=e.target.closest('[data-route]');
 if(route){if(route.dataset.route==='home'&&(page==='login'||page==='register')){const back=globalAccountReturn();if(back){location.assign(back);return;}}navigate(route.dataset.route);window.scrollTo({top:0,behavior:'instant'});return;}const exam=e.target.closest('[data-exam-grade]');if(exam){window.WordMatchOpenExam?.(exam.dataset.examGrade,Number(exam.dataset.examWeek),exam.dataset.examBlock);return;}
 const action=e.target.closest('[data-action]');if(!action)return;
 if(action.dataset.action==='sound'){data.sound=!data.sound;save();navigate('settings');}
 if(action.dataset.action==='voice-test'){window.WordMatchPreviewAzure?.();}
 if(action.dataset.action==='login'){
  const nick=document.getElementById('nickname')?.value.trim()||'';
  if(!nick)return;
  data.nickname=nick;save();navigate('home');
 }
});
function save(){if(!hydrateOwnedHome())return;try{localStorage.setItem(storageKey,JSON.stringify({nickname:data.nickname,sound:data.sound,accent:data.accent,voiceChoice:data.voiceChoice,voiceSpeed:data.voiceSpeed,stage:data.stage,learnedWords:data.learnedWords,examHistory:data.examHistory,passedLevels:data.passedLevels,wordsEliminated:data.wordsEliminated,examScores:data.examScores,pteScores:data.pteScores,azureVoice:data.azureVoice,azureChineseVoice:data.azureChineseVoice,wordsSeen:data.wordsSeen,studyDays:data.studyDays,examMistakes:data.examMistakes}))}catch{}}
function previewVoice(){if(!data.sound||!window.WMMicrosoftVoice)return;const voice=window.__goldyPreviewVoice||(window.__goldyPreviewVoice=new WMMicrosoftVoice(new Audio()));voice.play('Hello Goldy, welcome to your English learning journey.',data.accent||'en-GB',data.voiceSpeed||.9).catch(e=>{const button=document.querySelector('[data-action=voice-test]');if(button)button.setAttribute('aria-label',e.message)})}

// All learning records below are local practice outcomes, not official PTE scores.
// Only the graded final exam (week 40), never ordinary weekly practice, can advance the learner.
window.addEventListener('message',e=>{
 if(!hydrateOwnedHome())return;
 const frame=document.querySelector('iframe[title="PTE分级模拟考试"]');
 if(!frame||e.source!==frame.contentWindow)return;
 const m=e.data;
 if(!m||m.source!=='wordmatch-course'||m.type!=='exam'||m.skill!=='pte-exam'||!Number.isFinite(m.score))return;
 if(!['junior','middle','senior'].includes(m.grade)||![20,40].includes(m.week))return;
 const score=Math.max(0,Math.min(100,m.score));
 data.examHistory.push({grade:m.grade,week:m.week,skill:m.skill,score,at:new Date().toISOString()});
 data.examScores=data.examHistory.map(x=>x.score);
 if(Array.isArray(m.mistakes)){data.examMistakes.push(...m.mistakes.map(q=>({...q,grade:m.grade,week:m.week})).slice(0,30));data.examMistakes=data.examMistakes.slice(-500);}
 // Provisional pass score 60/100 until the grading rule is finalized.
 if(m.week===40&&score>=60){
  const grades=['junior','middle','senior'],idx=grades.indexOf(m.grade);
  if(grades.slice(0,idx).every(g=>data.passedLevels.includes(g))&&!data.passedLevels.includes(m.grade))data.passedLevels.push(m.grade);
 }
 save();
});
window.addEventListener('message',e=>{if(!hydrateOwnedHome())return;if(e.source!==document.querySelector('iframe[title="V13教学课程"]')?.contentWindow)return;const m=e.data;if(!m||m.source!=='wordmatch-lesson')return;if(m.type==='grade-exam-passed'&&m.week===40&&m.passed===true&&['junior','middle','senior'].includes(m.grade)){const order=['junior','middle','senior'];const idx=order.indexOf(m.grade);if(order.slice(0,idx).every(g=>data.passedLevels.includes(g))&&!data.passedLevels.includes(m.grade)){data.passedLevels.push(m.grade);save();}}if(m.type==='word-seen'&&typeof m.word==='string'){const w=m.word.trim().toLowerCase();if(w&&!data.wordsSeen.includes(w))data.wordsSeen.push(w);const day=new Date().toLocaleDateString('en-CA');if(!data.studyDays.includes(day))data.studyDays.push(day);save();}if(m.type==='week-complete'&&['junior','middle','senior'].includes(m.grade)&&Number.isInteger(m.week)){
  const cur=wmCurrentWeek(),order=['junior','middle','senior'];
  if(cur.grade===m.grade&&cur.week===m.week){
    const next=m.week<40?{grade:m.grade,week:m.week+1}:(order.indexOf(m.grade)<2?{grade:order[order.indexOf(m.grade)+1],week:1}:{grade:'senior',week:40});
    wmSaveWeek(next.grade,next.week);
  }
  save();
}
if(m.type==='learned'&&typeof m.word==='string'){const w=m.word.trim().toLowerCase();if(w&&!data.learnedWords.includes(w)){data.learnedWords.push(w);data.wordsEliminated=data.learnedWords.length;save();}}if(m.type==='exam'&&Number.isFinite(m.score)){data.examHistory.push({grade:m.grade,week:m.week,skill:m.skill,score:Math.max(0,Math.min(100,m.score)),at:new Date().toISOString()});data.examScores=data.examHistory.map(x=>x.score);save();}});
function updateHomeData(update={}){
 if(!hydrateOwnedHome())return;
 if(Object.hasOwn(update,'stage'))data.stage=update.stage;
 if(Number.isFinite(update.wordsEliminated))data.wordsEliminated=Math.max(0,Math.floor(update.wordsEliminated));
 if(Array.isArray(update.examScores))data.examScores=update.examScores;
 if(update.pteScores&&typeof update.pteScores==='object')data.pteScores={...data.pteScores,...update.pteScores};
 // Preserve a loaded feature's UI while data changes; homepage refreshes when revisited.
 save();
 if(page==='home')drawHome();
 else if(!cleanup)drawFallback(page);
}
window.addEventListener('wordmatch:data-changed', e=>updateHomeData(e.detail||{}));
// Explicit historical Azure lesson roles use the existing shared player and exact existing cache identity.
window.WordMatchCreateAzureVoice=(voice,locale,audio=new Audio())=>{
 const Base=window.WMMicrosoftVoice;
 if(!Base||typeof voice!=='string'||!['zh-CN','en-GB','en-US'].includes(locale))throw Error('Microsoft voice unavailable');
 if(Base.isRetiredEnglishVoice(voice))voice=Base.isRetiredYunjian?.(voice)&&locale==='zh-CN'?'zh-CN-YunxiNeural':locale==='en-GB'?'en-GB-SoniaNeural':Base.standardVoice(locale);
 const multilingual=Base.multilingualVoices.includes(voice),effective=multilingual?(locale==='zh-CN'?'zh-CN':'en-US'):Base.legacyLocales[voice];
 if(!effective||effective.split('-')[0]!==locale.split('-')[0])throw Error('Unsupported Microsoft voice or language');
 const identity=multilingual?voice+'~'+effective:voice;
 class LessonMicrosoftVoice extends Base {
  audioKey(text){return {voice,locale:effective,key:new URL('./'+(Base.rawPlaybackTrial?.()?Base.rawAudioNamespace:'__microsoft_audio_v6432__')+'/'+identity+'/'+encodeURIComponent(Base.speechText(text)),location.href).href}}
  getAudio(text,requestedLocale,signal){return super.getAudio(text,effective,signal)}
 }
 return new LessonMicrosoftVoice(audio);
};
window.WordMatchPreviewAzure=async()=>{try{if(window.WMMicrosoftVoice?.voiceSelection?.()){const voice=window.__goldyPreviewVoice||(window.__goldyPreviewVoice=new WMMicrosoftVoice(new Audio()));await voice.play('Hello, welcome to Goldy AI.','en-US',1);return;}const locale=data.accent,voice=data.azureVoice||(locale==='en-GB'?'en-GB-SoniaNeural':'en-US-JennyNeural');const player=window.WordMatchCreateAzureVoice(voice,locale);try{await player.play('Hello! Welcome to our English learning game.',locale,window.WMGlobalSettings?.getReadingSpeed?.()||1)}finally{player.destroy()}}catch(e){if(e?.name!=='AbortError')alert('微软语音试听失败，请稍后重试。')}};window.WordMatchOpenExam=(g,w,b)=>{const ci={junior:0,middle:1,senior:2}[g]||0;const n=/^\d+-\d+$/.test(b||'')?Number(b.split('-')[0]):ci*40+(Number(w)===20?1:21);location.href='assessment.html?level='+n};window.WordMatchHome={navigate,updateHomeData};window.WordMatchVoiceSettings=()=>{const player=window.WMMicrosoftVoice,chosen=player?.voiceSelection?.();return {accent:chosen?player.effectiveLocale('en-GB'):data.accent,sound:data.sound,voiceChoice:data.voiceChoice,voiceSpeed:data.voiceSpeed,azureVoice:chosen?player.voiceFor('en-GB'):data.azureVoice||(data.accent==='en-GB'?'en-GB-SoniaNeural':'en-US-JennyNeural'),azureChineseVoice:chosen?player.voiceFor('zh-CN'):data.azureChineseVoice}};
window.addEventListener('goldy-learning-identity-ready',()=>{if(!homeOwnerReady()){homeHydrated=false;Object.assign(data,makeHomeData({}));if(!['home','login','register'].includes(page)){void navigate('home');return;}}else hydrateOwnedHome();if(page==='home')drawHome()});
drawHome();

window.addEventListener('pageshow',()=>{if(page==='home')drawHome()});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&page==='home')drawHome()});
for(const name of ['wm-assessment-updated','wm-learning-stats-updated'])window.addEventListener(name,()=>{if(page==='home')drawHome()});
window.addEventListener('storage',e=>{if(!homeOwnerReady())return;if(e.key===storageKey){
 const stored=safeRead();
 for(const field of ['wordsEliminated','learnedWords','examHistory','examScores','passedLevels','pteScores','wordsSeen','studyDays','examMistakes']){
  if(stored[field]!==undefined)data[field]=stored[field];
 }
 if(page==='home')drawHome();
}
if((e.key==='wm-practice-assessment-v17'||e.key==='wm-listening-progress-v13'||window.WMLearningStats?.isProgressKey(e.key))&&page==='home'){window.WMPracticeAssessment?.importListening();drawHome()}});

if(openedFromGlobalAccount||returnToAccount||window.GoldyLearningSync?.resumeAccount())void navigate('login');
void initWMFirebase();
