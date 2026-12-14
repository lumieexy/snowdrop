// Checks for the money tool's Easy / Medium / Hard challenges: node checks/money.js
const assert = require('assert');
require('../app.js');
require('../tools/money.js');
const M = globalThis.TT.mn, H = M.hardQ;
const bad = /NaN|undefined|Infinity/;

for (const k of ['make', 'count', 'change']) for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = M.makeQ(k, lv), s = JSON.stringify(q);
  assert.equal(q.k, k, s);
  assert.ok(!bad.test(q.t + q.key + (q.why || '')), s);
  assert.ok(Number.isInteger(q.want) && q.want > 0 && q.want % 5 === 0, 'want must be a positive multiple of 5¢: ' + s);
  assert.ok(M.checkQ(q, q.key, q.want).ok, 'key rejected: ' + s);
  assert.ok(!M.checkQ(q, String(+q.key + 0.05), q.want + 5).ok, s);
  if (q.mat) assert.ok(q.mat.every(d => M.DEN.includes(d)), s);
  if (lv === 1 && k === 'change') assert.equal(q.paid, 1000);
}
for (const k of ['make', 'count', 'change']) { const ks = new Set(); for (let i = 0; i < 300; i++) ks.add(M.makeQ(k, 3).kind); assert.equal(ks.size, M.hard[k].length, k); }
// Hard, worked by hand.
assert.equal(H.left(1240, 385).want, 855);                    // $12.40 − $3.85
assert.equal(H.times(3, 135).want, 405);                      // 3 × $1.35
assert.equal(H.share(4, 390).t.includes('$15.60'), true);     // 4 × $3.90
assert.ok(M.checkQ(H.more([1000, 500, 200, 50], 2000), '2.50').ok); // $20 − $17.50
assert.equal(H.multi(2, 1250, 85, 5000).want, 2415);          // 50 − 25.85
assert.ok(M.checkQ(H.price(5000, 1365), '', 3635).ok);         // $50 − $13.65
// Printable worksheet questions: TT.qmakers.money gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.money.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `money printable questions at level ${lv}: ${n}/200`);
}
console.log('money ok');
