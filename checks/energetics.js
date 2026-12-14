// Checks for the Energetics tool: node checks/energetics.js
const assert = require('assert'), path = require('path');
['app.js', 'tools/energetics.js'].forEach(f => require(path.join(__dirname, '..', f)));
const en = globalThis.TT.en;
const near = (a, b, msg, tol = 0.051) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} ≠ ${b}`);

// ---- Data booklet bond energies (spot values) ----
assert.equal(en.BE['C–H'], 410); assert.equal(en.BE['O=O'], 496); assert.equal(en.BE['C=O (CO₂)'], 805); assert.equal(en.BE['N≡N'], 944); assert.equal(en.BE['Cl–Cl'], 244);

// ---- Bond energies: ΔH = broken − formed, worked by hand ----
const bond = eq => en.bondCalc(en.bondRxns.find(r => r.eq.startsWith(eq)));
assert.deepEqual([bond('CH₄(g) + 2O₂').broken, bond('CH₄(g) + 2O₂').formed, bond('CH₄(g) + 2O₂').dH], [2632, 3450, -818]);
assert.equal(bond('H₂(g) + Cl₂').dH, -182); assert.equal(bond('N₂(g)').dH, -88); assert.equal(bond('C₂H₄(g) + H₂').dH, -124);
assert.equal(bond('C₂H₄(g) + Br₂').dH, -107); assert.equal(bond('CH₄(g) + Cl₂').dH, -117); assert.equal(bond('2H₂(g)').dH, -472);
for (const r of en.bondRxns) { const c = en.bondCalc(r); assert.equal(c.steps.length, 3); assert.ok(c.steps[2].includes(en.kj(c.dH))); }
// Atoms balance on both sides of every bond reaction: count atom ends of each bond (a bond A–B uses one A and one B).
const atoms = list => { const t = {}; list.forEach(([n, b]) => { const o = b.replace(/ \(.*\)/, '').split(/[–=≡]/); const k = /≡/.test(b) ? 3 : /=/.test(b) ? 2 : 1; o.forEach(a => t[a] = (t[a] || 0) + n * k); }); return t; };
for (const r of en.bondRxns) assert.deepEqual(atoms(r.broken), atoms(r.formed), r.eq + ': bond ends differ');

// ---- Hess's law against values worked by hand from the same data ----
const hess = (mode, i) => en.hess(en.hessRxns.filter(r => r.mode === mode)[i]);
near(hess('f', 0).dH, -890.3, 'CH4 combustion from ΔHf'); near(hess('f', 1).dH, 178.3, 'CaCO3 decomposition');
near(hess('f', 2).dH, -114.2, '2NO + O2'); near(hess('f', 3).dH, -851.5, 'thermite'); near(hess('f', 4).dH, -197.8, '2SO2 + O2');
near(hess('c', 0).dH, -74.8, 'ΔHf CH4 from ΔHc'); near(hess('c', 1).dH, -103.8, 'ΔHf C3H8 from ΔHc');
near(hess('c', 2).dH, -137.1, 'ethene hydrogenation from ΔHc'); near(hess('c', 3).dH, -110.5, 'ΔHf CO from ΔHc');
// The two routes agree: ΔHf(CH4) from combustion data equals the table value; ethene hydrogenation both ways within 0.2 kJ.
near(hess('c', 0).dH, en.dHf['CH4(g)'], 'two routes, CH4', 0.11);
near(hess('c', 2).dH, en.dHf['C2H6(g)'] - en.dHf['C2H4(g)'], 'two routes, C2H6', 0.2);
// Bond-energy route lands near the data route for H2 + Cl2 (2 × ΔHf HCl = −184.6; booklet averages give −182).
assert.ok(Math.abs(bond('H₂(g) + Cl₂').dH - 2 * -92.3) < 5);

// ---- Born–Haber: lattice energy computed so the cycle closes ----
const bh = k => en.bornHaber(k);
assert.equal(bh('NaCl').LE, -787); assert.equal(bh('MgO').LE, -3844); assert.equal(bh('MgCl2').LE, -2524);
assert.equal(bh('NaCl').steps.length, 4); assert.equal(bh('NaCl').working.length, 3); assert.ok(bh('MgO').steps.every(x => Array.isArray(x) && isFinite(x[2])), 'data steps not overwritten'); assert.ok(bh('MgO').levels.at(-1).sp.includes('O²⁻'));
assert.ok(Math.abs(bh('MgO').LE) > Math.abs(bh('MgCl2').LE) && Math.abs(bh('MgCl2').LE) > Math.abs(bh('NaCl').LE), 'higher charge → more exothermic LE');
for (const k in en.solids) { const S = en.solids[k]; assert.equal(S.steps.filter(s => /IE/.test(s[0])).every(s => s[2] > 0), true, k + ' IE positive');
  const ea = S.steps.filter(s => /EA/.test(s[0])); assert.ok(ea[0][2] < 0, k + ' 1st EA negative'); if (k === 'MgO') assert.ok(ea[1][2] > 0, '2nd EA of O is positive'); }
assert.equal(en.solids.NaCl.steps[2][2], en.BE['Cl–Cl'] / 2); assert.equal(en.solids.MgO.steps[3][2], en.BE['O=O'] / 2); assert.equal(en.solids.MgCl2.steps[3][2], en.BE['Cl–Cl']);

// ---- Practice: every term of every cycle is recovered by the solver ----
const cycles = [...en.hessRxns.map(r => en.hess(r).terms), ...en.bondRxns.map(en.bondTerms), ...Object.keys(en.solids).map(k => bh(k).terms)];
for (const t of cycles) {
  near(t.reduce((a, x) => a + x.c * x.v, 0), 0, 'cycle closes', 1e-9);
  t.forEach((x, i) => { near(en.solve(t, i), x.v, x.label, 1e-9); assert.ok(x.c !== 0 && isFinite(x.v) && x.label && !/undefined|NaN/.test(x.label)); });
}
// Bond terms merge bonds that appear on both sides (C–H cancels in the bromine addition).
assert.ok(!en.bondTerms(en.bondRxns[4]).some(t => t.label === 'BE(C–H)')); assert.equal(en.bondTerms(en.bondRxns[3]).find(t => t.label === 'BE(C–H)').c, 2);
assert.equal(en.bondTerms(en.bondRxns[5]).find(t => t.label === 'BE(C–H)').c, -1);
assert.equal(en.kj(-890.3), '−890.3'); assert.equal(en.kj(178.3), '+178.3');
assert.equal(globalThis.TT.tools.energetics.level, 'JC1–2');

// ---- Practice levels: sound questions, accepted by the tool's own checker
const bad = /NaN|undefined|Infinity/;
for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const P = en.makeQ(lv);
  assert.ok(!bad.test(P.q + P.ans + JSON.stringify(P.rows) + P.steps.join(' ')) && isFinite(P.ans), JSON.stringify(P));
  assert.equal(P.rows.filter(r => r[1] === '?').length, 1, P.q);
  assert.ok(en.ok(P, String(P.ans)) && en.ok(P, String(P.ans.toFixed(1)).replace('-', '−')) && !en.ok(P, String(P.ans + Math.max(5, Math.abs(P.ans) * 0.1))) && !en.ok(P, ''), P.q);
  if (lv === 1) assert.equal(P.rows[0][1], '?');
}
// Hard answers worked out independently from the question text.
let hn = 0;
for (let i = 0; i < 3000; i++) {
  const P = en.makeQ(3); let m;
  if ((m = P.q.match(/^(\d+)\.0 cm³ of (\d)\.00 .* rises by ([\d.]+) °C/))) { hn++; assert.ok(Math.abs(P.ans - -(2 * m[1] * 4.18 * m[3]) / (m[1] * m[2] / 1000) / 1000) < 1e-9); assert.ok(P.ans < -50 && P.ans > -62, P.q); }
  if ((m = P.q.match(/^Burning ([\d.]+) g of \S+ \(\S+, Mr (\d+)\) heats (\d+) g of water by ([\d.]+) °C/))) { hn++; assert.ok(Math.abs(P.ans - -(m[3] * 4.18 * m[4]) / (m[1] / m[2]) / 1000) < 1e-9); }
  if ((m = P.q.match(/ΔH = \+([\d.]+) kJ mol⁻¹, ΔS = \+(\d+) J K⁻¹ mol⁻¹\. Find ΔG at (\d+) K/))) { hn++; assert.ok(Math.abs(P.ans - (m[1] - m[3] * m[2] / 1000)) < 1e-9); }
  if ((m = P.q.match(/ΔH = \+([\d.]+) kJ mol⁻¹, ΔS = \+(\d+) J K⁻¹ mol⁻¹\. Above/))) { hn++; assert.ok(Math.abs(P.ans - m[1] * 1000 / m[2]) < 1e-9); }
  if (/reversed/.test(P.q)) assert.ok(P.rows[0][1] === '?');
}
assert.ok(hn > 1000);
// Fixed cases by hand: 50 + 50 cm³ of 1.00 M acid and alkali, ΔT 6.8 K → −56.8 kJ mol⁻¹; CaCO₃ feasible above 178000/161 ≈ 1106 K.
assert.ok(en.ok({ ans: -(100 * 4.18 * 6.8) / 0.05 / 1000, tol: 0.6 }, '-56.8')); assert.ok(en.ok({ ans: 178000 / 161, tol: 2 }, '1106'));
console.log('energetics checks passed');

// ---- Printable worksheet maker (TT.qmakers.energetics): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.energetics.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'energetics level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'energetics level ' + lv + ': only ' + n + ' of 200 printable');
  }
}
