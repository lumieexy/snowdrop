// Checks for the chi-squared test: node checks/chisquare.js
const assert = require('assert');
require('../app.js');
require('../tools/chisquare.js');
const C = globalThis.TT.chi;
const near = (a, b, tol, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} is not ${b} (±${tol})`);

// ---- Critical values at p = 0.05 against the printed table
[[1, 3.841], [2, 5.991], [3, 7.815], [4, 9.488], [5, 11.070], [6, 12.592], [10, 18.307]].forEach(([k, v]) => near(C.crit(k), v, 5e-4, 'df ' + k));
near(C.crit(1, 0.01), 6.635, 5e-4); near(C.crit(3, 0.01), 11.345, 5e-4);
// CDF: df 2 is exponential, P = 1 − e^(−x/2); df 1 at 3.841 is 0.95
near(C.cdf(3, 2), 1 - Math.exp(-1.5), 1e-12); near(C.cdf(3.841459, 1), 0.95, 1e-6); near(C.cdf(30, 4), 1 - 16 * Math.exp(-15), 1e-12);   // df 4: P = 1 − e^(−x/2)(1 + x/2)

// ---- Mendel's dihybrid cross, worked by hand: N = 556, E = 312.75, 104.25, 104.25, 34.75
let r = C.test([315, 108, 101, 32], [9, 3, 3, 1]);
assert.equal(r.N, 556); assert.equal(r.df, 3);
[312.75, 104.25, 104.25, 34.75].forEach((e, i) => near(r.E[i], e, 1e-9));
near(r.chi, 0.016187 + 0.134892 + 0.101319 + 0.217626, 1e-5);   // 0.470024
assert.ok(!r.reject && !r.lowE); near(r.p, 0.9254, 1e-3);
assert.equal(C.conclude(r, '9:3:3:1'), 'The calculated χ² value of 0.470 is less than the critical value of 7.815 at 3 degrees of freedom and p = 0.05. The probability that the difference between the observed and expected results is due to chance is more than 0.05. The difference is not significant and is due to chance, so the null hypothesis is not rejected: the results fit a 9:3:3:1 ratio.');
// ---- 3:1 that does not fit: 60 : 40, E = 75, 25 → χ² = 3 + 9 = 12
r = C.test([60, 40], [3, 1]); near(r.chi, 12, 1e-12); assert.ok(r.reject); assert.equal(r.df, 1);
assert.ok(C.conclude(r, '3:1').includes('greater than the critical value of 3.841 at 1 degree of freedom') && C.conclude(r, '3:1').includes('null hypothesis is rejected'));
// ---- Small expected counts flagged
assert.ok(C.test([10, 2, 3, 1], [9, 3, 3, 1]).lowE);
// ---- Bad input
assert.ok(C.test([1, 2], [9, 3, 3, 1]).error); assert.ok(C.test([0, 0], [1, 1]).error); assert.ok(C.test([NaN, 3], [1, 1]).error);
assert.ok(C.test([-1, 3], [1, 1]).error); assert.ok(C.test([1e300, 3], [1, 1]).error); assert.ok(C.test([1.5, 3], [1, 1]).error);
// ---- Ratio parsing
assert.deepEqual(C.parse('9:3:3:1'), [9, 3, 3, 1]); assert.deepEqual(C.parse(' 15 : 1 '), [15, 1]);
assert.equal(C.parse('3'), null); assert.equal(C.parse('3:0'), null); assert.equal(C.parse('a:b'), null); assert.equal(C.parse(''), null);
console.log('chisquare ok');
