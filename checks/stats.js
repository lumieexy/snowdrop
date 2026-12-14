// Checks for the Statistics lab challenge levels: node checks/stats.js
const assert = require('assert');
require('../app.js');
require('../tools/stats.js');
const T = globalThis.TT, Q = T.statsQ;
const rnd = Math.random; let seed = 12345;
Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
try {
  for (const lvl of [1, 2, 3]) for (let i = 0; i < 300; i++) {
    const q = Q.make(lvl);
    assert.ok(!/NaN|undefined|Infinity/.test(q.text + q.a + q.done + q.hint), JSON.stringify(q));
    assert.ok(Q.isRight(q, String(q.a)), 'own answer rejected ' + JSON.stringify(q));
    assert.ok(!Q.isRight(q, String(q.a + 1)), 'wrong answer accepted ' + JSON.stringify(q));
    if (lvl === 1 && q.k === 'mean') assert.ok(Number.isInteger(q.a));
    if (q.kind === 'missing') assert.equal(q.a, q.p.n * q.p.m - q.p.shown.reduce((s, x) => s + x, 0));
    if (q.kind === 'added') assert.equal(q.a, (q.p.n + 1) * q.p.m2 - q.p.n * q.p.m);
    if (q.kind === 'freq') assert.ok(Math.abs(q.a - q.p.xs.reduce((s, x, j) => s + x * q.p.fs[j], 0) / q.p.fs.reduce((s, f) => s + f, 0)) < 1e-12);
  }
} finally { Math.random = rnd; }
// Fixed Hard cases worked by hand
assert.equal(T.stats([2, 4, 4, 4, 5, 5, 7, 9]).sd, 2);                 // σ = 2 exactly
const sdq = { a: T.stats([1, 2, 3, 4]).sd, tol: 0.5 * 10 ** (Math.floor(Math.log10(1.118)) - 2) + 1e-9 };
assert.ok(Q.isRight(sdq, '1.12') && !Q.isRight(sdq, '1.11') && !Q.isRight(sdq, '1.13'));   // σ = √1.25 ≈ 1.118
assert.ok(Q.isRight({ a: 25 / 9, tol: 0.0051 }, '2.78') && !Q.isRight({ a: 25 / 9, tol: 0.0051 }, '2.77'));
assert.equal(5 * 21 - 4 * 20, 25);   // mean of 4 is 20, a fifth makes it 21 → fifth is 25
assert.ok(!Q.isRight({ a: 5, tol: 1e-9 }, '') && !Q.isRight({ a: 5, tol: 1e-9 }, 'abc'));
// Printable worksheet questions: TT.qmakers.stats gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.stats.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `stats printable questions at level ${lv}: ${n}/200`);
}
console.log('stats checks passed');
