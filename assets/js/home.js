/* STRIDE home page motion: hero, line-art vehicles, route timeline, chooser, flow, founder, map, marquee */
(function () {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = !!window.gsap;
  const DIVS = (window.STRIDE_DATA || { divisions: [] }).divisions;
  const bySlug = Object.fromEntries(DIVS.map(d => [d.slug, d]));
  const ARROW = '<svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* stroke-draw helpers */
  function prepDraw(root) {
    if (!root) return [];
    return $$('path, rect, circle, line, polyline', root).filter(el => {
      if (el.closest('.mv') || el.matches('.dash, .sleepers, .wave, .lane, .runway, .route')) return false;
      let L = 0;
      try { L = el.getTotalLength(); } catch (e) {}
      if (!L) return false;
      el.dataset.len = L;
      return true;
    });
  }
  const hide = els => els.forEach(el => { const L = +el.dataset.len; el.style.strokeDasharray = `${L} ${L}`; el.style.strokeDashoffset = L; el.style.fillOpacity = 0; });
  function drawIn(els, opts = {}) {
    if (!hasGsap || reduced || !els.length) return gsap.timeline();
    // Line draws on first, then its colour fills in behind it
    return gsap.timeline()
      .to(els, {
        strokeDashoffset: 0, duration: opts.duration || 1.6, ease: 'power2.inOut', stagger: opts.stagger || { amount: .9 },
        onComplete: () => els.forEach(el => { el.style.strokeDasharray = ''; el.style.strokeDashoffset = ''; })
      })
      .to(els, { fillOpacity: 1, duration: .9, ease: 'power1.out', stagger: opts.stagger || { amount: .9 }, clearProps: 'fillOpacity' }, (opts.duration || 1.6) * .55);
  }

  /* ---------- Hero ---------- */
  function clock() {
    const el = $('[data-clock]');
    if (!el) return;
    const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });
    const tick = () => { el.textContent = fmt.format(new Date()); };
    tick(); setInterval(tick, 20000);
  }

  const hero = $('.hero');
  let drawEls = [];
  if (hero) {
    const title = $('.hero-title', hero);
    $$('.l', title).forEach(l => { l.innerHTML = `<span>${l.innerHTML}</span>`; });
    drawEls = prepDraw($('.pano .draw', hero));
    if (hasGsap && !reduced) {
      gsap.set($$('.l > span', title), { yPercent: 110 });
      gsap.set($$('.pano .mv, .pano .waves, .pano .route, .pano text', hero), { opacity: 0 });
      hide(drawEls);
    }
  }

  function heroIntro() {
    if (!hero) return;
    if (!hasGsap || reduced) { $$('[data-hero]').forEach(e => { e.style.opacity = 1; }); return; }
    heroPlane = makeHeroPlane();
    // when the opening film's plane is landing on it, the film's handover fades the small plane in
    const fromIntro = window.STRIDE && window.STRIDE.introPlane;
    const mvs = $$('.pano .mv', hero).filter(e => !e.classList.contains('mv-plane'));
    // after the opening film, the film's own plane flies onto the route and becomes this one,
    // so there is only ever one plane on screen; otherwise this plane rises in from below
    if (heroPlane) { if (fromIntro) { heroPlane.dock(); window.STRIDE.heroPlane = heroPlane; } else gsap.delayedCall(1, heroPlane.fly); }
    gsap.timeline()
      .to($$('.hero-title .l > span'), { yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: .1 })
      .fromTo($$('[data-hero]', hero), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: .05 }, .3)
      // after the opening the port draws in once the plane has landed, so the two never compete for frames
      .add(drawIn(drawEls, { duration: 1.8, stagger: { amount: 1.1 } }), fromIntro ? 1.55 : .2)
      .to($$('.pano .waves, .pano .route, .pano text', hero), { opacity: 1, duration: 1.2 }, fromIntro ? 1.7 : 1)
      .to(mvs, { opacity: 1, duration: 1, stagger: .2 }, fromIntro ? 2 : 1.2)
      .add(ambient, 1.2);
  }

  function spinWheels(root, dur) {
    $$('.wh', root).forEach(w => gsap.to(w, { rotation: 360, svgOrigin: `${w.dataset.cx} ${w.dataset.cy}`, duration: dur, ease: 'none', repeat: -1 }));
  }

  function ambient() {
    const pano = $('.pano', hero);
    if (!pano) return;
    // every loop below ends each cycle where it started (or wraps off screen), so nothing jumps;
    // they all pause while the hero is off screen
    const life = [];
    const add = t => { life.push(t); return t; };
    $$('.wave', pano).forEach((w, i) => add(gsap.to(w, { strokeDashoffset: i % 2 ? 136 : -136, duration: 6 + i * 2, ease: 'none', repeat: -1 })));
    // the dotted route flows towards the road, one dash period per cycle
    const route = $('.route', pano);
    if (route) {
      const per = (getComputedStyle(route).strokeDasharray || '').split(/[ ,]+/).map(parseFloat).filter(n => n > 0).reduce((a, b) => a + b, 0) || 8;
      add(gsap.to(route, { strokeDashoffset: -per * 4, duration: 1.6, ease: 'none', repeat: -1 }));
    }
    // ship rides at anchor; funnel smoke drifts off, wake breathes
    const ship = $('.mv-ship', pano);
    add(gsap.fromTo(ship, { x: 580 }, { x: 640, duration: 12, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    add(gsap.fromTo(ship, { y: 321 }, { y: 324, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    $$('.puff', ship).forEach((p, i, all) => add(gsap.fromTo(p, { x: 0, y: 0, scale: .6, opacity: .55 }, { x: -16, y: -36, scale: 2.4, opacity: 0, svgOrigin: '355 -132', duration: 3.2, ease: 'sine.out', repeat: -1 }).progress(i / all.length)));
    const wake = $('.wake', ship); if (wake) add(gsap.fromTo(wake, { opacity: .25 }, { opacity: .7, duration: 1.8, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    // trucks: one heads out along the road, a smaller one comes back the other way behind it
    const truck = $('.mv-truck', pano);
    spinWheels(truck, .9);
    add(gsap.timeline({ repeat: -1, repeatDelay: 1.5 })
      .fromTo(truck, { x: 1090, opacity: 0 }, { opacity: 1, duration: .8, ease: 'none' })
      .to(truck, { x: 1640, duration: 13, ease: 'none' }, 0));
    const truck2 = $('.mv-truck2', pano);
    if (truck2) {
      spinWheels(truck2, 1);
      add(gsap.timeline({ repeat: -1, repeatDelay: 2.5, delay: 4 })
        .fromTo(truck2, { x: 1700, y: 296 }, { x: 1300, duration: 9, ease: 'none' }, 0)
        .fromTo(truck2, { opacity: 0 }, { opacity: .85, duration: .8, ease: 'none' }, 0)
        .to(truck2, { opacity: 0, duration: 1.2, ease: 'none' }, 7.8));
    }
    // yard tractor shuttles along the quay between the crane legs
    const tr = $('.mv-tractor', pano);
    if (tr) { spinWheels(tr, .7); add(gsap.fromTo(tr, { x: 14, y: 300 }, { x: 400, duration: 7, ease: 'sine.inOut', yoyo: true, repeat: -1, repeatDelay: 1.4 })); }
    // crane hoists: lower, pick a box, lift, travel, set it down, lift; then the same in reverse
    $$('.hoist', pano).forEach((h, i) => {
      const xa = +h.dataset.xa, ya = +h.dataset.ya, xb = +h.dataset.xb, yb = +h.dataset.yb, UP = 175;
      const trol = $('.h-trol', h), cable = $('.h-cable', h), spr = $('.h-spr', h), box = $('.h-box', h), src = $('.h-src', h), dst = $('.h-dst', h);
      const S = { x: xa, y: UP };
      const apply = () => { trol.setAttribute('transform', `translate(${S.x.toFixed(1)} 0)`); cable.setAttribute('y2', S.y.toFixed(1)); spr.setAttribute('transform', `translate(0 ${S.y.toFixed(1)})`); };
      add(gsap.timeline({ repeat: -1, yoyo: true, repeatDelay: 1, delay: i * 1.6, onUpdate: apply })
        .to(S, { y: ya - 1, duration: 1.2, ease: 'sine.inOut' })
        .set(box, { opacity: 1 }).set(src, { opacity: 0 })
        .to(S, { y: UP, duration: 1.2, ease: 'sine.inOut' }, '+=.3')
        .to(S, { x: xb, duration: 1.8, ease: 'power1.inOut' })
        .to(S, { y: yb - 1, duration: 1.2, ease: 'sine.inOut' })
        .set(box, { opacity: 0 }).set(dst, { opacity: 1 })
        .to(S, { y: UP, duration: 1.2, ease: 'sine.inOut' }, '+=.3'));
    });
    // sky: gulls cross with a slow wingbeat; two thin clouds drift (both wrap off screen)
    $$('.g-fly', pano).forEach((g, i) => {
      add(gsap.fromTo(g, { x: -60 }, { x: 1680, duration: 24 + i * 5, ease: 'none', repeat: -1 }).progress(.15 + i * .27));
      add(gsap.fromTo(g, { y: 96 + i * 14 }, { y: 84 + i * 14, duration: 2.4 + i * .5, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
      add(gsap.fromTo($('.g-wing', g), { scaleY: 1 }, { scaleY: -.5, svgOrigin: '0 0', duration: .32 + i * .05, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    });
    const cl = [['.cl1', 70, 110, .2], ['.cl2', 40, 150, .65]];
    cl.forEach(([sel, y, dur, at]) => { const c = $(sel, pano); if (c) add(gsap.fromTo(c, { x: -200, y }, { x: 1700, duration: dur, ease: 'none', repeat: -1 }).progress(at)); });
    if (heroPlane) heroPlane.fly();
    cargoHook();
    if (window.ScrollTrigger) ScrollTrigger.create({ trigger: hero, start: 'top bottom', end: 'bottom top', onToggle: st => life.forEach(t => st.isActive ? t.resume() : t.pause()) });
  }

  /* The headline is cargo. A gantry hook runs on a rail above the headline and, in an endless
     loop, picks up one letter at a time, lifts it, lets it sway and sets it back exactly where it
     was. Point at a letter and the hook goes for that one next. Everything moves by transform. */
  function cargoHook() {
    const title = $('.hero-title', hero); if (!title || !hasGsap || reduced) return;
    // letters as boxes; on the gradient line each letter carries its own slice of the gradient,
    // so a lifted letter keeps its colour
    const chars = [];
    $$('.l > span', title).forEach(line => {
      const grad = getComputedStyle(line).backgroundImage;
      const txt = line.textContent; line.textContent = '';
      // words stay whole (no line break inside a word, so the full stop never wraps on its own)
      txt.split(' ').forEach((word, wi) => {
        if (wi) line.appendChild(document.createTextNode(' '));
        const w = document.createElement('span'); w.className = 'w'; line.appendChild(w);
        [...word].forEach(ch => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = ch; w.appendChild(s); chars.push(s); });
      });
      if (grad && grad !== 'none') {
        const fit = () => {
          const lr = line.getBoundingClientRect();
          $$('.ch', line).forEach(s => {
            s.style.backgroundImage = grad; s.style.backgroundSize = lr.width + 'px 100%';
            s.style.backgroundPosition = (lr.left - s.getBoundingClientRect().left).toFixed(1) + 'px 0';
          });
        };
        line.classList.add('ch-grad'); fit(); addEventListener('resize', fit);
      }
    });
    title.classList.add('cargo');
    const hk = document.createElement('div'); hk.className = 'hk'; hk.setAttribute('aria-hidden', 'true');
    hk.innerHTML = '<i class="hk-rail"></i><div class="hk-trol"><i class="hk-cable"></i><b class="hk-spr"></b></div>';
    hero.appendChild(hk);
    const rail = $('.hk-rail', hk), trol = $('.hk-trol', hk), cable = $('.hk-cable', hk), spr = $('.hk-spr', hk);
    const cv = document.createElement('canvas').getContext('2d');
    // glyph top of a letter, from the font's own metrics (the span box is taller than the ink)
    const glyph = s => {
      const cs = getComputedStyle(s), r = s.getBoundingClientRect(), hr = hero.getBoundingClientRect();
      cv.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      const m = cv.measureText(s.textContent), lh = parseFloat(cs.lineHeight) || r.height;
      const fa = m.fontBoundingBoxAscent, fd = m.fontBoundingBoxDescent;
      const base = r.top - (+gsap.getProperty(s, 'y') || 0) + (lh - fa - fd) / 2 + fa;
      return { x: r.left - hr.left + r.width / 2, top: base - m.actualBoundingBoxAscent - hr.top, w: r.width };
    };
    let railY = 0;
    const layout = () => {
      const hr = hero.getBoundingClientRect(), tr = title.getBoundingClientRect();
      railY = Math.max(70, tr.top - hr.top - Math.min(46, tr.height * .12));
      rail.style.transform = 'translate3d(' + (tr.left - hr.left - 20).toFixed(1) + 'px,' + railY.toFixed(1) + 'px,0)';
      rail.style.width = (tr.width + 40) + 'px';
    };
    layout(); addEventListener('resize', layout);
    const H = { x: -40, L: 6, w: 30 };
    const draw = () => {
      trol.style.transform = 'translate3d(' + H.x.toFixed(1) + 'px,' + railY.toFixed(1) + 'px,0)';
      cable.style.transform = 'scaleY(' + H.L.toFixed(1) + ')';
      spr.style.transform = 'translate3d(-50%,' + H.L.toFixed(1) + 'px,0)'; spr.style.width = H.w.toFixed(1) + 'px';
    };
    H.x = title.getBoundingClientRect().left - hero.getBoundingClientRect().left - 10; draw();
    // the letters it works through on its own: capitals and tall letters, spread across both lines
    const auto = chars.filter(s => /[A-Zdtl.]/.test(s.textContent));
    let ai = 0, queued = null;
    const next = () => {
      const s = queued || auto[ai++ % auto.length]; queued = null;
      const g = glyph(s), drop = g.top - railY - 3, lift = Math.max(18, parseFloat(getComputedStyle(s).fontSize) * .2);
      gsap.timeline({ onUpdate: draw, onComplete: () => gsap.delayedCall(.9, next) })
        .to(H, { x: g.x, w: g.w * .9, duration: Math.min(1.6, .6 + Math.abs(H.x - g.x) / 900), ease: 'power2.inOut' })
        .to(H, { L: drop, duration: .7, ease: 'power2.in' }, '-=.15')
        .call(() => s.classList.add('held'))
        .to(H, { L: drop - lift, duration: .8, ease: 'power2.inOut' }, '+=.12')
        .to(s, { y: -lift, duration: .8, ease: 'power2.inOut' }, '<')
        .to(s, { rotation: 4, duration: .45, ease: 'sine.inOut', yoyo: true, repeat: 3, transformOrigin: '50% 0%' }, '<.4')
        .to(s, { rotation: 0, duration: .3, ease: 'sine.out' })
        .to(H, { L: drop, duration: .55, ease: 'power2.in' }, '+=.1')
        .to(s, { y: 0, duration: .55, ease: 'power2.in' }, '<')
        .to(s, { y: -3, duration: .12, ease: 'power1.out', yoyo: true, repeat: 1 })
        .call(() => s.classList.remove('held'))
        .to(H, { L: 6, duration: .7, ease: 'power2.inOut' }, '+=.1');
    };
    // point at a letter (fine pointers only) and it is next
    if (matchMedia('(pointer: fine)').matches) chars.forEach(s => s.addEventListener('mouseenter', () => { queued = s; }));
    next();
  }

  /* The vector plane on the hero's dotted route. It rises in from the bottom edge of the hero,
     nose up (the way the opening film's plane flies), curves onto the route and then follows it. */
  function makeHeroPlane() {
    const pano = $('.pano', hero), route = pano && $('.route', pano), plane = pano && $('.mv-plane', pano);
    if (!route || !plane) return null;
    const L = route.getTotalLength(), o = { t: 0 };
    const set = (x, y, a) => plane.setAttribute('transform', `translate(${x} ${y}) rotate(${a}) scale(.42) translate(-150 0)`);
    const place = () => {
      const p = route.getPointAtLength(o.t * L), q = route.getPointAtLength(Math.min(L, o.t * L + 4));
      set(p.x, p.y, Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI);
    };
    // join the route about a third of the way across the screen (or, arriving from the opening
    // film, a little right of centre, where the route is already heading down and away)
    const M = route.getScreenCTM(), joinAt = window.STRIDE && window.STRIDE.introPlane ? .6 : .3;
    if (M) for (let t = 0; t <= .9; t += .01) {
      const rp = route.getPointAtLength(t * L), sp = new DOMPoint(rp.x, rp.y).matrixTransform(M);
      if (sp.x >= innerWidth * joinAt) { o.t = t; break; }
    }
    const t0 = o.t;
    const loop = () => gsap.fromTo(o, { t: 0 }, { t: 1, duration: 26, ease: 'none', repeat: -1, onUpdate: place }).progress(t0);
    // entry curve (pano units): from below the hero's bottom edge, straight up, bending onto the route
    const P2 = route.getPointAtLength(t0 * L), Q = route.getPointAtLength(Math.min(L, t0 * L + 4));
    const ux = (Q.x - P2.x) / 4, uy = (Q.y - P2.y) / 4;
    let P0 = { x: P2.x - 140, y: P2.y + 420 };
    const Mi = M && M.inverse();
    if (Mi) { // start just under the hero's bottom edge, a little left of where it joins
      const hb = hero.getBoundingClientRect().bottom, j = new DOMPoint(P2.x, P2.y).matrixTransform(M);
      const s0 = new DOMPoint(j.x - innerWidth * .06, hb + 90).matrixTransform(Mi);
      P0 = { x: s0.x, y: s0.y };
    }
    const C = { x: P2.x - ux * 220, y: P2.y - uy * 220 };
    C.x = Math.min(C.x, P0.x + 40); C.y = Math.max(C.y, P2.y + 40);
    const bez = (e, k) => (1 - e) * (1 - e) * P0[k] + 2 * (1 - e) * e * C[k] + e * e * P2[k];
    const bezD = (e, k) => 2 * (1 - e) * (C[k] - P0[k]) + 2 * e * (P2[k] - C[k]);
    const enter = () => {
      const g = { e: 0 };
      return gsap.to(g, { e: 1, duration: 2.2, ease: 'power2.out', onUpdate: () => {
        set(bez(g.e, 'x'), bez(g.e, 'y'), Math.atan2(bezD(g.e, 'y'), bezD(g.e, 'x')) * 180 / Math.PI);
      }, onComplete: loop });
    };
    set(P0.x, P0.y, -90);
    let started = false;
    const vec = $('.v-vec', plane);
    return {
      fly: () => { if (started) return; started = true; gsap.set(plane, { opacity: 1 }); enter(); },
      // park (hidden) on the route where the film's plane will arrive
      dock: () => { started = true; o.t = t0; place(); gsap.set(plane, { opacity: 0 }); },
      // where that is on screen, as the opening's plane needs it: centre, length nose to tail, heading
      pose: () => {
        const m = vec.getScreenCTM(); if (!m) return null;
        const c = new DOMPoint(200, 211).matrixTransform(m), n = new DOMPoint(200, 6).matrixTransform(m);
        const dx = n.x - c.x, dy = n.y - c.y;
        return { cx: c.x, cy: c.y, len: Math.hypot(dx, dy) * 2, rot: Math.atan2(dx, -dy) * 180 / Math.PI };
      },
      // the swap: same place, same size, same heading, then it carries on along the route
      takeover: () => { gsap.set(plane, { opacity: 1 }); loop(); }
    };
  }
  let heroPlane = null;

  function heroScroll() {
    if (!hero || !hasGsap || reduced || !window.ScrollTrigger) return;
    // the colour field may not be in the hero yet (main.js adds it); add it here so the scroll can drive it
    if (!hero.querySelector(':scope > .grad')) {
      const g = document.createElement('div'); g.className = 'grad'; g.setAttribute('aria-hidden', 'true');
      g.innerHTML = '<i class="g1"></i><i class="g2"></i><i class="g3"></i><i class="g4"></i><i class="g5"></i><b class="g-warm"></b>';
      hero.prepend(g);
    }
    gsap.timeline({ scrollTrigger: { trigger: '.hero-track', start: 'top top', end: 'bottom bottom', scrub: true } })
      .to('.hero-main', { yPercent: -30, opacity: 0, ease: 'none' }, 0)
      .to('.hero-top', { opacity: 0, ease: 'none', duration: .4 }, 0)
      .to('.hero-art', { scale: 1.12, yPercent: -10, transformOrigin: '50% 100%', ease: 'none' }, 0)
      .to('.hero-bar', { opacity: 0, ease: 'none', duration: .35 }, .2)
      // the sky warms as the hero scrolls away: the gold glow rises and the field drifts up
      .to('.hero .g-warm', { opacity: 1, ease: 'none' }, 0)
      .to('.hero .grad', { yPercent: -14, ease: 'none' }, 0);
  }

  /* ---------- Division rows ---------- */
  function rows() {
    if (!hasGsap || reduced) return;
    $$('.div-rows').forEach(list => {
      gsap.from(list.children, { opacity: 0, y: 40, duration: 1.1, ease: 'expo.out', stagger: .07, scrollTrigger: { trigger: list, start: 'top 85%', once: true } });
    });
  }

  /* ---------- Route: horizontal timeline ---------- */
  /* ---------- Port to port: one container, five modes ----------
     A single scrubbed timeline moves a state object; render() draws every vehicle, the cargo,
     the three cranes and the camera from it. Handovers: crane 1 (truck to train), crane 2
     (train to ship), crane 3 (ship to airport dolly), the aircraft (rear ramp in, nose out),
     then the depot unpacks a parcel into the van that takes it to the door. */
  function route() {
    const sec = $('.route-sec'), svg = sec && $('.journey', sec); if (!svg) return;
    if (!hasGsap || reduced || !window.ScrollTrigger) return;
    const G = +svg.dataset.g, W = +svg.dataset.w;
    const track = $('.route-track', sec), count = $('.route-count b', sec), bar = $('.route-progress i', sec);
    const caps = $$('.j-cap', sec);
    const V = {}; $$('.j-v', svg).forEach(g => { V[g.dataset.v] = g; });
    const wheels = {}; Object.keys(V).forEach(k => { wheels[k] = $$('.wh', V[k]); });
    const cranes = {}; $$('.j-hoist', svg).forEach(h => {
      const id = h.dataset.id, frame = $(`.j-crane[data-id="${id}"]`, svg);
      cranes[id] = { trolley: $('.j-trolley', h), cable: $('.j-cable', h), spreader: $('.j-spreader', h), top: +({ c1: 250, c2: 220, c3: 220 })[id], frame };
    });
    const plane = V.plane, ramp = $('.j-ramp', plane), nose = $('.j-nose', plane), gear = $('.j-gear', plane), trail = $('.j-trail', plane);
    const tags = $$('.j-tag', svg), signal = $('.j-signal', svg), house = $('.j-house', svg), done = $('.j-done', svg);

    // the state; every number is in drawing units
    const S = {
      mode: 'truck', truck: 190, c1x: 1480, c1y: 380, train: 1715, c2x: 3000, c2y: 340, ship: 3360, c3x: 4560, c3y: 340,
      dolly: 5050, plane: 5500, py: G, pr: 0, ramp: 0, nose: 0, gear: 1, trail: 0, bx: 0, by: 0, van: 10350, vdoor: 0,
      px: 10180, pyc: G, sig: 0, lit: 0, done: 0, t1: 0, t2: 0, t3: 0, t4: 0
    };
    const mv = (el, x, y, rot = 0, ox = 0, oy = 0) => el.setAttribute('transform', `translate(${x} ${y})${rot ? ` rotate(${rot} ${ox} ${oy})` : ''}`);
    const spin = (k, dist) => wheels[k].forEach(w => w.setAttribute('transform', `rotate(${dist * 4} ${w.dataset.cx} ${w.dataset.cy})`));
    const hoist = (id, x, y) => {
      const c = cranes[id];
      mv(c.trolley, x, c.top + 10);
      mv(c.spreader, x, y - 70);
      c.cable.setAttribute('d', `M${x - 20} ${c.top + 16}L${x - 40} ${y - 80}M${x + 20} ${c.top + 16}L${x + 40} ${y - 80}`);
    };
    // where the cargo is, from whoever is carrying it
    const cargo = () => {
      switch (S.mode) {
        case 'truck': return [S.truck + 10, G - 26];
        case 'c1': return [S.c1x - 100, S.c1y];
        case 'train': return [S.train + 15, G - 30];
        case 'c2': return [S.c2x - 100, S.c2y];
        case 'ship': return [S.ship + 60, 528];
        case 'c3': return [S.c3x - 100, S.c3y];
        case 'dolly': return [S.dolly + 10, G - 22];
        case 'plane': return [S.plane + 330, S.py - 52];
        default: return [S.bx, S.by];
      }
    };
    // fit the scene: as tall as the space under the caption allows, never so tall that the
    // 760-unit aircraft can't be seen whole, then centred in that space
    const view = $('.j-view', sec), pin = $('.route-pin', sec), capsBox = $('.j-caps', sec);
    const fit = () => {
      const ph = pin.clientHeight, top = capsBox.offsetTop + capsBox.offsetHeight, bot = innerWidth < 761 ? 48 : 56;
      const avail = ph - top - bot - 12;
      const h = Math.max(160, Math.min(avail, ph * .62, innerWidth * 700 / 900));
      Object.assign(view.style, { height: h + 'px', top: top + (avail - h) / 2 + 'px', bottom: 'auto' });
    };
    fit();
    let capOn = 0, camX = 0;
    const setCap = i => {
      if (i === capOn) return;
      const from = caps[capOn], to = caps[i]; capOn = i;
      count.textContent = String(i + 1).padStart(2, '0');
      gsap.killTweensOf([from, to]);
      gsap.to(from, { autoAlpha: 0, y: -14, duration: .35, ease: 'power2.in' });
      gsap.fromTo(to, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: .7, ease: 'power3.out', delay: .2 });
      caps.forEach((c, k) => c.classList.toggle('on', k === i));
    };
    const render = () => {
      mv(V.truck, S.truck, G); spin('truck', S.truck / 13);
      mv(V.train, S.train, G - 2); spin('train', S.train / 7);
      mv(V.ship, S.ship, 598);
      mv(V.dolly, S.dolly, G); spin('dolly', S.dolly / 6);
      mv(V.van, S.van, G); spin('van', S.van / 11);
      mv(plane, S.plane, S.py, S.pr, 390, 0); spin('plane', S.plane / 14);
      ramp.setAttribute('transform', `rotate(${S.ramp * 58} 100 -52)`);
      nose.setAttribute('transform', `rotate(${-S.nose * 62} 640 -158)`);
      gear.style.opacity = S.gear; trail.style.opacity = S.trail;
      hoist('c1', S.c1x, S.c1y); hoist('c2', S.c2x, S.c2y); hoist('c3', S.c3x, S.c3y);
      const [bx, by] = cargo();
      mv(V.box, bx, by); V.box.style.opacity = S.mode === 'plane' || S.mode === 'gone' ? 0 : 1;
      mv(V.parcel, S.px, S.pyc); V.parcel.style.opacity = S.mode === 'van' ? 0 : 1;
      V.van.querySelector('.j-vandoor').setAttribute('transform', `rotate(${S.vdoor * -70} 0 -82)`);
      signal.classList.toggle('j-sig-go', S.sig > .5);
      house.classList.toggle('lit', S.lit > .5);
      done.style.opacity = S.done; done.setAttribute('transform', `translate(11760 ${G - 200 - S.done * 20})`);
      tags.forEach((tg, i) => { tg.style.opacity = S['t' + (i + 1)]; });
      // camera: keep whatever carries the cargo in the middle of the screen
      let focus;
      if (S.mode === 'plane') focus = S.plane + 390;
      else if (S.mode === 'parcel') focus = S.px + 22;
      else if (S.mode === 'van') focus = S.van + 96;
      else focus = bx + 100;
      const k = svg.getBoundingClientRect().height / 700;
      camX = Math.max(0, Math.min(W * k - innerWidth, focus * k - innerWidth * .5));
      gsap.set(track, { x: -camX });
      setCap(focus < 1700 ? 0 : focus < 3350 ? 1 : focus < 5000 ? 2 : S.mode === 'plane' || focus < 8700 ? 3 : 4);
    };

    const tl = gsap.timeline({ defaults: { ease: 'power1.inOut' }, onUpdate: render });
    const tag = (n, at, len) => tl.to(S, { ['t' + n]: 1, duration: .4 }, at).to(S, { ['t' + n]: 0, duration: .4 }, at + len);
    // 01 road: gate to the rail yard
    tl.to(S, { truck: 1370, duration: 4 }, 0)
    // crane 1: truck to train
      .to(S, { c1y: 534, duration: .6 }, 4).set(S, { mode: 'c1' }, 4.6)
      .to(S, { c1y: 360, duration: .8 }, 4.6).to(S, { c1x: 1830, duration: 1 }, 5.4).to(S, { c1y: 530, duration: .8 }, 6.4)
      .set(S, { mode: 'train' }, 7.2).to(S, { c1y: 380, duration: .5 }, 7.2)
      .to(S, { truck: 1700, duration: 1.4, ease: 'power1.in' }, 7.2);
    tag(1, 4, 3.4);
    // 02 rail: across the river to the quay
    tl.set(S, { sig: 1 }, 7.4).to(S, { train: 2885, duration: 4.3 }, 7.7)
    // crane 2: train to ship
      .to(S, { c2y: 530, duration: .6 }, 12).set(S, { mode: 'c2' }, 12.6)
      .to(S, { c2y: 330, duration: .8 }, 12.6).to(S, { c2x: 3520, duration: 1.2 }, 13.4).to(S, { c2y: 528, duration: .8 }, 14.6)
      .set(S, { mode: 'ship' }, 15.4).to(S, { c2y: 340, duration: .5 }, 15.4);
    tag(2, 12, 3.6);
    // 03 sea
    tl.to(S, { ship: 4400, duration: 5.1 }, 15.9)
    // crane 3: ship to airport dolly
      .to(S, { c3y: 528, duration: .6 }, 21).set(S, { mode: 'c3' }, 21.6)
      .to(S, { c3y: 330, duration: .8 }, 21.6).to(S, { c3x: 5160, duration: 1.2 }, 22.4).to(S, { c3y: 538, duration: .8 }, 23.6)
      .set(S, { mode: 'dolly' }, 24.4).to(S, { c3y: 340, duration: .5 }, 24.4)
      .to(S, { ship: 4300, duration: 2, ease: 'power1.in' }, 24.4);
    tag(3, 21, 3.6);
    // 04 air: up the rear ramp, take off, cruise, land
    tl.set(S, { ramp: 0 }, 0).to(S, { dolly: 5160 + 0 * 1, duration: .1 }, 24.9)
      .to(S, { dolly: 5820, duration: 2 }, 25).set(S, { mode: 'plane' }, 27)
      .to(S, { dolly: 5050, duration: 1.2 }, 27).to(S, { ramp: 1, duration: .6 }, 27.6)
      .to(S, { plane: 6300, duration: 2.4, ease: 'power2.in' }, 28.2)
      .to(S, { plane: 7000, py: G - 120, pr: -8, duration: 2, ease: 'none' }, 30.6)
      .to(S, { gear: 0, duration: .4 }, 31.4).to(S, { trail: 1, duration: .6 }, 31.6)
      .to(S, { plane: 7800, py: G - 150, pr: 0, duration: 2 }, 32.6)
      .to(S, { plane: 8500, py: G, pr: 2, duration: 2.4 }, 34.6).to(S, { gear: 1, duration: .4 }, 35).to(S, { trail: 0, duration: .6 }, 35.4)
      .to(S, { pr: 0, duration: .3 }, 37).to(S, { plane: 8800, duration: 1.4, ease: 'power2.out' }, 37)
    // nose up, cargo out onto the loader and into the depot
      .to(S, { nose: 1, duration: .7 }, 38.5)
      .set(S, { mode: 'free', bx: 9330, by: G - 52 }, 39.2)
      .to(S, { bx: 9620, by: G - 40, duration: 1.2 }, 39.2)
      .to(S, { bx: 9990, duration: 1.2 }, 40.4).set(S, { mode: 'gone' }, 41.6)
      .to(S, { nose: 0, duration: .6 }, 40.6);
    tag(4, 38.5, 3);
    // 05 last mile: a parcel to the van, through town, to the door
    tl.set(S, { mode: 'parcel' }, 41.6).to(S, { vdoor: 1, duration: .4 }, 41.4)
      .to(S, { px: 10380, duration: 1, ease: 'power1.out' }, 41.8).set(S, { mode: 'van' }, 42.8)
      .to(S, { vdoor: 0, duration: .4 }, 42.8)
      .to(S, { van: 11380, px: 11410, duration: 3.6 }, 43.2)
      .set(S, { mode: 'parcel', px: 11500 }, 46.8).to(S, { px: 11655, duration: 1 }, 46.8)
      .to(S, { lit: 1, duration: .1 }, 47.6).to(S, { done: 1, duration: .5 }, 47.8)
      .to({}, { duration: .6 }, 48.3);

    render();
    ScrollTrigger.create({
      trigger: sec, pin: '.route-pin', start: 'top top', end: () => '+=' + Math.round(innerHeight * 8),
      scrub: .8, animation: tl, invalidateOnRefresh: true, refreshPriority: 1,
      onUpdate: self => { bar.style.transform = `scaleX(${self.progress})`; }
    });
    // small life that runs on its own, only while the section is on screen (offscreen it would
    // still restyle dozens of shapes every frame, which showed as lag in the opening film)
    const life = [];
    $$('.j-smoke circle, .j-exhaust circle, .j-funnel circle', svg).forEach((el, i) => {
      life.push(gsap.to(el, { y: -18, x: 6, opacity: 0, duration: 2.2, ease: 'none', repeat: -1, delay: (i % 3) * .7 }));
    });
    life.push(
      gsap.to($$('.j-gull', svg), { y: -8, duration: 1.6, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: .3 }),
      gsap.to($('.j-buoy', svg), { rotation: 6, svgOrigin: `3860 ${G + 28}`, duration: 1.8, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
      gsap.to($$('.j-beam', svg), { opacity: .15, duration: .9, ease: 'none', yoyo: true, repeat: -1 }),
      gsap.to($$('.j-rl', svg), { opacity: .3, duration: .6, ease: 'none', yoyo: true, repeat: -1, stagger: { each: .08, repeat: -1, yoyo: true } }),
      gsap.to($$('.j-beacon', svg), { opacity: .2, duration: .5, yoyo: true, repeat: -1 }),
      gsap.to($$('.j-sea .wave', svg), { strokeDashoffset: (i) => (i % 2 ? 136 : -136), duration: 7, ease: 'none', repeat: -1 })
    );
    life.forEach(t => t.pause());
    ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top', onToggle: st => life.forEach(t => st.isActive ? t.play() : t.pause()) });
    addEventListener('resize', () => { fit(); render(); });
  }

  /* ---------- Chooser ---------- */
  function chooser() {
    const data = JSON.parse(($('#personas') || {}).textContent || '[]');
    const tabs = $$('.tab'), panel = $('#persona');
    if (!tabs.length || !panel) return;
    const recHtml = slug => { const d = bySlug[slug]; return `<a class="rec" href="divisions.html#${d.slug}"><small>${d.n}</small><span><b>${d.title}</b><span>${d.tag}</span></span>${ARROW}</a>`; };
    function select(i, focus) {
      const p = data[i];
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
      if (focus) tabs[i].focus();
      panel.setAttribute('aria-labelledby', tabs[i].id);
      const [left, right] = panel.children;
      const apply = () => { left.innerHTML = `<h3>${p.title}</h3><p>${p.text}</p>`; right.innerHTML = p.recs.map(recHtml).join(''); };
      if (!hasGsap || reduced) return apply();
      gsap.to([left, right], { opacity: 0, y: -10, duration: .25, ease: 'power2.in', onComplete: () => {
        apply();
        gsap.set([left, right], { opacity: 1, y: 0 });
        gsap.from(left.children, { opacity: 0, x: -16, duration: .7, ease: 'power3.out', stagger: .05 });
        gsap.from(right.children, { opacity: 0, x: 16, duration: .7, ease: 'power3.out', stagger: .05, delay: .06 });
      } });
    }
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(i));
      t.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); select((i + 1) % tabs.length, true); }
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); select((i - 1 + tabs.length) % tabs.length, true); }
      });
    });
  }

  /* ---------- Flow ---------- */
  function flow() {
    const line = $('.flow-line'); if (!line || !hasGsap || reduced) return;
    const fill = $('i', line), mini = $('.mini', line), wheels = $$('.wh', mini);
    const st = { trigger: '.cards', start: 'top 75%', end: 'bottom 60%', scrub: .8 };
    gsap.to(fill, { scaleX: 1, ease: 'none', scrollTrigger: st });
    gsap.to(mini, {
      x: () => line.offsetWidth - mini.getBoundingClientRect().width, ease: 'none', scrollTrigger: { ...st, invalidateOnRefresh: true },
      onUpdate() { const x = gsap.getProperty(mini, 'x'); wheels.forEach(w => gsap.set(w, { rotation: x * 2.4, svgOrigin: `${w.dataset.cx} ${w.dataset.cy}` })); }
    });
  }

  /* ---------- Stacking cards ---------- */
  function cards() {
    const list = $$('.scard'); if (!list.length || !hasGsap || reduced || !window.ScrollTrigger) return;
    const dots = $$('.card-dots li');
    list.forEach((c, i) => {
      gsap.from(c, { y: 48, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 92%', once: true } });
      ScrollTrigger.create({ trigger: c, start: 'top 60%', onEnter: () => dots.forEach((d, k) => d.classList.toggle('on', k === i)), onLeaveBack: () => dots.forEach((d, k) => d.classList.toggle('on', k === Math.max(0, i - 1))) });
      const next = list[i + 1]; if (!next) return;
      gsap.to(c, { scale: .97, ease: 'none', scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 30%', scrub: true } });
    });
  }

  /* Clip insets are tweened through a 0-1 proxy, because browsers shorten
     inset() values (e.g. to two numbers), which breaks string tweening. */
  function inset(el, from, to) {
    const o = { p: 0 };
    const set = () => { const a = typeof from === 'function' ? from() : from; el.style.clipPath = 'inset(' + a.map((x, i) => (x + (to[i] - x) * o.p).toFixed(3) + '%').join(' ') + ')'; };
    set();
    if (window.ScrollTrigger) ScrollTrigger.addEventListener('refresh', set);
    return { o, set };
  }

  /* ---------- Division row hover preview ---------- */
  function preview() {
    const box = $('.row-preview'); if (!box || !hasGsap || !matchMedia('(hover: hover)').matches) return;
    const img = $('img', box);
    const qx = gsap.quickTo(box, 'x', { duration: .6, ease: 'power3' }), qy = gsap.quickTo(box, 'y', { duration: .6, ease: 'power3' });
    $$('.div-row[data-img]').forEach(r => {
      r.addEventListener('mouseenter', () => { if (img.getAttribute('src') !== r.dataset.img) img.src = r.dataset.img; box.classList.add('on'); });
      r.addEventListener('mouseleave', () => box.classList.remove('on'));
      r.addEventListener('mousemove', e => { qx(e.clientX + 28); qy(e.clientY - 110); });
    });
  }

  /* ---------- Full-bleed photo bands (division pages) ---------- */
  function photoBands() {
    if (!hasGsap || reduced || !window.ScrollTrigger) return;
    $$('.photo-band').forEach(b => {
      const inn = $('.pb-in', b), img = $('img', b);
      const ci = inset(inn, () => innerWidth < 761 ? [6, 4, 6, 4] : [10, 8, 10, 8], [0, 0, 0, 0]);
      gsap.to(ci.o, { p: 1, onUpdate: ci.set, ease: 'none', scrollTrigger: { trigger: b, start: 'top 90%', end: 'top 15%', scrub: .6, invalidateOnRefresh: true } });
      gsap.fromTo(img, { yPercent: -12 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: b, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    $$('.band-cap').forEach(c => gsap.from(c.children, { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: c.parentNode, start: 'top 40%', once: true } }));
    // Pinned photo that opens from a framed window to full screen
    const pe = $('.ph-expand');
    if (pe) {
      // Start as a centred window about 40% of the width, never thinner than a 4:3 frame
      const peStart = () => { const w = innerWidth, h = innerHeight; const fw = Math.max(Math.min(w * .42, 760), Math.min(w * .72, 320)); const fh = Math.min(h * .56, fw * .75); const x = Math.max(0, (w - fw) / 2 / w * 100), y = Math.max(0, (h - fh) / 2 / h * 100); return [y, x, y, x]; };
      const pc = inset($('.pe-frame', pe), peStart, [0, 0, 0, 0]);
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: pe, pin: true, invalidateOnRefresh: true, start: 'top top', end: '+=140%', scrub: .8, refreshPriority: 2 } })
        .to(pc.o, { p: 1, onUpdate: pc.set, duration: .6, ease: 'power2.inOut' }, 0)
        .to($('.pe-frame img', pe), { scale: 1, duration: .8, ease: 'power1.out' }, 0)
        .fromTo($('.pe-tag', pe), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .12 }, .5)
        .fromTo($$('.pe-h .l > span', pe), { yPercent: 110 }, { yPercent: 0, duration: .22, stagger: .07, ease: 'power3.out' }, .52)
        .to({}, { duration: .15 });
    }
    // Sea, road and air cards
    $$('.mode').forEach((m, i) => {
      const box = $('.mode-img', m), img = $('img', m);
      const mi = inset(box, [100, 0, 0, 0], [0, 0, 0, 0]);
      gsap.to(mi.o, { p: 1, onUpdate: mi.set, duration: 1.3, ease: 'expo.inOut', delay: i * .12, scrollTrigger: { trigger: $('.modes-grid'), start: 'top 78%', once: true } });
      gsap.fromTo(img, { scale: 1.1 }, { scale: 1, duration: 1.6, ease: 'power3.out', delay: .2 + i * .12, scrollTrigger: { trigger: $('.modes-grid'), start: 'top 78%', once: true } });
      gsap.fromTo(img, { yPercent: -8 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: m, start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.from($('figcaption', m), { opacity: 0, y: 20, duration: 1, ease: 'expo.out', delay: .5 + i * .12, scrollTrigger: { trigger: $('.modes-grid'), start: 'top 78%', once: true } });
    });
  }

  /* ---------- Founder ---------- */
  function founder() {
    if (!hasGsap || reduced) return;
    $$('.founder-photo').forEach(f => {
      const frame = $('.frame', f), img = $('img', f);
      gsap.fromTo(frame, { clipPath: 'polygon(0% 18%, 100% 18%, 100% 100%, 0% 100%)' }, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', ease: 'none', scrollTrigger: { trigger: f, start: 'top 90%', end: 'top 45%', scrub: .6 } });
      gsap.fromTo(img, { scale: 1.08 }, { scale: 1.02, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: f, start: 'top 80%', once: true } });
      gsap.fromTo(img, { yPercent: -3 }, { yPercent: 3, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }

  /* ---------- Corridor map ---------- */
  /* ---------- Trade corridors: one screen, pinned. Scroll opens one corridor at a time: the
     route draws out of Maharashtra with its carrier on the tip, the view leans toward the
     market, and the market's name lands on the map as the list beside it moves on. ---------- */
  function map() {
    const sec = $('.corr'), cv = $('#corridor-map'), svg = $('.corr-svg');
    if (!sec || !cv || !svg || !window.LAND_DOTS) return;
    const NS = 'http://www.w3.org/2000/svg', VW = 1000, VH = 620;
    const B = { w: 28, e: 128, n: 62, s: 0 };
    const P = ([lon, lat]) => [(lon - B.w) / (B.e - B.w) * VW, (B.n - lat) / (B.n - B.s) * VH];
    const HQ = P([73.86, 18.52]);
    // carriers: only where the client's material names the mode (UAE air + reefer, Sri Lanka sea
    // lane, Russia containerised); otherwise a plain container
    const PLANE = '<path transform="scale(.055) translate(-200 -211)" d="M190 372L118 404L118 416L194 410ZM210 372L282 404L282 416L206 410ZM175 178L10 246L8 271L175 260ZM225 178L390 246L392 271L225 260ZM200 6C213 6 224 40 225 88L225 352C225 380 212 402 200 416C188 402 175 380 175 352L175 88C176 40 187 6 200 6Z"/>';
    const SHIP = '<path d="M0 -13C4 -9 5.5 -3 5.5 3L5.5 12L-5.5 12L-5.5 3C-5.5 -3 -4 -9 0 -13Z"/><rect class="cg" x="-3.5" y="-4" width="7" height="3.2"/><rect class="cg" x="-3.5" y="0" width="7" height="3.2"/><rect class="cg" x="-3.5" y="4" width="7" height="3.2"/>';
    const BOX = '<rect x="-4.5" y="-7" width="9" height="14" rx="1"/><path class="cg" d="M-2 -5V5M0 -5V5M2 -5V5"/>';
    const M = [
      { r: 'uae', name: 'UAE', sub: 'Dubai, Abu Dhabi', at: [55.27, 25.2], v: PLANE, bend: .3, lab: [14, 30, 'start'] },
      { r: 'sri-lanka', name: 'Sri Lanka', sub: 'Colombo', at: [79.86, 6.93], v: SHIP, bend: -.35 },
      { r: 'qatar', name: 'Qatar', sub: 'Doha', at: [51.53, 25.29], v: BOX, bend: -.28, lab: [-16, -14, 'end'] },
      { r: 'russia', name: 'Russia', sub: 'Moscow', at: [37.62, 55.75], v: SHIP, bend: .22 },
      { r: 'philippines', name: 'Philippines', sub: 'Manila', at: [120.98, 14.6], v: BOX, bend: .3 }
    ];
    const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
    const gRoutes = el('g', { class: 'c-routes' }, svg), gMarks = el('g', { class: 'c-marks' }, svg), gVeh = el('g', { class: 'c-veh' }, svg);
    M.forEach(m => {
      const [x, y] = P(m.at), dx = x - HQ[0], dy = y - HQ[1], L = Math.hypot(dx, dy);
      const cx = (HQ[0] + x) / 2 - dy * m.bend, cy = (HQ[1] + y) / 2 + dx * m.bend;
      m.xy = [x, y];
      m.path = el('path', { class: 'c-route', d: `M${HQ[0].toFixed(1)} ${HQ[1].toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}` }, gRoutes);
      m.len = m.path.getTotalLength();
      m.path.style.strokeDasharray = m.len; m.path.style.strokeDashoffset = m.len;
      // the market lands as a ring and a label; labels sit on the side away from the hub
      const right = x >= HQ[0] - 5;
      m.mark = el('g', { class: 'c-mark', transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` }, gMarks);
      el('circle', { class: 'c-ring', r: 10 }, m.mark); el('circle', { class: 'c-dot', r: 3.4 }, m.mark);
      const [lx, ly, la] = m.lab || [right ? 16 : -16, -2, right ? 'start' : 'end'];
      const t = el('text', { class: 'c-name', x: lx, y: ly, 'text-anchor': la }, m.mark); t.textContent = m.name;
      const t2 = el('text', { class: 'c-sub', x: lx, y: ly + 18, 'text-anchor': la }, m.mark); t2.textContent = m.sub;
      m.veh = el('g', { class: 'c-v' }, gVeh); m.veh.innerHTML = m.v;
      // focus for the camera: between hub and market, leaning to the market
      m.focusD = [HQ[0] * .35 + x * .65, HQ[1] * .35 + y * .65]; m.focusM = [HQ[0] * .2 + x * .8, HQ[1] * .2 + y * .8]; m.zoom = Math.max(1.05, Math.min(1.5, 700 / (L + 260)));
    });
    const hub = el('g', { class: 'c-hub', transform: `translate(${HQ[0].toFixed(1)} ${HQ[1].toFixed(1)})` }, svg);
    el('circle', { class: 'c-pulse', r: 14 }, hub); el('circle', { class: 'c-hubdot', r: 5.5 }, hub);
    const ht = el('text', { class: 'c-name c-hubname', x: -14, y: 24, 'text-anchor': 'end' }, hub); ht.textContent = 'Maharashtra';

    // land as dots, drawn once per size on a canvas under the svg
    const ctx = cv.getContext('2d');
    const dots = window.LAND_DOTS.filter(([lon, lat]) => lon >= B.w - 2 && lon <= B.e + 2 && lat <= B.n + 2 && lat >= B.s - 2);
    const paint = () => {
      const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
      if (!r.width) return;
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
      const k = r.width / VW; ctx.setTransform(dpr * k, 0, 0, dpr * k, 0, 0);
      ctx.fillStyle = 'rgba(255,255,255,.24)';
      for (const d of dots) { const [x, y] = P(d); ctx.beginPath(); ctx.arc(x, y, 2.1, 0, 6.283); ctx.fill(); }
    };
    paint(); addEventListener('resize', paint);

    const stage = $('.corr-stage', sec), items = $$('.corr-list li', sec);
    let cur = -1;
    const setActive = i => {
      if (i === cur) return; cur = i;
      items.forEach((li, j) => { li.classList.toggle('on', j === i); li.classList.toggle('done', j < i); });
    };
    const place = (m, f) => {
      const pt = m.path.getPointAtLength(m.len * f), pt2 = m.path.getPointAtLength(Math.min(m.len, m.len * f + 1));
      const ang = Math.atan2(pt2.x - pt.x, -(pt2.y - pt.y)) * 180 / Math.PI;
      m.veh.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) rotate(${ang.toFixed(1)})`);
    };
    const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const n = M.length, OPEN = .84; // the last part of the scroll pulls back to show every corridor
    const render = p => {
      const narrow = innerWidth < 900; M.forEach(m => { m.focus = narrow ? m.focusM : m.focusD; });
      const q = Math.min(p / OPEN, .9999) * n, i = Math.floor(q), f = q - i;
      M.forEach((m, j) => {
        const k = j < i ? 1 : j > i ? 0 : clamp(f / .72);
        m.path.style.strokeDashoffset = (m.len * (1 - ease(k))).toFixed(1);
        m.path.classList.toggle('past', j < i);
        const showV = j === i && k > 0 && k < 1;
        m.veh.style.opacity = showV ? 1 : 0;
        if (showV) place(m, ease(k));
        m.mark.classList.toggle('in', k >= 1);
        m.mark.classList.toggle('now', j === i && k >= 1);
      });
      setActive(p >= OPEN ? n - 1 : i);
      sec.classList.toggle('all', p >= OPEN);
      // camera: from the overview, lean toward the open corridor, then pull back out at the end
      const m = M[i], a = cur > 0 ? M[i - 1] : null, w = ease(clamp(f / .5));
      let fx = VW / 2, fy = VH / 2, z = 1;
      if (p < OPEN) {
        const from = a ? { x: a.focus[0], y: a.focus[1], z: a.zoom } : { x: VW / 2, y: VH / 2, z: 1 };
        fx = from.x + (m.focus[0] - from.x) * w; fy = from.y + (m.focus[1] - from.y) * w; z = from.z + (m.zoom - from.z) * w;
      } else {
        const o = ease(clamp((p - OPEN) / (1 - OPEN))), L = M[n - 1];
        fx = L.focus[0] + (VW / 2 - L.focus[0]) * o; fy = L.focus[1] + (VH / 2 - L.focus[1]) * o; z = L.zoom + (1 - L.zoom) * o;
      }
      // translate in % of the stage so it holds at any size
      const zk = narrow ? 1 + .4 * (1 - clamp((p - OPEN) / (1 - OPEN))) : 1; z *= zk;
      stage.style.transform = `translate3d(${((.5 - fx / VW) * z * 100).toFixed(2)}%,${((.5 - fy / VH) * z * 100).toFixed(2)}%,0) scale(${z.toFixed(4)})`;
    };
    // list buttons jump to their corridor
    items.forEach((li, j) => $('button', li).addEventListener('click', () => {
      if (!st) return;
      const y = st.start + (st.end - st.start) * ((j + .75) / n) * OPEN;
      if (window.STRIDE && window.STRIDE.lenis) window.STRIDE.lenis.scrollTo(y); else scrollTo({ top: y, behavior: 'smooth' });
    }));
    let st = null;
    if (!hasGsap || reduced || !window.ScrollTrigger) { render(1); return; }
    render(0);
    st = ScrollTrigger.create({
      trigger: sec, pin: '.corr-pin', start: 'top top', end: () => '+=' + Math.round(innerHeight * 3.6),
      scrub: .6, invalidateOnRefresh: true, onUpdate: self => render(self.progress)
    });
  }

  /* ---------- Marquee ---------- */
  function marquee() {
    const inner = $('.mq-in'); if (!inner || !hasGsap || reduced) return;
    const loop = gsap.to(inner, { xPercent: -50, duration: 48, ease: 'none', repeat: -1 });
    if (!window.ScrollTrigger) return;
    let dir = 1;
    ScrollTrigger.create({
      trigger: '.marquee-band', start: 'top bottom', end: 'bottom top',
      onUpdate: s => {
        const v = s.getVelocity(); dir = v < 0 ? -1 : 1;
        gsap.killTweensOf(loop);
        gsap.timeline()
          .to(loop, { timeScale: dir * clamp(1 + Math.abs(v) / 300, 1, 6), duration: .25 })
          .to(loop, { timeScale: dir, duration: 1.2 });
      }
    });
  }


  /* ---------- Container doors ----------
     Build 21k: a real container end. Each leaf has corrugated panels, header and sill rails, corner
     castings, hinges, two lock rods with cam keepers and handles, and the box's markings; a bolt seal
     holds the right handle. On scroll: the seal is cut, the handles swing up, the doors swing open,
     the strip light inside flickers on, and the camera walks through the box towards the light at its
     far end, which becomes the white page with the headline. Everything moves by transform/opacity. */
  const R = n => Math.round(n * 10) / 10;
  function doorLeaf(right) {
    // drawn as the left leaf (hinges on the left); the right leaf is mirrored, text is not
    const W = 400, H = 900; let g = '';
    g += `<rect x="0" y="0" width="${W}" height="${H}" fill="url(#dk-body)"/>`;
    for (let x = 22; x < W - 10; x += 34) g += `<rect x="${x}" y="40" width="17" height="820" fill="url(#dk-rib)"/>`;
    g += `<rect x="0" y="0" width="${W}" height="38" fill="#7E2F14"/><rect x="0" y="862" width="${W}" height="38" fill="#7E2F14"/>`;
    g += `<rect x="0" y="36" width="${W}" height="3" fill="rgba(255,255,255,.14)"/><rect x="0" y="860" width="${W}" height="2" fill="rgba(0,0,0,.35)"/>`;
    [[0, 0], [0, 862]].forEach(([x, y]) => { g += `<rect x="${x}" y="${y}" width="44" height="38" fill="#5E220E"/><rect x="${x + 12}" y="${y + 12}" width="20" height="13" rx="6" fill="#1A0C06"/>`; });
    [110, 320, 580, 790].forEach(y => { g += `<rect x="0" y="${y}" width="16" height="42" fill="#4A1B0B"/><rect x="2" y="${y + 4}" width="12" height="34" fill="#6E2A12"/>`; });
    g += `<rect x="${W - 8}" y="0" width="8" height="${H}" fill="#151515"/>`; // door gasket
    [118, 288].forEach((x, i) => {
      g += `<rect x="${x - 4}" y="30" width="8" height="840" fill="url(#dk-rod)"/>`;
      [44, 846].forEach(y => { g += `<rect x="${x - 13}" y="${y}" width="26" height="14" rx="3" fill="#2B2B2B"/>`; });
      [210, 690].forEach(y => { g += `<rect x="${x - 10}" y="${y}" width="20" height="10" fill="#3A3A3A"/>`; });
      g += `<g class="dk-handle" style="transform-origin:${x}px 470px"><rect x="${x - 2}" y="464" width="72" height="12" rx="6" fill="url(#dk-rod)"/><rect x="${x + 62}" y="458" width="14" height="24" rx="3" fill="#2B2B2B"/></g>`;
      g += `<rect x="${x + 54}" y="452" width="26" height="36" fill="none" stroke="#2B2B2B" stroke-width="4"/>`;
    });
    g += `<rect x="0" y="0" width="${W}" height="${H}" fill="url(#dk-shade)"/>`;
    let txt = '';
    if (right) txt = `<g fill="#F2F2F2" font-family="IBM Plex Mono, monospace" font-weight="600"><text x="150" y="112" font-size="30" letter-spacing="1">STRU 260701</text><rect x="314" y="128" width="40" height="40" fill="none" stroke="#F2F2F2" stroke-width="3"/><text x="325" y="158" font-size="28">7</text><text x="150" y="158" font-size="26" letter-spacing="2">45G1</text></g>`;
    else txt = `<g fill="#F2F2F2" font-family="IBM Plex Mono, monospace" font-size="17" font-weight="600" letter-spacing="1.5"><text x="150" y="722">MAX GROSS 30,480 KG</text><text x="150" y="746">TARE      3,750 KG</text><text x="150" y="770">NET      26,730 KG</text><rect x="150" y="604" width="96" height="62" fill="#E0E0E0"/><path d="M158 618h80M158 630h64M158 642h72M158 654h50" stroke="#555" stroke-width="3"/></g>`;
    const body = right ? `<g transform="translate(${W} 0) scale(-1 1)">${g}</g>` : g;
    const seal = right ? `<g class="dk-seal"><rect x="${W - 118 - 70 + 6}" y="482" width="6" height="40" fill="#C9C9C9"/><rect x="${W - 118 - 70 - 8}" y="520" width="34" height="58" rx="4" fill="#D2652B"/><text x="${W - 118 - 70 - 2}" y="556" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="600" fill="#FFF">SEAL</text></g>` : '';
    return `<defs>
      <linearGradient id="dk-body${right ? 'r' : 'l'}" x1="0" x2="1"><stop offset="0" stop-color="#A9441D"/><stop offset=".5" stop-color="#BE5226"/><stop offset="1" stop-color="#A8431C"/></linearGradient>
    </defs>${body.replace(/url\(#dk-body\)/g, `url(#dk-body${right ? 'r' : 'l'})`)}${txt}${seal}`;
  }
  function holdSVG() {
    // the inside of the box in one-point perspective, opening 260..1340 x 130..800, vanishing at 800,470
    const V = [800, 470], O = [260, 130, 1340, 800], t = .34;
    const P = (x, y, s) => [R(V[0] + (x - V[0]) * s), R(V[1] + (y - V[1]) * s)];
    let g = `<path d="M-400 -400H2000V1300H-400Z M${O[0]} ${O[1]}V${O[3]}H${O[2]}V${O[1]}Z" fill="#000" fill-rule="evenodd"/>`;
    const [bx0, by0] = P(O[0], O[1], t), [bx1, by1] = P(O[2], O[3], t);
    // walls, ceiling, floor as four trapezoids
    g += `<path d="M${O[0]} ${O[1]}L${bx0} ${by0}L${bx0} ${by1}L${O[0]} ${O[3]}Z" fill="url(#hd-wl)"/>`;
    g += `<path d="M${O[2]} ${O[1]}L${bx1} ${by0}L${bx1} ${by1}L${O[2]} ${O[3]}Z" fill="url(#hd-wr)"/>`;
    g += `<path d="M${O[0]} ${O[1]}L${bx0} ${by0}L${bx1} ${by0}L${O[2]} ${O[1]}Z" fill="url(#hd-ce)"/>`;
    g += `<path d="M${O[0]} ${O[3]}L${bx0} ${by1}L${bx1} ${by1}L${O[2]} ${O[3]}Z" fill="url(#hd-fl)"/>`;
    // corrugation ribs on the side walls and ceiling bows, spaced as in perspective
    let ribs = '', bows = '';
    for (let i = 0; i <= 26; i++) {
      const s = 1 / (1 + i * (1 / t - 1) / 26);
      const [lx, ly0] = P(O[0], O[1], s), [, ly1] = P(O[0], O[3], s), [rx] = P(O[2], O[1], s);
      ribs += `M${lx} ${ly0}V${ly1}M${rx} ${ly0}V${ly1}`;
      if (i % 3 === 0) bows += `M${lx} ${ly0}H${rx}`;
    }
    g += `<path d="${ribs}" stroke="rgba(255,255,255,.09)" stroke-width="2"/><path d="${bows}" stroke="rgba(255,255,255,.07)" stroke-width="3"/>`;
    // floor boards
    let fl = '';
    for (let i = 1; i < 14; i++) { const x = O[0] + (O[2] - O[0]) * i / 14, [x2, y2] = P(x, O[3], t); fl += `M${R(x)} ${O[3]}L${x2} ${y2}`; }
    g += `<path d="${fl}" stroke="rgba(0,0,0,.35)" stroke-width="2"/>`;
    // lashing rings along the floor edges
    for (let i = 1; i < 6; i++) { const s = 1 / (1 + i * (1 / t - 1) / 6), [lx, ly] = P(O[0] + 14, O[3] - 8, s), [rx] = P(O[2] - 14, O[3] - 8, s); const r = R(7 * s); g += `<circle cx="${lx}" cy="${ly}" r="${r}" fill="none" stroke="#5A5A5A" stroke-width="${R(3 * s)}"/><circle cx="${rx}" cy="${ly}" r="${r}" fill="none" stroke="#5A5A5A" stroke-width="${R(3 * s)}"/>`; }
    // cargo: shrink-wrapped pallets in graphite and silver, lashed with orange straps, each labelled
    // with its corridor. Front faces stay upright rectangles in this projection, so labels sit flat.
    const pallet = (x0, x1, h, s0, s1, tone, label) => {
      const [ax, ay] = P(x0, O[3], s0), [bx] = P(x1, O[3], s0), [cx, cy] = P(x1, O[3], s1), [dx] = P(x0, O[3], s1);
      const h0 = R(h * s0), h1 = R(h * s1), w = bx - ax, base = R(16 * s0);
      const top0 = R(ay - h0), top1 = R(cy - h1);
      const inner = x0 < 800;
      let o = '';
      o += inner ? `<path d="M${bx} ${ay}L${cx} ${cy}L${cx} ${top1}L${bx} ${top0}Z" fill="${tone[2]}"/>` : `<path d="M${ax} ${ay}L${dx} ${cy}L${dx} ${top1}L${ax} ${top0}Z" fill="${tone[2]}"/>`;
      o += `<path d="M${ax} ${top0}L${bx} ${top0}L${cx} ${top1}L${dx} ${top1}Z" fill="${tone[0]}"/>`;
      o += `<rect x="${ax}" y="${top0}" width="${R(w)}" height="${R(h0 - base)}" fill="url(#hd-wrap)"/><rect x="${ax}" y="${top0}" width="${R(w)}" height="${R(h0 - base)}" fill="${tone[1]}" fill-opacity=".86"/>`;
      for (let r = 1; r < 3; r++) o += `<path d="M${ax} ${R(top0 + (h0 - base) * r / 3)}H${bx}" stroke="rgba(0,0,0,.28)" stroke-width="${R(2 * s0)}"/>`;
      o += `<path d="M${R(ax + w / 2)} ${top0}V${R(ay - base)}" stroke="rgba(0,0,0,.22)" stroke-width="${R(2 * s0)}"/>`;
      o += `<path d="M${R(ax + w * .08)} ${R(top0 + h0 * .1)}L${R(ax + w * .5)} ${R(ay - base - h0 * .15)}M${R(ax + w * .2)} ${R(top0 + h0 * .05)}L${R(ax + w * .62)} ${R(ay - base - h0 * .3)}" stroke="rgba(255,255,255,.22)" stroke-width="${R(5 * s0)}" stroke-linecap="round"/>`;
      o += `<rect x="${ax}" y="${R(ay - base)}" width="${R(w)}" height="${base}" fill="#2C2C2E"/>`;
      [.18, .62].forEach(f => { o += `<rect x="${R(ax + w * f)}" y="${R(ay - base * .7)}" width="${R(w * .2)}" height="${R(base * .5)}" fill="#0E0E0F"/>`; });
      o += `<path d="M${R(ax + w * .3)} ${top0}V${R(ay - base)}" stroke="#D2652B" stroke-width="${R(7 * s0)}"/><rect x="${R(ax + w * .3 - 9 * s0)}" y="${R(top0 + h0 * .45)}" width="${R(18 * s0)}" height="${R(24 * s0)}" fill="#3A3A3A"/>`;
      const lw = R(w * .46), lh = R(h0 * .2), lx = R(ax + w * .44), ly = R(top0 + h0 * .16);
      o += `<rect x="${lx}" y="${ly}" width="${lw}" height="${lh}" fill="#F4F4F4"/><text x="${R(lx + lw * .08)}" y="${R(ly + lh * .44)}" font-family="IBM Plex Mono, monospace" font-size="${R(lh * .26)}" font-weight="600" fill="#111">PUNE</text><text x="${R(lx + lw * .08)}" y="${R(ly + lh * .8)}" font-family="IBM Plex Mono, monospace" font-size="${R(lh * .26)}" font-weight="600" fill="#D2652B">→ ${label}</text>`;
      return o;
    };
    const T1 = ['#7C7C82', '#5E5E64', '#3E3E43'], T2 = ['#A2A2A8', '#808086', '#56565B'], T3 = ['#56565C', '#434348', '#2A2A2E'];
    g += `<g class="hd-cargo">` +
      pallet(285, 455, 330, .66, .53, T2, 'UAE') + pallet(300, 440, 240, .5, .41, T1, 'QATAR') +
      pallet(1145, 1315, 360, .64, .5, T1, 'SRI LANKA') + pallet(1160, 1300, 260, .47, .39, T3, 'RUSSIA') +
      pallet(320, 430, 180, .385, .35, T3, 'PHILIPPINES') + `</g>`;
    // the far end stands open: the page itself is seen through it (the .inside layer behind)
    // light from the far end spilling along the floor and walls
    g += `<path class="hd-spill" d="M${bx0} ${by1}L${bx1} ${by1}L${O[2] - 120} ${O[3]}L${O[0] + 120} ${O[3]}Z" fill="url(#hd-spill)"/>`;
    // strip light along the ceiling
    const [sx0, sy0] = P(800, O[1] + 6, 1), [sx1, sy1] = P(800, O[1] + 6, t + .02);
    g += `<g class="hd-lamp"><path d="M${sx0 - 70} ${sy0}L${sx1 - 18} ${sy1}L${sx1 + 18} ${sy1}L${sx0 + 70} ${sy0}Z" fill="url(#hd-lampglow)"/><path d="M${sx0} ${sy0}L${sx1} ${sy1}" stroke="#FFF" stroke-width="5" stroke-linecap="round"/></g>`;
    return `<defs>
      <linearGradient id="hd-wl" x1="0" x2="1"><stop offset="0" stop-color="#1A1A1C"/><stop offset="1" stop-color="#3A3A3E"/></linearGradient>
      <linearGradient id="hd-wr" x1="1" x2="0"><stop offset="0" stop-color="#1A1A1C"/><stop offset="1" stop-color="#3A3A3E"/></linearGradient>
      <linearGradient id="hd-ce" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101012"/><stop offset="1" stop-color="#4A4A4E"/></linearGradient>
      <linearGradient id="hd-fl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#1E1E20"/><stop offset="1" stop-color="#5C5C60"/></linearGradient>
      <linearGradient id="hd-spill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.55)"/><stop offset="1" stop-color="rgba(255,255,255,0)"/></linearGradient>
      <linearGradient id="hd-wrap" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF"/><stop offset=".5" stop-color="#999"/><stop offset="1" stop-color="#333"/></linearGradient>
      <linearGradient id="hd-lampglow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.35)"/><stop offset="1" stop-color="rgba(255,255,255,0)"/></linearGradient>
    </defs>${g}`;
  }
  function doors() {
    const sec = $('.doors-sec'); if (!sec) return;
    const lines = $$('.mega-t .l', sec);
    lines.forEach(l => { l.innerHTML = `<span>${l.innerHTML}</span>`; });
    const dl = $('.dl', sec), dr = $('.dr', sec), cabin = $('.cabin', sec), yardEl = $('.yard', sec);
    // shared paints for both leaves
    const defs = `<defs><linearGradient id="dk-rib" x1="0" x2="1"><stop offset="0" stop-color="rgba(0,0,0,.28)"/><stop offset=".35" stop-color="rgba(255,255,255,.12)"/><stop offset=".7" stop-color="rgba(255,255,255,.03)"/><stop offset="1" stop-color="rgba(0,0,0,.3)"/></linearGradient>
      <linearGradient id="dk-rod" x1="0" x2="1"><stop offset="0" stop-color="#8A8A8A"/><stop offset=".45" stop-color="#F0F0F0"/><stop offset="1" stop-color="#6A6A6A"/></linearGradient>
      <linearGradient id="dk-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.08)"/><stop offset=".25" stop-color="rgba(255,255,255,0)"/><stop offset=".8" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.25)"/></linearGradient></defs>`;
    [[dl, false], [dr, true]].forEach(([d, right], i) => { const leaf = d && $('.leaf', d); if (leaf) leaf.innerHTML = (i === 0 ? defs : '') + doorLeaf(right); });
    let hold = null;
    if (cabin) {
      hold = document.createElement('div'); hold.className = 'hold'; hold.setAttribute('aria-hidden', 'true');
      hold.innerHTML = `<svg viewBox="0 0 1600 900" preserveAspectRatio="none">${holdSVG()}</svg>`;
      cabin.prepend(hold);
    }
    if (!hasGsap || reduced || !window.ScrollTrigger) return;
    const handles = $$('.dk-handle', sec), seal = $('.dk-seal', sec), lamp = $('.hd-lamp', sec), spill = $('.hd-spill', sec);
    const inside = $('.inside', sec);
    gsap.set([lamp, spill], { opacity: 0 });
    // the page waits beyond the far end of the box, scaled to fit it (with a touch of overlap); one
    // walk value drives both, so the far end and the page grow together until we step out into it
    const BACK = .34, walk = { e: 0 }, come = { k: .58 };
    const yard = $('.yard', sec), copy = $('.inside-copy', sec);
    const put = () => {
      const sc = come.k * (1 + 3.6 * walk.e), si = Math.min(1, BACK * sc * 1.12);
      gsap.set(cabin, { scale: sc }); gsap.set(inside, { scale: si });
      // the last cargo we pass fades away instead of popping off the edge of the screen
      const f = Math.min(1, Math.max(0, (walk.e - .78) / .22));
      gsap.set(cabin, { opacity: 1 - f * f * (3 - 2 * f) }); cabin.style.visibility = walk.e >= 1 ? 'hidden' : '';
    };
    gsap.set(inside, { transformOrigin: '50% 52.22%' }); put();
    // the way in: while the section rises into view the container end rolls up to us from the white
    // page, small and centred, and it fills the screen exactly as the section locks in place
    gsap.to(come, { k: 1, ease: 'power1.out', onUpdate: put,
      scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top top', scrub: .6 } });
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: sec, pin: true, start: 'top top', end: '+=260%', scrub: .9, refreshPriority: 3 }
    })
      // 1. unlock
      .to($('.doors-hint', sec), { opacity: 0, duration: .05 }, 0)
      .to(seal, { y: 140, rotate: 24, opacity: 0, duration: .07, ease: 'power2.in', transformOrigin: '50% 0%' }, .02)
      .to(handles, { rotate: -90, duration: .07, ease: 'power2.inOut', stagger: .015 }, .07)
      // 2. open, the lamp stutters on, daylight comes in
      .to(dl, { rotateY: 104, duration: .3, ease: 'power2.inOut' }, .16)
      .to(dr, { rotateY: -104, duration: .3, ease: 'power2.inOut' }, .18)
      .to(lamp, { keyframes: [{ opacity: .9, duration: .01 }, { opacity: .1, duration: .015 }, { opacity: 1, duration: .01 }, { opacity: .4, duration: .01 }, { opacity: 1, duration: .02 }] }, .22)
      .to(spill, { opacity: 1, duration: .16 }, .24)
      // 3. walk through and out into the page (the headline is already up out there)
      .to(walk, { e: 1, duration: .5, ease: 'sine.inOut', onUpdate: put }, .4)
      // 4. settle: the yard steps back and the headline lifts a little, so the next section follows on
      .to(yard, { opacity: .35, duration: .1, ease: 'power1.inOut' }, .9)
      .to(copy, { y: () => -innerHeight * .05, duration: .1, ease: 'power1.inOut' }, .9);
    gsap.set($('.inside-copy .mono', sec), { opacity: 1, y: 0 });
    gsap.set($$('.mega-t .l > span', sec), { yPercent: 0 });
    gsap.set([dl, dr], { transformPerspective: 1800 });
  }

  /* ---------- Air or sea ---------- */
  function airsea() {
    const sec = $('.airsea'); if (!sec || !hasGsap || reduced || !window.ScrollTrigger) return;
    const ship = $('.as-ship', sec), plane = $('.as-plane', sec), or = $('.as-or', sec);
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: sec, pin: '.as-pin', start: 'top top', end: '+=200%', scrub: .8 }
    })
      .fromTo(ship, { y: () => innerHeight * .9 }, { y: () => -ship.offsetHeight * .35, duration: 1 }, 0)
      .fromTo(plane, { y: () => innerHeight * 1.2, scale: 1.25 }, { y: () => -plane.offsetHeight * 1.2, scale: .9, duration: .75, ease: 'power1.inOut' }, .2)
      .fromTo(or, { opacity: 0, scale: .9 }, { opacity: 1, scale: 1, duration: .3 }, 0)
      .fromTo('.aw-l', { xPercent: -30, opacity: 0 }, { xPercent: 0, opacity: 1, duration: .25, ease: 'power2.out' }, .05)
      .fromTo('.aw-r', { xPercent: 30, opacity: 0 }, { xPercent: 0, opacity: 1, duration: .25, ease: 'power2.out' }, .05)
      .fromTo('.as-foot', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .2 }, .35);
  }

  /* ---------- Container stack ---------- */
  function stack() {
    const st = $('.stack'); if (!st || !hasGsap || reduced || !window.ScrollTrigger) return;
    const sec = $('.stack-sec');
    gsap.fromTo(st, { '--ry': '-18deg' }, { '--ry': '10deg', ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: 1 } });
    gsap.fromTo(sec, { '--sweep': '120%' }, { '--sweep': '-40%', ease: 'none', scrollTrigger: { trigger: sec, start: 'top 80%', end: 'bottom 20%', scrub: 1 } });
    const rig = $('.rig');
    if (rig) {
      gsap.fromTo(rig, { rotate: -1.5 }, { rotate: 1, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: 1.5 } });
      gsap.fromTo(rig, { y: -240 }, { y: 0, ease: 'power2.out', scrollTrigger: { trigger: sec, start: 'top 85%', end: 'top 25%', scrub: 1 } });
    }
    $$('.callout').forEach((c, i) => {
      gsap.from($('i', c), { scaleX: 0, duration: 1, ease: 'expo.out', delay: .3 + i * .15, scrollTrigger: { trigger: sec, start: 'top 45%', once: true } });
      gsap.from(c.children, { opacity: 0, y: 12, duration: .8, ease: 'expo.out', stagger: .05, delay: .2 + i * .15, scrollTrigger: { trigger: sec, start: 'top 45%', once: true } });
    });
    gsap.from($$('.ctr', st), { top: (i) => (i - 1) * 260, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: .12, scrollTrigger: { trigger: sec, start: 'top 70%', once: true } });
  }


  /* ---------- Divisions yard (build 21n) ----------
     Seven containers stacked in a yard, one per division. A port spreader on two cables travels
     over the stack, drops onto the picked container, locks its twistlocks, and lifts it to the
     centre of the screen, where the container's side doors swing open on that division. Picking
     another puts the first one back first. Containers are drawn at full size (so their text stays
     crisp) and scaled down in the stack; everything moves by transform. */
  function yardSec() {
    const sec = $('.yard-sec'); if (!sec || !window.STRIDE_DATA) return;
    const D = window.STRIDE_DATA.divisions, yardEl = $('.ys-yard', sec), picks = $$('.ys-pick a', sec);
    const TONES = [
      { b: '#D2652B', d: '#A9481B', t: '#FFF' }, { b: '#1E1E21', d: '#0E0E10', t: '#FFF' }, { b: '#ECECEF', d: '#C9C9CE', t: '#111' },
      { b: '#8E8F95', d: '#6C6D72', t: '#FFF' }, { b: '#2F3034', d: '#1A1B1E', t: '#FFF' }, { b: '#C6C7CC', d: '#A2A3A8', t: '#111' }, { b: '#121214', d: '#050506', t: '#FFF' }
    ];
    const face = (i, tone) => {
      let g = `<rect width="1000" height="420" fill="${tone.b}"/>`;
      for (let x = 46; x < 960; x += 30) g += `<rect x="${x}" y="24" width="15" height="372" fill="url(#yc-rib)"/>`;
      g += `<rect width="1000" height="24" fill="${tone.d}"/><rect y="396" width="1000" height="24" fill="${tone.d}"/>`;
      g += `<rect x="0" y="0" width="22" height="420" fill="${tone.d}"/><rect x="978" y="0" width="22" height="420" fill="${tone.d}"/>`;
      [[0, 0], [956, 0], [0, 396], [956, 396]].forEach(([x, y]) => { g += `<rect x="${x}" y="${y}" width="44" height="24" fill="#2A2A2C"/><rect x="${x + 13}" y="${y + 7}" width="18" height="10" rx="5" fill="#000"/>`; });
      g += `<rect x="330" y="398" width="90" height="16" fill="rgba(0,0,0,.55)"/><rect x="580" y="398" width="90" height="16" fill="rgba(0,0,0,.55)"/>`;
      g += `<rect width="1000" height="420" fill="url(#yc-gloss)"/>`;
      return `<svg viewBox="0 0 1000 420" preserveAspectRatio="none" aria-hidden="true">${g}</svg>`;
    };
    const defs = `<svg width="0" height="0" style="position:absolute"><defs>
      <linearGradient id="yc-rib" x1="0" x2="1"><stop offset="0" stop-color="rgba(0,0,0,.22)"/><stop offset=".4" stop-color="rgba(255,255,255,.16)"/><stop offset="1" stop-color="rgba(0,0,0,.18)"/></linearGradient>
      <linearGradient id="yc-gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.22)"/><stop offset=".18" stop-color="rgba(255,255,255,.04)"/><stop offset=".7" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.18)"/></linearGradient></defs></svg>`;
    const stencil = (d, i, tone) => `<div class="yc-paint" style="color:${tone.t}"><b class="yc-n">${d.n}</b><span class="yc-name">${d.title.replace(/&/g, '&amp;')}</span><span class="yc-code">STRU 26070${i + 1} ${(i * 3 + 2) % 10}<br>22G1</span></div>`;
    let html = defs;
    D.forEach((d, i) => {
      const tone = TONES[i], f = face(i, tone), p = stencil(d, i, tone);
      html += `<div class="yc" data-i="${i}" role="button" tabindex="-1" aria-label="${d.title.replace(/&/g, '&amp;')}">
        <div class="yc-in"><div class="yc-in-l"><span class="mono">${d.n} / 07</span><h3>${d.title.replace(/&/g, '&amp;')}</h3><p>${d.tag}</p><a class="link-arrow" href="divisions.html#${d.slug}">Open this division <svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></div>
          <ul>${d.caps.slice(0, 4).map(c => `<li>${c.replace(/&/g, '&amp;')}</li>`).join('')}</ul></div>
        <div class="yc-leaf yc-l"><div class="yc-face">${f}${p}</div></div><div class="yc-leaf yc-r"><div class="yc-face">${f}${p}</div></div>
        <i class="yc-lock"></i><i class="yc-lock"></i><i class="yc-lock"></i><i class="yc-lock"></i>
      </div>`;
    });
    html += `<div class="ys-rig" aria-hidden="true"><i class="ys-cable"></i><i class="ys-cable"></i><div class="ys-spreader"><i></i><i></i></div></div>`;
    yardEl.innerHTML = html;
    const cts = $$('.yc', yardEl), rig = $('.ys-rig', yardEl), cables = $$('.ys-cable', rig), spr = $('.ys-spreader', rig);
    let W = 0, H = 0, k = .44, slots = [], stage = { x: 0, y: 0 };
    const st = cts.map(() => ({ x: 0, y: 0, s: k, r: 0 })), R = { x: 0, y: 0, w: 0, r: 0 };
    const layout = () => {
      const vw = sec.clientWidth, vh = sec.clientHeight, phone = vw < 760;
      W = phone ? vw * .92 : Math.min(vw * .46, vh * .8); H = W * .42;
      k = phone ? .48 : .44;
      const w = W * k, h = H * k, gap = phone ? 8 : 14;
      // the yard in depth: a front row on the ground and rows behind it, each a little higher,
      // smaller and partly hidden. No box sits on another, so the spreader can reach every one.
      const rows = phone ? [[3, 4], [5, 6], [0, 1], [2]] : [[3, 4, 5, 6], [0, 1, 2]];
      const base = vh - (phone ? 18 : vh * .035) - h / 2;
      slots = [];
      rows.forEach((row, r) => {
        const sc = k * Math.pow(phone ? .9 : .88, r), ww = W * sc, g = gap * sc / k;
        const total = row.length * ww + (row.length - 1) * g, x0 = (vw - total) / 2 + ww / 2;
        row.forEach((i, c) => { slots[i] = { x: x0 + c * (ww + g), y: base - r * h * (phone ? .5 : .62), s: sc, z: 4 - r }; });
      });
      stage = { x: phone ? vw / 2 : vw * .56, y: phone ? vh * .42 : vh * .37 };
      cts.forEach(el => { el.style.width = W + 'px'; el.style.height = H + 'px'; el.style.setProperty('--ycw', W + 'px'); });
      cts.forEach((el, i) => { el.style.zIndex = slots[i].z; if (i !== cur && i !== moving) { st[i].x = slots[i].x; st[i].y = slots[i].y; st[i].s = slots[i].s; } });
      if (cur != null && moving == null) { st[cur].x = stage.x; st[cur].y = stage.y; st[cur].s = 1; hook(cur); }
      if (cur == null && moving == null) { R.x = stage.x; R.y = -40; R.w = W * k * 1.04; }
      render();
    };
    const hook = i => { R.x = st[i].x; R.w = W * st[i].s * 1.04; R.y = st[i].y - H * st[i].s / 2 - 14; R.r = st[i].r; };
    const render = () => {
      cts.forEach((el, i) => { el.style.transform = `translate3d(${st[i].x - W / 2}px,${st[i].y - H / 2}px,0) rotate(${st[i].r}deg) scale(${st[i].s})`; });
      spr.style.transform = `translate3d(${R.x - R.w / 2}px,${R.y}px,0) rotate(${R.r}deg)`; spr.style.width = R.w + 'px';
      const cy = Math.max(0, R.y + 2);
      cables[0].style.transform = `translate3d(${R.x - R.w * .3}px,0,0) scaleY(${cy})`; cables[1].style.transform = `translate3d(${R.x + R.w * .3}px,0,0) scaleY(${cy})`;
    };
    let cur = null, moving = null, busy = false, want = null;
    const leaves = i => [$('.yc-l', cts[i]), $('.yc-r', cts[i])];
    const setOn = i => { picks.forEach((a, j) => a.classList.toggle('on', j === i)); cts.forEach((c, j) => c.classList.toggle('up', j === i)); };
    const pick = i => {
      if (i === cur) return;
      if (busy) { want = i; return; }
      busy = true; setOn(i);
      const tl = gsap.timeline({ onComplete: () => { busy = false; moving = null; if (want != null && want !== cur) { const n = want; want = null; pick(n); } else want = null; } });
      const fast = !hasGsap || reduced;
      if (cur != null) {
        const c = cur, [l, r] = leaves(c);
        tl.to(l, { rotateY: 0, duration: .4, ease: 'power2.in' }, 0).to(r, { rotateY: 0, duration: .4, ease: 'power2.in' }, 0)
          .to($$('.yc-in > *', cts[c]), { opacity: 0, duration: .2 }, 0)
          .add(() => { moving = c; cts[c].classList.add('carry'); })
          .to(st[c], { x: slots[c].x, y: slots[c].y, s: slots[c].s, r: 0, duration: .85, ease: 'power3.inOut', onUpdate: () => { hook(c); render(); } })
          .add(() => { cts[c].classList.remove('carry', 'locked'); cts[c].style.zIndex = slots[c].z; })
          .to(R, { y: '-=36', duration: .25, ease: 'power2.out', onUpdate: render });
      }
      tl.add(() => { moving = i; cur = null; })
        .to(R, { x: slots[i].x, w: W * slots[i].s * 1.04, y: slots[i].y - H * slots[i].s / 2 - 14 - 60, r: 0, duration: .6, ease: 'power2.inOut', onUpdate: render })
        .to(R, { y: slots[i].y - H * slots[i].s / 2 - 14, duration: .32, ease: 'power2.in', onUpdate: render })
        .add(() => { cts[i].classList.add('locked', 'carry'); cts[i].style.zIndex = 9; })
        .to({}, { duration: .14 })
        .to(st[i], { x: stage.x, y: stage.y, s: 1, duration: 1, ease: 'power3.inOut', onUpdate: () => { hook(i); render(); } })
        // the load swings a little on its cables, then settles
        .to(st[i], { keyframes: [{ r: 1.1, duration: .22 }, { r: -.6, duration: .3 }, { r: .25, duration: .26 }, { r: 0, duration: .24 }], ease: 'sine.inOut', onUpdate: () => { hook(i); render(); } }, '-=.12')
        .add(() => { cur = i; cts[i].classList.remove('carry'); }, '<')
        .to(leaves(i)[0], { rotateY: -112, duration: .75, ease: 'power3.out' }, '<.1')
        .to(leaves(i)[1], { rotateY: 112, duration: .75, ease: 'power3.out' }, '<.04')
        .fromTo($$('.yc-in > *', cts[i]), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .5, stagger: .08, ease: 'power2.out' }, '<.2');
      if (fast) tl.progress(1);
    };
    if (!hasGsap) return;
    gsap.set($$('.yc-in > *', yardEl), { opacity: 0 });
    layout(); addEventListener('resize', () => { layout(); });
    picks.forEach(a => a.addEventListener('click', e => { e.preventDefault(); pick(+a.dataset.i); }));
    cts.forEach((c, i) => c.addEventListener('click', e => { if (e.target.closest('a')) return; if (i !== cur) pick(i); }));
    // slower scroll through the yard: the section holds for half a screen, and while it fills the
    // view the wheel moves the page at about half speed, eased in and out so there is no jolt
    if (window.ScrollTrigger) {
      ScrollTrigger.create({ trigger: sec, start: 'top top', end: '+=50%', pin: true, pinSpacing: true, anticipatePin: 1, refreshPriority: 1.5 });
      const m = { v: 1 }, apply = () => { const vs = window.STRIDE && STRIDE.lenis && STRIDE.lenis.virtualScroll; if (vs && vs.options) { vs.options.wheelMultiplier = m.v; vs.options.touchMultiplier = m.v; } };
      const to = v => gsap.to(m, { v, duration: .6, ease: 'sine.inOut', overwrite: true, onUpdate: apply });
      ScrollTrigger.create({ trigger: sec, start: 'top 35%', end: 'bottom 65%', endTrigger: sec, refreshPriority: -1, onToggle: self => to(self.isActive ? .5 : 1) });
    }
    // the crane starts work when the yard comes into view
    if (window.IntersectionObserver) {
      const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); setTimeout(() => pick(0), 250); } }, { threshold: .45 });
      io.observe(sec);
    } else pick(0);
  }


  /* ---------- About as a parcel sorting line (build 21o) ----------
     One pinned screen. The statement's words ride in from the right on a roller conveyor, small,
     in reading order and spaced like parcels in a queue. They pass under a scanner and each one is
     popped up off the belt into its place in the sentence. Then four labelled parcels roll in and
     stop on the belt in a row, and their labels print: the four facts. Scroll drives everything,
     the belt and its rollers included, so nothing moves unless the visitor scrolls. */
  function sorter() {
    const sec = $('.sorter'); if (!sec) return;
    const text = $('.so-text', sec), so = $('.so', sec);
    const words = text.textContent.trim().split(/\s+/);
    text.setAttribute('aria-label', text.textContent.trim());
    text.innerHTML = words.map(w => `<span class="w" aria-hidden="true">${w}</span>`).join(' ');
    if (!hasGsap || reduced || !window.ScrollTrigger) return;
    const ws = $$('.w', text), pcs = $$('.pc', sec), link = $('.so-link', sec), ribs = $('.so-ribs', sec), rollers = $('.so-rollers', sec), scan = $('.so-scan', sec);
    const phone = () => innerWidth < 760;
    let V = 1, tl, pinST;
    const beltTop = () => so.clientHeight * (phone() ? .78 : .72);
    const build = () => {
      if (tl) { tl.scrollTrigger && tl.scrollTrigger.kill(); tl.kill(); } if (pinST) pinST.kill(true);
      gsap.set(ws, { clearProps: 'transform,color' }); gsap.set(pcs, { clearProps: 'transform' });
      so.style.setProperty('--belt', (phone() ? 78 : 72) + '%');
      const W = so.clientWidth, bt = beltTop(), sc = phone() ? .62 : .42, gap = phone() ? 16 : 26;
      V = W / 1.5;                        // belt speed: a screen width in 1.5 units of timeline
      const start = W + 30;
      tl = gsap.timeline({ defaults: { ease: 'none' } });
      // the queue: each word enters when the one ahead has moved its own length plus a gap
      let cum = 0, last = 0;
      ws.forEach(w => {
        const fx = w.offsetLeft + text.offsetLeft, fy = w.offsetTop + text.offsetTop, h = w.offsetHeight, ww = w.offsetWidth;
        const t0 = cum / V, ride = (start - fx) / V;
        const dx0 = start - fx, dy = bt - fy - h;
        gsap.set(w, { x: dx0, y: dy, scale: sc, color: '#9A9AA0' });
        tl.to(w, { x: 0, duration: ride }, t0)
          .to(w, { y: 0, scale: 1, duration: .32, ease: 'back.out(1.4)' }, t0 + ride)
          .to(w, { color: '#000', duration: .2 }, t0 + ride + .1);
        cum += ww * sc + gap; last = Math.max(last, t0 + ride + .32);
      });
      tl.fromTo(link, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .3, ease: 'power2.out' }, last - .2);
      // four parcels, one after another; each stops on its spot, rocks once, and its label prints
      const pstart = last - .6;
      pcs.forEach((pc, i) => {
        const fx = pc.offsetLeft + pc.parentElement.offsetLeft, t0 = pstart + i * .55, ride = (start - fx) / V;
        gsap.set(pc, { x: start - fx, '--lab': 0 });
        tl.to(pc, { x: 0, duration: ride, ease: 'power1.out' }, t0)
          .to(pc, { keyframes: [{ rotation: -2.2, duration: .1 }, { rotation: 1, duration: .1 }, { rotation: 0, duration: .1 }], ease: 'sine.inOut' }, t0 + ride - .05)
          .to(pc, { '--lab': 1, duration: .25 }, t0 + ride + .05);
      });
      tl.to({}, { duration: .5 });
      const total = tl.duration();
      tl.eventCallback('onUpdate', () => {
        const off = tl.time() * V;           // belt travel so far, in px
        ribs.style.transform = `translate3d(${-(off % 24).toFixed(1)}px,0,0)`;
        rollers.style.setProperty('--rx', `${-(off % 30).toFixed(1)}px`);
        scan.style.setProperty('--beam', (.35 + .65 * Math.abs(Math.sin(off / 40))).toFixed(2));
      });
      // the belt is already running as the section comes up, so the screen is never empty
      const L = () => innerHeight * (phone() ? 2.2 : 2.4);
      pinST = ScrollTrigger.create({ trigger: sec, start: 'top top', end: () => '+=' + Math.round(L()), pin: true, refreshPriority: 4 });
      ScrollTrigger.create({ trigger: sec, start: 'top 70%', end: () => '+=' + Math.round(innerHeight * .7 + L()), scrub: .8, animation: tl, refreshPriority: 3.9 });
      return total;
    };
    build();
    // word positions depend on the web fonts: measure again once they are in
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { build(); ScrollTrigger.refresh(); });
    let rw = innerWidth;
    addEventListener('resize', () => { if (Math.abs(innerWidth - rw) < 2) return; rw = innerWidth; build(); ScrollTrigger.refresh(); });
  }

  clock();
  sorter();
  yardSec();
  doors();
  airsea();
  stack();
  cards();
  preview();
  photoBands();
  rows();
  chooser();
  flow();
  founder();
  map();
  marquee();
  heroScroll();
  route();
  window.addEventListener('stride:ready', heroIntro, { once: true });
})();
