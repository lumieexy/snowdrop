// Checks for the water cycle challenge (Easy / Medium / Hard): node checks/watercycle.js
const assert = require('assert');
require('../app.js');
require('../tools/watercycle.js');
const W = globalThis.TT.wc;
const seeded = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; // mulberry32

for (const lv of [1, 2, 3]) {
  const rng = seeded(lv * 29);
  for (let i = 0; i < 300; i++) {
    const Q = W.makeQ(lv, rng);
    if (/glass|mirror/.test(Q.q)) assert.ok(!/clouds/.test(Q.why), 'explanation fits the question: ' + Q.q + ' → ' + Q.why);
    assert.doesNotMatch(JSON.stringify(Q), /NaN|undefined|Infinity/, JSON.stringify(Q));
    assert.equal(new Set(Q.opts).size, Q.opts.length, Q.q);
    assert.ok(Q.opts.length >= 3, Q.q);
    assert.equal(Q.opts.filter(o => W.ok(Q, o)).length, 1, Q.q);
  }
}
assert.equal(W.medium.length, 8);

// Hard, worked independently.
const rng = seeded(31);
for (let i = 0; i < 200; i++) {
  let Q = W.makeQ(3, rng, 0);                    // the towel with all three drying conditions, and only that one
  const good = o => /spread out/.test(o) && /in the sun/.test(o) && /windy/.test(o);
  assert.equal(Q.opts.filter(good).length, 1); assert.ok(good(Q.ans));
  Q = W.makeQ(3, rng, 1);                        // towards a gas gains heat
  const p = Q.q.match(/During (\w+)/)[1];
  assert.equal(Q.ans, ['evaporation', 'boiling', 'melting'].includes(p) ? 'It gains heat' : 'It loses heat', Q.q);
}
const taps = [];
for (let i = 0; i < 100; i++) taps.push(W.makeQ(3, rng, 3));
assert.ok(taps.some(Q => Q.ans === 'NEWater and desalinated water'));
console.log('watercycle checks passed');

// Printable worksheet questions (TT.qmakers): plain text, clean, safe pictures.
{
  const QM = globalThis.TT.qmakers["watercycle"], tag = /<\/?[a-z][^>]*>/i, bad = /NaN|undefined|Infinity/;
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
    assert.ok(n >= 160, 'watercycle level ' + lv + ': ' + n + ' printable');
  }
}
console.log('watercycle worksheet checks passed');
