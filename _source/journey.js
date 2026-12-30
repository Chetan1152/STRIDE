/* STRIDE "Port to port" journey: one continuous line-art landscape (12000 x 700 units, ground at
   y = 560) in which a single orange container is handed from truck to train to ship to aircraft,
   then unpacked into a parcel that a van takes to the door. Every moving part has a class the
   scroll timeline in assets/js/home.js (journey()) drives. Static scenery is drawn here once. */
const L = require('./lineart.js');

const G = 560, W = 12000;
const r = (x, y, w, h, cls = '', extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${cls ? ` class="${cls}"` : ''}${extra}/>`;
const c = (x, y, rad, cls = '') => `<circle cx="${x}" cy="${y}" r="${rad}"${cls ? ` class="${cls}"` : ''}/>`;
const wheel = (x, y, rad) => `<g class="wh" data-cx="${x}" data-cy="${y}">${c(x, y, rad, 'k-tyre')}${c(x, y, rad * .34, 'k-hub')}<path d="M${x} ${y - rad * .34}V${y - rad}"/></g>`;
const t = (x, y, s, cls = '') => `<text x="${x}" y="${y}"${cls ? ` class="${cls}"` : ''}>${s}</text>`;

/* ---------- the cargo ---------- */
// 40 ft container, 200 x 70, origin at its bottom-left corner
const box = () => {
  let ribs = ''; for (let i = 1; i < 16; i++) ribs += `M${i * 12} -64V-6`;
  return `<g class="j-box">${r(0, -70, 200, 70, 'k-cargo')}<path class="thin" d="${ribs}"/>
  <path d="M0 -70H200M0 -6H200"/><path class="thin" d="M184 -64V-6M192 -64V-6M180 -40H196"/>
  ${t(12, -48, 'STRIDE', 'j-mark')}</g>`;
};
// the parcel it is unpacked into, 44 x 36
const parcel = () => `<g class="j-parcel">${r(0, -36, 44, 36, 'k-cargo')}<path class="thin" d="M22 -36V0M0 -24H44"/><path d="M6 -8H16"/></g>`;

/* ---------- vehicles (ground at y = 0, facing right) ---------- */
const truck = () => `<g class="j-truck">
  ${r(0, -26, 222, 8, 'k-navy')}<path d="M0 -18H226"/><path class="thin" d="M14 -26V-18M70 -26V-18M150 -26V-18"/>
  <path class="k-white" d="M226 -18V-94H272L302 -60H316Q322 -60 322 -54V-18Z"/>
  <path class="k-glass" d="M236 -86H268L292 -60H236Z"/><path class="thin" d="M232 -50H300M316 -50V-30M312 -46V-34"/>
  <path d="M234 -94V-114M230 -114H238"/>${r(308, -30, 16, 6, 'k-ochre')}
  ${r(-6, -28, 6, 18, 'k-stone')}${r(212, -28, 6, 18, 'k-stone')}
  ${wheel(32, -13, 13)}${wheel(62, -13, 13)}${wheel(168, -13, 13)}${wheel(198, -13, 13)}${wheel(258, -13, 13)}${wheel(302, -13, 13)}
  <g class="j-exhaust">${c(236, -124, 5)}${c(244, -138, 7)}${c(256, -154, 9)}</g>
</g>`;

const flatcar = (x, accent) => `<g>${r(x, -30, 230, 8, 'k-navy')}<path d="M${x} -22H${x + 230}M${x - 4} -26H${x}M${x + 230} -26H${x + 236}"/>
  <path class="thin" d="M${x + 20} -22L${x + 40} -12H${x + 190}L${x + 210} -22"/>
  ${[28, 52, 178, 202].map(w => wheel(x + w, -7, 7)).join('')}${accent || ''}</g>`;
const train = () => {
  let other = ''; // second wagon carries a teal box
  other = `${r(252, -100, 200, 70, 'k-teal')}<path class="thin" d="${Array.from({ length: 15 }, (_, i) => `M${264 + i * 12} -94V-36`).join('')}"/>`;
  return `<g class="j-train">
  ${flatcar(0)}${flatcar(244, other)}
  <path class="k-rust" d="M486 -22V-104H588Q616 -104 626 -70L634 -22Z"/>
  <path class="k-glass" d="M594 -96Q612 -94 620 -72H594Z"/><path class="thin" d="M486 -50H632M500 -96V-62H540V-96M560 -96V-62"/>
  ${r(486, -30, 148, 8, 'k-navy')}<path d="M482 -22H638"/>
  ${[508, 532, 590, 614].map(w => wheel(w, -7, 7)).join('')}
  <path class="j-panto" d="M540 -104L560 -128L540 -150M524 -150H556"/>
  ${c(634, -40, 3, 'k-ochre')}
</g>`;
};

// container ship with an empty slot (deck slot x 60..260) for the cargo; hull 600 long
const SHIP_STACK = [[300, 3], [322, 2], [344, 3], [366, 2], [388, 3], [410, 2], [432, 1]];
const ship = () => {
  let boxes = '';
  const K = ['k-teal', 'k-ochre', 'k-green', 'k-navy', 'k-sand', 'k-rust'];
  SHIP_STACK.forEach(([x, h], i) => { for (let y = 0; y < h; y++) boxes += r(x, -64 - (y + 1) * 22, 20, 21, K[(i * 2 + y) % K.length]); });
  return `<g class="j-ship">
  <path class="k-hull" d="M0 -64H600L572 0H28Z"/><path class="k-rust" d="M18 -18H586L572 0H28Z"/>
  <path class="thin" d="M10 -44H592"/>${t(470, -28, 'STRIDE LINE', 'j-mark j-mark-l')}
  <path class="thin" d="M56 -64V-70H266V-64"/>${boxes}
  <path class="k-white" d="M470 -64V-150H540V-64Z"/><path class="thin" d="M478 -138H532M478 -124H532M478 -110H532"/>
  <path class="k-glass" d="M466 -158H544V-150H466Z"/>
  <path class="k-rust" d="M500 -158V-184H520V-158Z"/><path d="M510 -184V-196"/>
  <g class="j-funnel">${c(512, -204, 6)}${c(524, -218, 8)}${c(540, -232, 10)}</g>
  <path d="M600 -64L612 -86M18 -64L4 -84"/>
  <path class="wave j-bow" d="M560 4Q600 -6 640 6"/>
</g>`;
};

// airport tug + dolly: deck x 0..220 at y -22, tug 228..304
const dolly = () => `<g class="j-dolly">
  ${r(0, -22, 222, 6, 'k-stone')}<path d="M0 -16H222M222 -19H232"/>
  ${[24, 64, 160, 198].map(w => wheel(w, -6, 6)).join('')}
  <path class="k-ochre" d="M232 -12V-40H268L290 -26H302V-12Z"/><path class="k-glass" d="M244 -36H264L278 -26H244Z"/><path d="M230 -12H304"/>
  ${wheel(248, -6, 7)}${wheel(290, -6, 7)}
</g>`;

/* Cargo aircraft, 760 long (tail at x 0, nose at 760), belly at y -40 on its gear, cabin floor
   y -52. Rear ramp (hinge 100,-52) loads; the nose swings up (hinge 640,-158) to unload. */
const aircraft = () => `<g class="j-plane">
  <g class="j-gear">
    <path d="M370 -48V-16M410 -48V-16M690 -48V-14"/>${wheel(370, -14, 14)}${wheel(410, -14, 14)}${wheel(690, -12, 12)}
  </g>
  <g class="j-ramp"><path class="k-stone" d="M100 -52L-6 0L2 6L104 -44Z"/><path class="thin" d="M84 -40L10 -2"/></g>
  <path class="k-white" d="M100 -52H640V-158H180Q140 -158 120 -150L20 -120L0 -118L6 -112L100 -60Z"/>
  <path class="thin" d="M120 -52V-150M220 -60H600M220 -76H600"/>
  <path class="k-rust" d="M20 -120L0 -290H52L110 -150"/><path class="k-white" d="M-30 -290H110V-280H-30Z"/>
  <path class="thin" d="M30 -270L80 -170"/>
  <path class="k-stone" d="M300 -158L520 -158L560 -166H300Z"/>
  <g>${r(330, -160, 110, 30, 'k-navy', ' rx="14"')}<path class="thin" d="M342 -160V-130"/></g>
  <path class="k-stone" d="M200 -52H560V-40H200Z"/>
  <g class="j-nose"><path class="k-white" d="M640 -52H700Q760 -60 760 -100Q756 -140 700 -158H640Z"/>
    <path class="k-glass" d="M690 -150Q726 -142 740 -124H690Z"/><path class="thin" d="M640 -52V-158"/></g>
  ${t(250, -90, 'STRIDE AIR', 'j-mark j-mark-l')}
  <g class="j-trail"><path class="dash" d="M-40 -118H-260M-40 -150H-200"/></g>
</g>`;

const van = () => `<g class="j-van">
  <path class="k-white" d="M0 -14V-84H128L160 -50H184Q192 -50 192 -42V-14Z"/>
  <path class="k-glass" d="M132 -78L154 -50H132Z"/><path class="thin" d="M124 -14V-80M30 -60H96"/>
  ${t(24, -36, 'STRIDE', 'j-mark')}
  <path class="j-vandoor" d="M0 -82V-16"/>
  <path d="M-4 -14H196"/>${wheel(36, -8, 11)}${wheel(152, -8, 11)}${r(184, -34, 8, 6, 'k-ochre')}
</g>`;

/* ---------- cranes ---------- */
// Gantry crane: legs at x a and b, beam at y (absolute). Trolley and spreader move.
const gantry = (id, a, b, top, reachL, reachR) => `<g class="j-crane" data-id="${id}">
  <path d="M${a} ${G}V${top}M${a + 30} ${G}V${top}M${b} ${G}V${top}M${b - 30} ${G}V${top}"/>
  <path class="thin" d="${Array.from({ length: Math.floor((G - top) / 50) }, (_, i) => `M${a} ${G - i * 50}L${a + 30} ${G - (i + 1) * 50}M${b} ${G - i * 50}L${b - 30} ${G - (i + 1) * 50}`).join('')}"/>
  <path class="k-ochre" d="M${reachL} ${top - 16}H${reachR}V${top}H${reachL}Z"/>
  <path d="M${(a + b) / 2} ${top - 16}V${top - 70}M${(a + b) / 2} ${top - 70}L${reachL + 10} ${top - 16}M${(a + b) / 2} ${top - 70}L${reachR - 10} ${top - 16}"/>
  ${r(a - 6, G - 10, 42, 10, 'k-stone')}${r(b - 36, G - 10, 42, 10, 'k-stone')}
  ${c((a + b) / 2, top - 74, 4, 'k-ochre j-beacon')}
</g>`;
const hoist = id => `<g class="j-hoist" data-id="${id}">
  <g class="j-trolley">${r(-34, -10, 68, 16, 'k-navy')}${c(-20, 6, 4)}${c(20, 6, 4)}</g>
  <path class="j-cable" d="M0 0V0"/>
  <g class="j-spreader">${r(-106, -10, 212, 10, 'k-ochre')}<path d="M-96 0V6M96 0V6M-60 -10L0 -26L60 -10"/></g>
</g>`;

/* ---------- scenery ---------- */
const tree = (x, s = 1) => `<g transform="translate(${x} ${G}) scale(${s})"><path d="M0 0V-34"/><path class="k-green" d="M0 -30C-24 -30 -26 -62 -8 -70C-8 -92 22 -94 24 -72C40 -66 36 -30 0 -30Z"/></g>`;
const lamp = x => `<path class="thin" d="M${x} ${G}V${G - 110}Q${x} ${G - 120} ${x + 12} ${G - 120}H${x + 22}"/>${c(x + 22, G - 117, 3, 'k-ochre j-lamp')}`;
const cloud = (x, y, s = 1) => `<path class="thin j-cloud" transform="translate(${x} ${y}) scale(${s})" d="M0 0H120Q126 -16 108 -20Q104 -40 80 -34Q66 -54 44 -38Q20 -42 20 -20Q0 -18 0 0Z"/>`;
const gull = (x, y) => `<path class="j-gull" d="M${x - 10} ${y - 4}Q${x - 5} ${y - 8} ${x} ${y}Q${x + 5} ${y - 8} ${x + 10} ${y - 4}"/>`;
const hills = (x1, x2, y, amp) => { let d = `M${x1} ${G}`; for (let x = x1; x <= x2; x += 160) d += `Q${x + 80} ${y - amp * ((x / 160) % 2 ? .6 : 1)} ${x + 160} ${y}`; return `<path class="thin j-hill" d="${d}"/>`; };
const runwayLights = (x1, x2) => Array.from({ length: Math.floor((x2 - x1) / 90) }, (_, i) => c(x1 + i * 90, G + 6, 3, 'k-ochre j-rl')).join('');
const stackAt = (x, cols, rows) => `<g transform="translate(${x} ${G})">${L.stack(cols, rows, 5)}</g>`;

const factory = () => `<g class="j-factory">
  <path class="k-stone" d="M30 ${G}V${G - 120}L80 ${G - 160}V${G - 120}L130 ${G - 160}V${G - 120}L180 ${G - 160}V${G - 120}L230 ${G - 160}V${G - 120}H360V${G}"/>
  <path class="k-glass" d="M80 ${G - 156}L60 ${G - 136}M130 ${G - 156}L110 ${G - 136}M180 ${G - 156}L160 ${G - 136}M230 ${G - 156}L210 ${G - 136}"/>
  ${r(250, G - 210, 26, 90, 'k-rust')}<path class="thin" d="M250 ${G - 196}H276"/>
  ${r(196, G - 96, 150, 96, 'k-white')}<path class="thin" d="${Array.from({ length: 7 }, (_, i) => `M196 ${G - 84 + i * 12}H346`).join('')}"/>
  ${[50, 100, 150].map(x => r(x, G - 92, 30, 24, 'k-glass')).join('')}
  ${t(46, G - 128, 'ORIGIN · MAHARASHTRA')}
  <g class="j-smoke">${c(263, G - 226, 8)}${c(272, G - 248, 11)}${c(286, G - 274, 14)}</g>
</g>`;

const bridge = (a, b) => {
  let d = ''; const n = 6, w = (b - a) / n;
  for (let i = 0; i < n; i++) d += `M${a + i * w} ${G}L${a + (i + .5) * w} ${G - 70}L${a + (i + 1) * w} ${G}`;
  return `<g class="j-bridge"><path d="M${a} ${G - 70}H${b}"/><path class="thin" d="${d}"/>
  <path d="M${a} ${G}H${b}"/>${r(a + w * 2 - 8, G, 16, 90, 'k-stone')}${r(a + w * 4 - 8, G, 16, 90, 'k-stone')}</g>`;
};

const house = x => `<g class="j-house" transform="translate(${x} ${G})">
  <path class="k-white" d="M0 0V-120L80 -180L160 -120V0Z"/><path class="k-rust" d="M-12 -116L80 -190L172 -116L164 -108L80 -174L-4 -108Z"/>
  ${r(20, -96, 34, 30, 'k-glass')}${r(106, -96, 34, 30, 'k-glass')}
  ${r(64, -72, 32, 72, 'k-door')}${c(90, -36, 2)}
  ${c(80, -84, 5, 'j-porch')}<path d="M44 0H116V6H44Z"/>
</g>`;

const shop = (x, w, h, cls) => `<g transform="translate(${x} ${G})"><path class="${cls}" d="M0 0V-${h}H${w}V0"/>${r(10, -46, w - 20, 30, 'k-glass')}<path class="thin" d="M0 -${h - 14}H${w}M${w / 2} -16V0"/></g>`;

const journey = () => `<svg class="journey" viewBox="0 0 ${W} 700" preserveAspectRatio="xMinYMax meet" aria-hidden="true"
  data-g="${G}" data-w="${W}">
<g class="la">
  <!-- sky -->
  ${cloud(500, 180, 1.2)}${cloud(1500, 120)}${cloud(2600, 200, 1.4)}${cloud(3900, 140)}${cloud(5200, 190, 1.1)}${cloud(6400, 110, 1.3)}${cloud(7600, 210)}${cloud(9000, 150, 1.2)}${cloud(10400, 190)}${cloud(11400, 130, 1.1)}
  <g class="j-gulls">${gull(3650, 300)}${gull(3690, 280)}${gull(3730, 310)}${gull(4500, 260)}${gull(4535, 248)}</g>
  ${hills(1900, 2780, 470, 60)}${hills(7100, 8200, 480, 70)}

  <!-- 01 road -->
  ${factory()}
  <path d="M0 ${G}H3320"/><path class="dash lane" d="M360 ${G + 22}H1400"/><path class="thin" d="M360 ${G + 44}H1400"/>
  ${tree(420)}${tree(470, .8)}${tree(1040, 1.1)}${tree(1110, .8)}
  ${lamp(640)}${lamp(880)}${lamp(1180)}
  <g><path class="thin" d="M760 ${G}V${G - 90}"/>${r(712, G - 130, 96, 40, 'k-green')}${t(722, G - 105, 'PORT 12 KM', 'j-sign')}</g>
  <path class="thin" d="${Array.from({ length: 10 }, (_, i) => `M${400 + i * 22} ${G}V${G - 26}`).join('')}M400 ${G - 20}H600"/>

  <!-- 02 rail yard, bridge, hills -->
  ${stackAt(1250, 2, [2, 3])}
  <path d="M1680 ${G - 2}H3320"/><path class="sleepers" d="M1680 ${G + 8}H2140M2460 ${G + 8}H3320"/>
  ${Array.from({ length: 8 }, (_, i) => { const x = 1760 + i * 210; return x > 2130 && x < 2470 ? '' : `<path class="thin" d="M${x} ${G}V${G - 200}M${x - 18} ${G - 186}H${x + 18}"/>`; }).join('')}
  <path class="thin" d="M1760 ${G - 186}H3260"/>
  <g class="j-signal"><path d="M2010 ${G}V${G - 120}"/>${r(2000, G - 150, 20, 34, 'k-navy')}${c(2010, G - 140, 4, 'j-sig-r')}${c(2010, G - 126, 4, 'j-sig-g')}</g>
  <g class="j-river">${r(2140, G + 2, 320, 140, 'k-glass', ' opacity=".55"')}<path class="wave w0" d="M2150 ${G + 40}H2450"/><path class="wave w1" d="M2150 ${G + 64}H2450"/></g>
  ${bridge(2140, 2460)}
  ${tree(2560, .9)}${tree(2620, .7)}

  <!-- 03 port A -->
  ${stackAt(2560, 3, [3, 2, 3])}${stackAt(2680, 2, [2, 3])}
  <path d="M3320 ${G}V${G + 40}"/>${r(3296, G - 10, 10, 10, 'k-navy')}
  ${t(2860, G + 34, 'PORT · NHAVA SHEVA')}
  <!-- sea -->
  <g class="j-sea"><path class="wave w0" d="M3330 ${G + 30}H5000"/><path class="wave w1" d="M3330 ${G + 50}H5000"/><path class="wave w2" d="M3330 ${G + 72}H5000"/></g>
  <g class="j-isle"><path class="k-stone" d="M4040 ${G + 26}Q4080 ${G - 10} 4140 ${G + 26}Z"/>
    <path class="k-white" d="M4084 ${G + 4}L4090 ${G - 86}H4106L4112 ${G + 4}Z"/><path class="k-rust" d="M4088 ${G - 40}H4108M4086 ${G - 20}H4110"/>
    ${r(4086, G - 100, 24, 14, 'k-glass')}<path class="j-beam thin" d="M4110 ${G - 93}L4260 ${G - 120}M4110 ${G - 93}L4260 ${G - 66}"/></g>
  <g class="j-buoy" transform="translate(3860 ${G + 28})"><path class="k-rust" d="M-10 0L-6 -30H6L10 0Z"/><path d="M0 -30V-46"/>${c(0, -48, 3, 'k-ochre')}</g>

  <!-- 04 port B, airport -->
  <path d="M5000 ${G + 40}V${G}H12000"/>
  ${stackAt(5260, 3, [2, 3, 2])}
  <g transform="translate(5560 ${G})">${L.warehouse(200)}</g>
  ${t(5020, G + 34, 'PORT · JEBEL ALI')}
  <g transform="translate(5400 ${G}) scale(1.1)"><path class="k-white" d="M10 0L16 -120H34L40 0"/><path class="k-glass" d="M4 -120H46L52 -148H-2Z"/><path d="M25 -148V-170"/></g>
  <path class="dash runway" d="M5800 ${G + 24}H7300"/>${runwayLights(5820, 7300)}
  <g class="j-sock"><path class="thin" d="M7240 ${G}V${G - 90}"/><path class="k-rust" d="M7240 ${G - 90}L7290 ${G - 84}V${G - 72}L7240 ${G - 66}Z"/></g>
  ${tree(7500)}${tree(7580, .8)}${tree(7900, 1.1)}

  <!-- 05 destination airport, depot, city -->
  <path class="dash runway" d="M8200 ${G + 24}H9700"/>${runwayLights(8220, 9700)}
  <g transform="translate(8080 ${G})"><path class="k-white" d="M10 0L16 -120H34L40 0"/><path class="k-glass" d="M4 -120H46L52 -148H-2Z"/><path d="M25 -148V-170"/></g>
  ${t(8240, G + 44, 'AIRPORT · DXB CARGO')}
  <g class="j-kloader">${r(9600, G - 40, 240, 12, 'k-ochre')}<path d="M9620 ${G - 28}L9660 ${G - 6}M9820 ${G - 28}L9780 ${G - 6}M9640 ${G - 6}H9800"/>${wheel(9640, G - 6, 6)}${wheel(9800, G - 6, 6)}</g>
  <g class="j-city">
    ${[[10560, 120, 260], [10700, 90, 180], [10810, 140, 320], [10970, 110, 220], [11100, 130, 290], [11250, 100, 200]].map(([x, w, h], i) => `<path class="k-city${i % 3}" d="M${x} ${G}V${G - h}H${x + w}V${G}"/><path class="thin dash" d="M${x + 14} ${G - h + 20}V${G - 30}M${x + w - 14} ${G - h + 20}V${G - 30}"/>`).join('')}
  </g>
  ${shop(10620, 140, 110, 'k-sand')}${shop(10900, 160, 96, 'k-stone')}
  ${tree(10780, .9)}${tree(11060)}${tree(11380, .9)}${lamp(10860)}${lamp(11220)}
  ${house(11600)}${tree(11820, 1.1)}
  ${t(11600, G + 34, 'THE DOOR · DUBAI')}

  <!-- handover tags -->
  ${t(1500, 170, '01 → 02 · ROAD TO RAIL', 'j-tag')}${t(3000, 150, '02 → 03 · RAIL TO SEA', 'j-tag')}${t(4700, 150, '03 → 04 · SEA TO AIR', 'j-tag')}${t(9560, 330, '04 → 05 · AIR TO DOOR', 'j-tag')}

  <!-- vehicles, then the cargo, then the parts that sit over it -->
  <g class="j-v" data-v="truck">${truck()}</g>
  <g class="j-v" data-v="train">${train()}</g>
  <g class="j-v" data-v="ship">${ship()}</g>
  <g class="j-v" data-v="dolly">${dolly()}</g>
  <g class="j-v" data-v="parcel">${parcel()}</g>
  <g class="j-v" data-v="van">${van()}</g>
  <g class="j-v" data-v="box">${box()}</g>
  <g class="j-v" data-v="plane">${aircraft()}</g>
  <g transform="translate(9880 ${G})" class="j-depot">${L.warehouse(440)}${t(120, -20, 'STRIDE DEPOT')}</g>
  <g class="j-done" transform="translate(11760 ${G - 200})"><rect x="-6" y="-24" width="132" height="34" rx="17" class="k-white"/><path d="M8 -8L16 0L30 -16"/>${t(40, -2, 'DELIVERED')}</g>
  ${gantry('c1', 1330, 1960, 250, 1300, 1990)}${hoist('c1')}
  ${gantry('c2', 2880, 3100, 220, 2820, 3640)}${hoist('c2')}
  ${gantry('c3', 5060, 5240, 220, 4360, 5300)}${hoist('c3')}
</g></svg>`;

module.exports = { journey, G, W };
