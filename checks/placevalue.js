// Checks for place value blocks' Easy / Medium / Hard challenges: node checks/placevalue.js
const assert = require('assert');
require('../app.js');
require('../tools/placevalue.js');
const pv = globalThis.TT.pv, H = pv.hardQ;
const bad = /NaN|undefined|Infinity/;

for (const dec of [false, true]) for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = pv.makeQ(dec, lv), s = JSON.stringify(q);
  assert.ok(!bad.test(q.t + q.target + (q.why || '')), s);
  assert.ok(Number.isInteger(q.target) && q.target > 0 && q.target <= 999999, s);
  if (!dec) assert.equal(q.target % 100, 0, 'whole numbers only when decimals are off: ' + s);
  const key = pv.digits(q.target);
  assert.ok(pv.checkQ(q, key).ok, 'key rejected: ' + s);
  assert.ok(!pv.checkQ(q, pv.digits(q.target + (dec ? 1 : 100))).ok, s);
  if (lv === 1) assert.ok(q.target <= 99900, s);
}
for (const dec of [false, true]) { const ks = new Set(); for (let i = 0; i < 300; i++) ks.add(pv.makeQ(dec, 3).kind); assert.equal(ks.size, pv.hard.length); }
// Unregrouped blocks have the right value but are not accepted yet.
assert.ok(!pv.checkQ({ target: 135200 }, [1, 3, 4, 12, 0, 0]).ok);
// Hard, worked by hand (values in hundredths).
assert.equal(H.shift(399500, 1000, 1).target, 400500);          // 10 more than 3 995
assert.equal(H.shift(430, 1, -1).target, 429);                  // 0.01 less than 4.3
assert.equal(H.odd([3, 0, 14, 5, 0, 0]).target, 314500);         // 3 thousands + 14 tens + 5 ones = 3145
assert.ok(/14 tens/.test(H.odd([3, 0, 14, 5, 0, 0]).t));
assert.equal(H.round(217400, 10000, 'hundred').target, 220000);  // 2174 → 2200
assert.equal(H.round(85378, 10, 'tenth').target, 85380);          // 853.78 → 853.8
assert.equal(H.round(74467, 100, 'whole number').target, 74500);  // 744.67 → 745
assert.equal(H.scale(46200, 100, false).target, 462);             // 462 ÷ 100 = 4.62
assert.equal(H.scale(345, 10, true).target, 3450);                // 3.45 × 10 = 34.5
// Printable worksheet questions: TT.qmakers.placevalue gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.placevalue.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `placevalue printable questions at level ${lv}: ${n}/200`);
}
console.log('placevalue ok');
