const { page, enquiry, icon, esc, ARROW, DIVS, bySlug, PHOTOS } = require('../build.js');
const { heroScene, SCENES, truckSvg } = require('../lineart.js');
const { journey } = require('../journey.js');
const { doorLeaf, yard, topShip, topPlane } = require('../lineart-extra.js');
const A = ARROW.replace('<svg', '<svg class="arr"');

const PERSONAS = [
  { id: 'trader', tab: 'Importer or exporter', title: 'Buy and sell across borders, without the paperwork slowing you down.', text: 'From finding buyers to clearing customs and moving the cargo, we run the whole trade cycle with you.', recs: ['import-export', 'logistics-transportation', 'supply-chain'] },
  { id: 'brand', tab: 'Online brand', title: 'Take your store to customers in new countries.', text: 'We set up your storefronts, handle cross-border fulfilment and returns, and keep stock flowing behind the scenes.', recs: ['e-commerce', 'supply-chain', 'logistics-transportation'] },
  { id: 'leader', tab: 'Leadership team', title: 'Decide where to grow next, and build the operations to get there.', text: 'Market entry strategy, partnerships and a clear roadmap, backed by divisions that can execute it.', recs: ['strategic-consulting', 'partnerships-training', 'import-export'] },
  { id: 'org', tab: 'Company or institute', title: 'Build partnerships and teams ready for global business.', text: 'Strategic alliances and practical training programs in trade, logistics and supply chain.', recs: ['partnerships-training', 'strategic-consulting', 'career-consulting'] },
  { id: 'person', tab: 'Student or professional', title: 'Build a career in global trade and logistics.', text: 'Role mapping, skill roadmaps and interview preparation for the industries that move the world.', recs: ['career-consulting', 'partnerships-training'] }
];

const p0 = PERSONAS[0];

const STEPS = [
  { t: 'Discover', p: 'We learn your products, markets and goals before anything moves.', d: ['strategic-consulting'] },
  { t: 'Source & Ship', p: 'Trade, transport and supply chain planned as one route.', d: ['import-export', 'logistics-transportation', 'supply-chain'] },
  { t: 'Sell & Scale', p: 'E-commerce and partnerships open new customers and regions.', d: ['e-commerce', 'partnerships-training'] },
  { t: 'Advise & Train', p: 'Consulting and training keep your people and strategy sharp.', d: ['strategic-consulting', 'partnerships-training', 'career-consulting'] }
];

const VALUES = [
  ['Precision', 'Compliance-first execution across phytosanitary grading, reefer freight and commercial structuring.'],
  ['Reach', 'Active trade corridors linking India with the UAE, Sri Lanka, Qatar, Russia and the Philippines.'],
  ['Integrity', 'Transparent sourcing, auditable supply chains and long-term institutional partnerships.'],
  ['Momentum', 'Seven interlocking business units built to move goods, companies and careers forward.']
];

const REGIONS = [
  ['uae', 'Phase 1 / Flagship', 'UAE', 'Dubai and Abu Dhabi. Air and ocean reefer shipments for moringa, bananas and onions.'],
  ['sri-lanka', 'Phase 1', 'Sri Lanka', 'A high-frequency sea lane from western Indian ports for fresh produce and moringa.'],
  ['qatar', 'Phase 1', 'Qatar', 'A direct Doha corridor for hospitality, retail and wholesale food-grade demand.'],
  ['russia', 'Phase 2', 'Russia', 'Containerised Nashik grapes, processed moringa and specialty agri-commodities.'],
  ['philippines', 'Phase 2', 'Philippines', 'An expansion corridor for processed moringa and specialty produce.']
];

const FAQ = [
  ['What does STRIDE Global Corporation do?', 'STRIDE runs seven divisions: Import & Export, Logistics & Transportation, Supply Chain Management, E-commerce & Digital Retail, Strategic Consulting, Corporate Partnerships & Training, and Career Counselling & Consulting. Together they move goods, companies and careers across borders.'],
  ['Which markets do you export to?', 'Our priority corridors run from Maharashtra, India to the UAE (Dubai and Abu Dhabi), Sri Lanka and Qatar, with Russia and the Philippines as phase 2 expansion markets.'],
  ['Which Incoterms do you support for international buyers?', 'We structure shipments under FOB, CIF and CFR terms, depending on destination port requirements and the buyer’s freight preferences.'],
  ['Do you offer training for teams and individuals?', 'Yes. Corporate Partnerships & Training runs workshops and trade-readiness programmes for companies. Career Counselling & Consulting offers 1-on-1 guidance for graduates, professionals and senior leaders.'],
  ['How quickly will I hear back?', 'Every enquiry is routed to the right division desk, and we aim to reply within 24 hours.']
];

