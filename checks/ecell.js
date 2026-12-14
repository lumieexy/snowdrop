// Checks for electrochemical cells: node checks/ecell.js
const assert = require('assert');
require('../app.js');
require('../tools/ecell.js');
const ec = globalThis.TT.ec;
const at = eq => { const i = ec.DATA.findIndex(d => d[0] === eq); assert.ok(i >= 0, 'missing ' + eq); return i; };
const E = eq => ec.DATA[at(eq)][1];

// ---- Data booklet values (spot checks against the printed table)
assert.equal(E('Zn^2+ + 2e^- = Zn'), -0.76); assert.equal(E('Cu^2+ + 2e^- = Cu'), 0.34); assert.equal(E('Fe^3+ + e^- = Fe^2+'), 0.77);
assert.equal(E('MnO4^- + 8H^+ + 5e^- = Mn^2+ + 4H2O'), 1.52); assert.equal(E('Cr2O7^2- + 14H^+ + 6e^- = 2Cr^3+ + 7H2O'), 1.33);
assert.equal(E('2H^+ + 2e^- = H2'), 0); assert.equal(E('Li^+ + e^- = Li'), -3.04); assert.equal(E('F2 + 2e^- = 2F^-'), 2.87);
// Every half-equation balances in charge: left charge − n = right charge
const q = sp => { const m = sp.match(/\^(\d*)([+-])$/); return m ? (m[2] === '+' ? 1 : -1) * +(m[1] || 1) : 0; };
for (let i = 0; i < ec.DATA.length; i++) { const h = ec.half(i); assert.equal(h.ox.reduce((a, [c, s]) => a + c * q(s), 0) - h.n, h.red.reduce((a, [c, s]) => a + c * q(s), 0), h.eq); }
// Sorted from most to least oxidising
for (let i = 1; i < ec.DATA.length; i++) assert.ok(ec.DATA[i - 1][1] >= ec.DATA[i][1]);

// ---- Worked by hand
let c = ec.cell(at('Zn^2+ + 2e^- = Zn'), at('Cu^2+ + 2e^- = Cu'));       // Daniell cell
assert.equal(c.cat.metal, 'Cu'); assert.equal(c.an.metal, 'Zn'); assert.equal(c.E, 1.10); assert.equal(c.n, 2); assert.equal(c.dG, -212.3); assert.ok(c.feasible);
assert.equal(c.overall, 'Cu²⁺ + Zn → Cu + Zn²⁺');
assert.equal(c.diagram, 'Zn(s) | Zn²⁺(aq) ‖ Cu²⁺(aq) | Cu(s)');
assert.deepEqual(ec.cell(at('Cu^2+ + 2e^- = Cu'), at('Zn^2+ + 2e^- = Zn')).overall, c.overall);   // order of picking does not matter

c = ec.cell(at('Fe^3+ + e^- = Fe^2+'), at('Fe^2+ + 2e^- = Fe'));          // 2Fe³⁺ + Fe → 3Fe²⁺
assert.equal(c.E, 1.21); assert.equal(c.n, 2); assert.equal(c.overall, '2Fe³⁺ + Fe → 3Fe²⁺'); assert.equal(c.dG, -233.5);
assert.equal(c.diagram, 'Fe(s) | Fe²⁺(aq) ‖ Fe³⁺(aq), Fe²⁺(aq) | Pt(s)');

c = ec.cell(at('MnO4^- + 8H^+ + 5e^- = Mn^2+ + 4H2O'), at('Fe^3+ + e^- = Fe^2+'));   // n = 5
assert.equal(c.E, 0.75); assert.equal(c.n, 5); assert.equal(c.overall, 'MnO₄⁻ + 8H⁺ + 5Fe²⁺ → Mn²⁺ + 4H₂O + 5Fe³⁺'); assert.equal(c.dG, -361.9);

c = ec.cell(at('Cr2O7^2- + 14H^+ + 6e^- = 2Cr^3+ + 7H2O'), at('Zn^2+ + 2e^- = Zn'));  // LCM 6
assert.equal(c.n, 6); assert.equal(c.E, 2.09); assert.equal(c.overall, 'Cr₂O₇²⁻ + 14H⁺ + 3Zn → 2Cr³⁺ + 7H₂O + 3Zn²⁺');

