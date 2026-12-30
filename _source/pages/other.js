const { page, enquiry, icon, esc, ARROW, DIVS, CONTACT } = require('../build.js');
const A = ARROW.replace('<svg', '<svg class="arr"');

const pageHero = (crumb, eyebrow, title, lead) => `
<section class="page-hero" data-theme="dark">
  <div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb" data-reveal><a href="index.html">Home</a><span>/</span><span aria-current="page">${crumb}</span></nav>
    <div class="ph-simple">
      <span class="eyebrow" data-reveal>${eyebrow}</span>
      <h1 data-split>${title}</h1>
      ${lead ? `<p class="lead" data-reveal>${lead}</p>` : ''}
    </div>
  </div>
</section>`;

/* ---------- Contact + careers ---------- */
const ROLES = [
  ['Import & Export', 'International trade & buyer relations associate', 'Maharashtra, India (hybrid)', 'Full-time'],
  ['Logistics & Transportation', 'Freight & cold-chain operations coordinator', 'Pune / Mumbai corridor', 'Full-time'],
  ['E-commerce & Digital Retail', 'D2C brand & marketplace growth specialist', 'Remote / hybrid', 'Full-time'],
  ['Strategic Consulting', 'Commercial strategy & research analyst', 'Hybrid', 'Full-time / fellowship']
];
page({
  file: 'contact.html',
  title: 'Contact & Careers | STRIDE Global Corporation',
  desc: 'Reach every STRIDE division desk directly, or explore careers at STRIDE Global Corporation.',
  current: 'contact',
  body: pageHero('Contact', 'Division desk', 'Direct access to every division.', 'Choose a division and the enquiry focus adapts to it. Every message is read by a specialist and answered within 24 hours.') + enquiry('') + `
<section class="section channels" data-theme="light">
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow" data-reveal>Direct channels</span><h2 data-split>Where to find us.</h2></div>
    <div class="offer-grid" data-reveal-group>
      <div class="offer" data-reveal><span class="mono">01</span><h3>Global headquarters</h3><p>${CONTACT.city}</p></div>
      <div class="offer" data-reveal><span class="mono">02</span><h3>Corporate email</h3><p><a class="link-u" href="mailto:${CONTACT.email}">${CONTACT.email}</a></p></div>
      <div class="offer" data-reveal><span class="mono">03</span><h3>Executive line / WhatsApp</h3><p>Number to be announced.</p></div>
      <div class="offer" data-reveal><span class="mono">04</span><h3>Priority corridors</h3><p>Maharashtra, India to the UAE (Dubai &amp; Abu Dhabi), Sri Lanka, Qatar, Russia and the Philippines.</p></div>
    </div>
  </div>
</section>

<section class="section careers" id="careers" data-theme="light">
  <div class="wrap">
    <div class="sec-head split">
      <div><span class="eyebrow" data-reveal>Careers at STRIDE</span><h2 data-split>Where commercial discipline meets global ambition.</h2></div>
      <div><p class="lead" data-reveal>A few of the roles our divisions are building toward. Send your profile through the division desk above, or work with our Career Consulting team for personal guidance.</p></div>
    </div>
    <ul class="roles" data-reveal-group>
      ${ROLES.map(r => `<li data-reveal><span class="mono">${esc(r[0])}</span><b>${esc(r[1])}</b><span>${esc(r[2])}</span><span class="mono">${esc(r[3])}</span></li>`).join('')}
    </ul>
    <a class="link-arrow" href="divisions.html#career-consulting" data-reveal style="margin-top:40px">Explore Career Consulting ${A}</a>
  </div>
</section>`
});

/* ---------- Legal (privacy, terms, trade compliance on one page) ---------- */
const LEGAL = [
  ['privacy', 'Privacy Policy', [
    ['Who we are', 'This website is operated by STRIDE Global Corporation, headquartered in Maharashtra, India.'],
    ['What we collect', 'When you send an enquiry we collect the details you provide: your name, email address, organisation or role, the division and focus you chose, and your message.'],
    ['How we use it', 'We use these details only to respond to your enquiry and to provide the services you ask for. We do not sell your personal information.'],
    ['How long we keep it', 'We keep enquiry details for as long as needed to respond and to keep a record of our business relationship.'],
    ['Your rights', `You can ask us to access, correct or delete your personal information at any time by writing to ${CONTACT.email}.`]
  ]],
  ['terms', 'Terms of Use', [
    ['Using this website', 'By using this website you agree to these terms. The content is general information about STRIDE Global Corporation and its services.'],
    ['No offer', 'Nothing on this website is a binding offer. Services are provided under separate written agreements.'],
    ['Intellectual property', 'The STRIDE name, logo and website content belong to STRIDE Global Corporation and may not be reused without permission.'],
    ['Liability', 'We work to keep information accurate and up to date, but we do not guarantee that it is complete or free of errors.'],
    ['Contact', `Questions about these terms can be sent to ${CONTACT.email}.`]
  ]],
  ['compliance', 'Trade Compliance', [
    ['Export compliance', 'STRIDE structures every shipment to meet Indian export regulations and the requirements of the destination market, including phytosanitary certification, food-safety documents and the agreed Incoterms.'],
    ['Registrations and certifications', 'Details of our trade registrations and certifications will be published here once confirmed.']
  ]]
];
page({
  file: 'legal.html', title: 'Legal | STRIDE Global Corporation', desc: 'Privacy policy, terms of use and trade compliance for STRIDE Global Corporation.', current: '',
  body: pageHero('Legal', 'Legal', 'Privacy, terms and trade compliance.', '') + `
<section class="section" data-theme="light"><div class="wrap prose">
  <p data-reveal><em>Last updated: December 2026. This text is a starting template and should be reviewed by STRIDE's legal advisor before launch.</em></p>
  ${LEGAL.map(([id, t, secs]) => `<div class="legal-part" id="${id}"><h2 class="legal-h" data-reveal>${t}</h2>${secs.map(x => `<h3 data-reveal>${x[0]}</h3><p data-reveal>${x[1]}</p>`).join('')}</div>`).join('')}
</div></section>`
});