const rec = slug => { const d = bySlug[slug]; return `<a class="rec" href="divisions.html#${d.slug}"><small>${d.n}</small><span><b>${esc(d.title)}</b><span>${esc(d.tag)}</span></span>${A}</a>`; };

const ROUTE_PH = { sea: ['ship-wake', 'Container ship under way'], road: ['truck-motion', 'Truck on a highway'], air: ['plane-under', 'Aircraft on approach'] };
const ROUTE = [
  ['road', 'Road', 'From the factory gate.', 'Trusted transporters for inland legs, from factory gate to rail yard, port and customer.', 'logistics-transportation'],
  ['rail', 'Rail', 'Heavy and steady.', 'Cost-efficient inland corridors for heavy and high-volume cargo, straight to the quay.', 'supply-chain'],
  ['sea', 'Sea freight', 'Port to port.', 'Full and part container loads through India\'s ports, booked and tracked for you.', 'logistics-transportation'],
  ['air', 'Air cargo', 'When speed matters.', 'Time-critical shipments moved by air, loaded straight from the quay.', 'import-export'],
  ['mile', 'Last mile', 'To the door.', 'Unpacked at our depot and delivered to stores, warehouses and online customers.', 'e-commerce']
];

const face = (cls, w, h) => `<div class="f ${cls}" style="width:${w}px;height:${h}px"></div>`;
const ctr = i => `<div class="ctr c${i}">${face('fr', 420, 110)}${face('bk', 420, 110)}${face('lt end', 110, 110)}${face('rt end', 110, 110)}${face('tp', 420, 110)}${face('bt', 420, 110)}</div>`;

const DOORS = `
<section class="doors-sec" data-theme="light" aria-label="Open the door to new markets">
  <div class="doors-pin">
    <div class="inside">
      ${yard()}
      <div class="inside-copy">
        <span class="mono">One partner &middot; seven divisions &middot; every border</span>
        <h2 class="mega-t"><span class="l">Open the door</span><span class="l">to <em class="serif">new markets.</em></span></h2>
      </div>
    </div>
    <div class="cabin" aria-hidden="true">
      <svg class="walls" viewBox="0 0 1600 900" preserveAspectRatio="none"><g class="la ns">
        <path class="solid" d="M0 0H1600V900H0Z M260 130V800H1340V130Z" fill-rule="evenodd"/>
        <path d="M0 0L260 130M1600 0L1340 130M0 900L260 800M1600 900L1340 800"/>
        <path class="thin" d="${Array.from({ length: 11 }, (_, i) => { const y0 = i * 90, y1 = 130 + i * 67; return `M0 ${y0}L260 ${y1}M1600 ${y0}L1340 ${y1}`; }).join('')}"/>
        <path class="thin" d="${Array.from({ length: 15 }, (_, i) => { const x0 = i * 114.3, x1 = 260 + i * 77.1; return `M${x0} 900L${x1} 800`; }).join('')}"/>
      </g></svg>
      <div class="door dl">${doorLeaf('l')}</div><div class="door dr">${doorLeaf('r')}</div>
    </div>
    <span class="mono doors-hint">Scroll to open</span>
  </div>
</section>`;

const AIRSEA = `
<section class="airsea" data-theme="dark" aria-label="Air or sea freight">
  <div class="as-pin">
    <div class="as-water" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<i style="top:${4 + i * 7}%;--d:${(i % 4) * 30 + 30}px"></i>`).join('')}</div>
    <div class="as-or" aria-hidden="true">OR</div>
    <div class="as-ship" aria-hidden="true"><svg class="wake" viewBox="0 0 600 900" preserveAspectRatio="none"><g class="la"><path class="thin" d="M300 60L40 900M300 60L560 900M300 120L150 900M300 120L450 900"/></g></svg>${topShip()}</div>
    <div class="as-plane" aria-hidden="true"><div class="shadow">${topPlane()}</div>${topPlane()}</div>
    <div class="as-word aw-l"><b>Air</b><span class="mono">Freight &mdash; when speed matters</span></div>
    <div class="as-word aw-r"><b>Sea</b><span class="mono">Freight &mdash; when volume matters</span></div>
    <div class="as-foot wrap"><p>Find the right mode for every shipment, chosen for cost, speed and the cargo itself.</p><a class="link-arrow" href="divisions.html#logistics-transportation">Logistics &amp; Transportation ${A}</a></div>
  </div>
