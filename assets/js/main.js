/* STRIDE — site-wide behaviour: smooth scroll, page transitions, header, menus, reveals, FAQ, enquiry form */
(function () {
  'use strict';
  const doc = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = !!window.gsap;
  if (reduced) doc.classList.add('reduced');
  if (hasGsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  if (hasGsap && window.SplitText) gsap.registerPlugin(SplitText);

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (!reduced && window.Lenis && hasGsap) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1, smoothWheel: true }); window.STRIDE = window.STRIDE || {}; window.STRIDE.lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  window.STRIDE = Object.assign(window.STRIDE || {}, { lenis, reduced });

  // in-page anchor links
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    closeMenu();
    const off = document.querySelector('.sec-nav') ? -150 : -20;
    if (!a.closest('.sec-nav, .faq') && window.STRIDE.shiftTo && Math.abs(el.getBoundingClientRect().top) > innerHeight * .6 && window.STRIDE.shiftTo(el, off)) return;
    if (lenis) lenis.scrollTo(el, { offset: off, duration: 1.4 });
    else el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  });

  /* ---------- Intro loader & page transitions ---------- */
  const curtain = document.querySelector('.curtain');
  /* Venom: a black, living spread with tendrils, drawn as one SVG path (no filters, no canvas).
     grow() spreads black out from a point until the screen is covered; open() starts fully black
     and opens a hole from a point, with the same tendril edge, until nothing is left. */
  const makeVenom = (parent, cls, before) => {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'venom ' + (cls || ''));
    svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('preserveAspectRatio', 'none');
    const path = document.createElementNS(NS, 'path'); path.setAttribute('fill-rule', 'evenodd'); svg.appendChild(path);
    if (before) parent.insertBefore(svg, before); else parent.appendChild(svg);
    const N = 150, TAU = Math.PI * 2;
    let arms = [];
    const seed = () => {
      arms = Array.from({ length: 13 }, (_, k) => ({
        a: (k / 13) * TAU + (Math.random() - .5) * .45, w: .035 + Math.random() * .07,
        l: .28 + Math.random() * .5, d: Math.random() * .35 // late starters
      }));
    };
    const shape = (cx, cy, R, p, t) => {
      const pts = [];
      for (let i = 0; i < N; i++) {
        const th = i / N * TAU;
        let r = R * (.9 + .05 * Math.sin(th * 3 + t * 2.1) + .035 * Math.sin(th * 7 - t * 3.3));
        for (const m of arms) {
          let dt = Math.abs(th - m.a) % TAU; if (dt > Math.PI) dt = TAU - dt;
          const g = Math.max(0, Math.min(1, (p - m.d) / (1 - m.d)));
          // a tendril: narrow at the tip, wide at the root, reaching out ahead of the body
          r += R * m.l * Math.sin(g * Math.PI * .5 + .2) * (Math.exp(-Math.pow(dt / m.w, 2)) + .35 * Math.exp(-Math.pow(dt / (m.w * 3.2), 2)));
        }
        pts.push([cx + Math.cos(th) * r, cy + Math.sin(th) * r]);
      }
      // closed Catmull-Rom curve through the points
      let d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
      for (let i = 0; i < N; i++) {
        const p0 = pts[(i - 1 + N) % N], p1 = pts[i], p2 = pts[(i + 1) % N], p3 = pts[(i + 2) % N];
        d += 'C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' +
          (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' +
          p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
      }
      return d + 'Z';
    };
    const run = (mode, x, y, dur, ease, onDone) => {
      const W = innerWidth, H = innerHeight;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); seed();
      // far enough that the body alone (without tendrils) clears the farthest corner
      const far = Math.max(Math.hypot(x, y), Math.hypot(W - x, y), Math.hypot(x, H - y), Math.hypot(W - x, H - y)) / .8;
      const o = { p: 0 }, t0 = performance.now();
      const draw = () => {
        const t = (performance.now() - t0) / 1000, R = Math.max(.5, far * o.p);
        const blob = shape(x, y, R, o.p, t);
        path.setAttribute('d', mode === 'grow' ? blob : 'M-2 -2H' + (W + 2) + 'V' + (H + 2) + 'H-2Z' + blob);
      };
      svg.style.visibility = 'visible'; draw();
      return gsap.to(o, { p: 1, duration: dur, ease: ease || 'power2.in', onUpdate: draw, onComplete: () => {
        if (mode === 'open') svg.style.visibility = 'hidden';
        else path.setAttribute('d', 'M-2 -2H' + (W + 2) + 'V' + (H + 2) + 'H-2Z');
        if (onDone) onDone();
      } });
    };
    const full = () => { svg.setAttribute('viewBox', '0 0 ' + innerWidth + ' ' + innerHeight); svg.style.visibility = 'visible'; path.setAttribute('d', 'M-2 -2H' + (innerWidth + 2) + 'V' + (innerHeight + 2) + 'H-2Z'); };
    const hide = () => { svg.style.visibility = 'hidden'; };
    return { svg, grow: (x, y, dur, ease, cb) => run('grow', x, y, dur, ease, cb), open: (x, y, dur, ease, cb) => run('open', x, y, dur, ease, cb), full, hide };
  };
  /* Page transitions (build 20): a full-screen shipping container carries every change of page.
     It arrives behind a truck (from the right), on a train (from the left) or hangs from a crane
     (from above), the page changes behind it, and on the next page the same container moves on and
     reveals it. The three take turns. Jumps within a page use the crane: the box drops, the page
     shifts behind it, and the box is lifted away. Only the container's transform changes. */
  const HAUL_KINDS = ['truck', 'train', 'crane'];
  const CAB = '<svg class="hl-cab" viewBox="0 0 300 380" aria-hidden="true">' +
    '<path class="hl-k" d="M296 40H128Q108 40 100 60L66 176H24Q10 176 10 190V330H296Z"/>' +
    '<path class="hl-g" d="M116 74H204V164H86Z"/><path d="M214 56V318M10 262H66M10 284H66M248 40V4M240 4H256M66 176V330M226 250H262"/>' +
    '<rect class="hl-a" x="16" y="200" width="22" height="12"/>' +
    '<g class="hl-wheel" style="transform-origin:96px 338px"><circle cx="96" cy="338" r="36"/><circle cx="96" cy="338" r="13"/><path d="M96 302V374M60 338H132"/></g>' +
    '<g class="hl-wheel" style="transform-origin:236px 338px"><circle cx="236" cy="338" r="36"/><circle cx="236" cy="338" r="13"/><path d="M236 302V374M200 338H272"/></g></svg>';
  const LOCO = '<svg class="hl-loco" viewBox="0 0 360 380" aria-hidden="true">' +
    '<path class="hl-k" d="M4 54H252Q306 54 328 120L346 214V318H4Z"/>' +
    '<path class="hl-g" d="M232 84H262Q292 86 306 138L312 166H232Z"/><path d="M4 238H346M4 252H346M40 54V318M180 54V318M200 96V200M218 96V200"/>' +
    '<path class="hl-a" d="M4 232H346" style="stroke-width:5"/>' +
    '<rect x="330" y="262" width="12" height="16"/>' +
    '<path d="M20 318H340M8 340H352"/>' +
    [60, 130, 220, 290].map(x => '<g class="hl-wheel" style="transform-origin:' + x + 'px 344px"><circle cx="' + x + '" cy="344" r="26"/><circle cx="' + x + '" cy="344" r="8"/><path d="M' + x + ' 318V370"/></g>').join('') + '</svg>';
  const makeHaul = parent => {
    // the page's own markup already holds the container (so a new page opens on it at first paint);
    // only the truck cab and the locomotive are added here
    let el = parent.querySelector('.haul');
    if (el) { el.querySelector('.hl-box').insertAdjacentHTML('beforeend', CAB + LOCO); }
    else { el = document.createElement('div'); el.className = 'haul'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="hl-box"><i class="hl-ribs"></i><i class="hl-rail hl-rail-t"></i><i class="hl-rail hl-rail-b"></i>' +
      '<b class="hl-cast" style="left:0;top:0"></b><b class="hl-cast" style="right:0;top:0"></b><b class="hl-cast" style="left:0;bottom:0"></b><b class="hl-cast" style="right:0;bottom:0"></b>' +
      '<span class="hl-id">STRU 260701 <em>7</em></span><span class="hl-type">45G1</span>' +
      '<span class="hl-name">STRIDE</span><span class="hl-max">MAX GROSS 30,480 KG<br>TARE 3,750 KG<br>NET 26,730 KG</span>' +
      '<div class="hl-hoist"><i class="hl-cable"></i><i class="hl-cable"></i><i class="hl-cable"></i><i class="hl-cable"></i><b class="hl-spreader"></b></div>' +
      CAB + LOCO + '</div>';
    parent.appendChild(el); }
    const box = el.querySelector('.hl-box');
    let kind = 'truck';
    const lead = () => { const s = el.querySelector(kind === 'truck' ? '.hl-cab' : '.hl-loco'); return s ? s.getBoundingClientRect().width : 0; };
    const pos = which => {
      const W = innerWidth, H = innerHeight;
      if (kind === 'crane') return { x: 0, y: which === 'cover' ? 0 : -(H + 60) };
      if (kind === 'truck') return { x: which === 'in' ? W + lead() + 20 : which === 'cover' ? 0 : -(W + 20), y: 0 };
      return { x: which === 'in' ? -(W + lead() + 20) : which === 'cover' ? 0 : W + 20, y: 0 };
    };
    const set = p => { box.style.transform = 'translate3d(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px,0)'; };
    const move = (from, to, dur, ease, onDone) => {
      const a = pos(from), b = pos(to), o = { k: 0 };
      el.classList.add('moving'); el.classList.toggle('rev', kind === 'train');
      set(a);
      return gsap.to(o, { k: 1, duration: dur, ease, onUpdate: () => set({ x: a.x + (b.x - a.x) * o.k, y: a.y + (b.y - a.y) * o.k }),
        onComplete: () => { el.classList.remove('moving'); if (onDone) onDone(); } });
    };
    return {
      el,
      kind: k => { kind = HAUL_KINDS.includes(k) ? k : 'truck'; el.dataset.kind = kind; },
      cover: () => set(pos('cover')),
      arrive: (dur, cb) => move('in', 'cover', dur, kind === 'crane' ? 'power3.out' : 'power2.out', cb),
      depart: (dur, cb) => move('cover', 'out', dur, 'power2.in', cb)
    };
  };
  /* The plane in the opening film, tracked frame by frame: [clip time s, nose y, tail y, centre x]
     in the film's own 1920x1080 pixels. The vector plane is laid exactly over it, then takes over. */
  const TRACK = [[0,366,648,955],[.2,355,642,955],[.4,338,633,955],[.6,322,625,955],[.8,305,615,955],[1,288,604,958],[1.2,274,595,957],[1.4,253,584,955],[1.6,232,573,954],[1.8,210,563,953],[2,188,552,953],[2.2,170,544,953],[2.4,145,531,952],[2.6,121,519,953],[2.8,97,506,952],[3,71,491,953],[3.2,47,480,954],[3.4,19,465,952],[3.6,4,450,949]];
  const track = t => {
    let i = 0; while (i < TRACK.length - 2 && TRACK[i + 1][0] <= t) i++;
    const a = TRACK[i], b = TRACK[i + 1], f = Math.max(0, Math.min(1.6, (t - a[0]) / (b[0] - a[0])));
    return [1, 2, 3].map(k => a[k] + (b[k] - a[k]) * f);
  };
  // where a film pixel lands on screen, matching the video's object-fit / object-position
  // window size is cached: reading innerWidth every frame can force a style and layout pass
  let VW = innerWidth, VH = innerHeight;
  addEventListener('resize', () => { VW = innerWidth; VH = innerHeight; });
  const filmBox = () => {
    const W = VW, H = VH, s = Math.max(W / 1920, H / 1080);
    return { s, ox: (W - 1920 * s) * .5, oy: (H - 1080 * s) * .38 };
  };
  // plane svg: 400 x 420 units, nose at y 6, tail at y 416, centre x 200
  // pose of the vector plane by its centre (box 400 x 420, centre 200,211, length 410 nose to tail):
  // len in px, rot in degrees (0 = nose up), sq squeezes the wingspan (1 = seen from below).
  // Written straight to style.transform (origin 200px 211px in CSS): this runs every frame.
  const setPose = (el, cx, cy, len, rot = 0, sq = 1) => {
    const k = len / 410;
    el._pose = { cx, cy, len };
    el.style.transform = `translate3d(${(cx - 200).toFixed(2)}px,${(cy - 211).toFixed(2)}px,0) rotate(${rot.toFixed(2)}deg) scale(${(k * sq).toFixed(4)},${k.toFixed(4)})`;
  };
  const filmPose = t => {
    const [ny, ty, cx] = track(t), { s, ox, oy } = filmBox();
    const len = ((ty - ny) + 8) * s;
    return { cx: ox + (cx + 10) * s, cy: oy + (ny - 2) * s + len * 205 / 410, len };
  };
  const placeOnFilm = (svg, t) => { const f = filmPose(t); setPose(svg, f.cx, f.cy, f.len); };
  const drawPlane = (svg, tl, at, dur) => {
    const lines = svg.querySelectorAll('.vp-l');
    lines.forEach(l => { const n = l.getTotalLength ? l.getTotalLength() : 600; l.style.strokeDasharray = n; l.style.strokeDashoffset = n; });
    gsap.set(lines, { fillOpacity: 0 });
    tl.to(svg, { opacity: 1, duration: .2 }, at)
      .to(lines, { strokeDashoffset: 0, duration: dur, ease: 'power2.inOut', stagger: .015 }, at)
      .to(lines, { fillOpacity: 1, duration: .5, ease: 'power1.out' }, at + dur * .7);
  };
  /* Opening film: the plane passes over with the wordmark. Its line art is drawn over the
     filmed plane and follows it; the film fades to the hero's own sky, and the vector plane
     flies on and out as the page opens beneath it. A timed fallback runs if video can't play. */
  /* Title card: the wordmark strides open (its letter spacing widens) while the filmed plane
     flies in front of it. The letters sit in an SVG masked by the plane's silhouette, which
     follows the film frame by frame, so the plane really passes over the type. */
  const PLANE_SIL = '<path d="M190 372L118 404L118 416L194 410ZM210 372L282 404L282 416L206 410ZM175 178L10 246L8 271L175 260ZM225 178L390 246L392 271L225 260ZM200 6C213 6 224 40 225 88L225 352C225 380 212 402 200 416C188 402 175 380 175 352L175 88C176 40 187 6 200 6Z"/><rect x="119" y="162" width="30" height="62" rx="12"/><rect x="251" y="162" width="30" height="62" rx="12"/>';
  function titleCard(ld) {
    const svg = ld.querySelector('.ld-type'); if (!svg) return null;
    const NS = 'http://www.w3.org/2000/svg';
    svg.innerHTML = `<defs><mask id="ld-mask" maskUnits="userSpaceOnUse" x="-50%" y="-50%" width="200%" height="200%"><rect x="-5000" y="-5000" width="20000" height="20000" fill="#fff"/><g class="ldm-plane" fill="#000" stroke="#000" stroke-width="9" stroke-linejoin="round">${PLANE_SIL}</g></mask><clipPath id="ld-clip"><rect class="ldc" x="-5000" y="-5000" width="20000"/></clipPath></defs><g mask="url(#ld-mask)"><g class="ld-lines" clip-path="url(#ld-clip)"></g></g>`;
    const maskG = svg.querySelector('.ldm-plane'), linesG = svg.querySelector('.ld-lines'), clip = svg.querySelector('.ldc');
    let lines = [], st = { spread: 0, rise: 0 }, L = null;
    const build = () => {
      const W = innerWidth, H = innerHeight, g = Math.max(20, Math.min(56, W * .04));
      const two = W / H < .9, words = two ? ['STR', 'IDE'] : ['STRIDE'];
      linesG.innerHTML = '';
      lines = words.map(w => { const t = document.createElementNS(NS, 'text'); t.textContent = w; t.setAttribute('font-size', 100); t.setAttribute('text-anchor', 'middle'); t.setAttribute('lengthAdjust', 'spacing'); linesG.appendChild(t); return t; });
      const nat = Math.max(...lines.map(t => t.getComputedTextLength())) || 400;
      const T = W - 2 * g, tight = two ? .86 : .72;
      let fs = 100 * tight * T / nat;
      const capK = .72, maxCap = two ? H * .2 : H * .3;
      fs = Math.min(fs, maxCap / capK);
      const cap = fs * capK, gap = cap * .16;
      // single line: centred a little below middle, so the plane's wings cross it;
      // two lines (portrait): stacked around the plane's body
      const top = two ? H * .6 - cap - gap / 2 : H * .55 - cap / 2;
      L = { W, H, g, T, fs, cap, gap, two, top, bottom: top + cap * lines.length + gap * (lines.length - 1), nats: [] };
      lines.forEach((t, i) => { t.setAttribute('font-size', fs.toFixed(1)); t.setAttribute('x', W / 2); L.nats[i] = t.getComputedTextLength(); t.dataset.base = top + cap * (i + 1) + gap * i; });
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      clip.setAttribute('y', -5000); clip.setAttribute('height', 5000 + L.bottom + cap * .08);
      ld.style.setProperty('--wt', top + 'px'); ld.style.setProperty('--wb', L.bottom + 'px');
      render();
    };
    const render = () => {
      if (!L) return;
      lines.forEach((t, i) => {
        const r = Math.max(0, Math.min(1, st.rise * 1.25 - i * .25));
        t.setAttribute('y', (+t.dataset.base + (1 - r) * L.cap * .6).toFixed(1));
        t.style.opacity = Math.min(1, r * 1.4).toFixed(3);
        t.setAttribute('textLength', (L.nats[i] + (L.T - L.nats[i]) * st.spread).toFixed(1));
      });
    };
    const follow = time => {
      const f = filmPose(time), k = f.len / 410;
      maskG.setAttribute('transform', `translate(${f.cx.toFixed(1)} ${f.cy.toFixed(1)}) scale(${k.toFixed(4)}) translate(-200 -211)`);
    };
    addEventListener('resize', build);
    return { build, render, follow, st };
  }
  function loader() {
    const ld = document.querySelector('.loader');
    const vid = ld.querySelector('.ld-vid'), sky = ld.querySelector('.ld-sky'), plane = ld.querySelector('.ld-plane');
    const n = ld.querySelector('.ld-n'), bar = ld.querySelector('.ld-bar i');
    const texts = [ld.querySelector('.ld-type'), ...ld.querySelectorAll('.ld-tag'), ld.querySelector('.ld-meta'), ld.querySelector('.ld-bar')];
    const card = titleCard(ld);
    const setP = p => { n.textContent = String(Math.round(p * 100)).padStart(3, '0'); bar.style.transform = `scaleX(${p})`; };
    if (curtain) gsap.set(curtain, { autoAlpha: 0 });
    doc.classList.remove('is-loading');
    return new Promise(res => {
      let handed = false, follow = true, handedAt = 0, cardTl = null;
      const finish = () => { doc.classList.remove('has-preloader'); if (vid) vid.pause(); };
      const flyOff = () => {
        follow = false;
        const start = { ...plane._pose };
        window.STRIDE = window.STRIDE || {};
        window.STRIDE.introPlane = true; // the hero's plane rises in from below as this one leaves
        const opening = () => { try { sessionStorage.setItem('stride-pl', '1'); } catch (e) {} res(); };
        // the film's plane flies on, climbing out of the top of the screen as the sky clears
        // One plane all the way: it drifts to the middle of the sky and banks left and right (the wings
        // foreshorten as it rolls), then flies on in a single curve onto the hero's route, shrinking to
        // the route plane's size and turning to its heading, and becomes that plane.
        const W = VW, H = VH;
        const mid = { cx: W * (W > H ? .42 : .5), cy: H * .38, len: Math.min(start.len * .78, H * .4) };
        const P = { cx: start.cx, cy: start.cy, len: start.len, rot: 0, sq: 1 };
        // contrails: soft puffs from both engines, left behind as the plane flies on. Each puff is a
        // small element moved only by transform and opacity (a full-screen canvas cost frames).
        const box = ld.querySelector('.ld-trail'), N = 16, ENG = [[-66, 50], [66, 50]];
        const puffs = box ? Array.from({ length: N * 2 }, () => { const i = document.createElement('i'); box.appendChild(i); return i; }) : [];
        const pts = []; let lastT = 0, slot = 0;
        const trail = () => {
          if (!puffs.length) return;
          const now = performance.now(), k = P.len / 410, r = P.rot * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r);
          if (now - lastT > 45) { // drop a new pair of puffs
            lastT = now;
            pts[slot] = { t: now, w: Math.max(4, 16 * k), p: ENG.map(([ex, ey]) => [P.cx + (ex * P.sq * c - ey * sn) * k, P.cy + (ex * P.sq * sn + ey * c) * k]) };
            slot = (slot + 1) % N;
          }
          const fade = P.trailK == null ? 1 : P.trailK;
          for (let j = 0; j < N; j++) {
            const q = pts[j];
            for (let e = 0; e < 2; e++) {
              const el = puffs[j * 2 + e];
              if (!q) { el.style.opacity = 0; continue; }
              const age = (now - q.t) / 720, sc = q.w / 20 * (1 + age * 1.6);
              el.style.opacity = age >= 1 ? 0 : ((1 - age) * .7 * fade).toFixed(3);
              el.style.transform = `translate3d(${(q.p[e][0] - 10).toFixed(1)}px,${(q.p[e][1] - 10).toFixed(1)}px,0) scale(${sc.toFixed(3)})`;
            }
          }
        };
        const put = () => { setPose(plane, P.cx, P.cy, P.len, P.rot, P.sq); trail(); };
        // Build 21f: no detour. The hero opens at once and the plane flies straight onto its place on
        // the route in one quick, smooth curve, shrinking and turning to the route heading on the way.
        opening();
        gsap.to([sky, ld.querySelector('.ld-wash')], { opacity: 0, duration: .6, ease: 'power1.out' });
        gsap.delayedCall(.06, () => {
          const hp = window.STRIDE && window.STRIDE.heroPlane;
          const A = { x: P.cx, y: P.cy, len: P.len };
          if (!hp || !hp.pose()) { // no route to land on: sweep off up and to the right
            gsap.to(P, { cx: W * .72, cy: -A.len, len: A.len * .55, rot: 32, duration: .9, ease: 'power2.in', onUpdate: put, onComplete: () => { gsap.set(ld, { autoAlpha: 0 }); finish(); } });
            return;
          }
          // cubic curve: leaves heading straight up, arrives along the route's heading
          const g = { e: 0 };
          gsap.to(g, { e: 1, duration: 1.25, ease: 'power2.inOut', onUpdate: () => {
            const T = hp.pose(); if (!T) return;
            const hr = T.rot * Math.PI / 180, hx = Math.sin(hr), hy = -Math.cos(hr);
            const P0 = { x: A.x, y: A.y };
            // handles sized to the distance, so the path never loops back on itself
            const D = Math.hypot(T.cx - A.x, T.cy - A.y), k1 = Math.min(H * .16, D * .35), k2 = D * .4;
            const P2 = { x: T.cx - hx * k2, y: T.cy - hy * k2 }, P3 = { x: T.cx, y: T.cy };
            const P1 = { x: A.x, y: A.y - k1 };
            const e = g.e, u = 1 - e;
            const bx = u * u * u * P0.x + 3 * u * u * e * P1.x + 3 * u * e * e * P2.x + e * e * e * P3.x;
            const by = u * u * u * P0.y + 3 * u * u * e * P1.y + 3 * u * e * e * P2.y + e * e * e * P3.y;
            const dx = 3 * u * u * (P1.x - P0.x) + 6 * u * e * (P2.x - P1.x) + 3 * e * e * (P3.x - P2.x);
            const dy = 3 * u * u * (P1.y - P0.y) + 6 * u * e * (P2.y - P1.y) + 3 * e * e * (P3.y - P2.y);
            P.cx = bx; P.cy = by; P.len = A.len + (T.len - A.len) * (1 - Math.pow(1 - e, 1.8));
            P.rot = Math.atan2(dx, -dy) * 180 / Math.PI; P.sq = 1; P.trailK = Math.max(0, 1 - e * 1.6);
            put();
          }, onComplete: () => {
            // same place, size and heading: swap to the route plane in one frame
            hp.takeover();
            gsap.set(plane, { opacity: 0 });
            // the heavy restyle that unpauses the page's loops (and shows the glass) waits until the
            // port has drawn in, so the landing and the draw-in keep every frame
            gsap.to(ld, { autoAlpha: 0, duration: .35, ease: 'power1.out', onComplete: () => { if (vid) vid.pause(); gsap.delayedCall(2.4, finish); } });
          } });
        });
      };
      // Hand over from the film (live) or from its still first frame (still: the film could not
      // play in time). Either way the vector plane is laid exactly on the filmed plane and
      // dissolves in place, then the film softens and fades to the hero's sky.
      const handOff = live => {
        if (handed) return; handed = true; handedAt = performance.now();
        if (cardTl) cardTl.kill(); // a late title card must not bring its lines back
        setP(1);
        if (!live && vid) vid.pause();
        const at = live ? 0 : (vid && vid.currentTime) || 0;
        placeOnFilm(plane, at);
        // One plane, transforming. The plane is two pre-rendered pictures of the same drawing: one in
        // the film's sunlit tones, one in the illustration's flat colours. The first fades in on the
        // filmed plane, then the flat one sweeps over it from nose to tail. Only opacity, a small
        // mask and the transform change, so nothing heavy is redrawn while the film is still playing.
        const film = plane.querySelector('.lp-film'), flat = plane.querySelector('.lp-flat');
        let wash = ld.querySelector('.ld-wash');
        if (!wash) { wash = document.createElement('div'); wash.className = 'ld-wash'; vid.after(wash); }
        gsap.set(plane, { opacity: 1 });
        gsap.set(film, { opacity: 0 }); gsap.set(flat, { opacity: 1, '--m': '100%' });
        // The film never stops on screen: while the plane transforms it flies up into a bank of
        // cloud (two pre-painted layers, moved only by transform). Under the cloud the film and its
        // sky are swapped for the hero, and the cloud thins out downwards as the plane flies on.
        const H = VH, back = ld.querySelector('.cl-back'), front = ld.querySelector('.cl-front');
        let covered = false;
        const cover = () => {
          if (covered) return; covered = true; follow = false;
          gsap.killTweensOf(texts); gsap.set(texts, { opacity: 0 });
          if (vid) { vid.pause(); gsap.set(vid, { opacity: 0 }); }
          gsap.set([sky, wash, ld.querySelector('.ld-shade')], { opacity: 0 });
          flyOff();
        };
        const tl = gsap.timeline()
          .to(texts, { opacity: 0, duration: .4, ease: 'power1.in' }, 0)
          .to(film, { opacity: 1, duration: .3, ease: 'power1.out' }, 0)
          .to(flat, { '--m': '0%', duration: .75, ease: 'sine.inOut' }, .25)
          .set(film, { opacity: 0 }, 1.1);
        if (back) {
          // back layer: the dense heart of the bank reaches the plane, lingers, then streams away below
          gsap.set(back, { y: -2.6 * H, opacity: 1 });
          gsap.set(front, { y: -2.6 * H, opacity: 1 });
          tl.to(back, { y: -.8 * H, duration: .7, ease: 'power2.out' }, .15)
            .add(cover, .85)
            .to(back, { y: 1.05 * H, duration: 1.05, ease: 'sine.in' }, .85)
            // front wisps pass over the plane faster, for depth
            .to(front, { y: 1.05 * H, duration: 1.6, ease: 'sine.inOut' }, .25);
          // the shift to black and white: black spreads out from behind the plane like venom and
          // swallows the white cloud, then opens from the plane onto the black hero
          const vn = makeVenom(ld, 'ld-venom');
          const at = () => plane._pose ? [plane._pose.cx, plane._pose.cy] : [VW / 2, VH * .4];
          tl.add(() => {
            const [x, y] = at();
            vn.grow(x, y + VH * .06, .7, 'power2.in', () => {
              gsap.set([back, front], { opacity: 0 });
              const [x2, y2] = at();
              vn.open(x2, y2, .85, 'power2.out');
            });
          }, .8);
        } else {
          tl.to(vid, { opacity: 0, duration: .75 }, .6).add(cover, 1.2);
        }
        if (!live) return;
        // The film keeps its own speed (changing playbackRate made the decoder stutter). The vector
        // is locked to each painted film frame until the cloud has covered the film.
        if (vid.requestVideoFrameCallback) {
          const onFrame = (now, meta) => { if (!follow) return; placeOnFilm(plane, meta.mediaTime); vid.requestVideoFrameCallback(onFrame); };
          vid.requestVideoFrameCallback(onFrame);
        } else {
          const tick = () => { if (!follow) return; placeOnFilm(plane, vid.currentTime || 0); requestAnimationFrame(tick); };
          tick();
        }
      };
      // the title card: letters rise, then stride apart; the two halves of the line flank them
      const fontsIn = document.fonts && document.fonts.load ? Promise.race([document.fonts.load('760 100px Archivo').then(() => document.fonts.ready), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve();
      gsap.set(ld.querySelectorAll('.ld-tag, .ld-meta'), { opacity: 0 });
      fontsIn.then(() => {
        if (!card || handed) return;
        card.build(); card.follow(vid ? vid.currentTime || 0 : 0);
        gsap.set(ld.querySelector('.ld-type'), { opacity: 1 });
        const tagA = ld.querySelector('.ld-tag-a'), tagB = ld.querySelector('.ld-tag-b');
        cardTl = gsap.timeline()
          .to(card.st, { rise: 1, duration: 1.3, ease: 'power3.out', onUpdate: card.render }, .05)
          .to(card.st, { spread: 1, duration: 1.9, ease: 'expo.inOut', onUpdate: card.render }, .35)
          .fromTo(tagA, { opacity: 0, x: -24 }, { opacity: 1, x: 0, duration: 1, ease: 'power3.out' }, 1.1)
          .fromTo(tagB, { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: 1, ease: 'power3.out' }, 1.25)
          .fromTo(ld.querySelector('.ld-meta'), { opacity: 0 }, { opacity: 1, duration: .6 }, .3);
        // keep the plane's silhouette on the filmed plane until the type has gone
        const going = () => !handed;
        if (vid && vid.requestVideoFrameCallback) {
          // in step with each painted film frame, so the cut-out never trails the plane
          const onFrame = (now, meta) => { card.follow(meta.mediaTime); if (going()) vid.requestVideoFrameCallback(onFrame); };
          vid.requestVideoFrameCallback(onFrame);
        } else {
          const trackMask = () => { card.follow(vid ? vid.currentTime || 0 : 0); if (going()) requestAnimationFrame(trackMask); };
          trackMask();
        }
      });
      if (!vid || !vid.play) { gsap.delayedCall(1.8, handOff, [false]); return; }
      // Nothing vector shows until the film has played or has clearly failed: while it loads,
      // the wordmark sits on the film's own first frame (the poster), so a slow start just looks
      // like a longer title card.
      if (vid.preload !== 'auto') { vid.preload = 'auto'; vid.load(); }
      let started = false;
      vid.addEventListener('timeupdate', () => {
        if (handed || !vid.duration) return;
        if (vid.currentTime > 0) started = true;
        setP(Math.min(1, vid.currentTime / 1.6));
        if (vid.currentTime >= 1.6) handOff(true);
      });
      vid.addEventListener('ended', () => handOff(true));
      const tryPlay = () => { const p = vid.play(); if (p && p.catch) p.catch(() => gsap.delayedCall(1.8, handOff, [false])); };
      if (vid.readyState >= 3) tryPlay(); else vid.addEventListener('canplay', tryPlay, { once: true });
      vid.addEventListener('error', () => handOff(false), true);
      setTimeout(() => { if (!started) handOff(false); }, 6000); // the film never got going
      setTimeout(() => { if (!handed) handOff(started); }, 9000); // hard cap
    });
  }
  /* Page transitions: the same vector plane. Leaving, a sheet of sky rises with the plane
     climbing into the centre; the next page opens with the plane already there, flying on
     and out as the sky lifts away. */
  const cvPlane = curtain && curtain.querySelector('.cv-plane');
  const offTop = () => -(innerHeight / 2 + cvPlane.getBoundingClientRect().height * .7 + 60);
  const haul = curtain && hasGsap && !reduced ? makeHaul(curtain) : null;
  const pickKind = () => {
    let n = 0; try { n = (+(sessionStorage.getItem('stride-haul-n') || 0) + 1) % HAUL_KINDS.length; sessionStorage.setItem('stride-haul-n', n); } catch (e) {}
    return HAUL_KINDS[n];
  };
  function revealPage() {
    if (doc.classList.contains('has-preloader') && hasGsap && !reduced && document.querySelector('.loader')) return loader();
    doc.classList.remove('is-loading');
    let kind = null; try { kind = sessionStorage.getItem('stride-haul'); sessionStorage.removeItem('stride-haul'); } catch (e) {}
    if (!curtain || !haul || !kind) { if (curtain) curtain.style.visibility = 'hidden'; return Promise.resolve(); }
    return new Promise(res => {
      // the container that closed the last page is still here; it moves on and the page is behind it
      haul.kind(kind); haul.cover();
      gsap.set(curtain, { autoAlpha: 1, clipPath: 'none' });
      curtain.classList.add('open');
      gsap.delayedCall(.12, () => haul.depart(.95, () => { gsap.set(curtain, { autoAlpha: 0 }); curtain.classList.remove('open'); }));
      gsap.delayedCall(.3, res);
    });
  }
  function leavePage(href) {
    if (!curtain || !haul) { location.href = href; return; }
    let gone = false;
    const go = () => { if (!gone) { gone = true; location.href = href; } };
    const kind = pickKind();
    try { sessionStorage.setItem('stride-haul', kind); } catch (e) {}
    haul.kind(kind);
    curtain.classList.add('open');
    gsap.set(curtain, { autoAlpha: 1, clipPath: 'none' });
    haul.arrive(.85, go);
    setTimeout(go, 1600); // never hold a visitor longer than this
  }
  // a jump within the page: the crane lowers the box, the page shifts behind it, the box is lifted off
  let shifting = false;
  function shiftTo(el, offset) {
    if (!haul || shifting) return false;
    shifting = true;
    haul.kind('crane'); curtain.classList.add('open');
    gsap.set(curtain, { autoAlpha: 1, clipPath: 'none' });
    haul.arrive(.6, () => {
      if (lenis) lenis.scrollTo(el, { offset, immediate: true, force: true }); else el.scrollIntoView();
      if (window.ScrollTrigger) ScrollTrigger.update();
      gsap.delayedCall(.08, () => haul.depart(.65, () => { gsap.set(curtain, { autoAlpha: 0 }); curtain.classList.remove('open'); shifting = false; }));
    });
    return true;
  }
  window.STRIDE.shiftTo = shiftTo;
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank' || a.hasAttribute('download')) return;
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || /^https?:/.test(href)) return;
    const url = new URL(href, location.href);
    if (url.pathname === location.pathname && url.hash) {
      const t = document.querySelector(url.hash);
      if (t && window.STRIDE.shiftTo && Math.abs(t.getBoundingClientRect().top) > innerHeight * .6) { e.preventDefault(); closeMenu(); window.STRIDE.shiftTo(t, -20); }
      return;
    }
    e.preventDefault();
    leavePage(url.href, e.clientX || null, e.clientY || null);
  });
  window.addEventListener('pageshow', e => { if (e.persisted && curtain) gsap.set(curtain, { autoAlpha: 0 }); });

  /* ---------- Header ---------- */
  const header = document.querySelector('.site-header');
  if (header) {
    let lastY = 0;
    const onScroll = y => {
      header.classList.toggle('is-solid', y > 40);
      const down = y > lastY && y > 400 && !header.querySelector('.has-mega.open');
      header.classList.toggle('is-hidden', down && !doc.classList.contains('menu-open'));
      lastY = y;
    };
    if (lenis) lenis.on('scroll', ({ scroll }) => onScroll(scroll));
    else window.addEventListener('scroll', () => onScroll(scrollY), { passive: true });
    onScroll(scrollY);

    // header colour follows the section beneath it
    const themed = document.querySelectorAll('[data-theme]');
    const setTheme = () => {
      const y = header.offsetHeight / 2;
      let theme = 'dark';
      themed.forEach(s => { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) theme = s.dataset.theme; });
      header.classList.toggle('is-light', theme === 'light');
    };
    if (lenis) lenis.on('scroll', setTheme); else window.addEventListener('scroll', setTheme, { passive: true });
    window.addEventListener('resize', setTheme);
    setTheme();
    window.STRIDE.setHeaderTheme = setTheme;

    // mega menu
    header.querySelectorAll('.has-mega').forEach(m => {
      const btn = m.querySelector('button');
      let timer;
      const open = v => { m.classList.toggle('open', v); btn.setAttribute('aria-expanded', v); };
      btn.addEventListener('click', () => open(!m.classList.contains('open')));
      m.addEventListener('mouseenter', () => { clearTimeout(timer); open(true); });
      m.addEventListener('mouseleave', () => { timer = setTimeout(() => open(false), 180); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape') open(false); });
      document.addEventListener('click', e => { if (!m.contains(e.target)) open(false); });
    });
  }

  /* ---------- Mobile menu ---------- */
  const menuBtn = document.querySelector('.menu-btn');
  function closeMenu() { doc.classList.remove('menu-open'); if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); }
  if (menuBtn) menuBtn.addEventListener('click', () => {
    const open = !doc.classList.contains('menu-open');
    doc.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', open);
    if (lenis) open ? lenis.stop() : lenis.start();
  });

  /* ---------- Reveals ---------- */
  function initReveals(scope) {
    scope = scope || document;
    if (!hasGsap || reduced) {
      scope.querySelectorAll('[data-reveal]').forEach(el => { el.style.opacity = 1; el.style.transform = 'none'; });
      return;
    }
    // headline line reveals
    scope.querySelectorAll('[data-split]').forEach(el => {
      if (!window.SplitText) return;
      const split = new SplitText(el, { type: 'lines', mask: 'lines', linesClass: 'ln' });
      // lines slide in sideways from behind their mask, alternating side
      gsap.from(split.lines, {
        x: i => (i % 2 ? 1 : -1) * 64, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: 0.12,
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });
    // block reveals, staggered inside groups
    const groups = new Map();
    scope.querySelectorAll('[data-reveal]').forEach(el => {
      const g = el.closest('[data-reveal-group]') || el;
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g).push(el);
    });
    groups.forEach((els, trigger) => {
      gsap.to(els, {
        opacity: 1, y: 0, duration: .9, ease: 'power3.out', stagger: 0.07,
        scrollTrigger: { trigger, start: 'top 86%', once: true }
      });
    });
  }
  window.STRIDE.initReveals = initReveals;

  /* word-by-word reading reveal */
  function words() {
    document.querySelectorAll('[data-words]').forEach(el => {
      if (!hasGsap || reduced || !window.SplitText) return;
      const split = new SplitText(el, { type: 'words', wordsClass: 'w' });
      gsap.to(split.words, { opacity: 1, ease: 'none', stagger: .1, scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true } });
    });
  }
  /* count-up numbers */
  function counters() {
    document.querySelectorAll('[data-count]').forEach(el => {
      if (!hasGsap || reduced) return;
      const to = +el.dataset.count, pad = +(el.dataset.pad || 0), o = { v: 0 };
      el.textContent = String(0).padStart(pad, '0');
      gsap.to(o, { v: to, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true }, onUpdate: () => { el.textContent = String(Math.round(o.v)).padStart(pad, '0'); } });
    });
  }

  /* ---------- FAQ ---------- */
  document.querySelectorAll('.faq-item').forEach(item => {
    const btn = item.querySelector('button'), ans = item.querySelector('.ans');
    btn.addEventListener('click', () => {
      const open = !item.classList.contains('open');
      item.parentElement.querySelectorAll('.faq-item.open').forEach(o => {
        if (o === item) return;
        o.classList.remove('open'); o.querySelector('button').setAttribute('aria-expanded', 'false');
        hasGsap ? gsap.to(o.querySelector('.ans'), { height: 0, duration: .5, ease: 'expo.out' }) : (o.querySelector('.ans').style.height = 0);
      });
      item.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open);
      if (hasGsap) gsap.to(ans, { height: open ? 'auto' : 0, duration: .6, ease: 'expo.out', onComplete: () => ScrollTrigger.refresh() });
      else ans.style.height = open ? 'auto' : 0;
    });
  });

  /* ---------- Division explorer tabs ---------- */
  document.querySelectorAll('.xp').forEach(x => {
    const tabs = [...x.querySelectorAll('[role="tab"]')], panel = x.querySelector('.xp-panel');
    const pick = (i, focus) => {
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
      if (focus) tabs[i].focus();
      panel.setAttribute('aria-labelledby', tabs[i].id);
      const set = () => { panel.textContent = tabs[i].dataset.info; };
      if (!hasGsap || reduced) return set();
      gsap.to(panel, { opacity: 0, x: -8, duration: .18, ease: 'power2.in', onComplete: () => { set(); gsap.fromTo(panel, { opacity: 0, x: 12 }, { opacity: 1, x: 0, duration: .5, ease: 'power3.out' }); } });
    };
    tabs.forEach((t, i) => {
      t.tabIndex = i ? -1 : 0;
      t.addEventListener('click', () => pick(i));
      t.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); pick((i + 1) % tabs.length, true); }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); pick((i - 1 + tabs.length) % tabs.length, true); }
      });
    });
  });

  /* ---------- Division page: sticky index follows the scroll ---------- */
  const snLinks = [...document.querySelectorAll('.sec-nav .sn-links a')];
  if (snLinks.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      snLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
    }), { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('.sector').forEach(s => io.observe(s));
  }

  /* ---------- Enquiry form ---------- */
  document.querySelectorAll('form.form').forEach(form => {
    const fields = form.querySelectorAll('.field');
    fields.forEach(f => {
      const input = f.querySelector('input, textarea, select');
      const sync = () => f.classList.toggle('filled', !!input.value);
      input.addEventListener('input', sync); input.addEventListener('change', sync); sync();
      input.addEventListener('blur', () => validate(f));
    });
    // enquiry focus follows the chosen division
    const sel = form.querySelector('select[name="division"]');
    const focus = form.querySelector('select[name="focus"]');
    const fillFocus = () => {
      if (!sel || !focus) return;
      const o = sel.selectedOptions[0];
      const list = o && o.dataset.scopes ? JSON.parse(o.dataset.scopes) : [];
      focus.innerHTML = '<option value="" selected hidden></option>' + list.map(x => `<option>${x}</option>`).join('');
      focus.disabled = !list.length;
      if (list.length) focus.value = list[0];
      focus.closest('.field').classList.toggle('filled', !!focus.value);
    };
    if (sel) sel.addEventListener('change', fillFocus);
    // pre-select division from ?division= (title or slug) or data attribute
    const want = new URLSearchParams(location.search).get('division') || form.dataset.division;
    if (sel && want) { const o = [...sel.options].find(o => o.value === want || o.dataset.slug === want); if (o) { sel.value = o.value; sel.dispatchEvent(new Event('change')); } }

    function validate(f) {
      const input = f.querySelector('input, textarea, select');
      let ok = input.checkValidity();
      if (input.type === 'email' && input.value) ok = ok && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value);
      f.classList.toggle('err', !ok);
      return ok;
    }
    form.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;
      fields.forEach(f => { if (!validate(f)) ok = false; });
      if (!ok) { const first = form.querySelector('.field.err input, .field.err textarea, .field.err select'); if (first) first.focus(); return; }
      const data = Object.fromEntries(new FormData(form));
      const endpoint = form.dataset.endpoint;
      const finish = () => {
        if (hasGsap && !reduced) {
          gsap.to(form.children, { opacity: 0, y: -10, duration: .3, stagger: .02, onComplete: () => {
            form.classList.add('done');
            gsap.fromTo(form.querySelector('.form-done'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .8, ease: 'expo.out' });
          } });
        } else form.classList.add('done');
      };
      if (endpoint) {
        fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(finish).catch(finish);
      } else {
        // No backend yet: open the visitor's email app with the enquiry filled in.
        const to = form.dataset.mailto || 'contact@strideglobal.com';
        const body = `Name: ${data.name}\nEmail: ${data.email}\nOrganisation / role: ${data.company || '-'}\nDivision: ${data.division}\nFocus: ${data.focus || '-'}\n\n${data.message}`;
        location.href = `mailto:${to}?subject=${encodeURIComponent('Enquiry: ' + data.division)}&body=${encodeURIComponent(body)}`;
        finish();
      }
    });
  });

  /* ---------- Footer word ---------- */
  function footerWord() {
    const w = document.querySelector('.foot-word');
    if (!w || !hasGsap || reduced) return;
    const letters = w.textContent.trim().split('');
    w.innerHTML = letters.map(l => `<span>${l}</span>`).join('');
    gsap.from(w.children, { yPercent: 100, duration: 1.2, ease: 'power3.out', stagger: .05, scrollTrigger: { trigger: w, start: 'top 95%', once: true } });
  }

  /* ---------- Boot ---------- */
  const boot = () => {
    document.fonts && document.fonts.ready ? document.fonts.ready.then(start) : start();
  };
  function start() {
    revealPage().then(() => { window.dispatchEvent(new Event('stride:ready')); });
    initReveals();
    words();
    counters();
    footerWord();
    if (window.ScrollTrigger) setTimeout(() => ScrollTrigger.refresh(), 300);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

/* ---------- Build 12: gradient fields ----------
   One soft colour field, made of slow drifting blobs, sits behind the hero (strongest),
   the inner page heroes and the enquiry block (quieter). The CSS gives each a still
   gradient first, so nothing is lost without JS. */
(() => {
  const host = '.hero, .page-hero, .enquire, .reach';
  const add = () => {
    document.querySelectorAll(host).forEach(el => {
      if (el.querySelector(':scope > .grad')) return;
      const g = document.createElement('div');
      g.className = 'grad'; g.setAttribute('aria-hidden', 'true');
      g.innerHTML = '<i class="g1"></i><i class="g2"></i><i class="g3"></i><i class="g4"></i><i class="g5"></i><b class="g-warm"></b>';
      el.prepend(g);
    });
    // the hero field leans a little toward the pointer (desktop only)
    const hero = document.querySelector('.hero .grad');
    if (!hero || matchMedia('(hover: none), (prefers-reduced-motion: reduce)').matches) return;
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const step = () => {
      x += (tx - x) * .05; y += (ty - y) * .05;
      hero.style.setProperty('--px', x.toFixed(2)); hero.style.setProperty('--py', y.toFixed(2));
      raf = Math.abs(tx - x) + Math.abs(ty - y) > .002 ? requestAnimationFrame(step) : 0;
    };
    addEventListener('pointermove', e => {
      tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5;
      if (!raf) raf = requestAnimationFrame(step);
    }, { passive: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add();
})();
/* ---------- Build 21b: glass ----------
   Black grounds are dark glass: two curved glass sheets come down the sides and curl in toward the
   foot, each with a sharp specular rim and a second reflection line (pre-rendered, white light on
   alpha). Every few seconds a shine runs across the glass: a soft window that slides over a
   brighter copy of the rims. The sheets breathe very slightly. Transform and opacity only. */
(() => {
  const add = () => document.querySelectorAll('.hero, .page-hero, .enquire').forEach(host => {
    if (host.querySelector(':scope > .chart')) return;
    const c = document.createElement('div'); c.className = 'chart glass'; c.setAttribute('aria-hidden', 'true');
    c.innerHTML = '<i class="gl-base"></i><i class="gl-rim"></i><span class="gl-shine"><i class="gl-spec"></i></span><span class="gl-shine b"><i class="gl-spec"></i></span>';
    host.prepend(c);
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add();
  // decode the large glass pictures ahead of time, so showing the glass later doesn't stall a frame
  addEventListener('load', () => setTimeout(() => {
    const wide = matchMedia('(min-aspect-ratio: 4/5)').matches;
    (wide ? ['wide', 'page'] : ['tall']).forEach(n => ['-c', '-spec', '-glowc'].forEach(k => {
      const im = new Image(); im.src = `assets/img/glass-${n}${k}.webp`; if (im.decode) im.decode().catch(() => {});
    }));
  }, 300));
})();


/* Build 21e: headlight buttons. Each button carries a lamp: on hover (and once when a key button
   scrolls into view) a bright lens line switches on at its right edge and a soft cone of light
   fans out ahead of it, like a vehicle's headlight. Transform and opacity only. */
(() => {
  const add = () => {
    const btns = document.querySelectorAll('.btn');
    btns.forEach(b => {
      if (b.querySelector(':scope > .beam')) return;
      const i = document.createElement('i'); i.className = 'beam'; i.setAttribute('aria-hidden', 'true');
      b.appendChild(i);
    });
    if (!('IntersectionObserver' in window) || (window.STRIDE && window.STRIDE.reduced)) return;
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const b = e.target, doc = document.documentElement;
      const go = () => { if (doc.classList.contains('has-preloader') || doc.classList.contains('is-loading')) return setTimeout(go, 250);
        setTimeout(() => { b.classList.add('lit'); setTimeout(() => b.classList.remove('lit'), 2200); }, 700); };
      go();
    }), { threshold: 1, rootMargin: '0px 0px -12% 0px' });
    document.querySelectorAll('main .btn:not(.small)').forEach(b => io.observe(b));
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add();
})();
