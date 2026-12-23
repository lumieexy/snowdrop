// Checks the signed-in room fixes: the marking rule, draft keeping and delete wording. Run: node test.js (or node checks/room-fixes.js; needs node 23.6+ for .ts)
const assert = require('assert');
const { answerMatches, ownChoices } = require('../convex/choices.ts');
const { questionProblem, answersProblem } = require('../convex/limits.ts');
const { draftKey, readDraft, writeDraft, clearDraft, deleteSetText, deletePlanText, deleteQuestionText, keptFor } = require('../tutor-app/roomState.ts');

// Marking: a multiple-choice answer takes the letter, "B.", "(b)", the text, or the full answer.
const MC = 'Which is the basic unit of life?\nA. Tissues\nB. Cells\nC. Organs\nD. Systems';
for (const g of ['B. Cells', 'B', 'b', '(b)', 'B.', 'Cells', 'cells', ' b. cells ', 'B.   Cells', '  CELLS ']) assert.ok(answerMatches(g, MC, 'B. Cells'), 'should accept: ' + JSON.stringify(g));
for (const g of ['A', 'Tissues', 'B. Tissues', 'C', 'Cell', '', undefined]) assert.ok(!answerMatches(g, MC, 'B. Cells'), 'should reject: ' + JSON.stringify(g));
assert.deepStrictEqual(ownChoices(MC, 'B. Cells'), { q: 'Which is the basic unit of life?', answers: ['Tissues', 'Cells', 'Organs', 'Systems'], correct: 1 });

// An ordinary question keeps its old meaning, even when its answer starts with "A. " or "B.".
const plain = 'Write one word for a group of cells.';
assert.ok(answerMatches('A. quick test', plain, 'A. quick test'), 'full answer still matches');
assert.ok(answerMatches('tissue', plain, 'tissue'), 'plain answer still matches');
assert.ok(!answerMatches('A', plain, 'A. quick test'), 'a letter is not an answer to an ordinary question');
assert.ok(!answerMatches('B', plain, 'B. Cells'), 'a letter is not an answer to an ordinary question');
assert.ok(!answerMatches('quick test', plain, 'A. quick test'), 'text alone is not an answer to an ordinary question');
// Three options, or a stored answer that is not one of the options, is an ordinary question.
assert.ok(!answerMatches('B', 'Pick one?\nA. x\nB. y\nC. z', 'B. y'), 'three options is ordinary');
assert.ok(!answerMatches('B', MC, 'E. Cells'), 'an answer that is not one of the options is ordinary');

// Draft keeping, with a fake localStorage.
const realDesc = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
const setStorage = (s) => Object.defineProperty(globalThis, 'localStorage', { value: s, configurable: true, writable: true });
const store = new Map();
setStorage({ getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) });
const k1 = draftKey('answers', 'a1');
assert.equal(k1, 'snowdrop-draft:answers:a1');
assert.notEqual(draftKey('marks', 'a1'), k1, 'drafts of different kinds do not clash');
assert.notEqual(draftKey('answers', 'a2'), k1, 'drafts of different assignments do not clash');
writeDraft(k1, ['B. Cells', '']);
assert.deepStrictEqual(readDraft(k1), ['B. Cells', '']);
writeDraft(k1, { scores: [1, 0], feedback: 'Good' });
assert.deepStrictEqual(readDraft(k1), { scores: [1, 0], feedback: 'Good' }, 'latest draft wins');
clearDraft(k1);
assert.equal(readDraft(k1), null, 'clearing removes the draft');
// A kept draft is used only while the saved version it was made from is unchanged.
assert.equal(keptFor({ stamp: '5', feedback: 'mine' }, '5').feedback, 'mine', 'same saved version: the draft is kept');
assert.equal(keptFor({ stamp: '5', feedback: 'mine' }, '6'), null, 'saved version changed: the saved one is used');
assert.equal(keptFor(null, '5'), null, 'no draft: nothing kept');
store.set(k1, '{not json');
assert.equal(readDraft(k1), null, 'a corrupt draft reads as nothing');
// Blocked storage: reading throws in browsers, so reads and writes must not.
Object.defineProperty(globalThis, 'localStorage', { get() { throw new Error('blocked'); }, configurable: true });
assert.equal(readDraft(k1), null);
assert.doesNotThrow(() => writeDraft(k1, ['x']));
assert.doesNotThrow(() => clearDraft(k1));
// Full storage: writes throw, so they must be swallowed.
setStorage({ getItem: () => null, setItem() { throw new Error('QuotaExceededError'); }, removeItem() {} });
assert.doesNotThrow(() => writeDraft(k1, ['x']));
// No storage at all.
setStorage(undefined);
assert.equal(readDraft(k1), null);
assert.doesNotThrow(() => writeDraft(k1, ['x']));
if (realDesc) Object.defineProperty(globalThis, 'localStorage', realDesc); else delete globalThis.localStorage;

// Delete wording: each says what is lost.
assert.match(deleteSetText('Cells test'), /"Cells test".*student's answers and marks.*cannot be undone/);
assert.match(deletePlanText('Week 3'), /"Week 3".*deleted for good.*cannot be undone/);
assert.match(deleteQuestionText(), /cannot be undone.*students' answers and marks are not affected/);
console.log('room fixes ok');
// Limits: a bank question's shape and length, and a hand-in's answer count and length.
const okQ = { q: 'What is 2+2?', answer: '4', marks: 1, working: '' };
assert.equal(questionProblem('easy', okQ), null, 'a normal question is fine');
assert.ok(questionProblem('easy', { ...okQ, q: 'x'.repeat(2001) }), 'a question over 2000 characters is refused');
assert.ok(questionProblem('easy', { ...okQ, answer: 'x'.repeat(2001) }), 'an answer over 2000 characters is refused');
assert.ok(questionProblem('easy', { ...okQ, marks: 0 }), 'marks below 1 are refused');
assert.ok(questionProblem('easy', { ...okQ, marks: NaN }), 'NaN marks are refused');
assert.ok(questionProblem('easy', { ...okQ, marks: Infinity }), 'infinite marks are refused');
assert.ok(questionProblem('impossible', okQ), 'an unknown difficulty is refused');
assert.ok(questionProblem('easy', null), 'no data is refused');
assert.ok(questionProblem('easy', { ...okQ, working: 5 }), 'working must be text');
assert.equal(answersProblem(['4', ''], 2), null, 'one answer per question is fine');
assert.ok(answersProblem(['a', 'b', 'c'], 2), 'more answers than questions is refused');
assert.equal(answersProblem(['x'.repeat(2000)], 1), null, 'an answer of 2000 characters is allowed');
assert.ok(answersProblem(['x'.repeat(2001)], 1), 'an answer over 2000 characters is refused');
assert.ok(answersProblem('not a list', 1), 'answers must be a list');
assert.ok(answersProblem([1], 1), 'answers must be text');
