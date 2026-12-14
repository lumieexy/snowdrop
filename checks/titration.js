// Checks for titration curves: node checks/titration.js
const assert = require('assert');
require('../app.js');
require('../tools/titration.js');
const T = globalThis.TT.titr;
const near = (a, b, tol, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} is not ${b} (±${tol})`);
const S = Infinity, Ka = 1.8e-5, Kb = 1.8e-5;
const mk = (Ka, Kb, flask = 'acid') => ({ ca: 0.1, cb: 0.1, vf: 25, Ka, Kb, flask });

// ---- Hand-worked pH values (0.1 mol dm⁻³, 25 cm³)
near(T.pH(0.1, S, 0, S), 1, 1e-6, 'strong acid');
near(T.pH(0, S, 0.1, S), 13, 1e-6, 'strong base');
near(T.pH(0, S, 0, S), 7, 1e-6, 'water');
near(T.at(mk(S, S), 25), 7, 1e-6, 'strong/strong eq');
near(T.at(mk(S, S), 24.9), -Math.log10(1e-5 / 0.0499), 1e-3, 'strong/strong 0.1 cm³ before');   // excess H⁺ = 1e-5 mol in 49.9 cm³: pH 3.70
near(T.at(mk(Ka, S), 0), 2.87, 0.01, 'ethanoic start');               // √(1.8e-5 × 0.1) = 1.34e-3
near(T.at(mk(Ka, S), 12.5), 4.74, 0.01, 'half-eq = pKa');             // pKa = 4.745
near(T.at(mk(Ka, S), 25), 8.72, 0.01, 'ethanoate eq');                // [OH⁻] = √(5.56e-10 × 0.05)
near(T.at(mk(S, Kb), 25), 5.28, 0.01, 'NH4+ eq');
near(T.at(mk(Ka, Kb), 25), 7.00, 0.01, 'weak/weak eq, equal K');
near(T.at(mk(S, Kb), 50), 14 - 4.745, 0.01, 'NH3/NH4+ buffer at 2Veq');
near(T.at(mk(S, Kb, 'base'), 12.5), 9.26, 0.01, 'NH3 in flask, half-eq: pH = 14 − pKb');
near(T.at(mk(S, Kb, 'base'), 0), 11.13, 0.01, 'NH3 start');
near(T.veq(mk(S, S)), 25, 1e-12); near(T.veq({ ca: 0.2, cb: 0.1, vf: 20, flask: 'acid' }), 40, 1e-12); near(T.veq({ ca: 0.2, cb: 0.1, vf: 20, flask: 'base' }), 10, 1e-12);
// pH rises monotonically as base is added
for (const k of [[S, S], [Ka, S], [S, Kb], [Ka, Kb]]) { let last = -1; for (let v = 0; v <= 50; v += 0.37) { const p = T.at(mk(...k), v); assert.ok(p > last, 'monotone'); last = p; } }

// ---- Indicator choice: the four textbook outcomes, both ways round
const fits = (Ka, Kb, k, f) => T.indicator(mk(Ka, Kb, f), k).ok;
for (const f of ['acid', 'base']) {
  assert.ok(fits(S, S, 'mo', f) && fits(S, S, 'pp', f), 'strong/strong: both ' + f);
  assert.ok(!fits(Ka, S, 'mo', f) && fits(Ka, S, 'pp', f), 'weak acid/strong base: phenolphthalein only ' + f);
  assert.ok(fits(S, Kb, 'mo', f) && !fits(S, Kb, 'pp', f), 'strong acid/weak base: methyl orange only ' + f);
  assert.ok(!fits(Ka, Kb, 'mo', f) && !fits(Ka, Kb, 'pp', f), 'weak/weak: neither ' + f);
}
assert.ok(T.indicator(mk(S, Kb), 'pp').err > 15);   // NH₃ buffer only reaches pH 9.15 with lots of excess NH₃
assert.equal(T.indicator(mk(S, Kb), 'tp').v, null);  // …and never reaches 9.9 within 3 × V(eq)
assert.ok(fits(S, S, 'btb') && fits(Ka, S, 'tp'));

// ---- Number parsing
near(T.num('1.8e-5'), 1.8e-5, 1e-20); near(T.num('1.8×10^-5'), 1.8e-5, 1e-20); near(T.num('1.8 x 10-5'), 1.8e-5, 1e-20);
near(T.num('1.8×10⁻⁵'), 1.8e-5, 1e-20); near(T.num('0.1'), 0.1, 1e-15);
assert.ok(Number.isNaN(T.num('')) && Number.isNaN(T.num('abc')) && Number.isNaN(T.num('1.2.3')));
assert.equal(T.sci(1.8e-5), '1.8 × 10⁻⁵');

// ---- Steps render without NaN for every combination
for (const k of [[S, S], [Ka, S], [S, Kb], [Ka, Kb]]) for (const f of ['acid', 'base']) T.steps(mk(...k, f)).forEach(([a, b]) => assert.ok(!/NaN|undefined|Infinity/.test(a + b), a + b));
console.log('titration ok');
