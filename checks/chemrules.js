// Checks for the Chemistry rules tool: node checks/chemrules.js
const assert = require('assert'), path = require('path');
['app.js', 'balance.js', 'tools/chemrules.js'].forEach(f => require(path.join(__dirname, '..', f)));
const cr = globalThis.TT.cr;

// ---- 1. Solubility: every rule and its exceptions ----
const s = (c, a) => cr.soluble(c, a).s;
for (const c of ['Na+', 'K+', 'NH4+']) for (const a of ['NO3-', 'Cl-', 'SO42-', 'CO32-']) assert.equal(s(c, a), 'soluble', `${c} ${a}: Na/K/NH4 salts all soluble`);
for (const c of Object.keys(cr.cations)) assert.equal(s(c, 'NO3-'), 'soluble', c + ' nitrate soluble');
for (const c of Object.keys(cr.cations)) assert.equal(s(c, 'Cl-'), ['Ag+', 'Pb2+'].includes(c) ? 'insoluble' : 'soluble', c + ' chloride');
for (const c of Object.keys(cr.cations)) assert.equal(s(c, 'SO42-'), ['Ba2+', 'Pb2+'].includes(c) ? 'insoluble' : c === 'Ca2+' ? 'slightly' : 'soluble', c + ' sulfate');
for (const c of ['Ca2+', 'Ba2+', 'Mg2+', 'Zn2+', 'Fe2+', 'Pb2+', 'Cu2+', 'Ag+']) assert.equal(s(c, 'CO32-'), 'insoluble', c + ' carbonate insoluble');
assert.equal(s('Al3+', 'CO32-'), null); assert.equal(s('Fe3+', 'CO32-'), null);
for (const c of ['Mg2+', 'Al3+', 'Zn2+', 'Fe2+', 'Fe3+', 'Pb2+', 'Cu2+']) for (const a of ['OH-', 'O2-']) assert.equal(s(c, a), 'insoluble', c + ' ' + a);
for (const a of ['OH-', 'O2-']) { assert.equal(s('Na+', a), 'soluble'); assert.equal(s('K+', a), 'soluble'); assert.equal(s('Ca2+', a), 'slightly'); assert.equal(s('NH4+', a), null); }
assert.equal(s('Ag+', 'O2-'), 'insoluble'); assert.equal(s('Ag+', 'OH-'), null);
// Formulae
assert.equal(cr.formula('Fe3+', 'SO42-'), 'Fe2(SO4)3'); assert.equal(cr.formula('NH4+', 'SO42-'), '(NH4)2SO4');
assert.equal(cr.formula('Al3+', 'O2-'), 'Al2O3'); assert.equal(cr.formula('Ca2+', 'OH-'), 'Ca(OH)2'); assert.equal(cr.formula('Ag+', 'Cl-'), 'AgCl');
// Preparation method follows from solubility
const m = (c, a) => cr.prep(c, a).method;
assert.equal(m('Na+', 'Cl-'), 'titration'); assert.equal(m('K+', 'NO3-'), 'titration'); assert.equal(m('NH4+', 'SO42-'), 'titration');
assert.equal(m('Cu2+', 'SO42-'), 'excess'); assert.equal(m('Zn2+', 'Cl-'), 'excess'); assert.equal(m('Mg2+', 'NO3-'), 'excess'); assert.equal(m('Pb2+', 'NO3-'), 'excess');
assert.match(cr.prep('Zn2+', 'Cl-').how, /zinc metal/); assert.doesNotMatch(cr.prep('Cu2+', 'SO42-').how, /copper metal/);
assert.equal(m('Ag+', 'Cl-'), 'precipitation'); assert.equal(m('Ba2+', 'SO42-'), 'precipitation'); assert.equal(m('Pb2+', 'Cl-'), 'precipitation'); assert.equal(m('Cu2+', 'CO32-'), 'precipitation');
assert.equal(m('Na+', 'OH-'), null); assert.equal(m('Na+', 'CO32-'), null);
for (const c in cr.cations) for (const a in cr.anions) { const r = cr.soluble(c, a); assert.ok(r.rule.length > 20 && cr.prep(c, a).how.length > 20, c + a); }

