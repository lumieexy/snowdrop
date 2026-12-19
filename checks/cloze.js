// Checks for Cloze passages: node checks/cloze.js
const assert = require('assert');
require('../app.js');
require('../tools/cloze.js');
const C = globalThis.TT.cloze;
// Each band has at least 3 passages and both grammar and vocabulary gaps.
for (const band of C.bands) {
  const ps = C.bank.filter(p => p.band === band);
  assert.ok(ps.length >= 3, `${band} needs 3 or more passages`);
  const kinds = new Set(ps.flatMap(p => p.blanks.map(b => b.kind)));
  assert.ok(kinds.has('grammar') && kinds.has('vocabulary'), `${band} has grammar and vocabulary gaps`);
}
for (const p of C.bank) {
  const used = p.text.join(' ').match(/\[\d\]/g) || [];
  assert.equal(used.length, p.blanks.length, 'every blank has a choice set');
  p.blanks.forEach(b => assert.equal(new Set(b.opts).size, b.opts.length, 'choices differ'));
  assert.ok(C.check(p, p.blanks.map(b => b.a)), 'right picks pass');
  assert.ok(!C.check(p, p.blanks.map((b, n) => n === 0 ? (b.a + 1) % b.opts.length : b.a)), 'a wrong pick fails');
  assert.deepEqual(C.gaps(p, p.blanks.map(b => b.a)), p.blanks.map(() => true), 'every right gap is marked');
}
console.log('cloze ok');
// Shuffled choices: the right answer is still marked correctly, wherever it lands.
let seed2 = 17; const rnd2 = () => (seed2 = (seed2 * 16807) % 2147483647) / 2147483647;
for (const band of C.bands) for (let i = 0; i < 200; i++) {
  const p = C.make(band, rnd2), src = C.bank.find(x => x.text === p.text);
  p.blanks.forEach((b, n) => assert.equal(b.opts[b.a], src.blanks[n].opts[src.blanks[n].a], 'right choice follows the shuffle'));
  assert.ok(C.check(p, p.blanks.map(b => b.a)), 'shuffled right picks pass');
  assert.equal(C.make(band, rnd2).band, band, 'passage comes from the band asked for');
}
// Over repeated shuffles the right choice moves to different places.
const moved = Array.from({ length: 50 }, (_, k) => C.make('P3–P4', () => ((k * 37) % 100) / 100).blanks[0].a);
assert.ok(new Set(moved).size > 1, 'the right choice moves');
// A gap left unpicked does not pass.
assert.ok(!C.check(C.make('P3–P4', rnd2), [-1, -1, -1]));
console.log('cloze shuffle ok');
