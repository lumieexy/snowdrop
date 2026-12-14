// Checks for the separation challenge: node checks/separation.js
const assert = require('assert');
require('../app.js');
require('../tools/separation.js');
const T = globalThis.TT, bad = /NaN|undefined|Infinity/;

assert.equal(T.spRf(3.9, 5).rf, 0.78); assert.ok(T.spRf(6, 5).error); assert.deepEqual(T.spBest('sandWater'), ['filtration']);
for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = T.spQ(lv);
  assert.ok(!bad.test(q.q + q.a + q.o + (q.why || '')), JSON.stringify(q));
  assert.equal(q.o.filter(o => o === q.a).length, 1, JSON.stringify(q)); assert.equal(new Set(q.o).size, q.o.length); assert.ok(q.o.length >= 2);
}
// Hard answers worked out independently from the question text.
let n = 0;
for (let i = 0; i < 2000; i++) {
  const q = T.spQ(3); let m;
  if ((m = q.q.match(/Rf value of ([\d.]+) .* moved ([\d.]+) cm/))) { n++; assert.equal(parseFloat(q.a), +(m[1] * m[2]).toFixed(2), q.q); }
  if ((m = q.q.match(/moves ([\d.]+) cm when the solvent front moves (\d+) cm.*A = ([\d.]+), B = ([\d.]+), C = ([\d.]*\d)/))) {
    n++; const rf = +(m[1] / m[2]).toFixed(2), i2 = [m[3], m[4], m[5]].map(Number).indexOf(rf); assert.ok(i2 >= 0, q.q); assert.equal(q.a, 'dye ' + 'ABC'[i2]);
  }
  if (/sand and salt/.test(q.q)) assert.equal(q.a, 'add water and stir, filter, evaporate the filtrate');
  if (/128–133/.test(q.q)) assert.equal(q.a, 'it is impure');
  assert.ok(!/bromine.*does not mix with water/i.test(q.q), q.q); // bromine dissolves a little (bromine water), so it is a poor separating-funnel example
}
assert.ok(n > 300);
console.log('separation ok');

// ---- Printable worksheet maker (TT.qmakers.separation): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.separation.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'separation level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'separation level ' + lv + ': only ' + n + ' of 200 printable');
  }
}
