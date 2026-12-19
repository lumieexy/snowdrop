// Checks for Polynomial division and partial fractions: node checks/polydiv.js
// Results are verified independently: quotient × (x − r) + remainder must give p(x) back, and partial fractions must
// give the same value as the original fraction at several x.
const assert = require('assert');
require('../app.js');
require('../tools/polydiv.js');
const P = globalThis.TT.polyDiv;
assert.equal(P.rem([2, 0, -1, 3], 2), 17);
assert.equal(P.lin(-2), '(x + 2)'); assert.equal(P.lin(2), '(x − 2)'); assert.equal(P.lin(0), 'x');
assert.equal(P.fmt([1, -2, 0, -5]), 'x³ − 2x² − 5');
assert.ok(P.check({ answer: [4 / 3, 5 / 3] }, '4/3, 5/3'));
assert.ok(P.check({ answer: [4 / 3, 5 / 3] }, '1.333, 1.667'));
assert.ok(!P.check({ answer: [4 / 3, 5 / 3] }, '5/3, 4/3'));
assert.ok(P.check({ answer: [1, 0, -3, 11] }, '1, 0, -3, 11'));
assert.ok(P.check({ answer: [1, 0, -3, 11] }, '1, 0, −3, 11'), 'unicode minus accepted');
let seed = 9; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let i = 0; i < 300; i++) {
  const q = P.make(rnd);
  assert.ok(!/NaN|Infinity/.test(q.q + q.steps.join(' ')), q.q);
  assert.ok(!/- -|\+ -|\(x − 0\)|\(x \+ -/.test(q.q + q.steps.join(' ')), 'bad sign: ' + q.q);
  if (q.kind === 'div') {
    // Multiply the quotient back by (x − r) and add the remainder: must give p(x) at several x.
    const [b2, b1, b0, R] = q.answer;
    const [a, b, c, d] = q.co;
    assert.notEqual(q.r, 0, 'no division by x alone');
    // p(x) = (b2 x² + b1 x + b0)(x − r) + R, expanded: x³ − ..., check coefficients.
    const r = q.r;
    assert.equal(a, b2, 'x³ coefficient');
    assert.equal(b1 - r * b2, b, 'x² coefficient');
    assert.equal(b0 - r * b1, c, 'x coefficient');
    assert.equal(R - r * b0, d, 'constant term');
    assert.equal(P.rem(q.co, r), R, 'remainder equals p(r)');
    assert.ok(P.check(q, q.answer.join(', ')));
    assert.ok(!P.check(q, [b2, b1, b0, R + 1].join(', ')));
  }
  if (q.kind === 'pf') {
    assert.ok(Math.abs(q.answer[0]) > 1e-9 && Math.abs(q.answer[1]) > 1e-9, 'A and B both nonzero');
    assert.notEqual(q.a, q.c);
    const [A, B] = q.answer;
    for (const x of [0.37, -1.6, 2.9]) {
      const left = (q.p * x + q.qq) / ((x - q.a) * (x - q.c));
      const right = A / (x - q.a) + B / (x - q.c);
      assert.ok(Math.abs(left - right) < 1e-9, `partial fractions at x=${x}: ${q.q}`);
    }
    assert.ok(P.check(q, q.answer.join(', ')));
    assert.ok(!P.check(q, (A + 1) + ', ' + B));
  }
}
console.log('polydiv ok');
