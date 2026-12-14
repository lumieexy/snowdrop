// Checks for the particles challenge: node checks/particles.js
const assert = require('assert');
require('../app.js');
require('../tools/particles.js');
const T = globalThis.TT, bad = /NaN|undefined|Infinity/;

assert.equal(T.paState(50), 'liquid'); assert.equal(T.paPressure(50, 25), 200);
for (const lv of [1, 2, 3]) for (const mode of ['states', 'water', 'curve', 'press', 'diff']) for (let i = 0; i < 300; i++) {
  const q = T.paQ(lv, mode);
  assert.ok(!bad.test(q.q + q.a + q.o + (q.why || '')), JSON.stringify(q));
  assert.equal(q.o.filter(o => o === q.a).length, 1, JSON.stringify(q)); assert.equal(new Set(q.o).size, q.o.length);
}
// Hard answers worked out independently from the question text.
let n = 0;
for (let i = 0; i < 2000; i++) {
  const q = T.paQ(3, 'states'); let m;
  if ((m = q.q.match(/melting point (-?\d+) °C and boiling point (-?\d+) °C\. What state is it at (-?\d+) °C/))) { n++; const [mp, bp, t] = m.slice(1).map(Number); assert.equal(q.a, t < mp ? 'solid' : t < bp ? 'liquid' : 'gas', q.q); }
  if (/diffuses (fastest|slowest)/.test(q.q)) { n++; const M = q.o.map(o => +o.match(/Mr ([\d.]+)/)[1]), want = /fastest/.test(q.q) ? Math.min(...M) : Math.max(...M); assert.equal(+q.a.match(/Mr ([\d.]+)/)[1], want); }
  if (/white solid ring/.test(q.q)) assert.ok(/nearer the hydrogen/.test(q.a));
}
assert.ok(n > 500);
// The screen shows q.o in order, so a Hard "why" answer must not always be the first button.
let first = 0, whys = 0;
for (let i = 0; i < 2000; i++) { const q = T.paQ(3, 'states'); if (/^(Why|A sealed|A gas syringe)/.test(q.q)) { whys++; first += q.o[0] === q.a; } }
assert.ok(whys > 200 && first < whys * 0.6, `answer first in ${first}/${whys}`);
assert.ok(T.paRing(17, 36.5) > 0.5);   // ring is past the middle, measured from the ammonia end
const merc = { mp: -39, bp: 357 }; assert.equal(T.paState(25, merc.mp, merc.bp), 'liquid'); assert.equal(T.paState(400, merc.mp, merc.bp), 'gas');
console.log('particles ok');

// ---- Printable worksheet maker (TT.qmakers.particles): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.particles.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'particles level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'particles level ' + lv + ': only ' + n + ' of 200 printable');
  }
}
