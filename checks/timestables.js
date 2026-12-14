// Checks for the times-table race's Easy / Medium / Hard questions: node checks/timestables.js
const assert = require('assert');
require('../app.js');
require('../tools/timestables.js');
const tt = globalThis.TT.tt;
const bad = /NaN|undefined|Infinity/;

for (const lv of [1, 2, 3]) for (const table of [0, 1, 7, 12]) for (let i = 0; i < 300; i++) {
  const q = tt.question(table, lv), s = JSON.stringify(q);
  assert.ok(!bad.test(q.text + q.key + (q.why || '')), s);
  assert.ok(tt.check(q, q.key) && !tt.check(q, String(q.ans + 1)) && !tt.check(q, ''), s);
  assert.ok(Number.isInteger(q.ans) && q.ans > 0, s);
  // The answer re-derives from the question text.
  const n = q.text.match(/\d+/g).map(Number);
  const want = /÷/.test(q.text) ? n[0] / n[1] : / \? = /.test(q.text) ? n[1] / n[0] : n.length === 4 ? n[0] * n[1] + n[2] * n[3] : n[0] * n[1];
  assert.equal(q.ans, want, q.text);
  if (lv === 1) assert.ok(q.ans <= (table || 10) * 10, s);
  if (lv === 2) assert.equal(q.a * q.b, q.ans);
}
const kinds = new Set(); for (let i = 0; i < 400; i++) kinds.add(tt.question(0, 3).kind); assert.equal(kinds.size, 4);
// Hard, worked by hand.
assert.equal(tt.miss(7, 8).ans, 8); assert.equal(tt.miss(7, 8).text, '7 × ? = 56');
assert.equal(tt.div(9, 6).text, '54 ÷ 9 = ?'); assert.ok(tt.check(tt.div(9, 6), '6'));
assert.ok(tt.check(tt.big(7, 23), '161'));
const sp = tt.split(6, 4, 3); assert.equal(sp.text, '6 × 4 + 6 × 3 = ?'); assert.ok(tt.check(sp, '42'));
// Printable worksheet questions: TT.qmakers.timestables gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.timestables.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `timestables printable questions at level ${lv}: ${n}/200`);
}
console.log('timestables ok');
