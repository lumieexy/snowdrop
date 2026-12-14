// Checks for sequences and series: node checks/series.js
const assert = require('assert');
require('../app.js');
require('../tools/series.js');
const S = globalThis.TT.ser;
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} is not ${b} (±${tol})`);

// ---- AP
assert.equal(S.apTerm(3, 2, 8), 17);
assert.equal(S.apSum(3, 2, 8), 80);
assert.equal(S.apSum(1, 1, 100), 5050);
assert.equal(S.apSum(10, -3, 5), 20);
// ---- GP
assert.equal(S.gpTerm(3, 2, 5), 48);
near(S.gpSum(1, 0.5, 10), 1023 / 512);
assert.equal(S.gpSum(4, 1, 7), 28);          // r = 1: no division by zero
assert.equal(S.gpSum(2, -1, 5), 2);          // 2 − 2 + 2 − 2 + 2
near(S.gpSum(5, -0.5, 6), 5 * (1 - 1 / 64) / 1.5);
// ---- Formulas match brute-force sums, many times over
for (let i = 0; i < 500; i++) {
  const a = Math.round(Math.random() * 40 - 20) / 2, d = Math.round(Math.random() * 20 - 10) / 2, r = Math.round(Math.random() * 60 - 30) / 20, n = 1 + Math.floor(Math.random() * 30);
  near(S.apSum(a, d, n), S.sigma(k => S.apTerm(a, d, k), 1, n), 1e-9);
  near(S.gpSum(a, r, n), S.sigma(k => S.gpTerm(a, r, k), 1, n), 1e-9);
}
// ---- Sum to infinity and the |r| < 1 condition
assert.equal(S.sumInf(6, 0.5), 12);
near(S.sumInf(9, -1 / 3), 6.75);
assert.equal(S.sumInf(3, 1), null);
assert.equal(S.sumInf(3, -1), null);
assert.equal(S.sumInf(3, 1.2), null);
near(S.gpSum(6, 0.5, 60), 12, 1e-12);       // partial sums approach S∞
assert.equal(S.gpNFor(1, 0.5, 1.99), 8);     // S7 = 1.984…, S8 = 1.992…
assert.equal(S.gpNFor(1, 0.5, 2), null);     // never passes S∞
// ---- Sigma
assert.equal(S.sigma(k => k * k, 1, 10), 385);
assert.equal(S.sigma(k => 2 ** k, 1, 5), 62);
assert.equal(S.sigma(k => k, 5, 4), 0);     // empty sum
// ---- Recurrences: the stated limit is a fixed point, and stable ones converge to it from u₁ in the slider range
S.REC.forEach(q => near(q.f(q.L), q.L, 1e-12));
[0, 1, 2, 3].forEach(i => [0.5, 1, 4].forEach(u1 => { const u = S.iterate(S.REC[i].f, u1, 60); near(u[u.length - 1], S.REC[i].L, 1e-6); }));
const un = S.iterate(S.REC[4].f, 2, 10); assert.ok(Math.abs(un[9] - 1) > 100);   // 2u − 1 runs away from 1
assert.deepEqual(S.iterate(u => u / 2 + 3, 0, 4), [0, 3, 4.5, 5.25]);
assert.deepEqual(S.iterate(u => 2 + 1 / u, 0, 5), [0]);                           // stops at a non-finite term
console.log('series ok');
