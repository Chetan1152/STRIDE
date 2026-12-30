/* STRIDE quiet motion layer.
   Replaces the per-section 3D entrances with a few restrained moves:
   - section headings slide in sideways line by line, the second line offset
   - eyebrow labels sharpen from a soft blur
   - simple flat fades for lists and cards (no rotation, no depth)
   Everything plays once, is transform/opacity only, and is skipped for
   prefers-reduced-motion. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  function boot() {
    if (reduced || !window.gsap || !window.ScrollTrigger) return;
    const once = (trigger, start = 'top 86%') => ({ trigger, start, once: true });
    const EASE = 'power3.out';

    /* Eyebrow labels (mono kickers above headings): fade up out of a light blur */
    $$('.eyebrow').forEach(el => {
      if (el.closest('[data-reveal]')) return;
      gsap.fromTo(el, { opacity: 0, filter: 'blur(6px)', y: 6 }, { opacity: 1, filter: 'blur(0px)', y: 0, duration: .9, ease: EASE, scrollTrigger: once(el, 'top 92%'), clearProps: 'filter' });
    });

    /* Simple stagger for lists that used to flip or swing in */
    const groups = [
      ['.facts', '.fact'], ['.reach', '.region'], ['.faq-list', '.faq-item'],
      ['.offers', '.offer'], ['.values', ':scope > *'], ['.vm', ':scope > *']
    ];
    groups.forEach(([wrap, item]) => $$(wrap).forEach(w => {
      const els = $$(item, w).filter(e => !e.hasAttribute('data-reveal') && !e.closest('[data-reveal]'));
      if (!els.length) return;
      gsap.from(els, { opacity: 0, y: 14, duration: .8, ease: EASE, stagger: .06, scrollTrigger: once(w) });
    }));

    /* Founder portrait: a plain upward wipe instead of a door */
    if (!document.querySelector('.hero-track')) $$('.founder-photo .frame').forEach(f => {
      gsap.fromTo(f, { clipPath: 'inset(18% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: f, start: 'top 90%', end: 'top 45%', scrub: .6 } });
    });

    /* "Next division" heading on inner pages drifts sideways with scroll */
    $$('.next-div h2').forEach(h => gsap.fromTo(h, { x: -40 }, { x: 0, ease: 'none', scrollTrigger: { trigger: h, start: 'top bottom', end: 'top 55%', scrub: .6 } }));

    /* Photo bands outside the home page open from a framed crop as they scroll in */
    if (!document.querySelector('.hero-track')) $$('.photo-band .pb-in').forEach(b => {
      gsap.fromTo(b, { clipPath: 'inset(10% 8% 10% 8%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: b.parentNode, start: 'top 85%', end: 'top 15%', scrub: .6 } });
    });

    ScrollTrigger.refresh();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
