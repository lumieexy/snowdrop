// Checks for the magnetism lab: node checks/magnets.js
const assert = require('assert');
require('../app.js');
require('../tools/magnets.js');
const T = globalThis.TT, near = (a, b, tol, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} is not ${b} (±${tol})`);

// Fleming's left-hand rule (F = IL × B): field left → right, current into the page → force down. Reverse one → up; reverse both → down.
assert.equal(T.mgDir(true, false), 'Down'); assert.equal(T.mgDir(false, false), 'Up'); assert.equal(T.mgDir(true, true), 'Up'); assert.equal(T.mgDir(false, true), 'Down');
near(T.wireForce(0.5, 3, 0.1), 0.15, 1e-12);

// ---- Challenge: 300 per level, finite, the answer is exactly one of the options and passes the tool's own checker
for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = T.mgQ(lv), opts = [...new Set(q.o)];
  assert.ok(!/NaN|undefined|Infinity/.test(q.q + q.a + opts + q.why), JSON.stringify(q));
  assert.ok(opts.includes(q.a) && opts.length >= 2 && opts.filter(x => T.mgQ.check(q, x)).length === 1, JSON.stringify(q));
  if (q.wire && lv === 2) assert.equal(q.a, T.mgDir(q.wire.into, q.wire.flip));
}
// Hard, worked independently
const seen = new Set();
for (let i = 0; i < 600; i++) {
  const q = T.mgQ(3), n = (q.q.match(/\d+(\.\d+)?/g) || []).map(Number);
  if (q.wire) {
    seen.add('wire'); const base = T.mgDir(q.wire.into, q.wire.flip), other = base === 'Up' ? 'Down' : 'Up';
    const flips = /reversed and the magnet poles are swapped/.test(q.q) ? 2 : 1;
    assert.equal(q.a, flips === 2 ? base : other, q.q);
  } else if (/What is the force/.test(q.q)) { seen.add('F'); near(parseFloat(q.a), n[2] * n[1] * n[0] / 100, n[2] * n[1] * n[0] / 100 * 0.005); }  // F = BIL, L in m
  else if (/What current/.test(q.q)) { seen.add('I'); near(parseFloat(q.a), n[2] / (n[1] * n[0] / 100), 0.01); }
  else seen.add(q.q);
}
assert.ok(seen.size >= 7, [...seen].join(' | '));
// Fixed case: 12 cm, 2.5 A, 0.25 T → 0.25 × 2.5 × 0.12 = 0.075 N
near(0.25 * 2.5 * 0.12, 0.075, 1e-12);
console.log('magnets ok');

// ---- Printable worksheet maker (TT.qmakers.magnets): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.magnets.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'magnets level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'magnets level ' + lv + ': only ' + n + ' of 200 printable');
  }
}
