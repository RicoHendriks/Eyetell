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

document.documentElement.classList.add('js');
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

document.getElementById('year').textContent=new Date().getFullYear();
const dialog=document.getElementById('testimonial-dialog');
if(dialog){
 let previousFocus;
 const frame=dialog.querySelector('iframe');
 const title=dialog.querySelector('#testimonial-title');
 const original=dialog.querySelector('#testimonial-original');
 document.querySelectorAll('[data-testimonial]').forEach(button=>button.addEventListener('click',()=>{
  const source=new URL(button.dataset.testimonial);
  const videoId=source.pathname.split('/').pop();
  const hash=source.searchParams.get('h');
  original.href='https://vimeo.com/'+videoId+(hash?'/'+hash:'');
  previousFocus=button;
  title.textContent=button.dataset.title;
  frame.title=button.dataset.title;
  if(typeof dialog.showModal!=='function'){location.assign(original.href);return;}
  if(!dialog.open)dialog.showModal();
  // Reveal the player before loading it. Mobile browsers keep their own play controls.
  source.searchParams.set('playsinline','1');
  source.searchParams.set('controls','1');
  frame.src=source.href;
  dialog.querySelector('button').focus({preventScroll:true});
 }));
 dialog.querySelector('button').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>{frame.removeAttribute('src');previousFocus?.focus({preventScroll:true});});
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
}
const header=document.querySelector('.site-header');
const updateHeaderHeight=()=>document.documentElement.style.setProperty('--header-height',header.getBoundingClientRect().height+'px');
updateHeaderHeight();new ResizeObserver(updateHeaderHeight).observe(header);
const heroVideo=document.getElementById('hero-video'),motionButton=document.getElementById('motion-toggle');
if(heroVideo){heroVideo.loop=true;heroVideo.muted=true;heroVideo.playsInline=true;}