</section>`;

const STACK = `
<section class="stack-sec section" data-theme="dark">
  <div class="wrap stack-grid">
    <div class="stack-scene" aria-hidden="true">
      <div class="rig"><svg class="cable" viewBox="0 0 200 400" preserveAspectRatio="none"><g class="la ns"><path d="M100 0V300"/><path d="M100 300L20 400M100 300L180 400"/><circle cx="100" cy="300" r="9"/></g></svg>
        <div class="stack">${ctr(0)}${ctr(1)}${ctr(2)}</div></div>
      <div class="callout co1"><i></i><b>07</b><span class="mono">Divisions</span></div>
      <div class="callout co2"><i></i><b>04</b><span class="mono">Regions</span></div>
      <div class="callout co3"><i></i><b>01</b><span class="mono">Partner</span></div>
    </div>
    <div class="stack-copy">
      <span class="eyebrow" data-reveal>Ready when you are</span>
      <h2 class="serif-h" data-split>Built to move.<br><em>Ready to grow.</em></h2>
      <p class="lead" data-reveal>Shipping takes time. Decisions shouldn't. One conversation reaches all seven divisions of STRIDE.</p>
      <a class="btn light" href="#contact" data-reveal><span>Partner with us</span>${A}</a>
    </div>
  </div>
</section>`;

const EXPAND = `
<section class="ph-expand" data-theme="dark" aria-label="Cargo at sea">
  <div class="pe-frame"><img src="assets/img/photos/ship-wake.webp" alt="A loaded container ship cutting through open water"></div>
  <div class="pe-copy wrap">
    <span class="mono pe-tag">On the water &middot; every day</span>
    <h2 class="pe-h"><span class="l"><span>Cargo in motion,</span></span><span class="l"><span><em class="serif">handled end to end.</em></span></span></h2>
  </div>
</section>`;

const MODES = `
<section class="modes section" data-theme="light" aria-label="Sea, road and air">
  <div class="wrap">
    <div class="sec-head">
      <span class="eyebrow" data-reveal>(—) Sea, road and air</span>
      <h2 data-split>Three ways to move it.</h2>
    </div>
    <div class="modes-grid">
      ${[['ship-top', 'Sea freight', 'Full and part container loads, booked and tracked port to port.', 'A container ship seen from above'],
         ['truck-motion', 'Road transport', 'Trucking from the factory gate to the port and on to the customer.', 'A white truck on a highway'],
         ['plane-under', 'Air cargo', 'Time-critical shipments moved when speed matters most.', 'A cargo aircraft on approach']].map((m, i) => `
      <figure class="mode m${i}">
        <div class="mode-img"><img src="assets/img/photos/${m[0]}.webp" alt="${m[3]}" loading="lazy"></div>
        <figcaption><span class="mono">0${i + 1} &mdash; ${m[1]}</span><p>${m[2]}</p></figcaption>
      </figure>`).join('')}
    </div>
    <a class="link-arrow modes-link" href="divisions.html#logistics-transportation" data-reveal>Logistics &amp; Transportation ${A}</a>
  </div>
</section>`;

const BAND = `
<div class="photo-band home-band" data-theme="dark"><div class="pb-in"><img src="assets/img/photos/road-dusk.webp" alt="A cargo truck on an open highway at dusk" loading="lazy"></div>
  <p class="band-cap wrap"><span class="mono">Gate to port</span><span>Port to door.</span></p></div>`;

const marqueeItems = DIVS.map(d => `<span>${esc(d.title)}</span><i></i>`).join('');

const body = `
<div class="hero-track" data-theme="dark">
  <section class="hero" aria-label="Introduction">
    <div class="wrap hero-top">
      <span class="mono" data-hero>18&deg;31&prime;N &nbsp;73&deg;51&prime;E</span>
      <span class="mono" data-hero>Pune, India &nbsp;<span class="clock" data-clock>--:--</span> IST</span>
    </div>
    <div class="wrap hero-main">
      <h1 class="hero-title"><span class="l">Seven sectors.</span><span class="l">One standard.</span></h1>
      <div class="hero-side">
        <p data-hero>International trade, multi-modal logistics, resilient supply chains, digital commerce, consulting, training and career advice, united under one disciplined group.</p>
        <a class="btn light" href="divisions.html" data-hero><span>Explore the 7 divisions</span>${A}</a>
      </div>
    </div>
    <div class="hero-art">${heroScene()}</div>
    <div class="wrap hero-bar">
      <span class="mono" data-hero>(07) Divisions</span>
      <span class="mono" data-hero>Est. 2026</span>
      <span class="mono hide-s" data-hero>Maharashtra &rarr; UAE &middot; Sri Lanka &middot; Qatar &middot; Russia &middot; Philippines</span>
      <span class="mono scroll-cue" data-hero>Scroll <i></i></span>
    </div>
  </section>
