// Checks for radioactivity & half-life: node checks/halflife.js
const assert = require('assert');
require('../app.js');
require('../tools/halflife.js');
const T = globalThis.TT;

// ---- Pure logic
assert.equal(T.hlRemaining(800, 9, 3), 100);
assert.equal(T.hlCount(9, 3), 3);
assert.equal(T.hlStops('alpha', 'paper'), true); assert.equal(T.hlStops('beta', 'paper'), false); assert.equal(T.hlStops('gamma', 'lead'), false);

// ---- Challenge levels: 300 per level, clean, own answer accepted, a wrong one refused
for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = T.hlMakeQ(lv);
  assert.ok(!/NaN|undefined|Infinity/.test(q.q + q.ans + q.hint) && isFinite(q.ans) && q.ans > 0, JSON.stringify(q));
  assert.ok(T.hlCheck(q.ans, String(q.ans)), 'own answer rejected ' + JSON.stringify(q));
  assert.ok(!T.hlCheck(q.ans, String(q.ans + 1)), JSON.stringify(q));
  if (lv === 2) assert.ok(['m0', 'm1', 'm2'].includes(q.k));
  // Hard answers re-worked from the givens
  if (lv === 3) {
    const p = q.p, want = {
      bg: () => p.C * 0.5 ** p.n + p.B,
      bgT: () => p.t / Math.log2(p.C / (p.C * 0.5 ** p.n)),
      pct: () => (1 - 1 / 2 ** p.n) * 100,
      orig: () => p.N * 2 ** p.n,
      two: () => 0.5 ** (p.t / p.hi) / 0.5 ** (p.t / p.lo),
    }[q.k]();
    assert.ok(Math.abs(q.ans - want) < 1e-9, q.k + ' ' + q.ans + ' vs ' + want);
  }
}
// Fixed hard cases by hand
// 1000 counts/min including 40 background, T½ 3 days, after 12 days: (960 / 16) + 40 = 100
assert.equal(960 / 2 ** 4 + 40, 100);
// After 3 half-lives, 87.5% has decayed; 10 g left after 4 half-lives means 160 g at the start
assert.equal(100 * (1 - 0.5 ** 3), 87.5); assert.equal(10 * 2 ** 4, 160);
// T½ 2 h vs 6 h after 6 h: A is 1/8, B is 1/2, so B is 4 times A
assert.equal((1 / 2) / (1 / 8), 2 ** (6 / 2 - 6 / 6));
console.log('halflife ok');

// ---- Printable worksheet maker (TT.qmakers.halflife): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.halflife.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'halflife level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'halflife level ' + lv + ': only ' + n + ' of 200 printable');
  }
}
