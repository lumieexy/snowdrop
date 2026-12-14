// Checks for the normal distribution: node checks/normaldist.js
const assert = require('assert');
require('../app.js');
require('../tools/normaldist.js');
const N = globalThis.TT.nd;
const near = (a, b, tol, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} is not ${b} (±${tol})`);

// ---- Φ against table values (5 d.p.) and 10-figure reference values
near(N.Phi(1.96), 0.97500, 5e-6, 'Φ(1.96)'); near(N.Phi(1.6449), 0.95000, 5e-6, 'Φ(1.6449)'); near(N.Phi(2.3263), 0.99000, 5e-6, 'Φ(2.3263)');
near(N.Phi(0), 0.5, 1e-15); near(N.Phi(1), 0.8413447461, 1e-10); near(N.Phi(3), 0.9986501020, 1e-10); near(N.Phi(-2), 0.0227501319, 1e-10);
near(N.Phi(5), 0.9999997133, 1e-10); near(N.Phi(-1.5), 0.0668072013, 1e-10);
for (let z = -6; z <= 6; z += 0.173) near(N.Phi(z) + N.Phi(-z), 1, 1e-13, 'symmetry');
// ---- Inverse
near(N.invPhi(0.975), 1.959964, 1e-6); near(N.invPhi(0.95), 1.644854, 1e-6); near(N.invPhi(0.99), 2.326348, 1e-6); near(N.invPhi(0.5), 0, 1e-12);
for (const p of [1e-6, 0.01, 0.3, 0.77, 0.999]) near(N.Phi(N.invPhi(p)), p, 1e-12, 'round trip');

// ---- Worked by hand: X ~ N(50, 10²)
near(N.cdf(60, 50, 10), 0.841345, 1e-6);                       // Φ(1)
near(1 - N.cdf(70, 50, 10), 0.022750, 1e-6);                   // 1 − Φ(2)
near(N.cdf(70, 50, 10) - N.cdf(40, 50, 10), 0.818595, 1e-6);   // Φ(2) − Φ(−1)
near(N.inv(0.95, 50, 10), 66.44854, 1e-5);

// ---- z-test, worked by hand: μ₀ = 50, x̄ = 52.5, n = 40, s = 8 → se = 8/√40 = 1.264911, z = 1.976424
const t = { mu0: 50, xbar: 52.5, n: 40, sd: 8, tail: 'gt', alpha: 0.05 };
let r = N.ztest(t);
near(r.se, 1.264911, 1e-6); near(r.z, 1.976424, 1e-6); near(r.p, 0.024054, 1e-6); near(r.zc, 1.644854, 1e-6); near(r.xc[1], 52.08059, 1e-5);
assert.ok(r.reject);
assert.equal(N.conclude(t, r), 'Since the p-value = 0.02405 ≤ 0.05, we reject H₀. There is sufficient evidence at the 5% level of significance to conclude that the population mean is greater than 50.');
r = N.ztest({ ...t, tail: 'ne' }); near(r.p, 0.048107, 1e-6); near(r.zc, 1.959964, 1e-6); assert.ok(r.reject);
r = N.ztest({ ...t, tail: 'ne', alpha: 0.01 }); assert.ok(!r.reject);
assert.ok(N.conclude({ ...t, tail: 'ne', alpha: 0.01 }, r).includes('insufficient evidence at the 1% level of significance to conclude that the population mean is not equal to 50'));
r = N.ztest({ ...t, tail: 'lt' }); near(r.p, 0.975947, 1e-6); assert.ok(!r.reject);   // sample mean is above μ₀: no evidence for μ < μ₀
console.log('normaldist ok');
