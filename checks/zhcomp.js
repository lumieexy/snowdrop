// Checks for Chinese reading comprehension: node checks/zhcomp.js
const assert = require('assert');
require('../app.js');
require('../tools/zhcomp.js');
const Z = globalThis.TT.zhComp;
const NUM = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6 };
// Every band has at least four passages, and each passage has all four question kinds.
for (const band of Z.bands) {
  const ps = Z.bank.filter(p => p.band === band);
  assert.ok(ps.length >= 4, `${band} needs 4 or more passages`);
  const kinds = new Set(ps.flatMap(p => p.qs.map(q => q.kind)));
  for (const k of ['literal', 'inference', 'vocabulary', 'reference']) assert.ok(kinds.has(k), `${band} has ${k} questions`);
}
for (const p of Z.bank) {
  assert.ok(p.passage.length >= 4 && p.passage.length <= 5, `${p.title}: 4 or 5 sentences`);
  assert.equal(p.qs.length, 4, `${p.title}: four questions`);
  for (const q of p.qs) {
    assert.equal(new Set(q.opts).size, q.opts.length, `${p.title}: distinct choices`);
    assert.ok(q.a >= 0 && q.a < q.opts.length, `${p.title}: answer index in range`);
    assert.ok(q.ev >= 0 && q.ev < p.passage.length, `${p.title}: evidence index in range`);
    const quoted = (q.q.match(/“([^”]+)”/) || [])[1];
    if (q.kind === 'vocabulary') assert.ok(p.passage[q.ev].includes(quoted), `${p.title}: “${quoted}” is in the evidence sentence`);
    if (q.kind === 'reference') {
      const n = NUM[q.q.match(/第(.)句/)[1]];
      assert.ok(p.passage[n - 1].includes(quoted), `${p.title}: 第${n}句 contains “${quoted}”`);
    }
  }
}
// The check is right only when both the answer and the sentence are right.
const p0 = Z.bank[0], q0 = p0.qs[0];
assert.ok(Z.check(q0, q0.a, q0.ev));
assert.ok(!Z.check(q0, q0.a, (q0.ev + 1) % p0.passage.length));
assert.ok(!Z.check(q0, (q0.a + 1) % q0.opts.length, q0.ev));
// Shuffled choices still mark the right answer.
let seed = 23; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (const band of Z.bands) for (let i = 0; i < 100; i++) {
  const p = Z.make(band, rnd), src = Z.bank.find(x => x.title === p.title);
  assert.equal(p.band, band, 'passage comes from the band asked for');
  p.qs.forEach((q, n) => assert.equal(q.opts[q.a], src.qs[n].opts[src.qs[n].a], 'right answer follows the shuffle'));
}
console.log('zhcomp ok');
