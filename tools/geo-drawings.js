// Approved drawings for the Geography tools (copied from tuition-content/geog-src/tool-drawings.js; do not redraw).
(TT => {
const exports = {};
// Approved still pictures for the Geography tools. The coding chat copies these shapes and only adds movement.
// Every picture is 520 x 300. Groups with an id are the parts to animate.
const K = '#14161f', SKY = '#dff1ff', SEA = '#8ecbef', OCEAN = '#4f6d94', LAND = '#c9a46a', MANTLE = '#f2b38f', HOT = '#ff5a2e', NEW = '#3a4358';
const t = (x, y, s, a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="14" font-weight="700" fill="${K}" stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${s}</text>`;
const p = (d, fill, x = '') => `<path d="${d}" fill="${fill}" stroke="${K}" stroke-width="1.5" stroke-linejoin="round" ${x}/>`;
const arr = (x1, y1, x2, y2) => { const a = Math.atan2(y2 - y1, x2 - x1), q = s => `${(x2 - 12 * Math.cos(a + s)).toFixed(1)} ${(y2 - 12 * Math.sin(a + s)).toFixed(1)}`; return `<path d="M${x1} ${y1}L${x2} ${y2}M${q(0.5)}L${x2} ${y2}L${q(-0.5)}" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`; };
const quake = (x, y) => `<path d="M${x - 14} ${y}l7 -10l7 14l7 -14l7 10" fill="none" stroke="#fff" stroke-width="6"/><path d="M${x - 14} ${y}l7 -10l7 14l7 -14l7 10" fill="none" stroke="#c4001f" stroke-width="3"/>`;
const g = (id, s) => `<g id="${id}">${s}</g>`;
const svg = s => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 300">${s}</svg>`;
const rect = (y, h, f) => `<rect x="0" y="${y}" width="520" height="${h}" fill="${f}"/>`;
const base = rect(0, 300, SKY) + rect(150, 150, MANTLE);
const mantle = t(12, 290, 'mantle (solid, flows very slowly)', 'start');

exports.divo = svg(rect(0, 120, SEA) + rect(120, 180, MANTLE)
  + g('left', p('M-5 120H190L240 90L252 90V170H-5Z', OCEAN)) + g('right', p('M525 120H330L280 90L268 90V170H525Z', OCEAN))
  + g('newcrust', p('M205 111L240 90H252V170H205Z', NEW) + p('M315 111L280 90H268V170H315Z', NEW))
  + g('magma', p('M252 92H268V170Q300 190 260 206Q220 190 252 170Z', HOT))
  + g('labels', t(260, 74, 'mid-ocean ridge (volcanoes)') + t(60, 40, 'sea') + t(392, 198, 'new crust') + `<path d="M356 190L312 160" stroke="${K}" stroke-width="1.5"/>` + t(90, 152, 'oceanic plate') + t(440, 152, 'oceanic plate') + t(300, 236, 'magma rises'))
  + g('quake', quake(172, 150) + t(172, 192, 'earthquake')) + g('arrows', arr(110, 100, 55, 100) + arr(410, 100, 465, 100)) + mantle);

exports.divc = svg(base
  + g('left', p('M-5 90H180L214 170H-5Z', LAND)) + g('right', p('M525 90H340L306 170H525Z', LAND))
  + g('block', p('M193 120H327L306 170H214Z', '#b58a50')) + g('magma', p('M252 120H262V172Q290 188 257 202Q226 188 252 172Z', HOT))
  + g('volcano', p('M232 120L252 94H262L282 120Z', '#7a4a30'))
  + g('labels', t(260, 60, 'rift valley') + t(90, 135, 'continental plate') + t(430, 135, 'continental plate') + t(340, 208, 'magma rises') + t(200, 222, 'fault') + `<path d="M200 208L205 152" stroke="${K}" stroke-width="1.5"/>`)
  + g('quake', quake(395, 178) + t(440, 186, 'earthquake', 'start').replace('x="440"', 'x="416"')) + g('arrows', arr(120, 75, 65, 75) + arr(400, 75, 455, 75)) + mantle);

// Oceanic plate: an even slab that bends down at the trench. The wedge of mantle above it melts.
const slab = 'M-5 112H150Q178 114 196 134L330 262L304 290L170 172Q160 162 146 162H-5Z';
const conv = over => svg(rect(0, 300, over === 'land' ? SKY : SEA) + rect(140, 160, MANTLE)
  + (over === 'land' ? `<path d="M0 78H214L212 84L196 134L150 112H0Z" fill="${SEA}"/>` : '')
  + g('slab', p(slab, OCEAN))
  + (over === 'land'
    ? g('over', p('M196 134L212 84H262L284 66L300 72L322 44H334L356 70L378 58L402 84H525V180H244Z', LAND) + `<path d="M232 108Q256 92 276 108T320 108T364 108T404 108M244 134Q268 118 288 134T332 134T376 134T416 134" fill="none" stroke="#7d5a2c" stroke-width="2.5"/>`)
    : g('over', p('M196 134L214 112H525V160H224Z', OCEAN) + p('M296 112L322 64H334L360 112Z', '#7a4a30') + `<path d="M0 78H520" stroke="#fff" stroke-width="2" stroke-dasharray="10 6"/>`))
  + g('melt', `<ellipse cx="328" cy="212" rx="30" ry="12" fill="${HOT}" stroke="${K}"/>`) + g('magma', p(`M322 204L325 ${over === 'land' ? 46 : 66}H331L334 204Z`, HOT))
  + g('water', [[268, 192], [284, 208], [300, 222]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#fff" stroke="#1e5fbf" stroke-width="2"/>`).join(''))
  + g('labels', (over === 'land' ? t(328, 30, 'volcano') + t(444, 76, 'fold mountains') + t(452, 160, 'continental plate') : t(328, 54, 'volcanic island arc') + t(440, 142, 'oceanic plate') + t(50, 70, 'sea level'))
    + t(176, over === 'land' ? 66 : 100, 'trench') + t(64, 142, over === 'land' ? 'oceanic plate' : 'denser plate') + t(366, 216, 'mantle melts', 'start'))
  + g('quake', quake(212, 168) + t(150, 218, 'earthquake')) + g('arrows', arr(40, 98, 95, 98) + arr(500, over === 'land' ? 112 : 98, 445, over === 'land' ? 112 : 98)) + t(12, 290, 'mantle (solid)', 'start'));
exports.coc = conv('land');
exports.coo = conv('sea');

exports.ccc = svg(base
  + g('left', p('M-5 100H170L262 190H-5Z', LAND)) + g('right', p('M525 100H350L262 190H525Z', '#b58a50'))
  + g('folds', p('M160 100L190 74L206 84L238 46L258 64L284 36L312 78L330 68L360 100L300 190H222Z', '#a98048') + `<path d="M178 104Q200 82 218 104T262 104T304 104T344 104M196 128Q216 106 236 128T280 128T322 128M212 152Q232 132 248 152T290 152" fill="none" stroke="#5f4320" stroke-width="3"/>`)
  + g('labels', t(260, 24, 'fold mountains') + t(80, 150, 'continental plate') + t(440, 150, 'continental plate')) + g('quake', quake(262, 208) + t(262, 238, 'earthquake')) + g('arrows', arr(60, 84, 118, 84) + arr(460, 84, 402, 84)) + mantle);

// ---- Water cycle, Sec 1. Solid hill: rock fills everything, then soil, then the surface on top.
const num = (n, x, y) => `<circle cx="${x}" cy="${y}" r="15" fill="#fff" stroke="${K}" stroke-width="2"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="17" font-weight="800" fill="${K}">${n}</text>`;
const top = 'M520 112L430 78Q400 66 372 82L300 128L236 170L150 206';
const drop = (x, y) => `<circle cx="${x}" cy="${y}" r="4" fill="#1e5fbf" stroke="#fff"/>`, vap = (x, y) => `<circle cx="${x}" cy="${y}" r="4" fill="#fff" stroke="#1e5fbf" stroke-width="2"/>`;
const dots = (f, a) => a.map(q => f(...q)).join('');
const wc = paved => svg(rect(0, 300, SKY) + `<path d="${top}V300H520Z" fill="#8a8d98"/><path d="${top}V232L246 200L312 158L380 114Q404 100 428 112L520 146Z" fill="#a0744a"/><path d="${top}" fill="none" stroke="${paved ? '#4b4f5a' : '#3d9a46'}" stroke-width="9" stroke-linejoin="round"/>`
  + `<path d="M0 206H150V300H0Z" fill="#2f6fe0"/>` + `<path d="M236 166L150 202" stroke="#5aa9f0" stroke-width="10" stroke-linecap="round"/>`
  + `<g fill="#fff" stroke="${K}" stroke-width="2"><path d="M250 62a20 20 0 0 1 6 -38a28 28 0 0 1 52 -4a22 22 0 0 1 34 18a14 14 0 0 1 -2 24Z"/></g>`
  + (paved ? [[404, 34, 26, 40], [440, 40, 30, 42], [474, 62, 24, 36]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#d9dde6" stroke="${K}"/><path d="M${x + 6} ${y + 9}h${w - 12}M${x + 6} ${y + 19}h${w - 12}M${x + 6} ${y + 29}h${w - 12}" stroke="#5a6680" stroke-width="4" stroke-dasharray="5 4"/>`).join('') + `<path d="M510 109v-8" stroke="#6b4a2a" stroke-width="4"/><path d="M501 103L510 76L519 103Z" fill="#2f7a3a" stroke="${K}"/>`
    : [[404, 72], [428, 78], [454, 88], [480, 98], [504, 106]].map(([x, y]) => `<path d="M${x} ${y}v-8" stroke="#6b4a2a" stroke-width="4"/><path d="M${x - 12} ${y - 6}L${x} ${y - 36}L${x + 12} ${y - 6}Z" fill="#2f7a3a" stroke="${K}"/>`).join(''))
  + g('p1', dots(vap, [[70, 192], [84, 168], [104, 144], [128, 120], [156, 96]]) + num(1, 52, 150))
  + g('p2', dots(vap, paved ? [[510, 58], [506, 40]] : [[440, 34], [424, 22], [404, 14], [384, 14]]) + num(2, 478, 22))
  + g('p3', dots(drop, [[270, 46], [284, 38], [298, 48], [312, 36], [326, 48]]) + num(3, 226, 40))
  + g('p4', [[284, 76], [304, 84], [326, 76], [300, 104], [322, 98], [344, 78]].map(([x, y]) => `<path d="M${x} ${y}l-4 12" stroke="#1e5fbf" stroke-width="3" stroke-linecap="round"/>`).join('') + num(4, 252, 98))
  + g('p5', dots(drop, paved ? [[398, 92]] : [[392, 84], [394, 94], [396, 104]]) + num(5, 424, 98))
  + g('p6', dots(drop, paved ? [[398, 140]] : [[398, 122], [400, 140], [402, 158], [404, 176]]) + num(6, 432, 156))
  + g('p7', dots(drop, paved ? [[350, 88], [334, 98], [318, 108], [302, 118], [286, 129], [270, 139], [254, 149]] : [[334, 98], [294, 124], [260, 146]]) + num(7, 206, 148))
  + g('p8', dots((x, y) => `<path d="M${x} ${y - 5}l5 5l-5 5l-5 -5z" fill="#fff" stroke="#1e5fbf" stroke-width="2"/>`, paved ? [[260, 254]] : [[180, 258], [220, 256], [260, 254], [300, 252], [340, 250]]) + num(8, 382, 246))
  + t(46, 252, 'sea') + t(190, 226, 'soil', 'start') + t(480, 284, 'rock'));
exports.forest = wc(false);
exports.paved = wc(true);
TT.geoDrawings = exports;
})(globalThis.TT = globalThis.TT || {});
