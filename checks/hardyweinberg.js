// Checks for Hardy–Weinberg: node checks/hardyweinberg.js
const assert = require('assert');
require('../app.js');
require('../tools/hardyweinberg.js');
const H = globalThis.TT.hw;
const near = (a, b, tol, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} is not ${b} (±${tol})`);

// ---- Phenotypes, worked by hand: 90 of 1000 recessive → q² = 0.09, q = 0.3, p = 0.7, 2pq = 0.42
let r = H.fromPhenotypes(910, 90);
near(r.q, 0.3, 1e-12); near(r.p, 0.7, 1e-12); near(r.exp[0], 0.49, 1e-12); near(r.exp[1], 0.42, 1e-12); near(r.exp[2], 0.09, 1e-12);
// Cystic fibrosis style: 1 in 2500 → q = 0.02, carriers 2pq = 0.0392
r = H.fromPhenotypes(2499, 1); near(r.q, 0.02, 1e-12); near(r.exp[1], 0.0392, 1e-12);
// ---- Genotypes: 360 AA, 480 Aa, 160 aa → p = (720 + 480)/2000 = 0.6, exactly in equilibrium
r = H.fromGenotypes(360, 480, 160); near(r.p, 0.6, 1e-12); r.exp.forEach((e, i) => near(e, r.obs[i], 1e-12));
r = H.fromGenotypes(50, 0, 50); near(r.p, 0.5, 1e-12); near(r.obs[1], 0, 0); near(r.exp[1], 0.5, 1e-12);   // no heterozygotes: far from equilibrium
assert.equal(H.fromGenotypes(0, 0, 0), null); assert.equal(H.fromPhenotypes(0, 0), null);
// Sum to 1
for (const q of [0, 0.1, 0.5, 0.93, 1]) { const x = H.fromPhenotypes(Math.round(1e6 * (1 - q * q)), Math.round(1e6 * q * q)); near(x.exp.reduce((a, b) => a + b), 1, 1e-12); }

// ---- Selection against aa: q' = q(1 − sq)/(1 − sq²)
for (const [p, s] of [[0.5, 0.2], [0.9, 1], [0.1, 0.5]]) { const q = 1 - p; near(1 - H.select(p, [1, 1, 1 - s]), q * (1 - s * q) / (1 - s * q * q), 1e-12); }
near(H.select(0.3, [1, 1, 1]), 0.3, 1e-15);                     // no selection: p unchanged
near(H.select(0.5, [1, 0.8, 1]), 0.5, 1e-12);                   // against Aa: 0.5 is an (unstable) balance point
assert.ok(H.select(0.6, [1, 0.8, 1]) > 0.6 && H.select(0.4, [1, 0.8, 1]) < 0.4);
near(H.select(0.5, [1, 1, 0]), 2 / 3, 1e-12);                    // aa lethal: q' = q/(1 + q) = 1/3

// ---- Drift: seeded, repeatable; fixation and loss are absorbing
const a = H.simulate({ N: 10, p0: 0.5, w: [1, 1, 1], gens: 100, runs: 5, seed: 7 }), b = H.simulate({ N: 10, p0: 0.5, w: [1, 1, 1], gens: 100, runs: 5, seed: 7 });
assert.deepEqual(a, b);
a.lines.forEach(L => { L.forEach(p => assert.ok(p >= 0 && p <= 1)); const i = L.findIndex(p => p === 0 || p === 1); if (i >= 0) assert.ok(L.slice(i).every(p => p === L[i])); });
a.det.forEach(p => near(p, 0.5, 1e-15));
// With no selection the mean over many populations stays near p0 (drift has no direction)
const many = H.simulate({ N: 20, p0: 0.3, w: [1, 1, 1], gens: 30, runs: 2000, seed: 3 }), mean = many.lines.reduce((t, L) => t + L[30], 0) / 2000;
near(mean, 0.3, 0.02);
// Huge population follows the deterministic line closely
const big = H.simulate({ N: 10000, p0: 0.2, w: [1, 1, 0.8], gens: 50, runs: 3, seed: 9 });
big.lines.forEach(L => near(L[50], big.det[50], 0.03));
// Binomial helper
const rr = H.rng(1); assert.equal(H.binom(50, 0, rr), 0); assert.equal(H.binom(50, 1, rr), 50);
let tot = 0; for (let i = 0; i < 2000; i++) tot += H.binom(100, 0.25, rr); near(tot / 2000, 25, 0.5);
tot = 0; for (let i = 0; i < 2000; i++) tot += H.binom(10000, 0.25, rr); near(tot / 2000, 2500, 5);
console.log('hardyweinberg ok');
