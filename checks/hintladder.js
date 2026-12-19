// Checks for Hint ladder: node checks/hintladder.js
const assert = require('assert');
require('../app.js');
require('../tools/hintladder.js');
const H = globalThis.TT.hintLadder;
for (const subj of H.SUBJECTS) {
  assert.ok(H.BANK.filter(q => q.subject === subj).length >= 8, subj + ' needs 8 or more questions');
  for (const lvl of H.LEVELS) assert.ok(H.pool(subj, lvl).length >= 2, subj + ' ' + lvl);
}
for (const q of H.BANK) {
  assert.ok(q.hints.length >= 2, q.q);
  assert.ok(H.isRight(q, q.answer) || q.accept.some(a => H.isRight(q, a)), q.q);
  assert.ok(!H.isRight(q, 'nonsense'), q.q);
}
// Maths answers worked out here, not copied from the text.
const val = { 'Find the area of a triangle with base 10 cm and height 6 cm.': 0.5 * 10 * 6, 'What is 15% of 60?': 0.15 * 60, 'Work out 3 + 4 × 2.': 3 + 4 * 2, 'Solve 2x + 5 = 17.': (17 - 5) / 2, 'Find the volume of a cuboid measuring 4 cm by 3 cm by 2 cm.': 4 * 3 * 2, 'Find the mean of 4, 6, 8 and 10.': (4 + 6 + 8 + 10) / 4, 'Find the gradient of the line through (1, 2) and (3, 8).': (8 - 2) / (3 - 1), 'Share 60 in the ratio 2 : 3. How much is the smaller share?': 60 * 2 / 5 };
for (const [q, v] of Object.entries(val)) {
  const item = H.BANK.find(x => x.q === q);
  assert.ok(item.accept.includes(String(v)) || item.accept.some(a => parseFloat(a) === v), q + ' expects ' + v);
}
// Units and powers: cm^2, cm2 and cm² all count; a wrong unit or number does not.
const area = H.BANK.find(q => q.q.startsWith('Find the area of a triangle'));
assert.ok(H.isRight(area, '30 cm^2') && H.isRight(area, '30cm2') && H.isRight(area, '30 cm²') && H.isRight(area, '30'));
assert.ok(!H.isRight(area, '31 cm²'));
const sup = H.BANK.find(q => q.q.startsWith('Simplify 4x'));
assert.ok(H.isRight(sup, '12x^3') && H.isRight(sup, '12x3') && H.isRight(sup, '12 x³'));
console.log('hint ladder ok');
