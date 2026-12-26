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
// The looser reader for games and Quiz battle.
const { readChoices } = require('../convex/choices.ts');
assert.deepEqual(readChoices('Which word rhymes with cat?\n(A) cup  (B) hat  (C) pen', 'hat'), { q: 'Which word rhymes with cat?', answers: ['cup', 'hat', 'pen'], correct: 1 });
assert.deepEqual(readChoices('帮奶奶____花。\nA 踢\nB 吹\nC 浇\nD 拉', 'C 浇（浇花）'), { q: '帮奶奶____花。', answers: ['踢', '吹', '浇', '拉'], correct: 2 });
assert.deepEqual(readChoices('这是什么意思？\nA. 可以吸烟  B. 这里卖香烟  C. 不可以吸烟  D. 吸烟要小心', 'C. 不可以吸烟').correct, 2);
assert.equal(readChoices('Which is right?\n(A) He runned.\n(B) He ran.', 'B'), 'bad', 'two choices are not enough');
assert.equal(readChoices('Ribbon A is 12 m long. Ribbon B is 5 m longer. How long is B?', '17 m'), null, 'letters in a sentence are not choices');
assert.equal(readChoices('哪一个有错别字？\n（A）认真 （B）整齐 （C）克服 （D）迫不急待', '（D）。正确写法是“迫不及待”。').correct, 3);
