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

// ---- Challenge: sound questions at every level, accepted by the tool's own checker
const lv3 = [], bad = /NaN|undefined|Infinity/;
for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = T.makeQ(lv); if (lv === 3) lv3.push(q);
  assert.ok(!bad.test(q.q + q.a + q.why) && isFinite(q.a), JSON.stringify(q));
  const shown = q.rel ? T.sci(q.a) : String(+q.a.toFixed(2));
  assert.ok(T.ok(q, shown) && T.ok(q, String(q.a)) && !T.ok(q, String(q.a * 1.2 + 0.5)) && !T.ok(q, ''), q.q + ' ' + shown);
  if (!q.unit) assert.ok(q.a >= 0 && q.a < 14, q.q);
}
// Hard answers worked out independently (Henderson–Hasselbalch and Kw), and close to the tool's exact curve where they should be.
const pn = x => +x.replace(' × 10', 'e').replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+$/, e => [...e].map(c => c === '⁻' ? '-' : '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join(''));
let hn = 0;
for (const q of lv3) { let m;
  if ((m = q.q.match(/HA \(Ka = (.+?)\) has ([\d.]+) cm³ of ([\d.]+) mol dm⁻³ NaOH added/))) {
    hn++; const Ka = pn(m[1]), nA = m[3] * m[2] / 1000, a = -Math.log10(Ka) + Math.log10(nA / (0.0025 - nA)); assert.ok(Math.abs(q.a - a) < 1e-9);
    assert.ok(Math.abs(T.at({ ca: 0.1, Ka, cb: +m[3], Kb: Infinity, vf: 25, flask: 'acid' }, +m[2]) - a) < 0.05, q.q);   // the exact curve agrees
  }
  if ((m = q.q.match(/HCl has ([\d.]+) cm³ of ([\d.]+) mol dm⁻³ NaOH added/))) { hn++; const ex = m[2] * m[1] / 1000 - 0.0025; assert.ok(Math.abs(q.a - (14 + Math.log10(ex / ((25 + +m[1]) / 1000)))) < 1e-9); }
  if ((m = q.q.match(/A ([\d.]+) mol dm⁻³ solution of a weak acid HA has pH ([\d.]*\d)/))) { hn++; assert.ok(Math.abs(q.a / (10 ** (-2 * m[2]) / m[1]) - 1) < 1e-9); }
}
assert.ok(hn > 100);
// Fixed cases by hand: pH of 0.05 M NaOH = 12.70; 25 cm³ 0.1 M HA (Ka 1.8e-5) + 10 cm³ 0.1 M NaOH → pH = 4.74 + lg(1/1.5) = 4.57.
assert.ok(Math.abs(14 + Math.log10(0.05) - 12.70) < 0.005); assert.ok(Math.abs(-Math.log10(1.8e-5) + Math.log10(0.001 / 0.0015) - 4.57) < 0.005);
console.log('titration ok');

// ---- Printable worksheet maker (TT.qmakers.titration): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.titration.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'titration level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'titration level ' + lv + ': only ' + n + ' of 200 printable');
  }
}