const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
if(heroVideo&&heroVideo.querySelector('source')){motionButton.hidden=false;if(reducedMotion.matches){heroVideo.autoplay=false;heroVideo.pause();}const updateMotionLabel=()=>motionButton.textContent=heroVideo.paused?'Play background video':'Pause background video';heroVideo.addEventListener('play',updateMotionLabel);heroVideo.addEventListener('pause',updateMotionLabel);if(!reducedMotion.matches){heroVideo.play().catch(()=>updateMotionLabel());}motionButton.textContent=heroVideo.paused?'Play background video':'Pause background video';motionButton.addEventListener('click',async()=>{if(heroVideo.paused){try{await heroVideo.play();}catch{return;}}else heroVideo.pause();motionButton.textContent=heroVideo.paused?'Play background video':'Pause background video';});}
const logoStrip=document.getElementById('client-logos');
const logoToggle=logoStrip?.querySelector('.logo-motion-toggle');
logoToggle?.addEventListener('click',()=>{const paused=logoStrip.dataset.paused!=='true';logoStrip.dataset.paused=String(paused);logoToggle.setAttribute('aria-pressed',String(paused));logoToggle.textContent=paused?'Play logos':'Pause logos';});
// Set only after the selected backend supports multipart uploads and its response contract is verified.
const enquiryEndpoint='';
const form=document.getElementById('enquiry-form');
if(form)form.addEventListener('submit',async event=>{event.preventDefault();if(!form.reportValidity())return;const output=document.getElementById('form-status'),button=form.querySelector('[type=submit]');const showError=()=>{output.dataset.state='error';output.replaceChildren(document.createTextNode('Your enquiry could not be sent. Your details are still here. Please email '));const link=document.createElement('a');link.href='mailto:elsa@eyetell.com.au';link.textContent='elsa@eyetell.com.au';output.append(link,document.createTextNode('.'));output.hidden=false;};if(!enquiryEndpoint){showError();return;}button.disabled=true;button.textContent='Sending…';try{const response=await fetch(enquiryEndpoint,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'}});if(!response.ok)throw Error('Submission failed');output.textContent='Thanks, your enquiry has been sent. Elsa will be in touch.';output.dataset.state='success';output.hidden=false;form.reset();}catch{showError();}finally{button.disabled=false;button.textContent='Send enquiry';}});

const iconToggle=document.querySelector('.motion-icons-toggle');
iconToggle?.addEventListener('click',()=>{const paused=document.documentElement.dataset.iconsPaused!=='true';document.documentElement.dataset.iconsPaused=String(paused);iconToggle.setAttribute('aria-pressed',String(paused));iconToggle.textContent=paused?'Play icon animations':'Pause icon animations';});

;

const reviewToggle=document.getElementById('google-review-toggle'),reviewPanel=document.getElementById('google-review-panel');
if(reviewToggle&&reviewPanel){reviewToggle.addEventListener('click',()=>{reviewPanel.showModal();reviewToggle.setAttribute('aria-expanded','true');reviewToggle.hidden=true;reviewPanel.querySelector('.google-review-close').focus();});reviewPanel.querySelector('.google-review-close').addEventListener('click',()=>reviewPanel.close());reviewPanel.addEventListener('close',()=>{reviewToggle.hidden=false;reviewToggle.setAttribute('aria-expanded','false');reviewToggle.focus({preventScroll:true});});reviewPanel.addEventListener('click',event=>{if(event.target===reviewPanel){const r=reviewPanel.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)reviewPanel.close();}});}

;
(() => {
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  let observer;
  const pending = new Set();
  const reveal = element => {
    element.classList.remove('is-pending');
    element.classList.add('is-shown');
    pending.delete(element);
    observer?.unobserve(element);
  };
  const showEverything = () => {
    observer?.disconnect();
    pending.forEach(reveal);
    document.documentElement.classList.remove('effects-enabled');
    document.querySelectorAll('.image-waiting').forEach(image => image.classList.remove('image-waiting'));
  };
  if (!motionPreference.matches && 'IntersectionObserver' in window) {
    try {
      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => { if (entry.isIntersecting) reveal(entry.target); });
      }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
      const selectors = [
        '.section-top', '.section-with-tile > div', '.bts-tile',
        '.feature-grid > div', '.projects > .project-card', '.projects > .project-preview-wrap', '.pillars > .pillar',
        '.process-steps > li', '.review-grid > .review-card', '.insights-grid > .insight',
        '#worldwide-production .location-grid > div', '#worldwide-production .location-grid > aside',
        '.faq-grid > div', '.home-contact-inner'
      ].join(',');
      document.querySelectorAll(selectors).forEach(element => {
        if (element.closest('.hero, #client-logos') || element.parentElement.closest('.motion-enter')) return;
        const siblings = [...element.parentElement.children];
        const stagger = element.matches('.project-card,.project-preview-wrap,.pillar,.process-steps > li,.review-card,.insight');
        element.style.setProperty('--enter-delay', `${stagger ? Math.min(siblings.indexOf(element) * 80, 160) : 0}ms`);
        element.classList.add('motion-enter','is-pending');
        pending.add(element);
        observer.observe(element);
      });
      document.documentElement.classList.add('effects-enabled');
      // Keyboard users never have to wait for their focused link to appear.
      document.addEventListener('focusin', event => {
        const element = event.target.closest('.motion-enter.is-pending');
        if (element) { element.style.transition = 'none'; element.style.setProperty('--enter-delay','0ms'); reveal(element); }
      });
    } catch { showEverything(); }
  }
  if (!motionPreference.matches) {
    document.querySelectorAll('.bts-tile img,.case-film img,.project-image img,.insight-thumb').forEach(image => {
      if (image.complete) return;
      const show = () => image.classList.remove('image-waiting');
      image.addEventListener('load', show, {once:true});
      image.addEventListener('error', show, {once:true});
      image.classList.add('image-waiting');
      if (image.complete) show();
    });
  }
  const activeAccordions = new Set();
  document.querySelectorAll('details.service').forEach(details => {
    const summary = details.querySelector('summary');
    if (!summary || typeof details.animate !== 'function') return;
    let animation = null;
    let targetOpen = details.open;
    const settle = () => {
      const previous = animation;
      animation = null;
      details.open = targetOpen;
      details.style.removeProperty('height');
      details.style.removeProperty('overflow');
      previous?.cancel();
      activeAccordions.delete(settle);
    };
    summary.addEventListener('click', event => {
      if (motionPreference.matches) { if (animation) settle(); return; }
      event.preventDefault();
      const startHeight = details.getBoundingClientRect().height;
      targetOpen = animation ? !targetOpen : !details.open;
      animation?.cancel();
      details.style.height = `${startHeight}px`;
      details.style.overflow = 'hidden';
      let endHeight;
      if (targetOpen) {
        details.open = true;
        details.style.height = 'auto';
        endHeight = details.getBoundingClientRect().height;
        details.style.height = `${startHeight}px`;
      } else {
        const style = getComputedStyle(details);
        endHeight = summary.getBoundingClientRect().height +
          ['paddingTop','paddingBottom','borderTopWidth','borderBottomWidth']
            .reduce((total, property) => total + (parseFloat(style[property]) || 0), 0);
      }
      try {
        const current = details.animate(
          [{height:`${startHeight}px`},{height:`${endHeight}px`}],
          {duration:260,easing:'cubic-bezier(.2,.65,.3,1)',fill:'both'}
        );
        animation = current;
        activeAccordions.add(settle);
        current.onfinish = () => { if (animation === current) settle(); };
      } catch { settle(); }
    });
  });
  motionPreference.addEventListener('change', event => {
    if (event.matches) { showEverything(); [...activeAccordions].forEach(settle => settle()); document.querySelectorAll('#hero-video,.project-preview-wrap video').forEach(video => video.pause()); }
  });
  // Native looping plus a fallback for players that emit ended despite the loop flag.
  document.querySelectorAll('#hero-video,.project-preview-wrap video').forEach(video => {
    video.loop = true;
    video.setAttribute('loop','');
    video.addEventListener('ended', () => {
      if (motionPreference.matches) return;
      video.currentTime = 0;
      video.play().catch(() => {});
    });
  });
})();

;
(() => {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const states = new Map();
  const makePlayableURL = value => {
    if (!value.startsWith('data:video/')) return value;
    const [header, encoded] = value.split(',');
    const binary = atob(encoded);
    const parts = [];
    for (let offset=0; offset<binary.length; offset+=65536) {
      const part=binary.slice(offset,offset+65536), bytes=new Uint8Array(part.length);
      for (let i=0; i<part.length; i++) bytes[i]=part.charCodeAt(i);
      parts.push(bytes);
    }
    return URL.createObjectURL(new Blob(parts,{type:header.slice(5).split(';')[0]}));
  };
  const updateButton = state => {
    state.button.textContent = state.video.paused ? 'Play clip' : 'Pause clip';
    state.button.setAttribute('aria-label', `${state.video.paused?'Play':'Pause'} ${state.kind}: ${state.label}`);
  };
  const play = state => {
    if (document.hidden || state.failed || !state.visible || state.manualPaused || (preference.matches&&!state.optedIn)) return;
    const source=state.video.querySelector('source');
    if (source.dataset.src) {
      try { source.src=makePlayableURL(source.dataset.src); }
      catch { source.src=source.dataset.src; }
      delete source.dataset.src;
      state.video.preload='auto';
      state.video.load();
    }
    state.video.play().catch(()=>updateButton(state));
  };
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(entry=>{
      const state=states.get(entry.target);
      state.visible=entry.isIntersecting && entry.intersectionRatio>=0.1;
      if (state.visible) play(state); else state.video.pause();
    });
  },{threshold:[0,0.1]}) : null;
  document.querySelectorAll('.project-preview-wrap video.loop-preview').forEach(video=>{
    const tile=video.closest('.bts-tile,.project-preview-wrap'),button=tile.querySelector('.clip-toggle');
    const state={video,button,kind:tile.dataset.previewKind||'behind-the-scenes clip',label:video.getAttribute('aria-label'),visible:!observer,manualPaused:false,optedIn:false,failed:false};
    states.set(video,state);
    video.muted=true;video.defaultMuted=true;video.loop=true;video.playsInline=true;
    video.setAttribute('webkit-playsinline','');
    button.hidden=false;
    video.addEventListener('play',()=>updateButton(state));
    video.addEventListener('pause',()=>updateButton(state));
    button.addEventListener('click',()=>{
      if (!video.paused) { state.manualPaused=true;video.pause(); }
      else { state.manualPaused=false;state.optedIn=true;state.visible=true;play(state); }
      updateButton(state);
    });
    const showFallback=()=>{
      state.failed=true;
      tile.querySelector('.clip-static-fallback').hidden=false;
      video.hidden=true;button.hidden=true;observer?.unobserve(video);
    };
    video.addEventListener('error',showFallback);
    video.querySelector('source').addEventListener('error',showFallback);
    if (observer) observer.observe(video); else play(state);
    updateButton(state);
  });
  preference.addEventListener('change',()=>states.forEach(state=>{
    state.optedIn=false;
    if (preference.matches) state.video.pause();else play(state);
  }));
  document.addEventListener('visibilitychange',()=>states.forEach(state=>{
    if (document.hidden) state.video.pause();else play(state);
  }));
})();

