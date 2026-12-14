// Checks for the Chemistry lab tool (tools/chemlab.js).
const assert = require('assert'), path = require('path');
require(path.join(__dirname, '..', 'app.js'));
require(path.join(__dirname, '..', 'tools', 'chemlab.js'));
const C = globalThis.TT.cl;

// Gas tests: every gas × every test has an observation; the key (positive) tests use O-level wording.
const G = Object.keys(C.gases), GT = Object.keys(C.gasTests);
assert.deepEqual(G, ['H2', 'O2', 'CO2', 'NH3', 'Cl2', 'SO2']);
for (const g of G) for (const t of GT) assert.ok(typeof C.gasTest(g, t) === 'string' && C.gasTest(g, t).length > 5, g + t);
assert.match(C.gasTest('H2', 'lighted'), /pop/);
assert.match(C.gasTest('O2', 'glowing'), /relights/);
assert.match(C.gasTest('CO2', 'limewater'), /white precipitate/);
assert.match(C.gasTest('NH3', 'redLitmus'), /red litmus paper turns blue/);
assert.match(C.gasTest('Cl2', 'blueLitmus'), /turns red, then is bleached/);
assert.match(C.gasTest('SO2', 'kmno4'), /purple to colourless/);
for (const g of G) {
  if (g !== 'O2') assert.match(C.gasTest(g, 'glowing'), /does not relight/, g);
  if (g !== 'H2') assert.doesNotMatch(C.gasTest(g, 'lighted'), /pop/, g);
  if (g !== 'NH3') assert.doesNotMatch(C.gasTest(g, 'redLitmus'), /blue/, g);
  if (g !== 'SO2') assert.match(C.gasTest(g, 'kmno4'), /stays purple/, g);
  if (!['CO2', 'SO2'].includes(g)) assert.doesNotMatch(C.gasTest(g, 'limewater'), /precipitate forms/, g);
  assert.equal(C.gasTest(g, C.gasKey[g]) !== C.gasTest(G.find(x => x !== g), C.gasKey[g]), true, g);
}
assert.match(C.gasTest('O2', 'lighted'), /more brightly/);
assert.match(C.gasTest('CO2', 'lighted'), /extinguished/);
assert.match(C.gasTest('SO2', 'limewater'), /white precipitate/); // SO₂ also turns limewater milky
// No observation names a gas, so the unknown-gas mode never gives the answer away.
for (const g of G) for (const t of GT) for (const x of G) assert.ok(!C.gasTest(g, t).includes(C.gases[x].name), `${g} ${t} names ${x}`);
// Every gas has a different set of results, so the unknown is always solvable.
assert.equal(new Set(G.map(g => GT.map(t => C.gasTest(g, t)).join('|'))).size, G.length);
assert.equal(C.gasTest('N2', 'lighted'), null); assert.equal(C.gasTest('H2', 'smell'), null);

