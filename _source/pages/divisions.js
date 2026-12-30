const { page, enquiry, icon, esc, ARROW, DIVS, PHOTOS } = require('../build.js');
const A = ARROW.replace('<svg', '<svg class="arr"');

const BRIEFS = [
  ['Import & Export', 'Navigating GCC fresh produce and moringa import standards', 'Phytosanitary documents, moisture grading and buyer qualification for exporters shipping from Maharashtra into Dubai, Abu Dhabi and Doha.'],
  ['Logistics', 'Farm-to-port cold-chain integrity: preventing transit loss', 'How pre-cooling, reefer humidity settings and well-timed inland trucking protect perishable shelf life across ocean and air corridors.'],
  ['Supply Chain', 'Designing four-tier supply chains with no single point of failure', 'Why mid-market exporters are moving from single-vendor dependency to multi-node backup networks with planned re-routing.'],
  ['E-commerce', 'Scaling Indian botanical wellness brands into global D2C', 'Turning origin authenticity into premium packaging, product storytelling and high-margin regional wholesale channels.'],
  ['Strategic Consulting', 'Market-entry playbooks for multi-sector founders', 'How to sequence international expansion: prove fast-moving product corridors first, then commit heavy fixed capital.'],
  ['Career Consulting', 'Building an executive career across global trade and operations', 'The positioning shifts, commercial metrics and stories that move mid-career managers into regional leadership.']
];

const sector = (d, i) => `
<section class="sector" id="${d.slug}" data-theme="light" aria-labelledby="h-${d.slug}">
  <div class="wrap sector-grid">
    <div class="sector-head">
      <span class="mono">Division ${d.n} / 07 &middot; ${d.group === 'trade' ? 'Trade &amp; operations' : 'Advisory &amp; talent'}</span>
      <h2 id="h-${d.slug}" data-split>${esc(d.title)}</h2>
      <p class="tagline" data-reveal>${esc(d.tag)}</p>
      <p class="body" data-reveal>${esc(d.overview)}</p>
      <a class="btn" href="contact.html?division=${d.slug}#contact" data-reveal><span>${esc(d.cta)}</span>${A}</a>
      <div class="sector-ic" aria-hidden="true">${icon(d.icon, .5)}</div>
    </div>
    <div class="sector-body">
      <h3 class="mono sub">Capabilities</h3>
      <ol class="caps" data-reveal-group>${d.caps.map((c, k) => `<li data-reveal><span class="mono">0${k + 1}</span>${esc(c)}</li>`).join('')}</ol>
      <h3 class="mono sub">${esc(d.explore.title)}</h3>
      <div class="xp" data-reveal>
        <div class="xp-tabs" role="tablist" aria-label="${esc(d.explore.title)}">${d.explore.options.map((o, k) => `<button type="button" role="tab" id="xp-${d.slug}-${k}" aria-selected="${k === 0}" aria-controls="xpp-${d.slug}" data-info="${esc(o[1])}">${esc(o[0])}</button>`).join('')}</div>
        <p class="xp-panel" id="xpp-${d.slug}" role="tabpanel" aria-labelledby="xp-${d.slug}-0" aria-live="polite">${esc(d.explore.options[0][1])}</p>
      </div>
      <h3 class="mono sub">Questions</h3>
      <div class="faq-list" data-reveal-group>
        ${d.faqs.map((f, k) => `<div class="faq-item" data-reveal><button type="button" aria-expanded="false" aria-controls="fq-${d.slug}-${k}"><span>${esc(f[0])}</span><span class="pm" aria-hidden="true"></span></button><div class="ans" id="fq-${d.slug}-${k}"><p>${esc(f[1])}</p></div></div>`).join('')}
      </div>
    </div>
  </div>
</section>`;

const band = slug => `<div class="photo-band" data-theme="dark"><div class="pb-in"><img src="assets/img/photos/${PHOTOS[slug]}.webp" alt="" loading="lazy"></div></div>`;

const body = `
<section class="page-hero" data-theme="dark">
  <div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb" data-reveal><a href="index.html">Home</a><span>/</span><span aria-current="page">Divisions</span></nav>
    <div class="ph-simple">
      <span class="eyebrow" data-reveal>Sectors directory</span>
      <h1 data-split>Seven specialised business divisions.</h1>
      <p class="lead" data-reveal>Four divisions move goods and build commerce. Three advise leaders, train teams and shape careers. Pick one, or let us combine them for you.</p>
    </div>
  </div>
</section>

<nav class="sec-nav" aria-label="Divisions">
  <div class="wrap">
    <div class="sn-groups"><span class="mono">Trade &amp; operations</span><span class="mono">Advisory &amp; talent</span></div>
    <div class="sn-links">${DIVS.map(d => `<a href="#${d.slug}" data-group="${d.group}"><small>${d.n}</small>${esc(d.short)}</a>`).join('')}</div>
  </div>
</nav>

${DIVS.slice(0, 4).map(sector).join('')}
${band('ship-top')}
${DIVS.slice(4).map(sector).join('')}

<section class="briefs section" id="insights" data-theme="light">
  <div class="wrap">
    <div class="sec-head split">
      <div><span class="eyebrow" data-reveal>Insights</span><h2 data-split>Trade briefs from the divisions.</h2></div>
      <div><p class="lead" data-reveal>Short notes on the questions our clients ask most. Full briefs and the corporate profile, export catalogue and training syllabus are available on request.</p></div>
    </div>
    <div class="brief-grid" data-reveal-group>
      ${BRIEFS.map(b => `<article class="brief" data-reveal><span class="mono">${esc(b[0])}</span><h3>${esc(b[1])}</h3><p>${esc(b[2])}</p></article>`).join('')}
    </div>
  </div>
</section>
${enquiry('')}`;

page({
  file: 'divisions.html',
  title: 'Divisions | STRIDE Global Corporation',
  desc: 'Seven specialised divisions: Import & Export, Logistics & Transportation, Supply Chain Management, E-commerce & Digital Retail, Strategic Consulting, Corporate Partnerships & Training, and Career Counselling & Consulting.',
  current: 'divisions',
  body
});
