/* STRIDE line-art library: thin single-stroke drawings, all in currentColor.
   Every piece is drawn in local units with the ground at y = 0 and faces right.
   Use inside an <svg> whose root group has class "la". */

const r = (x, y, w, h, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${extra}/>`;
const c = (x, y, rad, extra = '') => `<circle cx="${x}" cy="${y}" r="${rad}"${extra}/>`;
/* Flat container colours, picked by position so every drawing stays the same */
const K = ['k-rust', 'k-teal', 'k-ochre', 'k-green', 'k-navy', 'k-sand'];
const kc = n => ` class="${K[((n % K.length) + K.length) % K.length]}"`;

const wheel = (x, y, rad) => `<g class="wh" data-cx="${x}" data-cy="${y}">${c(x, y, rad, ' class="k-tyre"')}${c(x, y, rad * 0.32, ' class="k-hub"')}<path d="M${x} ${y - rad * 0.32}V${y - rad}"/></g>`;

const truck = () => {
  let ribs = '';
  for (let i = 1; i < 15; i++) ribs += `M${i * 10} -60V-20`;
  return `<g class="v-truck">
  ${r(0, -66, 150, 52, ' class="k-white"')}<path class="thin" d="${ribs}"/>
  <path class="k-ochre" d="M156 -14V-52H186L203 -34H218Q223 -34 223 -29V-14Z"/>
  <path class="k-glass" d="M164 -46H184L196 -34H164Z"/>
  <path d="M-4 -14H226M186 -14V-26"/>
  ${wheel(24, -7, 8)}${wheel(44, -7, 8)}${wheel(124, -7, 8)}${wheel(176, -7, 8)}${wheel(206, -7, 8)}
</g>`;
};

const STACK = [3, 4, 4, 3, 5, 4, 3, 4, 5, 4, 3, 4, 2];
const ship = () => {
  let boxes = '';
  STACK.forEach((h, x) => { for (let y = 0; y < h; y++) boxes += r(26 + x * 23, -46 - (y + 1) * 12, 21, 11, kc(x * 5 + y * 2)); });
  return `<g class="v-ship">
  <path class="k-hull" d="M0 -46H424L404 0H24Z"/>
  <path class="k-rust" d="M14 -14H412L404 0H24Z"/>
  <path class="thin" d="M8 -32H418"/>
  ${boxes}
  <path class="k-white" d="M336 -46V-100H378V-46Z"/>
  <path class="thin" d="M342 -90H372M342 -80H372"/>
  <path class="k-rust" d="M348 -100V-116H362V-100Z"/><path d="M355 -116V-128"/>
  <path d="M14 -46L4 -62"/>
</g>`;
};

const plane = () => `<g class="v-plane">
  <path class="k-rust" d="M42 -12L20 -48H36L78 -12Z"/>
  <path class="k-white" d="M30 -2L6 6H20L50 2Z"/>
  <path class="k-white" d="M22 -2Q12 -2 12 2Q12 8 24 9H252Q286 9 300 1Q288 -10 260 -12H42Q28 -12 22 -2Z"/>
  <path class="dash" d="M74 -4H244"/>
  <path class="k-glass" d="M264 -6Q278 -6 286 -1Z"/>
  <path class="k-stone" d="M128 6L180 6L146 42L132 42Z"/>
  ${r(140, 14, 30, 10, ' rx="5" class="k-navy"')}
</g>`;

const van = () => `<g class="v-van">
  <path class="k-ochre" d="M0 -12V-60H104L132 -36H152Q158 -36 158 -30V-12Z"/>
  <path class="k-glass" d="M108 -56L126 -36H108Z"/>
  <path class="thin" d="M100 -12V-56M60 -40H88"/>
  <path d="M-4 -12H162"/>
  ${wheel(30, -6, 9)}${wheel(126, -6, 9)}
</g>`;

const train = () => {
  let s = '';
  for (let i = 0; i < 3; i++) {
    const x = i * 132;
    let ribs = '';
    for (let k = 1; k < 12; k++) ribs += `M${x + 4 + k * 10} -48V-20`;
    s += `<path d="M${x} -10H${x + 126}M${x} -10V-16H${x + 126}V-10"/>${r(x + 4, -50, 118, 34, kc(i * 2 + 1))}<path class="thin" d="${ribs}"/>`;
    s += [16, 32, 94, 110].map(w => c(x + w, -5, 5.5)).join('');
    s += `<path d="M${x + 126} -13H${x + 132}"/>`;
  }
  return `<g class="v-train">${s}
  <path class="k-rust" d="M400 -10V-58H478Q502 -58 510 -34L514 -10Z"/>
  <path class="k-glass" d="M480 -52Q496 -52 503 -38H480Z"/>
  <path class="thin" d="M400 -26H512M420 -50V-34H456V-50"/>
  ${[418, 436, 486, 504].map(w => c(w, -5, 5.5)).join('')}
</g>`;
};

const crane = (hoist = true) => `<g class="p-crane">
  <path d="M0 0V-150M50 0V-150M0 -150H50M0 -100H50L0 -150M0 -50H50L0 -100"/>
  <path class="k-ochre" d="M-76 -156H140V-166H-76Z"/>
  <path d="M8 -166L25 -206L42 -166M25 -206L-76 -166M25 -206L140 -166"/>
  ${hoist ? `${r(-50, -155, 16, 7, ' class="k-ochre"')}<path class="thin" d="M-42 -148V-104M-52 -104H-32"/>` : ''}<circle class="c-lamp" cx="140" cy="-166" r="2.6"/><circle class="c-lamp" cx="25" cy="-206" r="2.6"/>
</g>`;

const stack = (cols, rows, accent = -1) => {
  let s = '';
  for (let x = 0; x < cols; x++) for (let y = 0; y < rows[x % rows.length]; y++) s += r(x * 28, -(y + 1) * 13, 26, 12, kc(x * 3 + y * 4 + accent));
  return `<g class="p-stack">${s}</g>`;
};

const warehouse = (w = 160) => `<g class="p-wh">
  <path class="k-stone" d="M0 0V-70L${w / 2} -94L${w} -70V0"/>
  <path class="thin" d="M${w * 0.12} 0V-42H${w * 0.38}V0M${w * 0.62} 0V-42H${w * 0.88}V0M0 -70H${w}"/>
</g>`;

const lamp = () => `<path class="thin" d="M0 0V-92Q0 -100 10 -100H18"/>`;

const tower = () => `<g class="p-tower">
  <path class="k-white" d="M10 0L16 -120H34L40 0"/>
  <path class="k-glass" d="M4 -120H46L52 -148H-2Z"/><path class="thin" d="M6 -132H44"/>
  <path d="M25 -148V-170"/>
</g>`;

const skyline = () => {
  const b = [[0, 120, 60], [64, 180, 48], [116, 90, 70], [190, 240, 54], [248, 150, 66], [318, 200, 40], [362, 110, 80], [446, 260, 58], [508, 140, 64], [576, 190, 50], [630, 100, 90]];
  return `<g class="p-sky">${b.map(([x, h, w], i) => `<path class="k-city${i % 3}" d="M${x} 0V-${h}H${x + w}V0"/>`).join('')}<path class="thin dash" d="${b.map(([x, h, w]) => `M${x + 10} -${h - 20}V-24M${x + w - 10} -${h - 20}V-24`).join('')}"/></g>`;
};

const parcel = () => `<g class="p-box">${r(0, -22, 26, 22, ' class="k-kraft"')}<path class="thin" d="M13 -22V0M0 -14H26"/></g>`;

const waves = (x1, x2, y, n = 3) => Array.from({ length: n }, (_, i) => `<path class="wave w${i}" d="M${x1} ${y + i * 14}H${x2}"/>`).join('');

/* ---------- Hero panorama: port, sea, road, sky ----------
   Everything that moves loops on its own and ends each cycle where it began, so the scene runs
   without a visible restart: crane hoists shuffle boxes, the ship rides at anchor with its funnel
   smoking, trucks come and go on the road, a yard tractor shuttles on the quay, gulls and clouds
   cross the sky. */
// a crane hoist: trolley, cable, spreader and the box it carries, plus the box where it is picked
// up (src) and where it is set down (dst), all in scene units; xa/xb are column centres, ya/yb box tops
const hoist = (xa, ya, xb, yb, cls) => `<g class="hoist" data-xa="${xa}" data-ya="${ya}" data-xb="${xb}" data-yb="${yb}">
  <rect class="h-src ${cls}" x="${xa - 13}" y="${ya}" width="26" height="12"/><rect class="h-dst ${cls}" x="${xb - 13}" y="${yb}" width="26" height="12" opacity="0"/>
  <g class="h-trol" transform="translate(${xa} 0)">
    ${r(-8, 145, 16, 7, ' class="k-ochre"')}<line class="thin h-cable" x1="0" y1="152" x2="0" y2="175"/>
    <g class="h-spr" transform="translate(0 175)"><path d="M-15 0H15"/><path class="thin" d="M-13 0V2M13 0V2"/><rect class="h-box ${cls}" x="-13" y="1" width="26" height="12" opacity="0"/></g>
  </g>
</g>`;
const gull = () => `<g class="gull"><path class="thin g-wing" d="M-13 0Q-6.5 -8 0 0Q6.5 -8 13 0"/></g>`;
const cloud = w => `<path class="thin cloudl" d="M0 0H${w}Q${w + 6} -14 ${w - 14} -16Q${w - 18} -32 ${w - 40} -26Q${w * .45} -44 ${w * .3} -24Q8 -28 6 -12Q-6 -8 0 0Z"/>`;
// terminal tractor with an empty chassis, small enough to pass between the crane legs
const tractor = () => `<g class="v-tractor">
  <path class="k-ochre" d="M60 -9V-30H74L82 -20H86V-9Z"/><path class="k-glass" d="M64 -27H73L78 -21H64Z"/>
  <path d="M0 -9H88M0 -12H58"/>${r(4, -26, 52, 13, ' class="k-teal"')}<path class="thin" d="M17 -26V-13M30 -26V-13M43 -26V-13"/>
  ${wheel(12, -4, 4.5)}${wheel(48, -4, 4.5)}${wheel(76, -4, 4.5)}
</g>`;
const heroScene = () => `<svg class="pano" viewBox="0 0 1600 400" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
<g class="la">
  <g class="sky-life">
    <g class="mv drift cl1" transform="translate(240 70)">${cloud(120)}</g>
    <g class="mv drift cl2" transform="translate(980 40)">${cloud(90)}</g>
    <g class="mv gulls">${[0, 1, 2].map(i => `<g class="g-fly" data-i="${i}" transform="translate(-60 ${96 + i * 14})">${gull()}</g>`).join('')}</g>
  </g>
  <path class="route" d="M-60 150 Q 760 -110 1660 110"/>
  <g class="mv mv-truck2" transform="translate(1660 296)"><g transform="scale(-.78 .78)">${truck()}</g></g>
  <g class="draw">
    <path d="M0 300H520V352M1080 352V300H1600"/>
    <g transform="translate(70 300)">${crane(false)}</g>
    <g transform="translate(250 300)">${crane(false)}</g>
    <g transform="translate(430 300)">${crane(false)}</g>
    <g transform="translate(130 300)">${stack(4, [1, 3, 2, 1], 3)}</g>
    <g transform="translate(310 300)">${stack(4, [3, 2, 2, 1], 6)}</g>
    <g transform="translate(1380 300)">${warehouse(170)}</g>
    <g transform="translate(1150 300)">${lamp()}</g>
    <g transform="translate(1290 300)">${lamp()}</g>
    <path class="thin" d="M1080 312H1600"/>
    <text x="24" y="380">PORT</text><text x="560" y="380">SEA</text><text x="1104" y="380">ROAD</text>
  </g>
  <g class="mv hoists">
    ${hoist(143, 274, 227, 274, K[7 % 6])}
    ${hoist(379, 261, 199, 261, K[20 % 6])}
    ${hoist(407, 274, 470, 288, K[19 % 6])}
  </g>
  <g class="mv mv-tractor" transform="translate(20 300)">${tractor()}</g>
  <g class="waves">${waves(520, 1080, 320, 3)}</g>
  <g class="mv mv-ship" transform="translate(560 322)">${ship()}<g class="smoke">${[0, 1, 2, 3].map(() => `<circle class="puff" cx="355" cy="-132" r="5"/>`).join('')}</g><path class="thin wake" d="M-6 -6H-36M-10 2H-50"/></g>
  <g class="mv mv-truck" transform="translate(1110 300)">${truck()}</g>
  <g class="mv mv-plane"><g class="v-vec" transform="translate(150 0) rotate(90) scale(.62) translate(-200 -211)">${VPLANE}</g></g>
</g></svg>`;

/* Vector plane (seen from below, nose up), 400 x 420 box: nose y 6, tail y 416, centre 200,211.
   Used for the opening film hand-off, page transitions and the hero's route plane. */
const { VPLANE } = require('./vplane.js');

/* ---------- Route scenes (horizontal journey) ---------- */
const G = 560;
const scene = (id, inner) => `<svg class="scene-art" viewBox="0 0 1400 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g class="la">${inner}</g></svg>`;
const SCENES = {
  sea: () => scene('sea', `
    <path d="M0 ${G}H320V600M320 ${G}H1400"/>
    <g transform="translate(120 ${G})">${crane()}</g>
    <g transform="translate(10 ${G})">${stack(3, [2, 3, 1], 4)}</g>
    ${waves(330, 1400, 584, 3)}
    <g class="mv" data-x="[60,520]" transform="translate(360 ${G + 10}) scale(1.35)">${ship()}</g>`),
  road: () => scene('road', `
    <path d="M0 ${G}H1400M0 ${G + 46}H1400"/><path class="dash lane" d="M0 ${G + 23}H1400"/>
    ${[140, 460, 780, 1100].map(x => `<g transform="translate(${x} ${G})">${lamp()}</g>`).join('')}
    <g transform="translate(1150 ${G})">${warehouse(200)}</g>
    <g class="mv" data-x="[-260,700]" transform="translate(100 ${G + 34}) scale(1.45)">${truck()}</g>`),
  rail: () => scene('rail', `
    <path d="M0 ${G}H1400M0 ${G + 8}H1400"/><path class="sleepers" d="M0 ${G + 16}H1400"/>
    <path class="thin" d="M0 ${G - 196}H1400"/>
    ${[100, 420, 740, 1060, 1380].map(x => `<path class="thin" d="M${x} ${G}V${G - 210}M${x - 16} ${G - 196}H${x + 16}"/>`).join('')}
    <g class="mv" data-x="[-560,380]" transform="translate(0 ${G}) scale(1.4)">${train()}</g>`),
  air: () => scene('air', `
    <path d="M0 ${G}H1400"/><path class="dash runway" d="M0 ${G + 22}H1400"/>
    <g transform="translate(140 ${G})">${tower()}</g>
    <g transform="translate(1080 ${G})"><path class="k-stone" d="M0 0V-80Q130 -150 260 -80V0"/><path class="thin" d="M40 0V-60H220V0"/></g>
    <g class="mv mv-air" transform="translate(300 ${G - 64}) scale(1.5)">${plane()}</g>`),
  mile: () => scene('mile', `
    <path d="M0 ${G}H1400"/>
    <g transform="translate(560 ${G})">${skyline()}</g>
    <g transform="translate(1180 ${G})">${parcel()}</g><g transform="translate(1212 ${G})">${parcel()}</g><g transform="translate(1196 ${G - 22})">${parcel()}</g>
    <g class="mv" data-x="[-200,700]" transform="translate(120 ${G}) scale(1.5)">${van()}</g>`)
};

/* ---------- Small strip used beside the process steps ---------- */
const truckSvg = () => `<svg class="mini" viewBox="-6 -70 236 72" aria-hidden="true"><g class="la">${truck()}</g></svg>`;

/* Brand mark: clean vector redraw of the client's globe-and-S logo (supplied 2026-12-30 as gold 3D renders) */
const mark = (cls = 'mark') => `<svg class="${cls}" viewBox="0 0 230 140" fill="none" aria-hidden="true"><defs><clipPath id="sm-g"><circle cx="115" cy="72" r="48"/></clipPath></defs><path d="M92.0 96.0 L91.0 96.1 L89.8 96.3 L88.5 96.4 L87.0 96.6 L85.5 96.8 L83.7 97.0 L81.9 97.2 L80.0 97.3 L78.1 97.5 L76.0 97.7 L73.9 97.9 L71.8 98.1 L69.6 98.2 L67.5 98.4 L65.3 98.5 L63.1 98.6 L61.0 98.7 L58.9 98.8 L56.9 98.9 L54.9 98.9 L53.0 98.9 L51.2 98.9 L49.5 98.8 L48.0 98.8 L46.5 98.7 L44.9 98.5 L43.3 98.4 L41.8 98.3 L40.2 98.2 L38.6 98.0 L37.0 97.8 L35.5 97.6 L33.9 97.4 L32.4 97.1 L31.0 96.9 L29.6 96.6 L28.2 96.2 L26.9 95.9 L25.6 95.6 L24.4 95.2 L23.3 94.8 L22.3 94.5 L21.3 94.1 L20.5 93.7 L19.8 93.3 L19.2 93.0 L18.8 92.7 L18.5 92.5 L18.4 92.3 L18.3 92.2 L18.2 92.1 L18.2 92.0 L18.2 92.0 L18.3 92.0 L18.3 92.0 L18.3 92.1 L18.2 92.1 L18.2 92.0 L18.2 91.9 L18.2 91.7 L18.3 91.4 L18.4 91.0 L18.5 90.6 L18.8 90.2 L19.1 89.7 L19.5 89.2 L19.9 88.7 L20.5 88.1 L21.1 87.5 L21.8 86.9 L22.6 86.3 L23.4 85.7 L24.4 85.1 L25.4 84.5 L26.5 83.9 L27.7 83.3 L29.0 82.8 L30.4 82.2 L31.9 81.6 L33.4 81.0 L35.0 80.4 L36.7 79.9 L38.5 79.3 L40.3 78.8 L42.2 78.2 L44.1 77.7 L46.1 77.2 L48.2 76.6 L50.3 76.1 L52.5 75.5 L54.7 74.9 L57.0 74.3 L59.3 73.7 L61.6 73.1 L64.0 72.5 L66.5 71.8 L69.0 71.1 L71.5 70.4 L74.2 69.7 L77.0 69.0 L79.8 68.3 L82.8 67.6 L85.7 66.9 L88.8 66.1 L91.9 65.4 L95.0 64.6 L98.2 63.8 L101.4 63.0 L104.7 62.2 L107.9 61.4 L111.2 60.6 L114.5 59.8 L117.8 58.9 L121.1 58.1 L124.3 57.2 L127.6 56.3 L130.8 55.4 L134.0 54.6 L137.1 53.6 L140.2 52.7 L143.3 51.8 L146.6 50.8 L149.9 49.7 L153.4 48.6 L156.8 47.5 L160.4 46.3 L163.9 45.1 L167.5 43.9 L171.1 42.7 L174.7 41.5 L178.2 40.3 L181.7 39.1 L185.1 37.9 L188.5 36.8 L191.7 35.6 L194.8 34.5 L197.9 33.5 L200.7 32.5 L203.4 31.6 L206.0 30.7 L208.3 29.9 L210.4 29.2 L212.3 28.5 L214.0 28.0 L214.0 28.0 L212.3 28.5 L210.4 29.2 L208.3 29.9 L205.9 30.7 L203.4 31.5 L200.7 32.4 L197.8 33.3 L194.8 34.3 L191.6 35.4 L188.4 36.5 L185.0 37.5 L181.6 38.7 L178.0 39.8 L174.5 40.9 L170.9 42.1 L167.3 43.2 L163.7 44.3 L160.1 45.4 L156.5 46.5 L153.0 47.5 L149.6 48.5 L146.2 49.5 L142.9 50.4 L139.8 51.3 L136.7 52.1 L133.5 52.9 L130.3 53.7 L127.1 54.5 L123.8 55.2 L120.5 56.0 L117.3 56.8 L114.0 57.5 L110.7 58.2 L107.4 58.9 L104.1 59.7 L100.8 60.4 L97.6 61.0 L94.4 61.7 L91.2 62.4 L88.1 63.1 L85.0 63.7 L82.0 64.4 L79.1 65.0 L76.2 65.7 L73.4 66.3 L70.7 67.0 L68.1 67.6 L65.5 68.2 L63.1 68.8 L60.7 69.4 L58.3 70.0 L56.0 70.6 L53.7 71.1 L51.5 71.7 L49.3 72.2 L47.2 72.8 L45.1 73.3 L43.1 73.8 L41.1 74.3 L39.2 74.8 L37.3 75.3 L35.5 75.8 L33.8 76.2 L32.1 76.7 L30.4 77.1 L28.8 77.6 L27.3 78.0 L25.8 78.4 L24.4 78.9 L23.1 79.3 L21.8 79.8 L20.6 80.3 L19.4 80.8 L18.3 81.3 L17.2 81.8 L16.2 82.4 L15.3 83.0 L14.4 83.6 L13.6 84.3 L12.8 85.0 L12.1 85.7 L11.4 86.5 L10.8 87.3 L10.3 88.2 L9.9 89.2 L9.6 90.2 L9.4 91.2 L9.3 92.3 L9.4 93.4 L9.6 94.5 L10.0 95.5 L10.5 96.5 L11.1 97.4 L11.8 98.2 L12.6 98.9 L13.5 99.5 L14.4 100.1 L15.4 100.6 L16.4 101.0 L17.5 101.4 L18.6 101.7 L19.8 102.1 L21.1 102.4 L22.4 102.7 L23.8 103.0 L25.2 103.3 L26.7 103.6 L28.2 103.8 L29.7 104.0 L31.3 104.3 L33.0 104.5 L34.6 104.7 L36.3 104.8 L37.9 105.0 L39.6 105.1 L41.3 105.3 L43.0 105.3 L44.7 105.3 L46.3 105.3 L48.0 105.2 L49.7 105.1 L51.5 104.9 L53.4 104.6 L55.4 104.3 L57.4 104.0 L59.5 103.6 L61.6 103.1 L63.7 102.7 L65.8 102.2 L68.0 101.7 L70.1 101.2 L72.2 100.7 L74.3 100.2 L76.3 99.6 L78.3 99.1 L80.3 98.7 L82.1 98.2 L83.9 97.7 L85.5 97.3 L87.1 97.0 L88.5 96.6 L89.8 96.4 L91.0 96.2 L92.0 96.0Z" fill="#D2652B"/><circle cx="115" cy="72" r="50" stroke="currentColor" stroke-width="3.2"/><g clip-path="url(#sm-g)" stroke="currentColor" stroke-width="1.6" opacity=".45"><ellipse cx="115" cy="72" rx="19" ry="50"/><ellipse cx="115" cy="72" rx="38" ry="50"/><path d="M50 47H180M50 72H180M50 97H180"/></g><path d="M212.0 34.0 L211.2 34.0 L210.3 34.1 L209.2 34.1 L208.1 34.1 L206.9 34.1 L205.6 34.1 L204.2 34.1 L202.8 34.0 L201.3 34.0 L199.7 34.0 L198.1 34.0 L196.5 33.9 L194.8 33.9 L193.1 33.9 L191.3 33.9 L189.6 33.8 L187.8 33.8 L186.0 33.8 L184.3 33.8 L182.5 33.8 L180.8 33.8 L179.1 33.8 L177.5 33.8 L175.8 33.9 L174.2 33.9 L172.6 34.0 L170.9 34.0 L169.2 34.1 L167.5 34.2 L165.8 34.3 L164.1 34.4 L162.3 34.6 L160.6 34.7 L158.8 34.9 L157.0 35.0 L155.3 35.1 L153.5 35.2 L151.8 35.3 L150.0 35.5 L148.3 35.6 L146.6 35.7 L144.9 35.8 L143.2 35.9 L141.6 36.0 L140.0 36.1 L138.4 36.2 L136.9 36.3 L135.4 36.5 L134.0 36.6 L132.6 36.7 L131.2 36.8 L129.8 36.9 L128.4 37.0 L127.0 37.1 L125.6 37.3 L124.3 37.4 L122.9 37.5 L121.6 37.7 L120.3 37.8 L119.0 38.0 L117.8 38.2 L116.5 38.4 L115.3 38.6 L114.1 38.8 L112.9 39.0 L111.7 39.3 L110.6 39.6 L109.5 39.9 L108.3 40.2 L107.3 40.6 L106.2 41.0 L105.1 41.4 L104.1 41.9 L103.2 42.4 L102.2 42.9 L101.3 43.5 L100.4 44.1 L99.5 44.8 L98.7 45.4 L97.9 46.1 L97.1 46.8 L96.4 47.5 L95.7 48.3 L95.0 49.1 L94.4 49.9 L93.8 50.7 L93.2 51.5 L92.7 52.4 L92.3 53.3 L91.8 54.2 L91.5 55.1 L91.2 56.1 L90.9 57.2 L90.8 58.2 L90.7 59.4 L90.8 60.5 L91.0 61.6 L91.2 62.6 L91.5 63.5 L91.9 64.5 L92.4 65.4 L92.9 66.2 L93.4 67.0 L94.0 67.7 L94.6 68.5 L95.3 69.2 L96.0 69.8 L96.7 70.5 L97.5 71.1 L98.3 71.7 L99.1 72.2 L100.0 72.8 L100.8 73.3 L101.8 73.8 L102.7 74.3 L103.7 74.8 L104.7 75.2 L105.8 75.6 L106.8 76.1 L108.0 76.5 L109.2 76.9 L110.6 77.2 L111.9 77.6 L113.4 77.9 L114.8 78.2 L116.3 78.5 L117.9 78.7 L119.4 79.0 L121.0 79.2 L122.6 79.4 L124.3 79.7 L125.9 79.9 L127.5 80.1 L129.2 80.3 L130.8 80.6 L132.4 80.8 L134.0 81.0 L135.6 81.2 L137.1 81.5 L138.5 81.7 L139.9 82.0 L141.3 82.3 L142.5 82.5 L143.7 82.8 L145.0 83.2 L146.3 83.5 L147.5 83.9 L148.8 84.2 L150.1 84.6 L151.3 84.9 L152.6 85.3 L153.8 85.7 L155.0 86.1 L156.2 86.5 L157.3 86.9 L158.4 87.3 L159.5 87.7 L160.5 88.1 L161.4 88.5 L162.2 88.9 L163.0 89.3 L163.7 89.7 L164.3 90.1 L164.8 90.4 L165.2 90.8 L165.4 91.0 L165.5 91.2 L165.4 91.2 L165.3 91.2 L165.1 91.1 L165.0 90.9 L164.8 90.7 L164.7 90.5 L164.6 90.2 L164.6 90.0 L164.5 89.8 L164.5 89.6 L164.5 89.6 L164.4 89.6 L164.4 89.6 L164.3 89.7 L164.1 89.9 L163.9 90.1 L163.7 90.4 L163.4 90.7 L163.1 91.0 L162.8 91.3 L162.4 91.7 L162.0 92.0 L161.5 92.4 L161.0 92.8 L160.5 93.2 L160.0 93.6 L159.3 94.1 L158.6 94.5 L157.8 95.0 L157.0 95.5 L156.1 95.9 L155.1 96.4 L154.1 97.0 L153.0 97.5 L151.8 98.0 L150.7 98.5 L149.4 99.0 L148.2 99.5 L146.9 100.0 L145.6 100.5 L144.2 101.0 L142.9 101.5 L141.5 102.0 L140.1 102.5 L138.7 103.0 L137.3 103.4 L135.8 103.9 L134.4 104.3 L133.0 104.8 L131.6 105.2 L130.1 105.6 L128.7 106.0 L127.2 106.3 L125.8 106.7 L124.3 107.0 L122.7 107.3 L121.2 107.6 L119.7 107.9 L118.1 108.2 L116.5 108.5 L114.9 108.8 L113.2 109.1 L111.6 109.4 L109.9 109.8 L108.2 110.1 L106.5 110.5 L104.7 110.9 L102.9 111.3 L101.1 111.7 L99.3 112.1 L97.4 112.5 L95.5 113.0 L93.6 113.4 L91.6 113.9 L89.5 114.4 L87.2 114.9 L84.9 115.4 L82.5 115.9 L80.0 116.4 L77.4 116.9 L74.8 117.5 L72.2 118.0 L69.6 118.5 L67.0 119.1 L64.4 119.6 L61.8 120.1 L59.3 120.6 L56.8 121.0 L54.5 121.5 L52.2 121.9 L50.0 122.3 L47.9 122.7 L46.0 123.0 L44.3 123.3 L42.6 123.6 L41.2 123.8 L40.0 124.0 L40.0 124.0 L41.2 123.8 L42.7 123.6 L44.3 123.4 L46.1 123.2 L48.0 123.0 L50.1 122.8 L52.3 122.5 L54.6 122.3 L57.0 122.1 L59.5 121.8 L62.0 121.6 L64.6 121.3 L67.3 121.1 L69.9 120.8 L72.6 120.6 L75.2 120.3 L77.9 120.1 L80.5 119.8 L83.0 119.6 L85.5 119.4 L87.9 119.2 L90.2 119.0 L92.4 118.8 L94.4 118.6 L96.4 118.4 L98.3 118.3 L100.2 118.1 L102.1 117.9 L103.9 117.8 L105.7 117.6 L107.5 117.4 L109.3 117.3 L111.0 117.1 L112.8 116.9 L114.5 116.7 L116.1 116.5 L117.8 116.2 L119.4 116.0 L121.0 115.7 L122.6 115.5 L124.2 115.2 L125.8 114.9 L127.4 114.6 L128.9 114.3 L130.4 114.1 L132.0 113.8 L133.5 113.5 L135.0 113.2 L136.5 112.9 L138.0 112.7 L139.5 112.4 L141.0 112.1 L142.5 111.8 L144.0 111.5 L145.5 111.2 L147.0 110.9 L148.5 110.6 L150.0 110.3 L151.4 109.9 L152.8 109.6 L154.2 109.3 L155.6 108.9 L156.9 108.6 L158.2 108.2 L159.5 107.9 L160.8 107.5 L162.0 107.1 L163.2 106.7 L164.3 106.2 L165.4 105.8 L166.5 105.3 L167.5 104.8 L168.5 104.2 L169.4 103.7 L170.2 103.1 L171.1 102.5 L171.9 101.8 L172.7 101.2 L173.4 100.5 L174.1 99.7 L174.8 98.9 L175.4 98.1 L176.0 97.2 L176.5 96.2 L177.0 95.3 L177.4 94.2 L177.7 93.1 L177.8 91.9 L177.9 90.7 L177.9 89.5 L177.7 88.2 L177.3 87.0 L176.8 85.8 L176.2 84.7 L175.4 83.7 L174.6 82.8 L173.7 82.0 L172.7 81.3 L171.7 80.7 L170.7 80.2 L169.7 79.7 L168.6 79.3 L167.5 78.9 L166.4 78.5 L165.3 78.1 L164.1 77.8 L162.9 77.4 L161.7 77.1 L160.5 76.7 L159.2 76.4 L157.9 76.1 L156.6 75.8 L155.3 75.5 L154.0 75.1 L152.7 74.8 L151.4 74.5 L150.1 74.2 L148.8 73.8 L147.5 73.5 L146.3 73.2 L144.9 72.8 L143.5 72.5 L142.0 72.1 L140.5 71.8 L138.9 71.5 L137.3 71.2 L135.7 70.9 L134.1 70.6 L132.5 70.3 L130.8 70.0 L129.2 69.7 L127.6 69.4 L126.0 69.1 L124.4 68.8 L122.9 68.5 L121.4 68.1 L119.9 67.8 L118.6 67.5 L117.2 67.2 L116.0 66.9 L114.8 66.5 L113.8 66.2 L112.9 65.9 L112.0 65.5 L111.2 65.2 L110.4 64.8 L109.6 64.4 L108.9 64.1 L108.2 63.7 L107.5 63.3 L106.9 63.0 L106.3 62.6 L105.8 62.3 L105.3 61.9 L104.9 61.6 L104.5 61.3 L104.2 61.0 L103.9 60.7 L103.7 60.4 L103.5 60.2 L103.3 60.0 L103.2 59.8 L103.2 59.6 L103.1 59.5 L103.1 59.5 L103.2 59.4 L103.2 59.4 L103.2 59.5 L103.2 59.6 L103.3 59.7 L103.3 59.7 L103.3 59.6 L103.4 59.5 L103.5 59.3 L103.6 59.1 L103.8 58.8 L104.0 58.5 L104.3 58.2 L104.5 57.8 L104.9 57.4 L105.2 57.0 L105.6 56.6 L106.0 56.2 L106.5 55.8 L107.0 55.4 L107.5 55.0 L108.0 54.6 L108.5 54.2 L109.1 53.8 L109.7 53.3 L110.3 53.0 L110.9 52.6 L111.5 52.2 L112.1 51.8 L112.9 51.4 L113.6 51.0 L114.4 50.6 L115.3 50.2 L116.2 49.8 L117.2 49.4 L118.2 49.0 L119.2 48.6 L120.2 48.3 L121.3 47.9 L122.5 47.5 L123.6 47.1 L124.8 46.7 L126.0 46.4 L127.3 46.0 L128.5 45.6 L129.8 45.3 L131.1 44.9 L132.5 44.6 L133.8 44.2 L135.2 43.9 L136.6 43.5 L138.0 43.2 L139.4 42.9 L140.9 42.6 L142.4 42.3 L144.0 42.0 L145.6 41.7 L147.2 41.4 L148.9 41.2 L150.6 40.9 L152.3 40.7 L154.0 40.5 L155.7 40.3 L157.5 40.1 L159.2 39.9 L161.0 39.7 L162.7 39.6 L164.5 39.4 L166.2 39.3 L167.9 39.1 L169.6 38.9 L171.3 38.7 L172.9 38.5 L174.6 38.3 L176.2 38.1 L177.8 37.9 L179.4 37.7 L181.1 37.5 L182.8 37.3 L184.5 37.0 L186.2 36.8 L188.0 36.6 L189.7 36.4 L191.4 36.2 L193.2 36.0 L194.9 35.8 L196.5 35.6 L198.2 35.4 L199.8 35.2 L201.3 35.0 L202.8 34.8 L204.3 34.7 L205.6 34.5 L206.9 34.4 L208.1 34.3 L209.3 34.2 L210.3 34.1 L211.2 34.1 L212.0 34.0Z" fill="currentColor"/></svg>`;

module.exports = { VPLANE, truck, ship, plane, van, train, crane, stack, warehouse, heroScene, SCENES, truckSvg, mark };
