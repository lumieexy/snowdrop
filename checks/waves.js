// Checks for waves & sound: node checks/waves.js
const assert = require('assert');
require('../app.js');
require('../tools/waves.js');
const T = globalThis.TT;
const near = (a, b, tol, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} is not ${b} (±${tol})`);

// ---- Pure logic
assert.equal(T.waveSpeed(5, 2), 10); assert.equal(T.period(4), 0.25); assert.equal(T.echoDistance(340, 2), 340);
assert.equal(T.emBand(5e-7).name, 'Visible light');

// ---- Challenge levels for both tabs: 300 per level, clean, own answer accepted, a wrong one refused
for (const topic of ['wave', 'em']) for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = T.wvMakeQ(topic, lv), all = q.q + q.ans + q.good + (q.choices ? q.choices.join() + q.hint(0) : q.hint);
  assert.ok(!/NaN|undefined|Infinity|\d\.\d{7,}/.test(all) && isFinite(q.ans), JSON.stringify(q));
  if (q.choices) {
    assert.ok(q.ans >= 0 && q.ans < q.choices.length && new Set(q.choices).size === q.choices.length, JSON.stringify(q));
    assert.ok(T.wvCheck(q, String(q.ans)) && !T.wvCheck(q, String((q.ans + 1) % q.choices.length)), JSON.stringify(q));
  } else {
    assert.ok(q.ans > 0 && T.wvCheck(q, String(q.ans)) && T.wvCheck(q, String(+q.ans.toPrecision(6))), 'own answer rejected ' + JSON.stringify(q));
    assert.ok(!T.wvCheck(q, String(q.ans * 1.1)), JSON.stringify(q));
  }
  if (lv === 2) assert.ok(['m0', 'm1', 'm2', 'm'].includes(q.k));
  // Hard answers re-worked from the givens
  if (lv === 3) {
    const p = q.p;
    if (q.k === 'count') near(q.ans, p.n / p.t * p.l, 1e-9);
    if (q.k === 'periodV') near(q.ans, p.l / p.T, 1e-9);
    if (q.k === 'water') near(q.ans, 1500 / (330 / (330 / p.f)), 1e-9);
    if (q.k === 'sonar') near(q.ans, 1500 * p.t / 2, 1e-9);
    if (q.k === 'crests') near(q.ans, p.f * p.d / (p.c - 1), 1e-9);
    if (q.k === 'freq') assert.equal(q.choices[q.ans], T.emBand(3e8 / p.f).name);
    if (q.k === 'lam') { const [, lo, hi] = q.good.match(/about (.+) m to (.+) m/); assert.ok(lo !== hi, 'band range collapsed: ' + q.good); }   // visible once read 10⁻⁶ m to 10⁻⁶ m
  }
}
// Fixed hard cases by hand: 30 waves in 5 s with λ = 2 m: 6 Hz × 2 = 12 m/s; 1st to 5th crest 8 m at 3 Hz: λ = 2, v = 6 m/s;
// 500 Hz sound into water: λ = 1500 / 500 = 3 m; sonar echo after 0.8 s: 1500 × 0.8 / 2 = 600 m; 6.0 × 10¹⁴ Hz is visible
assert.equal(30 / 5 * 2, 12); assert.equal(8 / 4 * 3, 6); assert.equal(1500 / 500, 3); near(1500 * 0.8 / 2, 600, 1e-9);
assert.equal(T.emBand(3e8 / 6e14).name, 'Visible light');
console.log('waves ok');

// ---- Printable worksheet maker (TT.qmakers.waves): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.waves.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'waves level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'waves level ' + lv + ': only ' + n + ' of 200 printable');
  }
}
