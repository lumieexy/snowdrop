// Checks for heating, separation, bonding, electrolysis: node checks/chemistry-new-tools.js
const assert = require('assert'), path = require('path');
require(path.join(__dirname, '..', 'app.js'));
['heating', 'separation', 'bonding', 'electrolysis'].forEach(f => require(path.join(__dirname, '..', 'tools', f + '.js')));
const T = globalThis.TT, near = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-9, `${msg}: ${a} ≠ ${b}`);

// ---- Heating curves: sloped parts take m·c·ΔT/P, flat parts m·L/P ----
let c = T.heCurve('water', { m: 50, P: 500, from: -20, to: 120 });
assert.deepEqual(c.segs.map(s => s.phase), ['solid', 'melting', 'liquid', 'boiling', 'gas']);
near(c.segs[1].t1 - c.segs[1].t0, 50 * 334 / 500, 'melting time'); near(c.segs[3].t1 - c.segs[3].t0, 50 * 2260 / 500, 'boiling time');
near((c.segs[2].T1 - c.segs[2].T0) / (c.segs[2].t1 - c.segs[2].t0), 500 / (50 * 4.2), 'water warms at P/(m·c)');
assert.ok(c.segs[3].t1 - c.segs[3].t0 > c.segs[1].t1 - c.segs[1].t0, 'boiling plateau is longer than melting');
c.segs.forEach((s, i) => { if (i) { near(s.t0, c.segs[i - 1].t1, 'continuous time'); near(s.T0, c.segs[i - 1].T1, 'continuous temperature'); } });
assert.equal(c.segs[1].T0, 0); assert.equal(c.segs[1].T1, 0); assert.equal(c.segs[3].T0, 100);
for (const k of Object.keys(T.heSubs)) { const S = T.heSubs[k]; assert.ok(S.mp < S.bp && S.L[1] > S.L[0], k); }
assert.equal(T.heSubs.ethanol.mp, -114); assert.equal(T.heSubs.ethanol.bp, 78);
// Starting at or above the melting point: no solid part; doubling power halves every time.
assert.deepEqual(T.heCurve('water', { from: 0, to: 50 }).segs.map(s => s.phase), ['liquid']);
assert.deepEqual(T.heCurve('water', { from: -10, to: 0 }).segs.map(s => s.phase), ['solid']);
near(T.heCurve('water', { m: 50, P: 1000 }).total * 2, T.heCurve('water', { m: 50, P: 500 }).total, 'double power halves time');
// Cooling is heating in reverse.
const h = T.heCurve('ethanol', { from: -134, to: 98 }), k = T.heCurve('ethanol', { from: 98, to: -134 });
assert.deepEqual(k.segs.map(s => s.phase), ['gas', 'condensing', 'liquid', 'freezing', 'solid']);
near(h.total, k.total, 'cooling takes as long as heating');
assert.deepEqual(k.segs.map(s => s.t1 - s.t0).map(x => +x.toFixed(6)), h.segs.map(s => s.t1 - s.t0).reverse().map(x => +x.toFixed(6)));
let at = T.heAt(c, (c.segs[3].t0 + c.segs[3].t1) / 2); assert.equal(at.phase, 'boiling'); assert.equal(at.T, 100); near(at.f, 0.5, 'half way');
assert.equal(T.heAt(c, 0).T, -20); assert.equal(T.heAt(c, c.total).T, 120);

// ---- Separation: verdicts and Rf ----
const best = m => T.spBest(m).sort().join(',');
assert.equal(best('sandWater'), 'filtration'); assert.equal(best('ink'), 'chroma'); assert.equal(best('ethanolWater'), 'fractional');
assert.equal(best('ironSulfur'), 'magnet'); assert.equal(best('oilWater'), 'funnel'); assert.equal(best('cuso4'), 'crystallisation');
assert.equal(best('saltSol'), 'evaporation,simple'); // salt, or pure water
assert.equal(T.spSuit('saltSol', 'filtration').verdict, 'unsuitable');
assert.equal(T.spSuit('saltSol', 'crystallisation').verdict, 'works');
assert.equal(T.spSuit('ethanolWater', 'simple').verdict, 'unsuitable'); assert.equal(T.spSuit('ethanolWater', 'funnel').verdict, 'unsuitable');
assert.equal(T.spSuit('oilWater', 'filtration').verdict, 'unsuitable'); assert.equal(T.spSuit('cuso4', 'evaporation').verdict, 'unsuitable');
assert.equal(T.spSuit('ironSulfur', 'filtration').verdict, 'unsuitable');
for (const m of Object.keys(T.spMixes)) { assert.ok(T.spBest(m).length >= 1, m + ' has a best method'); for (const x of Object.keys(T.spMethods)) assert.ok(T.spSuit(m, x).why.length > 20, m + ' ' + x); }
assert.equal(T.spRf(3.9, 5).rf, 0.78); assert.equal(T.spRf(2, 8).rf, 0.25); assert.equal(T.spRf(0, 5).rf, 0); assert.equal(T.spRf(5, 5).rf, 1);
assert.ok(T.spRf(6, 5).error); assert.ok(T.spRf(2, 0).error); assert.ok(T.spRf(-1, 5).error); assert.ok(T.spRf('', '').error);
for (const [, rf] of T.spMixes.ink.dyes) assert.ok(rf > 0 && rf < 1);

