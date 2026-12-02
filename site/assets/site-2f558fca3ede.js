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
 const header=document.querySelector('.site-header');
 const measure=()=>document.documentElement.style.setProperty('--header-height',header.getBoundingClientRect().height+'px');
 measure();if('ResizeObserver' in window)new ResizeObserver(measure).observe(header);else window.addEventListener('resize',measure);
 const dialog=document.getElementById('corporate-video-dialog'),frame=dialog.querySelector('iframe'),title=dialog.querySelector('h2'),original=document.getElementById('corporate-video-original');let previous=null;
 document.querySelectorAll('[data-film]').forEach(link=>link.addEventListener('click',event=>{
  if(typeof dialog.showModal!=='function'||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();previous=link;
  const preview=document.getElementById('company-preview');if(preview)preview.pause();
  dialog.dataset.orientation=link.dataset.filmOrientation||'landscape';
  title.textContent=link.dataset.filmTitle;frame.title=link.dataset.filmTitle;original.href=link.href;
  frame.src='https://player.vimeo.com/video/'+link.dataset.film+'?autoplay=1&title=0&byline=0&portrait=0'+(link.dataset.filmHash?'&h='+link.dataset.filmHash:'');
  dialog.showModal();dialog.querySelector('button').focus();
 }));
 dialog.querySelector('button').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>{frame.removeAttribute('src');previous?.focus({preventScroll:true});});
 dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});
 const preview=document.getElementById('company-preview');
 // Native controls remain available; a small optional preview does not autoplay.
 if(preview)document.addEventListener('visibilitychange',()=>{if(document.hidden)preview.pause();});
})();

;

const reviewToggle=document.getElementById('google-review-toggle'),reviewPanel=document.getElementById('google-review-panel');
if(reviewToggle&&reviewPanel){reviewToggle.addEventListener('click',()=>{reviewPanel.showModal();reviewToggle.setAttribute('aria-expanded','true');reviewToggle.hidden=true;reviewPanel.querySelector('.google-review-close').focus();});reviewPanel.querySelector('.google-review-close').addEventListener('click',()=>reviewPanel.close());reviewPanel.addEventListener('close',()=>{reviewToggle.hidden=false;reviewToggle.setAttribute('aria-expanded','false');reviewToggle.focus({preventScroll:true});});reviewPanel.addEventListener('click',event=>{if(event.target===reviewPanel){const r=reviewPanel.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)reviewPanel.close();}});}
