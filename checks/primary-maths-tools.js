// Checks for the primary maths tools: node test.js tools/<id>.js ... checks/primary-maths-tools.js
const assert = require('assert');
require('../app.js');
['timestables', 'numberline', 'placevalue', 'bonds', 'fractions', 'barmodel', 'money', 'measure', 'percent'].forEach(f => require('../tools/' + f + '.js'));
const T = globalThis.TT;
['timestables', 'numberline', 'placevalue', 'bonds', 'fractions', 'barmodel', 'money', 'measure', 'percent'].forEach(id => assert.equal(typeof T.tools[id].mount, 'function', id));

// Times tables
assert.deepEqual(T.tt.multiples(7, 4), [7, 14, 21, 28]);
assert.deepEqual(T.tt.waysToMake(24), [[2, 12], [3, 8], [4, 6], [6, 4], [8, 3], [12, 2]]);
assert.ok(T.tt.pattern('mult', 3, 4, 6) && !T.tt.pattern('mult', 3, 5, 6));
assert.ok(T.tt.pattern('even', 3, 4) && !T.tt.pattern('even', 3, 5));
for (let i = 0; i < 100; i++) { const q = T.tt.question(7); assert.equal(q.a * q.b, q.ans); assert.ok(q.a === 7 || q.b === 7); }

// Number line: integer units, friendly jumps
assert.equal(T.nl.fmt(3, 10), '0.3'); assert.equal(T.nl.fmt(10, 1), '10'); assert.equal(T.nl.fmt(0, 10), '0');
assert.equal(T.nl.fmt(-2, 4), '−1/2'); assert.equal(T.nl.fmt(7, 4), '1 3/4'); assert.equal(T.nl.fmt(105, 100), '1.05');
assert.deepEqual(T.nl.splitJumps(27, 15, 10), [3, 10, 2]);
assert.deepEqual(T.nl.splitJumps(42, -15, 10), [-2, -10, -3]);
assert.deepEqual(T.nl.splitJumps(3, -8, 10), [-3, -5]);
assert.deepEqual(T.nl.parseSum('2.4 + 0.75'), { a: 240, d: 75, den: 100 });
assert.deepEqual(T.nl.parseSum('3 − 8'), { a: 3, d: -8, den: 1 });
assert.equal(T.nl.parseSum('3 x 8'), null);
for (let i = 0; i < 200; i++) { const a = T.rint(-50, 50), d = T.rint(-60, 60); assert.equal(T.nl.splitJumps(a, d, 10).reduce((x, y) => x + y, 0), d); }

// Place value: regrouping and words
assert.deepEqual(T.pv.regroup([0, 0, 0, 13, 0, 0], 3), [0, 0, 1, 3, 0, 0]);
assert.deepEqual(T.pv.breakApart([0, 0, 1, 0, 0, 0], 2), [0, 0, 0, 10, 0, 0]);
assert.equal(T.pv.value([1, 3, 4, 12, 0, 0]), 135200);
assert.equal(T.pv.words(340500), 'three thousand, four hundred and five');
assert.equal(T.pv.words(304500), 'three thousand and forty-five');
assert.equal(T.pv.words(345), 'three point four five');
assert.equal(T.pv.words(5), 'zero point zero five');
assert.equal(T.pv.expanded(340535), '3000 + 400 + 5 + 0.3 + 0.05');
assert.equal(T.pv.fmt(135200), '1,352');

// Bonds
assert.deepEqual(T.bd.factFamily(6, 4), ['6 + 4 = 10', '4 + 6 = 10', '10 − 6 = 4', '10 − 4 = 6']);
assert.equal(T.bd.factFamily(5, 5).length, 2);
for (const W of [10, 20, 100]) for (let i = 0; i < 100; i++) { const q = T.bd.missing(W); assert.equal(q.a + q.b, W); assert.ok(q.a > 0 && q.b > 0); }

