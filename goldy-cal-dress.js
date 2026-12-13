/* Goldy Magic English — CAL 1550 wardrobe integration; no course/account/sync changes. */
(()=>{'use strict';
const V='20261214-0308', ROOT='angel-layer-0259/', KEY='goldy.english.cal.outfits.v2', CAL='cal_angel', JACK='jack_angel';
const ACTORS=[CAL,JACK], OUTFITS=['white','gold','new'], valid=v=>OUTFITS.includes(v)?v:'white';
const readPrefs=()=>{let v={};try{v=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch{}return {[CAL]:valid(v[CAL]),[JACK]:valid(v[JACK])}};
let prefs=readPrefs();const active=()=>window.WMCompanions?.read()?.slots?.[0]===JACK?JACK:CAL;
const selected=(actor=active())=>valid(prefs[actor]);
const setSelected=(actor,mode)=>{prefs={...readPrefs(),[actor]:valid(mode)};try{localStorage.setItem(KEY,JSON.stringify(prefs))}catch{}};
const W=1248,H=1520,OX=64, LOGICAL_W=1086, LOGICAL_H=1448;
const images=new Map(), rendered=new Map();let ready=false;
const file=(n)=>ROOT+n+'?v='+V;
const frameNumber=f=>f==='side'?3:f.startsWith('wing2')?2:1;
const headNumber=f=>f==='side'?3:f.endsWith('-blink')?2:1;
const load=async name=>{const im=new Image();im.src=file(name);await im.decode();images.set(name,im)};
const headName=(a,n)=>a===JACK?'jack-head-'+n+'.png':'cal-head-'+n+'.webp';
const bodyName=(o,n)=>o+'-body-'+n+(o==='gold'?'.webp':'.png');
const names=[...ACTORS.flatMap(a=>[1,2,3].map(n=>headName(a,n))),...OUTFITS.flatMap(o=>[1,2,3].map(n=>bodyName(o,n))),'gold-halo.png'];
const blank='data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=';
// Existing white source has its own halo; 0259 source has no halo. Use the separately supplied gold halo for gold/new, with no edit to the source layer.
function paint(frame,mode,actor){const n=frameNumber(frame),hn=headNumber(frame),side=n===3;
 const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.translate(OX,0);x.imageSmoothingQuality='high';
 const h=images.get(headName(actor,hn)),b=images.get(bodyName(mode,n));
 if(mode!=='white'){const halo=images.get('gold-halo.png');x.drawImage(halo,side?330:345,20,365,128)}
 if(actor===CAL)x.drawImage(h,side?55:-3,side?40:20);else x.drawImage(h,0,0);
 if(mode==='gold'){const scale=(LOGICAL_W+50)/LOGICAL_W,ax=side?491:535,ay=side?448:428,dy=side?0:30;x.drawImage(b,ax*(1-scale)-20,ay*(1-scale)+dy,LOGICAL_W*scale,LOGICAL_H*scale)}else x.drawImage(b,0,0);
 return c;
}
// Composite only at runtime, from independent original layers. Canvas data URL cache, no stored head/body composite files.
function path(frame,mode=selected(),actor=active()){
 mode=valid(mode);if(frame==='thumb')return mode==='new'?file('new-thumb.png'):'cal-dress-1550/'+mode+'-thumb.png?v='+V;
 const key=actor+'|'+mode+'|'+frame; if(!ready)return blank;
 if(!rendered.has(key)){const c=paint(frame,mode,actor);rendered.set(key,c.toDataURL('image/png'))}return rendered.get(key);
}
const assetsReady=Promise.all(names.map(load)).then(()=>{ready=true;window.dispatchEvent(new Event('wm-companions-change'));return true}).catch(e=>{console.error('Goldy wardrobe assets failed to load',e);return false});
const sessions=new WeakMap();let installed=false;
function clear(img){const prev=sessions.get(img);if(prev){clearInterval(prev.wingTimer);clearInterval(prev.blinkTimer);clearTimeout(prev.closeTimer);sessions.delete(img)}}
function setImage(img,action='idle',actor=active()){
 if(!img)return;clear(img);const s={mode:selected(actor),wing:1,closed:false};sessions.set(img,s);
 img.dataset.character=actor;img.dataset.goldyCalDress='1';img.removeAttribute('data-idle-character');img.style.background='';img.style.visibility='visible';img.alt=actor===JACK?'Jack Angel':'Cal Angel';
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const draw=()=>{if(sessions.get(img)!==s)return;const frame=action==='hint'||action==='cheer_fist'||action==='thumbs_up'?'side':'wing'+s.wing+(s.closed?'-blink':'');const url=path(frame,s.mode,actor);if(img.getAttribute('src')!==url)img.src=url};
 img.style.animation=action==='idle'&&!reduced()?'v648AngelFloat 4.1s ease-in-out infinite':'';draw();if(!ready)assetsReady.then(ok=>{if(ok)draw()});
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
 const labels={zh:{angel:'我的天使',outfit:'装扮',pet:'我的宠物',close:'关闭',white:'初始素装',gold:'金羽蓝晶',new:'金边圣袍',cal_angel:'卡乐天使',jack_angel:'杰克天使',magic_egg:'魔法金蛋',ice_cat:'魔法小猫',koala:'考拉',phoenix:'小凤凰',locked:'未解锁'},en:{angel:'My Angel',outfit:'Wardrobe',pet:'My Pets',close:'Close',white:'Simple Outfit',gold:'Golden Feathers',new:'Golden Robe',cal_angel:'Cal Angel',jack_angel:'Jack Angel',magic_egg:'Magic Egg',ice_cat:'Magic Cat',koala:'Koala',phoenix:'Phoenix',locked:'Locked'}};
 const icons={outfit:'<path d="M14 7 8 10 3 18l7 4 3-4v15h14V18l3 4 7-4-5-8-6-3c-1 5-11 5-12 0Z"/>',pet:'<circle cx="12" cy="15" r="4"/><circle cx="28" cy="15" r="4"/><path d="M10 16c-4-12 4-16 10-10 6-6 14-2 10 10"/><ellipse cx="20" cy="23" rx="12" ry="11"/><circle cx="16" cy="22" r="1.4" fill="currentColor" stroke="none"/><circle cx="24" cy="22" r="1.4" fill="currentColor" stroke="none"/><ellipse cx="20" cy="27" rx="3" ry="3.4" fill="currentColor" stroke="none"/>'};
 function tool(b,k,en,zh){b.setAttribute('aria-label',lang()==='zh'?zh:en);b.innerHTML='<span class="v48-tool-icon"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg></span><span class="v48-tool-text">'+en+'<small>'+zh+'</small></span>'}
 function refreshEntry(){tool(entry,'outfit','Wardrobe','装扮');tool(pet,'pet','My Pets','我的宠物')}
 let kind='angel',renderEpoch=0;
 function equalHeight(epoch){if(kind!=='angel'||epoch!==renderEpoch||!dlg.open)return;const boxes=[...grid.querySelectorAll('.goldy-portrait')];if(!boxes.length)return;const imgs=boxes.map(b=>b.querySelector('img'));if(imgs.some(i=>!i.naturalWidth||!i.naturalHeight))return;const H=Math.min(...boxes.map((b,i)=>Math.min(b.clientHeight,b.clientWidth*imgs[i].naturalHeight/imgs[i].naturalWidth)));for(const im of imgs){im.style.setProperty('height',H+'px');im.style.setProperty('width','auto')}}
 function render(){const epoch=++renderEpoch,l=labels[lang()],s=C.read();title.textContent=l[kind];x.setAttribute('aria-label',l.close);grid.replaceChildren();
  const items=kind==='angel'?C.catalog.filter(c=>['cal_angel','jack_angel'].includes(c.id)):kind==='pet'?[C.catalog.find(c=>c.id==='magic_egg'),...C.catalog.filter(c=>c.kind==='pet'&&c.id!=='magic_egg')].filter(Boolean):OUTFITS.map(id=>({id,name:l[id]}));
  for(const item of items){const id=item.id,b=document.createElement('button'),im=document.createElement('img'),box=document.createElement('div'),caption=document.createElement('span');b.type='button';b.className='goldy-cal-choice';b.dataset.choice=id;box.className='goldy-portrait';box.dataset.kind=kind;const sel=kind==='outfit'?id===selected(s.slots[0]===JACK?JACK:CAL):s.slots[kind==='angel'?0:1]===id;b.setAttribute('aria-pressed',String(sel));caption.textContent=l[id]||item.name;im.alt=caption.textContent;box.append(im);b.append(box,caption);grid.append(b);
   if(kind==='outfit'){im.src=path('thumb',id);b.dataset.outfit=id}else if(kind==='angel'){im.onload=()=>equalHeight(epoch);im.src=path('portrait',selected(id),id);if(!ready)assetsReady.then(ok=>{if(ok&&im.isConnected)im.src=path('portrait',selected(id),id)})}else{C.setImage(im,id);if(id!=='magic_egg'){b.disabled=true;const lock=document.createElement('span');lock.textContent='🔒 '+l.locked;b.append(lock)}}
   b.onclick=()=>{const state=C.read();if(kind==='outfit'){setSelected(state.slots[0]===JACK?JACK:CAL,id)}else{const slot=kind==='angel'?0:1;if(state.slots.includes(id)&&state.slots[slot]!==id)return;state.slots[slot]=id}C.save(state);render()};
  }requestAnimationFrame(()=>equalHeight(epoch));
 }
 function open(k,e){e?.preventDefault();e?.stopImmediatePropagation();kind=k;if(!dlg.open)dlg.showModal();render()}
 angel.addEventListener('click',e=>open('angel',e),true);entry.addEventListener('click',e=>open('outfit',e),true);pet.addEventListener('click',e=>open('pet',e),true);
 dlg.addEventListener('click',e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}});
 window.addEventListener('goldy:languagechange',()=>{refreshEntry();if(dlg.open)render()});window.addEventListener('resize',()=>equalHeight(renderEpoch));refreshEntry();
}
window.GoldyCalDress={path,setImage,clear,installWardrobe,selected,ready:assetsReady,sideWidth:()=>W,geometry:{width:W,height:H,bounds:[OX+4,28,OX+1082,1410],logicalCenter:OX+543},gem:(actor=active())=>{const mode=selected(actor);if(mode==='new')return [OX+1037,197];if(mode==='white')return [OX+982,171];const sc=(LOGICAL_W+50)/LOGICAL_W;return [OX+491+(970-491)*sc-20,448+(255-448)*sc]}};
window.addEventListener('storage',e=>{if(e.key!==KEY)return;prefs=readPrefs();window.dispatchEvent(new Event('wm-companions-change'))});
// Ensure both actors use the same outfit engine, even on pages without the v64 loader.
const C=window.WMCompanions;if(C){const prior=C.setImage.bind(C);C.setImage=function(img,id,action='idle'){if(ACTORS.includes(id))return setImage(img,action,id);if(img?.dataset.goldyCalDress==='1'){clear(img);delete img.dataset.goldyCalDress}return prior(img,id,action)}}
})();
