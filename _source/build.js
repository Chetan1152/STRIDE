/* Builds the static STRIDE site into ../stride-site. Run: node build.js */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const OUT = process.env.STRIDE_OUT || path.join(__dirname, '..');
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(OUT, 'assets/js/data.js'), 'utf8'), ctx);
const DIVS = ctx.window.STRIDE_DATA.divisions;
const bySlug = Object.fromEntries(DIVS.map(d => [d.slug, d]));

const PHOTOS = {
  'import-export': 'ship-wake', 'logistics-transportation': 'truck-motion', 'supply-chain': 'ship-top', 'e-commerce': 'road-dusk',
  'strategic-consulting': 'plane-sky', 'partnerships-training': 'plane-under', 'career-consulting': 'plane-sky'
};
const CONTACT = { email: 'contact@strideglobal.com', city: 'Maharashtra, India' };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const icon = (d, sw = 1.6) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const ARROW = icon('M5 12h14M13 6l6 6-6 6', 1.8);
const CHECK = icon('M5 12.5l4.5 4.5L19 7.5', 2.2);
const CHEV = icon('M6 9l6 6 6-6', 2);
const MARK = c => require('./lineart.js').mark(c);


/* Vector plane: UpFrama's supplied jet (SVG Repo, "jet plane part 3"), redrawn on the outline of the
   plane in the opening film (traced frame), so the two line up exactly when the film dissolves into it.
   Keeps the jet's style: clean cream body, sky wing stripe, windscreen band, blue engines.
   Box 400 x 420: nose y 6, tail y 416, centre x 200. */
const PLANE = cls => `<svg class="vplane ${cls}" viewBox="0 0 400 420" aria-hidden="true">${require('./lineart.js').VPLANE}</svg>`;

