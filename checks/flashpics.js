// Checks for the picture-card generators in tools/flashcards.js (TT.flashPics).
// For each type, many seeds: read the drawing back out of the SVG (hand angles, tick positions,
// meniscus, pointer …), turn it into a reading, and compare with the card's answer.
const assert = require('assert');
if (!globalThis.TT || !globalThis.TT.rint) require('../app.js');
if (!globalThis.TT.timeWords) require('../clock.js');
require('../tools/flashcards.js');
const P = globalThis.TT.flashPics;
const SEEDS = 300;

const els = (svg, cls) => svg.match(new RegExp(`<[a-z]+ [^>]*class="[^"]*\\b${cls}\\b[^"]*"[^>]*>`, 'g')) || [];
const el = (svg, cls) => { const e = els(svg, cls); assert.strictEqual(e.length, 1, `one .${cls}`); return e[0]; };
const at = (tag, a) => { const m = tag.match(new RegExp(`\\s${a}="([^"]*)"`)); assert.ok(m, `attribute ${a} in ${tag.slice(0, 80)}`); return m[1]; };
const num = (tag, a) => +at(tag, a);
const rot = tag => +at(tag, 'transform').match(/rotate\((-?[\d.]+)/)[1];
const moves = d => [...d.matchAll(/M(-?[\d.]+) (-?[\d.]+)/g)].map(m => [+m[1], +m[2]]);
const close = (a, b, msg, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${msg}: ${a} vs ${b}`);
const val = s => +String(s).replace(/−/g, '-').match(/-?[\d.]+/)[0];

// Well-formed: one <svg> root with a viewBox, balanced tags, no bad values.
const wellFormed = (svg, where) => {
  assert.ok(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 [\d.]+ [\d.]+"/.test(svg), where + ': svg root');
  assert.ok(!/NaN|undefined|Infinity|null|\[object/.test(svg), where + ': bad value in svg');
  assert.ok(!/<script|on\w+=|href|<image|<foreignObject/i.test(svg), where + ': unsafe svg');
  const stack = [];
  for (const m of svg.matchAll(/<(\/?)([a-zA-Z]+)[^>]*?(\/?)>/g)) {
    const names = [...m[0].matchAll(/\s([a-z-]+)="/gi)].map(a => a[1]);
    assert.strictEqual(new Set(names).size, names.length, where + ': duplicate attribute in ' + m[0].slice(0, 90));
    if (m[1]) assert.strictEqual(stack.pop(), m[2], where + ': unbalanced </' + m[2] + '>');
    else if (!m[3]) stack.push(m[2]);
  }
  assert.strictEqual(stack.length, 0, where + ': unclosed ' + stack);
  assert.ok(svg.endsWith('</svg>'), where + ': ends with </svg>');
};

const read = {
  clock(c, s, id) {
    const hh = rot(el(s, 'fcp-hr')), mh = rot(el(s, 'fcp-min')), m = mh / 6;
    assert.ok(Number.isInteger(m) && m >= 0 && m < 60, 'minute hand on a minute');
    const h12 = Math.floor((hh - m / 2) / 30 + 1e-9);
    close(hh, h12 * 30 + m / 2, 'hour hand creeps with minutes');
    const h = h12 || 12;
    assert.strictEqual(c.answer, `${h}:${String(m).padStart(2, '0')}`);
    assert.strictEqual(c.working, globalThis.TT.timeWords(h, m));
    if (id === 'clock-half') assert.ok(m === 0 || m === 30);
    if (id === 'clock-5') assert.ok(m % 5 === 0);
  },
  ruler(c, s) {
    const tk = moves(at(el(s, 'fcp-rule'), 'd')), PX = tk[1][0] - tk[0][0], ends = els(s, 'fcp-ends').map(t => num(t, 'x1'));
    const len = (ends[1] - ends[0]) / PX, start = (ends[0] - tk[0][0]) / PX;
    close(len, Math.round(len), 'pencil ends on a mm mark', 1e-3); close(start, Math.round(start), 'pencil starts on a mark', 1e-3);
    assert.ok(c.answer.startsWith(`${(Math.round(len) / 10).toFixed(1)} cm (${Math.round(len)} mm)`), c.answer);
  },
  // Vertical scales: tick ys from the tick path; level from the meniscus (bottom = midpoint of the quadratic) or column top.
  level(s) {
    const men = el(s, 'fcp-men'); const m = at(men, 'd').match(/M[\d.]+ (-?[\d.]+)Q[\d.]+ (-?[\d.]+)/);
    return (+m[1] + +m[2]) / 2;
  },
  ticks(s) { const t = el(s, 'fcp-tk'); return { i0: num(t, 'data-i0'), ys: moves(at(t, 'd')).map(p => p[1]), t }; },
  cylinder(c, s) {
    const { i0, ys, t } = read.ticks(s), yl = read.level(s), k = ys.findIndex(y => Math.abs(y - yl) < 1e-6);
    assert.ok(k >= 0, 'meniscus bottom on a tick');
    close(val(c.answer) * 10, (i0 + k) * num(t, 'data-dv'), 'cylinder reading', 1e-6);
    assert.ok(/ cm³$/.test(c.answer));
  },
  thermo(c, s) {
    const { i0, ys } = read.ticks(s), top = num(el(s, 'fcp-col'), 'y'), k = ys.findIndex(y => Math.abs(y - top) < 1e-6);
    assert.ok(k >= 0, 'column top on a tick');
    assert.strictEqual(val(c.answer), i0 + k, 'thermometer reading');
  },
  burette(c, s) {
    const { i0, ys } = read.ticks(s), yl = read.level(s), sp = ys[1] - ys[0];
    assert.ok(sp > 0, 'burette scale reads downward');
    const f = (yl - ys[0]) / sp * 2; close(f, Math.round(f), 'meniscus on a tick or halfway', 1e-6);
    const R = (i0 * 2 + Math.round(f)) * 5; // hundredths of cm³
    assert.strictEqual(c.answer, `${(R / 100).toFixed(2)} cm³`);
  },
  vernier(c, s) {
    const msT = el(s, 'fcp-ms'), ms = moves(at(msT, 'd')).map(p => p[0]), vs = moves(at(el(s, 'fcp-vs'), 'd')).map(p => p[0]), mm0 = num(msT, 'data-mm0');
    const PX = ms[1] - ms[0];
    assert.strictEqual(vs.length, 11);
    for (let i = 1; i < 11; i++) close(vs[i] - vs[i - 1], 0.9 * PX, 'vernier division = 0.9 mm', 0.02);
    const zero = mm0 + (vs[0] - ms[0]) / PX; // mm
    const hits = vs.map((x, i) => ms.some(m => Math.abs(m - x) < 0.02) ? i : -1).filter(i => i >= 0);
    const R = Math.round(zero * 10), k = R % 10;
    close(zero * 10, R, 'vernier zero on a 0.1 mm step', 1e-3);
    assert.ok(hits.includes(k), `vernier line ${k} lines up (${hits})`);
    if (k !== 0) assert.deepStrictEqual(hits, [k], 'only one vernier line lines up');
    assert.strictEqual(c.answer, `${(R / 100).toFixed(2)} cm`);
    assert.ok(c.working.includes(`main scale ${(Math.floor(R / 10) / 10).toFixed(1)} cm`) && c.working.includes(`vernier ${(k / 100).toFixed(2)} cm`), c.working);
  },
  micrometer(c, s) {
    const suT = el(s, 'fcp-su'), su = moves(at(suT, 'd')).map(p => p[0]), sl = moves(at(el(s, 'fcp-sl'), 'd')).map(p => p[0]), mm0 = num(suT, 'data-mm0');
    const PX = 2 * (sl[0] - su[0]), edge = mm0 + (num(el(s, 'fcp-edge'), 'x') - su[0]) / PX;
    const sleeve = Math.max(mm0 + su.length - 1, mm0 + 0.5 + sl.length - 1);
    const ttT = el(s, 'fcp-tt'), th = moves(at(ttT, 'd')), k = th.findIndex(p => Math.abs(p[1] - 110) < 1e-6);
    assert.ok(k >= 0, 'a thimble line on the datum');
    const d = (num(ttT, 'data-d0') + k) % 50, R = Math.round(sleeve * 100) + d;
    close(edge * 100, R, 'thimble edge sits at the reading', 0.05);
    assert.ok(d >= 5 && d <= 45, 'thimble not borderline');
    assert.strictEqual(c.answer, `${(R / 100).toFixed(2)} mm`);
  },
  scale(c, s) {
    const a = rot(el(s, 'fcp-nd')), n = num(el(s, 'fcp-tk'), 'data-n'), N = a / 360 * n;
    close(N, Math.round(N), 'pointer on a tick', 0.01);
    assert.ok(N > 0 && N < n, 'pointer not on 0/max');
    const g = Math.round(N) * c.v.dv;
    assert.strictEqual(val(c.answer), c.v.u === 'kg' ? g / 1000 : g);
  },
  meter(c, s, id) {
    const a = rot(el(s, 'fcp-nd')), n = num(el(s, 'fcp-tk'), 'data-n'), N = (a + 50) / 100 * n;
    close(N, Math.round(N), 'needle on a tick', 0.01);
    assert.strictEqual(c.answer, `${(Math.round(N) * c.v.dv / 10 ** c.v.d).toFixed(c.v.d)} ${id === 'ammeter' ? 'A' : 'V'}`);
  },
  protractor(c, s) {
    const a = -rot(el(s, 'fcp-arm')), th = c.v.left ? 180 - a : a;
    assert.strictEqual(c.answer, `${th}°`);
    assert.ok(th > 0 && th < 180);
  },
  fraction(c, s) {
    const n = els(s, 'fcp-pt').length, k = els(s, 'fcp-sh').length;
    assert.ok(k > 0 && k < n);
    assert.ok(c.answer.startsWith(`${k}/${n}`), c.answer);
  },
  numline(c, s) {
    const i = (num(el(s, 'fcp-ar'), 'data-x') - 60) / 48, labs = [...s.matchAll(/font-weight="600">([^<]+)</g)].map(m => +m[1]);
    assert.ok(Number.isInteger(i) && i > 0 && i < 10);
    close(val(c.answer), labs[0] + i * (labs[1] - labs[0]) / 10, 'number line value', 1e-9);
  },
  placevalue(c, s) { assert.strictEqual(+c.answer, 100 * els(s, 'fcp-h').length + 10 * els(s, 'fcp-t').length + els(s, 'fcp-o').length); },
  money(c, s) {
    const tot = els(s, 'fcp-m').reduce((a, t) => a + num(t, 'data-c'), 0);
    assert.strictEqual(c.answer.startsWith('$') ? Math.round(val(c.answer) * 100) : val(c.answer), tot);
  },
  bargraph(c, s) {
    const bars = els(s, 'fcp-bar').map(t => num(t, 'height') * c.v.top / 180);
    close(bars[c.v.pick], val(c.answer), 'bar height', 0.01);
    assert.ok(c.front.includes(['Apple', 'Banana', 'Mango', 'Durian', 'Grapes', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'cats', 'dogs', 'fish', 'birds', 'rabbits', 'red', 'blue', 'white', 'black', 'silver'].find(w => c.front.includes(w))));
  },
  angletype(c, s) {
    const g = el(s, 'fcp-arms'), th = num(g, 'data-b') - num(g, 'data-a');
    assert.strictEqual(c.answer, (th < 90 ? 'acute' : th === 90 ? 'right' : th < 180 ? 'obtuse' : 'reflex') + ' angle');
  },
  coords(c, s) { const p = el(s, 'fcp-pt'); assert.strictEqual(c.answer, `(${(num(p, 'cx') - 180) / 30}, ${(180 - num(p, 'cy')) / 30})`.replace(/-/g, '−')); },
  ph(c, s) {
    const p = num(el(s, 'fcp-ph'), 'data-p'), fill = at(el(s, 'fcp-ph'), 'fill');
    assert.ok(c.answer.startsWith(`pH ${p}:`));
    assert.ok(s.includes(`<rect x="${20 + (p - 1) * 26}" y="196" width="26" height="30" fill="${fill}"/>`), 'tube colour matches chart');
  },
  states(c, s) {
    const ps = els(s, 'fcp-pa').map(t => [num(t, 'cx'), num(t, 'cy')]);
    let min = Infinity; ps.forEach((a, i) => ps.slice(i + 1).forEach(b => { min = Math.min(min, Math.hypot(a[0] - b[0], a[1] - b[1])); }));
    assert.ok(min >= 21 - 1e-6, 'particles do not overlap');
    if (c.answer === 'gas') assert.ok(min > 50, 'gas particles far apart');
    else assert.ok(min < 24, c.answer + ' particles touching');
  },
  // ---- newer types ----
  gridarea(c, s) {
    const cs = els(s, 'fcp-c'), S = num(cs[0], 'width'), set = new Set(cs.map(t => num(t, 'x') + ',' + num(t, 'y')));
    let per = 0;
    cs.forEach(t => [[S, 0], [-S, 0], [0, S], [0, -S]].forEach(([a, b]) => { if (!set.has(num(t, 'x') + a + ',' + (num(t, 'y') + b))) per++; }));
    assert.strictEqual(c.answer, /area/.test(c.front) ? `${cs.length} cm²` : `${per} cm`);
  },
  pictogram(c, s) {
    const row = t => num(t, 'data-r') === c.v.pick;
    assert.strictEqual(val(c.answer), (els(s, 'fcp-ic').filter(row).length + els(s, 'fcp-hf').filter(row).length / 2) * num(el(s, 'fcp-k'), 'data-k'));
  },
  piechart(c, s) {
    const secs = els(s, 'fcp-sec').map(t => {
      const m = at(t, 'd').match(/^M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)A[\d.]+ [\d.]+ 0 [01] 1 ([\d.]+) ([\d.]+)Z$/).slice(1).map(Number);
      const ang = (x, y) => (Math.atan2(x - m[0], m[1] - y) * 180 / Math.PI + 360) % 360;
      return ((ang(m[4], m[5]) - ang(m[2], m[3]) + 360) % 360 || 360) / 3.6;
    });
    close(secs.reduce((a, b) => a + b), 100, 'sectors make 100%', 0.05);
    const p = Math.round(secs[c.v.pick]);
    close(secs[c.v.pick], p, 'sector is a whole percentage', 0.05);
    if (/percentage/.test(c.front)) assert.strictEqual(c.answer, p + '%'); else assert.strictEqual(val(c.answer), p * val(c.front) / 100);
  },
  linegraph(c, s) {
    const ln = el(s, 'fcp-ln'), v = at(ln, 'points').split(' ').map(p => num(ln, 'data-lo') + (220 - +p.split(',')[1]) / 18 * num(ln, 'data-s'));
    if (/change/.test(c.front)) { const d = v[c.v.j] - v[c.v.i]; assert.ok(d !== 0); assert.strictEqual(val(c.answer), Math.abs(d)); assert.ok(c.answer.startsWith(d < 0 ? 'fell' : /plant/.test(c.front) ? 'grew' : 'rose')); }
    else assert.strictEqual(val(c.answer), v[c.v.j]);
  },
  symmetry(c, s) {
    const P = at(el(s, 'fcp-poly'), 'points').split(' ').map(p => p.split(',').map(Number)), cx = P.reduce((a, p) => a + p[0], 0) / P.length, cy = P.reduce((a, p) => a + p[1], 0) / P.length;
    let n = 0;
    for (let k = 0; k < 720; k++) {
      const ux = Math.cos(k * Math.PI / 720), uy = Math.sin(k * Math.PI / 720);
      if (P.every(([x, y]) => { const dx = x - cx, dy = y - cy, d = dx * ux + dy * uy, rx = cx + 2 * d * ux - dx, ry = cy + 2 * d * uy - dy; return P.some(([X, Y]) => Math.hypot(X - rx, Y - ry) < 0.1); })) n++;
    }
    assert.strictEqual(val(c.answer), n, c.working);
  },
  gradient(c, s) {
    const [a, b] = els(s, 'fcp-pt').map(t => [(num(t, 'cx') - 180) / 30, (180 - num(t, 'cy')) / 30]), [n, d = 1] = c.answer.replace('−', '-').split('/').map(Number);
    close(n / d, (b[1] - a[1]) / (b[0] - a[0]), 'gradient');
    const g = (x, y) => y ? g(y, x % y) : x; assert.strictEqual(g(Math.abs(n), d), n ? 1 : d, 'lowest terms');
    const l = el(s, 'fcp-ln'), [x1, y1, x2, y2] = ['x1', 'y1', 'x2', 'y2'].map(k => num(l, k));
    [a, b].forEach(p => { const px = 180 + p[0] * 30, py = 180 - p[1] * 30; assert.ok(Math.abs((x2 - x1) * (py - y1) - (y2 - y1) * (px - x1)) / Math.hypot(x2 - x1, y2 - y1) < 0.05, 'point on the line'); });
  },
  bearing(c, s) {
    const A = el(s, 'fcp-a'), B = el(s, 'fcp-b'), th = (Math.atan2(num(B, 'cx') - num(A, 'cx'), num(A, 'cy') - num(B, 'cy')) * 180 / Math.PI + 360) % 360;
    close(th, Math.round(th), 'B on a whole degree', 0.02);
    const t = Math.round(th) % 360, want = /A from B/.test(c.front) ? (t + 180) % 360 : t;
    assert.strictEqual(c.answer, String(want).padStart(3, '0') + '°');
    assert.strictEqual(+s.match(/class="fcp-al"[^>]*>(\d+)°</)[1], Math.min(t % 180, 180 - t % 180), 'marked angle is from the N–S line');
  },
  transform(c, s) {
    const P = cls => at(el(s, cls), 'points').split(' ').map(p => p.split(',').map(Number)).map(([x, y]) => [(x - 170) / 24, (170 - y) / 24]);
    const o = P('fcp-obj'), im = P('fcp-img'), same = (a, b) => a.every(p => b.some(t => Math.hypot(p[0] - t[0], p[1] - t[1]) < 1e-6));
    const F = { 'reflection in the x-axis': ([x, y]) => [x, -y], 'reflection in the y-axis': ([x, y]) => [-x, y], 'reflection in the line y = x': ([x, y]) => [y, x], 'reflection in the line y = −x': ([x, y]) => [-y, -x],
      'rotation 90° clockwise about (0, 0)': ([x, y]) => [y, -x], 'rotation 90° anticlockwise about (0, 0)': ([x, y]) => [-y, x], 'rotation 180° about (0, 0)': ([x, y]) => [-x, -y], 'enlargement, scale factor 2, centre (0, 0)': ([x, y]) => [2 * x, 2 * y] };
    const hits = Object.keys(F).filter(k => same(o.map(F[k]), im));
    im.forEach(t => { const v = [t[0] - o[0][0], t[1] - o[0][1]]; if (same(o.map(p => [p[0] + v[0], p[1] + v[1]]), im)) hits.push(`translation by the vector (${v[0]}, ${v[1]})`.replace(/-/g, '−')); });
    assert.deepStrictEqual(hits, [c.answer]);
  },
  boxplot(c, s) {
    const l0 = num(el(s, 'fcp-ax'), 'data-l0'), [a, b, m, d, e] = els(s, 'fcp-v').map(t => l0 + (num(t, 'x1') - 30) / 8).sort((x, y) => x - y);
    assert.ok([a, b, m, d, e].every(Number.isInteger));
    assert.strictEqual(val(c.answer), Object.entries({ median: m, 'interquartile range': d - b, 'the range': e - a, lower: b, upper: d }).find(([w]) => c.front.includes(w))[1]);
  },
  histogram(c, s) {
    const ax = el(s, 'fcp-hx'), bw = num(ax, 'data-bw'), bars = els(s, 'fcp-bar').map(t => { const k = (num(t, 'x') - 52) / bw; close(k, Math.round(k), 'bar on a class', 1e-3); return [num(ax, 'data-l0') + Math.round(k) * num(ax, 'data-w'), num(t, 'height') / 13]; });
    const x0 = +c.front.match(/(?:at least|less than) (\d+)/)[1], more = /at least/.test(c.front);
    assert.strictEqual(+c.answer, bars.filter(([x]) => more ? x >= x0 : x < x0).reduce((t, [, h]) => t + h, 0));
  },
  argand(c, s) {
    const p = el(s, 'fcp-pt'), a = (num(p, 'cx') - 180) / 30, b = (180 - num(p, 'cy')) / 30;
    const t0 = c.answer.slice(4).replace(/−/g, '-').replace(/ /g, ''), t = t0.endsWith('i') ? t0 : t0 + '+0i', k = Math.max(t.lastIndexOf('+'), t.lastIndexOf('-'));
    const ims = k > 0 ? t.slice(k, -1) : t.slice(0, -1);
    assert.ok(c.answer.startsWith('z = '));
    assert.deepStrictEqual([k > 0 ? +t.slice(0, k) : 0, ims === '' || ims === '+' ? 1 : ims === '-' ? -1 : +ims], [a, b], c.answer);
  },
  graphtrans(c, s) {
    const P = cls => at(el(s, cls), 'points').split(' ').map(p => p.split(',').map(Number)).map(([x, y]) => [(x - 170) / 24, (170 - y) / 24]);
    const f = P('fcp-f'), g = P('fcp-g'), same = (a, b) => a.every(p => b.some(t => Math.hypot(p[0] - t[0], p[1] - t[1]) < 1e-6));
    const C = { 'y = 2f(x)': ([x, y]) => [x, 2 * y], 'y = ½f(x)': ([x, y]) => [x, y / 2], 'y = f(2x)': ([x, y]) => [x / 2, y], 'y = f(½x)': ([x, y]) => [2 * x, y], 'y = −f(x)': ([x, y]) => [x, -y], 'y = f(−x)': ([x, y]) => [-x, y] };
    for (const a of [1, 2]) for (const sg of [1, -1]) { const t = `${sg < 0 ? '−' : '+'} ${a}`; C[`y = f(x) ${t}`] = ([x, y]) => [x, y + sg * a]; C[`y = f(x ${t})`] = ([x, y]) => [x - sg * a, y]; }
    assert.deepStrictEqual(Object.keys(C).filter(k => same(f.map(C[k]), g)), [c.answer]);
  },
  normal(c, s) {
    const [mu, sd] = c.front.match(/N\((\d+), (\d+)²\)/).slice(1).map(Number), xs = [...at(el(s, 'fcp-sh'), 'd').matchAll(/[ML]([\d.]+) /g)].map(m => (+m[1] - 200) / (340 / 7));
    const m = c.answer.match(/^P\((.+)\) = (0\.\d{4})$/), n = [...m[1].matchAll(/\d+/g)].map(x => (+x[0] - mu) / sd);
    const [lo, hi] = /^X </.test(m[1]) ? [-Infinity, n[0]] : /^X >/.test(m[1]) ? [n[0], Infinity] : n;
    close(Math.min(...xs), Math.max(lo, -3.5), 'shading starts at the bound', 1e-3); close(Math.max(...xs), Math.min(hi, 3.5), 'shading ends at the bound', 1e-3);
    const a = Math.max(lo, -9), b = Math.min(hi, 9), N = 4000, h = (b - a) / N, pdf = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI); // Simpson
    let S = pdf(a) + pdf(b);
    for (let i = 1; i < N; i++) S += (i % 2 ? 4 : 2) * pdf(a + i * h);
    close(+m[2], S * h / 3, 'normal probability', 5.1e-5);
  },
  wave(c, s) {
    const w = el(s, 'fcp-wv'), sx = num(w, 'data-sx'), sy = num(w, 'data-sy'), p = [...at(w, 'd').matchAll(/[ML]([\d.]+) ([\d.]+)/g)].map(m => [(+m[1] - 50) / 20, (140 - +m[2]) / 18]);
    const amp = Math.round(Math.max(...p.map(t => Math.abs(t[1]))) * sy * 1e6) / 1e6, z = p.filter(t => Math.abs(t[1]) < 1e-9).map(t => t[0]), gaps = z.slice(1).map((x, i) => x - z[i]);
    assert.ok(gaps.length && gaps.every(g => Math.abs(g - gaps[0]) < 1e-9), 'evenly spaced zeros');
    const L = +(2 * gaps[0] * sx).toFixed(2);
    assert.strictEqual(c.answer, /period/.test(c.front) ? `amplitude ${amp} cm, period ${L} s, frequency ${+(1 / L).toFixed(3)} Hz` : `amplitude ${amp} cm, wavelength ${L} cm`);
  },
  reflect(c, s) {
    const I = el(s, 'fcp-in'), O = el(s, 'fcp-out'), ang = (x, y) => Math.atan2(Math.abs(x - 180), Math.abs(200 - y)) * 180 / Math.PI, i = ang(num(I, 'x1'), num(I, 'y1'));
    close(i, ang(num(O, 'x2'), num(O, 'y2')), 'reflected ray symmetric', 0.02);
    assert.ok((num(I, 'x1') - 180) * (num(O, 'x2') - 180) < 0, 'rays on opposite sides of the normal');
    assert.strictEqual(c.answer, Math.round(i) + '°');
    const m = s.match(/class="fcp-g([mn])"[^>]*>(\d+)°</);
    assert.strictEqual(+m[2], m[1] === 'm' ? 90 - Math.round(i) : Math.round(i), 'marked angle');
  },
  elevels(c, s) {
    const lv = els(s, 'fcp-lv').map(t => [num(t, 'y1'), num(t, 'data-e')]).sort((a, b) => b[0] - a[0]), g = el(s, 'fcp-tr'), e = y => lv.find(l => l[0] === y)[1];
    lv.forEach(([, E], n) => { assert.strictEqual(E, Math.round(-1360 / (n + 1) ** 2), 'E = −13.6/n²'); assert.ok(s.includes(`>${(E / 100).toFixed(2).replace('-', '−')} eV<`)); });
    const y1 = num(g, 'data-y1'), y2 = num(g, 'data-y2');
    assert.strictEqual(c.answer, `${(Math.abs(e(y1) - e(y2)) / 100).toFixed(2)} eV`);
    assert.strictEqual(/emitted/.test(c.front), y2 > y1, 'downward arrow = emitted');
  },
  foodchain(c, s) {
    const bx = els(s, 'fcp-o').map(t => [num(t, 'y'), at(t, 'data-n')]), ars = els(s, 'fcp-ar').map(t => [num(t, 'data-y1'), num(t, 'data-y2')]), up = ars[0][1] < ars[0][0];
    bx.sort((a, b) => up ? b[0] - a[0] : a[0] - b[0]);
    const box = y => bx.findIndex(b => y >= b[0] - 4 && y <= b[0] + 40);
    ars.forEach(([y1, y2]) => assert.strictEqual(box(y2), box(y1) + 1, 'each arrow points from food to feeder'));
    const ch = bx.map(b => b[1]), role = c.front.match(/the (.+)\?$/)[1];
    assert.strictEqual(c.answer, ch[{ producer: 0, 'primary consumer': 1, 'secondary consumer': 2, 'tertiary consumer': 3, 'top consumer': ch.length - 1 }[role]]);
  },
  shells(c, s) {
    const e = els(s, 'fcp-e'), cnt = [0, 0, 0, 0]; e.forEach(t => cnt[num(t, 'data-s')]++);
    const Z = cnt.reduce((a, b) => a + b, 0), fill = []; let left = Z;
    for (const cap of [2, 8, 8, 2]) { fill.push(Math.min(left, cap)); left -= fill[fill.length - 1]; }
    assert.deepStrictEqual(cnt, fill, '2.8.8.2 filling');
    const p = e.map(t => [num(t, 'cx'), num(t, 'cy')]); p.forEach((a, i) => p.slice(i + 1).forEach(b => assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 12, 'electrons apart')));
    assert.ok(c.answer.endsWith(`(${SYM[Z]}): ${fill.filter(x => x).join('.')}`), c.answer);
  },
  ptable(c, s) {
    const h = el(s, 'fcp-hl'), x = num(h, 'x'), p = (num(h, 'y') - 16) / 34, g = x < 118 ? (x - 50) / 34 + 1 : (x - 192) / 34 + 13;
    const Z = p === 1 ? (g === 1 ? 1 : 2) : [0, 0, 2, 10, 18][p] + (g <= 2 || p === 4 ? g : g - 10);
    assert.ok(c.answer.endsWith(`(${SYM[Z]})`), c.answer + ' Z=' + Z);
  },
  vsepr(c, s) {
    const k = els(s, 'fcp-bd').length + ',' + els(s, 'fcp-lp').length;
    assert.strictEqual(c.answer.split(',')[0], { '2,0': 'linear', '3,0': 'trigonal planar', '4,0': 'tetrahedral', '3,1': 'trigonal pyramidal', '2,2': 'bent', '5,0': 'trigonal bipyramidal', '6,0': 'octahedral', '4,2': 'square planar' }[k]);
  },
  fgroup(c, s) {
    const n = { O: 0 }, pos = new Set();
    [...s.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*class="fcp-at"[^>]*>(\w+)</g)].forEach(m => { n[m[3]] = (n[m[3]] || 0) + 1; pos.add(m[1] + ',' + m[2]); });
    const [series, name] = c.answer.split(': '), st = w => ['meth', 'eth', 'prop', 'but'].findIndex(x => w.startsWith(x)) + 1;
    let C = st(name), H, O = 0;
    if (/yl /.test(name)) { const [a, b] = name.split(' '); C = st(a) + st(b); H = 2 * C; O = 2; assert.strictEqual(series, 'ester'); }
    else if (/anoic acid$/.test(name)) { H = 2 * C; O = 2; assert.strictEqual(series, 'carboxylic acid'); }
    else if (/ol$/.test(name)) { H = 2 * C + 2; O = 1; assert.strictEqual(series, 'alcohol'); }
    else if (/ene$/.test(name)) { H = 2 * C; assert.strictEqual(series, 'alkene'); }
    else { H = 2 * C + 2; assert.strictEqual(series, 'alkane'); }
    assert.deepStrictEqual([n.C, n.H, n.O], [C, H, O], name);
    assert.strictEqual(pos.size, C + H + O, 'no two atoms drawn on the same spot');
  },
  binary(c, s) {
    const lamps = [...els(s, 'fcp-on').map(t => [num(t, 'cx'), 1]), ...els(s, 'fcp-off').map(t => [num(t, 'cx'), 0])].sort((a, b) => a[0] - b[0]);
    assert.strictEqual(lamps.length, 8);
    const v = lamps.reduce((t, [, b]) => 2 * t + b, 0);
    assert.strictEqual(c.answer, /hexadecimal/.test(c.front) ? v.toString(16).toUpperCase().padStart(2, '0') : String(v));
  },
  bst(c, s) {
    const N = els(s, 'fcp-nd').map(t => ({ v: num(t, 'data-v'), x: num(t, 'cx'), y: num(t, 'cy') })), node = (x, y) => N.find(n => Math.abs(n.x - x) < 0.01 && n.y === y);
    els(s, 'fcp-ed').forEach(t => { const p = node(num(t, 'x1'), num(t, 'y1')), ch = node(num(t, 'x2'), num(t, 'y2')); assert.ok(ch.y > p.y); const k = ch.x < p.x ? 'l' : 'r'; assert.ok(!p[k], 'one child each side'); p[k] = ch; });
    const root = N.reduce((a, b) => a.y <= b.y ? a : b);
    const go = (n, f) => !n ? [] : f === 'pre' ? [n.v, ...go(n.l, f), ...go(n.r, f)] : f === 'in' ? [...go(n.l, f), n.v, ...go(n.r, f)] : [...go(n.l, f), ...go(n.r, f), n.v];
    const inn = go(root, 'in');
    assert.strictEqual(inn.length, N.length, 'tree is connected');
    assert.ok(inn.every((v, i) => !i || v > inn[i - 1]), 'binary search tree');
    assert.strictEqual(c.answer, go(root, c.front.match(/(pre|in|post)-order/)[1]).join(', '));
  },
};
const SYM = ',H,He,Li,Be,B,C,N,O,F,Ne,Na,Mg,Al,Si,P,S,Cl,Ar,K,Ca'.split(',').concat(Array(10).fill(''), 'Ga,Ge,As,Se,Br,Kr'.split(','));
read['clock-half'] = read['clock-5'] = read['clock-1'] = read.clock;
read.ammeter = read.voltmeter = read.meter;
const NAMED = { shape2d: 12, shape3d: 7, symbols: 14, apparatus: 11, nets: 7, flower: 8, cell: 6, heart: 9, vsepr: 8, shells: 20, ptable: 26, gates: 6, flowsym: 6, topology: 4 };

assert.ok(P.types.length >= 20, 'at least 20 picture card types');
const ids = new Set();
for (const t of P.types) {
  assert.ok(!ids.has(t.id) && t.name && t.subject && t.level, 'type fields ' + t.id); ids.add(t.id);
  const answers = new Set();
  for (let seed = 1; seed <= SEEDS; seed++) {
    const c = t.make(P.rng(seed)), where = `${t.id} seed ${seed}`;
    assert.deepStrictEqual(t.make(P.rng(seed)), c, where + ': deterministic');
    wellFormed(c.svg, where);
    for (const k of ['prompt', 'answer', 'key']) assert.ok(typeof c[k] === 'string' && c[k] && !/NaN|undefined|Infinity/.test(c[k]), where + ' ' + k);
    assert.ok(!/NaN|undefined|Infinity/.test(c.working || ''), where + ' working');
    if (read[t.id]) read[t.id]({ ...c, front: c.prompt }, c.svg, t.id);
    answers.add(c.answer);
  }
  if (NAMED[t.id]) assert.strictEqual(answers.size, NAMED[t.id], t.id + ': every item appears');
  assert.ok(read[t.id] || NAMED[t.id] || t.id === 'states', t.id + ' has a check');
}

// Decks: right size, no duplicate fronts or keys, same seed → same deck, small types run out cleanly.
const all = P.types.map(t => t.id);
for (let seed = 1; seed <= 20; seed++) {
  const d = P.deck(all, 40, seed);
  assert.strictEqual(d.length, 40);
  assert.strictEqual(new Set(d.map(c => c.key)).size, 40, 'no duplicate keys');
  assert.strictEqual(new Set(d.map(c => c.svg + c.front)).size, 40, 'no duplicate fronts');
  assert.strictEqual(JSON.stringify(P.deck(all, 40, seed)), JSON.stringify(d), 'deck deterministic');
  d.forEach(c => { assert.ok(P.isPic(c) && c.front && c.back && c.tag); });
}
assert.strictEqual(P.deck(['clock-half'], 50, 3).length, 24);
assert.strictEqual(P.deck(['ph'], 50, 3).length, 14);
assert.strictEqual(P.deck(['shape3d', 'symbols'], 50, 3).length, 21);
assert.strictEqual(P.deck(['vernier'], 10, 9).length, 10);
assert.strictEqual(P.deck(['nope'], 10, 9).length, 0);
assert.ok(!P.isPic({ front: 'x', back: 'y', svg: '<svg/>' }), 'outside cards never render svg');
console.log(`flashpics ok (${P.types.length} types × ${SEEDS} seeds)`);
