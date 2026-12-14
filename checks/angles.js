// Checks for the angle lab challenges at Easy / Medium / Hard: node checks/angles.js
const assert = require('assert');
require('../app.js');
require('../tools/angles.js');
const T = globalThis.TT, H = T.angleHardQ;
const bad = /NaN|undefined|Infinity/;
const DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = T.angleQ(lv), s = JSON.stringify(q);
  assert.ok(!bad.test(q.q + q.why + (q.ans ?? q.dir)), s);
  const key = q.dir != null ? DIRS[q.dir] : String(q.ans);
  assert.ok(T.angleCheck(q, key).ok, 'key rejected: ' + s);
  assert.ok(!T.angleCheck(q, q.dir != null ? DIRS[(q.dir + 1) % 8] : String(q.ans + 1)).ok, s);
  if (q.dir == null) assert.ok(Number.isInteger(q.ans) && q.ans > 0 && q.ans < 360, s);
  assert.ok(!/\b1x/.test(q.q), s);
  if (lv === 1 && q.dir == null) assert.equal(q.ans % 10, 0, s);
}
const ks = new Set(); for (let i = 0; i < 400; i++) ks.add(T.angleQ(3).kind); assert.equal(ks.size, T.angleHard.length);
// Hard answers re-derived from the question text, and by hand.
for (let i = 0; i < 300; i++) {
  const q = T.angleQ(3), n = q.q.match(/\d+/g).map(Number);
  if (q.kind === 0) assert.equal(360 / (180 - n[0]), q.ans);
  if (q.kind === 3) assert.equal((180 - n[0]) / 2, q.ans);
  if (q.kind === 4) assert.equal(n[0] - n[1], q.ans);
}
assert.equal(H.sides(10).ans, 10); assert.ok(/is 144°/.test(H.sides(10).q));
assert.equal(H.interior(8).ans, 135);
assert.equal(H.algebra(4, 4, 5, 16).ans, 16); assert.ok(/4x°, \(4x \+ 5\)° and 47°/.test(H.algebra(4, 4, 5, 16).q));
assert.equal(H.iso(40).ans, 70);
assert.equal(H.exterior(84, 54).ans, 30);
assert.ok(/\(3x \+ 20\)° and \(2x − 15\)°/.test(H.coInt(3, 20, 2, -15, 35).q)); // 5x + 5 = 180
assert.ok(T.angleCheck(H.coInt(3, 20, 2, -15, 35), '35°').ok);
// Printable worksheet questions: TT.qmakers.angles gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.angles.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `angles printable questions at level ${lv}: ${n}/200`);
}
console.log('angles ok');
