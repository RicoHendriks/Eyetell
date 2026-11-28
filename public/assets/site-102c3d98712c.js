(() => {
 'use strict';
 if (window.eyetellPrivacy) return;
 const VERSION=1, KEY='eyetell_privacy_v1', DAYS=180;
 // Enable a new category only when its real tags and disclosures are ready, and increase VERSION.
 const available={external:true,analytics:false,advertising:false};
 let choice=null,pending=null;
 const parse=()=>{try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&x.version===VERSION&&x.expires>Date.now()&&typeof x.external==='boolean')return x;}catch{}return null;};
 choice=parse();
 const allowed=category=>!!(choice&&available[category]&&choice[category]);
 const loadSource=(frame,src)=>{frame.setAttribute('src',src);frame.hidden=false;};
 function sync(){
  document.querySelectorAll('iframe[data-privacy-src]').forEach(frame=>{
   const wrap=frame.closest('.privacy-embed'),placeholder=wrap&&wrap.querySelector('.privacy-placeholder');
   if(allowed('external')){if(!frame.getAttribute('src'))loadSource(frame,frame.dataset.privacySrc);if(placeholder)placeholder.hidden=true;}
   else{frame.removeAttribute('src');frame.hidden=true;if(placeholder)placeholder.hidden=false;}
  });
  if(!allowed('external'))document.querySelectorAll('iframe[src]').forEach(frame=>{if(/^https:\/\/(player\.vimeo\.com|app\.studioninja\.co)\//.test(frame.src))frame.removeAttribute('src');});
  document.querySelectorAll('script[data-privacy-src]').forEach(script=>{
   const category=script.dataset.privacyCategory||'external';
   if(allowed(category)&&!script.dataset.privacyLoaded){
    const live=document.createElement('script');live.src=script.dataset.privacySrc;live.type='text/javascript';live.async=true;
    if(script.dataset.iframeId)live.dataset.iframeId=script.dataset.iframeId;
    live.dataset.privacyLive=category;script.dataset.privacyLoaded='true';script.after(live);
   }
  });
  if(!allowed('external'))document.querySelectorAll('script[data-privacy-live="external"]').forEach(s=>s.remove());
  document.querySelectorAll('script[data-privacy-src]').forEach(s=>{if(!allowed(s.dataset.privacyCategory||'external'))delete s.dataset.privacyLoaded;});
 }
 function persist(values){
  choice={version:VERSION,essential:true,external:!!values.external,analytics:available.analytics&&!!values.analytics,advertising:available.advertising&&!!values.advertising,updated:Date.now(),expires:Date.now()+DAYS*86400000};
  try{localStorage.setItem(KEY,JSON.stringify(choice));}catch{}
  sync();
  const banner=document.getElementById('privacy-banner');if(banner)banner.hidden=true;
  document.body.classList.remove('privacy-banner-open');
  window.dispatchEvent(new CustomEvent('eyetell:privacy-change',{detail:{...choice}}));
 }
 function closeSettings(){const d=document.getElementById('privacy-settings');if(d&&d.open)d.close();}
 function finish(values){persist(values);closeSettings();if(pending&&allowed('external')){const target=pending;pending=null;target.click();}else pending=null;}
 function settings(){
  const d=document.getElementById('privacy-settings');if(!d)return;
  ['external','analytics','advertising'].forEach(k=>{const input=document.getElementById('privacy-'+k);input.disabled=!available[k];input.checked=allowed(k);});
  document.querySelectorAll('dialog[open]').forEach(other=>{if(other!==d&&other.querySelector('iframe'))other.close();});
  if(typeof d.showModal==='function'){if(!d.open)d.showModal();}
  else{d.setAttribute('open','');d.scrollIntoView({block:'center'});}
 }
 window.eyetellPrivacy={settings,allowed,getChoice:()=>choice?{...choice}:null};
 function init(){
  const banner=document.getElementById('privacy-banner');
  if(!choice&&banner){banner.hidden=false;document.body.classList.add('privacy-banner-open');}
  document.querySelectorAll('[data-privacy-accept]').forEach(b=>b.addEventListener('click',()=>finish(available)));
  document.querySelectorAll('[data-privacy-reject]').forEach(b=>b.addEventListener('click',()=>finish({external:false,analytics:false,advertising:false})));
  document.querySelectorAll('[data-privacy-settings]').forEach(b=>b.addEventListener('click',()=>{pending=null;settings();}));
  document.querySelectorAll('[data-privacy-close]').forEach(b=>b.addEventListener('click',closeSettings));
  document.querySelectorAll('[data-privacy-save]').forEach(b=>b.addEventListener('click',()=>finish({external:document.getElementById('privacy-external').checked,analytics:document.getElementById('privacy-analytics').checked,advertising:document.getElementById('privacy-advertising').checked})));
  document.querySelectorAll('[data-privacy-load]').forEach(b=>b.addEventListener('click',()=>{persist({external:true,analytics:allowed('analytics'),advertising:allowed('advertising')});}));
  // Capture clicks before the existing video handlers, so no external player loads before permission.
  document.addEventListener('click',event=>{
   const trigger=event.target.closest('[data-film],[data-testimonial]');
   if(!trigger||allowed('external')||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
   event.preventDefault();event.stopImmediatePropagation();pending=trigger;settings();
  },true);
  sync();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();

;
// Native details/summary handles opening and closing, even without JavaScript.
(() => {
  const disclosure = document.querySelector('.mobile-nav');
  if (!disclosure) return;
  const summary = disclosure.querySelector('summary');
  const closeMobileMenu = restoreFocus => {
    disclosure.open = false;
    if (restoreFocus) summary.focus();
  };
  // Reset restored browser history state as well as the initial page load.
  closeMobileMenu(false);
  window.addEventListener('pageshow', () => closeMobileMenu(false));
  disclosure.querySelector('nav').addEventListener('click', event => {
    if (event.target.closest('a')) closeMobileMenu(false);
  });
  document.addEventListener('click', event => {
    if (disclosure.open && !disclosure.contains(event.target)) closeMobileMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && disclosure.open) {
      event.preventDefault();
      closeMobileMenu(true);
    }
  });
  const mobileBreakpoint = matchMedia('(max-width: 780px)');
  const resetAtBreakpoint = () => closeMobileMenu(false);
  if (typeof mobileBreakpoint.addEventListener === 'function') {
    mobileBreakpoint.addEventListener('change', resetAtBreakpoint);
  } else if (typeof mobileBreakpoint.addListener === 'function') {
    mobileBreakpoint.addListener(resetAtBreakpoint);
  }
})();

(() => {
 const year=document.getElementById('year');if(year)year.textContent=new Date().getFullYear();
 const header=document.querySelector('.site-header'),measure=()=>document.documentElement.style.setProperty('--header-height',header.getBoundingClientRect().height+'px');measure();if('ResizeObserver'in window)new ResizeObserver(measure).observe(header);else window.addEventListener('resize',measure);
 const cards=Array.from(document.querySelectorAll('.portfolio-card')),buttons=Array.from(document.querySelectorAll('[data-filter]')),search=document.getElementById('portfolio-search'),status=document.getElementById('portfolio-results'),empty=document.getElementById('portfolio-empty'),reset=document.querySelector('.portfolio-clear');
 const valid=new Set(buttons.map(b=>b.dataset.filter));let selected='all';
 const normalise=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/['’&/.-]/g,' ');
 const terms=new Map(cards.map(card=>[card,normalise(card.dataset.search)]));
 const apply=()=>{
  const words=normalise(search.value).trim().split(/\s+/).filter(Boolean);let count=0;
  cards.forEach(card=>{const match=(selected==='all'||card.dataset.categories.split(' ').includes(selected))&&words.every(word=>terms.get(card).includes(word));card.hidden=!match;if(match)count++;});
  buttons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.filter===selected)));
  status.textContent=count+' of '+cards.length+' '+(count===1?'film':'films')+(selected==='all'?'':': '+buttons.find(b=>b.dataset.filter===selected).childNodes[0].textContent.trim())+'.';
  empty.hidden=count!==0;reset.hidden=selected==='all'&&!words.length;
 };
 const fromHash=()=>{const match=location.hash.match(/^#type-([a-z]+)$/);return match&&valid.has(match[1])?match[1]:'all';};
 const change=(value,updateHash)=>{selected=valid.has(value)?value:'all';if(updateHash)history.replaceState(null,'','#type-'+selected);apply();};
 buttons.forEach(button=>button.addEventListener('click',()=>change(button.dataset.filter,true)));
 search.addEventListener('input',apply);
 document.querySelectorAll('[data-reset]').forEach(button=>button.addEventListener('click',()=>{search.value='';change('all',true);}));
 window.addEventListener('hashchange',()=>change(fromHash(),false));
 const disclosure=document.getElementById('portfolio-filter-disclosure'),mobile=matchMedia('(max-width:780px)');const setFilterLayout=()=>{disclosure.open=!mobile.matches;};setFilterLayout();if(typeof mobile.addEventListener==='function')mobile.addEventListener('change',setFilterLayout);else if(typeof mobile.addListener==='function')mobile.addListener(setFilterLayout);
 document.getElementById('portfolio-search-wrap').hidden=false;document.getElementById('portfolio-filter-controls').hidden=false;change(fromHash(),false);
 const dialog=document.getElementById('portfolio-video-dialog'),shell=dialog.querySelector('.portfolio-player-shell'),frame=dialog.querySelector('iframe'),title=document.getElementById('portfolio-video-title'),caseLink=document.getElementById('portfolio-video-case'),vimeoLink=document.getElementById('portfolio-video-vimeo'),closeButton=document.getElementById('portfolio-video-close'),fullscreenButton=document.getElementById('portfolio-fullscreen');
 let previous=null,savedScroll=null;
 const lockScroll=()=>{
  savedScroll={x:window.scrollX,y:window.scrollY,styles:{}};
  for(const key of ['overflow','position','top','left','width'])savedScroll.styles[key]=document.body.style[key];
  Object.assign(document.body.style,{overflow:'hidden',position:'fixed',top:-savedScroll.y+'px',left:-savedScroll.x+'px',width:'100%'});
 };
 const unlockScroll=()=>{
  if(!savedScroll)return;
  Object.assign(document.body.style,savedScroll.styles);
  const old=document.documentElement.style.scrollBehavior;document.documentElement.style.scrollBehavior='auto';window.scrollTo(savedScroll.x,savedScroll.y);document.documentElement.style.scrollBehavior=old;savedScroll=null;
 };
 fullscreenButton.hidden=!(document.fullscreenEnabled&&typeof shell.requestFullscreen==='function');
 const updateFullscreenLabel=()=>{fullscreenButton.textContent=document.fullscreenElement===shell?'Exit full screen':'Full screen';};
 document.addEventListener('fullscreenchange',updateFullscreenLabel);
 fullscreenButton.addEventListener('click',async()=>{
  try{if(document.fullscreenElement===shell)await document.exitFullscreen();else await shell.requestFullscreen();}
  catch{fullscreenButton.hidden=true;} // Vimeo's own fullscreen control remains available.
 });
 document.addEventListener('click',event=>{
  const trigger=event.target.closest('.portfolio-watch');if(!trigger||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||typeof dialog.showModal!=='function')return;
  event.preventDefault();if(dialog.open)return;
  previous=trigger;title.textContent=trigger.dataset.filmTitle;frame.title=trigger.dataset.filmTitle;dialog.dataset.orientation=trigger.dataset.orientation||'landscape';
  caseLink.hidden=!trigger.dataset.caseUrl;
  if(trigger.dataset.caseUrl)caseLink.href=trigger.dataset.caseUrl;else caseLink.removeAttribute('href');
  vimeoLink.href=trigger.href;
  const url=new URL('https://player.vimeo.com/video/'+trigger.dataset.film);
  const params={autoplay:'1',controls:'1',fullscreen:'1',playsinline:'1',title:'0',byline:'0',portrait:'0',dnt:'1'};
  for(const [name,value]of Object.entries(params))url.searchParams.set(name,value);
  if(trigger.dataset.filmHash)url.searchParams.set('h',trigger.dataset.filmHash);
  lockScroll();dialog.showModal();frame.src=url.href;closeButton.focus({preventScroll:true});
 });
 closeButton.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('cancel',event=>{if(document.fullscreenElement){event.preventDefault();document.exitFullscreen().catch(()=>{});}});
 dialog.addEventListener('close',()=>{
  frame.removeAttribute('src');
  if(document.fullscreenElement===shell)document.exitFullscreen().catch(()=>{});
  unlockScroll();previous?.focus({preventScroll:true});
 });
 dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientY<r.top||event.clientX>r.right||event.clientY>r.bottom)dialog.close();}});

})();

;

const reviewToggle=document.getElementById('google-review-toggle'),reviewPanel=document.getElementById('google-review-panel');
if(reviewToggle&&reviewPanel){reviewToggle.addEventListener('click',()=>{reviewPanel.showModal();reviewToggle.setAttribute('aria-expanded','true');reviewToggle.hidden=true;reviewPanel.querySelector('.google-review-close').focus();});reviewPanel.querySelector('.google-review-close').addEventListener('click',()=>reviewPanel.close());reviewPanel.addEventListener('close',()=>{reviewToggle.hidden=false;reviewToggle.setAttribute('aria-expanded','false');reviewToggle.focus({preventScroll:true});});reviewPanel.addEventListener('click',event=>{if(event.target===reviewPanel){const r=reviewPanel.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)reviewPanel.close();}});}
