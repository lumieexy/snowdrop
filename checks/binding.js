// Checks for binding energy: node checks/binding.js
const assert = require('assert');
require('../app.js');
require('../tools/binding.js');
const B = globalThis.TT.binding;
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} is not ${b} (±${tol})`);
const be = (s, A) => { const d = B.find(s, A); return B.BE(d[1], A, d[3]); }, ben = (s, A) => be(s, A) / A;

// 1 u with the data-list constants: 1.66e-27 × (3.00e8)² / 1.60e-13 = 933.75 MeV
near(B.MeV(1), 933.75);
// He-4 by hand: 2 × 1.007276 + 2 × 1.008665 = 4.031882; nucleus 4.002603 − 2 × 0.000549 = 4.001505; Δm = 0.030377 u → 28.364 MeV
near(B.defect(2, 4, 4.002603), 0.030377, 1e-9); near(be('He', 4), 0.030377 * 933.75, 1e-9);
near(be('He', 4), 28.3, 0.01);                       // textbook 28.3 MeV
// Fe-56: Δm = 26 × 1.007276 + 30 × 1.008665 − (55.934936 − 26 × 0.000549) = 56.449126 − 55.920662 = 0.528464 u; B.E./A ≈ 8.8 MeV (8.79 with 931.5 MeV/u)
near(B.defect(26, 56, 55.934936), 0.528464, 1e-9); near(ben('Fe', 56), 8.79 * 933.75 / 931.494, 2e-3);
// Deuteron ≈ 2.22 MeV, U-235 B.E./A ≈ 7.59, U-238 ≈ 7.57
near(be('H', 2), 2.2246 * 933.75 / 931.494, 2e-3); near(ben('U', 235), 7.59 * 933.75 / 931.494, 2e-3); near(ben('U', 238), 7.57 * 933.75 / 931.494, 2e-3);
// Shape of the curve: peak in the iron–nickel region, He-4 above Li-6, heavy nuclei lower than the peak
const all = B.data.map(d => [d, B.perNucleon(d[1], d[2], d[3])]), top = all.reduce((a, b) => b[1] > a[1] ? b : a);
assert.ok(top[0][2] >= 56 && top[0][2] <= 62, 'peak near A = 56–62, got ' + top[0][2]);
assert.ok(ben('He', 4) > ben('Li', 6) && ben('U', 238) < ben('Fe', 56) && ben('H', 2) < ben('He', 4));
all.forEach(([d, b]) => assert.ok(b > 0.9 && b < 8.9, d.join(' ')));
// Every nuclide: Z matches its symbol
B.data.forEach(d => assert.equal(B.sym(d[1]), d[0]));

// ---- Energy released (binding energy after − before)
const fus = B.released([['H', 2, 1], ['H', 3, 1]], [['He', 4, 1], ['n', 1, 1]]);
near(fus, 17.59 * 933.75 / 931.494, 3e-3);                                                     // D–T fusion 17.6 MeV
const fis = B.released([['n', 1, 1], ['U', 235, 1]], [['Ba', 141, 1], ['Kr', 92, 1], ['n', 1, 3]]);
assert.ok(fis > 170 && fis < 180, 'fission ' + fis);
// Same as the mass route (atomic masses: electrons balance, 92 = 56 + 36)
const mn = B.mn, m = (s, A) => B.find(s, A)[3];
near(fis, B.MeV(mn + m('U', 235) - m('Ba', 141) - m('Kr', 92) - 3 * mn), 1e-6);
near(fus, B.MeV(m('H', 2) + m('H', 3) - m('He', 4) - mn), 1e-6);

// ---- Balancing: A and Z are conserved
assert.deepEqual(B.missing([[238, 92]], [[234, 90], null], 'R'), { A: 4, Z: 2 });
assert.deepEqual(B.missing([[14, 6]], [[14, 7], null], 'R'), { A: 0, Z: -1 });
assert.deepEqual(B.missing([[1, 0], [235, 92]], [[141, 56], null, [1, 0, 3]], 'R'), { A: 92, Z: 36 });
assert.deepEqual(B.missing([[14, 7], [4, 2]], [[17, 8], null], 'R'), { A: 1, Z: 1 });
assert.deepEqual(B.missing([null], [[234, 90], [4, 2]], 'L'), { A: 238, Z: 92 });
assert.equal(B.particle(4, 2), 'an alpha particle'); assert.equal(B.particle(0, -1), 'a beta-minus particle (electron)'); assert.equal(B.particle(1, 0), 'a neutron');
assert.equal(B.particle(92, 36), 'a Kr-92 nucleus'); assert.equal(B.particle(90, 39), 'a Y-90 nucleus'); assert.equal(B.particle(222, 86), 'a Rn-222 nucleus');
assert.equal(B.particle(3, 5), null); assert.equal(B.particle(-4, 2), null); assert.equal(B.particle(2.5, 1), null); assert.equal(B.particle(300, 120), null);
console.log('binding ok');
