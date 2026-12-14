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
console.log('quantum ok');
