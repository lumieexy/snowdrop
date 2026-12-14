// Checks for the full periodic table challenge: node checks/ptable.js
const assert = require('assert');
require('../app.js');
require('../tools/ptable.js');
const T = globalThis.TT, P = T.ptb, bad = /NaN|undefined|Infinity/;

assert.equal(P.PT.length, 118); assert.deepEqual(P.shells(P.PT[19]), [2, 8, 8, 2]);
for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = P.makeQ(lv), e = P.PT[q.z - 1];
  assert.ok(!bad.test(q.q + q.z + (q.why || '')) && e, JSON.stringify(q));
  assert.ok(P.ok(q, e[1]) && P.ok(q, e[2]) && P.ok(q, ' ' + e[2].toUpperCase()) && !P.ok(q, '') && !P.ok(q, P.PT[q.z % 118][1]), q.q);
}
// Hard answers re-derived from the question text.
let n = 0;
for (let i = 0; i < 2000; i++) {
  const q = P.makeQ(3); let m;
  if ((m = q.q.match(/have (\d) occupied electron shells and (\d) electrons? in the outer/))) {   // the description must fit exactly one of elements 1–20
    n++; const fits = P.PT.slice(0, 20).filter(e => { const s = P.shells(e); return s.length === +m[1] && s.at(-1) === +m[2]; }); assert.equal(fits.length, 1, q.q); assert.equal(fits[0][0], q.z);
  }
  if ((m = q.q.match(/nucleon number (\d+) and (\d+) neutrons/))) { n++; assert.equal(q.z, m[1] - m[2]); }
  if ((m = q.q.match(/the ([A-Z][a-z]?)([²³]?)([⁺⁻]) ion/))) { n++; const e = P.PT.find(x => x[1] === m[1]), c = (m[2] ? '⁰¹²³'.indexOf(m[2]) : 1) * (m[3] === '⁺' ? 1 : -1); assert.equal(q.z, e[0] - c); assert.equal(P.PT[q.z - 1][4], 'nob'); }
}
assert.ok(n > 500);
assert.ok(P.ok({ z: 13 }, 'aluminum') && P.ok({ z: 16 }, 'Sulphur') && P.ok({ z: 35 }, 'br'));
console.log('ptable ok');

// ---- Printable worksheet maker (TT.qmakers.ptable): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.ptable.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'ptable level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'ptable level ' + lv + ': only ' + n + ' of 200 printable');
  }
}