// ---- Bonding: every atom ends with a full outer shell; electron counts add up ----
assert.deepEqual(T.boShells(17), [2, 8, 7]); assert.deepEqual(T.boShells(20), [2, 8, 8, 2]); assert.deepEqual(T.boShells(1), [1]);
for (const key of Object.keys(T.boMols)) {
  const C = T.boCount(key), M = T.boMols[key];
  assert.ok(C.full, key + ' full outer shells');
  assert.ok(C.lone.every(n => Number.isInteger(n) && n >= 0), key + ' whole lone pairs');
  assert.equal(C.total, 2 * C.pairs + 2 * C.lone.reduce((a, b) => a + b, 0), key + ' electrons = bonds + lone pairs');
  assert.equal(C.total, M.atoms.reduce((a, [s]) => a + T.boValence(s), 0), key + ' total outer electrons');
}
const bc = k => T.boCount(k);
assert.equal(bc('CO2').total, 16); assert.deepEqual(T.boMols.CO2.bonds.map(b => b[2]), [2, 2]); assert.deepEqual(bc('CO2').lone, [0, 2, 2]);
assert.equal(T.boMols.N2.bonds[0][2], 3); assert.deepEqual(bc('N2').lone, [1, 1]);
assert.equal(T.boMols.O2.bonds[0][2], 2); assert.deepEqual(bc('O2').lone, [2, 2]);
assert.deepEqual(bc('CH4').lone, [0, 0, 0, 0, 0]); assert.equal(bc('CH4').pairs, 4);
assert.deepEqual(bc('H2O').lone, [2, 0, 0]); assert.deepEqual(bc('NH3').lone, [1, 0, 0, 0]); assert.deepEqual(bc('Cl2').lone, [3, 3]);
// Ions: noble-gas shells after transfer, charges balance in each compound.
for (const [k, I] of Object.entries(T.boIonics)) {
  const qm = T.boIonCharge(I.metal), qn = T.boIonCharge(I.non);
  assert.equal(I.nm * qm + I.nn * qn, 0, k + ' charges balance');
  assert.equal(T.boShells(T.boEl[I.metal] - qm).at(-1), 8, k + ' metal ion'); assert.equal(T.boShells(T.boEl[I.non] - qn).at(-1), 8, k + ' non-metal ion');
  assert.equal(T.boFormula(I.metal, qm, I.non, qn).text, I.f, k + ' formula');
}
assert.equal(T.boIonCharge('Na'), 1); assert.equal(T.boIonCharge('Mg'), 2); assert.equal(T.boIonCharge('O'), -2); assert.equal(T.boIonCharge('Cl'), -1);
const F = (a, b, c2, d) => T.boFormula(a, b, c2, d).text;
assert.equal(F('Mg', 2, 'O', -2), 'MgO'); assert.equal(F('Al', 3, 'O', -2), 'Al₂O₃'); assert.equal(F('Ca', 2, 'Cl', -1), 'CaCl₂');
assert.equal(F('Pb', 2, 'Br', -1), 'PbBr₂'); assert.equal(F('Ca', 2, 'OH', -1), 'Ca(OH)₂'); assert.equal(F('Fe', 3, 'SO4', -2), 'Fe₂(SO₄)₃');
assert.equal(F('Na', 1, 'OH', -1), 'NaOH'); assert.equal(F('NH4', 1, 'SO4', -2), '(NH₄)₂SO₄'); assert.equal(F('Al', 3, 'PO4', -3), 'AlPO₄');
assert.equal(F('Mg', 2, 'N', -3), 'Mg₃N₂'); assert.equal(F('Cu', 2, 'NO3', -1), 'Cu(NO₃)₂'); assert.equal(F('Zn', 2, 'CO3', -2), 'ZnCO₃');
for (const [x, q] of T.boCations) for (const [y, r] of T.boAnions) { const f = T.boFormula(x, q, y, r); assert.equal(f.nc * q + f.na * r, 0, x + y); }

// ---- Electrolysis: O-level products and balanced half-equations ----
const E = k => { const p = T.ecProducts(k); return [p.cathode.product, p.anode.product]; };
assert.deepEqual(E('pbbr2'), ['lead', 'bromine']);
assert.deepEqual(E('naclConc'), ['hydrogen', 'chlorine']);
assert.deepEqual(E('naclDil'), ['hydrogen', 'oxygen']);
assert.deepEqual(E('cuso4C'), ['copper', 'oxygen']);
assert.equal(T.ecProducts('cuso4Cu').cathode.product, 'copper'); assert.equal(T.ecProducts('cuso4Cu').anode.ion, 'Cu');
assert.deepEqual(E('h2so4'), ['hydrogen', 'oxygen']);
assert.match(T.ecProducts('naclConc').remains, /sodium hydroxide/); assert.match(T.ecProducts('cuso4C').remains, /fades/);
assert.match(T.ecProducts('cuso4Cu').remains, /stays the same/); assert.match(T.ecProducts('naclConc').anode.why, /concentration/);
assert.equal(T.ecProducts('pbbr2').cathode.eq, 'Pb²⁺ + 2e⁻ → Pb'); assert.equal(T.ecProducts('naclDil').anode.eq, '4OH⁻ → 2H₂O + O₂ + 4e⁻');
for (const k of Object.keys(T.ecCells)) {
  const p = T.ecProducts(k);
  for (const side of ['cathode', 'anode']) {
    assert.ok(T.ecBalanced(p[side].eq), `${k} ${side}: ${p[side].eq}`);
    assert.equal(+(p[side].eq.match(/(\d*)e⁻/)[1] || 1), p[side].e, k + ' electrons');
    assert.ok(side === 'cathode' ? /e⁻ →/.test(p[side].eq) : /→.*e⁻$/.test(p[side].eq), k + ' ' + side + ': reduction at the cathode, oxidation at the anode');
  }
}
assert.ok(!T.ecBalanced('2H⁺ + e⁻ → H₂')); assert.ok(!T.ecBalanced('4OH⁻ → H₂O + O₂ + 4e⁻')); assert.ok(T.ecBalanced('Cu → Cu²⁺ + 2e⁻'));

console.log('chemistry-new-tools checks passed');
