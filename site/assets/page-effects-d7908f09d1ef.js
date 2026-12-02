/* The homepage keeps its existing effects. Other pages share this small module. */
(() => {
  'use strict';
  if (window.eyetellPageEffects || document.getElementById('hero-video')) return;
  window.eyetellPageEffects = true;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  if (preference.matches || !('IntersectionObserver' in window)) return;
  const pending = new Set();
  let observer;
  const reveal = element => {
    element.classList.remove('is-pending');
    element.classList.add('is-shown');
    pending.delete(element);
    observer?.unobserve(element);
  };
  const showAll = () => {
    observer?.disconnect();
    pending.forEach(reveal);
    document.documentElement.classList.remove('page-effects-on');
  };
  const revealContaining = target => {
    if (!(target instanceof Element)) return;
    pending.forEach(element => { if (element.contains(target)) reveal(element); });
  };
  try {
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) reveal(entry.target); });
    }, {threshold: 0.04, rootMargin: '0px 0px -14px 0px'});
    const selector = [
      'main .section-top', 'main .corporate-example', 'main .services-overview-card',
      'main .portfolio-card', 'main .cost-option', 'main .exp-testimonial-card',
      'main .blog-card', 'main .blog-feature', 'main .pillar',
      'main .corporate-process > li', 'main .process-steps > li',
      'main .article-body > section', 'main .case-main > section',
      'main .faq-list details', 'main .corporate-faqs details',
      'main .corporate-enquiry-grid > div', 'main .blog-enquiry .wrap > div',
      'main section > h2', 'main section > p', 'main section > ul',
      'main .wrap > h2', 'main figure'
    ].join(',');
    document.querySelectorAll(selector).forEach(element => {
      if (element.parentElement.closest('.page-motion')) return;
      if (element.matches('form,iframe,details') || element.querySelector('iframe,form')) return;
      const rect = element.getBoundingClientRect();
      // First-screen content, including the LCP image, is never held back.
      if (!rect.width || !rect.height || rect.top < innerHeight - 16) return;
      const index = [...element.parentElement.children].indexOf(element);
      const card = element.matches('.portfolio-card,.corporate-example,.blog-card,.cost-option,.exp-testimonial-card');
      element.style.setProperty('--page-enter-delay', card ? Math.min(index * 60,120) + 'ms' : '0ms');
      element.classList.add('page-motion','is-pending');
      pending.add(element);
      observer.observe(element);
    });
    document.documentElement.classList.add('page-effects-on');
    document.addEventListener('focusin', event => revealContaining(event.target));
    document.addEventListener('beforematch', event => revealContaining(event.target));
    window.addEventListener('hashchange', () => {
      try { revealContaining(document.getElementById(decodeURIComponent(location.hash.slice(1)))); } catch {}
    });
    window.addEventListener('beforeprint', showAll);
    preference.addEventListener?.('change', event => { if (event.matches) showAll(); });
    document.querySelectorAll('main a.corporate-watch,main a.services-example-watch,main a.portfolio-project-thumb,main a.blog-card-image').forEach(link => {
      if (link.querySelector('img')) link.classList.add('page-image-hover');
    });
  } catch { showAll(); }
})();
