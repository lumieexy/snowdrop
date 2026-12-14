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

// ---- Challenge levels: 300 questions per level, all finite, own answer accepted
for (const lvl of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = S.makeQ(lvl);
  assert.ok(!/NaN|undefined|Infinity/.test(q.q + q.ans + q.how) && isFinite(q.ans) && q.ans > 0, JSON.stringify(q));
  assert.ok(S.check(q, String(q.ans)) && S.check(q, q.ans.toPrecision(3)), JSON.stringify(q));
}
const hard = c => { const r = Math.random; Math.random = () => c; try { return S.makeQ(3); } finally { Math.random = r; } };
const rel = (a, b, e = 0.002) => assert.ok(Math.abs(a - b) <= Math.abs(b) * e, a + ' vs ' + b);
rel(hard(0).ans, 4.935);     // T = 0.4 s, A = 2 cm: (2π/0.4)² × 0.02
rel(hard(0.2).ans, 0.5508);  // 0.3 kg, k = 40, A = 0.05, x = 0.015: √(40/0.3) × √(0.0025 − 0.000225)
rel(hard(0.4).ans, 1.3145);  // T = 2.3 s: L = 9.81 × (2.3/2π)²
rel(hard(0.6).ans, 1.4201);  // 0.6 kg + 0.4 kg, T₁ = 1.1 s: 1.1 × √(1.0/0.6)
rel(hard(0.8).ans, 0.5018);  // A = 0.17, T = 3.4, x = 0.136: sin⁻¹(0.8) / (2π/3.4)
console.log('shm ok');

// ---- Printable worksheet maker (TT.qmakers.shm): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.shm.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'shm level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'shm level ' + lv + ': only ' + n + ' of 200 printable');
  }
}
