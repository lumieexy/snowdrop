// Checks for electromagnetic induction: node checks/induction.js
const assert = require('assert');
require('../app.js');
require('../tools/induction.js');
const I = globalThis.TT.induction;
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} is not ${b} (±${tol})`);

// ---- Generator: NBA = 50 × 0.2 × 0.01 = 0.1 Wb; at 2 rev/s, E₀ = NBAω = 0.1 × 4π = 1.2566 V
near(I.peakGen(50, 0.2, 0.01, 2), 0.4 * Math.PI);
near(I.link(50, 0.2, 0.01, 2, 0), 0.1);
// e = −d(NΦ)/dt everywhere
for (let t = 0; t < 1; t += 0.013) { const h = 1e-7; near(I.emfGen(50, 0.2, 0.01, 2, t), -(I.link(50, 0.2, 0.01, 2, t + h) - I.link(50, 0.2, 0.01, 2, t - h)) / (2 * h), 1e-6); }
// Peak e.m.f. when the flux linkage is zero (quarter turn), zero e.m.f. when the linkage is largest
near(I.emfGen(50, 0.2, 0.01, 2, 0.125), I.peakGen(50, 0.2, 0.01, 2)); near(I.link(50, 0.2, 0.01, 2, 0.125), 0);
near(I.emfGen(50, 0.2, 0.01, 2, 0), 0);
// Double the speed: peak doubles and the period halves
near(I.peakGen(50, 0.2, 0.01, 4), 2 * I.peakGen(50, 0.2, 0.01, 2));
near(I.emfGen(50, 0.2, 0.01, 4, 0.25), 0); near(I.emfGen(50, 0.2, 0.01, 4, 0.0625), 2 * I.peakGen(50, 0.2, 0.01, 2));
// Double N or B: peak doubles
near(I.peakGen(100, 0.2, 0.01, 2), 2 * I.peakGen(50, 0.2, 0.01, 2)); near(I.peakGen(50, 0.4, 0.01, 2), 2 * I.peakGen(50, 0.2, 0.01, 2));

// ---- Magnet model: flux B·A at the centre, falls away, dΦ/dx matches the slope
near(I.flux(0, 0.1), 0.1 * 4e-4); assert.ok(I.flux(0.1, 0.1) < I.flux(0.05, 0.1));
for (const x of [0.01, 0.02, 0.05, 0.15]) { const h = 1e-7; near(I.dflux(x, 0.1), (I.flux(x + h, 0.1) - I.flux(x - h, 0.1)) / (2 * h), 1e-6); }
// Largest |dΦ/dx| at x = a/2, so peakMagnet is the largest e.m.f.
let best = 0; for (let x = 0; x < 0.3; x += 1e-5) best = Math.max(best, Math.abs(I.emfMagnet(200, x, -0.4, 0.1)));
near(best, I.peakMagnet(200, 0.4, 0.1), 1e-6);
// Magnet motion: in, hold, out, hold; e.m.f. is the rate of change of flux linkage; zero while still
const v = 0.4, T = 0.24 / v;
near(I.magnetX(0, v).x, 0.24); near(I.magnetX(T + 0.25, v).x, 0); assert.equal(I.magnetX(T + 0.25, v).vx, 0); near(I.magnetX(2 * T + 0.75, v).x, 0.24);
for (const t of [0.1, 0.4, T + 0.7, T + 1.0]) { const h = 1e-6, L = u => 200 * I.flux(I.magnetX(u, v).x, 0.1), m = I.magnetX(t, v); near(I.emfMagnet(200, m.x, m.vx, 0.1), -(L(t + h) - L(t - h)) / (2 * h), 1e-5); }
assert.equal(I.emfMagnet(200, 0.02, 0, 0.1), 0); near(I.emfMagnet(200, 0, -v, 0.1), 0);   // no jump when it stops at the centre
// Going in and coming out: opposite signs, same area (= change in NΦ)
assert.ok(I.emfMagnet(200, 0.05, -v, 0.1) < 0 && I.emfMagnet(200, 0.05, v, 0.1) > 0);
let inA = 0, outA = 0; const dt = 1e-4; for (let t = 0; t < 2 * T + 1; t += dt) { const m = I.magnetX(t, v), e = I.emfMagnet(200, m.x, m.vx, 0.1) * dt; if (t < T) inA += e; else outA += e; }
near(inA, -200 * (I.flux(0, 0.1) - I.flux(0.24, 0.1)), 1e-3); near(outA, -inA, 1e-3);

// ---- Lenz: N pole approaching (flux growing) → near face N, current up on the front of each turn; leaving → S, down
assert.deepEqual(I.lenz(+1), { face: 'N', front: 'up' });
assert.deepEqual(I.lenz(-1), { face: 'S', front: 'down' });
assert.deepEqual(I.lenz(0), { face: null, front: null });
// Right-hand grip check of "up on the front": current up (+y) at the front (+z) of a loop round the x axis makes B along −x inside,
// i.e. pointing back at the magnet on the left, so the left face is N. (z × y = −x)
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
assert.deepEqual(cross([0, 0, 1], [0, 1, 0]), [-1, 0, 0]);

// ---- Challenge levels: 300 questions per level, all finite, own answer accepted
for (const lvl of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = I.makeQ(lvl);
  assert.ok(!/NaN|undefined|Infinity/.test(q.q + q.ans + q.how) && isFinite(q.ans) && q.ans > 0, JSON.stringify(q));
  assert.ok(I.check(q, String(q.ans)) && I.check(q, q.ans.toPrecision(3)), JSON.stringify(q));
}
const hard = c => { const r = Math.random; Math.random = () => c; try { return I.makeQ(3); } finally { Math.random = r; } };
const rel = (a, b, e = 0.002) => assert.ok(Math.abs(a - b) <= Math.abs(b) * e, a + ' vs ' + b);
rel(hard(0.2).ans, 0.216);    // rod: 0.2 T × 0.18 m × 3 m/s = 0.108 V across 0.5 Ω
rel(hard(0.3).ans, 0.2232);   // flip: 2 × 80 × 0.18 × 31e-4 / 0.4
rel(hard(0.6).ans, 44.73);    // f = 38 / (2π × 130 × 0.26 × 40e-4)
rel(hard(0.9).ans, 92);       // 92² / (2 × 46)
console.log('induction ok');

// ---- Printable worksheet maker (TT.qmakers.induction): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.induction.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'induction level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'induction level ' + lv + ': only ' + n + ' of 200 printable');
  }
}
