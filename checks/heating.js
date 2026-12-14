// Checks for heating & cooling curves: node checks/heating.js
const assert = require('assert');
require('../app.js');
require('../tools/heating.js');
const T = globalThis.TT, near = (a, b, tol, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} is not ${b} (±${tol})`);

// Curve: 50 g of water at 500 W, melting plateau lasts 50 × 334 ÷ 500 = 33.4 s
const melt = T.heCurve('water', { m: 50, P: 500 }).segs.find(g => g.T0 === g.T1 && g.T0 === 0);
near(melt.t1 - melt.t0, 33.4, 1e-9);

// ---- Challenge: 300 per level, finite, the answer is one of the options and passes the tool's own checker
for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = T.heQ(lv), [text, a, o, why] = q, opts = [...new Set(o.map(String))];
  assert.ok(!/NaN|undefined|Infinity/.test(text + a + opts + (why ?? '')), JSON.stringify(q));
  assert.ok(opts.includes(a) && opts.length >= 2, 'answer not an option ' + JSON.stringify(q));
  assert.ok(T.heQ.check(q, a) && opts.filter(x => T.heQ.check(q, x)).length === 1, JSON.stringify(q));
  if (lv === 3) assert.ok(why, 'Hard needs an explanation ' + text);
}
// Hard, worked independently from the numbers in each question
const seen = new Set(), num = s => (s.match(/-?\d+(\.\d+)?/g) || []).map(Number);
for (let i = 0; i < 600; i++) {
  const q = T.heQ(3), n = num(q[0]), a = parseFloat(q[1]);
  if (/ice at/.test(q[0])) { seen.add(0); near(a, n[0] * 2.1 * -n[1] + n[0] * 334 + n[0] * 4.2 * n[2], 0.5); }
  else if (/boil all the water/.test(q[0])) { seen.add(1); near(a, (n[1] * 4.2 * (100 - n[2]) + n[1] * 2260) / n[0], 0.5); }
  else if (/drips out/.test(q[0])) { seen.add(2); near(a, n[0] * n[1] / n[2], 0.5); }
  else if (/times longer/.test(q[0])) { seen.add(3); near(a, n[1] / n[0], 0.05); }
  else seen.add(q[0]);
}
assert.ok(seen.size >= 6, [...seen].join(' | '));
// Fixed cases: 50 g ice at −10 °C → water at 20 °C: 1050 + 16 700 + 4 200 = 21 950 J; 100 W for 300 s melts 90 g → 333 J/g
near(50 * 2.1 * 10 + 50 * 334 + 50 * 4.2 * 20, 21950, 1e-9); near(Math.round(100 * 300 / 90), 333, 0);
console.log('heating ok');

// ---- Printable worksheet maker (TT.qmakers.heating): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.heating.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'heating level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'heating level ' + lv + ': only ' + n + ' of 200 printable');
  }
}
