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

// ---------- Experimental errors ----------
const ET = C.errorTypes;
assert.deepEqual(Object.keys(ET), Object.keys(C.practicals));
for (const [k, T] of Object.entries(ET)) {
  assert.ok(T.result && T.list.length >= 3, k);
  assert.equal(new Set(T.list.map(x => x.name)).size, T.list.length, k + ' names unique');
  assert.equal(new Set(T.list.map(x => x.id)).size, T.list.length, k + ' ids unique');
  assert.equal(new Set(Object.values(T.dirs)).size, Object.keys(T.dirs).length, k + ' dirs unique');
  for (const x of T.list) {
    assert.ok(x.dir in T.dirs && x.effect && x.avoid, k + ' ' + x.id);
    if (x.sizes) assert.ok(x.sizes.length === 3 && x.unit, k + ' ' + x.id + ' sizes');
  }
  // Spot the error: every hidden error can come up; exactly one option and one direction are right; distractors never hidden.
  const pool = T.list.filter(x => x.clue);
  for (let i = 0; i < pool.length; i++) {
    const s = C.spotChallenge(k, i);
    assert.equal(s.opts.filter(o => o === s.a).length, 1, k + ' one right mistake');
    assert.equal(s.dirOpts.filter(o => o === s.dirA).length, 1, k + ' one right direction');
    assert.ok(s.clue && s.why.includes('To avoid it'), k);
  }
  for (let n = 0; n < 20; n++) { const id = C.spotChallenge(k).id; assert.ok(pool.some(x => x.id === id), k); }
}
assert.equal(C.spotChallenge('nope'), null);
assert.ok(!ET.titration.list.find(x => x.id === 'flask').clue); // the no-effect distractor is never the hidden error

// No errors = the old results, everywhere.
for (const g of G) for (const t of GT) assert.equal(C.gasTestErr(g, t, {}), C.gasTest(g, t));
for (const i of Object.keys(CAT)) for (const r of ['NaOH', 'NH3']) for (const x of [0, 1]) assert.equal(C.cationTestErr(i, r, x, {}), C.cationTest(i, r, x));
for (const i of A) for (const t of Object.keys(C.anionTests)) assert.equal(C.anionTestErr(i, t, {}), C.anionTest(i, t));
for (const t of [20.05, 23.45, 25.9]) for (let i = 0; i < 4; i++) assert.equal(C.titreWithErrors(t, {}, i), t);
assert.equal(C.rateWithErrors(base, {}), base);
assert.equal(C.massWithErrors(12.5, {}), 12.5);
assert.equal(C.spotDist(0.6, 80, 3, {}), 48);

// Titration.
const T0 = 23.45;
assert.ok(C.titreWithErrors(T0, { burette: 5 }) > T0);           // acid diluted → bigger titre
assert.ok(Math.abs(C.titreWithErrors(T0, { burette: 5 }) - T0 / 0.95) <= 0.025);
assert.ok(C.titreWithErrors(T0, { pipette: 5 }) < T0);            // less alkali → smaller titre
assert.equal(C.titreWithErrors(T0, { flask: true }), T0);         // flask rinsed with water: no effect
assert.equal(C.titreWithErrors(T0, { bubble: 0.3 }, 0), 23.75);   // air bubble: first titre only
for (let i = 1; i < 6; i++) assert.equal(C.titreWithErrors(T0, { bubble: 0.3 }, i), T0);
assert.ok(C.titreWithErrors(T0, { above: 0.2 }) < T0 && C.titreWithErrors(T0, { below: 0.2 }) > T0);
assert.ok(C.titreWithErrors(T0, { funnel: 0.2 }) < T0 && C.titreWithErrors(T0, { indicator: 0.2 }) > T0);
for (let i = 0; i < 6; i++) assert.ok(C.titreWithErrors(T0, { overshoot: 0.4 }, i) > T0);
for (const z of [0.2, 0.4, 0.6]) assert.equal(C.titreAverage([1, 2, 3, 4, 5].map(i => C.titreWithErrors(T0, { scatter: z }, i))), null, 'scatter ' + z);
const sc = [1, 2, 3, 4].map(i => C.titreWithErrors(T0, { scatter: 0.2 }, i)); // scattered titres are not concordant
assert.ok(sc.some(t => t > T0) && sc.some(t => t < T0));
// Reading errors and end-point errors split cleanly and add up to the whole.
const both = { burette: 5, bubble: 0.3, funnel: 0.1 };
assert.equal(C.titreWithErrors(T0, both, 0, 'read'), C.titreWithErrors(T0, { bubble: 0.3, funnel: 0.1 }, 0));
assert.equal(C.titreWithErrors(T0, both, 0, 'ep'), C.titreWithErrors(T0, { burette: 5 }, 0));
for (const x of ET.titration.list) assert.equal(Math.round(C.titreWithErrors(T0, { [x.id]: x.sizes ? x.sizes[1] : true }, 1) * 100) % 5, 0, x.id); // still to 0.05

