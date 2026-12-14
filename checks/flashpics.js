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
};
read['clock-half'] = read['clock-5'] = read['clock-1'] = read.clock;
read.ammeter = read.voltmeter = read.meter;
const NAMED = { shape2d: 12, shape3d: 7, symbols: 14, apparatus: 11 };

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
