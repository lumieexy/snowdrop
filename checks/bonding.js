// Checks for the bonding challenge: node checks/bonding.js
const assert = require('assert');
require('../app.js');
require('../tools/bonding.js');
const T = globalThis.TT, bad = /NaN(?![A-Z₀-₉])|undefined|Infinity/;   // NaNO₃ (sodium nitrate) is a real formula

assert.equal(T.boFormula('Al', 3, 'SO4', -2).text, 'Al₂(SO₄)₃'); assert.equal(T.boCount('CO2').pairs, 4); assert.equal(T.boCount('NH3').total, 8);
for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = T.boQ(lv);
  // 'NaN' and 'NaN₃' are real (wrong) formula options for sodium nitride, so skip its options.
  assert.ok(!bad.test(q.q + q.a + (/sodium nitride/.test(q.q) ? '' : q.o) + (q.why || '')), JSON.stringify(q));
  assert.equal(q.o.filter(o => o === q.a).length, 1, JSON.stringify(q)); assert.equal(new Set(q.o).size, q.o.length); assert.ok(q.o.length >= 2);
}
// Hard answers worked out independently.
const unsub = s => s.replace(/[₀-₉]/g, d => '₀₁₂₃₄₅₆₇₈₉'.indexOf(d));
const Z = { N: 7, O: 8, F: 9, Na: 11, Mg: 12, Al: 13, S: 16, Cl: 17, K: 19, Ca: 20 };
let n = 0;
for (let i = 0; i < 3000; i++) {
  const q = T.boQ(3); let m;
  if ((m = q.q.match(/formula (\S+) with \w+ ions \((\S+?)([²³]?)⁻\)/))) {   // M_x(A)_y with A^(n−): charge = y·n/x
    n++; const f = unsub(m[1]), A = unsub(m[2]), an = { '': 1, '²': 2, '³': 3 }[m[3]], x = +(f.match(/^M(\d*)/)[1] || 1);
    const y = f.includes('(') ? +f.split(')')[1] : f.endsWith(A) ? 1 : +f.slice(f.indexOf(A, 1) + A.length);
    assert.equal(q.a, y * an / x + '+', q.q);
  }
  if ((m = q.q.match(/one ([A-Z][a-z]?)([²³]?)([⁺⁻]) ion have/))) { n++; const c = ({ '': 1, '²': 2, '³': 3 }[m[2]]) * (m[3] === '⁺' ? 1 : -1); assert.equal(+q.a, Z[m[1]] - c); }
  if (/graphite/.test(q.q)) assert.ok(!/between the layers/.test(q.a), q.a); // graphite conducts along its layers, not between them
  if ((m = q.q.match(/formula unit of \w+ \w+, (\S+)\?/))) { n++; const f = unsub(m[1]), mm = f.match(/^([A-Z][a-z]?)(\d*)/), q2 = { Na: 1, K: 1, Mg: 2, Ca: 2, Al: 3 }[mm[1]]; assert.equal(+q.a, (+mm[2] || 1) * q2, q.q); }
}
assert.ok(n > 600);
// Fixed cases by hand: Al₂O₃ moves 6 electrons; O²⁻ has 10; M₂(SO₄)₃ means M³⁺.
assert.equal(T.boFormula('Al', 3, 'O', -2).nc * 3, 6); assert.equal(T.boFormula('M', 3, 'SO4', -2).text, 'M₂(SO₄)₃');
console.log('bonding ok');
