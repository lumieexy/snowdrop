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
// Sec 1: eight processes, Forest or Paved, and the water budget (node checks/watercycle.js).
{
  const Q1 = globalThis.TT.wcs, S1 = Object.keys(Q1.S1);
  assert.equal(S1.length, 8, 'eight processes');
  assert.equal(new Set(S1.map(k => Q1.SHORT[k])).size, 8, 'eight different names');
  // Paved: less of the ground processes, more and faster surface runoff; forest is the reverse.
  for (const k of ['transpiration', 'infiltration', 'percolation', 'groundwater']) {
    assert.ok(Q1.amount(k, true) > Q1.amount(k, false), k + ' is less when paved');
  }
  assert.ok(Q1.amount('runoff', false) > Q1.amount('runoff', true), 'runoff is more when paved');
  // Every path stays inside the picture (520 by 340).
  for (const k of S1) for (const pts of Q1.S1[k].paths) for (const [x, y] of pts) {
    assert.ok(x >= 0 && x <= 520 && y >= 0 && y <= 340, k + ' path inside the picture');
  }
  assert.deepStrictEqual(Q1.along([[0, 0], [10, 0]], 0.5), [5, 0]);
  assert.deepStrictEqual(Q1.along([[0, 0], [10, 0], [10, 10]], 1), [10, 10]);
  for (const lv of [1, 2, 3]) {
    const rng = seeded(lv * 67);
    for (let i = 0; i < 500; i++) {
      const Q = Q1.makeQ(lv, rng);
      assert.doesNotMatch(JSON.stringify(Q), /NaN|undefined|Infinity/, JSON.stringify(Q));
      assert.equal(new Set(Q.opts).size, Q.opts.length, Q.q);
      assert.ok(Q.opts.length >= 3 && Q.opts.length <= 4, Q.q);
      assert.equal(Q.opts.filter(o => Q1.ok(Q, o)).length, 1, 'one right answer: ' + Q.q);
      if (lv === 3) {
        // The sign of the answer must match the sum: surplus when the net change is positive, deficit when negative.
        const net = Number(Q.why.match(/= (-?\d+) mm\./)[1]);
        assert.equal(/surplus/.test(Q.ans), net > 0, Q.ans + ' vs net ' + net);
        assert.notEqual(net, 0);
      }
    }
  }
}
console.log('watercycle Sec 1 checks passed');
