// Checks for the bearings challenges at Easy / Medium / Hard: node checks/bearings.js
const assert = require('assert');
require('../app.js');
require('../tools/bearings.js');
const T = globalThis.TT, H = T.brgHardQ;
const bad = /NaN|undefined|Infinity/;

for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = T.brgQ(lv, 'the school', 'the jetty'), s = JSON.stringify(q);
  assert.ok(!bad.test(q.t + q.ans + q.why + q.label), s);
  assert.ok(Number.isFinite(q.ans) && q.ans >= 0, s);
  if (q.deg) assert.ok(Number.isInteger(q.ans) && q.ans < 360, s);
  assert.ok(T.brgCheck(q, String(q.ans)).ok, 'key rejected: ' + s);
  assert.ok(!T.brgCheck(q, String(q.ans + 1)).ok, s);
  if (lv === 3 && q.deg) assert.ok(T.brgCheck(q, T.brgText(q.ans).replace('°', '')).ok, 'three-figure form accepted: ' + s);
}
const ks = new Set(); for (let i = 0; i < 300; i++) ks.add(T.brgQ(3).kind); assert.equal(ks.size, T.brgHard.length);
// Hard, worked by hand.
assert.equal(H.angle(60, 260).ans, 20);          // back bearing 240°, gap to 260°
assert.equal(H.angle(45, 275).ans, 50);          // 225° to 275°
assert.equal(H.angle(80, 340).ans, 80);          // 260° to 340°
assert.equal(H.area(50000, 23).ans, 5.75);       // 0.5² × 23
assert.ok(T.brgCheck(H.area(20000, 16), '0.64').ok && !T.brgCheck(H.area(20000, 16), '0.65').ok);
assert.equal(H.walk(24, 7, 'X').ans, 25);
assert.equal(H.walkB(11, 6, 'X').ans, 151);      // 180 − tan⁻¹(6/11) = 151.4
assert.equal(H.walkB(2, 12, 'X').ans, 99);       // 180 − 80.5
// Printable worksheet questions: TT.qmakers.bearings gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.bearings.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `bearings printable questions at level ${lv}: ${n}/200`);
}
console.log('bearings ok');
