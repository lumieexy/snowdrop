// Checks for electric fields: node checks/efield.js
const assert = require('assert');
require('../app.js');
require('../tools/efield.js');
const F = globalThis.TT.efield;
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} is not ${b} (±${tol})`);

// ---- One charge: E = kQ/r², V = kQ/r. 2 nC at 3 cm: E = 8.99e9 × 2e-9 / 0.0009 = 19977.8 N/C, V = 599.33 V
let f = F.field([{ x: 0, y: 0, q: 2e-9 }], 0.03, 0);
near(f.E, 19977.78, 1e-6); near(f.Ex, 19977.78, 1e-6); near(f.Ey, 0); near(f.V, 599.333, 1e-6);
// Negative charge: field points towards it, potential negative
f = F.field([{ x: 0, y: 0, q: -2e-9 }], 0, 0.03); assert.ok(f.Ey < 0); near(f.V, -599.333, 1e-6);
// ---- Superposition. Dipole ±2 nC 6 cm apart: midpoint V = 0, E = 2 × kQ/r² towards −
f = F.field([{ x: 0, y: 0, q: 2e-9 }, { x: 0.06, y: 0, q: -2e-9 }], 0.03, 0);
near(f.V, 0); near(f.Ex, 2 * 19977.78, 1e-6); near(f.Ey, 0);
// Two like charges: midpoint E = 0 (neutral point), V = 2kQ/r
f = F.field([{ x: 0, y: 0, q: 2e-9 }, { x: 0.06, y: 0, q: 2e-9 }], 0.03, 0);
near(f.E, 0); near(f.V, 1198.667, 1e-6);
// Right-angle case: +1 nC at (0,0), +1 nC at (0.04, 0.03), probe at (0.04, 0): E1 = kq/0.0016 along x, E2 = kq/0.0009 along −y
f = F.field([{ x: 0, y: 0, q: 1e-9 }, { x: 0.04, y: 0.03, q: 1e-9 }], 0.04, 0);
near(f.Ex, 5618.75, 1e-6); near(f.Ey, -9988.89, 1e-6); near(f.E, Math.hypot(5618.75, 9988.89), 1e-6);

// ---- Field lines start at + and end at −; the line from a dipole's + charge straight along the axis reaches the − charge
const box = [0, 0, 0.16, 0.12], dip = [{ x: 0.05, y: 0.06, q: 2e-9 }, { x: 0.11, y: 0.06, q: -2e-9 }];
let t = F.trace(dip, 0.053, 0.06, 1, box); assert.equal(t.end, 'charge'); near(t.pts.at(-1)[1], 0.06, 1e-6);
t = F.trace(dip, 0.047, 0.06, 1, box); assert.equal(t.end, 'edge');                // pointing away goes off the edge
t = F.trace([{ x: 0.08, y: 0.06, q: -1e-9 }], 0.077, 0.06, -1, box); assert.equal(t.end, 'edge');   // lone − charge: traced backwards to the edge
// Field is perpendicular to equipotentials: V does not change along a step perpendicular to E
f = F.field(dip, 0.07, 0.08); const px = -f.Ey / f.E, py = f.Ex / f.E, h = 1e-6;
const dV = (ux, uy) => (F.field(dip, 0.07 + ux * h, 0.08 + uy * h).V - F.field(dip, 0.07 - ux * h, 0.08 - uy * h).V) / (2 * h);
assert.ok(Math.abs(dV(px, py)) < 1e-6 * f.E); near(dV(f.Ex / f.E, f.Ey / f.E), -f.E, 1e-6);   // E = −dV/dr

// ---- Marching squares: a 3×3 grid of x values crosses level 0.5 in two cells
const seg = F.contour([[0, 1, 2], [0, 1, 2], [0, 1, 2]], 0.5); assert.equal(seg.length, 2); seg.forEach(s => { near(s[0], 0.5); near(s[2], 0.5); });
assert.equal(F.contour([[0, NaN], [0, 1]], 0.5).length, 0);

// ---- Uniform field beam. Electron, 200 V across 4 cm, 10 cm plates, 3e7 m/s:
// E = 5000 V/m, F = 8e-16 N, a = 8.7816e14 m/s², t = 3.3333e-9 s, y = ½at² = 4.879e-3 m upwards (towards +)
let b = F.beam(-F.e, F.me, 200, 0.04, 0.1, 3e7);
near(b.E, 5000); near(b.F, 8e-16, 1e-9); near(b.a, 8e-16 / 9.11e-31, 1e-9); near(b.t, 0.1 / 3e7); near(b.y, 0.5 * 8e-16 / 9.11e-31 * (0.1 / 3e7) ** 2, 1e-9);
assert.ok(b.y > 0 && b.hit === null); near(b.y, 4.879e-3, 1e-3);
near(Math.tan(b.angle * Math.PI / 180), b.vy / 3e7);
// Proton goes the other way
b = F.beam(F.e, F.mp, 200, 0.04, 0.1, 5e5); assert.ok(b.a < 0);
// Slow electron hits the plate: ½a(x/v)² = d/2
b = F.beam(-F.e, F.me, 200, 0.04, 0.1, 1e7); assert.ok(b.hit > 0 && b.hit < 0.1); near(0.5 * b.a * (b.hit / 1e7) ** 2, 0.02);
// No p.d.: straight through
b = F.beam(-F.e, F.me, 0, 0.04, 0.1, 3e7); near(b.y, 0); assert.equal(b.hit, null);
console.log('efield ok');
