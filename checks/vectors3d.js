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

// ---- Try a question: every level, no broken text, the stored answer (and its 3 s.f. / 0.1° form) passes the Check button's test
for (const lvl of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const c = V.makeQ(lvl);
  assert.ok(!/NaN|undefined|Infinity/.test(c.q + c.how + c.ans) && isFinite(c.ans), `level ${lvl}: ${c.q}`);
  assert.ok(V.accept(c, String(c.ans)), `level ${lvl} answer refused: ${c.q}`);
  assert.ok(V.accept(c, c.tol === 0.06 ? c.ans.toFixed(1) : String(+c.ans.toPrecision(3)).replace('-', '−')), `level ${lvl} rounded answer refused: ${c.q}`);
  assert.ok(!V.accept(c, String(c.ans + Math.max(1, Math.abs(c.ans) * 0.02))), `level ${lvl} wrong answer accepted: ${c.q}`);
}
// Hard, worked by hand
const H = V.hard, dLine = (A, d, P) => V.len(V.cross(V.sub(P, A), d)) / V.len(d);
near(H.footLine([1, 0, 0], [1, 0, 0], [3, 4, 0]).ans, 4);
near(H.footLine([0, 0, 0], [1, 1, 0], [1, 0, 0]).ans, Math.SQRT1_2);
near(H.footLine([1, -2, 3], [2, 1, -2], [4, 0, 1]).ans, dLine([1, -2, 3], [2, 1, -2], [4, 0, 1]));
near(H.linePlane([1, 0, 0], [1, 0, 1], 3).ans, 45); near(H.linePlane([0, 0, 2], [0, 0, 1], 0).ans, 90);
near(H.linePlane([1, 2, 2], [2, -1, 2], 1).ans, Math.asin(4 / 9) * 180 / Math.PI);
let m = H.meet([1, 2, 3], [1, 1, 1], [1, 0, 0], 2); assert.equal(m.ans, 5); assert.ok(m.q.includes('= 3 '));   // Q = (3, 4, 5), plane x = 3
near(H.triangle([0, 0, 0], [2, 0, 0], [0, 3, 0]).ans, 3);
near(H.triangle([1, 1, 1], [2, 3, 1], [1, 1, 4]).ans, 0.5 * Math.sqrt(45));                    // AB = (1,2,0), AC = (0,0,3)
assert.equal(H.perp(1, 2, [3, 4, -1]).ans, 11);                                               // 3 + 8 − k = 0
// Printable worksheet questions: TT.qmakers.vectors3d gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.vectors3d.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `vectors3d printable questions at level ${lv}: ${n}/200`);
}
console.log('vectors3d ok');