function head({ title, desc, prefix, preloader }) {
  return `<!doctype html>
<html lang="en" class="is-loading">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#D3E7F4">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<link rel="icon" href="${prefix}assets/img/logo-mark.svg" type="image/svg+xml">
<link rel="preload" href="${prefix}assets/fonts/archivo-var-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500&family=IBM+Plex+Mono:wght@400;500&display=swap">
<link rel="stylesheet" href="${prefix}assets/css/site.css">
<script>document.documentElement.classList.add('js');</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${preloader ? `<script>try{if(!sessionStorage.getItem('stride-pl')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('has-preloader')}catch(e){}</script>
<div class="loader" aria-hidden="true"><div class="ld-sky"></div><video class="ld-vid" muted playsinline preload="none" poster="${prefix}assets/video/intro-poster.jpg"><source src="${prefix}assets/video/intro-av1.mp4" type='video/mp4; codecs="av01.0.08M.08"'><source src="${prefix}assets/video/intro.mp4" type="video/mp4"></video><div class="ld-shade"></div><img class="ld-cloud cl-back" src="${prefix}assets/img/cloud-back.webp" alt="" decoding="async"><div class="ld-trail"></div><div class="vplane ld-plane"><img class="lp-film" src="${prefix}assets/img/plane-film.webp" alt="" width="400" height="420" decoding="async"><img class="lp-flat" src="${prefix}assets/img/plane-flat.webp" alt="" width="400" height="420" decoding="async"></div><img class="ld-cloud cl-front" src="${prefix}assets/img/cloud-front.webp" alt="" decoding="async"><svg class="ld-type" aria-hidden="true"></svg><p class="ld-tag ld-tag-a">Seven sectors.</p><p class="ld-tag ld-tag-b">One standard.</p><div class="ld-bar"><i></i></div><div class="ld-meta"><span>Global Corporation, Pune</span><span class="ld-n">000</span></div></div>
<script>try{if(document.documentElement.classList.contains('has-preloader')){var v=document.querySelector('.ld-vid');v.preload='auto';v.load()}}catch(e){}</script>` : ''}
<div class="curtain" aria-hidden="true"><div class="cv-sky"></div>${PLANE('cv-plane')}<div class="haul" aria-hidden="true"><div class="hl-box"><i class="hl-ribs"></i><i class="hl-rail hl-rail-t"></i><i class="hl-rail hl-rail-b"></i><b class="hl-cast" style="left:0;top:0"></b><b class="hl-cast" style="right:0;top:0"></b><b class="hl-cast" style="left:0;bottom:0"></b><b class="hl-cast" style="right:0;bottom:0"></b><span class="hl-id">STRU 260701 <em>7</em></span><span class="hl-type">45G1</span><span class="hl-name">STRIDE</span><span class="hl-max">MAX GROSS 30,480 KG<br>TARE 3,750 KG<br>NET 26,730 KG</span><div class="hl-hoist"><i class="hl-cable"></i><i class="hl-cable"></i><i class="hl-cable"></i><i class="hl-cable"></i><b class="hl-spreader"></b></div></div></div></div><script>try{var hk=sessionStorage.getItem('stride-haul');if(hk){document.documentElement.classList.add('haul-in');document.querySelector('.curtain .haul').dataset.kind=hk}}catch(e){}</script>`;
}

function header(prefix, current) {
  const mega = DIVS.map(d => `<a href="${prefix}divisions.html#${d.slug}"><small>${d.n}</small><span><b>${esc(d.title)}</b><span>${esc(d.tag)}</span></span></a>`).join('');
  const cur = k => current === k ? ' aria-current="page"' : '';
  return `
<header class="site-header">
  <div class="wrap">
    <a class="brand" href="${prefix}index.html" aria-label="STRIDE Global Corporation home">
      ${MARK('mark')}<span class="bt"><b>STRIDE</b><small>Global Corporation</small></span>
    </a>
    <nav class="nav" aria-label="Main">
      <a href="${prefix}index.html#about">About</a>
      <div class="has-mega">
        <button type="button" aria-expanded="false" aria-haspopup="true"${current === 'divisions' ? ' aria-current="page"' : ''}>Divisions ${CHEV}</button>
        <div class="mega">${mega}<a class="all" href="${prefix}divisions.html">All seven divisions on one page ${ARROW}</a></div>
      </div>
      <a href="${prefix}contact.html#careers">Careers</a>
      <a href="${prefix}contact.html"${cur('contact')}>Contact</a>
    </nav>
    <div class="header-cta">
      <a class="btn small" href="${prefix}contact.html"><span>Partner with us</span></a>
      <button class="menu-btn" type="button" aria-label="Menu" aria-expanded="false"><span></span><span></span></button>
    </div>
  </div>
</header>
<div class="mobile-menu">
  <nav aria-label="Mobile">
    <a href="${prefix}index.html">Home</a>
    <a href="${prefix}index.html#about">About</a>
    <a href="${prefix}divisions.html">Divisions</a>
    <a href="${prefix}contact.html#careers">Careers</a>
    <a href="${prefix}contact.html">Contact</a>
  </nav>
  <div class="mm-divs">${DIVS.map(d => `<a href="${prefix}divisions.html#${d.slug}"><small>${d.n}</small>${esc(d.title)}</a>`).join('')}</div>
</div>`;
}

function enquiry(prefix, division) {
  const opts = DIVS.map(d => `<option value="${esc(d.title)}" data-slug="${d.slug}" data-scopes="${esc(JSON.stringify(d.scopes))}">${esc(d.title)}</option>`).join('');
  const d = division ? bySlug[division] : null;
  return `
<section class="enquire section" id="contact" data-theme="dark">
  <div class="wrap enq-grid">
    <div>
      <span class="eyebrow" data-reveal>(Contact) Partner with us</span>
      <h2 data-split>${d ? `Talk to the ${esc(d.title)} team.` : 'Ready to move forward with STRIDE?'}</h2>
      <p class="lead" data-reveal style="margin-top:24px">${d ? 'Tell us what you need. A specialist from this division will reply, and bring in sister divisions when your project needs them.' : 'Send your export quote, freight estimate, training brief or career enquiry straight to the right division desk. We reply within 24 hours.'}</p>
      <div class="contact-lines" data-reveal-group>
        <a href="mailto:${CONTACT.email}" data-reveal><small>Email</small><span class="link-u">${CONTACT.email}</span></a>
        <div data-reveal><small>Head office</small><span>${CONTACT.city}</span></div>
      </div>
    </div>
    <form class="form" novalidate data-reveal${d ? ` data-division="${esc(d.title)}"` : ''} data-mailto="${CONTACT.email}">
      <div class="form-row">
        <div class="field"><input id="f-name" name="name" type="text" autocomplete="name" required><label for="f-name">Full name</label><div class="msg">Please enter your name.</div></div>
        <div class="field"><input id="f-email" name="email" type="email" autocomplete="email" required><label for="f-email">Work email</label><div class="msg">Please enter a valid email.</div></div>
      </div>
      <div class="field"><input id="f-company" name="company" type="text" autocomplete="organization"><label for="f-company">Organisation / role (optional)</label></div>
      <div class="form-row">
        <div class="field select"><select id="f-div" name="division" required><option value="" disabled selected hidden></option>${opts}<option value="Not sure yet">Not sure yet</option></select><label for="f-div">Division</label><div class="msg">Please choose a division.</div></div>
        <div class="field select"><select id="f-focus" name="focus" disabled><option value="" selected hidden></option></select><label for="f-focus">Enquiry focus</label></div>
      </div>
      <div class="field"><textarea id="f-msg" name="message" required></textarea><label for="f-msg">Requirement brief</label><div class="msg">Please tell us a little about your needs.</div></div>
      <button class="btn light" type="submit"><span>Send to the division desk</span>${ARROW.replace('<svg', '<svg class="arr"')}</button>
      <p class="note">Your details are only used to answer your enquiry.</p>
      <div class="form-done" role="status">${icon('M12 3a9 9 0 100 18 9 9 0 000-18M8 12.5l3 3 5-6', 1.5)}<h3>Thank you.</h3><p>Your enquiry is on its way. The right STRIDE team will be in touch shortly.</p></div>
    </form>
  </div>
</section>`;
}

function footer(prefix) {
  return `
<footer class="footer" data-theme="dark">
  <div class="wrap">
    <div class="foot-grid">
      <div class="about">
        <a class="brand" href="${prefix}index.html">${MARK('mark')}<span class="bt"><b>STRIDE</b><small>Global Corporation</small></span></a>
        <p>Seven specialised divisions united by precision, resilient trade execution and boardroom clarity. Headquartered in Maharashtra, India.</p>
      </div>
      <div><h4>Divisions</h4><ul>${DIVS.slice(0, 4).map(d => `<li><a class="link-u" href="${prefix}divisions.html#${d.slug}">${esc(d.title)}</a></li>`).join('')}</ul></div>
      <div><h4>&nbsp;</h4><ul>${DIVS.slice(4).map(d => `<li><a class="link-u" href="${prefix}divisions.html#${d.slug}">${esc(d.title)}</a></li>`).join('')}</ul></div>
      <div><h4>Company</h4><ul>
        <li><a class="link-u" href="${prefix}index.html#about">About us</a></li>
        <li><a class="link-u" href="${prefix}index.html#founder">Leadership</a></li>
        <li><a class="link-u" href="${prefix}contact.html#careers">Careers</a></li>
        <li><a class="link-u" href="${prefix}contact.html">Contact</a></li>
        <li><a class="link-u" href="mailto:${CONTACT.email}">${CONTACT.email}</a></li>
      </ul></div>
    </div>
    <div class="foot-word" aria-hidden="true">STRIDE</div>
    <div class="foot-bottom">
      <span>&copy; <span data-year>2026</span> STRIDE Global Corporation. All rights reserved.</span>
      <nav><a class="link-u" href="${prefix}legal.html#privacy">Privacy Policy</a><a class="link-u" href="${prefix}legal.html#terms">Terms of Use</a><a class="link-u" href="${prefix}legal.html#compliance">Trade Compliance</a></nav>
    </div>
  </div>
</footer>`;
}

function scripts(prefix, extra = []) {
  const base = ['assets/vendor/gsap.min.js', 'assets/vendor/ScrollTrigger.min.js', 'assets/vendor/SplitText.min.js', 'assets/vendor/lenis.min.js'];
  return [...base, ...extra, 'assets/js/main.js', 'assets/js/depth.js'].map(s => `<script src="${prefix}${s}" defer></script>`).join('\n') + '\n</body>\n</html>\n';
}

function page({ file, title, desc, current, body, extra, prefix = '' }) {
  const html = head({ title, desc, prefix, preloader: file === 'index.html' }) + header(prefix, current) + `\n<main id="main">${body}</main>` + footer(prefix) + '\n' + scripts(prefix, extra);
  const out = path.join(OUT, file);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  console.log('wrote', file);
}

module.exports = { PHOTOS, MARK, page, enquiry, icon, esc, ARROW, CHECK, DIVS, bySlug, CONTACT, dl: s => `divisions.html#${s}` };
if (require.main === module) {
  require('./pages/home.js');
  require('./pages/divisions.js');
  require('./pages/other.js');
}

/* Old page addresses now point at the merged pages, so earlier links keep working. */
if (require.main === module) {
  const stub = (file, to) => {
    const out = path.join(OUT, file);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>STRIDE Global Corporation</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=${to}"><link rel="canonical" href="${to}"></head><body><a href="${to}">This page has moved.</a></body></html>\n`);
  };
  stub('about.html', 'index.html#about');
  stub('privacy.html', 'legal.html#privacy');
  stub('terms.html', 'legal.html#terms');
  DIVS.forEach(d => stub(`divisions/${d.slug}.html`, `../divisions.html#${d.slug}`));
}