</div>

<section class="intro sorter" data-theme="light" id="about">
  <a class="spin-badge" href="contact.html" aria-label="Partner with us">
    <svg viewBox="0 0 120 120" aria-hidden="true"><defs><path id="sb-c" d="M60 60m-44 0a44 44 0 1 1 88 0a44 44 0 1 1-88 0"/></defs><text><textPath href="#sb-c" textLength="272" lengthAdjust="spacing">Partner with us &#183; Partner with us &#183; </textPath></text></svg>
    <span><svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
  </a>
  <div class="so">
    <span class="so-eye">(01) About</span>
    <p class="so-text">Modern global commerce needs both physical execution and boardroom clarity. STRIDE connects origin products to international buyers, builds resilient freight corridors and equips companies and leaders to scale.</p>
    <a class="link-arrow so-link" href="#founder">Founder&rsquo;s desk <svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
    <ul class="so-facts"><li class="pc pc-1"><i class="pc-tape"></i><div class="pc-label"><span class="pc-top"><em>STRIDE</em><em>PNQ-07</em></span><b>07</b><span class="pc-txt">Integrated divisions</span><i class="pc-bar"></i><span class="pc-code">STRU 4471 &#183; PUNE</span></div></li><li class="pc pc-2"><i class="pc-tape"></i><div class="pc-label"><span class="pc-top"><em>STRIDE</em><em>PNQ-05</em></span><b>05</b><span class="pc-txt">Target export corridors</span><i class="pc-bar"></i><span class="pc-code">STRU 4472 &#183; PUNE</span></div></li><li class="pc pc-3"><i class="pc-tape"></i><div class="pc-label"><span class="pc-top"><em>STRIDE</em><em>PNQ-4T</em></span><b>4-tier</b><span class="pc-txt">Supply chain orchestration</span><i class="pc-bar"></i><span class="pc-code">STRU 4473 &#183; PUNE</span></div></li><li class="pc pc-4"><i class="pc-tape"></i><div class="pc-label"><span class="pc-top"><em>STRIDE</em><em>PNQ-24</em></span><b>&lt;24h</b><span class="pc-txt">Division desk response</span><i class="pc-bar"></i><span class="pc-code">STRU 4474 &#183; PUNE</span></div></li></ul>
    <div class="so-line" aria-hidden="true">
      <div class="so-scan"><i class="so-beam"></i><span>SCAN</span></div>
      <div class="so-belt"><i class="so-ribs"></i></div>
      <div class="so-rollers"></div>
      <div class="so-legs"></div>
    </div>
  </div>
</section>

${DOORS}

<section class="divisions yard-sec" id="divisions" data-theme="light" aria-label="Seven divisions">
  <div class="ys">
    <p class="ys-word" aria-hidden="true">SEVEN</p>
    <div class="ys-head">
      <h2>Seven divisions.<br>One connected corporation.</h2>
      <p>Each division is a container in one yard. Pick one and the crane brings it to you.</p>
    </div>
    <ol class="ys-pick">${DIVS.map((d, k) => `<li><a href="divisions.html#${d.slug}" data-i="${k}"><span>${d.n}</span>${esc(d.title)}</a></li>`).join('')}</ol>
    <div class="ys-yard"></div>
  </div>
</section>


<section class="route-sec" data-theme="light" aria-label="How cargo moves, port to port">
  <div class="route-pin">
    <div class="route-head wrap">
      <span class="eyebrow">(03) One route, end to end</span>
      <span class="mono route-count"><b>01</b> / 05</span>
    </div>
    <div class="j-caps wrap">
      ${ROUTE.map((r, i) => `<div class="j-cap${i ? '' : ' on'}" data-i="${i}">
        <span class="mono">${String(i + 1).padStart(2, '0')} &mdash; ${r[1]}</span><h3>${r[2]}</h3><p>${esc(r[3])}</p><a class="link-arrow" href="divisions.html#${r[4]}">${esc(bySlug[r[4]].title)} ${A}</a>
      </div>`).join('')}
    </div>
    <div class="j-view"><div class="route-track">${journey()}</div></div>
    <div class="route-progress"><i></i></div>
  </div>
