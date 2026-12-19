// Checks for Comprehension with evidence: node checks/comprehension.js
const assert = require('assert');
require('../app.js');
require('../tools/comprehension.js');
const C = globalThis.TT.comprehension;
const KINDS = ['literal', 'inference', 'vocabulary', 'reference'];
// Four passages per band, each with four questions, and every band has all four kinds.
for (const band of C.bands) {
  const ps = C.bank.filter(p => p.band === band);
  assert.ok(ps.length >= 4, `${band} needs 4 or more passages`);
  for (const k of KINDS) assert.ok(ps.some(p => p.qs.some(q => q.kind === k)), `${band} has ${k} questions`);
}
for (const p of C.bank) {
  assert.ok(p.text.length >= 5, `${p.title}: 5 or more sentences`);
  assert.equal(p.qs.length, 4, `${p.title}: four questions`);
  for (const q of p.qs) {
    assert.equal(new Set(q.opts).size, q.opts.length, `${p.title}: distinct choices`);
    assert.ok(q.a >= 0 && q.a < q.opts.length, `${p.title}: answer index in range`);
    assert.ok(q.ev >= 0 && q.ev < p.text.length, `${p.title}: evidence index in range`);
    const quoted = [...q.q.matchAll(/"([^"]+)"/g)].map(m => m[1]);
    // Every "sentence N" in a question names a real sentence that contains the quoted words.
    const n = q.q.match(/sentence (\d+)/);
    if (n) {
      const s = p.text[+n[1] - 1];
      assert.ok(s !== undefined, `${p.title}: sentence ${n[1]} exists`);
      for (const w of quoted) assert.ok(s.toLowerCase().includes(w.toLowerCase()), `${p.title}: sentence ${n[1]} contains "${w}"`);
    }
    if (q.kind === 'vocabulary') assert.ok(p.text[q.ev].toLowerCase().includes(quoted[0].toLowerCase()), `${p.title}: "${quoted[0]}" is in the evidence sentence`);
  }
}
// Both steps must be right: the answer and the tapped sentence.
const p0 = C.bank[0], q0 = p0.qs[0];
assert.ok(C.check(q0, q0.a, q0.ev));
assert.ok(!C.check(q0, q0.a, (q0.ev + 1) % p0.text.length));
assert.ok(!C.check(q0, (q0.a + 1) % q0.opts.length, q0.ev));
// make() returns a passage from the band asked for.
for (const band of C.bands) for (let i = 0; i < 50; i++) assert.equal(C.make(band).band, band);
console.log('comprehension ok');
