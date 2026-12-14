// Checks for the Physics lab: node checks/physlab.js
const assert = require('assert');
require('../app.js');
require('../tools/physlab.js');
const P = globalThis.TT.pl;
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} is not ${b} (±${tol})`);

// ---- Instruments, including zero error
near(P.vernierReading(2.3, 7), 2.37);
near(P.vernierReading(2.3, 7, 0.03), 2.34);       // positive zero error: subtract
near(P.vernierReading(2.3, 7, -0.02), 2.39);      // negative zero error: minus a negative adds
near(P.micrometerReading(5.5, 28), 5.78);
near(P.micrometerReading(5.5, 28, 0.02), 5.76);
near(P.micrometerReading(5.5, 28, -0.03), 5.81);
near(P.micrometerReading(-0.5, 47), -0.03);       // thimble 47 with sleeve just below zero = −0.03 mm zero error
assert.deepEqual(P.vernierParts(2.37), { main: 2.3, div: 7 });
assert.deepEqual(P.vernierParts(-0.02), { main: -0.1, div: 8 }); // vernier zero left of main zero: line 8 lines up
assert.deepEqual(P.micrometerParts(5.78), { sleeve: 5.5, thimble: 28 });
assert.deepEqual(P.micrometerParts(-0.03), { sleeve: -0.5, thimble: 47 });
for (let h = -50; h <= 800; h++) { const v = P.vernierParts(h / 100), m = P.micrometerParts(h / 100); near(P.vernierReading(v.main, v.div), h / 100); near(P.micrometerReading(m.sleeve, m.thimble), h / 100); }

// ---- Line fit on exact data
let F = P.fitLine([0, 1, 2, 3, 4].map(x => ({ x, y: 2 * x + 1 })));
near(F.m, 2); near(F.c, 1);
F = P.fitLine([{ x: -2, y: 7 }, { x: 4, y: -5 }]); near(F.m, -2); near(F.c, 3);
assert.equal(P.fitLine([{ x: 1, y: 1 }]), null);
assert.equal(P.fitLine([{ x: 1, y: 1 }, { x: 1, y: 2 }]), null);

// ---- Pendulum: ideal data gives g = 9.81
near(P.period(1, 9.81), 2.006, 0.001);
F = P.fitLine([0.2, 0.4, 0.6, 0.8, 1.0].map(l => ({ x: l, y: P.period(l, 9.81) ** 2 })));
near(P.gFromGradient(F.m), 9.81, 1e-9); near(F.c, 0, 1e-12);

// ---- Spring, density, specific heat capacity, Snell, critical angle, Ohm
near(P.springK(2, 0.1), 20);
near(P.densityFromDisplacement(32.4, 50, 62), 2.7, 1e-12);
near(P.shc(28800, 1, 32), 900);
near(P.snell(30, 1.5), 19.47, 0.01);
near(P.snell(0, 1.5), 0);
near(P.criticalAngle(1.5), 41.8, 0.05);
near(P.criticalAngle(1.33), 48.75, 0.05);
assert.equal(P.emerge(42, 1.5), null);              // beyond c: total internal reflection
near(P.emerge(19.47, 1.5), 30, 0.02);               // reversible path
near(P.ohm(6, 0.5), 12);
near(P.unknownMass(50, 32, 20), 80);
near(P.speed(160, 0.5), 320);
assert.equal(P.sf(9.806, 3), '9.81'); assert.equal(P.sf(28800, 3), '28800'); assert.equal(P.sf(0.04012, 3), '0.0401'); assert.equal(P.sf(-1.5, 2), '−1.5');

// ---- Each bench's auto-filled (noisy, seeded) readings give the right physics
const L = P.labs, fitOf = (id, seed = 1) => {
  const d = L[id], S = d.init(P.rng(seed)); S.rows = d.auto(S);
  return { S, F: P.fitLine(P.points(d, S).filter(p => !p.out)) };
};
for (const seed of [1, 2, 3]) {
  near(P.gFromGradient(fitOf('pend', seed).F.m), 9.81, 0.15);
  near(fitOf('hooke', seed).F.m * 100, 20, 0.6);      // k in N/m from the straight part only
  near(fitOf('dens', seed).F.m, 2.7, 0.08);
  near(fitOf('refr', seed).F.m, 1.5, 0.04);
  near(fitOf('sound', seed).F.m, 340, 8);
  let r = fitOf('mom', seed); near(50 * r.F.m, r.S.M, 2);
  r = fitOf('ohm', seed); near(1 / r.F.m, r.S.R, 0.15);
  r = fitOf('shc', seed); const c = 48 / r.F.m; assert.ok(c > 900 && c < 1000, 'c with heat loss is a little above 900: ' + c);
}
// Same seed → same readings (deterministic noise).
assert.deepEqual(fitOf('pend', 5).S.rows, fitOf('pend', 5).S.rows);
// Hooke model bends after the limit of proportionality (6 N).
assert.ok(P.hookeExt(8) > 8 * 5 + 1);
// Lamp: resistance rises with V; resistor circuit obeys V = IR.
const a = P.circuit('lamp', 0, 1), b = P.circuit('lamp', 0, 0); assert.ok(b.V / b.I > a.V / a.I);
const rc = P.circuit('res', 10, 0.5); near(rc.V / rc.I, 10, 1e-9);
// What the student is checked against matches what is drawn.
{ const h = L.hooke, S = h.init(P.rng(4)); for (let n = 0; n <= 8; n++) { S.n = n; assert.ok(Math.abs(h.ask(S).v - h.target(S)) <= 0.05 + 1e-9, 'hooke ' + n); } }
{ const r = L.refr, S = r.init(P.rng(4)); for (let i = 10; i <= 70; i++) { S.i = i; assert.equal(Math.round(r.rDraw(S)), r.ask(S).v); } }
near(P.fitLine([[0, 1], [2, 5]]).m, 2); // [x, y] pairs also accepted
// Every challenge generator gives a finite answer and a question.
for (const id of Object.keys(L)) for (let k = 0; k < 50; k++) { const q = L[id].chal(); assert.ok(isFinite(q.a) && q.q && q.work, id); }

console.log('physlab checks passed');