// ---- 2. Reactivity series ----
assert.deepEqual(cr.series, ['K', 'Na', 'Ca', 'Mg', 'Al', 'C', 'Zn', 'Fe', 'Pb', 'H', 'Cu', 'Ag', 'Au']);
const M = cr.series.filter(x => x !== 'C');
for (const a of M) for (const b of M) assert.equal(cr.displaces(a, b), M.indexOf(a) < M.indexOf(b), `${a} displaces ${b}`);
assert.ok(cr.displaces('Zn', 'Cu')); assert.ok(!cr.displaces('Cu', 'Zn')); assert.ok(cr.displaces('Cu', 'Ag')); assert.ok(!cr.displaces('Fe', 'Fe'));
assert.ok(cr.displaces('Fe', 'H')); assert.ok(!cr.displaces('Cu', 'H')); assert.ok(cr.displaces('Mg', 'Al'));
assert.throws(() => cr.displaces('C', 'Cu'));
for (const x of ['K', 'Na', 'Ca', 'Mg', 'Al']) assert.equal(cr.extraction(x), 'electrolysis', x);
for (const x of ['Zn', 'Fe', 'Pb', 'Cu']) assert.equal(cr.extraction(x), 'carbon', x);
for (const x of ['Ag', 'Au']) assert.equal(cr.extraction(x), 'native', x);
assert.equal(cr.displaceEq('Zn', 'Cu'), 'Zn + Cu²⁺ → Zn²⁺ + Cu'); assert.equal(cr.displaceEq('Al', 'Cu'), '2Al + 3Cu²⁺ → 2Al³⁺ + 3Cu'); assert.equal(cr.displaceEq('Cu', 'Ag'), 'Cu + 2Ag⁺ → Cu²⁺ + 2Ag');
assert.equal(cr.mnemonic.length, cr.series.length);

// ---- 3. Oxidation states ----
const os = (f, e) => cr.oxidationState(f, e);
const near = (f, e, v) => assert.ok(Math.abs(os(f, e).value - v) < 1e-9, `${e} in ${f}: ${os(f, e).value} ≠ ${v}`);
near('KMnO4', 'Mn', 7); near('Cr2O7^2-', 'Cr', 6); near('Cr2O7^2−', 'Cr', 6); near('Cr₂O₇²⁻', 'Cr', 6); near('K2Cr2O7', 'Cr', 6);
near('SO4^2-', 'S', 6); near('SO4 2-', 'S', 6); near('NH4^+', 'N', -3); near('NH4+', 'N', -3); near('Fe3O4', 'Fe', 8 / 3);
near('H2O2', 'O', -1); near('NaH', 'H', -1); near('CaH2', 'H', -1); near('H2O', 'H', 1); near('NO3-', 'N', 5); near('H2SO4', 'S', 6);
near('SO2', 'S', 4); near('MnO2', 'Mn', 4); near('Fe2O3', 'Fe', 3); near('CO', 'C', 2); near('CO2', 'C', 4); near('NH3', 'N', -3);
near('Cl2', 'Cl', 0); near('Fe^3+', 'Fe', 3); near('ClO3^-', 'Cl', 5); near('S2O3^2-', 'S', 2); near('MnO4^-', 'Mn', 7); near('KI', 'I', -1);
near('FeSO4', 'Fe', 2); near('Fe2(SO4)3', 'Fe', 3); near('CuSO4', 'Cu', 2); near('(NH4)2SO4', 'S', 6); near('Cu(NO3)2', 'Cu', 2); near('NaCl', 'Na', 1);
assert.equal(os('Fe3O4', 'Fe').text, '+8/3'); assert.equal(os('KMnO4', 'Mn').text, '+7'); assert.equal(os('NH4^+', 'N').text, '−3'); assert.equal(os('O2', 'O').text, '0');
assert.match(os('KMnO4', 'Mn').steps.at(-1), /Mn = \+7/);
// Charges typed without ^, as tutors will: digits before the sign.
near('Fe3+', 'Fe', 3); near('Cu2+', 'Cu', 2); near('SO42-', 'S', 6); near('Cr2O72-', 'Cr', 6); near('CO32-', 'C', 4); near('SO4-2', 'S', 6);
near('NO3-', 'N', 5); near('MnO4-', 'Mn', 7); near('H2PO4-', 'P', 5); near('Fe3O4', 'Fe', 8 / 3);
assert.throws(() => os('SO4^9-', 'S'), /\^/);
assert.doesNotMatch(cr.prep('Mg2+', 'NO3-').how, /metal/); assert.match(cr.prep('Mg2+', 'SO42-').how, /magnesium metal/);
assert.doesNotMatch(cr.prep('Ca2+', 'Cl-').how, /oxide/); assert.match(cr.prep('Al3+', 'SO42-').how, /oxide is insoluble/);
assert.throws(() => os('CuSO4', 'S'), /Two unknowns/); assert.throws(() => os('KMnO4', 'Cr'), /not in/); assert.throws(() => os('h2o', 'H'));
assert.deepEqual(cr.parseIon('SO₄²⁻'), { core: 'SO4', charge: -2 }); assert.deepEqual(cr.parseIon('NO3-'), { core: 'NO3', charge: -1 });
assert.equal(cr.pretty('Cr2O7^2-'), 'Cr₂O₇²⁻'); assert.equal(cr.pretty('NH4^+'), 'NH₄⁺');
// Oxidised / reduced in reactions, computed from oxidation states
const rx = i => Object.fromEntries(cr.redox(cr.reactions[i]).map(c => [c.el, c.change]));
assert.deepEqual(rx(0), { Zn: 'oxidised', Cu: 'reduced' }); assert.deepEqual(rx(1), { Mg: 'oxidised', O: 'reduced' });
assert.deepEqual(rx(2), { Cu: 'reduced', H: 'oxidised' }); assert.deepEqual(rx(3), { Cl: 'reduced', I: 'oxidised' });
assert.deepEqual(rx(4), { Fe: 'reduced', C: 'oxidised' }); assert.deepEqual(rx(5), { Fe: 'oxidised', Cl: 'reduced' }); assert.deepEqual(rx(6), { Mn: 'reduced', Fe: 'oxidised' });
cr.reactions.forEach(r => { const ch = cr.redox(r).map(c => c.change).sort(); assert.deepEqual(ch, ['oxidised', 'reduced'], r.eq); });