// Cations: every ion with both alkalis, a few drops and in excess.
const CAT = {
  'Cu2+': ['light blue precipitate', 'light blue precipitate, insoluble in excess', 'light blue precipitate', 'light blue precipitate, soluble in excess, giving a dark blue solution'],
  'Fe2+': ['green precipitate', 'green precipitate, insoluble in excess', 'green precipitate', 'green precipitate, insoluble in excess'],
  'Fe3+': ['red-brown precipitate', 'red-brown precipitate, insoluble in excess', 'red-brown precipitate', 'red-brown precipitate, insoluble in excess'],
  'Zn2+': ['white precipitate', 'white precipitate, soluble in excess, giving a colourless solution', 'white precipitate', 'white precipitate, soluble in excess, giving a colourless solution'],
  'Al3+': ['white precipitate', 'white precipitate, soluble in excess, giving a colourless solution', 'white precipitate', 'white precipitate, insoluble in excess'],
  'Ca2+': ['white precipitate', 'white precipitate, insoluble in excess', /^no precipitate/, /^no precipitate/],
  'NH4+': [/^no precipitate; on warming, ammonia gas is given off/, /ammonia gas is given off/, 'no precipitate', 'no precipitate'],
};
assert.deepEqual(Object.keys(C.cations).sort(), Object.keys(CAT).sort());
for (const [ion, [n0, n1, a0, a1]] of Object.entries(CAT)) {
  const chk = (got, want) => (want instanceof RegExp ? assert.match(got, want, ion) : assert.equal(got, want, ion));
  chk(C.cationTest(ion, 'NaOH', false), n0); chk(C.cationTest(ion, 'NaOH', true), n1);
  chk(C.cationTest(ion, 'NH3', false), a0); chk(C.cationTest(ion, 'NH3', true), a1);
}
// Each cation's pair of results (NaOH and NH₃ in excess) is unique; Al³⁺ and Zn²⁺ differ only with NH₃ in excess.
const sig = i => C.cationTest(i, 'NaOH', 1) + '|' + C.cationTest(i, 'NH3', 1);
assert.equal(new Set(Object.keys(CAT).map(sig)).size, 7);
assert.equal(C.cationTest('Al3+', 'NaOH', 1), C.cationTest('Zn2+', 'NaOH', 1));
assert.notEqual(C.cationTest('Al3+', 'NH3', 1), C.cationTest('Zn2+', 'NH3', 1));
assert.equal(C.cationTest('Mg2+', 'NaOH', 0), null); assert.equal(C.cationTest('Cu2+', 'KOH', 0), null);

// Anions: each test gives the positive result for its own ion only.
const A = Object.keys(C.anions);
assert.deepEqual(A.sort(), ['CO32-', 'Cl-', 'I-', 'NO3-', 'SO42-']);
assert.match(C.anionTest('CO32-', 'acid'), /^effervescence; the gas gives a white precipitate with limewater/);
assert.equal(C.anionTest('Cl-', 'ag'), 'white precipitate');
assert.equal(C.anionTest('I-', 'ag'), 'yellow precipitate');
assert.equal(C.anionTest('SO42-', 'ba'), 'white precipitate');
assert.match(C.anionTest('NO3-', 'al'), /^ammonia gas is given off/);
for (const i of A) for (const t of Object.keys(C.anionTests)) {
  const o = C.anionTest(i, t), own = C.anionKey[i] === t;
  assert.ok(o, i + t);
  if (!own) assert.ok(/no (effervescence|precipitate|ammonia)/.test(o), `${i} ${t}: ${o}`);
}
assert.match(C.anionTest('CO32-', 'ag'), /effervescence when the acid is added; no precipitate/); // acidifying removes carbonate
assert.match(C.anionTest('CO32-', 'ba'), /no precipitate$/);
assert.equal(C.anionTest('Br-', 'ag'), null);
assert.equal(new Set(A.map(i => Object.keys(C.anionTests).map(t => C.anionTest(i, t)).join('|'))).size, 5);

// Titres: largest set within 0.10 cm³ (inclusive), averaged to 2 d.p.
assert.deepEqual(C.titreAverage([23.45, 23.40, 23.50]), { mean: 23.45, used: [23.4, 23.45, 23.5] });
assert.deepEqual(C.titreAverage([24.85, 24.90, 25.10]), { mean: 24.88, used: [24.85, 24.9] }); // 24.875 rounds up
assert.deepEqual(C.titreAverage([23.40, 23.70, 23.45]), { mean: 23.43, used: [23.4, 23.45] });
assert.deepEqual(C.titreAverage([22.10, 22.20]), { mean: 22.15, used: [22.1, 22.2] }); // exactly 0.10 apart counts
assert.equal(C.titreAverage([22.10, 22.25]), null); // 0.15 apart: not concordant
assert.equal(C.titreAverage([25.00]), null); assert.equal(C.titreAverage([]), null);
assert.deepEqual(C.titreAverage([20.00, 20.10, 20.30, 20.35]).used, [20.3, 20.35]); // two pairs: the closer one
assert.deepEqual(C.titreAverage([18.00, 18.05, 18.10, 18.15]).used, [18, 18.05, 18.1]);
// Mole calculation: 0.100 mol/dm³ HCl, 20.00 cm³ titre, 25.0 cm³ NaOH → 0.0800 mol/dm³; H₂SO₄ is 1 : 2.
assert.ok(Math.abs(C.titrConc(0.1, 20, 25) - 0.08) < 1e-12);
assert.ok(Math.abs(C.titrConc(0.05, 20, 25, 2) - 0.08) < 1e-12);
assert.equal(C.titrConc(0.1, 0, 25), null);

