// Checks for Step-by-step example: node checks/stepbystep.js
const assert = require('assert');
require('../app.js');
require('../tools/stepbystep.js');
const S = globalThis.TT.stepByStep;
for (const subj of S.SUBJECTS) {
  assert.ok(S.BANK.filter(q => q.subject === subj).length >= 8, subj + ' needs 8 or more problems');
  for (const lvl of S.LEVELS) assert.ok(S.pool(subj, lvl).length >= 2, subj + ' ' + lvl);
}
for (const q of S.BANK) {
  assert.ok(q.lines.length >= 2, q.q);
  q.lines.forEach(([line, why], n) => {
    assert.ok(S.matches(line, line), `${q.q}: line ${n + 1} matches itself`);
    if (n > 0) assert.ok(why.length > 8, `${q.q}: line ${n + 1} needs a reason`);
  });
}
// Equivalent forms count; different working does not.
assert.ok(S.matches('60 ÷ 4', '3 × 20 ÷ 4'), 'equal values count');
assert.ok(S.matches('15', '3/4 × 20'.replace(/.*/, '= 15')), 'a bare value matches the working that gives it');
assert.ok(S.matches('12 Ω', '= 12 Ω'), 'units are ignored');
assert.ok(!S.matches('16', '60 ÷ 4'), 'a wrong value does not match');
assert.ok(!S.matches('2x', '2x + 6'), 'a shorter line does not match');
// The 5 − 2y example: the student should not be able to skip the "−2y = 6" step correctly by guessing y = −3 at once.
const eq = S.BANK.find(q => q.q === 'Solve 5 − 2y = 11.');
assert.ok(!S.matches('y = -3', eq.lines[1][0]));
console.log('step by step ok');
