// Checks for 3D vectors: node checks/vectors3d.js
const assert = require('assert');
require('../app.js');
require('../tools/vectors3d.js');
const V = globalThis.TT.v3;
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} is not ${b} (±${tol})`);
const nearV = (a, b, tol = 1e-9) => a.forEach((x, i) => near(x, b[i], tol));

// ---- Products
assert.equal(V.dot([1, 2, 3], [4, -5, 6]), 12);
assert.deepEqual(V.cross([1, 0, 0], [0, 1, 0]), [0, 0, 1]);
assert.deepEqual(V.cross([1, 2, 3], [4, 5, 6]), [-3, 6, -3]);
for (let i = 0; i < 200; i++) {
  const a = [1, 2, 3].map(() => Math.round(Math.random() * 20 - 10)), b = [1, 2, 3].map(() => Math.round(Math.random() * 20 - 10)), c = V.cross(a, b);
  near(V.dot(c, a), 0); near(V.dot(c, b), 0);
  nearV(V.cross(b, a), c.map(x => -x));
  // |a×b|² + (a·b)² = |a|²|b|² (Lagrange)
  near(V.dot(c, c) + V.dot(a, b) ** 2, V.dot(a, a) * V.dot(b, b));
}

// ---- Angles
near(V.angle([1, 0, 0], [0, 1, 0]), 90);
near(V.angle([1, 0, 0], [-1, 0, 0]), 180);
near(V.angle([1, 0, 0], [-1, 0, 0], true), 0);
near(V.angle([1, 1, 0], [1, 0, 0]), 45);
near(V.angle([1, 2, 3], [2, -1, 1]), Math.acos(3 / Math.sqrt(14 * 6)) * 180 / Math.PI);
assert.equal(V.angle([0, 0, 0], [1, 0, 0]), null);
near(V.lineAndPlane([0, 0, 1], [0, 0, 1]), 90);
near(V.lineAndPlane([1, 0, 0], [0, 0, 1]), 0);

// ---- Foot of perpendicular to a line: F is on the line and PF ⟂ d
let R = V.footLine([3, 1, -2], [1, 2, 3], [1, -1, 2]);
near(V.dot(V.sub(R.F, [3, 1, -2]), [1, -1, 2]), 0);
nearV(R.F, V.add([1, 2, 3], V.mul([1, -1, 2], R.lam)));
near(R.lam, -7 / 6); // AP = (2, −1, −5), AP·d = −7
near(R.dist, V.len(V.cross(V.sub([3, 1, -2], [1, 2, 3]), [1, -1, 2])) / Math.sqrt(6));
R = V.footLine([0, 5, 0], [0, 0, 0], [1, 0, 0]); nearV(R.F, [0, 0, 0]); near(R.dist, 5);
assert.equal(V.footLine([1, 1, 1], [0, 0, 0], [0, 0, 0]), null);

// ---- Foot of perpendicular to a plane: F is in the plane and PF ∥ n
R = V.footPlane([3, 1, -2], [1, 1, 2], 4);
near(V.dot(R.F, [1, 1, 2]), 4);
nearV(V.cross(V.sub(R.F, [3, 1, -2]), [1, 1, 2]), [0, 0, 0]);
near(R.dist, 4 / Math.sqrt(6));
R = V.footPlane([1, 2, 7], [0, 0, 1], 3); nearV(R.F, [1, 2, 3]); near(R.dist, 4);
assert.equal(V.footPlane([1, 1, 1], [0, 0, 0], 1), null);

// ---- Line meets plane
R = V.linePlane([1, 2, 3], [1, -1, 2], [1, 1, 2], 4);
near(V.dot(R.X, [1, 1, 2]), 4); near(R.lam, (4 - 9) / 4);
R = V.linePlane([0, 0, 5], [1, 0, 0], [0, 0, 1], 2); assert.ok(R.parallel && !R.inPlane);
R = V.linePlane([0, 0, 2], [1, 1, 0], [0, 0, 1], 2); assert.ok(R.parallel && R.inPlane);
assert.ok(!/NaN/.test(JSON.stringify(V.linePlane([0, 0, 5], [1, 0, 0], [0, 0, 1], 2))));

// ---- Exact strings
assert.deepEqual(V.sq(72), [6, 2]);
assert.deepEqual(V.sq(7), [1, 7]);
assert.equal(V.surd(72), '6√2');
assert.equal(V.surd(49), '7');
assert.equal(V.surd(14), '√14');
assert.equal(V.frac(6, 4), '3/2');
assert.equal(V.frac(-6, 4), '−3/2');
assert.equal(V.frac(3, -9), '−1/3');
assert.equal(V.frac(8, 4), '2');
assert.equal(V.over(3, 84), '3/(2√21)');
assert.equal(V.over(4, 6), '4/√6');
assert.equal(V.over(4, 8), '2/√2');
assert.equal(V.over(-6, 16), '−3/2');
assert.equal(V.surdFrac(72, 4), '3√2/2');
assert.equal(V.surdFrac(50, 5), '√2');
assert.equal(V.surdFrac(36, 4), '3/2');
assert.equal(V.fvec([3, -6, 4], 6), '(1/2, −1, 2/3)');

// ---- Input parsing
assert.deepEqual(V.parse('1, −2, 3'), [1, -2, 3]);
assert.deepEqual(V.parse('(1 2.5 -3)'), [1, 2.5, -3]);
assert.equal(V.parse('1, 2'), null);
assert.equal(V.parse('1, x, 2'), null);
console.log('vectors3d ok');
