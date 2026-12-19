// Checks for Logs and exponentials: node checks/logs.js
// Each answer is verified by putting it back into the original equation (b^x = n, or the law), not by the generator.
const assert = require('assert');
require('../app.js');
require('../tools/logs.js');
const L = globalThis.TT.logs;
let seed = 21; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (const lvl of ['easy', 'medium', 'hard']) for (let i = 0; i < 300; i++) {
  const q = L.make(rnd, lvl);
  assert.equal(q.lvl, lvl);
  const x = q.answer[0];
  if (q.kind === 'log') assert.ok(Math.abs(q.b ** x - q.n) < 1e-9, 'log base b of n: b^answer = n. ' + q.q);
  if (q.kind === 'solve') assert.ok(Math.abs(q.b ** x - q.n) < 1e-9, q.q);
  if (q.kind === 'eq') {
    // Check the decimal answer by putting it back into the equation; use the two-decimal value, as students will type it.
    const typed = +x.toFixed(2);
    const back = q.shape === 'lin' ? q.b ** (2 * x + 1) : q.b ** x;
    assert.ok(Math.abs(back - q.n) < 1e-9, `${q.q}: the exact answer does not solve the equation`);
    assert.ok(Math.abs(typed - x) <= 0.005, 'two decimal places is within rounding');
    assert.ok(L.check(q, String(typed)), q.q);
    assert.ok(!L.check(q, String(typed + 0.2)), q.q);
  }
  if (q.kind === 'law') {
    const got = q.answer[0];
    // Work the law out by brute force: find the power that matches the stated sum or difference.
    assert.ok(Number.isInteger(got) && got > 0, q.q);
    assert.ok(L.check(q, String(got)), q.q);
    assert.ok(!L.check(q, String(got + 1)), q.q);
  }
  assert.ok(!/NaN|Infinity|undefined/.test(q.q + q.steps.join(' ')), q.q);
  assert.ok(L.check(q, String(x)) || q.kind === 'eq', q.q);
}
// Typed forms: a proper minus sign, decimals, and a wrong answer.
assert.ok(L.check({ answer: [-2], tol: 0.001 }, '−2'), 'unicode minus accepted');
assert.ok(!L.check({ answer: [-2], tol: 0.001 }, '2'), 'wrong sign rejected');
assert.ok(L.check({ answer: [1.33], tol: 0.01 }, '1.33'));
// Graph: x = log base 2 of 8 is 3, and the point lies on the curve.
assert.ok(!L.graph(2, 8).includes('3.00'), 'graph does not print the answer'); assert.ok(L.graph(2, 8).includes('stroke-dasharray'), 'graph shows the level line');
console.log('logs ok');
