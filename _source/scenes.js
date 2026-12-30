/* Journey section: scenery + markup */
const { plane, ship, truck, van, train, crane, C } = require('./vehicles.js');

function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function skyline(w = 4000, h = 260, seed = 11, tone = '#121C30', lit = .5) {
  const r = rnd(seed); let x = 0, out = '';
  while (x < w) {
    const bw = 40 + r() * 90, bh = 60 + r() * (h - 70);
    out += `<rect x="${x.toFixed(0)}" y="${(h - bh).toFixed(0)}" width="${bw.toFixed(0)}" height="${bh.toFixed(0)}" fill="${tone}"/>`;
    if (r() > .6) out += `<rect x="${(x + bw / 2 - 1).toFixed(0)}" y="${(h - bh - 18).toFixed(0)}" width="2" height="18" fill="${tone}"/>`;
    for (let wy = h - bh + 12; wy < h - 10; wy += 14) for (let wx = x + 8; wx < x + bw - 8; wx += 12) if (r() > 1 - lit * .35) out += `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="4" height="5" fill="${C.gold2}" opacity="${(.35 + r() * .5).toFixed(2)}"/>`;
    x += bw + 4 + r() * 18;
  }
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMinYMax slice" aria-hidden="true">${out}</svg>`;
}

const waves = cls => `<div class="waves ${cls || ''}"><i></i><i></i><i></i></div>`;

const cranes = `<svg class="cranes" viewBox="-100 0 700 300" aria-hidden="true">${crane(40, 230)}${crane(250, 260, 'c2')}${crane(460, 220, 'c3')}</svg>`;

const bridge = (() => {
  let arches = '';
  for (let i = 0; i < 8; i++) arches += `<path d="M${i * 250} 300 V130 Q${i * 250 + 125} 40 ${i * 250 + 250} 130 V300" fill="none" stroke="${C.slate}" stroke-width="10"/><path d="M${i * 250 + 30} 300 V140 M${i * 250 + 220} 300 V140" stroke="${C.navy2}" stroke-width="8"/>`;
  return `<svg class="bridge" viewBox="0 0 2000 300" preserveAspectRatio="none" aria-hidden="true">${arches}<rect x="0" y="108" width="2000" height="16" fill="${C.slate}"/><rect x="0" y="104" width="2000" height="4" fill="${C.gold}" opacity=".7"/></svg>`;
})();

const tower = `<svg class="tower" viewBox="0 0 120 300" aria-hidden="true"><rect x="45" y="90" width="30" height="210" fill="${C.slate}"/><path d="M20 90 L100 90 L90 40 H30 Z" fill="${C.navy2}"/><path d="M30 80 H90 L84 50 H36 Z" fill="${C.glass}" opacity=".85"/><rect x="56" y="10" width="8" height="30" fill="${C.slate}"/><circle class="blink" cx="60" cy="8" r="5" fill="#FF5A5A"/></svg>`;

const warehouse = `<svg class="warehouse" viewBox="0 0 700 320" aria-hidden="true">
  <path d="M0 320 V120 L350 40 L700 120 V320 Z" fill="${C.navy2}"/>
  <path d="M0 120 L350 40 L700 120" fill="none" stroke="${C.gold}" stroke-width="6"/>
  <rect x="250" y="80" width="200" height="34" rx="4" fill="${C.navy}"/>
  <text x="350" y="104" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="18" letter-spacing="6" fill="${C.gold2}">STRIDE HUB</text>
  ${[60, 250, 440].map(x => `<rect x="${x}" y="170" width="170" height="150" fill="${C.slate}"/>${Array.from({ length: 9 }, (_, i) => `<rect x="${x}" y="${174 + i * 12}" width="170" height="2" fill="${C.navy}"/>`).join('')}<rect x="${x}" y="280" width="170" height="40" fill="#F0C878" opacity=".18"/>`).join('')}
</svg>`;

const boxes = `<svg class="boxes" viewBox="0 0 220 140" aria-hidden="true">
  ${[[0, 90], [52, 90], [104, 90], [26, 40], [78, 40], [156, 90]].map(([x, y], i) => `<g class="bx" style="--d:${i}"><rect x="${x}" y="${y}" width="50" height="50" fill="${i % 2 ? '#C89A4C' : '#D9AE62'}"/><path d="M${x + 20} ${y}h10v18h-10z" fill="#F5F1E8" opacity=".6"/><path d="M${x} ${y}h50" stroke="#9A7426" stroke-width="2"/></g>`).join('')}
</svg>`;