// ---- 4. Qualitative analysis: every listed result ----
const t = (i, r) => cr.testResult(i, r);
const cat = (i, r, ppt, excess, sol) => { const x = t(i, r); assert.equal(x.ppt, ppt, i + r); if (ppt) assert.equal(x.excess, excess, i + r); if (sol) assert.equal(x.sol, sol, i + r); };
cat('Cu2+', 'NaOH', 'light blue', 'insoluble'); cat('Cu2+', 'NH3', 'light blue', 'soluble', 'dark blue');
cat('Fe2+', 'NaOH', 'green', 'insoluble'); cat('Fe2+', 'NH3', 'green', 'insoluble');
cat('Fe3+', 'NaOH', 'red-brown', 'insoluble'); cat('Fe3+', 'NH3', 'red-brown', 'insoluble');
cat('Zn2+', 'NaOH', 'white', 'soluble', 'colourless'); cat('Zn2+', 'NH3', 'white', 'soluble', 'colourless');
cat('Al3+', 'NaOH', 'white', 'soluble', 'colourless'); cat('Al3+', 'NH3', 'white', 'insoluble');
cat('Ca2+', 'NaOH', 'white', 'insoluble'); cat('Ca2+', 'NH3', null);
cat('NH4+', 'NaOH', null); assert.equal(t('NH4+', 'NaOH').gas, 'NH3'); assert.match(t('NH4+', 'NaOH').obs, /red litmus paper blue/);
assert.equal(t('Zn2+', 'NaOH').obs, 'White precipitate, soluble in excess, giving a colourless solution.');
// Each cation's pair of results is unique, so "identify the unknown" always has one answer.
const sig = i => JSON.stringify(['NaOH', 'NH3'].map(r => { const x = t(i, r); return [x.ppt, x.excess, x.sol, x.gas]; }));
assert.equal(new Set(cr.qaCations.map(sig)).size, cr.qaCations.length);
assert.equal(t('CO32-', 'test').gas, 'CO2'); assert.match(t('CO32-', 'test').obs, /limewater/);
assert.equal(t('Cl-', 'test').ppt, 'white'); assert.match(t('Cl-', 'test').how, /nitric acid.*silver nitrate/);
assert.equal(t('I-', 'test').ppt, 'yellow'); assert.match(t('I-', 'test').how, /silver nitrate/);
assert.equal(t('SO42-', 'test').ppt, 'white'); assert.match(t('SO42-', 'test').how, /barium nitrate/);
assert.equal(t('NO3-', 'test').gas, 'NH3'); assert.match(t('NO3-', 'test').how, /aluminium/);
assert.match(t('H2', 'test').obs, /pop/); assert.match(t('O2', 'test').obs, /relights/); assert.match(t('CO2', 'test').obs, /limewater/);
assert.match(t('NH3', 'test').obs, /red litmus paper turns blue/); assert.match(t('Cl2', 'test').obs, /bleaches/); assert.match(t('SO2', 'test').obs, /purple to colourless/);
assert.match(t('SO2', 'test').how, /manganate\(VII\)/);
assert.equal(new Set(cr.qaAnions.map(a => t(a, 'test').how + t(a, 'test').see)).size, cr.qaAnions.length);
assert.throws(() => t('Cu2+', 'test')); assert.throws(() => t('Xx', 'NaOH'));

