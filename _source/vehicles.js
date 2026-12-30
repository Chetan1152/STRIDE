/* Hand-drawn STRIDE vehicles and scenery, as inline SVG strings. All face right. */
const C = { navy: '#0E1626', navy2: '#1B2840', slate: '#2A3752', gold: '#D4A84B', gold2: '#F0C878', goldD: '#9A7426', ivory: '#F5F1E8', light: '#C9D3E3', teal: '#35D6C4', glass: '#8FB4E8' };

const plane = (cls = '') => `<svg class="veh plane ${cls}" viewBox="0 0 320 110" aria-hidden="true">
  <defs><linearGradient id="pl-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="${C.ivory}"/><stop offset="1" stop-color="${C.light}"/></linearGradient></defs>
  <path d="M34 40 L14 6 H38 L78 40 Z" fill="${C.navy2}"/>
  <path d="M22 9 H36 L46 20 H28 Z" fill="${C.gold}"/>
  <path d="M40 44 L8 52 L12 58 L52 54 Z" fill="${C.slate}"/>
  <path d="M26 42 Q20 52 30 60 H240 Q290 58 306 50 Q296 40 262 36 H44 Q30 36 26 42 Z" fill="url(#pl-body)"/>
  <path d="M28 56 H246 Q284 56 302 52 Q298 57 272 60 H40 Q30 60 28 56 Z" fill="${C.light}" opacity=".7"/>
  <path d="M60 47 H250" stroke="${C.gold}" stroke-width="2.4"/>
  <g fill="${C.navy2}">${Array.from({ length: 16 }, (_, i) => `<rect x="${80 + i * 10}" y="40.5" width="5" height="4" rx="1.5"/>`).join('')}</g>
  <path d="M274 39 Q288 40 296 46 H280 Z" fill="${C.navy}"/>
  <path d="M128 53 L186 53 L150 86 L128 86 Z" fill="${C.slate}"/>
  <path d="M134 53 L180 53 L150 82 L134 82 Z" fill="#3A4A6B"/>
  <rect x="140" y="62" width="40" height="13" rx="6.5" fill="${C.navy2}"/>
  <rect x="170" y="63.5" width="10" height="10" rx="5" fill="${C.gold}"/>
  <text x="196" y="57" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="7" letter-spacing="1.6" fill="${C.navy2}">STRIDE CARGO</text>
  <circle class="beacon" cx="16" cy="8" r="2.4" fill="#FF5A5A"/>
</svg>`;

const ship = (cls = '') => {
  const cols = [C.gold, C.ivory, C.teal, '#C2563B', C.light, C.gold2, '#3E66B8'];
  let boxes = '';
  for (let x = 0; x < 13; x++) {
    const h = 2 + ((x * 7) % 3);
    for (let y = 0; y < h; y++) {
      const c = cols[(x * 3 + y * 5) % cols.length];
      boxes += `<rect x="${120 + x * 22}" y="${84 - (y + 1) * 13}" width="20" height="12" fill="${c}"/><path d="M${124 + x * 22} ${84 - (y + 1) * 13 + 2}v8M${129 + x * 22} ${84 - (y + 1) * 13 + 2}v8M${134 + x * 22} ${84 - (y + 1) * 13 + 2}v8" stroke="#000" stroke-opacity=".15" stroke-width="1"/>`;
    }
  }
  return `<svg class="veh ship ${cls}" viewBox="0 0 440 150" aria-hidden="true">
  ${boxes}
  <rect x="44" y="22" width="56" height="62" rx="3" fill="${C.ivory}"/>
  <rect x="44" y="22" width="56" height="8" fill="${C.light}"/>
  <g fill="${C.navy2}"><rect x="50" y="36" width="44" height="5" rx="1"/><rect x="50" y="48" width="44" height="4" rx="1" opacity=".7"/><rect x="50" y="59" width="44" height="4" rx="1" opacity=".7"/></g>
  <rect x="62" y="4" width="16" height="20" fill="${C.navy2}"/><rect x="62" y="8" width="16" height="4" fill="${C.gold}"/>
  <path d="M84 22 V10 L92 10" stroke="${C.light}" stroke-width="2" fill="none"/>
  <path d="M8 84 H436 L414 128 Q404 136 390 136 H44 Q30 136 22 124 Z" fill="${C.navy2}"/>
  <path d="M14 98 H430 L424 110 H20 Z" fill="${C.gold}"/>
  <path d="M22 110 H424 L414 128 Q404 136 390 136 H44 Q30 136 22 124 Z" fill="#7A2E22"/>
  <text x="300" y="96" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="9" letter-spacing="2" fill="${C.ivory}">STRIDE GLOBAL</text>
  <circle cx="420" cy="92" r="2" fill="${C.ivory}"/>
</svg>`;
};