const sign = `<svg class="sign" viewBox="0 0 160 200" aria-hidden="true"><rect x="74" y="70" width="10" height="130" fill="${C.slate}"/><rect x="0" y="0" width="160" height="80" rx="8" fill="#1F6B4F"/><rect x="6" y="6" width="148" height="68" rx="5" fill="none" stroke="#F5F1E8" stroke-width="2"/><text x="80" y="34" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="17" fill="#F5F1E8">PORT</text><text x="80" y="60" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="15" fill="#F0C878">HUB  →</text></svg>`;

const scene = (cls, n, label, title, text, chips, art) => `
      <div class="scene ${cls}">
        ${art}
        <div class="j-card">
          <span class="j-n">${n} <em>${label}</em></span>
          <h3>${title}</h3>
          <p>${text}</p>
          <div class="j-chips">${chips.map(c => `<a class="chip dark" href="divisions/${c[0]}.html">${c[1]}</a>`).join('')}</div>
        </div>
      </div>`;

function journey() {
  return `
<section class="journey" id="journey" data-theme="dark" aria-label="How STRIDE moves goods by sea, road, rail, air and last mile">
  <div class="j-pin">
    <div class="j-sky"><canvas class="stars j-stars" aria-hidden="true"></canvas><div class="j-moon"></div><div class="j-glow"></div></div>
    <div class="j-far">${skyline(6000, 240, 5, '#0F1828', .35)}</div>
    <div class="j-track">
      <div class="scene s-intro">
        <div class="j-intro">
          <span class="eyebrow light">Every mode, one partner</span>
          <h2>One network.<br><span class="gold">Every mode.</span></h2>
          <p>Follow a shipment from the port to the customer's door. Every leg is planned, tracked and delivered by STRIDE.</p>
          <div class="j-hint"><span class="mouse"><i></i></span>Keep scrolling</div>
        </div>
        <div class="fly p-intro">${plane()}<span class="trail"></span></div>
      </div>
      ${scene('s-sea', '01', 'Sea freight', 'Across every ocean.', 'Container shipping booked, documented and cleared by our Import &amp; Export and Logistics teams.', [['import-export', 'Import &amp; Export'], ['logistics-transportation', 'Logistics']],
        `<div class="sea">${waves('back')}</div>${cranes}<div class="mover ship-m">${ship()}</div><div class="sea front">${waves('front')}</div>`)}
      ${scene('s-road', '02', 'Road', 'Door to door, coast to coast.', 'Trucks and transport partners coordinated as one network, with tracking at every milestone.', [['logistics-transportation', 'Logistics &amp; Transportation']],
        `<div class="mid-city">${skyline(1600, 300, 23, '#18233A', .7)}</div>${sign}<div class="road"><span class="lane"></span></div><div class="mover truck-m">${truck()}</div><div class="mover truck-m2">${truck('small')}</div>`)}
      ${scene('s-rail', '03', 'Rail', 'Bulk moves, on schedule.', 'Rail freight planned into one supply chain, so stock arrives where and when it is needed.', [['supply-chain', 'Supply Chain'], ['logistics-transportation', 'Logistics']],
        `<div class="river"></div>${bridge}<div class="mover train-m">${train()}</div>`)}
      ${scene('s-air', '04', 'Air freight', 'When speed matters.', 'Express and priority air cargo for time-critical shipments, managed end to end.', [['logistics-transportation', 'Logistics'], ['import-export', 'Import &amp; Export']],
        `${tower}<div class="runway"><span class="lights"></span></div><div class="mover plane-m">${plane()}</div>`)}
      ${scene('s-mile', '05', 'Last mile', "Right to your customer's door.", 'Warehousing, fulfilment and delivery that turn online orders into happy customers.', [['e-commerce', 'E-commerce'], ['supply-chain', 'Supply Chain']],
        `${warehouse}${boxes}<div class="street"></div><div class="mover van-m">${van()}</div>`)}
    </div>
    <div class="j-hud" aria-hidden="true">
      <div class="j-bar"><span></span></div>
      <ol>${['Sea', 'Road', 'Rail', 'Air', 'Last mile'].map(l => `<li>${l}</li>`).join('')}</ol>
    </div>
  </div>
</section>`;
}

/* transition rails between sections */
const railSky = () => `<div class="vrail sky" aria-hidden="true"><div class="fly">${plane()}<span class="trail"></span></div></div>`;
const railRoad = () => `<div class="vrail road" aria-hidden="true"><div class="asphalt"><span class="lane"></span></div><div class="mover">${truck()}</div></div>`;
const railSea = () => `<div class="vrail sea-rail" aria-hidden="true">${waves('back')}<div class="mover">${ship()}</div>${waves('front')}</div>`;
const railVan = () => `<div class="vrail van-rail" aria-hidden="true"><span class="line"></span><div class="mover">${van()}</div></div>`;

module.exports = { journey, railSky, railRoad, railSea, railVan, skyline, plane, ship, truck, van };
