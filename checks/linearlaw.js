// Checks for Linear law: node checks/linearlaw.js
// The gradient and intercept are worked out here by least squares on the table points, not from the generator.
const assert = require('assert');
require('../app.js');
require('../tools/linearlaw.js');
const W = globalThis.TT.linearLaw;
const fit = pts => {
  const X = pts.map(p => (p.lx !== undefined ? p.lx : p.x)), Y = pts.map(p => p.ly);
  const n = X.length, mx = X.reduce((a, b) => a + b) / n, my = Y.reduce((a, b) => a + b) / n;
  const m = X.reduce((s, x, i) => s + (x - mx) * (Y[i] - my), 0) / X.reduce((s, x) => s + (x - mx) ** 2, 0);
  return { m, c: my - m * mx };
};
let seed = 55; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (const lvl of ['easy', 'medium', 'hard']) for (let i = 0; i < 300; i++) {
  const q = W.make(rnd, lvl);
  const pts = q.pts.map(p => ({ lx: q.kind === 'exp' ? p.x : W.lg(p.x), ly: W.lg(p.y) }));
  const f = fit(pts);
  if (q.kind === 'exp') {
    // gradient = lg b, intercept = lg a
    const b = 10 ** f.m, a = 10 ** f.c;
    assert.ok(Math.abs(b - q.b) < 0.05, `${q.q}: fitted b ${b} vs ${q.b}`);
    assert.ok(Math.abs(a - q.a) < 0.1, `${q.q}: fitted a ${a} vs ${q.a}`);
    assert.ok(W.check(q, `${q.b}, ${q.a}`), q.q);
    assert.ok(!W.check(q, `${q.b + 1}, ${q.a}`), q.q);
  } else {
    assert.ok(Math.abs(f.m - q.n) < 0.05, `${q.q}: fitted gradient ${f.m} vs ${q.n}`);
    assert.ok(W.check(q, q.answer.join(', ')), q.q);
    assert.ok(!W.check(q, `${q.n + 1}`) || q.answer.length > 1, q.q);
    if (q.kind === 'pow2') {
      assert.ok(Math.abs(10 ** f.c - q.k) / q.k < 0.1, `${q.q}: fitted k ${10 ** f.c} vs ${q.k}`);
      assert.ok(!W.check(q, `${q.n}, ${q.k + 1}`), q.q);
    }
  }
  assert.ok(!/NaN|undefined/.test(q.q + q.steps.join(' ')), q.q);
}
// A proper minus sign is accepted for a negative gradient.
assert.ok(W.check({ answer: [-2], tol: [0.05] }, '−2.0'));
assert.ok(!W.check({ answer: [-2], tol: [0.05] }, '2'));
// The plot marks a line on the graph (one dashed line and the data points).
const q0 = W.make(() => 0.1, 'medium');
assert.ok(W.plot(q0, 1, 0).includes('stroke-dasharray'), 'the reader line is drawn');
console.log('linearlaw ok');