;
(() => {
  const states = [];
  const toPlayableURL = value => {
    if (!value.startsWith('data:video/')) return value;
    try {
      const split=value.indexOf(','),binary=atob(value.slice(split+1)),parts=[];
      for(let offset=0;offset<binary.length;offset+=65536){
        const text=binary.slice(offset,offset+65536),bytes=new Uint8Array(text.length);
        for(let i=0;i<text.length;i++)bytes[i]=text.charCodeAt(i);
        parts.push(bytes);
      }
      return URL.createObjectURL(new Blob(parts,{type:'video/mp4'}));
    } catch { return value; }
  };
  const update = state => {
    state.button.hidden = !state.video.paused && !state.failed;
    state.button.textContent = state.failed ? 'Retry video' : 'Play video';
    state.button.setAttribute('aria-label',`${state.failed?'Retry':'Play'} behind-the-scenes video: ${state.video.getAttribute('aria-label')}`);
  };
  const pauseOffscreen = state => {
    if (!state.video.paused) { state.automaticPause=true;state.video.pause(); }
  };
  const attempt = state => {
    if (!state.inView || document.hidden || state.userPaused || state.failed || state.pending) return;
    state.video.muted=true;
    state.video.defaultMuted=true;
    state.pending=true;
    try {
      const result=state.video.play();
      if(result&&typeof result.then==='function')result.then(()=>{state.pending=false;update(state);}).catch(()=>{state.pending=false;update(state);});
      else {state.pending=false;update(state);}
    } catch {state.pending=false;update(state);}
  };
  let observer=null;
  if('IntersectionObserver' in window){
    observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
      const state=states.find(item=>item.video===entry.target);
      if(!state)return;
      state.inView=entry.isIntersecting;
      if(state.inView)attempt(state);else pauseOffscreen(state);
    }),{threshold:0});
  }
  document.querySelectorAll('.bts-tile video').forEach(video=>{
    const tile=video.closest('.bts-tile'),button=tile.querySelector('.bts-play-toggle');
    const state={video,button,inView:!observer,userPaused:false,automaticPause:false,pending:false,failed:false};
    states.push(state);
    video.muted=true;video.defaultMuted=true;video.loop=true;video.playsInline=true;video.controls=true;
    video.setAttribute('webkit-playsinline','');
    const original=video.getAttribute('src');
    if(original&&original.startsWith('data:video/')){video.src=toPlayableURL(original);video.load();}
    video.addEventListener('playing',()=>{state.failed=false;state.userPaused=false;update(state);});
    video.addEventListener('play',()=>{state.userPaused=false;update(state);});
    video.addEventListener('pause',()=>{
      const automatic=state.automaticPause;state.automaticPause=false;
      if(!automatic&&state.inView&&!document.hidden&&video.paused)state.userPaused=true;
      update(state);
    });
    video.addEventListener('loadedmetadata',()=>{if(state.inView)attempt(state);});
    video.addEventListener('error',()=>{state.failed=true;state.pending=false;update(state);});
    video.addEventListener('ended',()=>{
      if(state.userPaused)return;
      video.currentTime=0;attempt(state);
    });
    button.addEventListener('click',()=>{
      state.inView=true;state.userPaused=false;state.pending=false;
      if(state.failed||video.error){state.failed=false;video.load();}
      // Keep play() in the click gesture for iOS/Android autoplay restrictions.
      attempt(state);
    });
    update(state);
    if(observer)observer.observe(video);else attempt(state);
  });
  document.addEventListener('visibilitychange',()=>states.forEach(state=>{
    if(document.hidden)pauseOffscreen(state);else attempt(state);
  }));
})();

