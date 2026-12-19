// Checks for Fair test trainer: node checks/fairtest.js
const assert = require('assert');
require('../app.js');
require('../tools/fairtest.js');
const F = globalThis.TT.fairTest;
let seed = 41; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// Experiments: the changed, measured and kept-the-same variables are three different things.
assert.ok(F.BANK.length >= 8, 'at least 8 experiments');
for (const s of F.BANK) {
  assert.equal(new Set([s.changed, s.measured, ...s.same]).size, 2 + s.same.length, s.q);
  assert.ok(s.same.length >= 2, s.q);
}
// Pick a role: the right role is marked right, and the three choices are different.
for (let i = 0; i < 300; i++) {
  const q = F.make(rnd);
  assert.equal(new Set(q.options).size, 3, q.q);
  assert.ok(F.check(q, q.answer) && !F.check(q, (q.answer + 1) % 3), q.q);
}
// Sort: every variable has a role, and only the right roles pass.
for (let i = 0; i < 300; i++) {
  const q = F.makeSort(rnd);
  assert.equal(q.items.filter(x => x.role === 'changed').length, 1, 'one changed');
  assert.equal(q.items.filter(x => x.role === 'measured').length, 1, 'one measured');
  assert.ok(F.checkSort(q, q.items.map(x => x.role)), q.q);
  const wrong = q.items.map(x => x.role); wrong[0] = wrong[0] === 'same' ? 'changed' : 'same';
  assert.ok(!F.checkSort(q, wrong), 'a wrong box fails');
}
// Spot the unfair test: a fair test changes one feature between its two pots; the unfair one changes two or more.
for (const s of F.SPOT) {
  assert.equal(F.diffs(s.fair), 1, `${s.q}: fair test changes one thing`);
  assert.ok(F.diffs(s.unfair) >= 2, `${s.q}: unfair test changes more than one thing`);
}
for (let i = 0; i < 300; i++) {
  const q = F.makeSpot(rnd);
  assert.equal(q.tests.length, 2, 'two tests');
  assert.ok(F.check(q, q.answer) && !F.check(q, (q.answer + 1) % 2), q.q);
  assert.ok(F.diffs(q.tests[q.answer].pots) >= 2, 'the chosen test is the unfair one');
  assert.ok(F.diffs(q.tests[1 - q.answer].pots) === 1, 'the other test is fair');
}
console.log('fairtest ok');
