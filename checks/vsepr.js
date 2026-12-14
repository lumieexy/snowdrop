// Checks for the VSEPR tool: node checks/vsepr.js
const assert = require('assert'), path = require('path');
['app.js', 'tools/vsepr.js'].forEach(f => require(path.join(__dirname, '..', f)));
const vs = globalThis.TT.vs;

// ---- Every preset: [bond pairs, lone pairs, shape, angle contains, polar (null = ion)] written out independently ----
const EXPECT = {
  CH4: [4, 0, 'tetrahedral', '109.5', false], NH3: [3, 1, 'trigonal pyramidal', '107', true], H2O: [2, 2, 'bent', '104.5', true],
  BF3: [3, 0, 'trigonal planar', '120', false], CO2: [2, 0, 'linear', '180', false], PCl5: [5, 0, 'trigonal bipyramidal', '90° and 120', false],
  SF6: [6, 0, 'octahedral', '90', false], XeF4: [4, 2, 'square planar', '90', false], ClF3: [3, 2, 'T-shaped', '87.5', true],
  'NH4+': [4, 0, 'tetrahedral', '109.5', null], 'I3-': [2, 3, 'linear', '180', null], 'SO4^2-': [4, 0, 'tetrahedral', '109.5', null],
  SO2: [2, 1, 'bent', '119', true], SF4: [4, 1, 'see-saw', '102', true], XeF2: [2, 3, 'linear', '180', false], BrF5: [5, 1, 'square pyramidal', '85', true],
  'H3O+': [3, 1, 'trigonal pyramidal', '107', null], BeCl2: [2, 0, 'linear', '180', false], CH3Cl: [4, 0, 'tetrahedral', '109.5', true],
};
assert.deepEqual(Object.keys(vs.molecules).sort(), Object.keys(EXPECT).sort());
for (const [k, [bp, lp, shape, ang, polar]] of Object.entries(EXPECT)) {
  const A = vs.analyse(k);
  assert.equal(A.bp, bp, k + ' bond pairs'); assert.equal(A.lp, lp, k + ' lone pairs'); assert.ok(Number.isInteger(A.lp));
  assert.equal(A.shape, shape, k + ' shape'); assert.ok(A.angle.includes(ang), `${k} angle ${A.angle}`); assert.equal(A.polar, polar, k + ' polarity');
  assert.ok(A.steps.length >= 5 && A.why.length > 30 && !/undefined|NaN/.test(A.steps.join() + A.why), k);
}
// Formula display, including ions.
assert.equal(vs.pretty('SO4^2-'), 'SO₄²⁻'); assert.equal(vs.pretty('NH4+'), 'NH₄⁺'); assert.equal(vs.pretty('I3-'), 'I₃⁻'); assert.equal(vs.pretty('CH4'), 'CH₄'); assert.equal(vs.pretty('H3O+'), 'H₃O⁺');
assert.match(vs.analyse('NH4+').why, /ion/); assert.match(vs.analyse('SO4^2-').steps.join(' '), /double bond counts as one region/);
assert.match(vs.analyse('CH3Cl').why, /different/);

// ---- Generic bond pairs + lone pairs table ----
const G = { '2,0': 'linear', '3,0': 'trigonal planar', '2,1': 'bent', '4,0': 'tetrahedral', '3,1': 'trigonal pyramidal', '2,2': 'bent', '5,0': 'trigonal bipyramidal',
  '4,1': 'see-saw', '3,2': 'T-shaped', '2,3': 'linear', '6,0': 'octahedral', '5,1': 'square pyramidal', '4,2': 'square planar' };
for (const [k, name] of Object.entries(G)) { const [b, l] = k.split(',').map(Number); const g = vs.generic(b, l); assert.equal(g.shape, name, k); assert.equal(g.regions, b + l);
  assert.equal(g.polar, !['2,0', '3,0', '4,0', '5,0', '6,0', '2,3', '4,2'].includes(k), k + ' polarity'); }
for (const [b, l] of [[1, 0], [1, 3], [3, 3], [6, 1], [2, 4], [0, 2]]) assert.ok(vs.generic(b, l).error, `${b},${l} refused`);

// ---- 3D positions give the right ideal angles and the right shape ----
const angles = (bp, lp) => { const B = vs.positions(bp, lp).bonds, a = []; for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) a.push(vs.angleBetween(B[i], B[j])); return [...new Set(a)].sort((x, y) => x - y); };
assert.deepEqual(angles(4, 0), [109.5]); assert.deepEqual(angles(3, 0), [120]); assert.deepEqual(angles(2, 0), [180]); assert.deepEqual(angles(5, 0), [90, 120, 180]);
assert.deepEqual(angles(6, 0), [90, 180]); assert.deepEqual(angles(4, 2), [90, 180]); assert.deepEqual(angles(2, 3), [180]); assert.deepEqual(angles(3, 2), [90, 180]);
assert.deepEqual(angles(5, 1), [90, 180]); assert.deepEqual(angles(4, 1), [90, 120, 180]); assert.deepEqual(angles(3, 1), [109.5]); assert.deepEqual(angles(2, 1), [120]);
// Every vector is a unit vector; lone pairs in a trigonal bipyramid go equatorial (y = 0), two lone pairs in an octahedron are opposite.
for (let n = 2; n <= 6; n++) vs.positions(n, 0).bonds.forEach(v => assert.ok(Math.abs(Math.hypot(...v) - 1) < 1e-3, 'unit ' + n));
vs.positions(2, 3).lps.forEach(v => assert.equal(v[1], 0)); assert.equal(vs.angleBetween(...vs.positions(4, 2).lps), 180);
assert.equal(globalThis.TT.tools.vsepr.level, 'JC1–2');
console.log('vsepr checks passed');