;
(() => {
  const states = [];
  const update = state => {
    state.button.hidden = !state.video.paused && !state.failed;
    state.button.textContent = state.failed ? 'Retry preview' : 'Play preview';
  };
  const prepare = state => {
    if (state.prepared) return;
    state.prepared = true;
    const src = state.video.getAttribute('src');
    if (src && src.startsWith('data:video/')) {
      try {
        const binary = atob(src.slice(src.indexOf(',') + 1)), parts = [];
        for (let offset = 0; offset < binary.length; offset += 65536) {
          const part = binary.slice(offset, offset + 65536), bytes = new Uint8Array(part.length);
          for (let i = 0; i < part.length; i++) bytes[i] = part.charCodeAt(i);
          parts.push(bytes);
        }
        state.video.src = URL.createObjectURL(new Blob(parts, {type:'video/mp4'}));
      } catch { /* Native controls can still use the original embedded source. */ }
    }
    state.video.preload = 'metadata';
    state.video.load();
  };
  const start = state => {
    if (!state.details.open || document.hidden) return;
    prepare(state);
    state.failed = false;
    state.video.muted = true;
    state.video.defaultMuted = true;
    const generation = ++state.generation;
    try {
      const result = state.video.play();
      if (result && typeof result.catch === 'function') result.catch(() => {
        if (generation === state.generation) update(state);
      });
    } catch { update(state); }
    update(state);
  };
  document.querySelectorAll('.service-preview-video').forEach(video => {
    const details = video.closest('details.service');
    const button = video.closest('.service-preview-media').querySelector('.service-preview-play');
    const state = {video, details, button, prepared:false, failed:false, generation:0, resume:false};
    states.push(state);
    video.muted = true; video.defaultMuted = true; video.loop = true; video.playsInline = true;
    details.addEventListener('toggle', () => {
      if (details.open) start(state);
      else { state.generation++; state.resume = false; video.pause(); update(state); }
    });
    video.addEventListener('playing', () => {
      if (!details.open || document.hidden) { video.pause(); return; }
      state.failed = false; update(state);
    });
    video.addEventListener('pause', () => update(state));
    video.addEventListener('error', () => { state.failed = true; update(state); });
    button.addEventListener('click', () => {
      if (state.failed || video.error) { state.failed = false; video.load(); }
      start(state);
    });
    update(state);
    if (details.open) start(state);
  });
  document.addEventListener('visibilitychange', () => states.forEach(state => {
    if (document.hidden) {
      state.resume = state.details.open && !state.video.paused;
      state.generation++; state.video.pause();
    } else if (state.resume) { state.resume = false; start(state); }
  }));
})();
