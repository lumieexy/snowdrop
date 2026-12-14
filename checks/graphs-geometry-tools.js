// Checks for quadratic, nets, bearings, piechart, stdform: node checks/graphs-geometry-tools.js (or node test.js)
const assert = require('assert');
require('../app.js');
['quadratic', 'nets', 'bearings', 'piechart', 'stdform'].forEach(f => require('../tools/' + f + '.js'));
const T = globalThis.TT;
const near = (a, b, msg, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} vs ${b}`);
['quadratic', 'nets', 'bearings', 'piechart', 'stdform'].forEach(id => assert.equal(typeof T.tools[id].mount, 'function', id));

// ---- quadratic ----
let q = T.qdInfo(1, -2, -3);
assert.deepEqual(q.roots, [-1, 3]); assert.equal(q.D, 16); assert.equal(q.nRoots, 2);
assert.deepEqual(q.vertex, { x: 1, y: -4 }); assert.equal(q.axis, 1); assert.equal(q.yInt, -3); assert.equal(q.kind, 'minimum');
q = T.qdInfo(1, -4, 4); assert.equal(q.D, 0); assert.deepEqual(q.roots, [2]); assert.deepEqual(q.vertex, { x: 2, y: 0 }); // repeated root at the vertex
q = T.qdInfo(1, 2, 5); assert.equal(q.D, -16); assert.deepEqual(q.roots, []); assert.deepEqual(q.vertex, { x: -1, y: 4 });
q = T.qdInfo(-1, 4, 1); assert.equal(q.kind, 'maximum'); assert.equal(q.opens, 'down'); near(q.roots[0], 2 - Math.sqrt(5), 'root'); near(q.roots[1], 2 + Math.sqrt(5), 'root');
q = T.qdInfo(2, -6, 1); near(q.vertex.x, 1.5, 'h'); near(q.vertex.y, -3.5, 'k');
assert.throws(() => T.qdInfo(0, 2, 1), /straight line/);
assert.equal(T.qdFrac(1.5), '3/2'); assert.equal(T.qdFrac(-3.5), '−7/2'); assert.equal(T.qdFrac(-4), '−4'); assert.equal(T.qdFrac(0), '0'); assert.equal(T.qdFrac(Math.SQRT2), '1.414');
assert.equal(T.qdExpr(1, -2, -3), 'x² − 2x − 3'); assert.equal(T.qdExpr(-1, 1, 0), '−x² + x'); assert.equal(T.qdExpr(0.5, 0, -1), '(1/2)x² − 1');
assert.equal(T.qdSquare(1, -2, -3).text, 'y = (x − 1)² − 4');
assert.equal(T.qdSquare(1, -4, 4).text, 'y = (x − 2)²');
assert.equal(T.qdSquare(-1, 4, 1).text, 'y = −(x − 2)² + 5');
assert.equal(T.qdSquare(2, -6, 1).text, 'y = 2(x − 3/2)² − 7/2'); // odd b: fractional h and k
assert.equal(T.qdSquare(1, 3, 0).text, 'y = (x + 3/2)² − 9/4');
assert.equal(T.qdSquare(-2, 0, 0).text, 'y = −2x²');
// The completed square really equals the original everywhere.
for (const [a, b, c] of [[1, -2, -3], [2, -6, 1], [-0.5, 3, 2], [3, 7, -10]]) {
  const s = T.qdSquare(a, b, c);
  for (const x of [-3, 0, 1.7, 5]) near(s.a * (x - s.h) ** 2 + s.k, a * x * x + b * x + c, `square ${a},${b},${c} at ${x}`);
  assert.ok(s.steps.length >= 3 && s.steps.every(t => !/NaN|undefined|-\d/.test(t)), s.steps.join(' | '));
}

// ---- nets ----
assert.equal(T.netSA('cube', { s: 4 }).total, 96);
assert.equal(T.netSA('cuboid', { l: 6, w: 4, h: 3 }).total, 108);
near(T.netSA('prism', { b: 4, t: 3, L: 7 }).total, 12 + 7 * (4 + 3 + 5), 'prism'); // right-angled 3-4-5 triangle
assert.equal(T.netSA('pyramid', { b: 6, l: 5 }).total, 36 + 60); // b² + 2bl
near(T.netSA('cylinder', { r: 2, h: 6 }).total, 2 * Math.PI * 4 + 2 * Math.PI * 12, 'cylinder');
assert.throws(() => T.netSA('pyramid', { b: 6, l: 3 }), /slant/);
assert.throws(() => T.netSA('sphere', {}), /unknown/);
// Each face count matches the solid; the flat net is flat; the folded solid closes up exactly.
const fold = (s, d) => { const f = T.netFaces(s, d); return { f, flat: T.netFold(f, 0), shut: T.netFold(f, 1) }; };
const zs = P => P.flat().map(p => p[2]);
let n = fold('cube', { s: 4 });
assert.equal(n.f.length, 6); assert.ok(zs(n.flat).every(z => z === 0));
assert.ok(zs(n.shut).every(z => z > -1e-9 && z < 4 + 1e-9));
assert.ok(n.shut[3].every(p => Math.abs(p[2] - 4) < 1e-9), 'cube top is at height 4');
assert.ok(n.shut.flat().every(p => p.every(v => v > -1e-9 && v < 4 + 1e-9)), 'cube folds inside a 4 × 4 × 4 box');
n = fold('cuboid', { l: 6, w: 4, h: 3 }); assert.ok(n.shut[3].every(p => Math.abs(p[2] - 3) < 1e-9), 'cuboid top at height 3');
n = fold('pyramid', { b: 6, l: 5 }); // apexes of the 4 triangles meet at (3, 3, 4): height √(5² − 3²) = 4
n.shut.slice(1).forEach(f => { near(f[2][0], 3, 'apex x', 1e-9); near(f[2][1], 3, 'apex y', 1e-9); near(f[2][2], 4, 'apex z', 1e-9); });
n = fold('prism', { b: 4, t: 3, L: 7 }); // the sloping rectangle lands on the triangle's top corner
near(n.shut[2][1][2], 3, 'slope top z'); near(n.shut[2][1][0], 0, 'slope top x');
n = fold('cylinder', { r: 2, h: 6 });
assert.equal(n.f.length, 26);
const last = n.shut[23], firstS = n.shut[0]; near(last[1][0], firstS[0][0], 'tube closes x', 1e-9); near(last[1][2], firstS[0][2], 'tube closes z', 1e-9);
assert.ok(n.shut[24].every(p => Math.abs(p[1]) < 1e-9) && n.shut[25].every(p => Math.abs(p[1] - 6) < 1e-9), 'caps close the ends');
const tubeH = Math.max(...zs(n.shut)); near(tubeH, (2 * Math.PI * 2 / 24) / Math.tan(Math.PI / 24), 'tube height = 2 × apothem', 1e-9); assert.ok(Math.abs(tubeH - 4) < 0.05);

// ---- bearings ----
const O = { x: 0, y: 0 };
assert.equal(T.brgFromTo(O, { x: 0, y: 5 }), 0);
assert.equal(T.brgFromTo(O, { x: 5, y: 0 }), 90);
assert.equal(T.brgFromTo(O, { x: 0, y: -5 }), 180);
assert.equal(T.brgFromTo(O, { x: -5, y: 0 }), 270);
near(T.brgFromTo(O, { x: 1, y: 1 }), 45, 'NE'); near(T.brgFromTo(O, { x: -1, y: 1 }), 315, 'NW'); near(T.brgFromTo(O, { x: -1, y: -1 }), 225, 'SW');
near(T.brgFromTo({ x: 3, y: 2 }, { x: 3 + Math.sqrt(3), y: 1 }), 120, 'shifted origin');
assert.equal(T.brgFromTo({ x: 2, y: 2 }, { x: 2, y: 2 }), null);
assert.equal(T.brgBack(65), 245); assert.equal(T.brgBack(245), 65); assert.equal(T.brgBack(180), 0); assert.equal(T.brgBack(0), 180);
assert.equal(T.brgText(5), '005°'); assert.equal(T.brgText(45.4), '045°'); assert.equal(T.brgText(359.6), '000°'); assert.equal(T.brgText(360), '000°'); assert.equal(T.brgText(270), '270°');
assert.equal(T.brgToReal(4.5, 2), 9); assert.equal(T.brgToMap(9, 2), 4.5); assert.equal(T.brgToReal(3, 0.5), 1.5); assert.equal(T.brgToMap(0.7, 0.25), 2.8);
assert.equal(T.brgRatio(2), 200000); assert.equal(T.brgRatio(0.5), 50000); assert.equal(T.brgRatioText(2), '1 : 200 000'); assert.equal(T.brgRatioText(0.25), '1 : 25 000');
let m = T.brgMove(O, 90, 5); near(m.x, 5, 'move E'); near(m.y, 0, 'move E', 1e-12);
m = T.brgMove({ x: 1, y: 1 }, 150, 4); near(T.brgFromTo({ x: 1, y: 1 }, m), 150, 'move then measure'); near(Math.hypot(m.x - 1, m.y - 1), 4, 'distance');

// ---- piechart ----
let p = T.pieSlices([14, 12, 6, 5, 3]);
assert.equal(p.total, 40); assert.deepEqual(p.slices.map(s => s.deg), [126, 108, 54, 45, 27]); assert.deepEqual(p.slices.map(s => s.pct1), [35, 30, 15, 12.5, 7.5]);
p = T.pieSlices([1, 1, 1]); // 120° each, 33.3% + 33.3% + 33.4%
assert.deepEqual(p.slices.map(s => s.deg), [120, 120, 120]); assert.equal(p.slices.reduce((a, s) => a + s.pct1 * 10, 0), 1000);
p = T.pieSlices([1, 1, 1, 1, 1, 1, 1]); // 51.43° each: whole degrees must still add to 360
assert.equal(p.slices.reduce((a, s) => a + s.deg, 0), 360); assert.ok(p.slices.every(s => s.deg === 51 || s.deg === 52));
assert.equal(Math.round(p.slices.reduce((a, s) => a + s.pct1, 0) * 10), 1000);
p = T.pieSlices([7, 0, 3]); assert.deepEqual(p.slices.map(s => s.deg), [252, 0, 108]); near(p.slices[0].angle, 252, 'exact angle');
p = T.pieSlices([5]); assert.equal(p.slices[0].deg, 360); assert.equal(p.slices[0].pct1, 100);
p = T.pieSlices([0.1, 0.2, 0.7]); assert.deepEqual(p.slices.map(s => s.deg), [36, 72, 252]); // decimals that floats get wrong
for (let i = 0; i < 300; i++) { const v = Array.from({ length: 2 + i % 7 }, () => Math.floor(Math.random() * 50)); v[0]++; const s = T.pieSlices(v).slices;
  assert.equal(s.reduce((a, x) => a + x.deg, 0), 360, v.join()); assert.equal(Math.round(s.reduce((a, x) => a + x.pct1, 0) * 10), 1000, v.join());
  s.forEach(x => assert.ok(Math.abs(x.deg - x.angle) < 1 && Math.abs(x.pct1 - x.pct) < 0.1 + 1e-9, v.join())); }
assert.throws(() => T.pieSlices([0, 0]), /0/); assert.throws(() => T.pieSlices([3, -1]), /number/); assert.throws(() => T.pieSlices([3, NaN]), /number/); assert.throws(() => T.pieSlices([]), /number/);

// ---- stdform ----
const std = x => T.sfStd(x).text;
assert.equal(std('384400000'), '3.844 × 10⁸'); assert.equal(std('0.0000456'), '4.56 × 10⁻⁵'); assert.equal(std('7.5'), '7.5 × 10⁰');
assert.equal(std('-0.00305'), '−3.05 × 10⁻³'); assert.equal(std('12 345.600'), '1.23456 × 10⁴'); assert.equal(std('0.1'), '1 × 10⁻¹'); assert.equal(std('10'), '1 × 10¹');
assert.equal(std('3.2 × 10^-4'), '3.2 × 10⁻⁴'); assert.equal(std('45e3'), '4.5 × 10⁴'); assert.equal(std('0.3e-2'), '3 × 10⁻³'); assert.equal(std('602 000 000 000 000 000 000 000'), '6.02 × 10²³');
assert.throws(() => T.sfStd('0'), /0 cannot/); assert.throws(() => T.sfStd('abc'), /not a number/); assert.equal(T.sfParse('1e9999999'), null); assert.equal(T.sfParse('2e-61'), null); assert.equal(T.sfFromStd('1', 60).length, 61); assert.equal(T.sfParse('1.2.3'), null); assert.equal(T.sfParse(''), null); assert.equal(T.sfParse('.'), null);
for (let i = 0; i < 300; i++) { const x = String(Math.random() * 10 ** T.rint(-9, 9)), s = T.sfStd(x), A = Math.abs(+s.A);
  assert.ok(A >= 1 && A < 10, x + ' → ' + s.text); assert.equal(+T.sfFromStd(s.A, s.n), +x, x); }
assert.equal(T.sfFromStd('3.2', -4), '0.00032'); assert.equal(T.sfFromStd('4.5', 6), '4500000'); assert.equal(T.sfFromStd('1', 0), '1'); assert.equal(T.sfFromStd('-2.05', 2), '-205'); assert.equal(T.sfFromStd('6.02', 23), '602000000000000000000000');
assert.equal(T.sfGroup('4500000'), '4 500 000'); assert.equal(T.sfGroup('-12345.6789'), '-12 345.6789'); assert.equal(T.sfGroup('999'), '999');
const rd = (x, k, mode) => T.sfRound(x, k, mode).result;
assert.equal(rd('3.14159', 3), '3.14'); assert.equal(rd('3.14159', 4, 'dp'), '3.1416');
assert.equal(rd('9.96', 2), '10'); assert.equal(rd('9.96', 1), '10'); assert.equal(rd('0.0995', 2), '0.10'); assert.equal(rd('0.000995', 2), '0.0010');
assert.equal(rd('1500', 2), '1500'); assert.equal(rd('1549', 2), '1500'); assert.equal(rd('1550', 2), '1600'); assert.equal(rd('86452', 1), '90000'); assert.equal(rd('123456', 3), '123000');
assert.equal(rd('0.000304', 2), '0.00030'); assert.equal(rd('0.0045678', 3), '0.00457'); assert.equal(rd('0.1', 3), '0.100');
assert.equal(rd('-2.45', 2), '-2.5'); assert.equal(rd('-0.004', 2, 'dp'), '0.00'); assert.equal(rd('0', 2), '0'); assert.equal(rd('0', 2, 'dp'), '0.00');
assert.equal(rd('1.005', 2, 'dp'), '1.01'); assert.equal(rd('2.675', 2, 'dp'), '2.68'); assert.equal(rd('9.996', 2, 'dp'), '10.00'); assert.equal(rd('99.5', 0, 'dp'), '100'); assert.equal(rd('0.004', 1, 'dp'), '0.0');
assert.equal(rd('12.3', 4, 'dp'), '12.3000'); assert.equal(rd('7', 2), '7.0'); assert.equal(rd('3.2e-5', 1), '0.00003');
// Highlight positions point at the right characters of the plain text.
let r = T.sfRound('0.0045678', 3); assert.equal(r.plain[r.decide], '7'); assert.equal(r.plain[r.keep], '6'); assert.equal(r.plain[r.first], '4'); assert.equal(r.up, true);
r = T.sfRound('123456', 3); assert.equal(r.plain[r.decide], '4'); assert.equal(r.up, false);
r = T.sfRound('-2.45', 2); assert.equal(r.plain[r.decide], '5'); assert.equal(r.plain[r.first], '2');
r = T.sfRound('0.1', 3); assert.equal(r.decide, -1); assert.equal(r.decideDigit, 0);
r = T.sfRound('9.996', 2, 'dp'); assert.equal(r.plain[r.decide], '6'); assert.equal(r.plain[r.keep], '9');
assert.throws(() => T.sfRound('5', 0, 'sf'), /significant/); assert.throws(() => T.sfRound('5', -1, 'dp'), /decimal/); assert.throws(() => T.sfRound('x', 2), /not a number/);
// Rounding matches careful decimal arithmetic for many random numbers.
for (let i = 0; i < 300; i++) { const x = (Math.random() * 10 ** T.rint(-5, 6)).toPrecision(9), k = T.rint(1, 5), got = +rd(x, k);
  assert.ok(Math.abs(got - x) <= 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(+x))) - k + 1) * (1 + 1e-9), `${x} to ${k} s.f. gave ${got}`); }

console.log('graphs-geometry-tools checks passed');
