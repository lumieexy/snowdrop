// Checks for the ratio, rate and speed challenges at Easy / Medium / Hard: node checks/ratio.js
const assert = require('assert');
require('../app.js');
require('../tools/ratio.js');
const T = globalThis.TT, H = T.ratioHardQ;
const bad = /NaN|undefined|Infinity/;

for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = T.ratioQ(lv), s = JSON.stringify(q);
  assert.ok(!bad.test(q.t + q.v + q.why), s);
  assert.ok(Number.isFinite(q.v) && q.v > 0, s);
  assert.ok(T.ratioCheck(q, String(q.v)).ok && !T.ratioCheck(q, String(q.v + 1)).ok && !T.ratioCheck(q, '').ok, s);
  if (lv === 3 && q.kind === 0) { const n = q.t.match(/\d+/g).map(Number); assert.ok(n[2] > 0 && n[2] < q.v, s); }
}
const ks = new Set(); for (let i = 0; i < 300; i++) ks.add(T.ratioQ(3).kind); assert.equal(ks.size, T.ratioHard.length);
// Hand-worked Hard answers.
let q = H.transfer(2, 3, 1, 2, 2);            // 15 parts: 6:9 → 5:10, 1 part = 2 → gave 2, Ken had 12
assert.equal(q.v, 12); assert.ok(/gives Lin 2 stickers/.test(q.t));
q = H.three(2, 3, 4, 5, 2); assert.equal(q.v, 30); assert.ok(/add up to 70/.test(q.t)); // 8:12:15, 35 units = 70
assert.equal(H.avg(60, 2, 90, 1).v, 70);       // 210 km in 3 h
assert.equal(H.meet(70, 60, 0.5).v, 0.5); assert.ok(/65 km/.test(H.meet(70, 60, 0.5).t));
assert.equal(H.convert(4).v, 20);              // 72 km/h = 20 m/s
assert.ok(T.ratioCheck(H.convert(4), '20').ok);
for (let i = 0; i < 2000; i++) { const q = T.ratioQ(3); assert.ok(!/\b1 parts\b/.test(q.why || ''), q.why); } // "1 part", not "1 parts"
// Printable worksheet questions: TT.qmakers.ratio gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.ratio.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `ratio printable questions at level ${lv}: ${n}/200`);
}
console.log('ratio ok');
