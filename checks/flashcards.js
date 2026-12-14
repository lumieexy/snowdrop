// Checks for tools/flashcards.js pure logic: parsing, shuffling and the study queue.
const assert = require('assert');
// Reuse the TT that test.js built when it runs this file; standalone, make a small one.
globalThis.TT = globalThis.TT || { esc: s => String(s) };
globalThis.TT.tools = globalThis.TT.tools || {};
require('../tools/flashcards.js');
const T = globalThis.TT;

// Parsing: " | " wins over ":", blank or half lines are dropped.
assert.deepStrictEqual(T.flashParse('a | b\nratio: 1:2 compares\n\nno separator\nx |  '), [
  { front: 'a', back: 'b', tag: '' },
  { front: 'ratio', back: '1:2 compares', tag: '' },
]);
assert.deepStrictEqual(T.flashParse('time | 3:45 pm'), [{ front: 'time', back: '3:45 pm', tag: '' }]);
assert.deepStrictEqual(T.flashParse(''), []);

// Shuffle keeps every card and does not change the input.
const deck = [1, 2, 3, 4, 5];
let seed = 7; const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const s = T.flashShuffle(deck, rng);
assert.deepStrictEqual(s.slice().sort(), [1, 2, 3, 4, 5]);
assert.deepStrictEqual(deck, [1, 2, 3, 4, 5]);

// Queue: "got" retires, "again" comes back after `gap` cards, never lost.
let st = T.flashStart(['a', 'b', 'c', 'd', 'e']);
assert.deepStrictEqual(st.queue, [0, 1, 2, 3, 4]);
st = T.flashAnswer(st, 'again');
assert.deepStrictEqual(st.queue, [1, 2, 3, 0, 4]);
assert.strictEqual(st.again, 1);
st = T.flashAnswer(st, 'got');
assert.deepStrictEqual(st.known, [1]);
assert.deepStrictEqual(st.queue, [2, 3, 0, 4]);
// Near the end, "again" goes to the back.
let end = { queue: [4], known: [0, 1, 2, 3], again: 0, total: 5 };
end = T.flashAnswer(end, 'again');
assert.deepStrictEqual(end.queue, [4]);
end = T.flashAnswer(end, 'got');
assert.deepStrictEqual(end.queue, []);
assert.strictEqual(end.known.length, 5);
// Answering an empty queue changes nothing.
assert.strictEqual(T.flashAnswer(end, 'got'), end);

// The tool registers with the page's shape.
const tool = T.tools.flashcards;
assert.ok(tool && tool.name === 'Flashcards' && typeof tool.mount === 'function');
console.log('flashcards ok');

// Picture cards (TT.flashPics) have their own, longer checks.
require('./flashpics.js');
