/* The vector plane, drawn on the filmed plane's own outline (seen from below, nose up):
   400 x 420 units, nose at (200,6), tail at (200,416), centre (200,211).
   Colours come from CSS variables so one drawing serves the film-toned and flat versions. */
const f = (v, d) => `style="fill:var(--vp-${v},${d})"`;
const S = `class="vp-l"`;
const mirror = s => `<g transform="translate(400 0) scale(-1 1)">${s}</g>`;

// one wing with everything on it (left side of the screen); the right side is its mirror
const wingL = `
<path ${S} ${f('wing', '#57544C')} d="M175 178L10 246L8 271L175 260Z"/>
<path ${f('slat', '#6E6A60')} d="M175 178L10 246L10.6 250.5L175 186Z"/>
<path ${f('flap', '#45433D')} d="M175 251L70 259L70 266.9L175 260Z"/>
<path ${f('aileron', '#4D4A43')} d="M69 259.4L30 263.6L30 269.6L69 266.9Z"/>
<path class="vp-l thin" fill="none" d="M175 251L70 259M69 259.4L30 263.6"/>
<rect ${f('fair', '#3C3A35')} x="73" y="255" width="6" height="25" rx="3"/>
<rect ${f('fair', '#3C3A35')} x="108" y="253" width="6" height="27" rx="3"/>
<rect ${f('fair', '#3C3A35')} x="150" y="250" width="6" height="26" rx="3"/>
<path ${S} fill="none" d="M10 246L5 232"/>
<g transform="translate(0 12)"><rect ${f('pylon', '#4A4943')} x="131" y="196" width="6" height="18" rx="2"/>
<path ${f('exhaust', '#2A2A28')} d="M127 205H141L139 217Q134 220 129 217Z"/>
<path ${S} ${f('eng', '#1C3A42')} d="M119 163Q119 150 134 150Q149 150 149 163L146.5 203Q146 211 134 211Q122 211 121.5 203Z"/>
<ellipse ${f('intake', '#0E1E22')} cx="134" cy="157" rx="12.5" ry="5.5"/>
<path ${f('lip', '#3E6E78')} d="M123 164Q134 161 145 164L145 166Q134 163 123 166Z"/>
<path fill="#FFFFFF" opacity=".14" d="M124.5 169L127.5 169L127 202L125 202Z"/></g>`;

const tailL = `
<path ${S} ${f('tail', '#57544C')} d="M190 372L118 404L118 416L194 410Z"/>
<path ${f('flap', '#45433D')} d="M193 403L121 409.6L118 416L194 410Z"/>`;

const VPLANE = `${wingL}${mirror(wingL)}${tailL}${mirror(tailL)}
<path ${S} ${f('body', '#E0913F')} d="M200 6C213 6 224 40 225 88L225 352C225 380 212 402 200 416C188 402 175 380 175 352L175 88C176 40 187 6 200 6Z"/>
<path ${f('fairing', '#D3883B')} d="M200 166C215 166 231 179 231 199L231 262C231 285 215 298 200 300C185 298 169 285 169 262L169 199C169 179 185 166 200 166Z"/>
<path ${f('shade', '#B86E2A')} opacity=".55" d="M175 88C176 40 187 6 200 6C192 12 184 40 182 88L182 352C182 377 190 398 200 416C188 402 175 380 175 352Z"/>
<path ${f('shade', '#B86E2A')} opacity=".55" d="M225 88C224 40 213 6 200 6C208 12 216 40 218 88L218 352C218 377 210 398 200 416C212 402 225 380 225 352Z"/>
<rect fill="#FFF3DE" opacity=".22" x="196" y="34" width="8" height="330" rx="4"/>
<path class="vp-l thin" fill="none" d="M188 30Q200 25 212 30M177 62H223M176 122H224M176 318H224M178 362H222"/>
<rect class="vp-l thin" fill="none" x="188" y="128" width="24" height="26" rx="2"/>
<rect class="vp-l thin" fill="none" x="188" y="322" width="24" height="24" rx="2"/>
<rect ${f('door', '#B86E2A')} x="196" y="50" width="8" height="26" rx="2"/>
<rect ${f('strut', '#3A3A36')} x="185.5" y="232" width="3" height="30" rx="1"/>
<rect ${f('strut', '#3A3A36')} x="211.5" y="232" width="3" height="30" rx="1"/>
<rect ${f('tyre', '#15181A')} x="179" y="256" width="7" height="16" rx="3"/>
<rect ${f('tyre', '#15181A')} x="188" y="256" width="7" height="16" rx="3"/>
<rect ${f('tyre', '#15181A')} x="205" y="256" width="7" height="16" rx="3"/>
<rect ${f('tyre', '#15181A')} x="214" y="256" width="7" height="16" rx="3"/>
<rect ${f('tyre', '#15181A')} x="197" y="62" width="6" height="11" rx="2.5"/>
<circle ${f('beacon', '#E0442E')} cx="200" cy="160" r="3"/>
<circle ${f('beacon', '#E0442E')} cx="200" cy="338" r="2.4"/>
<circle ${f('apu', '#2A2A28')} cx="200" cy="411" r="2"/>
<circle ${f('navg', '#3FA36B')} cx="13" cy="257" r="2.4"/>
<circle ${f('navr', '#E0442E')} cx="387" cy="257" r="2.4"/>`;

module.exports = { VPLANE };
