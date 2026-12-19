// Checks for Phonics: node checks/phonics.js
const assert = require('assert');
require('../app.js');
require('../tools/phonics.js');
const P = globalThis.TT.phonics;
let seed = 31; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// Word data: the sounds join back to the word, and each sound list is non-empty.
for (const lv of P.LEVELS) for (const [w, s] of P.WORDS[lv]) assert.equal(s.join(''), w, `${w} sounds spell the word`);
// Find the letters: one correct word, the wrong ones do not contain the letters, four different words.
for (let i = 0; i < 300; i++) for (const lv of P.LEVELS) {
  const q = P.make(rnd, 'find', lv);
  assert.equal(new Set(q.options).size, 4, 'four different words');
  assert.ok(q.word.includes(q.pattern), `${q.word} has ${q.pattern}`);
  q.options.forEach((w, j) => { if (j !== q.answer) assert.ok(!w.includes(q.pattern), `${q.pattern} in ${w}`); });
  assert.ok(P.check(q, q.answer) && !P.check(q, (q.answer + 1) % 4), q.pattern);
}
// Listen and blend: the right word is marked right, and the distractors are other words in the same level.
for (const mode of ['listen', 'blend']) for (let i = 0; i < 200; i++) for (const lv of P.LEVELS) {
  const q = P.make(rnd, mode, lv);
  assert.equal(new Set(q.options).size, q.options.length, 'options differ');
  assert.equal(q.options[q.answer], q.word, `${mode}: answer is the word`);
  assert.ok(P.check(q, q.answer) && !P.check(q, (q.answer + 1) % q.options.length), mode);
  assert.ok(q.options.every(w => P.WORDS[lv].some(([x]) => x === w)), 'options come from the level');
}
// Build: the right sounds in the right order pass; a wrong order or a missing sound fails.
for (let i = 0; i < 200; i++) for (const lv of P.LEVELS) {
  const q = P.make(rnd, 'build', lv);
  assert.ok(q.sounds.every(s => q.tiles.includes(s)), 'every sound has a tile');
  assert.ok(P.checkBuild(q, q.sounds), q.word);
  assert.ok(!P.checkBuild(q, q.sounds.slice(1)), 'missing sound fails');
  if (q.sounds.length > 1) assert.ok(!P.checkBuild(q, [...q.sounds].reverse()) || q.sounds.join() === [...q.sounds].reverse().join(), 'order matters');
}
// Both th sounds are present and labelled separately.
const th = P.PAT.filter(p => p.letters === 'th').map(p => p.label);
assert.deepEqual(th, ['th as in thin', 'th as in this']);
console.log('phonics ok');
