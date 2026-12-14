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
console.log('transition ok');
