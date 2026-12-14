// Checks for correlation and regression: node checks/regression.js
const assert = require('assert');
require('../app.js');
require('../tools/regression.js');
const R = globalThis.TT.rg;
const near = (a, b, tol = 1e-9, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} is not ${b} (±${tol})`);

// ---- Worked by hand: x = 1..5, y = 2, 4, 5, 4, 5
// Σx = 15, Σy = 20, Σx² = 55, Σy² = 86, Σxy = 66; Sxx = 10, Syy = 6, Sxy = 6
let F = R.fit([1, 2, 3, 4, 5], [2, 4, 5, 4, 5]);
assert.equal(F.sx, 15); assert.equal(F.sy, 20); assert.equal(F.sxx, 55); assert.equal(F.syy, 86); assert.equal(F.sxy, 66);
near(F.Sxx, 10); near(F.Syy, 6); near(F.Sxy, 6);
near(F.r, 6 / Math.sqrt(60)); near(F.r, 0.774597, 1e-6);
near(F.b, 0.6); near(F.a, 2.2);                    // y = 2.2 + 0.6x
near(F.d, 1); near(F.c, -1);                       // x = −1 + y
near(F.a + F.b * F.xbar, F.ybar); near(F.c + F.d * F.ybar, F.xbar);   // both through (x̄, ȳ)
// ---- Perfect lines and undefined r
F = R.fit([0, 1, 2], [5, 3, 1]); near(F.r, -1); near(F.b, -2); near(F.a, 5);
F = R.fit([2, 2, 2], [1, 2, 3]); assert.ok(isNaN(F.r) && isNaN(F.b));
F = R.fit([1, 2, 3], [4, 4, 4]); assert.ok(isNaN(F.r) && isNaN(F.d)); near(F.b, 0); near(F.a, 4);

// ---- Transforms: y = 2e^(0.5x) is a straight line in ln y against x
const pts = [1, 2, 3, 4, 5].map(x => [x, 2 * Math.exp(0.5 * x)]);
let T = R.apply(pts, 'x', 'ln y'); F = R.fit(T.pts.map(p => p[0]), T.pts.map(p => p[1]));
near(F.r, 1, 1e-12); near(F.b, 0.5, 1e-12); near(F.a, Math.log(2), 1e-12);
assert.ok(R.fit(pts.map(p => p[0]), pts.map(p => p[1])).r < 0.99);   // the raw data is curved
// y = 3 + 4/x is a straight line in y against 1/x
T = R.apply([1, 2, 4, 5].map(x => [x, 3 + 4 / x]), '1/x', 'y'); F = R.fit(T.pts.map(p => p[0]), T.pts.map(p => p[1])); near(F.r, 1, 1e-12); near(F.b, 4, 1e-12); near(F.a, 3, 1e-12);
// y = 5x² is a straight line in ln y against ln x, gradient 2
T = R.apply([1, 2, 3, 4].map(x => [x, 5 * x * x]), 'ln x', 'ln y'); F = R.fit(T.pts.map(p => p[0]), T.pts.map(p => p[1])); near(F.b, 2, 1e-12); near(Math.exp(F.a), 5, 1e-12);
// Points a transform cannot take are left out and counted
T = R.apply([[0, 1], [1, 0], [2, -1], [3, 4]], 'ln x', 'ln y'); assert.equal(T.skipped, 3); assert.deepEqual(T.pts, [[Math.log(3), Math.log(4)]]);
assert.equal(R.apply([[0, 1], [2, 3]], '1/x', 'y').skipped, 1);

// ---- Parsing typed tables
let P = R.parse('1, 2\n3 4\n\n5\t6\n−1;−2\nhello\n7'); assert.deepEqual(P.pts, [[1, 2], [3, 4], [5, 6], [-1, -2]]); assert.equal(P.bad, 2);
assert.deepEqual(R.parse('').pts, []);
assert.equal(R.n4(-0.0001234567), '−0.0001235');
// ---- Challenge: every level, no broken text, the stored answer (and its 3 s.f. form) passes the Check button's test
for (const lvl of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const c = R.makeQ(lvl);
  assert.ok(!/NaN|undefined|Infinity|—|= -|\d-/.test(c.q + c.how) && isFinite(c.ans), `level ${lvl}: ${c.q} | ${c.how}`);
  assert.ok(R.accept(c, String(c.ans)) && R.accept(c, String(+c.ans.toPrecision(3)).replace('-', '−')), `level ${lvl} answer refused: ${c.q}`);
  assert.ok(!R.accept(c, String(c.ans + Math.max(0.1, Math.abs(c.ans) * 0.02))), `level ${lvl} wrong answer accepted: ${c.q}`);
}
// Hard, worked by hand: x = 1..5, y = 2, 4, 5, 4, 5: Sxx = 10, Syy = 6, Sxy = 6, so r = 6/√60, y = 0.6x + 2.2, x = y − 1
const H = R.hard, X = [1, 2, 3, 4, 5], Y = [2, 4, 5, 4, 5];
let c = H.missing(X, Y, 2); assert.equal(c.ans, 5); assert.ok(c.q.includes('y = 0.6x + 2.2') && c.q.includes('y: 2, 4, k, 4, 5'));
assert.ok(R.accept(c, String(5 * (0.6 * 3 + 2.2) - 15)));   // k from the line through (x̄, ȳ)
near(H.summary(X, Y).ans, 6 / Math.sqrt(60), 1e-12); assert.ok(H.summary(X, Y).q.includes('Σxy = 66'));
near(H.xOnY(X, Y, 4.5).ans, 3.5, 1e-12);
near(H.lnFit([1, 2, 3], [0.5, 1, 1.5].map(t => 2 * Math.exp(t)), 4).ans, 2 * Math.exp(2), 1e-9);   // ln y = ln 2 + x/2 exactly
assert.equal(H.coded(0.72, 300, 2, 3, true).ans, -0.72); assert.equal(H.coded(-0.44, 290, 5, 9, false).ans, -0.44);
// The stated line reads like a textbook: no "1x", "−1x" or "+ 0".
for (let i = 0; i < 2000; i++) { const q = R.makeQ(1).q; assert.ok(!/(^|[^\d.])1x|\+ 0\. /.test(q), q); }
// Printable worksheet questions: TT.qmakers.regression gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.regression.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `regression printable questions at level ${lv}: ${n}/200`);
}
console.log('regression ok');
