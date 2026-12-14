// Checks for the bar model challenges at Easy / Medium / Hard: node checks/barmodel.js
const assert = require('assert');
require('../app.js');
require('../tools/barmodel.js');
const bm = globalThis.TT.bm, H = bm.hardQ;
const bad = /NaN|undefined|Infinity/;

for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = bm.makeQ(lv, 'Chloe', 'Wei Jie'), s = JSON.stringify(q);
  assert.ok(!bad.test(q.t + q.ans + q.hint), s);
  assert.ok(Number.isInteger(q.ans) && q.ans > 0, s);
  assert.ok(bm.check(q, String(q.ans)) && !bm.check(q, String(q.ans + 1)) && !bm.check(q, ''), s);
  if (lv === 1) assert.ok(q.ans < 100, s);
}
const ks = new Set(); for (let i = 0; i < 300; i++) ks.add(bm.makeQ(3).kind); assert.equal(ks.size, 4);
// Hard answers re-derived from the question text.
for (let i = 0; i < 300; i++) {
  const q = bm.makeQ(3, 'Chloe', 'Bala'), n = q.t.match(/\d+/g).map(Number);
  const want = [() => n[0] * n[1] / (n[0] - 1), () => n[0] / 2 + n[1], () => n[4] * n[1] * n[3] / ((n[1] - 1) * (n[3] - 1)), () => { for (let y = 1; y < 99; y++) if (n[1] + y === n[2] * (n[0] + y)) return y; }][q.kind]();
  assert.equal(q.ans, want, q.t);
}
// Hand-worked.
assert.equal(H.giveAway('A', 'B', 3, 20).ans, 60);      // 2 units = 40
assert.equal(H.transfer('A', 'B', 90, 15).ans, 105);    // 180 → 90 each, +15
assert.equal(H.remainder('A', 'B', 3, 4, 15).ans, 180); // 6 units left = $90
assert.equal(H.ages('A', 'B', 5, 3, 10).ans, 10);       // 15 and 45
for (let i = 0; i < 2000; i++) { const q = globalThis.TT.bm.makeQ(3, 'Chloe', 'Bala'); assert.ok(!/\b1 units\b/.test(q.hint), q.hint); } // "1 unit", not "1 units"
// Printable worksheet questions: TT.qmakers.barmodel gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.barmodel.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `barmodel printable questions at level ${lv}: ${n}/200`);
}
console.log('barmodel ok');
