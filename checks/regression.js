// Checks for correlation and regression: node checks/regression.js
const assert = require('assert');
require('../app.js');
require('../tools/regression.js');
const R = globalThis.TT.rg;
const near = (a, b, tol = 1e-9, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} is not ${b} (±${tol})`);

// ---- Worked by hand: x = 1..5, y = 2, 4, 5, 4, 5
// Σx = 15, Σy = 20, Σx² = 55, Σy² = 86, Σxy = 66; Sxx = 10, Syy = 6, Sxy = 6
let F = R.fit([1, 2, 3, 4, 5], [2, 4, 5, 4, 5]);
assert.equal(F.sx, 15); assert.equal(F.sy, 20); assert.equal(F.sxx, 55); assert.equal(F.syy, 86); assert.equal(F.sxy, 66);
near(F.Sxx, 10); near(F.Syy, 6); near(F.Sxy, 6);
near(F.r, 6 / Math.sqrt(60)); near(F.r, 0.774597, 1e-6);
near(F.b, 0.6); near(F.a, 2.2);                    // y = 2.2 + 0.6x
near(F.d, 1); near(F.c, -1);                       // x = −1 + y
near(F.a + F.b * F.xbar, F.ybar); near(F.c + F.d * F.ybar, F.xbar);   // both through (x̄, ȳ)
// ---- Perfect lines and undefined r
F = R.fit([0, 1, 2], [5, 3, 1]); near(F.r, -1); near(F.b, -2); near(F.a, 5);
F = R.fit([2, 2, 2], [1, 2, 3]); assert.ok(isNaN(F.r) && isNaN(F.b));
F = R.fit([1, 2, 3], [4, 4, 4]); assert.ok(isNaN(F.r) && isNaN(F.d)); near(F.b, 0); near(F.a, 4);

// ---- Transforms: y = 2e^(0.5x) is a straight line in ln y against x
const pts = [1, 2, 3, 4, 5].map(x => [x, 2 * Math.exp(0.5 * x)]);
let T = R.apply(pts, 'x', 'ln y'); F = R.fit(T.pts.map(p => p[0]), T.pts.map(p => p[1]));
near(F.r, 1, 1e-12); near(F.b, 0.5, 1e-12); near(F.a, Math.log(2), 1e-12);
assert.ok(R.fit(pts.map(p => p[0]), pts.map(p => p[1])).r < 0.99);   // the raw data is curved
// y = 3 + 4/x is a straight line in y against 1/x
T = R.apply([1, 2, 4, 5].map(x => [x, 3 + 4 / x]), '1/x', 'y'); F = R.fit(T.pts.map(p => p[0]), T.pts.map(p => p[1])); near(F.r, 1, 1e-12); near(F.b, 4, 1e-12); near(F.a, 3, 1e-12);
// y = 5x² is a straight line in ln y against ln x, gradient 2
T = R.apply([1, 2, 3, 4].map(x => [x, 5 * x * x]), 'ln x', 'ln y'); F = R.fit(T.pts.map(p => p[0]), T.pts.map(p => p[1])); near(F.b, 2, 1e-12); near(Math.exp(F.a), 5, 1e-12);
// Points a transform cannot take are left out and counted
T = R.apply([[0, 1], [1, 0], [2, -1], [3, 4]], 'ln x', 'ln y'); assert.equal(T.skipped, 3); assert.deepEqual(T.pts, [[Math.log(3), Math.log(4)]]);
assert.equal(R.apply([[0, 1], [2, 3]], '1/x', 'y').skipped, 1);

// ---- Parsing typed tables
let P = R.parse('1, 2\n3 4\n\n5\t6\n−1;−2\nhello\n7'); assert.deepEqual(P.pts, [[1, 2], [3, 4], [5, 6], [-1, -2]]); assert.equal(P.bad, 2);
assert.deepEqual(R.parse('').pts, []);
assert.equal(R.n4(-0.0001234567), '−0.0001235');
console.log('regression ok');
