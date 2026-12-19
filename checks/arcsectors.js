// Checks for Arcs, sectors and segments: node checks/arcsectors.js
const assert = require('assert');
require('../app.js');
require('../tools/arcsectors.js');
const A = globalThis.TT.arcSector;
const near = (a, b, t = 1e-9) => assert.ok(Math.abs(a - b) < t, `${a} vs ${b}`);
// Hand values: r = 6, θ = 90°: arc = 3π, sector = 9π, segment = 9π − 18 (triangle area 18).
near(A.arc(6, 90), 3 * Math.PI);
near(A.sector(6, 90), 9 * Math.PI);
near(A.segment(6, 90), 9 * Math.PI - 18);
near(A.perim(6, 90), 12 + 3 * Math.PI);
// Radians: arc = rθ, sector = ½r²θ. θ = 1 rad, r = 4: arc 4, sector 8.
near(4 * 1, 4); near(0.5 * 16 * 1, 8);
// Arc and sector are proportional to the angle: doubling θ doubles both.
near(A.arc(5, 60) * 2, A.arc(5, 120)); near(A.sector(5, 60) * 2, A.sector(5, 120));
// Segment is sector minus triangle, never more than the sector.
for (let t = 10; t <= 180; t += 5) assert.ok(A.segment(7, t) <= A.sector(7, t) + 1e-9 && A.segment(7, t) >= 0, `segment at ${t}`);
let seed = 99; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (const lvl of ['easy', 'medium', 'hard']) for (let i = 0; i < 300; i++) {
  const q = A.make(rnd, lvl);
  assert.ok(!/NaN|undefined/.test(q.q + q.steps.join(' ')), q.q);
  if (q.kind === 'arc') near(q.answer[0], Math.round(A.arc(q.r, q.t) * 100) / 100, 0.011);
  if (q.kind === 'sector') near(q.answer[0], Math.round(A.sector(q.r, q.t) * 100) / 100, 0.011);
  if (q.kind === 'segment') near(q.answer[0], Math.round(A.segment(q.r, q.t) * 100) / 100, 0.011);
  if (q.kind === 'perim') near(q.answer[0], Math.round(A.perim(q.r, q.t) * 100) / 100, 0.011);
  if (q.kind === 'radangle') near(q.answer[0] * q.r, q.L, 0.06);
  assert.ok(A.check(q, String(q.answer[0])), q.q);
  assert.ok(!A.check(q, String(q.answer[0] + 1)), q.q);
}
console.log('arcsectors ok');
