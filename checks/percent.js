// Checks for the percentage grid's Easy / Medium / Hard challenges: node checks/percent.js
const assert = require('assert');
require('../app.js');
require('../tools/percent.js');
const pc = globalThis.TT.pc, H = pc.hardQ;
const bad = /NaN|undefined|Infinity/;

for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = pc.makeQ(lv), s = JSON.stringify(q);
  assert.ok(!bad.test(q.t + q.key + (q.why || '')), s);
  const sh = q.k === 'shade' ? q.ans : 0;
  assert.ok(pc.checkQ(q, q.key, sh).ok, 'key rejected: ' + s);
  assert.ok(!pc.checkQ(q, String(q.ans + 1), q.k === 'shade' ? q.ans + 1 : 0).ok, s);
  assert.ok(Number.isFinite(q.ans) && q.ans > 0, s);
  if (lv === 1) assert.ok(q.ans % 5 === 0 || q.k === 'of', s);
  if (lv === 3) assert.ok(Math.abs(q.ans * 100 - Math.round(q.ans * 100)) < 1e-6, 'whole cents: ' + s);
}
const kinds = new Set(); for (let i = 0; i < 400; i++) kinds.add(pc.makeQ(3).kind); assert.equal(kinds.size, H.make.length);
// Hard, worked by hand.
const ok = (q, a) => pc.checkQ(q, a).ok;
assert.ok(ok(H.before(80, 20), '80') && /costs \$64\./.test(H.before(80, 20).t));
assert.ok(ok(H.noGst(50), '50') && /\$54\.50/.test(H.noGst(50).t));          // 50 × 1.09
assert.ok(ok(H.change(40, 25, true), '25') && /\$50\.00/.test(H.change(40, 25, true).t));
assert.ok(ok(H.change(80, 15, false), '15%') && /\$68\.00/.test(H.change(80, 15, false).t));
assert.ok(ok(H.both(200, 15), '185.30'));                                      // 170 + 15.30
assert.ok(ok(H.whole(15, 180), '180') && /is 27\./.test(H.whole(15, 180).t));
assert.ok(ok(H.rest(400, 25, 40), '180') && !ok(H.rest(400, 25, 40), '140')); // 300 then 60% → 180
assert.ok(/1% is \$0\.80 /.test(H.before(80, 40).why));                       // money to 2 d.p., not $0.8
for (let i = 0; i < 2000; i++) { const q = globalThis.TT.pc.makeQ(3); assert.ok(!/\$\d+\.\d(?!\d)/.test(q.t + q.why), q.why); }
// Printable worksheet questions: TT.qmakers.percent gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.percent.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `percent printable questions at level ${lv}: ${n}/200`);
}
console.log('percent ok');
