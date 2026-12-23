// Checks for the rates of reaction challenge: node checks/rates.js
const assert = require('assert');
require('../app.js');
require('../tools/rates.js');
const T = globalThis.TT, bad = /NaN|undefined|Infinity/;

const r = T.rtRun({ rx: 'marble', T: 25, c: 1, size: 1, cat: true }); assert.equal(r.Vmax, 96); assert.ok(r.V(1e6) > 95.9);
for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = T.rtQ(lv);
  assert.ok(!bad.test(q.q + q.a + q.o + (q.why || '')), JSON.stringify(q));
  assert.equal(q.o.filter(o => o === q.a).length, 1, JSON.stringify(q)); assert.equal(new Set(q.o).size, q.o.length); assert.ok(q.o.length >= 2);
}
// Hard numbers worked out independently from the question text.
let n = 0;
for (let i = 0; i < 2000; i++) {
  const q = T.rtQ(3); let m;
  if ((m = q.q.match(/^([\d.]+) cm³ of gas is collected in the first (\d+) s/))) { n++; assert.equal(parseFloat(q.a), +(m[1] / m[2]).toFixed(2)); }
  if ((m = q.q.match(/takes (\d+) s at (\d+) °C.*at (\d+) °C/))) { n++; assert.equal(parseFloat(q.a), +(m[1] / 2 ** ((m[3] - m[2]) / 10)).toFixed(1)); }
  if ((m = q.q.match(/falls by ([\d.]+) g/))) { n++; assert.equal(parseFloat(q.a), Math.round(m[1] / 44 * 24000)); }
  if (/water is added first/.test(q.q)) assert.equal(q.a, 'less steep, same final volume');
  if (/without the MnO₂/.test(q.q)) assert.equal(q.a, 'less steep, same final volume');
}
assert.ok(n > 300);
assert.equal(+(80 / 4).toFixed(1), 20);   // 80 s at 25 °C → 20 °C hotter → 2 doublings → 20 s
console.log('rates ok');

// ---- Printable worksheet maker (TT.qmakers.rates): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.rates.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'rates level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'rates level ' + lv + ': only ' + n + ' of 200 printable');
  }
}

// Halving the concentration (same volume, same temperature, same size) halves the initial rate, for every reaction and with or without the catalyst
{
  for (const rx of Object.keys(TT.rtRx)) for (const cat of [true, false]) for (const size of [0, 1, 2]) {
    const full = TT.rtRun({ rx, T: 25, c: 1, size, cat }).rate0, half = TT.rtRun({ rx, T: 25, c: 0.5, size, cat }).rate0;
    assert.ok(Math.abs(half / full - 0.5) < 0.02, rx + ' cat=' + cat + ' size=' + size + ': half the concentration gave ' + (half / full).toFixed(3) + ' of the rate');
  }
}
console.log('rates concentration ok');
