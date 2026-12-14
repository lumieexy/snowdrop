// Checks for the fraction lab's Easy / Medium / Hard challenges: node checks/fractions.js
const assert = require('assert');
require('../app.js');
require('../tools/fractions.js');
const F = globalThis.TT.fr, H = F.hardQ;
const bad = /NaN|undefined|Infinity/;

for (const m of ['cmp', 'eq', 'add', 'mix', 'set']) for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = F.makeQ(m, lv), s = JSON.stringify(q);
  assert.ok(!bad.test(q.t + q.key + (q.why || '')), s);
  assert.ok(F.checkQ(q, q.key).ok, 'key rejected: ' + s);
  assert.ok(!F.checkQ(q, '999/7').ok, s);
  if (q.ans) { assert.ok(q.ans[0] >= 0 && q.ans[1] > 0 && Number.isInteger(q.ans[0]) && Number.isInteger(q.ans[1]), s); }
  if (lv === 1 && m === 'add') assert.ok(!/\d+\/(\d+) [+−] \d+\/(?!\1\b)/.test(q.t), 'easy add uses one denominator: ' + q.t);
}
// Every Hard kind in each mode turns up.
for (const m of Object.keys(F.hard)) { const ts = new Set(); for (let i = 0; i < 400; i++) ts.add(F.makeQ(m, 3).kind); assert.ok(ts.size === F.hard[m].length, m); }

// Hard, worked by hand.
let q = H.near(8, 9, 10, 11); assert.equal(8 * 11 - 10 * 9, -2); assert.ok(F.checkQ(q, '10/11').ok && !F.checkQ(q, '8/9').ok);
q = H.near(4, 6, 6, 9); assert.ok(F.checkQ(q, '=').ok);                         // 2/3 = 2/3
q = H.scale(6, 9, 15); assert.deepEqual(q.ans, [10, 15]); assert.ok(F.checkQ(q, '10').ok && !F.checkQ(q, '6').ok); // 6/9 = 2/3 = 10/15
q = H.bot(4, 12, 21); assert.ok(F.checkQ(q, '7').ok && !F.checkQ(q, '21').ok);  // 4/7 = 12/21
q = H.simplest(84, 126); assert.ok(F.checkQ(q, '2/3').ok && !F.checkQ(q, '42/63').ok);
q = H.mixedAdd(2, 1, 3, 1, 3, 4, false); assert.ok(F.checkQ(q, '4 1/12').ok);  // 28/12 + 21/12 = 49/12
q = H.mixedAdd(3, 1, 4, 1, 2, 3, true); assert.ok(F.checkQ(q, '1 7/12').ok);   // 39/12 − 20/12 = 19/12
q = H.three(1, 2, 2, 3, 3, 4); assert.ok(F.checkQ(q, '5/12').ok);              // 6/12 + 8/12 − 9/12
q = H.rest('Ali', 1, 4, 2, 3); assert.ok(F.checkQ(q, '1/4').ok);               // 3/4 × 1/3
q = H.toMixed(26, 4); assert.ok(F.checkQ(q, '6 1/2').ok && !F.checkQ(q, '6 2/4').ok && !F.checkQ(q, '13/2').ok);
q = H.count(5, 3, 4); assert.ok(F.checkQ(q, '23').ok);
q = H.whole(3, 5, 24); assert.ok(F.checkQ(q, '40').ok);
q = H.notRed(2, 3, 12); assert.ok(F.checkQ(q, '6').ok);
q = H.before(1, 4, 1, 3, 30); assert.ok(F.checkQ(q, '60').ok);                // left 3/4 × 2/3 = 1/2 → 60
// Medium is today's challenge: denominators from the old list, k from 2 to 5.
for (let i = 0; i < 300; i++) { const e = F.makeQ('eq', 2), b = +e.t.match(/\/(\d+) =/)[1]; assert.ok([2, 3, 4, 5, 6, 8, 10, 12].includes(b) && [2, 3, 4, 5].includes(e.ans[1] / b), e.t); }
// Printable worksheet questions: TT.qmakers.fractions gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.fractions.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `fractions printable questions at level ${lv}: ${n}/200`);
}
console.log('fractions ok');