// Fractions
const F = T.fr;
assert.deepEqual(F.simplify(6, 8), [3, 4]);
assert.deepEqual(F.add(1, 2, 1, 3), [5, 6]);
assert.deepEqual(F.sub(3, 4, 1, 6), [7, 12]);
assert.deepEqual(F.add(3, 4, 3, 4), [3, 2]);
assert.equal(F.str(11, 4), '2 3/4'); assert.equal(F.str(8, 4), '2'); assert.equal(F.str(6, 8), '3/4');
assert.equal(F.compare(3, 4, 2, 3), 1); assert.equal(F.compare(2, 4, 1, 2), 0); assert.equal(F.compare(1, 8, 1, 6), -1);
assert.deepEqual(F.parse('2 3/4'), [11, 4]); assert.deepEqual(F.parse('5'), [5, 1]); assert.equal(F.parse('3/0'), null);
assert.equal(F.ofSet(2, 3, 12), 8); assert.equal(F.ofSet(2, 3, 10), null);
for (let d = 1; d <= 12; d++) for (let n = 0; n <= 40; n++) { const m = F.toMixed(n, d); assert.deepEqual(F.toImproper(m.w, m.n, d), [n, d]); }

// Bar model
assert.deepEqual(T.bm.units(3, 1, 96), { u: 24, a: 72, b: 24 });
assert.equal(T.bm.units(3, 1, 97), null);
assert.deepEqual(T.bm.sentence('pw', { parts: [120, 80] }), ['120 + 80 = 200']);
assert.equal(T.bm.sentence('ba', { b: 72, c: -24 })[0], '72 − 24 = 48');
// Each worked example's drawing matches its numbers.
const len = r => r.segs.reduce((a, g) => a + g.v, 0);
const [pw, cmp, un, ba] = T.bm.examples;
assert.equal(len(pw.rows[0]), 245); assert.equal(pw.rows[0].segs[1].v, pw.ans);
assert.equal(len(cmp.rows[0]) + len(cmp.rows[1]), cmp.ans);
assert.equal(len(un.rows[0]) + len(un.rows[1]), 96); assert.equal(len(un.rows[0]), un.ans);
assert.equal(len(ba.rows[0]), ba.ans); assert.equal(len(ba.rows[1]), ba.ans);
T.bm.examples.forEach(e => e.steps.forEach(s => assert.ok(s[0] <= e.rows.length + e.braces.length)));

// Money: integer cents, greedy change
assert.deepEqual(T.mn.change(365, 1000), { c: 635, pieces: [[500, 1], [100, 1], [20, 1], [10, 1], [5, 1]] });
assert.equal(T.mn.make(7), null);
assert.deepEqual(T.mn.make(18500), [[10000, 1], [5000, 1], [1000, 3], [500, 1]]);
assert.equal(T.mn.fmt(35), '35¢'); assert.equal(T.mn.fmt(250), '$2.50'); assert.equal(T.mn.dollars(5), '$0.05');
assert.deepEqual(T.mn.countUp(365, 1000), [[365, 370], [370, 400], [400, 500], [500, 1000]]);
for (let c = 0; c <= 20000; c += 5) assert.equal(T.mn.make(c).reduce((a, [d, n]) => a + d * n, 0), c);

// Measure
assert.equal(T.ms.words('scale', 1250), '1 kg 250 g');
assert.equal(T.ms.words('ruler', 47), '4 cm 7 mm');
assert.equal(T.ms.words('cyl', 750), '750 ml');
assert.equal(T.ms.toBase('cyl', 1.25, 'ℓ'), 1250);
assert.equal(T.ms.toBase('scale', 0.1, 'kg'), 100);
assert.deepEqual(T.ms.interval({ min: 0, max: 5000, major: 1000, minor: 250 }), { spaces: 4, each: 250 });
for (const [k, o] of Object.entries(T.ms.kinds)) for (const s of o.sc) for (let i = 0; i < 100; i++) {
  const v = T.ms.gen(k, s), steps = (v - s.min) / s.minor;
  assert.ok(v > s.min && v < s.max, k); assert.ok(Math.abs(steps - Math.round(steps)) < 1e-9, k + ' off-mark ' + v);
}

// Percent and GST (9%)
assert.deepEqual(T.pc.fromCount(35), { frac: [7, 20], dec: '0.35', pct: '35%' });
assert.deepEqual(T.pc.fromCount(0).frac, [0, 1]);
assert.equal(T.pc.of(25, 80), 20); assert.equal(T.pc.of(15, 60), 9);
assert.deepEqual(T.pc.discount(8000, 25), { off: 2000, after: 6000 });
assert.deepEqual(T.pc.gst(6000), { tax: 540, total: 6540 });
assert.deepEqual(T.pc.gst(1999), { tax: 180, total: 2179 });
