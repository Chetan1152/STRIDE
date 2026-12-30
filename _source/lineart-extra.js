/* Build 4 line art: container doors, perspective yard, top-down ship and plane. */
const K = ['k-rust', 'k-teal', 'k-ochre', 'k-green', 'k-navy', 'k-sand'];
const kc = n => ` class="${K[((n % K.length) + K.length) % K.length]}"`;
const r = (x, y, w, h, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${extra}/>`;

/* One container door leaf, drawn to fill its box (non-scaling strokes). side: 'l' | 'r' */
const doorLeaf = side => {
  let ribs = '';
  for (let x = 30; x < 400; x += 26) ribs += `M${x} 40V860`;
  const rods = [110, 290].map(x => `<path d="M${x} 20V880"/><path class="thin" d="M${x - 10} 60H${x + 10}M${x - 10} 840H${x + 10}M${x - 10} 300H${x + 10}M${x - 10} 600H${x + 10}"/><g class="handle" data-x="${x}"><path d="M${x} 470H${x + (side === 'l' ? 60 : -60)}"/>${r(x + (side === 'l' ? 52 : -60), 462, 8, 16)}</g>`).join('');
  return `<svg class="leaf" viewBox="0 0 400 900" preserveAspectRatio="none" aria-hidden="true"><g class="la ns">
  ${r(6, 6, 388, 888, ' class="k-door"')}<path class="thin" d="${ribs}"/>${rods}
  <path class="thin" d="${side === 'l' ? 'M360 120h18v40h-18z' : 'M22 120h18v40h-18z'}"/>
</g></svg>`;
};

/* One-point perspective container yard, vanishing point at (800, 430) */
const yard = () => {
  const VP = [800, 430];
  const at = (x, y, t) => [VP[0] + (x - VP[0]) * t, VP[1] + (y - VP[1]) * t];
  let s = '';
  // ground and lane lines converge to the vanishing point
  s += `<path d="M0 900L${VP[0]} ${VP[1]}M1600 900L${VP[0]} ${VP[1]}"/>`;
  s += `<path class="thin" d="M0 ${VP[1]}H1600"/>`;
  s += `<path class="dash lane" d="M800 900L800 ${VP[1] + 8}"/>`;
  // container stacks on both sides, shrinking toward the vanishing point
  [[-1], [1]].forEach(([dir]) => {
    for (let k = 0; k < 7; k++) {
      const t = Math.pow(.7, k), t2 = Math.pow(.7, k + .85);
      const xo = 800 + dir * 760, rows = [3, 4, 2, 4, 3, 3, 2][k];
      for (let row = 0; row < rows; row++) {
        const yb = 900 - row * 150, yt = yb - 140;
        const [ax, ay] = at(xo, yb, t), [bx, by] = at(xo, yt, t), [cx, cy] = at(xo, yt, t2), [dx, dy] = at(xo, yb, t2);
        const acc = kc(k * 2 + row * 3 + (dir > 0 ? 1 : 0));
        s += `<path${acc} d="M${ax.toFixed(1)} ${ay.toFixed(1)}L${bx.toFixed(1)} ${by.toFixed(1)}L${cx.toFixed(1)} ${cy.toFixed(1)}L${dx.toFixed(1)} ${dy.toFixed(1)}Z"/>`;
        let ribs = '';
        for (let q = 1; q < 6; q++) { const u = t + (t2 - t) * q / 6; const [px, py] = at(xo, yb - 10, u), [qx, qy] = at(xo, yt + 10, u); ribs += `M${px.toFixed(1)} ${py.toFixed(1)}L${qx.toFixed(1)} ${qy.toFixed(1)}`; }
        s += `<path class="thin" d="${ribs}"/>`;
      }
    }
  });
  return `<svg class="yard" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g class="la">${s}</g></svg>`;
};

/* Top-down container ship, bow pointing up. viewBox 0 0 220 900 */
const topShip = () => {
  let boxes = '';
  for (let row = 0; row < 26; row++) for (let col = 0; col < 6; col++) {
    const y = 150 + row * 22, x = 38 + col * 24;
    boxes += r(x, y, 22, 20, kc(row * 2 + col * 5 + (row >> 2)));
  }
  return `<svg class="top-ship" viewBox="0 0 220 900" aria-hidden="true"><g class="la">
  <path class="k-hull" d="M110 6C150 60 196 120 200 200V800Q200 860 170 880H50Q20 860 20 800V200C24 120 70 60 110 6Z"/>
  <path class="thin" d="M110 40V120M60 120H160"/>
  ${boxes}
  ${r(40, 740, 140, 70, ' class="k-white"')}<path class="thin" d="M50 760H170M50 780H170"/>${r(92, 820, 36, 30, ' class="k-rust"')}
</g></svg>`;
};

/* Top-down plane, nose up. viewBox 0 0 600 560 */
const topPlane = () => `<svg class="top-plane" viewBox="0 0 600 560" aria-hidden="true"><g class="la">
  <path class="k-stone" d="M324 190L588 300V322L324 270ZM276 190L12 300V322L276 270Z"/>
  <path class="k-white" d="M300 10Q322 10 324 60V420L380 470V492L310 476L300 540L290 476L220 492V470L276 420V60Q278 10 300 10Z"/>
  <path class="k-rust" d="M290 476L300 540L310 476L300 470Z"/>
  ${r(398, 250, 22, 54, ' rx="10" class="k-navy"')}${r(180, 250, 22, 54, ' rx="10" class="k-navy"')}
  <path class="thin dash" d="M300 60V400"/>
  <path class="thin" d="M286 40Q300 30 314 40"/>
</g></svg>`;

module.exports = { doorLeaf, yard, topShip, topPlane };