// Rates: leaks and late bungs lower the final volume; late timing and warming raise readings, final unchanged.
const leak = C.rateWithErrors(base, { leak: 10 }), bung = C.rateWithErrors(base, { bung: 10 });
assert.ok(leak.vmax < base.vmax && leak.v(1e6) < base.v(1e6) && Math.abs(leak.v(1e6) - 0.9 * 48) < 1e-6);
for (let t = 30; t <= 300; t += 30) assert.ok(leak.v(t) < base.v(t) && leak.v(t + 30) >= leak.v(t));
assert.equal(bung.v(5), 0); assert.ok(bung.v(300) < base.v(300) && bung.vmax < base.vmax);
const late = C.rateWithErrors(base, { late: 10 });
assert.ok(late.v(0) > 0 && late.v(30) > base.v(30)); assert.ok(Math.abs(late.v(1e6) - 48) < 1e-6);
const warm = C.rateWithErrors(base, { temp: 6 });
assert.ok(warm.v(60) > base.v(60) && Math.abs(warm.v(1e6) - 48) < 1e-6 && Math.abs(warm.v(1) - base.v(1)) < 0.05);
const stick = C.rateWithErrors(base, { sticks: 8 });
for (let t = 0; t <= 300; t += 7) { assert.equal(stick.v(t) % 8, 0); assert.ok(stick.v(t) <= base.v(t) + 1e-9); }
const wob = C.rateWithErrors(base, { mixed: 4 }, 2);
assert.equal(wob.v(0), 0); assert.equal(wob.v(77), wob.v(77)); // pure in t (no flicker)
assert.ok([30, 60, 90, 120, 150].some(t => Math.abs(wob.v(t) - base.v(t)) > 0.5));

// Salts: mass direction for each error.
assert.ok(C.massWithErrors(12.5, { noExcess: 25 }) < 12.5 && C.massWithErrors(12.5, { losses: 20 }) < 12.5);
assert.equal(C.massWithErrors(12.5, { dryness: true }), 8); // 250 → 160 g/mol
assert.equal(C.massWithErrors(12.5, { wet: 1 }), 13.5); assert.equal(C.massWithErrors(2.91, { noWash: 0.2 }), 3.11);
for (const k of ['salt', 'precip']) for (const x of ET[k].list) {
  const m = C.massWithErrors(10, { [x.id]: x.sizes ? x.sizes[1] : true });
  assert.ok(x.dir === 'high' ? m > 10 : m < 10, k + ' ' + x.id);
}

// Gas and ion tests.
for (const g of G) for (const t of ['redLitmus', 'blueLitmus']) assert.match(C.gasTestErr(g, t, { dryLitmus: true }), /^no change/); // dry litmus: no change
assert.equal(C.gasTestErr('NH3', 'limewater', { dryLitmus: true }), C.gasTest('NH3', 'limewater'));
assert.doesNotMatch(C.gasTestErr('H2', 'lighted', { splint: true }), /pop/);
assert.equal(C.gasTestErr('O2', 'glowing', { splint: true }), C.gasTest('O2', 'glowing'));
for (const g of G) for (const t of GT) assert.equal(C.gasTestErr(g, t, { bigTube: true }), C.gasTest(g, t)); // distractor
assert.equal(C.cationTestErr('Zn2+', 'NaOH', 1, { little: true }), 'white precipitate, insoluble in excess');
assert.equal(C.cationTestErr('Cu2+', 'NH3', 1, { little: true }), 'light blue precipitate, insoluble in excess');
assert.equal(C.cationTestErr('Fe3+', 'NaOH', 1, { little: true }), C.cationTest('Fe3+', 'NaOH', 1));
assert.match(C.cationTestErr('NH4+', 'NaOH', 0, { notWarm: true }), /no ammonia/);
assert.match(C.cationTestErr('Ca2+', 'NH3', 0, { contaminated: true }), /^a slight white precipitate/);
assert.match(C.anionTestErr('NO3-', 'ag', { contaminated: true }), /slight white precipitate/);
assert.equal(C.anionTestErr('I-', 'ag', { contaminated: true }), 'yellow precipitate');
assert.match(C.anionTestErr('NO3-', 'al', { notWarm: true }), /^no ammonia/);
assert.match(C.anionTestErr('NO3-', 'al', { dryLitmus: true }), /stays red/);

