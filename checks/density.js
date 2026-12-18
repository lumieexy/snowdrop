// Checks for density & pressure: node checks/density.js
const assert = require('assert');
require('../app.js');
require('../tools/density.js');
const T = globalThis.TT, near = (a, b, tol, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} is not ${b} (±${tol})`);

near(T.density(54, 20), 2.7, 1e-12); near(T.liquidPressure(10, 1000), 1e5, 1e-6); assert.ok(T.floats(0.5, 1) && !T.floats(7.9, 1));

// ---- Challenge: 300 per level, finite, own answer accepted, a clearly wrong one rejected
for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = T.densityQ(lv);
  assert.ok(!/NaN|undefined|Infinity/.test(q.q + q.a + q.work + q.label), JSON.stringify(q));
  assert.ok(Number.isFinite(q.a) && q.a > 0, JSON.stringify(q));
  assert.ok(T.densityQ.check(q, String(q.a)), 'own answer rejected ' + JSON.stringify(q));
  assert.ok(!T.densityQ.check(q, String(q.a * 1.1 + 1)), 'wrong answer accepted ' + JSON.stringify(q));
}
// Hard, worked independently from the numbers in each question
const seen = new Set();
for (let i = 0; i < 300; i++) {
  const q = T.densityQ(3), n = q.q.match(/\d+(\.\d+)?/g).map(Number);
  if (/measuring cylinder/.test(q.q)) { seen.add(0); near(q.a, n[1] / (n[2] - n[0]) * 1000, 1); }           // 1000 × m ÷ (V2 − V1)
  else if (/What is its mass/.test(q.q)) { seen.add(1); near(q.a, n[0] * n[1], 1e-9); }
  else if (/diver/.test(q.q)) { seen.add(2); near(q.a, (n[1] - 100) * 1000 / (n[0] * 10), 0.01); }       // h = (P − 100 kPa) ÷ ρg
  else { seen.add(3); near(q.a, n[0] * 10 / (Math.min(n[1], n[2], n[3]) * [n[1], n[2], n[3]].sort((a, b) => a - b)[1] / 1e4), 1e-6); }
  assert.ok(T.densityQ.check(q, q.a.toFixed(1)), 'rounded answer rejected ' + q.q);
}
assert.equal(seen.size, 4);
// Fixed cases: 1030 kg/m³ sea water, 177.25 kPa total → 77 250 Pa ÷ 10 300 = 7.5 m; 6 kg on a 5 cm × 10 cm face → 60 ÷ 0.005 = 12 000 Pa
near(77250 / 10300, 7.5, 1e-12); near(60 / 0.005, 12000, 1e-9);
console.log('density ok');

// ---- Printable worksheet maker (TT.qmakers.density): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.density.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'density level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'density level ' + lv + ': only ' + n + ' of 200 printable');
  }
}
// The can spills as the object goes under: nothing above the water, half when half under, all once it is covered.
assert.deepEqual([60, 105, 120, 200].map(top => TT.dipped(top, 30, 120)), [0, 0.5, 1, 1]);