</section>





<section class="founder section" id="founder" data-theme="light">
  <div class="wrap">
    <div class="founder-grid">
      <figure class="founder-photo">
        <div class="frame"><img src="assets/img/founder-portrait.webp" alt="Chetan Arvind Patil, Founder and Chairman of STRIDE Global Corporation" loading="lazy"></div>
        <figcaption class="mono">Chetan Arvind Patil &mdash; Founder &amp; Chairman</figcaption>
      </figure>
      <div class="founder-copy">
        <span class="eyebrow" data-reveal>(04) Leadership</span>
        <blockquote class="quote" data-split>&ldquo;We started STRIDE to make global trade simple, trusted and open to every ambitious business and every ambitious person.&rdquo;</blockquote>
        <p class="body" data-reveal>Chetan Arvind Patil founded STRIDE Global Corporation in 2026 to bring trade, logistics, commerce, consulting and training together under one accountable team.</p>
        <dl class="creds" data-reveal-group>
          <div data-reveal><dt class="mono">Education</dt><dd>B.E. Computer Engineering, University of Mumbai</dd></div>
          <div data-reveal><dt class="mono">Specialisation</dt><dd>Post Diploma, Export-Import &amp; Logistics Supply Chain Management</dd></div>
        </dl>
      </div>
    </div>
    <div class="vm" data-reveal-group>
      <div data-reveal><span class="mono">Vision</span><p>To become a trusted global corporation that connects markets, people and enterprises, making cross-border trade and growth simple for everyone.</p></div>
      <div data-reveal><span class="mono">Mission</span><p>To deliver integrated trade, logistics, commerce, consulting and training services with integrity, speed and long-term partnership.</p></div>
    </div>
    <div class="values" data-reveal-group>
      ${VALUES.map((v, i) => `<div class="value" data-reveal><span class="mono">0${i + 1}</span><h3>${esc(v[0])}</h3><p>${esc(v[1])}</p></div>`).join('')}
    </div>
  </div>
</section>

<section class="reach corr section" data-theme="dark">
  <div class="corr-pin">
    <div class="corr-copy">
      <span class="eyebrow" data-reveal>(05) Trade corridors</span>
      <h2 data-split>From Maharashtra to five priority markets.</h2>
      <ol class="corr-list">
        ${REGIONS.map((r, i) => `<li data-region="${r[0]}"${i ? '' : ' class="on"'}><button type="button"><span class="cl-n mono">0${i + 1}</span><span class="cl-name">${esc(r[2])}</span><span class="cl-ph mono">${esc(r[1])}</span></button><p>${esc(r[3])}</p></li>`).join('')}
      </ol>
    </div>
    <div class="corr-map">
      <div class="corr-stage">
        <canvas id="corridor-map" aria-hidden="true"></canvas>
        <svg class="corr-svg" viewBox="0 0 1000 620" role="img" aria-label="Map of trade routes from Maharashtra, India to the UAE, Sri Lanka, Qatar, Russia and the Philippines"></svg>
      </div>
    </div>
  </div>
</section>




<section class="faq section" data-theme="light">
  <div class="wrap grid-12">
    <div class="col-4">
      <span class="eyebrow" data-reveal>(06) FAQ</span>
      <h2 data-split class="h-s">Straight answers.</h2>
    </div>
    <div class="faq-list col-8" data-reveal-group>
      ${FAQ.map((f, i) => `<div class="faq-item" data-reveal><button type="button" aria-expanded="false" aria-controls="faq-${i}"><span>${esc(f[0])}</span><span class="pm" aria-hidden="true"></span></button><div class="ans" id="faq-${i}"><p>${esc(f[1])}</p></div></div>`).join('')}
    </div>
  </div>
</section>
${enquiry('')}
`;

page({
  file: 'index.html',
  title: 'STRIDE Global Corporation | Seven sectors. One global standard.',
  desc: 'STRIDE Global Corporation is a diversified global enterprise headquartered in Pune, India. Seven divisions move goods, build supply chains, power commerce and grow companies and careers across borders.',
  current: 'home',
  body,
  extra: ['assets/js/data.js', 'assets/data/land-dots.js', 'assets/js/home.js']
});