// Chromatography: solvent above the baseline loses the spots; no lid makes the front, and spots, uneven.
for (const r of [0.2, 0.4, 0.6, 0.85]) for (let l = 0; l < 5; l++) assert.equal(C.spotDist(r, 80, l, { above: true }), null);
assert.equal(C.spotDist(0.6, 80, 0, { lid: 12 }), 48); assert.equal(C.spotDist(0.6, 80, 4, { lid: 12 }), 41);
assert.equal(C.spotDist(0.6, 80, 2, { ink: true, noFront: true }), 48);

// ---- Challenge levels: Easy and Hard questions from C.makeQ; Medium is each practical's own quiz() (needs the UI api).
{
  const bad = /NaN|undefined|Infinity|null/;
  for (const k of ['gas', 'cation', 'anion', 'titration', 'salt', 'precip', 'rate', 'chroma']) for (const lv of [1, 3]) for (let i = 0; i < 300; i++) {
    const q = C.makeQ(k, lv);
    assert.ok(!bad.test(q.q + q.a + q.opts + q.why), k + lv + JSON.stringify(q));
    assert.equal(q.opts.filter(o => o === q.a).length, 1, k + lv + JSON.stringify(q)); assert.ok(new Set(q.opts).size >= 2);
    assert.ok(!/kmno|\(ii|\(iii/.test(q.q), "formula lower-cased: " + q.q);
    assert.ok(!/How is the \w+s\b|How is .* and /.test(q.q), "is + plural: " + q.q);
  }
  // Hard answers worked out independently.
  let n = 0;
  for (let i = 0; i < 4000; i++) {
    const k = ['titration', 'salt', 'precip', 'rate', 'chroma', 'gas'][i % 6], q = C.makeQ(k, 3); let m;
    if ((m = q.q.match(/with ([\d.]+) mol\/dm³ (hydrochloric|sulfuric) acid\. Titres: ([\d., ]+) cm³/))) {
      const t = m[3].split(', ').map(Number).sort((a, b) => a - b), mean = (t[0] + t[1]) / 2;   // built so the two smallest are concordant
      const c = +m[1] * mean / 1000 * (m[2] === 'sulfuric' ? 2 : 1) / 0.025; n++;
      assert.ok(Math.abs(parseFloat(q.a) - c) / c < 0.006, q.q + ' ' + q.a + ' ' + c);
    }
    if ((m = q.q.match(/^Excess CuO is added to (\d+) cm³ of ([\d.]+) mol\/dm³ H₂SO₄\. What is the maximum/))) { n++; assert.ok(Math.abs(parseFloat(q.a) - m[1] * m[2] / 1000 * 250) < 1e-9 + 0.005 * m[1] * m[2] / 4); }
    if ((m = q.q.match(/^Excess BaCl₂\(aq\) is added to (\d+) cm³ of ([\d.]+)/))) { n++; const w = m[1] * m[2] / 1000 * 233; assert.ok(Math.abs(parseFloat(q.a) - w) / w < 0.006); }
    if ((m = q.q.match(/react with (\d+) cm³ of ([\d.]+) mol\/dm³ HCl/))) { n++; const w = m[1] * m[2] / 1000 / 2 * 24000; assert.ok(Math.abs(parseFloat(q.a) - w) / w < 0.006, q.q + q.a); }
    if ((m = q.q.match(/^A dye has Rf ([\d.]+)\. The solvent front moved (\d+) mm/))) assert.equal(parseFloat(q.a), Math.round(m[1] * m[2]));
    if ((m = q.q.match(/^A spot moved (\d+) mm and has Rf ([\d.]+)\./))) assert.equal(parseFloat(q.a), Math.round(m[1] / m[2]));
  }
  assert.ok(n > 300);
  // Fixed cases.
  assert.equal(C.rateCurve({ conc: 0.5, vol: 20 }).vmax, 120);
  assert.equal(C.titrConc(0.1, 20, 25, 2), 0.16);
  // Two-test gas deduction: SO₂ is the only gas that turns limewater milky and decolourises KMnO₄.
  assert.deepEqual(Object.keys(C.gases).filter(g => C.gasTest(g, 'limewater') === C.gasTest('SO2', 'limewater') && C.gasTest(g, 'kmno4') === C.gasTest('SO2', 'kmno4')), ['SO2']);
}
console.log('chemlab challenge ok');

// ---- Printable worksheet maker (TT.qmakers.chemlab): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.chemlab.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'chemlab level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'chemlab level ' + lv + ': only ' + n + ' of 200 printable');
  }
}
