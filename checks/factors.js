// Checks for the factor-tree / HCF / LCM challenges at Easy / Medium / Hard: node checks/factors.js
const assert = require('assert');
require('../app.js');
require('../tools/factors.js');
const F = globalThis.TT.fac, H = F.hardQ;
const bad = /NaN|undefined|Infinity/;
const isPow = (n, pw) => Number.isInteger(Math.round(n ** (1 / pw))) && Math.round(n ** (1 / pw)) ** pw === n;

for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = F.makeQ(lv), s = JSON.stringify(q);
  assert.ok(!bad.test(q.t + q.key + (q.why || '')), s);
  assert.ok(F.checkQ(q, q.key).ok, 'key rejected: ' + s);
  assert.ok(!F.checkQ(q, q.kind === 'ix' ? String(q.n) + ' × 2' : String(q.ans + 1)).ok && !F.checkQ(q, '').ok, s);
  if (q.kind === 'ix') assert.ok(!F.checkQ(q, String(q.n)).ok || F.isPrime(q.n), 'unfactorised number is not accepted: ' + s);
  if (lv === 1) assert.ok((q.n || Math.max(q.a, q.b)) <= 60, s);
  if (lv === 3 && q.hk === 1) { const n = +q.t.match(/^\d+/)[0], pw = /square/.test(q.t) ? 2 : 3; assert.ok(isPow(n * q.ans, pw), s); for (let k = 1; k < q.ans; k++) assert.ok(!isPow(n * k, pw), s); }
  if (lv === 3 && q.hk === 3) { const [g, L, a] = q.t.match(/\d+/g).map(Number); assert.equal(F.hcf(a, q.ans), g); assert.equal(F.lcm(a, q.ans), L); }
}
const ks = new Set(); for (let i = 0; i < 300; i++) ks.add(F.makeQ(3).hk); assert.equal(ks.size, F.hard.length);
// Hand-worked Hard answers.
assert.equal(H.three('lcm', 12, 18, 30).ans, 180);
assert.equal(H.three('hcf', 12, 30, 42).ans, 6);
assert.equal(H.power(2 ** 3 * 3 * 25, 2).ans, 6);       // 2³ × 3 × 5² × 6 = 2⁴ × 3² × 5²
assert.equal(H.power(280, 3).ans, 1225);                 // 2³ × 5 × 7 → × 5² × 7²
assert.equal(H.root(42, 2).ans, 42); assert.ok(/1764/.test(H.root(42, 2).t));
assert.equal(H.other(6, 3, 4).ans, 24); assert.ok(/HCF 6 and LCM 72\. One of the numbers is 18/.test(H.other(6, 3, 4).t));
assert.ok(F.checkQ(H.ix(1872), '2^4 x 3^2 x 13').ok && F.checkQ(H.ix(1872), '2⁴ × 3² × 13').ok && !F.checkQ(H.ix(1872), '4^2 × 9 × 13').ok);
// Printable worksheet questions: TT.qmakers.factors gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.factors.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `factors printable questions at level ${lv}: ${n}/200`);
}
console.log('factors ok');
