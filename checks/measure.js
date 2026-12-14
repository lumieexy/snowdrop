// Checks for reading scales' Easy / Medium / Hard challenges: node checks/measure.js
const assert = require('assert');
require('../app.js');
require('../tools/measure.js');
const ms = globalThis.TT.ms, K = ms.kinds, H = ms.hardQ;
const bad = /NaN|undefined|Infinity/;
const base = k => k === 'ruler' ? 'mm' : K[k].base;

for (const k of Object.keys(K)) for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = ms.makeQ(k, lv), s = JSON.stringify(q), sc = K[k].sc[q.si];
  assert.ok(sc && !bad.test(q.t + q.key + (q.why || '')), s);
  assert.ok(ms.checkQ(k, q, q.key, base(k)).ok, 'key rejected: ' + s);
  assert.ok(!ms.checkQ(k, q, String(q.ans + 1000), base(k)).ok, s);
  // The reading sits on a small mark inside the scale (the ruler counts from its start).
  const at = k === 'ruler' ? q.start + q.v : q.v;
  assert.ok(at > sc.min && at < sc.max && Math.abs((at - sc.min) / sc.minor - Math.round((at - sc.min) / sc.minor)) < 1e-9, s);
  if (lv < 3) assert.equal(q.ans, q.v);
  if (lv !== 2) assert.ok(q.ans > 0, 'no negatives at Easy/Hard: ' + s);
}
for (const k of Object.keys(K)) { const ks = new Set(); for (let i = 0; i < 200; i++) ks.add(ms.makeQ(k, 3).kind); assert.equal(ks.size, ms.hard[k].length, k); }
// Hard, worked by hand.
assert.ok(ms.checkQ('ruler', H.offset(23, 47), '4.7', 'cm').ok);           // 7 cm − 2.3 cm
assert.ok(ms.checkQ('ruler', H.longer(84, 35), '49', 'mm').ok && ms.checkQ('ruler', H.longer(84, 35), '4.9', 'cm').ok);
assert.ok(ms.checkQ('scale', H.times(0, 340, 4), '1.36', 'kg').ok);                                    // 4 × 340 g
assert.ok(ms.checkQ('cyl', H.more(3, 650, 1000), '350', 'ml').ok);
assert.ok(ms.checkQ('cyl', H.pour(1, 190, 50), '140', 'ml').ok);
assert.ok(ms.checkQ('thermo', H.rise(0, 26, 13), '39', '°C').ok && !ms.checkQ('thermo', H.rise(0, 26, 13), '13', '°C').ok);
assert.ok(ms.checkQ('scale', H.read('scale', 4, 3750), '3750', 'g').ok);
// Printable worksheet questions: TT.qmakers.measure gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.measure.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `measure printable questions at level ${lv}: ${n}/200`);
}
console.log('measure ok');
