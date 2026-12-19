// Checks for Circle theorems: node checks/circles.js
// Each theorem is tested on random positions of points on a circle, by measuring angles from coordinates.
const assert = require('assert');
require('../app.js');
require('../tools/circles.js');
const C = globalThis.TT.circles;
const O = [0, 0], R = 10;
let seed = 88; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const deg = () => rnd() * 360;
for (let i = 0; i < 400; i++) {
  const tA = deg(), tB = deg(), tC = deg(), tD = deg();
  const A = C.pt(O, R, tA), B = C.pt(O, R, tB), Cp = C.pt(O, R, tC), D = C.pt(O, R, tD);
  // Centre angle is twice the angle at the circumference on the other arc.
  assert.ok(Math.abs(C.centreAngle(tA, tB, tC) - 2 * C.angAt(A, Cp, B)) < 1e-6, 'centre angle = 2 × circumference angle');
  // Angle in a semicircle: B opposite A gives 90° from any C.
  const Bopp = C.pt(O, R, C.norm(tA + 180));
  assert.ok(Math.abs(C.angAt(A, Cp, Bopp) - 90) < 1e-6, 'angle in a semicircle is 90°');
  // Same segment: C and D on the same side of AB have equal angles; opposite sides add to 180°.
  const sCD = C.side(A, B, Cp) === C.side(A, B, D);
  const x = C.angAt(A, Cp, B), y = C.angAt(A, D, B);
  if (sCD) assert.ok(Math.abs(x - y) < 1e-6, 'same segment: equal angles'); else assert.ok(Math.abs(x + y - 180) < 1e-6, 'opposite segments: supplementary');
  // Cyclic quadrilateral: in circle order, opposite angles add to 180°.
  const pts = [[tA, A], [tB, B], [tC, Cp], [tD, D]].sort((p, q) => C.norm(p[0]) - C.norm(q[0])).map(p => p[1]);
  const ang = k => C.angAt(pts[(k + 3) % 4], pts[k], pts[(k + 1) % 4]);
  assert.ok(Math.abs(ang(0) + ang(2) - 180) < 1e-6 && Math.abs(ang(1) + ang(3) - 180) < 1e-6, 'opposite angles of a cyclic quadrilateral');
  // Tangent ⟂ radius: the tangent direction at A is perpendicular to OA.
  const dot = (A[0] - O[0]) * (-(A[1] - O[1])) + (A[1] - O[1]) * (A[0] - O[0]);
  assert.ok(Math.abs(dot) < 1e-9, 'tangent is perpendicular to the radius');
  // Tangents from an external point are equal, and OT bisects the angle between them.
  const dd = 2 * R, phi = tA, T = [O[0] + dd * Math.cos(phi * Math.PI / 180), O[1] - dd * Math.sin(phi * Math.PI / 180)];
  const half = Math.acos(R / dd) * 180 / Math.PI;
  const t1 = C.pt(O, R, phi + half), t2 = C.pt(O, R, phi - half);
  const L1 = Math.hypot(T[0] - t1[0], T[1] - t1[1]), L2 = Math.hypot(T[0] - t2[0], T[1] - t2[1]);
  assert.ok(Math.abs(L1 - L2) < 1e-6, 'tangents from a point are equal');
  assert.ok(Math.abs(C.angAt(O, T, t1) - C.angAt(O, T, t2)) < 1e-6, 'OT bisects the angle between tangents');
  assert.ok(Math.abs(L1 - Math.sqrt(dd * dd - R * R)) < 1e-6, 'tangent length = √(d² − r²)');
}
// Question answers, checked against the geometry they describe.
let s2 = 91; const r2 = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647;
for (const lvl of ['easy', 'medium', 'hard']) for (let i = 0; i < 300; i++) {
  const q = C.make(r2, lvl);
  assert.ok(!/NaN|undefined/.test(q.q + q.steps.join(' ')), q.q);
  if (q.mode === 'chord') {
    const [rad, dist] = q.q.match(/radius (\d+) cm is (\d+) cm/).slice(1).map(Number);
    assert.ok(Math.abs(Math.hypot(rad, 0) ** 2 - dist * dist - q.answer[0] ** 2) < 1e-6, q.q);
  }
  if (q.mode === 'tangents') {
    const [rad, dist] = q.q.match(/radius (\d+) cm.*?is (\d+) cm/).slice(1).map(Number);
    assert.ok(Math.abs(q.answer[0] - Math.sqrt(dist * dist - rad * rad)) < 1e-6, q.q);
  }
  assert.ok(C.check(q, String(q.answer[0])), q.q);
  assert.ok(!C.check(q, String(q.answer[0] + 5)), q.q);
}
console.log('circles ok');