const truck = (cls = '') => `<svg class="veh truck ${cls}" viewBox="0 0 260 96" aria-hidden="true">
  <rect x="2" y="8" width="168" height="60" rx="3" fill="${C.gold}"/>
  <g stroke="${C.goldD}" stroke-width="2" opacity=".55">${Array.from({ length: 15 }, (_, i) => `<path d="M${12 + i * 11} 13v50"/>`).join('')}</g>
  <rect x="2" y="8" width="168" height="6" fill="${C.gold2}"/>
  <rect x="44" y="26" width="84" height="22" rx="2" fill="${C.navy}"/>
  <text x="86" y="41.5" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="11" letter-spacing="3" fill="${C.gold2}">STRIDE</text>
  <rect x="0" y="68" width="250" height="7" rx="2" fill="${C.navy}"/>
  <path d="M176 68 V30 Q176 20 186 20 H214 Q222 20 228 28 L244 48 Q250 54 250 60 V68 Z" fill="${C.ivory}"/>
  <path d="M198 26 H214 Q218 26 221 30 L236 48 H198 Z" fill="${C.glass}"/>
  <path d="M204 30 L214 30" stroke="#fff" stroke-width="2" opacity=".6"/>
  <rect x="182" y="28" width="10" height="20" rx="1.5" fill="${C.light}"/>
  <rect x="176" y="54" width="74" height="4" fill="${C.gold}"/>
  <rect x="244" y="56" width="8" height="6" rx="1" fill="${C.gold2}"/>
  <rect x="172" y="12" width="3" height="56" fill="${C.slate}"/>
  ${[30, 56, 138, 196, 228].map(x => `<g class="wheel" style="transform-origin:${x}px 80px"><circle cx="${x}" cy="80" r="12" fill="${C.navy}" stroke="#4A5B7E" stroke-width="1.5"/><circle cx="${x}" cy="80" r="5.5" fill="${C.light}"/><path d="M${x - 5} 80h10M${x} 75v10" stroke="${C.navy}" stroke-width="1.6"/></g>`).join('')}
</svg>`;

const van = (cls = '') => `<svg class="veh van ${cls}" viewBox="0 0 160 84" aria-hidden="true">
  <path d="M4 64 V18 Q4 10 12 10 H96 Q104 10 110 16 L132 38 Q150 40 154 50 V64 Z" fill="${C.ivory}"/>
  <path d="M100 18 L124 40 H100 Z" fill="${C.glass}"/>
  <rect x="4" y="40" width="150" height="6" fill="${C.gold}"/>
  <text x="14" y="34" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="10" letter-spacing="2" fill="${C.navy}">STRIDE</text>
  <rect x="148" y="50" width="6" height="5" rx="1" fill="${C.gold2}"/>
  <rect x="2" y="62" width="154" height="5" rx="2" fill="${C.navy}"/>
  ${[34, 124].map(x => `<g class="wheel" style="transform-origin:${x}px 70px"><circle cx="${x}" cy="70" r="11" fill="${C.navy}" stroke="#4A5B7E" stroke-width="1.5"/><circle cx="${x}" cy="70" r="5" fill="${C.light}"/><path d="M${x - 4.5} 70h9M${x} 65.5v9" stroke="${C.navy}" stroke-width="1.5"/></g>`).join('')}
</svg>`;

const train = (cls = '') => {
  const cols = [C.gold, C.teal, C.ivory, '#C2563B', C.gold2];
  const wagons = Array.from({ length: 5 }, (_, i) => {
    const x = 6 + i * 92;
    return `<rect x="${x}" y="22" width="86" height="38" rx="2" fill="${cols[i % cols.length]}"/><g stroke="#000" stroke-opacity=".14" stroke-width="2">${Array.from({ length: 7 }, (_, k) => `<path d="M${x + 8 + k * 11} 26v30"/>`).join('')}</g><rect x="${x}" y="60" width="86" height="6" fill="${C.navy}"/>${[x + 16, x + 30, x + 56, x + 70].map(w => `<circle cx="${w}" cy="70" r="6" fill="${C.navy}"/><circle cx="${w}" cy="70" r="2.4" fill="${C.light}"/>`).join('')}`;
  }).join('');
  return `<svg class="veh train ${cls}" viewBox="0 0 590 80" aria-hidden="true">
  ${wagons}
  <path d="M468 66 V24 Q468 14 478 14 H556 Q572 14 580 30 L586 46 V66 Z" fill="${C.navy2}"/>
  <path d="M548 20 H560 Q570 20 575 32 L578 40 H548 Z" fill="${C.glass}"/>
  <rect x="468" y="44" width="118" height="6" fill="${C.gold}"/>
  <text x="482" y="38" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="10" letter-spacing="2" fill="${C.gold2}">STRIDE</text>
  <rect x="466" y="60" width="122" height="6" fill="${C.navy}"/>
  ${[482, 500, 554, 572].map(w => `<circle cx="${w}" cy="70" r="7" fill="${C.navy}"/><circle cx="${w}" cy="70" r="2.8" fill="${C.light}"/>`).join('')}
  <circle cx="584" cy="54" r="2.6" fill="${C.gold2}"/>
</svg>`;
};

const crane = (x, h, cls = '') => `<g class="crane ${cls}" transform="translate(${x} 0)">
  <path d="M0 ${300} V${300 - h} M30 ${300} V${300 - h}" stroke="${C.slate}" stroke-width="6"/>
  ${Array.from({ length: Math.floor(h / 30) }, (_, i) => `<path d="M0 ${300 - i * 30} L30 ${300 - (i + 1) * 30} M30 ${300 - i * 30} L0 ${300 - (i + 1) * 30}" stroke="${C.slate}" stroke-width="2"/>`).join('')}
  <rect x="-90" y="${300 - h - 14}" width="210" height="14" fill="${C.gold}"/>
  <rect x="-20" y="${300 - h - 40}" width="40" height="26" fill="${C.slate}"/>
  <path class="cable" d="M-60 ${300 - h} V${300 - h + 70}" stroke="${C.light}" stroke-width="1.5"/>
  <rect class="hook" x="-74" y="${300 - h + 70}" width="28" height="14" fill="${C.teal}"/>
</g>`;

module.exports = { plane, ship, truck, van, train, crane, C };
