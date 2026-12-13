/* Goldy Magic English — CAL 1550 wardrobe integration; no course/account/sync changes. */
(()=>{'use strict';
const V='20261214-0223', ROOT='cal-dress-1550/', KEY='goldy.english.cal.outfit.v1', CAL='cal_angel', JACK='jack_angel';
const valid=v=>['gold','new','ivory'].includes(v)?v:'white';
let current='white';try{current=valid(localStorage.getItem(KEY))}catch{}
const path=(frame,mode=current,actor=CAL)=>{const outfit=valid(mode);if(outfit==='ivory')return 'cal-dress-0219/'+(frame==='thumb'?'thumb':(actor===JACK?'jack-':'cal-')+frame)+'.webp?v='+V;return ROOT+outfit+'-'+frame+(outfit==='new'?'.webp':'.png')+'?v='+V};
const sessions=new WeakMap();let installed=false;
function clear(img){const prev=sessions.get(img);if(prev){clearInterval(prev.wingTimer);clearInterval(prev.blinkTimer);clearTimeout(prev.closeTimer);sessions.delete(img)}}
function setImage(img,action='idle',actor=CAL){
 if(!img)return;clear(img);const s={mode:current,wing:1,closed:false};sessions.set(img,s);
 img.dataset.character=actor;img.dataset.goldyCalDress='1';img.removeAttribute('data-idle-character');img.style.background='';img.style.visibility='visible';img.alt=actor===JACK?'Jack Angel':'Cal Angel';
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const draw=()=>{if(sessions.get(img)!==s)return;const frame=action==='hint'||action==='cheer_fist'||action==='thumbs_up'?'side':'wing'+s.wing+(s.closed?'-blink':'');const url=path(frame,s.mode,actor);if(img.getAttribute('src')!==url)img.src=url};
 img.style.animation=action==='idle'&&!reduced()?'v648AngelFloat 4.1s ease-in-out infinite':'';draw();
 if(action!=='idle'||reduced())return;
 const alive=()=>{if(!img.isConnected||sessions.get(img)!==s){clear(img);return false}return true};
 // Unified idle wing cadence: 900ms x 22 ticks, wing2 only at tick 7 (~19.8s), same as legacy pages.
 let tick=0;s.wingTimer=setInterval(()=>{if(!alive()||document.hidden)return;tick=(tick+1)%22;const next=tick===7?2:1;if(s.wing!==next){s.wing=next;draw()}},900);
 s.blinkTimer=setInterval(()=>{if(!alive()||document.hidden)return;s.closed=true;draw();s.closeTimer=setTimeout(()=>{s.closed=false;draw()},155)},3500);
}
function lang(){try{return localStorage.getItem('goldy.english.interface-language')==='en'?'en':'zh'}catch{return 'zh'}}
// Separate angel, wardrobe and pet selectors. Keep original companion ID and unlock state.
function installWardrobe(C){
 const home=document.getElementById('home-stage'),entry=document.getElementById('wardrobe-button'),angel=document.getElementById('characters-button'),tools=entry?.parentElement;
 if(installed||!home||!entry||!angel||!tools)return;installed=true;
 const pet=document.createElement('button');pet.id='goldy-my-pets-button';pet.type='button';pet.className='v48-tool';
 entry.hidden=false;entry.classList.add('v48-tool','goldy-cal-wardrobe-entry');tools.append(entry,pet);
 const style=document.createElement('style');style.textContent=`
 #home-stage #wardrobe-button.goldy-cal-wardrobe-entry,#home-stage #goldy-my-pets-button{display:flex!important;scale:.8;transform-origin:top right}
 .goldy-cal-wardrobe{box-sizing:border-box;width:min(92vw,420px);max-height:85dvh;overflow:auto;border:2px solid var(--v62-edge,#d9a7e9);border-radius:18px;background:var(--v62-light,#fff9f0);color:var(--v62-deep,#795523);padding:14px;font:inherit;box-shadow:0 10px 30px #0003}
 .goldy-cal-wardrobe::backdrop{background:#0006}.goldy-cal-wardrobe header{position:relative;display:flex;justify-content:center;align-items:center;padding:0 30px;margin:0 0 12px}
 .goldy-cal-wardrobe h2{font-size:16px;line-height:1.3;white-space:nowrap;margin:0}.goldy-cal-wardrobe .goldy-cal-close{position:absolute;right:0;top:-6px;border:0;background:none;color:#c8322e;font-size:26px;width:36px;height:36px;padding:0;line-height:1;cursor:pointer}
 .goldy-cal-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.goldy-cal-choice{position:relative;min-width:0;display:flex;flex-direction:column;align-items:center;padding:6px 4px;gap:5px;border:1px solid var(--v62-edge,#d9a7e9);border-radius:10px;background:#fff9;color:inherit;cursor:pointer;font:inherit}
 .goldy-cal-choice[aria-pressed=true]{outline:1px solid #32a35d}.goldy-cal-choice[aria-pressed=true]::after{content:'✓';position:absolute;right:6px;top:6px;width:21px;height:21px;border-radius:50%;display:grid;place-items:center;background:#32a35d;color:#fff;font:700 14px/1 sans-serif;z-index:2}.goldy-cal-choice:disabled{opacity:.6;cursor:default}
 .goldy-portrait{display:flex;align-items:flex-end;justify-content:center;width:100%;height:clamp(110px,37vw,165px);min-width:0}.goldy-portrait img{height:100%;width:auto;max-width:100%;object-fit:contain;object-position:center bottom;display:block}.goldy-portrait[data-kind=angel] img{flex:none;max-width:none}.goldy-cal-choice span{font-size:12px;white-space:nowrap}.goldy-cal-wardrobe p{font-size:12px;margin:9px 0 0;text-align:center}
 `;document.head.append(style);
 const dlg=document.createElement('dialog');dlg.className='goldy-cal-wardrobe';dlg.setAttribute('aria-labelledby','goldy-cal-wardrobe-title');
 const header=document.createElement('header'),title=document.createElement('h2'),x=document.createElement('button');title.id='goldy-cal-wardrobe-title';x.type='button';x.className='goldy-cal-close';x.textContent='×';x.onclick=()=>dlg.close();header.append(title,x);const grid=document.createElement('div');grid.className='goldy-cal-grid';dlg.append(header,grid);document.body.append(dlg);
 const labels={zh:{angel:'我的天使',outfit:'装扮',pet:'我的宠物',close:'关闭',white:'初始素装',gold:'金羽蓝晶',new:'金边圣袍',ivory:'白金披袍',cal_angel:'卡乐天使',jack_angel:'杰克天使',magic_egg:'魔法金蛋',ice_cat:'魔法小猫',koala:'考拉',phoenix:'小凤凰',locked:'未解锁'},en:{angel:'My Angel',outfit:'Wardrobe',pet:'My Pets',close:'Close',white:'Simple Outfit',gold:'Golden Feathers',new:'Golden Robe',ivory:'Ivory Mantle',cal_angel:'Cal Angel',jack_angel:'Jack Angel',magic_egg:'Magic Egg',ice_cat:'Magic Cat',koala:'Koala',phoenix:'Phoenix',locked:'Locked'}};
 const icons={outfit:'<path d="M14 7 8 10 3 18l7 4 3-4v15h14V18l3 4 7-4-5-8-6-3c-1 5-11 5-12 0Z"/>',pet:'<circle cx="12" cy="15" r="4"/><circle cx="28" cy="15" r="4"/><path d="M10 16c-4-12 4-16 10-10 6-6 14-2 10 10"/><ellipse cx="20" cy="23" rx="12" ry="11"/><circle cx="16" cy="22" r="1.4" fill="currentColor" stroke="none"/><circle cx="24" cy="22" r="1.4" fill="currentColor" stroke="none"/><ellipse cx="20" cy="27" rx="3" ry="3.4" fill="currentColor" stroke="none"/>'};
 function tool(b,k,en,zh){b.setAttribute('aria-label',lang()==='zh'?zh:en);b.innerHTML='<span class="v48-tool-icon"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg></span><span class="v48-tool-text">'+en+'<small>'+zh+'</small></span>'}
 function refreshEntry(){tool(entry,'outfit','Wardrobe','装扮');tool(pet,'pet','My Pets','我的宠物')}
 // Exact visible-alpha crop of existing Jack sprite cell; never stretch or modify the source sprite.
 let jackPortrait;function getJack(){return jackPortrait??=(new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>{try{const w=im.naturalWidth/4,h=im.naturalHeight/2;if(!Number.isInteger(w)||!Number.isInteger(h))throw Error('Unexpected sprite geometry');const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0,w,h,0,0,w,h);const d=ctx.getImageData(0,0,w,h).data;let l=w,t=h,r=0,b=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>=24){l=Math.min(l,x);r=Math.max(r,x+1);t=Math.min(t,y);b=Math.max(b,y+1)}if(r<=l||b<=t)throw Error('Empty portrait');const out=document.createElement('canvas');out.width=r-l;out.height=b-t;out.getContext('2d').drawImage(c,l,t,r-l,b-t,0,0,r-l,b-t);resolve(out.toDataURL('image/png'))}catch(e){reject(e)}};im.onerror=reject;im.src='jack-angel-frames.png?v=63.7'})).catch(e=>{jackPortrait=null;throw e})}
 let kind='angel',renderEpoch=0;
 function equalHeight(epoch){if(kind!=='angel'||epoch!==renderEpoch||!dlg.open)return;const boxes=[...grid.querySelectorAll('.goldy-portrait')];if(!boxes.length)return;const imgs=boxes.map(b=>b.querySelector('img'));if(imgs.some(i=>!i.naturalWidth||!i.naturalHeight))return;const H=Math.min(...boxes.map((b,i)=>Math.min(b.clientHeight,b.clientWidth*imgs[i].naturalHeight/imgs[i].naturalWidth)));for(const im of imgs){im.style.setProperty('height',H+'px');im.style.setProperty('width','auto')}}
 function render(){const epoch=++renderEpoch,l=labels[lang()],s=C.read();title.textContent=l[kind];x.setAttribute('aria-label',l.close);grid.replaceChildren();
  const items=kind==='angel'?C.catalog.filter(c=>['cal_angel','jack_angel'].includes(c.id)):kind==='pet'?[C.catalog.find(c=>c.id==='magic_egg'),...C.catalog.filter(c=>c.kind==='pet'&&c.id!=='magic_egg')].filter(Boolean):['white','gold','new','ivory'].map(id=>({id,name:l[id]}));
  for(const item of items){const id=item.id,b=document.createElement('button'),im=document.createElement('img'),box=document.createElement('div'),caption=document.createElement('span');b.type='button';b.className='goldy-cal-choice';b.dataset.choice=id;box.className='goldy-portrait';box.dataset.kind=kind;const sel=kind==='outfit'?(s.slots[0]===CAL||current==='ivory'&&s.slots[0]===JACK)&&id===current:s.slots[kind==='angel'?0:1]===id;b.setAttribute('aria-pressed',String(sel));caption.textContent=l[id]||item.name;im.alt=caption.textContent;box.append(im);b.append(box,caption);grid.append(b);
   if(kind==='outfit'){im.src=path('thumb',id);b.dataset.outfit=id}else if(kind==='angel'){im.onload=()=>equalHeight(epoch);if(id===CAL)im.src=path('portrait');else if(current==='ivory')im.src=path('portrait',current,JACK);else getJack().then(url=>{if(im.isConnected)im.src=url}).catch(()=>{if(im.isConnected)C.setImage(im,id)})}else{C.setImage(im,id);if(id!=='magic_egg'){b.disabled=true;const lock=document.createElement('span');lock.textContent='🔒 '+l.locked;b.append(lock)}}
   b.onclick=()=>{const state=C.read();if(kind==='outfit'){current=valid(id);try{localStorage.setItem(KEY,current)}catch{}if(current!=='ivory'||![CAL,JACK].includes(state.slots[0]))state.slots=[CAL,...state.slots.slice(1).filter(id=>id!==CAL)].slice(0,2)}else{const slot=kind==='angel'?0:1;if(state.slots.includes(id)&&state.slots[slot]!==id)return;state.slots[slot]=id}C.save(state);render()};
  }requestAnimationFrame(()=>equalHeight(epoch));
 }
 function open(k,e){e?.preventDefault();e?.stopImmediatePropagation();kind=k;if(!dlg.open)dlg.showModal();render()}
 angel.addEventListener('click',e=>open('angel',e),true);entry.addEventListener('click',e=>open('outfit',e),true);pet.addEventListener('click',e=>open('pet',e),true);
 dlg.addEventListener('click',e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}});
 window.addEventListener('goldy:languagechange',()=>{refreshEntry();if(dlg.open)render()});window.addEventListener('resize',()=>equalHeight(renderEpoch));refreshEntry();
}
window.GoldyCalDress={path,setImage,clear,installWardrobe,selected:()=>current,sideWidth:()=>current==='ivory'?1184:1086,geometry:{width:1086,height:1448,bounds:[4, 28, 1082, 1410]},gem:()=>current==='ivory'?[1033,206]:current==='new'?[929,407]:current==='white'?[982,171]:[970,255]};
// Preload two idle frames and side pose for the current outfit; other images load on use.
for(const f of ['wing1','wing2','wing1-blink','wing2-blink','side']){const i=new Image();i.src=path(f)}
window.addEventListener('storage',e=>{if(e.key!==KEY)return;current=valid(e.newValue);window.dispatchEvent(new Event('wm-companions-change'))});
})();
