// Checks for the inequality challenges at Easy / Medium / Hard: node checks/inequal.js
const assert = require('assert');
require('../app.js'); require('../equation.js');
require('../tools/inequal.js');
const Q = globalThis.TT.iq, H = Q.hardQ;
const bad = /NaN|undefined|Infinity/;

// 'two' is the page's button name for double inequalities; 'double' is the worksheet maker's name. Both must work at every level.
for (const mode of ['one', 'two', 'double']) for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = Q.makeQ(mode, lv), s = JSON.stringify(q);
  assert.ok(!bad.test(q.t + q.key + (q.why || '')), s);
  assert.ok(Q.checkQ(q, q.key).ok, 'key rejected: ' + s);
  assert.ok(!Q.checkQ(q, '').ok, s);
  if (q.kind === 'solve') assert.ok(!Q.checkQ(q, 'x > 999').ok, s);
  else assert.ok(!Q.checkQ(q, q.key + ', 999').ok, s);
  if (q.kind === 'list') assert.ok(q.ints.length > 0, 'something to list: ' + s);
  if (lv === 1 && mode === 'one') assert.ok(!Q.solve(q.p).steps.some(st => st.flip), 'Easy never flips: ' + s);
}
for (const mode of ['one', 'double']) { const ks = new Set(); for (let i = 0; i < 200; i++) ks.add(Q.makeQ(mode, 3).hk); assert.equal(ks.size, Q.hard[mode].length, mode); }
// Hand-worked Hard answers.
let q = H.brackets(3, -2, '>', 5, 4);                    // 3x − 6 > 5x + 4 → −2x > 10 → x < −5
assert.equal(q.t, 'Solve 3(x − 2) > 5x + 4.'); assert.ok(Q.checkQ({ ...q, sol: Q.solve(q.p).sol }, 'x < -5').ok);
q = H.extreme(-3, 7, '>', 2, -13);                       // 7 − 3x > 2x − 13 → x < 4 → largest integer 3
assert.equal(q.ans, 3); assert.ok(/largest/.test(q.t));
q = H.extreme(-2, 6, '≥', -4, 1);                        // 2x ≥ −5 → x ≥ −2.5 → smallest −2
assert.equal(q.ans, -2);
q = H.list(-6, '<', -5, -4, '≤', 12);                    // −2 < −5x ≤ 16 → −16/5 ≤ x < 2/5
assert.deepEqual(q.ints, [-3, -2, -1, 0]);
q = H.both({ a: 3, b: 5, op: '≥', c: 0, d: 2 }, { a: 3, b: 6, op: '<', c: 0, d: 12 }); // x ≥ −1 and x < 2
assert.deepEqual(q.ints, [-1, 0, 1]); assert.ok(Q.checkQ(q, '-1, 0, 1').ok);
// Printable worksheet questions: TT.qmakers.inequal gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.inequal.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `inequal printable questions at level ${lv}: ${n}/200`);
}
console.log('inequal ok');
