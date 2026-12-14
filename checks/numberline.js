// Checks for the number line's Easy / Medium / Hard challenges: node checks/numberline.js
const assert = require('assert');
require('../app.js');
require('../tools/numberline.js');
const nl = globalThis.TT.nl, H = nl.hardQ;
const bad = /NaN|undefined|Infinity/;
const spanOf = den => den === 1 ? 30 : nl.isDec(den) ? 20 : 3 * den;

for (const den of [1, 10, 100, 2, 4, 3, 5, 8]) for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = nl.makeQ(den, lv), s = JSON.stringify(q);
  assert.ok(!bad.test(q.t + q.key + (q.show || '') + (q.why || '')), s);
  assert.ok(Number.isInteger(q.end) && Number.isInteger(q.s) && Number.isInteger(q.lo), s);
  assert.ok(nl.checkQ(q, q.key, den).ok && !nl.checkQ(q, q.key + 1, den).ok, s);
  // Every point of the question fits in the starting view.
  for (const p of q.pts || [q.s, q.end]) assert.ok(p >= q.lo && p <= q.lo + spanOf(den), 'off screen: ' + s);
  if (den !== 1) assert.ok(q.end >= 0 && q.s >= 0, 'no negatives with fractions/decimals: ' + s);
  if (lv === 1) assert.ok(q.end >= 0 && q.s >= 0, 'no negatives at Easy: ' + s);
}
const ks = new Set(); for (let i = 0; i < 300; i++) ks.add(nl.makeQ(1, 3).kind); assert.equal(ks.size, nl.hard.length);
// Hard, worked by hand (units of 1/den).
assert.equal(H.two(1, 11, 6, 8).end, 9);                       // 11 + 6 − 8
assert.equal(H.two(10, 20, 6, 7).end, 19);                     // 2 + 0.6 − 0.7 = 1.9
assert.equal(nl.fmt(H.half(10, 15, 29).end, 10), '2.2');        // halfway between 1.5 and 2.9
assert.equal(nl.fmt(H.half(4, 8, 14).end, 4), '2 3/4');         // halfway between 2 and 3 1/2
assert.equal(H.word(1, 7, 10).end, -3);                        // 7 °C falls 10 °C
assert.equal(nl.fmt(H.word(4, 7, 6).end, 4), '1/4');            // 1 3/4 − 1 1/2
assert.ok(/1 litre is/.test(H.word(3, 7, 3).t));
// Printable worksheet questions: TT.qmakers.numberline gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.numberline.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `numberline printable questions at level ${lv}: ${n}/200`);
}
console.log('numberline ok');
