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
