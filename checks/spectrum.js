// Checks for the electromagnetic spectrum: node checks/spectrum.js
const assert = require('assert');
require('../app.js');
require('../tools/spectrum.js');
const T = globalThis.TT;
const near = (a, b, rel, msg = '') => assert.ok(Math.abs(a / b - 1) <= rel, `${msg} ${a} is not ${b}`);

// ---- Pure logic
near(T.spFreq(5e-7), 6e14, 1e-12); assert.equal(T.spRegion(5e-7).short, 'Visible'); assert.equal(T.spRegion(1).short, 'Radio');
assert.equal(T.spParse('5 × 10^-7'), 5e-7); assert.equal(T.spParse('5 × 10⁻⁷'), 5e-7); assert.equal(T.spParse('6e14'), 6e14);

// ---- Challenge levels: 300 per level, clean, own answer accepted, a wrong one refused
for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = T.spMakeQ(lv), all = q.q + q.ans + q.ok + q.hint + (q.choices || []).join();
  assert.ok(!/NaN|undefined|Infinity/.test(all) && isFinite(q.ans), JSON.stringify(q));
  if (q.choices) {
    assert.ok(q.ans >= 0 && q.ans < q.choices.length && new Set(q.choices).size === q.choices.length, JSON.stringify(q));
    assert.ok(T.spCheck(q, String(q.ans)) && !T.spCheck(q, String((q.ans + 1) % q.choices.length)), JSON.stringify(q));
  } else {
    assert.ok(q.ans > 0 && T.spCheck(q, T.spSci(q.ans, 2)) && T.spCheck(q, String(q.ans)), 'own answer rejected ' + JSON.stringify(q));
    assert.ok(!T.spCheck(q, String(q.ans * 1.1)), JSON.stringify(q));
  }
  if (lv === 2) assert.ok(['region', 'f', 'λ'].includes(q.k));
  // Hard answers re-worked from the givens
  if (lv === 3) {
    const p = q.p, c = 3e8;
    if (q.k === 'time') near(q.ans, 2 * p.d / c, 1e-9, 'time');
    if (q.k === 'glass') near(q.ans, p.v / p.f, 1e-9, 'glass');
    if (q.k === 'ratio') near(q.ans, (c / p.fa) / (c / p.fb), 1e-9, 'ratio');
    if (q.k === 'period') assert.equal(q.choices[q.ans], T.spRegion(c * p.T).short, 'period');
  }
}
// Fixed hard cases by hand: echo from the Moon 2 × 3.84e8 / 3e8 = 2.56 s; 5e14 Hz light in glass: 2e8 / 5e14 = 4e-7 m;
// a period of 2.0e-15 s is f = 5e14 Hz, λ = 6e-7 m: visible
near(2 * 3.84e8 / 3e8, 2.56, 1e-12); near(2.0e8 / 5e14, 4e-7, 1e-12); assert.equal(T.spRegion(3e8 * 2.0e-15).short, 'Visible');
console.log('spectrum ok');

// ---- Printable worksheet maker (TT.qmakers.spectrum): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.spectrum.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'spectrum level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'spectrum level ' + lv + ': only ' + n + ' of 200 printable');
  }
}
