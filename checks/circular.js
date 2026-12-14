// Checks for circular motion and gravitation: node checks/circular.js
const assert = require('assert');
require('../app.js');
require('../tools/circular.js');
const C = globalThis.TT.circ;
const rel = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.abs(b), `${a} is not ${b} (±${tol * 100}%)`);

// ---- Circular motion
rel(C.omega(2), Math.PI);
rel(C.accel(4, 2), 8);
rel(C.force(1200, 20, 50), 9600);

// ---- Vertical circle: energy and tension at the top and bottom
const m = 0.5, r = 1.2, g = C.g;
let q = C.vertical(m, 9, r, 0); rel(q.T, m * 81 / r + m * g); rel(q.v, 9);
q = C.vertical(m, 9, r, Math.PI); rel(q.v2, 81 - 4 * g * r); rel(q.T, m * q.v2 / r - m * g);
q = C.vertical(m, 9, r, Math.PI / 2); rel(q.T, m * q.v2 / r, 1e-9);              // at the side weight is along the tangent
// Bottom tension − top tension = 6mg for any speed that loops
[6, 8, 10, 12].forEach(vb => rel(C.vertical(m, vb, r, 0).T - C.vertical(m, vb, r, Math.PI).T, 6 * m * g, 1e-9));
// At the least bottom speed √(5gr), tension at the top is exactly 0 and the top speed is √(gr)
q = C.vertical(m, C.minBottom(r), r, Math.PI);
assert.ok(Math.abs(q.T) < 1e-9); rel(q.v, C.minTop(r));
assert.ok(C.vertical(m, C.minBottom(r) * 0.95, r, Math.PI).T < 0);                // slower: slack before the top

// ---- Gravitational field and potential
const M = C.ME, R = C.RE;
rel(C.field(M, R), 9.77, 0.005);                                                   // about 9.8 N/kg at the surface
rel(C.field(M, 2 * R), C.field(M, R) / 4);                                         // inverse square
rel(C.potential(M, 2 * R), C.potential(M, R) / 2);
assert.ok(C.potential(M, R) < 0);
rel(C.field(M, 3 * R), (C.potential(M, 3 * R + 1) - C.potential(M, 3 * R - 1)) / 2, 1e-6);       // g = −dφ/dr (as a pull towards the planet)

// ---- Orbits: geostationary period is 24 h, at about 4.2 × 10⁷ m
const rg = C.orbitRadius(M, C.DAY);
rel(rg, 4.23e7, 0.01);
rel(C.orbitPeriod(M, rg) / 3600, 24, 1e-9);
rel(C.orbitPeriod(M, 4.23e7) / 3600, 24, 0.01);
rel(rg / R, 6.6, 0.01);
// v = 2πr/T and v²/r = GM/r² for any orbit
[7e6, 2e7, 4.2e7, 3.84e8].forEach(x => { const v = C.orbitSpeed(M, x), T = C.orbitPeriod(M, x); rel(v, 2 * Math.PI * x / T); rel(v * v / x, C.field(M, x)); });
// Kepler: T² ∝ r³
rel((C.orbitPeriod(M, 2e7) / C.orbitPeriod(M, 1e7)) ** 2, 8);
// Low orbit (ISS, 420 km) takes about 1.5 h
rel(C.orbitPeriod(M, R + 4.2e5) / 3600, 1.54, 0.02);
// Energy of an orbit: KE = −E, PE = 2E
const E = C.orbitEnergy(M, 100, 1e7); rel(E.KE, -E.E); rel(E.PE, 2 * E.E); rel(E.KE + E.PE, E.E);
rel(C.escapeSpeed(M, R), Math.SQRT2 * C.orbitSpeed(M, R));

// ---- Number format
assert.equal(C.sci(42300000), '4.23 × 10⁷');
assert.equal(C.sci(6.67e-11), '6.67 × 10⁻¹¹');
assert.equal(C.sci(24), '24');
assert.equal(C.sci(0.0523), '0.0523');
assert.equal(C.sci(-6.25e7), '−6.25 × 10⁷');

// ---- Challenge levels: 300 questions per level, all finite, own answer accepted
for (const lvl of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = C.makeQ(lvl);
  assert.ok(!/NaN|undefined|Infinity/.test(q.q + q.ans + q.how) && isFinite(q.ans) && q.ans > 0, JSON.stringify(q));
  assert.ok(C.check(q, String(q.ans)) && C.check(q, q.ans.toPrecision(3)), JSON.stringify(q));
}
// Hard, fixed cases (Math.random pinned), worked by hand
const hard = c => { const r = Math.random; Math.random = () => c; try { return C.makeQ(3); } finally { Math.random = r; } };
const nearRel = (a, b, rel) => assert.ok(Math.abs(a - b) <= Math.abs(b) * rel, a + ' vs ' + b);
nearRel(hard(0).ans, 90.78, 0.002);     // h = 300 km: r = 6.7e6 m, T = 2π√(r³/GM) = 5447 s = 90.8 min
nearRel(hard(0.3).ans, 35900, 0.002);   // geostationary: r = 4.23e7 m, minus 6.4e6 m = 35 900 km
nearRel(hard(0.6).ans, 15.975, 0.002);  // 0.5 kg, r = 1.0 m, vb = 9.0: v² = 81 − 39.24 = 41.76, T = 20.88 − 4.905
nearRel(hard(0.9).ans, 7.028e24, 0.003); // r = 4.4e8 m, 31 days: M = 4π²r³/(GT²)
assert.ok(C.check({ ans: 4.23e7 }, '4.23 × 10^7') && C.check({ ans: -2 }, '−2') && !C.check({ ans: 10 }, '10.2'));
console.log('circular ok');

// ---- Printable worksheet maker (TT.qmakers.circular): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.circular.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'circular level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'circular level ' + lv + ': only ' + n + ' of 200 printable');
  }
}
