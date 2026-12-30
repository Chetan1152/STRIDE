/* STRIDE — canvas visuals: hero globe, starfield, corridor map */
(function () {
  'use strict';
  const RAD = Math.PI / 180;
  const DOTS = window.LAND_DOTS || [];
  const HQ = { name: 'Pune', lon: 73.86, lat: 18.52 };
  const CITIES = [
    { name: 'Dubai', lon: 55.27, lat: 25.2, tag: 'Middle East' },
    { name: 'Riyadh', lon: 46.7, lat: 24.7 },
    { name: 'Doha', lon: 51.53, lat: 25.29 },
    { name: 'Singapore', lon: 103.82, lat: 1.35, tag: 'Southeast Asia' },
    { name: 'Kuala Lumpur', lon: 101.69, lat: 3.14 },
    { name: 'Jakarta', lon: 106.85, lat: -6.2 },
    { name: 'Ho Chi Minh City', lon: 106.66, lat: 10.76 },
    { name: 'London', lon: -0.12, lat: 51.5, tag: 'Europe' },
    { name: 'Rotterdam', lon: 4.48, lat: 51.92 },
    { name: 'Frankfurt', lon: 8.68, lat: 50.11 }
  ];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // tiny vehicle glyphs drawn along routes, pointing along +x
  function glyph(ctx, x, y, ang, kind, sc, col) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(sc, sc); ctx.fillStyle = col;
    ctx.beginPath();
    if (kind === 'ship') {
      ctx.moveTo(-7, -2); ctx.lineTo(6, -2); ctx.lineTo(8, 0); ctx.lineTo(6, 2.6); ctx.lineTo(-6, 2.6); ctx.closePath(); ctx.fill();
      ctx.fillRect(-5, -5, 3, 3); ctx.fillRect(-1, -4.5, 6, 2.5);
    } else {
      ctx.moveTo(8, 0); ctx.lineTo(5, -1.3); ctx.lineTo(-6, -1.3); ctx.lineTo(-7, 0); ctx.lineTo(-6, 1.3); ctx.lineTo(5, 1.3); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(-2.5, -7); ctx.lineTo(-4.5, -7); ctx.lineTo(-2, 0); ctx.lineTo(-4.5, 7); ctx.lineTo(-2.5, 7); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(-7.5, -3.5); ctx.lineTo(-8.5, -3.5); ctx.lineTo(-7.5, 0); ctx.lineTo(-8.5, 3.5); ctx.lineTo(-7.5, 3.5); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  function vec(lon, lat) {
    const a = lon * RAD, b = lat * RAD;
    return [Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a), Math.sin(b)];
  }
  function slerp(p, q, t) {
    const d = Math.acos(Math.min(1, Math.max(-1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2])));
    if (d < 1e-6) return p.slice();
    const s = Math.sin(d), a = Math.sin((1 - t) * d) / s, b = Math.sin(t * d) / s;
    return [p[0] * a + q[0] * b, p[1] * a + q[1] * b, p[2] * a + q[2] * b];
  }
  function fitCanvas(c) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = c.getBoundingClientRect();
    c.width = Math.max(1, Math.round(r.width * dpr));
    c.height = Math.max(1, Math.round(r.height * dpr));
    return { w: r.width, h: r.height, dpr };
  }

  /* ---------------- Globe ---------------- */
  function Globe(canvas, opts) {
    opts = opts || {};
    const ctx = canvas.getContext('2d');
    let size = fitCanvas(canvas);
    let lon0 = 62, lat0 = 16, mx = 0, my = 0, tmx = 0, tmy = 0;
    let visible = true, raf = 0, t0 = performance.now();
    const tags = opts.tags || {};
    const hqV = vec(HQ.lon, HQ.lat);
    const routes = CITIES.map((c, i) => ({ c, v: vec(c.lon, c.lat), delay: i * 0.37, dur: 2.6 + (i % 3) * 0.5 }));

    function project(v, r) {
      // rotate world vector into view space (center lon0/lat0)
      const lon = Math.atan2(v[1], v[0]), lat = Math.asin(Math.max(-1, Math.min(1, v[2] / (Math.hypot(v[0], v[1], v[2]) || 1))));
      const dl = lon - lon0 * RAD, la0 = lat0 * RAD;
      const cl = Math.cos(lat);
      const x = cl * Math.sin(dl);
      const y = Math.cos(la0) * Math.sin(lat) - Math.sin(la0) * cl * Math.cos(dl);
      const z = Math.sin(la0) * Math.sin(lat) + Math.cos(la0) * cl * Math.cos(dl);
      return [x * r, y * r, z * r];
    }

    function draw(now) {
      const t = (now - t0) / 1000;
      const { w, h, dpr } = size;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      mx += (tmx - mx) * 0.05; my += (tmy - my) * 0.05;
      lon0 = 64 + (reduced ? 0 : Math.sin(t * 0.09) * 14) + mx * 10;
      lat0 = 16 + my * 6;
      const R = Math.min(w, h) * 0.41, cx = w / 2, cy = h / 2;

      // atmosphere rim
      const g = ctx.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.16);
      g.addColorStop(0, 'rgba(70,130,230,0.0)');
      g.addColorStop(0.35, 'rgba(70,130,230,0.16)');
      g.addColorStop(1, 'rgba(70,130,230,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.16, 0, Math.PI * 2); ctx.fill();

      // graticule (subtle)
      ctx.strokeStyle = 'rgba(163,173,191,0.07)'; ctx.lineWidth = 1;
      for (let lo = -180; lo < 180; lo += 30) {
        ctx.beginPath(); let pen = false;
        for (let la = -80; la <= 80; la += 4) {
          const p = project(vec(lo, la), 1);
          if (p[2] > 0) { const X = cx + p[0] * R, Y = cy - p[1] * R; pen ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); pen = true; } else pen = false;
        }
        ctx.stroke();
      }

      // land dots
      const ds = Math.max(1, R / 260);
      for (let i = 0; i < DOTS.length; i++) {
        const d = DOTS[i];
        const p = project(vec(d[0], d[1]), 1);
        if (p[2] <= 0.02) continue;
        const a = 0.18 + p[2] * 0.62;
        const nearHQ = Math.abs(d[0] - HQ.lon) < 14 && Math.abs(d[1] - HQ.lat) < 14;
        ctx.fillStyle = nearHQ ? `rgba(240,200,120,${a})` : `rgba(196,210,235,${a * 0.75})`;
        ctx.fillRect(cx + p[0] * R - ds / 2, cy - p[1] * R - ds / 2, ds * 1.15, ds * 1.15);
      }

      // routes
      const hq = project(hqV, 1);
      routes.forEach(rt => {
        const N = 48, pts = [];
        const dist = Math.acos(Math.min(1, hqV[0] * rt.v[0] + hqV[1] * rt.v[1] + hqV[2] * rt.v[2]));
        for (let k = 0; k <= N; k++) {
          const s = k / N, v = slerp(hqV, rt.v, s), lift = 1 + Math.sin(Math.PI * s) * dist * 0.22;
          const p = project(v, lift);
          pts.push([cx + p[0] * R, cy - p[1] * R, p[2] > 0 || (p[0] * p[0] + p[1] * p[1]) > 1]);
        }
        // faint full path
        ctx.lineWidth = 1.1; ctx.strokeStyle = 'rgba(212,168,75,0.28)';
        ctx.beginPath();
        let pen = false;
        pts.forEach(q => { if (q[2]) { pen ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); pen = true; } else pen = false; });
        ctx.stroke();
        // comet
        const cyc = ((t - rt.delay) / rt.dur) % 1.5;
        if (!reduced && cyc > 0 && cyc < 1.15) {
          const head = Math.min(1, cyc), tail = Math.max(0, head - 0.28);
          const i0 = Math.floor(tail * N), i1 = Math.floor(head * N);
          for (let k = i0; k < i1; k++) {
            const a = pts[k], b = pts[k + 1];
            if (!a[2] || !b[2]) continue;
            const f = (k - i0) / Math.max(1, i1 - i0);
            ctx.strokeStyle = `rgba(240,200,120,${0.15 + f * 0.85})`; ctx.lineWidth = 1 + f * 1.6;
            ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
          }
          if (head < 1 && pts[i1] && pts[i1][2] && i1 > 0) {
            const a0 = pts[i1 - 1], a1 = pts[i1];
            glyph(ctx, a1[0], a1[1], Math.atan2(a1[1] - a0[1], a1[0] - a0[0]), 'plane', Math.max(1.1, R / 230), '#FFE3A3');
          }
          if (cyc >= 1 && cyc < 1.15) {
            const e = pts[N]; if (e[2]) {
              const k = (cyc - 1) / 0.15;
              ctx.strokeStyle = `rgba(53,214,196,${1 - k})`; ctx.lineWidth = 1.4;
              ctx.beginPath(); ctx.arc(e[0], e[1], 3 + k * 14, 0, Math.PI * 2); ctx.stroke();
            }
          }
        }
        // city dot
        const e = pts[N];
        if (e[2]) { ctx.fillStyle = 'rgba(53,214,196,0.9)'; ctx.beginPath(); ctx.arc(e[0], e[1], 2.2, 0, Math.PI * 2); ctx.fill(); }
        // tag positions
        if (rt.c.tag && tags[rt.c.tag]) place(tags[rt.c.tag], e[0], e[1], e[2]);
      });

      // HQ
      if (hq[2] > 0) {
        const X = cx + hq[0] * R, Y = cy - hq[1] * R;
        const pulse = reduced ? 0.5 : (t * 0.6) % 1;
        ctx.strokeStyle = `rgba(240,200,120,${1 - pulse})`; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(X, Y, 5 + pulse * 22, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#F0C878'; ctx.beginPath(); ctx.arc(X, Y, 4.5, 0, Math.PI * 2); ctx.fill();
        if (tags.HQ) place(tags.HQ, X, Y, true);
      }
      if (visible && !reduced) raf = requestAnimationFrame(draw);
    }
    function place(el, x, y, show) {
      el.style.left = (canvas.offsetLeft + x) + 'px';
      el.style.top = (canvas.offsetTop + y - 22) + 'px';
      el.dataset.vis = show ? '1' : '0';
    }
    function start() { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); }
    const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) start(); });
    io.observe(canvas);
    window.addEventListener('resize', () => { size = fitCanvas(canvas); if (reduced) start(); });
    window.addEventListener('pointermove', e => { tmx = (e.clientX / innerWidth - 0.5) * 2; tmy = (e.clientY / innerHeight - 0.5) * 2; }, { passive: true });
    start();
    return { start };
  }

  /* ---------------- Stars ---------------- */
  function Stars(canvas) {
    const ctx = canvas.getContext('2d');
    function paint() {
      const { w, h, dpr } = fitCanvas(canvas);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const n = Math.round(w * h / 5200);
      for (let i = 0; i < n; i++) {
        const r = rnd() * 1.1 + 0.2, a = rnd() * 0.6 + 0.1;
        ctx.fillStyle = `rgba(230,235,255,${a})`;
        ctx.beginPath(); ctx.arc(rnd() * w, rnd() * h, r, 0, Math.PI * 2); ctx.fill();
      }
    }
    paint(); window.addEventListener('resize', paint);
  }

  /* ---------------- Corridor map ---------------- */
  const BOX = { lon0: -15, lon1: 145, lat0: -15, lat1: 65 };
  const REGIONS = {
    'south-asia': [60, 98, 5, 37],
    'southeast-asia': [92, 142, -11, 24],
    'middle-east': [34, 60, 12, 38],
    'europe': [-12, 40, 35, 65]
  };
  function CorridorMap(canvas, opts) {
    const ctx = canvas.getContext('2d');
    let size = fitCanvas(canvas), progress = reduced ? 1 : 0, active = null, raf = 0, visible = false;
    const pts = DOTS.filter(d => d[0] >= BOX.lon0 && d[0] <= BOX.lon1 && d[1] >= BOX.lat0 && d[1] <= BOX.lat1);
    const toXY = (lon, lat) => [(lon - BOX.lon0) / (BOX.lon1 - BOX.lon0) * size.w, (BOX.lat1 - lat) / (BOX.lat1 - BOX.lat0) * size.h];
    const inR = (d, r) => d[0] >= r[0] && d[0] <= r[1] && d[1] >= r[2] && d[1] <= r[3];
    const targets = CITIES.filter(c => c.lon >= BOX.lon0);
    function draw(now) {
      const { w, h, dpr } = size, t = now / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const r = Math.max(1.1, w / 520);
      for (const d of pts) {
        let region = null;
        for (const k in REGIONS) if (inR(d, REGIONS[k])) { region = k; break; }
        const [x, y] = toXY(d[0], d[1]);
        let col = 'rgba(163,173,191,0.28)';
        if (region) col = (active === region) ? 'rgba(240,200,120,0.95)' : 'rgba(212,168,75,0.45)';
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
      const [hx, hy] = toXY(HQ.lon, HQ.lat);
      targets.forEach((c, i) => {
        const [tx, ty] = toXY(c.lon, c.lat);
        const mxp = (hx + tx) / 2, myp = Math.max(10, Math.min(hy, ty) - Math.hypot(tx - hx, ty - hy) * 0.32);
        const p = Math.max(0, Math.min(1, progress * 1.6 - i * 0.06));
        if (p <= 0) return;
        ctx.strokeStyle = 'rgba(212,168,75,0.75)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(hx, hy);
        const N = 40;
        for (let k = 1; k <= Math.round(N * p); k++) {
          const s = k / N, a = (1 - s) * (1 - s), b = 2 * (1 - s) * s, cc = s * s;
          ctx.lineTo(a * hx + b * mxp + cc * tx, a * hy + b * myp + cc * ty);
        }
        ctx.stroke();
        if (p >= 1) {
          ctx.fillStyle = '#35D6C4'; ctx.beginPath(); ctx.arc(tx, ty, 3, 0, Math.PI * 2); ctx.fill();
          if (!reduced) {
            // travelling light
            const s = ((t * (c.tag || i % 3 === 0 ? 0.16 : 0.09) + i * 0.13) % 1), a = (1 - s) * (1 - s), b = 2 * (1 - s) * s, cc = s * s;
            const px = a * hx + b * mxp + cc * tx, py = a * hy + b * myp + cc * ty;
            const dx = 2 * (1 - s) * (mxp - hx) + 2 * s * (tx - mxp), dy = 2 * (1 - s) * (myp - hy) + 2 * s * (ty - myp);
            const kind = (c.name === 'London' || c.name === 'Frankfurt' || c.name === 'Riyadh' || c.name === 'Ho Chi Minh City') ? 'plane' : 'ship';
            glyph(ctx, px, py, Math.atan2(dy, dx), kind, Math.max(1.2, w / 700), kind === 'plane' ? '#FFE3A3' : '#35D6C4');
          }
        }
      });
      const pulse = reduced ? .5 : (t * 0.6) % 1;
      ctx.strokeStyle = `rgba(240,200,120,${1 - pulse})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(hx, hy, 6 + pulse * 26, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#F0C878'; ctx.beginPath(); ctx.arc(hx, hy, 5.5, 0, Math.PI * 2); ctx.fill();
      if (opts && opts.hqEl) { opts.hqEl.style.left = hx + 'px'; opts.hqEl.style.top = hy + 'px'; }
      if (visible && !reduced) raf = requestAnimationFrame(draw);
    }
    function kick() { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); }
    new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) kick(); }).observe(canvas);
    window.addEventListener('resize', () => { size = fitCanvas(canvas); kick(); });
    kick();
    return {
      setProgress(p) { progress = p; if (reduced) kick(); },
      setActive(k) { active = k; kick(); }
    };
  }

  window.StrideViz = { Globe, Stars, CorridorMap };
})();