// ---- 5. Haber ----
assert.match(cr.haber.catalyst, /iron/); assert.match(cr.haber.temp, /450/);

assert.ok(globalThis.TT.tools.chemrules.mount);
// ---- Challenge: every tab and level gives a sound question with exactly one right option
const bad = /NaN(?![A-Z₀-₉])|undefined|Infinity|null/;   // "NaNO₃" is a real formula
for (const tab of ['sol', 'react', 'redox', 'qa', 'haber']) for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = cr.makeQ(tab, lv), o = [...new Set(q.opts)];
  assert.ok(!bad.test(q.q + q.a + q.opts + q.why), tab + lv + JSON.stringify(q));
  assert.ok(!/[\d⁰-⁹₀-₉] [A-Z]/.test(q.why), "why steps run together: " + q.why);
  assert.ok(!/(copper\(II\)|iron\(III\)) iodide/.test(q.q + q.opts), "salt that does not exist: " + JSON.stringify(q));
  assert.equal(o.filter(x => x === q.a).length, 1, tab + lv + JSON.stringify(q)); assert.ok(o.length >= 2);
}
// Hard answers worked out independently for fixed cases.
const OSX = { 'K₂Cr₂O₇': '+6', 'NaClO': '+1', 'KIO₃': '+5', 'N₂O₄': '+4', 'H₂SO₃': '+4', 'Na₂S₂O₃': '+2', 'ClO₄⁻': '+7', 'NO₂⁻': '+3', 'VO₂⁺': '+5', 'MnO₄²⁻': '+6', 'NH₂OH': '−1', 'CrO₄²⁻': '+6' };
const SAL = { 'Ba2+:SO42-': 'insoluble', 'Ag+:Cl-': 'insoluble', 'Cu2+:CO32-': 'insoluble', 'Cu2+:Cl-': 'soluble', 'Zn2+:SO42-': 'soluble', 'Pb2+:Cl-': 'insoluble', 'Mg2+:OH-': 'insoluble', 'Fe3+:OH-': 'insoluble', 'Ag+:SO42-': 'soluble' };
let seen = 0;
for (let i = 0; i < 3000; i++) {
  const t = ['redox', 'haber', 'sol', 'react'][i % 4], q = cr.makeQ(t, 3); let m;
  if ((m = q.q.match(/oxidation state of \w+ in (.+)\?$/)) && OSX[m[1]]) { seen++; assert.equal(q.a, OSX[m[1]], q.q); }
  if ((m = q.q.match(/^(\d+) dm³ of nitrogen reacts completely/))) { seen++; assert.equal(q.a, 3 * m[1] + ' dm³'); }
  if ((m = q.q.match(/^If (\d+) dm³ of nitrogen were completely converted/))) assert.equal(q.a, 2 * m[1] + ' dm³');
  if ((m = q.q.match(/^(\d+) dm³ of nitrogen .* only (\d+)% is converted/))) assert.equal(q.a, +(2 * m[1] * m[2] / 100).toFixed(1) + ' dm³');
  if ((m = q.q.match(/^Aqueous (.+) nitrate is mixed with aqueous sodium (\w+)\./))) {
    const c = Object.keys(cr.cations).find(k => cr.cations[k][1] === m[1]), a = Object.keys(cr.anions).find(k => cr.anions[k][1] === m[2]), want = SAL[c + ':' + a];
    if (want) { seen++; assert.equal(q.a === 'no precipitate', want === 'soluble', q.q); }
  }
  if ((m = q.q.match(/^Metal (\w) displaces (\w) .* Metal \w displaces (\w) /))) assert.equal(q.a, `${m[1]} > ${m[2]} > ${m[3]}`);
}
assert.ok(seen > 100);
assert.equal(cr.displaceEq('Al', 'Cu'), '2Al + 3Cu²⁺ → 2Al³⁺ + 3Cu');
console.log('chemrules checks passed');

// ---- Printable worksheet maker (TT.qmakers.chemrules): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.chemrules.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'chemrules level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'chemrules level ' + lv + ': only ' + n + ' of 200 printable');
  }
}
