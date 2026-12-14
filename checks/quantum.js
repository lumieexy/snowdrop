// Checks for quantum physics: node checks/quantum.js
const assert = require('assert');
require('../app.js');
require('../tools/quantum.js');
const Q = globalThis.TT.qm;
const near = (a, b, tol, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} is not ${b} (±${tol})`);

// ---- Data list constants
assert.equal(Q.h, 6.63e-34); assert.equal(Q.c, 3.00e8); assert.equal(Q.e, 1.60e-19);

// ---- Photoelectric, worked by hand: λ = 400 nm on sodium (Φ = 2.3 eV)
// E = 6.63e-34 × 3e8 / 400e-9 = 4.9725e-19 J = 3.1078 eV; KEmax = 0.8078 eV; Vs = 0.8078 V
near(Q.photonJ(400e-9), 4.9725e-19, 1e-23); near(Q.photonJ(400e-9) / Q.e, 3.1078, 1e-4);
near(Q.freq(400e-9), 7.5e14, 1);
near(Q.kmaxJ(400e-9, 2.3) / Q.e, 0.8078, 1e-4); near(Q.stopV(400e-9, 2.3), 0.8078, 1e-4);
// Threshold: f₀ = 2.3 × 1.6e-19 / 6.63e-34 = 5.5505e14 Hz, λ₀ = 540.5 nm
near(Q.f0(2.3), 5.5505e14, 1e10); near(Q.lam0(2.3) * 1e9, 540.5, 0.1);
// Below threshold: no emission, Vs = 0, no current at any V
assert.ok(Q.kmaxJ(600e-9, 2.3) < 0); assert.equal(Q.stopV(600e-9, 2.3), 0);
// Exactly at λ₀ the electrons have zero KE
near(Q.kmaxJ(Q.lam0(4.3), 4.3), 0, 1e-30);
// Current: zero at −Vs and below, rises to saturation, never above it
assert.equal(Q.current(-1, 0.8, 50), 0); assert.equal(Q.current(-0.8, 0.8, 50), 0);
assert.ok(Q.current(0, 0.8, 50) > 0); near(Q.current(10, 0.8, 50), 50, 1e-6);
for (let v = -0.8; v < 5; v += 0.1) assert.ok(Q.current(v + 0.1, 0.8, 50) >= Q.current(v, 0.8, 50) && Q.current(v, 0.8, 50) <= 50);

// ---- Hydrogen levels: Eₙ = −13.6/n²
near(Q.level(1), -13.6, 1e-12); near(Q.level(2), -3.4, 1e-12); near(Q.level(3), -1.5111, 1e-4);
near(Q.gapEV(2, 1), 10.2, 1e-12); near(Q.gapEV(3, 2), 1.8889, 1e-4);
// 3 → 2: λ = 1.989e-25 / (1.8889 × 1.6e-19) = 658 nm (H-alpha; 656 nm with more precise constants)
near(Q.lineNm(3, 2), 658.1, 0.1); near(Q.lineNm(2, 1), 121.9, 0.1); near(Q.lineNm(4, 2), 487.5, 0.1);
assert.equal(Q.lineNm(2, 3), Q.lineNm(3, 2));                 // absorption and emission lines are at the same wavelength
assert.equal(Q.region(Q.lineNm(2, 1)), 'ultraviolet'); assert.equal(Q.region(Q.lineNm(3, 2)), 'visible'); assert.equal(Q.region(Q.lineNm(4, 3)), 'infrared');
// Every Balmer line from n ≤ 6 is visible, every Lyman line is UV, every Paschen line is IR
for (let n = 3; n <= 6; n++) assert.equal(Q.region(Q.lineNm(n, 2)), 'visible');
for (let n = 2; n <= 6; n++) assert.equal(Q.region(Q.lineNm(n, 1)), 'ultraviolet');
for (let n = 4; n <= 6; n++) assert.equal(Q.region(Q.lineNm(n, 3)), 'infrared');
assert.equal(Q.sci(4.9725e-19), '4.97 × 10⁻¹⁹'); assert.equal(Q.sci(7.5e14), '7.50 × 10¹⁴');

// ---- Challenge levels: 300 questions per level, all clean and accepted by the tool's own checker
for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = Q.makeQ(lv);
  assert.ok(!/NaN|undefined|Infinity/.test(q.q + q.ans + q.how) && isFinite(q.ans) && q.ans > 0, JSON.stringify(q));
  assert.ok(Q.check(q, String(q.ans)) && Q.check(q, String(+q.ans.toPrecision(3))), 'own answer rejected ' + JSON.stringify(q));
  assert.ok(!Q.check(q, String(q.ans * 1.1)), 'wrong answer accepted ' + JSON.stringify(q));
  // Hard answers re-worked here from the givens, with the constants written out
  if (lv === 3) {
    const h = 6.63e-34, c = 3e8, e = 1.6e-19, p = q.p, want = {
      phi: () => h * c / (p.l * 1e-9) / e - p.Vs,
      speed: () => Math.sqrt(2 * (h * c / (p.l * 1e-9) - p.phi * e) / 9.11e-31) / 1e5,
      flux: () => p.Pw * 1e-3 * p.l * 1e-9 / (h * c) / 1e15,
      ion: () => 13.6 / p.n ** 2 * e / h / 1e14,
      level: () => Math.round(Math.sqrt(13.6 / (13.6 - p.E))),
      planck: () => e * (p.V1 - p.V2) / (c * (1 / (p.l1 * 1e-9) - 1 / (p.l2 * 1e-9))) / 1e-34,
    }[q.k]();
    near(q.ans, want, Math.abs(want) * 1e-9, q.k);
  }
}
// Fixed hard cases by hand: n = 2 ionisation f = 3.4 × 1.6e-19 / 6.63e-34 = 8.205e14 Hz; 12.75 eV from n = 1 reaches n = 4
near(13.6 / 4 * Q.e / Q.h / 1e14, 8.205, 1e-3);
assert.equal(Math.round(Math.sqrt(13.6 / (13.6 - 12.75))), 4);
// Planck from two exact stopping potentials gives back h
{ const l1 = 300, l2 = 400, V = l => Q.photonJ(l * 1e-9) / Q.e - 2.3; near(Q.e * (V(l1) - V(l2)) / (Q.c * (1 / (l1 * 1e-9) - 1 / (l2 * 1e-9))), 6.63e-34, 1e-40); }
console.log('quantum ok');

// ---- Printable worksheet maker (TT.qmakers.quantum): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.quantum.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'quantum level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'quantum level ' + lv + ': only ' + n + ' of 200 printable');
  }
}
