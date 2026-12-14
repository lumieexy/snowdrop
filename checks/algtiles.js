// Checks for the algebra tiles challenges at Easy / Medium / Hard: node checks/algtiles.js
const assert = require('assert');
require('../app.js');
require('../tools/algtiles.js');
const A = globalThis.TT.at, H = A.hardQ;
const bad = /NaN|undefined|Infinity/;

for (const mode of ['build', 'exp', 'fact']) for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = A.makeQ(mode, lv), s = JSON.stringify(q);
  assert.ok(!bad.test(q.t + q.key + q.ans), s);
  assert.ok(A.checkQ(q, q.key).ok, 'key rejected: ' + s);
  assert.ok(!A.checkQ(q, A.str([q.ans[0], q.ans[1], q.ans[2] + 1])).ok && !A.checkQ(q, '').ok, s);
  if (q.fact) { assert.ok(!A.checkQ(q, A.str(q.ans)).ok, 'unfactorised form is not accepted: ' + s); assert.ok(A.factorise(...q.ans), s); }
  if (lv === 3 && mode === 'fact' && q.hk === 0) assert.ok(q.ans[0] > 1, 'Hard factorising has a ≠ 1: ' + s);
}
for (const mode of ['build', 'exp', 'fact']) { const ks = new Set(); for (let i = 0; i < 200; i++) ks.add(A.makeQ(mode, 3).hk); assert.equal(ks.size, A.hard[mode].length, mode); }
// Hand-worked Hard answers.
assert.deepEqual(H.two(2, 3, 3, -1).ans, [6, 7, -3]);                         // (2x + 3)(3x − 1)
assert.deepEqual(H.square(3, -2).ans, [9, -12, 4]);                           // (3x − 2)²
assert.deepEqual(H.combo(-1, -4, -4).ans, [0, 3, -12]);                       // x² − 5x + 4 − (x² − 8x + 16)
assert.deepEqual(H.brackets(3, [1, -2, 1], 2, [1, 1, -4]).ans, [1, -8, 11]);  // 3x² − 6x + 3 − 2x² − 2x + 8
assert.ok(A.checkQ(H.fact(3, 5, 1, -4), '(3x+5)(x-4)').ok && A.checkQ(H.fact(3, 5, 1, -4), '(x - 4)(3x + 5)').ok);
assert.deepEqual(H.fact(3, 5, 1, -4).ans, [3, -7, -20]);
assert.ok(A.checkQ(H.dos(3, 8), '(3x-8)(3x+8)').ok && !A.checkQ(H.dos(3, 8), '9x^2 - 64').ok);
// Printable worksheet questions: TT.qmakers.algtiles gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.algtiles.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `algtiles printable questions at level ${lv}: ${n}/200`);
}
console.log('algtiles ok');
