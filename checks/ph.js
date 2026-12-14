// Checks for the pH challenge: node checks/ph.js
const assert = require('assert');
require('../app.js');
require('../tools/ph.js');
const T = globalThis.TT, bad = /NaN|undefined|Infinity/;

assert.equal(T.phTitrate(25), 7); assert.equal(T.phEndpoint(2), 50); assert.equal(T.phColour(7).name, 'green');
for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = T.phQ(lv);
  assert.ok(!bad.test(q.q + q.a + q.o + (q.why || '')), JSON.stringify(q));
  assert.equal(q.o.filter(o => o === q.a).length, 1, JSON.stringify(q));   // exactly one button is right
  assert.equal(new Set(q.o).size, q.o.length);
}
// Hard answers worked out independently from the question text.
const H = { 'hydrochloric acid': 1, 'nitric acid': 1, 'sulfuric acid': 2 };
let n = 0;
for (let i = 0; i < 3000; i++) {
  const q = T.phQ(3); let m;
  if ((m = q.q.match(/25\.0 cm³ of ([\d.]+) mol\/dm³ (\w+ acid) is titrated with ([\d.]+)/))) { n++; assert.equal(q.a, H[m[2]] * m[1] * 25 / m[3] + ' cm³', q.q); }
  if ((m = q.q.match(/^([\d.]+) cm³ of 0\.1 mol\/dm³ \w+ hydroxide is added to 25\.0 cm³ of 0\.1 mol\/dm³ (\w+ acid)\. Is/))) {
    n++; const need = 25 * H[m[2]]; assert.equal(q.a, +m[1] < need ? 'acidic' : +m[1] > need ? 'alkaline' : 'neutral', q.q);
  }
  if ((m = q.q.match(/when (\w+) hydroxide neutralises (\w+) acid/))) assert.equal(q.a, m[1] + ' ' + { hydrochloric: 'chloride', nitric: 'nitrate', sulfuric: 'sulfate' }[m[2]]);
  if ((m = q.q.match(/pH (\d+) is diluted/))) assert.equal(q.a, +m[1] < 7 ? 'rises towards 7' : 'falls towards 7');
}
assert.ok(n > 100);
// The screen shows q.o in order, so a Hard strong-vs-weak answer must not always be the first button.
let first = 0, weak = 0;
for (let i = 0; i < 3000; i++) { const q = T.phQ(3); if (/ethanoic|ammonia/.test(q.q)) { weak++; first += q.o[0] === q.a; } }
assert.ok(weak > 200 && first < weak * 0.6, `answer first in ${first}/${weak}`);
// Fixed case: 30 cm³ of 0.1 NaOH into 25 cm³ of 0.1 HCl leaves 0.0005 mol OH⁻ in 55 cm³ → pH ≈ 11.96, violet.
assert.equal(T.phColour(T.phTitrate(30)).name, 'violet'); assert.equal(T.phColour(T.phTitrate(20)).name, 'red');
console.log('ph ok');

// ---- Printable worksheet maker (TT.qmakers.ph): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.ph.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'ph level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'ph level ' + lv + ': only ' + n + ' of 200 printable');
  }
}
