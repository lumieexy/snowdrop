// Checks for Binomial expansion: node checks/binexp.js
// Each coefficient is worked out by expanding the product (polynomial multiplication), not with the formula.
const assert = require('assert');
require('../app.js');
require('../tools/binexp.js');
const B = globalThis.TT.binExp;
// Expand (a + bx)^n by repeated multiplication of coefficient arrays, index = power of x.
const expand = (a, b, n) => { let p = [1]; for (let i = 0; i < n; i++) { const r = new Array(p.length + 1).fill(0); p.forEach((c, j) => { r[j] += c * a; r[j + 1] += c * b; }); p = r; } return p; };
assert.equal(B.C(5, 2), 10); assert.equal(B.C(7, 0), 1);
assert.equal(B.term(1, 2, 4, 2), 24);  // (1 + 2x)^4: coefficient of x² is 24
assert.equal(B.term(2, -1, 5, 3), -40); // (2 − x)^5: coefficient of x³ is −40
let seed = 33; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (const lvl of ['easy', 'medium', 'hard']) for (let i = 0; i < 300; i++) {
  const q = B.make(rnd, lvl);
  const full = expand(q.a, q.b, q.n);
  assert.equal(q.answer[0], full[q.k], q.q);
  assert.ok(B.check(q, String(full[q.k])), q.q);
  assert.ok(!B.check(q, String(full[q.k] + 1)), q.q);
  if (lvl === 'hard') assert.equal(Math.sign(full[q.k]), q.b < 0 && q.k % 2 === 1 ? -1 : 1, 'sign of the term');
  assert.ok(!/NaN|undefined/.test(q.q + q.steps.join(' ')), q.q);
}
// A negative coefficient is typed with a minus sign, and that is accepted.
assert.ok(B.check({ answer: [-40] }, '−40'));
assert.ok(!B.check({ answer: [-40] }, '40'));
console.log('binexp ok');
