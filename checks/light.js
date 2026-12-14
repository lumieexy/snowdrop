// Checks for light & optics: node checks/light.js
const assert = require('assert');
require('../app.js');
require('../tools/light.js');
const T = globalThis.TT, D = Math.PI / 180;
const near = (a, b, tol, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} is not ${b} (±${tol})`);

// ---- Pure logic
near(T.snell(1, 1.5, 30), 19.47, 0.01); assert.equal(T.snell(1.5, 1, 60), null); near(T.criticalAngle(1.5), 41.81, 0.01);
assert.equal(T.lens(10, 20).v, 20); assert.equal(T.lens(10, 5).v, -10);

// ---- Challenge levels for both tabs: 300 per level, clean numbers, own answer accepted, a wrong one refused
for (const topic of ['ref', 'lens']) for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = T.liMakeQ(topic, lv);
  assert.ok(!/NaN|undefined|Infinity|\d\.\d{4,}/.test(q.q + q.good + q.hint) && isFinite(q.ans), JSON.stringify(q));
  assert.ok(T.liCheck(q, String(q.ans)) && T.liCheck(q, (+q.ans).toFixed(q.tol < 0.1 ? 2 : 1)), 'own answer rejected ' + JSON.stringify(q));
  assert.ok(!T.liCheck(q, String(q.ans + 0.5)), JSON.stringify(q));
  if (lv === 2) assert.ok(['r', 'v'].includes(q.k));
  // Hard answers re-worked from the givens
  if (lv === 3) {
    const p = q.p, sin = x => Math.sin(x * D), lensV = (f, u) => 1 / (1 / f - 1 / u);
    const want = {
      findn: () => sin(p.i) / sin(p.r),
      nfromC: () => 1 / sin(p.C),
      out: () => Math.asin(p.n * sin(p.i)) / D,
      speedC: () => 3 / (1 / sin(p.C)),
      findf: () => 1 / (1 / p.u + 1 / p.v),
      height: () => p.h * lensV(p.f, p.u) / p.u,
      findu: () => { for (let u = p.f + 0.001; ; u += 0.001) if (lensV(p.f, u) / u <= p.m) return u; },
      glass: () => -lensV(p.f, p.u) / p.u,
    }[q.k]();
    near(q.ans, want, q.k === 'findu' ? 0.01 : 1e-6, q.k);
  }
}
// Fixed hard cases by hand: C = 30° gives n = 2.00 and v = 1.50 × 10⁸ m/s; object 3 cm tall at 30 cm from f = 10 cm: v = 15, image 1.5 cm;
// magnifying glass f = 8, u = 6: v = −24, magnification 4; image 3× size with f = 12: u = 16 cm
near(1 / Math.sin(30 * D), 2, 1e-9); near(3 * Math.sin(30 * D), 1.5, 1e-9);
near(T.lens(10, 30).v, 15, 1e-9); near(-T.lens(8, 6).v / 6, 4, 1e-9); near(T.lens(12, 16).v / 16, 3, 1e-9);
console.log('light ok');

// ---- Printable worksheet maker (TT.qmakers.light): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.light.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'light level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'light level ' + lv + ': only ' + n + ' of 200 printable');
  }
}
