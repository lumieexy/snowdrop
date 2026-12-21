// Checks the tap-choice builder in convex/choices.ts. Run: node checks/choices.js (needs node 23.6+ for .ts)
const assert = require('assert');
const { makeChoices, rng } = require('../convex/choices.ts');
const rand = rng(0.42);
const numeric = makeChoices('64', [], rand);
assert.ok(numeric, 'numeric answer gets choices');
assert.equal(numeric.answers.length, 4);
assert.equal(new Set(numeric.answers).size, 4, 'choices are distinct');
assert.equal(numeric.answers[numeric.correct], '64', 'correct index points at the answer');
const text = makeChoices('sixty-eight', ['thirty', 'forty', 'fifty', 'seventy', 'sixty-eight'], rng(0.9));
assert.ok(text, 'word answer with enough pool gets choices');
assert.equal(text.answers[text.correct], 'sixty-eight');
assert.equal(makeChoices('Paris', ['Rome', 'Oslo'], rng(0.1)), null, 'too few wrong answers gives null');
assert.equal(makeChoices('0.5', [], rng(0.3)).answers[0] === '-1', false, 'no negative choices for non-negative answers');
console.log('choices ok');
// A question that carries its own A to D lines uses those, not answers from other questions.
const { ownChoices } = require('../convex/choices.ts');
const own = 'Which tool measures voltage?\nA. Ammeter\nB. Voltmeter\nC. Ruler\nD. Thermometer';
assert.deepEqual(ownChoices(own, 'B. Voltmeter'), { q: 'Which tool measures voltage?', answers: ['Ammeter', 'Voltmeter', 'Ruler', 'Thermometer'], correct: 1 });
assert.equal(ownChoices(own, 'Voltmeter'), null, 'answer without its letter is an ordinary question');
assert.equal(ownChoices(own.replace('\nD. Thermometer', ''), 'B. Voltmeter'), null, 'three options is an ordinary question');