// Salt preparation method.
assert.equal(C.saltMethod('Cu2+', 'SO42-'), 'excess');
assert.equal(C.saltMethod('Na+', 'Cl-'), 'titration');
assert.equal(C.saltMethod('NH4+', 'SO42-'), 'titration');
assert.equal(C.saltMethod('Na+', 'CO32-'), 'titration');
for (const [c, a] of [['Ba2+', 'SO42-'], ['Ag+', 'Cl-'], ['Pb2+', 'I-'], ['Ca2+', 'CO32-'], ['Pb2+', 'SO42-']]) assert.equal(C.saltMethod(c, a), 'precipitation', c + a);
assert.equal(C.saltMethod('Pb2+', 'NO3-'), 'excess'); // all nitrates are soluble

// Rate curve: acid limiting, V∞ = n(HCl)/2 × 24 000; surface area and temperature change only k.
const base = C.rateCurve({ conc: 0.2, temp: 30, size: 'large' });
assert.ok(Math.abs(base.vmax - 48) < 1e-9); assert.equal(base.v(0), 0);
assert.ok(Math.abs(C.rateCurve({ conc: 0.1 }).vmax - 24) < 1e-9);
assert.ok(C.rateCurve({ conc: 0.4 }).vmax <= 100); // fits the 100 cm³ syringe
for (let t = 0; t < 300; t += 10) assert.ok(base.v(t + 10) > base.v(t));
assert.ok(Math.abs(base.v(1e6) - 48) < 1e-6);
const pow = C.rateCurve({ size: 'powder' }), hot = C.rateCurve({ temp: 40 }), half = C.rateCurve({ conc: 0.1 });
assert.ok(pow.k > C.rateCurve({ size: 'small' }).k && C.rateCurve({ size: 'small' }).k > base.k);
assert.ok(hot.k > base.k && Math.abs(hot.k / base.k - 2) < 1e-9);
assert.equal(pow.vmax, base.vmax); assert.equal(hot.vmax, base.vmax);
assert.equal(half.k, base.k); assert.ok(half.initialRate < base.initialRate);
assert.equal(C.rateCurve({ size: 'huge' }), null); assert.equal(C.rateCurve({ conc: 0 }), null);

// Rf = spot ÷ solvent front, from the baseline.
assert.equal(C.rf(34, 80), 0.43); assert.equal(C.rf(48, 80), 0.6); assert.equal(C.rf(0, 50), 0); assert.equal(C.rf(60, 60), 1);
assert.equal(C.rf('3.6', '6.0'), 0.6);
for (const [s, f] of [[5, 0], [5, -2], [-1, 10], [12, 10], [NaN, 10]]) assert.equal(C.rf(s, f), null, `${s}/${f}`);

// The tool registers with the expected metadata, and every practical has the parts the bench needs.
const T = globalThis.TT.tools.chemlab;
assert.equal(T.name, 'Chemistry lab'); assert.equal(T.subject, 'Chemistry'); assert.equal(T.level, 'Sec 1–4'); assert.match(T.blurb, /practical/);
for (const [k, p] of Object.entries(C.practicals)) for (const f of ['grp', 'name', 'aim', 'safety']) assert.ok(p[f], k + ' ' + f), assert.ok(p.method.length >= 3 && typeof p.start === 'function', k);