c = ec.cell(at('Cl2 + 2e^- = 2Cl^-'), at('2H^+ + 2e^- = H2'));
assert.equal(c.E, 1.36); assert.equal(c.diagram, 'Pt(s) | H₂(g) | H⁺(aq) ‖ Cl⁻(aq) | Cl₂(g) | Pt(s)');

c = ec.cell(at('O2 + 4H^+ + 4e^- = 2H2O'), at('H2O2 + 2H^+ + 2e^- = 2H2O'));  // H₂O₂ is the cathode; water cancels
assert.equal(c.cat.E, 1.77); assert.equal(c.overall, '2H₂O₂ → 2H₂O + O₂');

c = ec.cell(at('O2 + 4H^+ + 4e^- = 2H2O'), at('2H2O + 2e^- = H2 + 2OH^-'));   // H⁺ and OH⁻ on one side become water
assert.equal(c.overall, 'O₂ + 2H₂ → 2H₂O'); assert.equal(c.E, 2.06);

c = ec.cell(at('Al^3+ + 3e^- = Al'), at('Ag^+ + e^- = Ag'));
assert.equal(c.n, 3); assert.equal(c.overall, '3Ag⁺ + Al → 3Ag + Al³⁺'); assert.equal(c.E, 2.46);

// ---- Challenge: every level makes sound questions that the tool's own checker accepts
const bad = /NaN|undefined|Infinity/;
for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = ec.makeQ(lv);
  assert.ok(!bad.test(q.q + q.a + q.why) && isFinite(q.a), JSON.stringify(q));
  assert.ok(ec.ok(q, String(q.a)) && ec.ok(q, String(q.a).replace('-', '−')) && !ec.ok(q, String(q.a + Math.max(1, Math.abs(q.a) * 0.2))) && !ec.ok(q, ''), q.q);
  if (lv < 3 && q.unit === 'V') assert.ok(q.a > 0);
}
// Hard answers worked out independently from the question text.
const num = s => +s.replace('−', '-');
let n = 0;
for (let i = 0; i < 3000; i++) {
  const q = ec.makeQ(3); let m;
  if ((m = q.q.match(/E°cell = ([+−]?[\d.]+) V\. Its (anode|cathode) is .*\(E° = ([+−]?[\d.]+) V\)/))) {
    n++; const E = num(m[1]), k = num(m[3]); assert.ok(Math.abs(q.a - (m[2] === 'anode' ? k + E : k - E)) < 1e-9, q.q);
  }
  if ((m = q.q.match(/current of ([\d.]+) A is passed for (\d+) minutes .*\(Ar ([\d.]+)\) by M([⁺²³]*)/))) {
    n++; const z = { '⁺': 1, '²⁺': 2, '³⁺': 3 }[m[4]]; assert.ok(Math.abs(q.a - m[1] * m[2] * 60 / 96500 / z * m[3]) < 1e-3, q.q);
  }
  if ((m = q.q.match(/current of ([\d.]+) A flow to deposit ([\d.]+) g of \w+ \(Ar ([\d.]+), M([⁺²³]*)/))) {
    n++; const z = { '⁺': 1, '²⁺': 2, '³⁺': 3 }[m[4]]; assert.ok(Math.abs(q.a - m[2] / m[3] * z * 96500 / m[1] / 60) < 1e-2, q.q);
  }
}
assert.ok(n > 1000);
// Fixed cases by hand: 0.50 A for 30 min deposits 0.296 g of copper; the Daniell cell's ΔG° is −212.3 kJ mol⁻¹.
assert.ok(Math.abs(0.5 * 1800 / 96500 / 2 * 63.5 - 0.296) < 0.001);
assert.ok(ec.ok({ a: -212.3, tol: 0.15 }, '−212') && !ec.ok({ a: -212.3, tol: 0.15 }, '212'));
console.log('ecell ok');

// ---- Printable worksheet maker (TT.qmakers.ecell): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.ecell.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'ecell level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'ecell level ' + lv + ': only ' + n + ' of 200 printable');
  }
}
