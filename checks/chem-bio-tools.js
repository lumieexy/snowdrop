// Checks for particles, ph, periodic, moles, rates, foodweb, lifecycles, diagrams, watercycle.
const assert = require('assert'), path = require('path');
['app', 'equation', 'balance'].forEach(f => require(path.join(__dirname, '..', f + '.js')));
['particles', 'ph', 'periodic', 'moles', 'rates', 'foodweb', 'lifecycles', 'diagrams', 'watercycle'].forEach(f => require(path.join(__dirname, '..', 'tools', f + '.js')));
const T = globalThis.TT;

// Mr with O-level Ar values, including brackets and water of crystallisation.
assert.equal(T.moMr('CaCO3').Mr, 100); assert.equal(T.moMr('H2SO4').Mr, 98); assert.equal(T.moMr('Ca(OH)2').Mr, 74);
assert.equal(T.moMr('CuSO4.5H2O').Mr, 250); assert.equal(T.moMr('NaCl').Mr, 58.5); assert.equal(T.moMr('(NH4)2SO4').Mr, 132);
assert.throws(() => T.moMr('Xy2'));
// Mole conversions.
let a = T.moAmount('mass', 4.4, 44); assert.equal(a.n, 0.1); assert.equal(a.gas, 2.4); assert.equal(a.particles, 6.02e22);
a = T.moAmount('gas', 12, 32); assert.equal(a.n, 0.5); assert.equal(a.mass, 16);
assert.equal(T.moConc(0.05, 250, 40).mol, 0.2); assert.equal(T.moConc(0.05, 250, 40).g, 8);
// Reacting masses and limiting reagent: 2.4 g Mg (0.1 mol) with 0.1 mol HCl -> HCl limits, 0.05 mol H2.
let r = T.moReact('Mg + HCl -> MgCl2 + H2', { 0: 0.1, 1: 0.1 });
assert.equal(r.limiting, 1); assert.equal(r.moles[3], 0.05); assert.equal(r.excess[0].left, 0.05);
r = T.moReact('CaCO3 -> CaO + CO2', { 0: 0.5 }); assert.equal(r.moles[1] * 56, 28);
assert.equal(T.moPercent(4.2, 5.6), 75);

// pH.
assert.equal(T.phColour(1).name, 'red'); assert.equal(T.phColour(4).name, 'orange'); assert.equal(T.phColour(7).name, 'green');
assert.equal(T.phColour(9).name, 'blue'); assert.equal(T.phColour(13).name, 'violet');
assert.deepEqual(T.phLitmus(3), { red: 'red', blue: 'red' }); assert.deepEqual(T.phLitmus(7), { red: 'red', blue: 'blue' }); assert.deepEqual(T.phLitmus(12), { red: 'blue', blue: 'blue' });
assert.equal(T.phTitrate(0), 1); assert.equal(T.phTitrate(25), 7); assert.equal(T.phTitrate(50, 2), 7); assert.equal(T.phEndpoint(2), 50);
assert.ok(T.phTitrate(24.9) < 4 && T.phTitrate(25.1) > 10);

// Electron configuration, including the Cr and Cu exceptions.
const cfg = z => T.ptConfig(z).text;
assert.equal(cfg(11), '2.8.1'); assert.equal(cfg(19), '2.8.8.1'); assert.equal(cfg(20), '2.8.8.2'); assert.equal(cfg(24), '2.8.13.1');
assert.equal(cfg(26), '2.8.14.2'); assert.equal(cfg(29), '2.8.18.1'); assert.equal(cfg(35), '2.8.18.7'); assert.equal(cfg(36), '2.8.18.8');
assert.equal(T.ptConfig(26).spdf, '1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁶ 4s²');
assert.equal(T.ptElements.length, 118);
const el = s => T.ptElements.find(e => e.sym === s);
assert.equal(el('Br').state, 'liquid'); assert.equal(el('Cl').group, 17); assert.equal(el('Fe').period, 4); assert.equal(el('K').cat, 'alkali'); assert.equal(el('Kr').cat, 'noble');
// Periodic table Ar must agree with the mole calculator's.
T.ptElements.filter(e => e.sym in T.moAR).forEach(e => assert.equal(e.Ar, T.moAR[e.sym], e.sym));

