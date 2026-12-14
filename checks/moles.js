// Checks for the mole calculator challenge: node checks/moles.js
const assert = require('assert');
require('../app.js'); require('../balance.js');
require('../tools/moles.js');
const T = globalThis.TT, bad = /NaN|undefined|Infinity/;

assert.equal(T.moMr('CuSO4.5H2O').Mr, 250); assert.equal(T.moMr('CaCO3').Mr, 100);
for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = T.moQ(lv);
  assert.ok(!bad.test(q.q + q.a + (q.work || '')) && isFinite(q.a) && q.a > 0, JSON.stringify(q));
  assert.ok(T.moOk(q.a, String(q.a)) && T.moOk(q.a, T.mo3(q.a)) && !T.moOk(q.a, String(q.a * 1.1)) && !T.moOk(q.a, ''), q.q);
}
// Hard answers worked out by hand from the question text.
const find = (re, n = 2000) => { for (let i = 0; i < n; i++) { const q = T.moQ(3); if (re.test(q.q)) return q; } throw new Error('never made ' + re); };
let q = find(/percentage by mass of water in CuSO4·5H2O/); assert.ok(T.moOk(q.a, '36.0'));
q = find(/MgSO4·7H2O/); assert.ok(T.moOk(q.a, '51.2'));                 // 126/246
for (let i = 0; i < 50; i++) {
  q = find(/neutralised/); const [va, ca] = q.q.match(/([\d.]+) cm³ of ([\d.]+) mol/).slice(1).map(Number), p = /H2SO4/.test(q.q) ? 2 : 1;
  assert.ok(T.moOk(q.a, String(ca * va / 1000 * p / 0.025)), q.q);
  q = find(/magnesium is added/); const [m, v] = q.q.match(/([\d.]+) g of magnesium is added to ([\d.]+) cm³/).slice(1).map(Number);
  assert.ok(T.moOk(q.a, String(Math.min(m / 24, 2 * v / 1000 / 2) * 24)), q.q);
  q = find(/of CaCO3\? *$|made from [\d.]+ g of CaCO3/); const mc = +q.q.match(/([\d.]+) g of CaCO3/)[1];
  assert.ok(T.moOk(q.a, String(/CO2 \(dm³/.test(q.q) ? mc / 100 * 24 : mc / 100 * 56)), q.q);
  q = find(/metal X/); const [n, mm] = q.q.match(/([\d.]+) mol of a metal X has a mass of ([\d.]+) g/).slice(1).map(Number); assert.ok(T.moOk(q.a, String(mm / n)));
}
q = find(/percentage yield/); assert.ok(q.a > 50 && q.a < 100, q.q);
console.log('moles ok');

// ---- Printable worksheet maker (TT.qmakers.moles): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.moles.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'moles level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'moles level ' + lv + ': only ' + n + ' of 200 printable');
  }
}
