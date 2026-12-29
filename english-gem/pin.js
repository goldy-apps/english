(()=>{
const recent=document.querySelector('[data-recent]'),input=document.querySelector('.gem-shell textarea');
if(!recent||!input)return;
const pin=document.createElement('button');
pin.type='button';pin.className='gem-suggestion translate-pin';pin.textContent='翻译';
pin.setAttribute('aria-pressed','false');
pin.onclick=()=>{
 const active=pin.getAttribute('aria-pressed')!=='true';
 window.goldyTranslateActive=active;
 pin.setAttribute('aria-pressed',String(active));
 pin.textContent=active?'翻译 ✓':'翻译';
 input.focus();
};
const keep=()=>{if(recent.firstElementChild!==pin)recent.prepend(pin)};
keep();new MutationObserver(keep).observe(recent,{childList:true});
})();