// Particles.
assert.equal(T.paState(-5), 'solid'); assert.equal(T.paState(50), 'liquid'); assert.equal(T.paState(100), 'gas');
assert.equal(T.paCurve(25).T, 0); assert.equal(T.paCurve(25).phase, 'melting'); assert.equal(T.paCurve(180).T, 100);
assert.equal(T.paCurve(25, true).phase, 'condensing');
assert.equal(T.paPressure(50, 25), 200); assert.ok(Math.abs(T.paRing() - 0.594) < 0.001);

// Rates: same limiting reactant -> same final volume; hotter -> faster; 10 °C doubles k.
const base = { rx: 'marble', T: 25, c: 1, size: 1, cat: false };
assert.equal(T.rtRun(base).Vmax, T.rtRun({ ...base, T: 45, size: 2 }).Vmax);
assert.equal(+(T.rtRun({ ...base, T: 35 }).k / T.rtRun(base).k).toFixed(6), 2);
assert.equal(T.rtRun({ rx: 'h2o2', T: 25, c: 0.4, size: 1, cat: true }).Vmax, 48);
assert.ok(T.rtRun({ rx: 'h2o2', T: 25, c: 0.4, size: 1, cat: true }).k > 10 * T.rtRun({ rx: 'h2o2', T: 25, c: 0.4, size: 1, cat: false }).k);

// Food web: removing spiders -> grasshoppers increase, lizards decrease.
const fx = T.fwEffects('garden', 'spider');
assert.equal(fx.grasshopper, 'increase'); assert.match(fx.lizard, /^decrease/); assert.equal(fx.grass, undefined);
assert.match(T.fwEffects('pond', 'larva').guppy, /only food/);
assert.ok(T.fwEats('garden', 'snake', 'lizard')); assert.ok(!T.fwEats('garden', 'lizard', 'snake'));
assert.equal(T.fwLevels('garden').grass, 1); assert.equal(T.fwLevels('garden').snake, 5);
for (const h in T.fwHabitats) T.fwHabitats[h].orgs.forEach(o => o[3].forEach(f => assert.ok(T.fwHabitats[h].orgs.some(x => x[0] === f), h + ' ' + f)));

// Life cycles.
assert.equal(T.lcStages('butterfly'), 4); assert.equal(T.lcStages('cockroach'), 3); assert.equal(T.lcStages('plant'), 5);
assert.deepEqual(T.lcCheck('butterfly', [0, 2, 1, 3]), [true, false, false, true]);

// Diagrams: every label anchor is inside the 400 × 400 frame and names are unique.
for (const [k, d] of Object.entries(T.dgDiagrams)) {
  assert.equal(new Set(d.labels.map(l => l[0])).size, d.labels.length, k);
  d.labels.forEach(l => assert.ok(l[1] >= 0 && l[1] <= 400 && l[3] > 10 && l[3] < 400 && l[4], k + ' ' + l[0]));
  assert.equal(T.dgScore(k, Object.fromEntries(d.labels.map((l, i) => [i, l[0]]))), d.labels.length);
}

// Water cycle: a stronger sun fills the cloud sooner; rain starts at 1 and stops below 0.3.
const fill = sun => { let s = { cloud: 0, raining: false, collected: 0 }, t = 0; while (!s.raining && t < 1000) { s = T.wcStep(s, sun, 0.1); t += 0.1; } return t; };
assert.ok(fill(100) < fill(20));
let w = T.wcStep({ cloud: 0.31, raining: true, collected: 0 }, 0, 0.1); assert.equal(w.raining, false);
