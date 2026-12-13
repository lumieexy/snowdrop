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
