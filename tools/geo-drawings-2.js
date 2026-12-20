// Approved drawings for the Sec 3-4 Geography tools (copied from tuition-content/geog-src/tool-drawings-2.js; do not redraw).
(TT => {
const exports = {};
// Approved still pictures for the Sec 3-4 Geography tools. Copy these shapes exactly and only add movement.
// Every picture is 520 x 300. Groups with an id are the parts to animate or step through.
const K = '#14161f', SKY = '#dff1ff', NIGHT = '#b9c6e6', SEA = '#8ecbef', LAND = '#c9a46a', MANTLE = '#f2b38f', OCEAN = '#4f6d94', HOT = '#ff5a2e', WARM = '#d6336c', COOL = '#1e5fbf';
const t = (x, y, s, a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="14" font-weight="700" fill="${K}" stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${s}</text>`;
const p = (d, fill, x = '') => `<path d="${d}" fill="${fill}" stroke="${K}" stroke-width="1.5" stroke-linejoin="round" ${x}/>`;
const arr = (x1, y1, x2, y2, c = K, w = 4, dash = '') => { const a = Math.atan2(y2 - y1, x2 - x1), q = s => `${(x2 - 12 * Math.cos(a + s)).toFixed(1)} ${(y2 - 12 * Math.sin(a + s)).toFixed(1)}`; return `<path d="M${x1} ${y1}L${x2} ${y2}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${dash ? `stroke-dasharray="${dash}"` : ''}/><path d="M${q(0.5)}L${x2} ${y2}L${q(-0.5)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`; };
const g = (id, s) => `<g id="${id}">${s}</g>`;
const svg = s => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 300">${s}</svg>`;
const rect = (y, h, f, x = 0, w = 520) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
const cloud = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 38a20 20 0 0 1 6 -38a28 28 0 0 1 52 -4a22 22 0 0 1 34 18a14 14 0 0 1 -2 24Z" fill="#fff" stroke="${K}" stroke-width="2"/>`;
const rain = a => a.map(([x, y]) => `<path d="M${x} ${y}l-4 13" stroke="${COOL}" stroke-width="3" stroke-linecap="round"/>`).join('');
const sun = (x, y) => `<circle cx="${x}" cy="${y}" r="17" fill="#ffcc29" stroke="${K}" stroke-width="2"/>`;

// ---- Land and sea breeze. Wind is named after where it comes from.
const breeze = day => { const A = day ? 1 : 0; return svg(rect(0, 300, day ? SKY : NIGHT)
  + rect(220, 80, SEA, 0, 262) + p('M262 220L290 206H525V305H262Z', LAND)
  + (day ? sun(262, 30) : `<path d="M268 14a17 17 0 1 0 8 28a14 14 0 0 1 -8 -28Z" fill="#fff6c9" stroke="${K}" stroke-width="2"/>`)
  + g('pressure', t(110, 250, day ? 'cooler sea' : 'warmer sea') + t(110, 270, day ? 'higher pressure' : 'lower pressure') + t(410, 250, day ? 'warmer land' : 'cooler land') + t(410, 270, day ? 'lower pressure' : 'higher pressure'))
  + g('rise', A ? arr(440, 190, 440, 96, WARM) + t(452, 146, 'warm air', 'start') + t(452, 163, 'rises', 'start') : arr(80, 200, 80, 96, WARM) + t(68, 146, 'warm air', 'end') + t(68, 163, 'rises', 'end'))
  + g('wind', A ? arr(150, 188, 372, 188, COOL, 6) + t(261, 174, 'sea breeze') : arr(372, 188, 150, 188, COOL, 6) + t(261, 174, 'land breeze'))
  + g('return', A ? arr(400, 78, 120, 78) + t(260, 66, 'air moves out to sea') : arr(120, 78, 400, 78) + t(260, 66, 'air moves over the land'))
  + g('sink', A ? arr(80, 96, 80, 200, COOL) + t(68, 146, 'cool air', 'end') + t(68, 163, 'sinks', 'end') : arr(440, 96, 440, 190, COOL) + t(452, 146, 'cool air', 'start') + t(452, 163, 'sinks', 'start'))
  + t(12, 24, day ? 'Day' : 'Night', 'start')); };
exports.seabreeze = breeze(true); exports.landbreeze = breeze(false);

exports.relief = svg(rect(0, 300, SKY) + rect(252, 48, SEA, 0, 92) + p('M92 252L150 226L262 96L286 112L390 226L525 246V305H92Z', LAND)
  + g('s1', arr(14, 232, 84, 232, COOL, 6) + t(12, 212, 'moist wind', 'start'))
  + g('s2', arr(128, 212, 206, 120, COOL, 6) + t(150, 152, 'air rises', 'end') + t(150, 169, 'and cools', 'end'))
  + g('s3', cloud(186, 42, 1.05) + t(170, 34, 'condenses: cloud', 'end')) + g('s4', rain([[202, 90], [216, 94], [232, 90], [214, 112], [200, 116], [226, 108]]) + t(178, 100, 'rain', 'end'))
  + g('s5', arr(312, 112, 396, 204, WARM, 6) + t(372, 140, 'drier air sinks', 'start') + t(372, 157, 'and warms', 'start'))
  + t(206, 270, 'windward side') + t(424, 270, 'leeward side (rain shadow)'));

exports.convection = svg(rect(0, 300, SKY) + rect(236, 64, LAND) + `<path d="M0 236H520" stroke="#3d9a46" stroke-width="9"/>`
  + g('s1', sun(54, 40) + [[82, 62, 150, 206], [92, 46, 220, 206]].map(a => arr(...a, '#d99a00')).join('') + t(260, 268, 'the sun heats the ground; the ground heats the air above it'))
  + g('s2', arr(250, 222, 250, 170, WARM, 6) + arr(292, 222, 292, 170, WARM, 6) + arr(334, 222, 334, 170, WARM, 6) + t(350, 198, 'warm, moist air rises', 'start'))
  + g('s3', cloud(222, 46, 1.5) + t(372, 60, 'cools, condenses:', 'start') + t(372, 77, 'tall cloud', 'start'))
  + g('s4', rain([[240, 116], [262, 120], [284, 116], [306, 120], [328, 116], [251, 140], [273, 144], [295, 140], [317, 144]]) + t(222, 136, 'heavy rain', 'end')));

// ---- Greenhouse effect. Thick short-wave arrows in; long-wave arrows out, some absorbed and sent back.
const gh = more => svg(rect(0, 300, '#101a3a') + rect(96, 160, '#bfe3ff') + rect(256, 44, '#6fae62') + `<path d="M0 96H520" stroke="#fff" stroke-width="2" stroke-dasharray="8 6"/>`
  + sun(40, 34) + t(14, 78, 'space', 'start') + t(512, 252, 'atmosphere', 'end').replace('y="252"', 'y="128"').replace('x="512"', 'x="246"').replace('"end"', '"middle"') + t(260, 284, "Earth's surface")
  + g('in', arr(62, 48, 150, 246, '#f0a800', 7) + t(96, 222, 'short-wave', 'end') + t(96, 239, 'radiation', 'end'))
  + g('reflect', arr(160, 246, 212, 22, '#f0a800', 3) + t(222, 34, 'some is reflected', 'start'))
  + g('gas', (more ? [[300, 140], [330, 168], [356, 138], [386, 166], [412, 140], [440, 168], [466, 142], [318, 154], [372, 152], [428, 154], [486, 162]] : [[310, 150], [366, 160], [420, 148], [474, 160]]).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#8a4fd0" stroke="#fff" stroke-width="2"/>`).join('') + t(382, 122, more ? 'more greenhouse gases' : 'greenhouse gases'))
  + g('out', arr(292, 246, 292, 176, HOT, 5) + t(278, 206, 'long-wave', 'end') + t(278, 223, 'radiation', 'end'))
  + g('escape', more ? arr(500, 132, 500, 60, HOT, 3) + t(490, 74, 'less escapes', 'end') : [462, 500].map(x => arr(x, 132, x, 60, HOT, 4)).join('') + t(446, 74, 'some escapes', 'end'))
  + g('back', (more ? [340, 376, 412, 448] : [354, 402]).map(x => arr(x, 182, x, 246, HOT, more ? 5 : 4)).join('') + t(more ? 394 : 378, 214, more ? 'more sent back' : 'some sent back')));
exports.greenhouse = gh(false); exports.enhanced = gh(true);

// ---- Sea floor: equal bands on both sides of the ridge, oldest furthest away.
const band = [['N', 0], ['R', 1], ['N', 2], ['R', 3]], W = 52;
exports.seafloor = svg(rect(0, 110, SEA) + rect(110, 190, MANTLE)
  + band.map(([m, i]) => g('band' + (i + 1), [-1, 1].map(s => { const x = s > 0 ? 260 + i * W : 260 - (i + 1) * W, y = 110; return `<rect x="${x}" y="${y}" width="${W}" height="46" fill="${m === 'N' ? OCEAN : '#dfe6f0'}" stroke="${K}" stroke-width="1.5"/>` + (m === 'R' ? `<path d="M${x + 8} 148l14 -30M${x + 24} 148l14 -30" stroke="${K}" stroke-width="2"/>` : '') + t(x + W / 2, 138, m); }).join(''))).join('')
  + p('M0 110H52V156H0Z', '#8d99ad') + p('M468 110H520V156H468Z', '#8d99ad')
  + g('ridge', p('M228 110L252 86L260 92L268 86L292 110Z', '#3a4358') + p('M254 94H266V176Q300 196 260 212Q220 196 254 176Z', HOT) + t(260, 76, 'mid-ocean ridge') + t(260, 236, 'magma rises'))
  + g('spread', arr(190, 100, 120, 100) + arr(330, 100, 400, 100))
  + g('age', arr(212, 178, 60, 178) + arr(308, 178, 460, 178) + t(128, 200, 'older rock') + t(392, 200, 'older rock'))
  + g('sediment', p('M0 110V96Q60 100 104 109L104 110Z', '#b58a50') + p('M520 110V96Q460 100 416 109L416 110Z', '#b58a50') + t(62, 84, 'thicker sediment') + t(458, 84, 'thicker sediment'))
  + t(260, 268, 'N = normal polarity (same as today)') + t(260, 288, 'R = reversed polarity (striped)') + t(10, 24, 'sea', 'start'));

// ---- Volcanoes, earthquake focus.
exports.strato = svg(rect(0, 300, SKY) + rect(220, 80, '#a98048')
  + p('M110 222L226 78H294L410 222Z', '#8a5a3a') + `<path d="M140 222L236 86M172 222L244 88M380 222L284 86M348 222L276 88" stroke="#e0b48a" stroke-width="6"/>`
  + g('magma', p('M250 78H270V232Q330 250 260 278Q190 250 250 232Z', HOT)) + g('ash', [[186, 36, 1.05], [246, 30, 1.05]].map(([x, y, s]) => cloud(x, y, s).replace('#fff', '#7d828e')).join('') + t(388, 34, 'ash and gas', 'start'))
  + g('pyro', arr(310, 92, 416, 198, '#5a5f6b', 7) + t(392, 148, 'pyroclastic flow', 'start'))
  + g('labels', t(20, 120, 'steep sides', 'start') + t(20, 256, 'layers of ash and lava', 'start') + `<path d="M104 242L160 200" stroke="${K}" stroke-width="1.5"/>` + t(322, 268, 'thick (viscous) magma', 'start')));
exports.shield = svg(rect(0, 300, SKY) + rect(220, 80, '#a98048')
  + p('M10 222Q170 178 236 168H284Q350 178 510 222Z', '#8a5a3a') + `<path d="M70 222Q190 190 244 182M450 222Q330 190 276 182" fill="none" stroke="#c98a5e" stroke-width="5"/>`
  + g('magma', p('M250 168H270V232Q330 250 260 278Q190 250 250 232Z', HOT)) + g('fountain', p('M248 168Q252 140 244 130Q258 140 260 118Q264 140 276 130Q268 142 272 168Z', HOT) + t(290, 132, 'gentle eruption', 'start'))
  + g('lava', `<path d="M270 169Q350 178 440 203" fill="none" stroke="${HOT}" stroke-width="7" stroke-linecap="round"/>` + t(424, 178, 'lava flows far', 'start'))
  + g('labels', t(20, 170, 'gentle slopes, wide base', 'start') + t(322, 268, 'runny (less viscous) magma', 'start')));
const FX = 286, FY = 202;
exports.quake = svg(rect(0, 300, SKY) + p('M0 96H218L330 305H0Z', LAND) + p('M218 96H525V305H330Z', '#b58a50')
  + g('fault', `<path d="M218 96L330 305" stroke="${K}" stroke-width="4"/>` + t(342, 284, 'fault', 'start')) + g('slip', arr(216, 190, 252, 254) + arr(340, 214, 304, 152))
  + g('waves', [30, 58, 86].map(r => `<circle cx="${FX - 18}" cy="${FY - 12}" r="${r}" fill="none" stroke="#c4001f" stroke-width="3" stroke-dasharray="7 5"/>`).join('') + t(368, 190, 'seismic waves', 'start'))
  + g('focus', `<circle cx="${FX - 18}" cy="${FY - 12}" r="9" fill="#c4001f" stroke="#fff" stroke-width="2"/>` + t(FX - 2, FY + 26, 'focus', 'start'))
  + g('epicentre', `<path d="M268 190V100" stroke="${K}" stroke-width="2" stroke-dasharray="4 4"/><path d="M268 96l-9 -18h18Z" fill="#1e5fbf" stroke="${K}" stroke-width="1.5"/>` + t(268, 66, 'epicentre'))
  + g('town', [[392, 66], [418, 54], [444, 70]].map(([x, y]) => `<rect x="${x}" y="${y}" width="20" height="${96 - y}" fill="#d9dde6" stroke="${K}"/>`).join('') + t(428, 44, 'town')));

// ---- Monsoons. Made-up map shapes. Wind arrows bend after crossing the equator (right in the north, left in the south).
const curve = (id, d, x, y, a) => g(id, `<path d="${d}" fill="none" stroke="${COOL}" stroke-width="6" stroke-linecap="round"/><path transform="translate(${x} ${y}) rotate(${a})" d="M-13 -8L0 0L-13 8" fill="none" stroke="${COOL}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`);
const mons = ne => svg(rect(0, 300, SEA) + p('M70 -5H470L452 40L420 72L372 62L330 84L286 66L230 88L190 64L140 80L96 46Z', LAND) + p('M338 250L372 232L420 236L470 226L506 252L500 305H344Z', LAND)
  + `<path d="M0 196H520" stroke="${K}" stroke-width="2" stroke-dasharray="9 6"/>` + t(8, 190, 'Equator', 'start')
  + g('pressure', t(262, 30, ne ? 'Asia: cold, higher pressure' : 'Asia: hot, lower pressure') + t(424, 268, 'Australia:') + t(424, 286, ne ? 'lower pressure' : 'higher pressure'))
  + (ne ? curve('wind', 'M372 92L262 156', 258, 159, 150) + curve('bend', 'M236 176C214 190 212 226 320 250', 324, 251, 14) + t(330, 140, 'northeast wind', 'start') + g('bendlabel', t(204, 250, 'bends left after', 'end') + t(204, 267, 'the equator', 'end'))
    : curve('wind', 'M332 262C262 250 200 226 196 198', 195, 194, -94) + curve('bend', 'M196 190C196 178 208 172 232 168', 237, 167, -10) + t(258, 232, 'southeast wind', 'start') + g('bendlabel', t(214, 141, 'bends right after the equator:', 'end') + t(214, 158, 'southwest wind', 'end')))
  + `<circle cx="250" cy="163" r="6" fill="#c4001f" stroke="#fff" stroke-width="2"/>` + t(262, 182, 'Singapore', 'start')
  + t(12, 24, ne ? 'Dec to Mar' : 'Jun to Sep', 'start').replace('font-size="14"', 'font-size="13"'));
exports.monsoonNE = mons(true); exports.monsoonSW = mons(false);

// ---- Life cycle of a destination. Draw each stage in turn; s6a and s6b are the two possible endings.
const num = (n, x, y) => `<circle cx="${x}" cy="${y}" r="12" fill="#fff" stroke="${K}" stroke-width="2"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="${K}">${n}</text>`;
const seg = (id, d, extra, dash = '') => g(id, `<path d="${d}" fill="none" stroke="#c4001f" stroke-width="5" stroke-linecap="round" ${dash ? `stroke-dasharray="${dash}"` : ''}/>` + extra);
exports.lifecycle = svg(rect(0, 300, '#fff') + `<path d="M40 20V262H508" fill="none" stroke="${K}" stroke-width="2"/>` + [104, 172, 262, 336, 400].map(x => `<path d="M${x} 262V120" stroke="#c9ccd6" stroke-width="1.5" stroke-dasharray="4 5"/>`).join('')
  + t(274, 286, 'Time (example curve, no real place)') + t(12, 14, 'Number of tourists', 'start')
  + seg('s1', 'M42 254Q74 252 104 246', num(1, 74, 230)) + seg('s2', 'M104 246Q142 238 172 218', num(2, 134, 216)) + seg('s3', 'M172 218Q214 188 262 128', num(3, 204, 166))
  + seg('s4', 'M262 128Q298 92 336 80', num(4, 290, 78)) + seg('s5', 'M336 80Q370 72 400 72', num(5, 368, 52))
  + seg('s6a', 'M400 72Q446 80 496 168', t(452, 176, '6 Decline', 'middle'), '10 8') + seg('s6b', 'M400 72Q442 70 496 34', t(440, 34, '6 Rejuvenation'), '2 9')
  + g('key', ['1 Exploration', '2 Involvement', '3 Development', '4 Consolidation', '5 Stagnation'].map((s, i) => t(52, 44 + i * 19, s, 'start')).join('')));

TT.geoDrawings2 = exports;
})(globalThis.TT = globalThis.TT || {});
