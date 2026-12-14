// Checks for the Probability lab challenge levels: node checks/probability.js
const assert = require('assert');
require('../app.js');
require('../tools/probability.js');
const T = globalThis.TT, Q = T.probQ;
const rnd = Math.random; let seed = 777;
Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const kinds = new Set();
try {
  for (const lvl of [1, 2, 3]) for (let i = 0; i < 300; i++) {
    const t = Q.make(lvl);
    assert.ok(!/NaN|undefined|Infinity/.test(t.q + t.why + t.n + '/' + t.d), JSON.stringify(t));
    assert.ok(t.n > 0 && t.d > 0 && Number.isInteger(t.n) && Number.isInteger(t.d), JSON.stringify(t));
    if (t.kind !== 'reverse') assert.ok(t.n <= t.d, JSON.stringify(t));
    assert.ok(Q.isRight(t, `${t.n}/${t.d}`) && Q.isRight(t, T.frac(t.n, t.d)) && Q.isRight(t, (t.n / t.d).toFixed(3)), JSON.stringify(t));
    assert.ok(!Q.isRight(t, `${t.n + 1}/${t.d}`), JSON.stringify(t));
    if (lvl === 3) kinds.add(t.kind);
    const { r, b } = t.p || {}, N = r + b;   // recompute Hard answers independently
    if (t.kind === 'mixed') assert.ok(Math.abs(t.n / t.d - (r / N) * (b / (N - 1)) * 2) < 1e-12);
    if (t.kind === 'atleast') assert.ok(Math.abs(t.n / t.d - (1 - (b / N) * ((b - 1) / (N - 1)))) < 1e-12);
    if (t.kind === 'three') assert.ok(Math.abs(t.n / t.d - (r / N) * ((r - 1) / (N - 1)) * ((r - 2) / (N - 2))) < 1e-12);
    if (t.kind === 'reverse') assert.ok(Math.abs(t.p.red / (t.p.red + t.n) - t.p.x / t.p.y) < 1e-12);
  }
} finally { Math.random = rnd; }
assert.equal(kinds.size, 5);
// Fixed cases by hand
assert.ok(Q.isRight({ n: 27, d: 36 }, '3/4'));          // product even: 1 − 9/36
assert.ok(Q.isRight({ n: 11, d: 36 }, '0.306'));         // at least one six
assert.ok(Q.isRight({ n: 2 * 3 * 4, d: 7 * 6 }, '4/7'));  // 3 red 4 blue, different colours: 24/42
assert.ok(!Q.isRight({ n: 1, d: 6 }, '0.2') && !Q.isRight({ n: 1, d: 6 }, ''));
// Printable worksheet questions: TT.qmakers.probability gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.probability.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `probability printable questions at level ${lv}: ${n}/200`);
}
console.log('probability checks passed');
