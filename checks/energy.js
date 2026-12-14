// Checks for the energy lab: node checks/energy.js
const assert = require('assert');
require('../app.js');
require('../tools/energy.js');
const T = globalThis.TT, near = (a, b, tol, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} is not ${b} (±${tol})`);

near(T.ke(2, 3), 9, 1e-12); near(T.gpe(2, 5), 100, 1e-12); near(T.speedFromDrop(45), 30, 1e-12); near(T.elecCost(2000, 1, 30, 0.3), 18, 1e-9);

// ---- Challenge: 300 per level, finite, own answer accepted, a clearly wrong one rejected
for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = T.energyQ(lv);
  assert.ok(!/NaN|undefined|Infinity/.test(q.q + q.a + q.work + q.label), JSON.stringify(q));
  assert.ok(Number.isFinite(q.a) && q.a > 0, JSON.stringify(q));
  assert.ok(T.energyQ.check(q, String(q.a)), 'own answer rejected ' + JSON.stringify(q));
  assert.ok(!T.energyQ.check(q, String(q.a * 1.1 + 1)), 'wrong answer accepted ' + JSON.stringify(q));
  assert.ok(/g = 10 N\/kg/.test(q.q), 'answer uses g = 10 but the question does not say so: ' + q.q);
  if (lv === 3) assert.ok(q.a < 100 || q.label !== 'Efficiency (%)', 'efficiency over 100% ' + q.q);
}
// Hard, worked independently from the numbers in each question
const seen = new Set();
for (let i = 0; i < 400; i++) {
  const q = T.energyQ(3), n = q.q.match(/\d+(\.\d+)?/g).map(Number);
  if (/roller-coaster/.test(q.q)) { seen.add(0); near(q.a, Math.sqrt(n[1] ** 2 + 20 * (n[0] - n[2])), 1e-9); assert.ok(T.energyQ.check(q, q.a.toFixed(1))); }
  else if (/skier/.test(q.q)) { seen.add(1); near(q.a, n[0] * 10 * n[1] - 0.5 * n[0] * n[2] ** 2, 1e-9); }
  else if (/motor/.test(q.q)) { seen.add(2); near(q.a, n[1] * 10 * n[2] / (n[0] * n[3]) * 100, 1e-9); assert.ok(T.energyQ.check(q, q.a.toFixed(1))); }
  else { seen.add(3); near(q.a, n[0] ** 2 / 20, 1e-12); assert.ok(T.energyQ.check(q, q.a.toFixed(2))); }
}
assert.equal(seen.size, 4);
// Fixed cases: 4 m/s at 30 m down to 12 m → √(16 + 360) = 19.39 m/s; 50 kg skier, 20 m, 14 m/s → 10 000 − 4 900 = 5 100 J
near(Math.sqrt(16 + 360), 19.39, 0.005); near(50 * 10 * 20 - 0.5 * 50 * 14 * 14, 5100, 1e-9);
// 40 kg up 6 m in 8 s with 750 W → 2400 ÷ 6000 = 40%
near(40 * 10 * 6 / (750 * 8) * 100, 40, 1e-9);
console.log('energy ok');

// ---- Printable worksheet maker (TT.qmakers.energy): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.energy.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'energy level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'energy level ' + lv + ': only ' + n + ' of 200 printable');
  }
}
