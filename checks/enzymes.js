// Checks for the enzyme lab challenge (Easy / Medium / Hard): node checks/enzymes.js
const assert = require('assert');
require('../app.js');
require('../tools/enzymes.js');
const Z = globalThis.TT.enz;
const seeded = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; // mulberry32

// Every level: 300 questions, clean text, distinct options, exactly one accepted.
for (const lv of [1, 2, 3]) {
  const rng = seeded(lv * 7);
  for (let i = 0; i < 300; i++) {
    const Q = Z.makeQ(lv, rng);
    assert.doesNotMatch(JSON.stringify(Q), /NaN|undefined|Infinity/, JSON.stringify(Q));
    assert.equal(new Set(Q.opts).size, Q.opts.length, Q.q);
    assert.ok(Q.opts.length >= 3, Q.q);
    assert.equal(Q.opts.filter(o => Z.ok(Q, o)).length, 1, Q.q);
    assert.ok(Z.ok(Q, Q.ans));
  }
}
// Medium is the original six questions.
assert.equal(Z.medium.length, 6);

// Hard temperature kind, worked independently from the numbers in the question.
const rng = seeded(99);
for (let i = 0; i < 100; i++) {
  const Q = Z.makeQ(3, rng, 0), [, gT, given, wT] = Q.q.match(/At (\d+) °C the enzyme makes ([\d.]+) cm³ .* at (\d+) °C/).map(Number);
  assert.equal(Q.ans, +(given * 2 ** ((wT - gT) / 10)).toFixed(2) + ' cm³/min', Q.q);
}
// Fixed cases: 17 °C → 37 °C is two lots of 10 °C, so ×4; boiled amylase leaves starch (blue-black with iodine).
const seq = a => () => a.shift();
let Q = Z.makeQ(3, seq([0.4, 0.2, 0.4]), 0);  // n = 2, up, r = 2.5
assert.match(Q.q, /At 17 °C the enzyme makes 2.5 cm³/); assert.equal(Q.ans, '10 cm³/min');
Q = Z.makeQ(3, seq([0.5, 0.2]), 1);            // boiled tube, iodine
assert.match(Q.q, /boiled/); assert.equal(Q.ans, 'Blue-black');
Q = Z.makeQ(3, seq([0.1, 0.9]), 1);            // active amylase, Benedict's
assert.equal(Q.ans, 'Brick-red precipitate');
console.log('enzymes checks passed');

// Printable worksheet questions (TT.qmakers): plain text, clean, safe pictures.
{
  const QM = globalThis.TT.qmakers["enzymes"], tag = /<\/?[a-z][^>]*>/i, bad = /NaN|undefined|Infinity/;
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
    assert.ok(n >= 160, 'enzymes level ' + lv + ': ' + n + ' printable');
  }
}
console.log('enzymes worksheet checks passed');
