// Checks for the periodic table challenge: node checks/periodic.js
const assert = require('assert');
require('../app.js');
require('../tools/periodic.js');
const T = globalThis.TT, E = T.ptElements, bad = /NaN|undefined|Infinity/;

assert.equal(E.length, 118); assert.equal(T.ptConfig(20).text, '2.8.8.2'); assert.equal(T.ptConfig(26).text, '2.8.14.2');
for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = T.ptQ(lv);
  assert.ok(!bad.test(q.q + q.z + (q.why || '')) && Number.isInteger(q.z) && q.z >= 1 && q.z <= 118, JSON.stringify(q));
  if (lv === 1) assert.ok(q.z <= 20);
}
// Hard answers re-derived from the question text alone (the tool's checker is "tapped z === q.z").
const seen = new Set(), shells = s => s.split('.').reduce((a, b) => a + +b, 0);
for (let i = 0; i < 1500; i++) {
  const q = T.ptQ(3); let m;
  if ((m = q.q.match(/forms a (\d)([+−]) ion with electronic configuration ([\d.]+)/))) { seen.add('ion'); assert.equal(q.z, shells(m[3]) + (m[2] === '+' ? 1 : -1) * +m[1], q.q); }
  else if ((m = q.q.match(/number (\d+) and (\d+) neutrons/))) { seen.add('mass'); assert.equal(q.z, m[1] - m[2]); }
  else if ((m = q.q.match(/Period (\d)( \(X is not a transition metal\))? and forms (an oxide|a chloride) with formula X(\d?)(O|Cl)(\d?)/))) {
    seen.add('formula'); const charge = m[5] === 'O' ? 2 * (+m[6] || 1) / (+m[4] || 1) : +m[6] || 1, x = E[q.z - 1];
    assert.equal(x.group % 10, charge, q.q); assert.equal(x.period, +m[1]); assert.equal(x.type, 'metal');
    // one answer: transition metals (FeO, CuCl...) in that period must be ruled out by the text
    assert.ok(!!m[2] === E.some(e => e.period === +m[1] && e.cat === 'transition'), q.q);
  }
  else if ((m = q.q.match(/(\d) (more|fewer) electrons? than an atom of (\w+)/))) { seen.add('more'); assert.equal(q.z, E.find(e => e.name === m[3]).z + (m[2] === 'more' ? 1 : -1) * m[1]); }
  else seen.add('trend');
}
assert.equal(seen.size, 5);
// Fixed cases by hand.
for (let i = 0; i < 3000; i++) { const q = T.ptQ(3); if (/2− ion with electronic configuration 2\.8\.8/.test(q.q)) assert.equal(q.z, 16); if (/red-brown/.test(q.q)) assert.equal(q.z, 35); if (/X2O3/.test(q.q)) assert.equal(q.z, 13); }
console.log('periodic ok');

// ---- Printable worksheet maker (TT.qmakers.periodic): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.periodic.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'periodic level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'periodic level ' + lv + ': only ' + n + ' of 200 printable');
  }
}
