// Checks for Circuit lab resistors: node checks/circuit-resistors.js
const assert = require('assert');
require('../app.js');
require('../circuit.js');
const T = globalThis.TT;
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} is not ${b}`);
const ser = rs => rs.map(R => ({ R, par: false })), par = rs => rs.map(R => ({ R, par: true }));

// ---- Totals
assert.equal(T.seriesR([7]), 7);
assert.equal(T.seriesR([4, 8, 10]), 22);
assert.equal(T.parallelR([7]), 7);
assert.equal(T.parallelR([10, 10]), 5); // two equal resistors in parallel: half of one
assert.equal(T.parallelR([3, 6]), 2);
near(T.parallelR([2, 3, 6]), 1); // 1/2 + 1/3 + 1/6 = 1
assert.ok(T.parallelR([4, 100]) < 4); // less than the smallest branch

// ---- Series: same current everywhere, voltages split in proportion to R and add to V
let n = T.ciSolve(ser([4, 8]), 6);
assert.equal(n.R, 12); assert.equal(n.I, 0.5);
assert.deepEqual(n.parts.map(p => p.V), [2, 4]);
n = T.ciSolve(ser([3, 5, 7]), 9);
near(n.parts.reduce((a, p) => a + p.V, 0), 9);
n.parts.forEach(p => near(p.I, n.I));
n = T.ciSolve(ser([5]), 10); assert.equal(n.I, 2); assert.equal(n.parts[0].V, 10); assert.equal(n.parts[0].P, 20);

// ---- Parallel: each branch gets full V, branch currents add to I
n = T.ciSolve(par([10, 10]), 6);
assert.equal(n.R, 5); near(n.I, 1.2);
n.parts.forEach(p => { assert.equal(p.V, 6); near(p.I, 0.6); });
n = T.ciSolve(par([4, 6, 12]), 12); // 1/R = 1/4 + 1/6 + 1/12 = 1/2
near(n.R, 2); near(n.I, 6);
near(n.parts.reduce((a, p) => a + p.I, 0), n.I);
n.parts.forEach(p => near(p.V, 12));

// ---- Mixed: 4 Ω in series with 6 Ω ∥ 12 Ω (= 4 Ω), 12 V
n = T.ciSolve([{ R: 4, par: false }, { R: 6, par: true }, { R: 12, par: true }], 12);
near(n.R, 8); near(n.I, 1.5);
near(n.parts[0].V, 6); near(n.Vbank, 6);
near(n.parts[0].V + n.Vbank, 12); // Kirchhoff voltage
near(n.parts[1].I + n.parts[2].I, n.I); // Kirchhoff current
near(n.parts[1].I, 1); near(n.parts[2].I, 0.5);

// ---- Open switch: no current, no readings
[ser([4, 8]), par([10, 10]), [{ R: 4, par: false }, { R: 6, par: true }, { R: 12, par: true }]].forEach(c => {
  const o = T.ciSolve(c, 6, false);
  assert.equal(o.I, 0); assert.equal(o.R, Infinity);
  o.parts.forEach(p => { assert.equal(p.V, 0); assert.equal(p.I, 0); assert.equal(p.P, 0); });
});

// ---- Challenge answers agree with the solver; checking allows rounding
for (let k = 0; k < 300; k++) {
  const q = T.ciChallenge(), m = T.ciSolve(q.comps, q.V);
  const exact = q.ask === 'R' ? m.R : q.ask === 'I' ? m.I : m.parts[q.j].V;
  near(q.answer, +exact.toFixed(2));
  assert.ok(T.ciCheck(exact, q.answer) && !T.ciCheck(exact + 1, q.answer), JSON.stringify(q));
  assert.ok(q.comps.length >= 2 && q.comps.length <= 3 && q.j < q.comps.length);
}
assert.ok(!T.ciCheck(NaN, 2));

// The older one/series/parallel bulb model is untouched.
assert.equal(T.circuit('parallel', 6, 3, 6, true).R, 2);
console.log('circuit-resistors checks passed');
