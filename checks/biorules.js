// Checks for the Biology rules tool (tools/biorules.js).
const assert = require('assert'), path = require('path');
require(path.join(__dirname, '..', 'app.js'));
require(path.join(__dirname, '..', 'tools', 'biorules.js'));
const B = globalThis.TT.br;

// DNA and RNA complements; lower case and spaces are fine, anything else is refused.
assert.equal(B.complement('ATGC'), 'TACG');
assert.equal(B.complement('atg cca'), 'TACGGT');
assert.equal(B.complement('AATTCCGG', true), 'UUAAGGCC');
assert.equal(B.complement('TACG', true), 'AUGC');
assert.equal(B.complement(B.complement('GATTACA')), 'GATTACA');
for (const bad of ['AUGC', 'ATGX', 'AT1G', '', '   ', null, undefined]) assert.equal(B.complement(bad), null, String(bad));
assert.equal(B.complement('AUG', true), null); // input must be DNA

// Chargaff: %A = %T, %C = %G, total 100.
assert.deepEqual(B.baseShares(30), { A: 30, T: 30, C: 20, G: 20 });
assert.deepEqual(B.baseShares(0), { A: 0, T: 0, C: 50, G: 50 });
assert.deepEqual(B.baseShares(50), { A: 50, T: 50, C: 0, G: 0 });
assert.deepEqual(B.baseShares(22), { A: 22, T: 22, C: 28, G: 28 });
for (let a = 0; a <= 50; a++) { const s = B.baseShares(a); assert.equal(s.A + s.T + s.C + s.G, 100); }
for (const bad of [-1, 51, NaN, '30']) assert.equal(B.baseShares(bad), null, String(bad));

// SA:V for cubes of side 1–6.
const SAV = { 1: [6, 1, 6], 2: [24, 8, 3], 3: [54, 27, 2], 4: [96, 64, 1.5], 5: [150, 125, 1.2], 6: [216, 216, 1] };
for (const [s, [sa, v, r]] of Object.entries(SAV)) { const o = B.saToV(+s); assert.equal(o.sa, sa); assert.equal(o.v, v); assert.ok(Math.abs(o.ratio - r) < 1e-12, s); }
for (let s = 1; s < 6; s++) assert.ok(B.saToV(s).ratio > B.saToV(s + 1).ratio); // bigger cube, smaller ratio
assert.equal(B.saToV(0), null); assert.equal(B.saToV(-2), null);

// Osmosis: water moves towards the more concentrated solution; equal means no net movement.
assert.equal(B.osmosisDirection(5, 20), 'AtoB');
assert.equal(B.osmosisDirection(0, 30), 'AtoB');
assert.equal(B.osmosisDirection(25, 10), 'BtoA');
assert.equal(B.osmosisDirection(10, 10), 'none');
assert.equal(B.osmosisDirection(0, 0), 'none');
assert.equal(B.osmosisDirection(-1, 5), null); assert.equal(B.osmosisDirection(NaN, 5), null);

// 10% energy rule, exact (no 0.1 float drift).
assert.deepEqual(B.energyChain(10000, 4), [10000, 1000, 100, 10]);
assert.deepEqual(B.energyChain(20000, 5), [20000, 2000, 200, 20, 2]);
assert.deepEqual(B.energyChain(150000, 3), [150000, 15000, 1500]);
assert.deepEqual(B.energyChain(500, 1), [500]);
assert.equal(B.energyChain(0, 3), null); assert.equal(B.energyChain(100, 0), null); assert.equal(B.energyChain(100, 2.5), null);

// Cross ratios.
let r = B.crossRatios('Aa', 'Aa');
assert.deepEqual([r.AA, r.Aa, r.aa, r.dominant, r.recessive], [1, 2, 1, 3, 1]);
assert.equal(r.genotypeRatio, '1 AA : 2 Aa : 1 aa'); assert.equal(r.phenotypeRatio, '3 dominant : 1 recessive');
r = B.crossRatios('Aa', 'aa');
assert.equal(r.genotypeRatio, '1 Aa : 1 aa'); assert.equal(r.phenotypeRatio, '1 dominant : 1 recessive');
r = B.crossRatios('AA', 'aa');
assert.equal(r.genotypeRatio, 'all Aa'); assert.equal(r.phenotypeRatio, 'all dominant');
r = B.crossRatios('AA', 'Aa');
assert.equal(r.genotypeRatio, '1 AA : 1 Aa'); assert.equal(r.phenotypeRatio, 'all dominant');
assert.equal(B.crossRatios('aa', 'aa').phenotypeRatio, 'all recessive');
assert.equal(B.crossRatios('aA', 'Aa').genotypeRatio, '1 AA : 2 Aa : 1 aa'); // order of letters does not matter
assert.equal(B.crossRatios('Ab', 'Aa'), null); assert.equal(B.crossRatios('A', 'aa'), null);

// Enzyme rule of thumb: doubles every 10 °C below the optimum, peak at it, zero when denatured.
assert.equal(B.enzymeRate(37), 1);
assert.ok(Math.abs(B.enzymeRate(27) / B.enzymeRate(17) - 2) < 1e-12);
assert.ok(B.enzymeRate(45) < 1 && B.enzymeRate(45) > 0); assert.equal(B.enzymeRate(65), 0);

// The tool registers with the expected metadata.
const t = globalThis.TT.tools.biorules;
assert.equal(t.name, 'Biology rules'); assert.equal(t.subject, 'Biology'); assert.equal(t.level, 'Sec 1–4'); assert.equal(typeof t.mount, 'function');
