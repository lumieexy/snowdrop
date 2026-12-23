// Checks for the photosynthesis lab challenge (Easy / Medium / Hard): node checks/photosynthesis.js
const assert = require('assert');
require('../app.js');
require('../tools/photosynthesis.js');
const T = globalThis.TT, P = T.pz;
const seeded = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; // mulberry32

for (const lv of [1, 2, 3]) {
  const rng = seeded(lv * 19);
  for (let i = 0; i < 300; i++) {
    const Q = P.makeQ(lv, rng);
    assert.doesNotMatch(JSON.stringify(Q), /NaN|undefined|Infinity/, JSON.stringify(Q));
    assert.ok(!/[^\d.]1 bubbles/.test(JSON.stringify(Q)), '1 bubble, not 1 bubbles: ' + Q.q);
    assert.equal(new Set(Q.opts).size, Q.opts.length, Q.q);
    assert.ok(Q.opts.length >= 3, Q.q);
    assert.equal(Q.opts.filter(o => P.ok(Q, o)).length, 1, Q.q);
  }
}
assert.equal(P.medium.length, 5);

// Hard, worked by hand.
const rng = seeded(23);
for (let i = 0; i < 200; i++) {
  let Q = P.makeQ(3, rng, 0);                    // inverse square: new = N × (a/b)²
  const [, N, a, b] = Q.q.match(/gives (\d+) bubbles .* lamp (\d+) cm away.* moved to (\d+) cm/).map(Number);
  assert.equal(parseFloat(Q.ans), +(N * (a / b) ** 2).toFixed(1), Q.q);
  Q = P.makeQ(3, rng, 1);                        // the factor whose increase raised the rate
  const up = Q.q.match(/rises when ([^;.]+)/)[1];
  assert.equal(Q.ans, /lamp/.test(up) ? 'Light intensity' : /hydrogencarbonate/.test(up) ? 'Carbon dioxide concentration' : 'Temperature', Q.q);
  Q = P.makeQ(3, rng, 3);                        // 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂
  const [, n, g, s] = Q.q.match(/(\d+) molecules of ([a-z ]+?)\. How many molecules of ([a-z ]+?) (?:are|is) /), per = { 'carbon dioxide': 6, water: 6, oxygen: 6, glucose: 1 };
  assert.equal(+Q.ans, +n / per[g] * per[s], Q.q);
}
assert.equal(P.makeQ(3, (x => () => x.shift())([0.1, 0.99]), 0).ans, '3.8 bubbles per minute');   // 10 → 25 cm, N = 24: 24 × (10/25)² = 3.84
console.log('photosynthesis checks passed');

// Printable worksheet questions (TT.qmakers): plain text, clean, safe pictures.
{
  const QM = globalThis.TT.qmakers["photosynthesis"], tag = /<\/?[a-z][^>]*>/i, bad = /NaN|undefined|Infinity/;
  for (const lv of [1, 2, 3]) {
    let n = 0;
    for (let i = 0; i < 200; i++) {
      const p = QM.make(lv); if (!p) continue; n++;
      const s = JSON.stringify(p);
      assert.ok(typeof p.q === 'string' && p.q.trim() && typeof p.a === 'string' && p.a.trim(), s);
      assert.ok(!bad.test(p.q + p.a + (p.choices || []).join()) && !tag.test(p.q) && !tag.test(p.a), s);
      if (p.choices) assert.ok(p.choices.includes(p.a), s);
      if (p.svg) assert.ok(p.svg.startsWith('<svg') && /viewBox=/.test(p.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(p.svg), s);
    }
    assert.ok(n >= 160, 'photosynthesis level ' + lv + ': ' + n + ' printable');
  }
}
console.log('photosynthesis worksheet checks passed');

// One optimum at 30 °C: the rate falls above 30 °C on the whole slider range, and 35 °C is slower than 25 °C (10 cm, 1%).
{ const r = t => T.photoRate(10, 1, t).rate; assert.ok(r(35) < r(25), "35 °C is slower than 25 °C"); for (let t = 31; t <= 60; t++) assert.ok(r(t) <= r(t - 1) + 1e-9, "rate falls above 30 °C at " + t); }
