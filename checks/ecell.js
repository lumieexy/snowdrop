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
console.log('ecell ok');
