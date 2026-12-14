// Checks for simple harmonic motion: node checks/shm.js
const assert = require('assert');
require('../app.js');
require('../tools/shm.js');
const S = globalThis.TT.shm;
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} is not ${b} (±${tol})`);

// ---- ω and period
near(S.omegaSpring(20, 0.5), Math.sqrt(40));
near(2 * Math.PI / S.omegaPendulum(1), 2.006, 1e-3);                           // 1 m pendulum ≈ 2 s
near(2 * Math.PI / S.omegaSpring(40, 1), 2 * Math.PI * Math.sqrt(1 / 40));

// ---- a = −ω²x, v from x, and the derivatives agree
const A = 0.1, w = 6.3, m = 0.5;
for (let t = 0; t < 3; t += 0.037) {
  const x = S.x(A, w, t), v = S.v(A, w, t), a = S.a(A, w, t);
  near(a, -w * w * x);
  near(Math.abs(v), S.speedAt(A, w, x), 1e-9);
  near(v, (S.x(A, w, t + 1e-6) - S.x(A, w, t - 1e-6)) / 2e-6, 1e-6);
  // ---- Energy: KE + PE is constant, equal to ½mω²A²
  near(S.KE(m, A, w, x) + S.PE(m, w, x), S.total(m, A, w), 1e-12);
  near(S.KE(m, A, w, x), 0.5 * m * v * v, 1e-12);
}
near(S.KE(m, A, w, A / Math.SQRT2), S.PE(m, w, A / Math.SQRT2));                  // KE = PE at x = A/√2
near(S.total(1, 0.1, Math.sqrt(40)), 0.5 * 40 * 0.01);                            // ½mω²A² = ½kA²
assert.equal(S.speedAt(A, w, A), 0);

// ---- Damping: starts at A at rest in all three cases
const w0 = 5;
[0.1, 1, 2.5].forEach(z => {
  near(S.damped(A, w0, w0 * z, 0), A);
  near((S.damped(A, w0, w0 * z, 1e-6) - S.damped(A, w0, w0 * z, -1e-6)) / 2e-6, 0, 1e-6);
  // satisfies x″ + 2γx′ + ω₀²x = 0
  const g = w0 * z, h = 1e-4;
  [0.2, 0.7, 1.5].forEach(t => { const f = u => S.damped(A, w0, g, u), x2 = (f(t + h) - 2 * f(t) + f(t - h)) / (h * h), x1 = (f(t + h) - f(t - h)) / (2 * h); near(x2 + 2 * g * x1 + w0 * w0 * f(t), 0, 1e-4); });
});
// Light damping crosses zero; critical and heavy never do
const crosses = z => { for (let t = 0; t < 10; t += 0.005) if (S.damped(A, w0, w0 * z, t) < -1e-12) return true; return false; };
assert.ok(crosses(0.1)); assert.ok(!crosses(1)); assert.ok(!crosses(2.5));
// Critical returns faster than heavy
assert.ok(S.damped(A, w0, w0, 2) < S.damped(A, w0, 2.5 * w0, 2));
// Undamped limit: tiny γ matches A cos ω₀t
near(S.damped(A, w0, 1e-9, 1.3), S.x(A, w0, 1.3), 1e-6);

// ---- Resonance: peak near ω₀ for light damping, lower and broader with more damping
const amp = (g, wd) => S.driven(1, 1, w0, g, wd);
const peakOf = g => { let best = 0, at = 0; for (let wd = 0.01; wd < 3 * w0; wd += 0.001) { const a = amp(g, wd); if (a > best) { best = a; at = wd; } } return { best, at }; };
const p1 = peakOf(0.05 * w0), p2 = peakOf(0.25 * w0);
near(p1.at, S.peak(w0, 0.05 * w0), 1e-3); near(p1.at, w0, 0.01);
assert.ok(p2.best < p1.best && p2.at < p1.at);
near(amp(0.1 * w0, 1e-6) * w0 * w0, 1, 1e-6);                                     // very slow driving: static stretch F₀/k
near(amp(0.1 * w0, w0), 1 / (2 * 0.1 * w0 * w0));                                 // at ω₀: F₀/(2γω₀m)
assert.equal(S.peak(w0, w0), 0);                                                  // heavy damping: no peak above 0
console.log('shm ok');
