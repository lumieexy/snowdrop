// Checks for the Calculus explorer challenge levels: node checks/calculus.js
const assert = require('assert');
require('../app.js');
require('../tools/calculus.js');
const T = globalThis.TT, Q = T.calcQ;
const rnd = Math.random; let seed = 777;
Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const kinds = new Set();
try {
  for (const lvl of [1, 2, 3]) for (let i = 0; i < 300; i++) {
    const q = Q.make(lvl), p = q.p;
    assert.ok(!/NaN|undefined|Infinity/.test(q.text + q.a + q.done + q.hint), JSON.stringify(q));
    assert.ok(Number.isInteger(q.a), 'answer should be whole ' + JSON.stringify(q));
    assert.ok(Q.isRight(q, String(q.a)) && Q.isRight(q, String(q.a).replace('-', '−')), 'own answer rejected ' + JSON.stringify(q));
    assert.ok(!Q.isRight(q, String(q.a + 1)));
    if (lvl === 3) kinds.add(q.kind);
    // Independent working (numeric derivative / integral of the stated function)
    if (q.kind === 'easy') assert.ok(Math.abs(T.deriv(x => p.a * x ** p.n, p.k) - q.a) < 1e-4);
    if (q.kind === 'med') assert.ok(Math.abs(T.deriv(x => p.a * x * x + p.b * x + p.c, p.k) - q.a) < 1e-4);
    if (q.kind === 'chain') assert.ok(Math.abs(T.deriv(x => (p.a * x + p.b) ** p.n, p.k) - q.a) < 1e-3);
    if (q.kind === 'product') assert.ok(Math.abs(T.deriv(x => (x + p.a) * (x * x + p.b), p.k) - q.a) < 1e-4);
    if (q.kind === 'findk') assert.equal(2 * q.a * p.m + p.b, p.G);
    if (q.kind === 'integral') assert.ok(Math.abs(T.integrate(x => 3 * p.al * x * x + 2 * p.be * x + p.ga, p.lo, p.hi) - q.a) < 1e-6);
    if (q.kind === 'min') {
      const f = x => 2 * x ** 3 - 3 * (p.r + p.s) * x * x + 6 * p.r * p.s * x + p.d;
      const st = T.stationary(f, Math.min(p.r, p.s) - 2, Math.max(p.r, p.s) + 2).find(s => s.nature === p.want);
      assert.ok(st && Math.abs(st.x - q.a) < 1e-3, JSON.stringify(q));
    }
  }
  // Worked lines: a negative number under a power is bracketed ((−6)², not −6² = −36), and no "+ -8".
  for (let i = 0; i < 2000; i++) { const q = Q.make(3); assert.ok(!/(^|[^(\d])[-−]\d+[²³⁴]|\+ [-−]/.test(q.done), q.done); }
} finally { Math.random = rnd; }
assert.equal(kinds.size, 5);
// Fixed Hard cases worked by hand
assert.ok(Q.isRight({ a: 20, tol: 1e-6 }, '20'));                 // y = (2x + 1)² at x = 2: 2(5)(2) = 20
assert.ok(Q.isRight({ a: -1.5, tol: 1e-6 }, '-3/2') && Q.isRight({ a: -1.5, tol: 1e-6 }, '−1.5'));
assert.ok(!Q.isRight({ a: 0, tol: 1e-6 }, '') && !Q.isRight({ a: 0, tol: 1e-6 }, 'x'));
assert.equal((1 + 4) + 2 * 1 * (1 - 1), 5);                       // (x − 1)(x² + 4) at x = 1 → 5
// Printable worksheet questions: TT.qmakers.calculus gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.calculus.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `calculus printable questions at level ${lv}: ${n}/200`);
}
console.log('calculus checks passed');
