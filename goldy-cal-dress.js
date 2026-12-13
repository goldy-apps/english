/* Goldy Magic English — CAL 1550 wardrobe integration; no course/account/sync changes. */
(()=>{'use strict';
const V='20261213-1710', ROOT='cal-dress-1550/', KEY='goldy.english.cal.outfit.v1', CAL='cal_angel';
const valid=v=>v==='gold'?'gold':'white';
let current='white';try{current=valid(localStorage.getItem(KEY))}catch{}
const path=(frame,mode=current)=>ROOT+valid(mode)+'-'+frame+'.png?v='+V;
const sessions=new WeakMap();let installed=false;
function clear(img){const prev=sessions.get(img);if(prev){clearInterval(prev.wingTimer);clearInterval(prev.blinkTimer);clearTimeout(prev.closeTimer);sessions.delete(img)}}
function setImage(img,action='idle'){
 if(!img)return;clear(img);const s={mode:current,wing:1,closed:false};sessions.set(img,s);
 img.dataset.character=CAL;img.dataset.goldyCalDress='1';img.removeAttribute('data-idle-character');img.style.background='';img.style.visibility='visible';img.alt='Cal Angel';
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const draw=()=>{if(sessions.get(img)!==s)return;const frame=action==='hint'||action==='cheer_fist'||action==='thumbs_up'?'side':'wing'+s.wing+(s.closed?'-blink':'');const url=path(frame,s.mode);if(img.getAttribute('src')!==url)img.src=url};
 img.style.animation=action==='idle'&&!reduced()?'v648AngelFloat 4.1s ease-in-out infinite':'';draw();
 if(action!=='idle'||reduced())return;
 const alive=()=>{if(!img.isConnected||sessions.get(img)!==s){clear(img);return false}return true};
 s.wingTimer=setInterval(()=>{if(!alive()||document.hidden)return;s.wing=s.wing===1?2:1;draw()},1150);
 s.blinkTimer=setInterval(()=>{if(!alive()||document.hidden)return;s.closed=true;draw();s.closeTimer=setTimeout(()=>{s.closed=false;draw()},155)},3500);
}
function lang(){try{return localStorage.getItem('goldy.english.interface-language')==='en'?'en':'zh'}catch{return 'zh'}}
function installWardrobe(C){if(installed||!document.getElementById('home-stage'))return;const entry=document.getElementById('wardrobe-button'),home=document.getElementById('home-stage'),tools=entry?.parentElement;if(!entry||!tools)return;installed=true;
 // Restore only the existing Wardrobe entry; keep the original two tools and their ordering.
 entry.hidden=false;entry.classList.add('v48-tool','goldy-cal-wardrobe-entry');tools.append(entry);
 const style=document.createElement('style');style.textContent=`
 #home-stage #wardrobe-button.goldy-cal-wardrobe-entry{display:flex!important;scale:.8;transform-origin:top right}
 .goldy-cal-wardrobe{box-sizing:border-box;width:min(92vw,420px);max-height:85dvh;overflow:auto;border:2px solid var(--v62-edge,#d9a7e9);border-radius:18px;background:var(--v62-light,#fff9f0);color:var(--v62-deep,#795523);padding:14px;font:inherit;box-shadow:0 10px 30px #0003}
 .goldy-cal-wardrobe::backdrop{background:#0006}.goldy-cal-wardrobe header{position:relative;display:flex;justify-content:center;align-items:center;padding:0 30px;margin:0 0 12px}
 .goldy-cal-wardrobe h2{font-size:16px;line-height:1.3;white-space:nowrap;margin:0}.goldy-cal-wardrobe .goldy-cal-close{position:absolute;right:0;top:-6px;border:0;background:none;color:#c8322e;font-size:26px;width:36px;height:36px;padding:0;line-height:1;cursor:pointer}
 .goldy-cal-wardrobe .goldy-cal-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.goldy-cal-wardrobe .goldy-cal-choice{min-width:0;display:flex;flex-direction:column;align-items:center;padding:6px 4px;gap:5px;border:1px solid var(--v62-edge,#d9a7e9);border-radius:10px;background:#fff9;color:inherit;cursor:pointer;font:inherit}
 .goldy-cal-wardrobe .goldy-cal-choice[aria-pressed=true]{outline:2px solid var(--v62-deep,#8a61ac)}.goldy-cal-wardrobe .goldy-cal-choice img{width:100%;height:clamp(108px,40vw,170px);object-fit:contain;display:block}.goldy-cal-wardrobe .goldy-cal-choice span{font-size:12px;white-space:nowrap}.goldy-cal-wardrobe p{font-size:12px;margin:9px 0 0;text-align:center}
 `;document.head.append(style);
 const dlg=document.createElement('dialog');dlg.className='goldy-cal-wardrobe';dlg.setAttribute('aria-labelledby','goldy-cal-wardrobe-title');
 const header=document.createElement('header'),title=document.createElement('h2'),x=document.createElement('button');title.id='goldy-cal-wardrobe-title';x.type='button';x.className='goldy-cal-close';x.textContent='×';x.onclick=()=>dlg.close();header.append(title,x);const grid=document.createElement('div');grid.className='goldy-cal-grid';const note=document.createElement('p');dlg.append(header,grid,note);home.append(dlg);
 const labels={zh:{entry:'装扮',en:'Wardrobe',title:'卡乐天使 · 装扮',close:'关闭',white:'初始素装',gold:'金羽蓝晶',note:'选择装扮后使用卡乐天使。'},en:{entry:'Wardrobe',en:'Dress up',title:'Cal Angel · Wardrobe',close:'Close',white:'Simple Outfit',gold:'Golden Feathers',note:'Choosing an outfit selects Cal Angel.'}};
 function refreshEntry(){const l=labels[lang()];entry.setAttribute('aria-label',l.entry);entry.replaceChildren();const ic=document.createElement('span');ic.className='v48-tool-icon';ic.innerHTML='<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 7 8 10 3 18l7 4 3-4v15h14V18l3 4 7-4-5-8-6-3c-1 5-11 5-12 0Z"/></svg>';const txt=document.createElement('span');txt.className='v48-tool-text';txt.textContent=lang()==='zh'?'Wardrobe':'Wardrobe';const small=document.createElement('small');small.textContent=lang()==='zh'?'装扮':'Dress up';txt.append(small);entry.append(ic,txt)}
 function render(){const l=labels[lang()];title.textContent=l.title;x.setAttribute('aria-label',l.close);note.textContent=l.note;grid.replaceChildren();const isCal=C.read().slots[0]===CAL;
  for(const mode of ['white','gold']){const b=document.createElement('button'),im=document.createElement('img'),caption=document.createElement('span');b.type='button';b.className='goldy-cal-choice';b.dataset.outfit=mode;b.setAttribute('aria-pressed',String(isCal&&current===mode));im.src=path('thumb',mode);im.alt=l[mode];caption.textContent=l[mode];b.append(im,caption);b.onclick=()=>{current=mode;try{localStorage.setItem(KEY,mode)}catch{}const state=C.read();state.slots=[CAL,...state.slots.slice(1).filter(id=>id!==CAL)].slice(0,2);C.save(state);dlg.close()};grid.append(b)}
 }
 entry.onclick=e=>{e.preventDefault();e.stopImmediatePropagation();render();if(!dlg.open)dlg.showModal()};dlg.addEventListener('click',e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}});
 window.addEventListener('goldy:languagechange',()=>{refreshEntry();if(dlg.open)render()});refreshEntry();
}
window.GoldyCalDress={path,setImage,installWardrobe,selected:()=>current,geometry:{width:1086,height:1448,bounds:[4, 28, 1082, 1410]},gem:()=>current==='white'?[982,171]:[970,255]};
// Preload two idle frames and side pose for the current outfit; other images load on use.
for(const f of ['wing1','wing2','wing1-blink','wing2-blink','side']){const i=new Image();i.src=path(f)}
window.addEventListener('storage',e=>{if(e.key!==KEY)return;current=valid(e.newValue);window.dispatchEvent(new Event('wm-companions-change'))});
})();
