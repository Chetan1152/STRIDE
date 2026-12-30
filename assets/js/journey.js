/* STRIDE — journey (pinned horizontal scenes), vehicle rails, velocity band */
(function () {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  if (window.StrideViz && $('.j-stars')) StrideViz.Stars($('.j-stars'));
  if (!window.gsap || !window.ScrollTrigger || reduced) return;
  const vw = v => innerWidth * v / 100, vh = v => innerHeight * v / 100;

  /* ---------------- Journey ---------------- */
  const journey = $('.journey');
  if (journey) {
    const track = $('.j-track', journey), far = $('.j-far', journey);
    const dist = () => track.scrollWidth - innerWidth;
    const lis = $$('.j-hud li', journey), bar = $('.j-bar span', journey);
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: journey, start: 'top top', end: () => '+=' + dist() * 1.05, pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1, refreshPriority: 1,
        onUpdate: self => {
          bar.style.transform = `scaleX(${self.progress})`;
          const idx = Math.round(self.progress * 5) - 1;
          lis.forEach((li, i) => li.classList.toggle('on', i === idx));
        }
      }
    });
    tl.to(track, { x: () => -dist(), ease: 'none', duration: 1 }, 0)
      .to(far, { x: () => -dist() * .28, ease: 'none', duration: 1 }, 0)
      .to('.j-moon', { x: () => -vw(14), y: () => vh(6), ease: 'none', duration: 1 }, 0);
    const hz = tl.getChildren()[0];
    const ca = (trigger, start, end) => ({ trigger, containerAnimation: hz, start, end, scrub: true });

    // intro plane sweeps across the sky
    gsap.fromTo('.p-intro', { x: () => -vw(10), y: () => vh(4) }, { x: () => vw(60), y: () => -vh(8), ease: 'none', scrollTrigger: ca('.s-intro', 'left left', 'right left') });
    gsap.fromTo('.p-intro .trail', { scaleX: .2 }, { scaleX: 1, ease: 'none', scrollTrigger: ca('.s-intro', 'left left', 'right left') });

    // cards rise as each scene arrives
    $$('.j-card', journey).forEach(card => {
      gsap.fromTo(card, { opacity: 0, y: 60 }, { opacity: 1, y: 0, ease: 'power2.out', scrollTrigger: ca(card.parentElement, 'left 75%', 'left 25%') });
    });

    gsap.fromTo('.ship-m', { x: () => -vw(4) }, { x: () => vw(24), ease: 'none', scrollTrigger: ca('.s-sea', 'left right', 'right left') });
    gsap.fromTo('.truck-m', { x: () => -vw(14) }, { x: () => vw(42), ease: 'none', scrollTrigger: ca('.s-road', 'left right', 'right left') });
    gsap.fromTo('.truck-m2', { x: () => -vw(4) }, { x: () => vw(18), ease: 'none', scrollTrigger: ca('.s-road', 'left right', 'right left') });
    gsap.fromTo('.train-m', { x: () => -vw(6) }, { x: () => vw(14), ease: 'none', scrollTrigger: ca('.s-rail', 'left right', 'right left') });
    gsap.fromTo('.van-m', { x: () => -vw(6) }, { x: () => vw(46), ease: 'none', scrollTrigger: ca('.s-mile', 'left right', 'right left') });
    // take-off: roll along the runway, rotate, climb
    gsap.timeline({ scrollTrigger: ca('.s-air', 'left 85%', 'right 15%') })
      .fromTo('.plane-m', { x: () => -vw(20), y: 0, rotate: 0 }, { x: () => vw(28), y: 0, rotate: 0, ease: 'none', duration: .45 })
      .to('.plane-m', { x: () => vw(70), y: () => -vh(44), rotate: -13, ease: 'power1.in', duration: .55 });
    // parcels drop in
    gsap.from('.s-mile .bx', { y: -220, opacity: 0, ease: 'bounce.out', stagger: .08, scrollTrigger: ca('.s-mile', 'left 70%', 'left 20%') });
    // cranes lean in
    gsap.from('.s-sea .cranes', { y: 80, opacity: 0, ease: 'none', scrollTrigger: ca('.s-sea', 'left 90%', 'left 40%') });
    gsap.from('.s-air .tower, .s-road .sign', { y: 60, opacity: 0, ease: 'none', stagger: .1, scrollTrigger: ca('.s-road', 'left 90%', 'left 40%') });
  }

  /* ---------------- Rails between sections ---------------- */
  const railTween = (sel, mover, from, to, extra) => {
    const r = $(sel); if (!r) return;
    const m = $(mover, r);
    gsap.fromTo(m, Object.assign({ x: () => from(r) }, extra && extra.from), Object.assign({ x: () => to(r), ease: 'none', scrollTrigger: { trigger: r, start: 'top bottom', end: 'bottom top', scrub: .6, invalidateOnRefresh: true } }, extra && extra.to));
  };
  railTween('.vrail.sky', '.fly', r => -r.offsetWidth * .35, r => r.offsetWidth * 1.05, { from: { y: 50, rotate: -2 }, to: { y: -30, rotate: -6 } });
  railTween('.vrail.road', '.mover', r => -r.offsetWidth * .3, r => r.offsetWidth * 1.02);
  railTween('.vrail.sea-rail', '.mover', r => -r.offsetWidth * .4, r => r.offsetWidth * .8);
  railTween('.vrail.van-rail', '.mover', () => -160, r => r.offsetWidth + 20);
  $$('.vrail.sky .trail').forEach(t => gsap.fromTo(t, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: t.closest('.vrail'), start: 'top bottom', end: 'bottom 30%', scrub: true } }));

  /* ---------------- Velocity band ---------------- */
  const band = $('.band');
  if (band) {
    const rows = $$('.row', band);
    rows.forEach(row => {
      const dir = +row.dataset.speed;
      gsap.fromTo(row, { xPercent: dir < 0 ? 0 : -30 }, { xPercent: dir < 0 ? -30 : 0, ease: 'none', scrollTrigger: { trigger: band, start: 'top bottom', end: 'bottom top', scrub: .4 } });
    });
    const skew = gsap.quickTo(rows, 'skewX', { duration: .5, ease: 'power3' });
    ScrollTrigger.create({ trigger: band, start: 'top bottom', end: 'bottom top', onUpdate: s => skew(gsap.utils.clamp(-10, 10, s.getVelocity() / -260)) });
  }
})();
