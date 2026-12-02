(() => {
 'use strict';
 if (window.eyetellPrivacy) return;
 const cfg=document.currentScript?.dataset||{};
 const live=cfg.environment==='production'&&location.protocol==='https:'&&['eyetell.com.au','www.eyetell.com.au'].includes(location.hostname)&&cfg.ga4Id==='G-WL2RL6JBJ9';
 window.eyetellAnalyticsConfig={enabled:live,measurementId:cfg.ga4Id||''};
 const VERSION=live?2:1, KEY='eyetell_privacy_v'+VERSION, DAYS=180;
 // Enable a new category only when its real tags and disclosures are ready, and increase VERSION.
 const available={external:true,analytics:live,advertising:false};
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
  const analytics=document.getElementById('privacy-analytics');if(analytics)analytics.disabled=!live;
  const description=document.querySelector('label[for="privacy-analytics"] small');
  if(description)description.textContent=live?'Allow Google Analytics to measure website visits and contact-link clicks. It loads only after you allow analytics.':'Analytics is disabled in this preview. Preview visits are excluded from production measurement.';
  if(live&&banner){const text=banner.querySelector('p');if(text)text.textContent='Choose whether to allow optional external videos, enquiry forms and Google Analytics. Essential storage remembers your choice. You can change it at any time.';}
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

(() => {
 'use strict';
 const config=window.eyetellAnalyticsConfig;
 if(!config?.enabled)return;
 const id=config.measurementId,disableKey='ga-disable-'+id;
 let started=false,pageViewed=false;
 window[disableKey]=true;
 window.dataLayer=window.dataLayer||[];
 const tag=function(){window.dataLayer.push(arguments);};
 window.gtag=tag;
 tag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
 const clean=value=>{try{const u=new URL(value);return u.origin+u.pathname;}catch{return '';}};
 const allowed=()=>window.eyetellPrivacy?.allowed('analytics')===true;
 function clearCookies(){
  const names=['_ga','_ga_'+id.slice(2).replace(/-/g,'_')];
  const domains=['',location.hostname,'.'+location.hostname,'.eyetell.com.au'];
  for(const name of names)for(const domain of domains)document.cookie=name+'=; Max-Age=0; Path=/; SameSite=Lax'+(domain?'; Domain='+domain:'');
 }
 function sync(){
  const consent=allowed();window[disableKey]=!consent;
  if(!consent){if(started)tag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});clearCookies();return;}
  tag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  if(!started){
   started=true;tag('js',new Date());
   tag('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:clean(location.href),page_referrer:clean(document.referrer)});
   const script=document.createElement('script');script.id='eyetell-ga4-tag';script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);document.head.append(script);
  }
  if(!pageViewed){pageViewed=true;tag('event','page_view',{page_location:clean(location.href),page_referrer:clean(document.referrer),page_title:document.title});}
 }
 window.addEventListener('eyetell:privacy-change',sync);
 document.addEventListener('click',event=>{
  if(!allowed()||window[disableKey]||event.defaultPrevented)return;
  const a=event.target.closest('a[href]');if(!a)return;
  const href=a.getAttribute('href')||'';
  const method=href.startsWith('mailto:')?'email':href.startsWith('tel:')?'phone':/^https:\/\/(?:wa\.me|api\.whatsapp\.com)\//i.test(href)?'whatsapp':null;
  if(method)tag('event','contact_click',{contact_method:method});
 });
 sync();
})();
