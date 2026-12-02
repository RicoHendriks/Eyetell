/* Provider-neutral preparation. No Google credentials or third-party requests belong in this file. */
(()=>{'use strict';
 const script=document.currentScript;
 const endpoint=script&&script.dataset.reviewsEndpoint;
 if(!endpoint)return;
 let url;try{url=new URL(endpoint,location.href);if(url.origin!==location.origin)return;}catch{return;}
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),5000);
 fetch(url.href,{credentials:'omit',cache:'no-store',signal:controller.signal,headers:{Accept:'application/json'}})
 .then(r=>{if(!r.ok)throw Error('Unavailable');return r.json();})
 .then(d=>{
  const date=new Date(d.checkedAt);const age=Date.now()-date.getTime();
  if(d.source!=='google'||typeof d.rating!=='number'||d.rating<1||d.rating>5||!Number.isSafeInteger(d.reviewCount)||d.reviewCount<1||!Number.isFinite(date.getTime())||age< -300000||age>86400000)return;
  const score=d.rating.toFixed(1),count=new Intl.NumberFormat('en-AU').format(d.reviewCount);
  const toggle=document.getElementById('google-review-toggle'),panel=document.getElementById('google-review-panel');
  if(!toggle||!panel)return;
  toggle.setAttribute('aria-label',`Open Google reviews, rated ${score} out of 5 from ${count} reviews`);
  const label=toggle.querySelector('.review-tab-score');if(label)label.textContent=score;
  const summary=panel.querySelector('.google-review-summary');
  if(summary){const strong=summary.querySelector('strong');if(strong){strong.replaceChildren(document.createTextNode(score));const outOf=document.createElement('span');outOf.textContent=' / 5';strong.append(outOf);}
   const stars=summary.querySelector('.review-stars');if(stars){stars.textContent='★'.repeat(Math.round(d.rating))+'☆'.repeat(5-Math.round(d.rating));stars.setAttribute('aria-label',`${score} out of 5 stars`);}
   const total=Array.from(summary.children).find(e=>e.tagName==='P'&&!e.classList.contains('review-stars')&&!e.classList.contains('review-checked'));if(total)total.textContent=`Based on ${count} Google reviews`;
   const checked=summary.querySelector('.review-checked');if(checked)checked.textContent='Updated '+new Intl.DateTimeFormat('en-AU',{day:'numeric',month:'long',year:'numeric'}).format(date);
  }
  const all=panel.querySelector('.google-review-footer .button');if(all){all.replaceChildren(document.createTextNode(`Read all ${count} reviews on Google `));const arrow=document.createElement('span');arrow.setAttribute('aria-hidden','true');arrow.textContent='↗';all.append(arrow);}
  panel.dataset.reviewSource='google';
 }).catch(()=>{}).finally(()=>clearTimeout(timer));
})();
