// Checks for transition elements: node checks/transition.js
const assert = require('assert');
require('../app.js');
require('../tools/transition.js');
const X = globalThis.TT.trans;
const cfg = (s, q) => X.config(X.ion(s, q));

// ---- Atoms (Cr and Cu exceptions) and ions, 4s removed first
assert.equal(cfg('Sc', 0), '[Ar] 3d¹ 4s²');
assert.equal(cfg('Cr', 0), '[Ar] 3d⁵ 4s¹');
assert.equal(cfg('Cu', 0), '[Ar] 3d¹⁰ 4s¹');
assert.equal(cfg('Fe', 0), '[Ar] 3d⁶ 4s²');
assert.equal(cfg('Fe', 2), '[Ar] 3d⁶');
assert.equal(cfg('Fe', 3), '[Ar] 3d⁵');
assert.equal(cfg('Cr', 3), '[Ar] 3d³');
assert.equal(cfg('Cu', 1), '[Ar] 3d¹⁰');
assert.equal(cfg('Cu', 2), '[Ar] 3d⁹');
assert.equal(cfg('Sc', 3), '[Ar] 3d⁰');
assert.equal(cfg('Mn', 7), '[Ar] 3d⁰');
assert.equal(cfg('Zn', 2), '[Ar] 3d¹⁰');
assert.equal(cfg('Ti', 3), '[Ar] 3d¹');
assert.equal(X.config(X.ion('Fe', 3), true), '1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁵');
assert.equal(X.ion('Sc', 4), null); assert.equal(X.ion('Fe', -1), null);
// Total electrons = 18 + 3d + 4s = Z − q
X.EL.forEach(([s, , d, s4], i) => { for (let q = 0; q <= d + s4; q++) { const r = X.ion(s, q); assert.equal(18 + r.d + r.s, 21 + i - q, s + q); } });
assert.equal(X.ionName('Fe', 3), 'Fe³⁺'); assert.equal(X.ionName('Cu', 1), 'Cu⁺'); assert.equal(X.ionName('Zn', 0), 'Zn');

// ---- Hund's rule, unpaired electrons
assert.deepEqual(X.boxes(6), ['↑↓', '↑', '↑', '↑', '↑']);
assert.deepEqual(X.boxes(3), ['↑', '↑', '↑', '', '']);
assert.deepEqual([0, 1, 3, 5, 6, 9, 10].map(X.unpaired), [0, 1, 3, 5, 4, 1, 0]);

// ---- Transition element definition: Sc yes (atom 3d¹), Zn no (3d¹⁰ atom and ion)
assert.ok(X.isTransition('Sc') && X.isTransition('Cu') && X.isTransition('Fe'));
assert.ok(!X.isTransition('Zn'));

// ---- Octahedral filling (high spin) and colour
assert.deepEqual(X.octFill(1), [[1, 0, 0], [0, 0]]);
assert.deepEqual(X.octFill(5), [[1, 1, 1], [1, 1]]);
assert.deepEqual(X.octFill(9), [[2, 2, 2], [2, 1]]);
assert.deepEqual(X.octFill(10), [[2, 2, 2], [2, 2]]);
assert.ok(!X.coloured(0) && !X.coloured(10) && X.coloured(9) && X.coloured(1));

// ---- Complementary colours and complex data agree
assert.equal(X.complement('orange'), 'blue'); assert.equal(X.complement('green'), 'red'); assert.equal(X.complement('violet'), 'yellow');
for (const [k, c] of Object.entries(X.CX)) {
  const r = X.ion(c[1], c[2]);
  assert.equal(c[6] === null, !X.coloured(r.d), k + ': colourless exactly when d⁰ or d¹⁰');
}
assert.equal(X.complement(X.CX.cuaq[6]), 'blue'); assert.equal(X.complement(X.CX.cocl[6]), 'blue'); assert.equal(X.complement(X.CX.tiaq[6]), 'violet');
assert.equal(X.CX.cucl[3], 'tetrahedral'); assert.equal(X.CX.cocl[3], 'tetrahedral');
X.LX.forEach(([a, b]) => assert.ok(X.CX[a] && X.CX[b]));

// ---- Challenge: sound questions at every level, exactly one right button
const bad = /NaN|undefined|Infinity|null/;
for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = X.makeQ(lv);
  assert.ok(!bad.test(q.q + q.a + q.o + q.why), JSON.stringify(q));
  assert.ok(!/^[a-z]/.test(q.q), "question starts lower-case: " + q.q);
  assert.equal(q.o.filter(o => o === q.a).length, 1, JSON.stringify(q)); assert.equal(new Set(q.o).size, q.o.length); assert.ok(q.o.length >= 2);
}
// Hard answers worked out independently: oxidation state from the charge balance, then the d count.
const LIG = { 'H₂O': 0, 'NH₃': 0, 'CO': 0, 'Cl': -1, 'CN': -1, 'O': -2 }, AT = { Sc: 21, Ti: 22, V: 23, Cr: 24, Mn: 25, Fe: 26, Co: 27, Ni: 28, Cu: 29 };
const sub = s => +(s || '1').replace(/[₀-₉]/g, d => '₀₁₂₃₄₅₆₇₈₉'.indexOf(d));
const oxOf = f => {
  const m = f.match(/([⁰¹²³⁴⁵⁶⁷⁸⁹]*)([⁺⁻])$/), charge = m ? (m[1] ? '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(m[1]) : 1) * (m[2] === '⁺' ? 1 : -1) : 0, body = f.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+$/, '').replace(/[[\]]/g, '');
  const mm = body.match(/^([A-Z][a-z]?)([₀-₉]*)/), nM = sub(mm[2]); let rest = body.slice(mm[0].length), lig = 0;
  for (const [, g, n] of rest.matchAll(/\(([^)]+)\)([₀-₉]*)/g)) lig += LIG[g] * sub(n);
  rest = rest.replace(/\(([^)]+)\)([₀-₉]*)/g, ''); for (const [, g, n] of rest.matchAll(/(Cl|CN|O)([₀-₉]*)/g)) lig += LIG[g] * sub(n);
  return [mm[1], (charge - lig) / nM];
};
for (const [f, x, ox] of X.CPX) assert.deepEqual(oxOf(f), [x, ox], f);
let n = 0;
for (let i = 0; i < 2000; i++) {
  const q = X.makeQ(3); let m;
  if ((m = q.q.match(/oxidation state of (\w+) in (.+)\?$/))) { n++; const [, ox] = oxOf(m[2]); assert.equal(q.a, (ox > 0 ? '+' : '') + ox, q.q); }
  if ((m = q.q.match(/3d electrons does the (\w+) ion have in (.+)\?$/))) { n++; const [x, ox] = oxOf(m[2]); assert.equal(+q.a, AT[x] - 18 - ox, q.q); }   // electrons beyond [Ar], all in 3d for an ion
  if ((m = q.q.match(/absorbs mainly (\w+) light/))) assert.equal(q.a, { red: 'green', orange: 'blue', yellow: 'violet', green: 'red', blue: 'orange', violet: 'yellow' }[m[1]]);
}
assert.ok(n > 300);
console.log('transition ok');

// ---- Printable worksheet maker (TT.qmakers.transition): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.transition.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'transition level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'transition level ' + lv + ': only ' + n + ' of 200 printable');
  }
}
