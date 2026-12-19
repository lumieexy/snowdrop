// Checks for Spot the mistake: node checks/spotmistake.js
const assert = require('assert');
require('../app.js');
require('../tools/spotmistake.js');
const S = globalThis.TT.spotMistake;
// Independent values for each maths item: the correct final value, worked out here, not copied from the text.
const expected = {
  'Work out 25% of 80, then add it to 80.': 100,
  'Work out 3 × (4 + 2).': 18,
  'Work out 2/3 of 15.': 10,
  'Work out 1/2 + 1/3.': 5 / 6,
  'Work out 0.2 × 0.3.': 0.06,
  'Find the area of a triangle with base 6 cm and height 4 cm.': 12,
  'Solve 2(x − 3) = 10.': 8,
  'Work out the angle C in a triangle with angles 50° and 60°.': 70,
  'Find the hypotenuse of a right-angled triangle with sides 3 cm and 4 cm.': 5
};
for (const subj of S.SUBJECTS) {
  const n = S.BANK.filter(q => q.subject === subj).length;
  assert.ok(n >= 8, `${subj} needs at least 8 questions, has ${n}`);
  for (const lvl of S.LEVELS) assert.ok(S.pool(subj, lvl).length >= 2, `${subj} ${lvl}`);
}
for (const q of S.BANK) {
  assert.ok(q.steps.length >= 2, q.q);
  assert.ok(Number.isInteger(q.wrong) && q.wrong >= 0 && q.wrong < q.steps.length, q.q);
  assert.ok(q.why.length > 25, q.q);
  assert.ok(S.check(q, q.wrong) && !S.check(q, (q.wrong + 1) % q.steps.length), q.q);
  if (q.right) {
    const r = S.evalMaths(q.right), b = S.evalMaths(q.bad);
    assert.ok(Math.abs(r - expected[q.q]) < 1e-9, `${q.q}: right works out to ${r}`);
    assert.ok(Math.abs(b - r) > 1e-9, `${q.q}: the wrong working gives the same answer`);
  }
}
// The 1/2 + 1/3 item must end at 5/12 on its wrong line, as the review asked.
const half = S.BANK.find(q => q.q === 'Work out 1/2 + 1/3.');
assert.equal(half.steps[half.wrong], '= 5/12');
console.log('spot the mistake ok');
