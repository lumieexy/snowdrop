// Checks for the electrolysis challenge: node checks/electrolysis.js
const assert = require('assert');
require('../app.js');
require('../tools/electrolysis.js');
const T = globalThis.TT, bad = /NaN|undefined|Infinity/;

assert.equal(T.ecProducts('naclConc').anode.product, 'chlorine'); assert.equal(T.ecProducts('cuso4C').cathode.product, 'copper');
assert.ok(T.ecBalanced('4OH⁻ → 2H₂O + O₂ + 4e⁻'));
for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = T.ecQ(lv);
  assert.ok(!bad.test(q.q + q.a + q.o + (q.why || '')), JSON.stringify(q));
  assert.equal(q.o.filter(o => o === q.a).length, 1, JSON.stringify(q)); assert.equal(new Set(q.o).size, q.o.length); assert.ok(q.o.length >= 2);
}
// Hard answers worked out independently from the question text.
const E = { 'Cu²⁺': 2, 'Pb²⁺': 2, '2H⁺': 2, '2Cl⁻': 2, '4OH⁻': 4, '2Br⁻': 2 };
let n = 0;
for (let i = 0; i < 3000; i++) {
  const q = T.ecQ(3); let m;
  if ((m = q.q.match(/(\d+) cm³ of (\w+) is collected\. What volume of (\w+)/))) {
    n++; const per = { hydrogen: 2, chlorine: 2, oxygen: 4 }, v = +m[1] * per[m[2]] / per[m[3]];   // same electrons: V × e-per-molecule is equal
    assert.equal(q.a, v + ' cm³', q.q);
  }
  if ((m = q.q.match(/^(\S+) .*transferred to make ([\d.]+) mol/))) { n++; assert.equal(parseFloat(q.a), +(m[2] * E[m[1]]).toFixed(3), q.q); }
  if ((m = q.q.match(/([\d.]+) mol of electrons pass.*Ar of \w+ = (\d+)/))) { n++; assert.equal(parseFloat(q.a), +(m[1] / 2 * m[2]).toFixed(2), q.q); }
  if (/silver nitrate.*cathode/.test(q.q)) assert.equal(q.a, 'silver');
  if (/potassium iodide.*anode/.test(q.q)) assert.equal(q.a, 'iodine');
}
assert.ok(n > 600);
console.log('electrolysis ok');

// ---- Printable worksheet maker (TT.qmakers.electrolysis): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.electrolysis.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'electrolysis level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'electrolysis level ' + lv + ': only ' + n + ' of 200 printable');
  }
}
