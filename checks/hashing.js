// Checks for hash tables: node checks/hashing.js
const assert = require('assert');
require('../app.js');
require('../tools/hashing.js');
const H = globalThis.TT.hash, eq = assert.deepStrictEqual;

// ---- Hash functions, worked by hand
assert.equal(H.h('CAT', 11, 'chars'), 7);                                 // 67 + 65 + 84 = 216, 216 = 19 × 11 + 7
assert.equal(H.working('CAT', 11, 'chars'), 'h("CAT") = (67 + 65 + 84) mod 11 = 216 mod 11 = 7');
assert.equal(H.h('ACT', 11, 'chars'), 7);                                 // anagram: same sum
assert.equal(H.h('DOG', 11, 'chars'), 9);                                 // 68 + 79 + 71 = 218 = 19 × 11 + 9
assert.equal(H.h('EMU', 11, 'chars'), 0);                                 // 69 + 77 + 85 = 231 = 21 × 11
assert.equal(H.h(47, 10, 'mod'), 7); assert.equal(H.working(47, 10, 'mod'), 'h(47) = 47 mod 10 = 7');
assert.equal(H.h(-3, 7, 'mod'), 4);                                       // Python: -3 % 7 == 4
assert.equal(H.h('12', 10, 'chars'), 9);                                  // '1' = 49, '2' = 50: 99 mod 10

// ---- Linear probing: 12→2, 25→5, 32→2 taken→3, 47→7, 19→9, 52→2,3 taken→4
let T = H.build(10, 'mod', 'probe', [12, 25, 32, 47, 19]);
eq(T.slots, [null, null, 12, 32, null, 25, null, 47, null, 19]);
let r = H.insert(T, 52); eq(r.visits, [2, 3, 4]); assert.equal(r.at, 4); T = r.st;
assert.equal(H.load(T), 0.6);
// wrap round: 39 → 9 taken → 0
r = H.insert(T, 39); eq(r.visits, [9, 0]); assert.equal(r.at, 0); T = r.st;
// duplicates are refused and leave the table alone
r = H.insert(T, 32); assert.equal(r.out, false); eq(r.st, T);
// search counts probes; a miss stops at the first empty slot
r = H.search(T, 52); assert.equal(r.at, 4); assert.equal(r.out, 3);
r = H.search(T, 62); eq(r.visits, [2, 3, 4, 5, 6]); assert.equal(r.at, -1);
// ---- Delete leaves a marker: delete 32, then 52 (placed after it) must still be found
r = H.remove(T, 32); assert.equal(r.out, true); T = r.st; assert.ok(H.isDel(T.slots[3]));
r = H.search(T, 52); assert.equal(r.at, 4); eq(r.visits, [2, 3, 4]);
assert.equal(H.search(T, 32).at, -1);
// insert reuses the first deleted slot it passes, but only after checking the key is not further on
r = H.insert(T, 72); eq(r.visits, [2, 3, 4, 5, 6]); assert.equal(r.at, 3); T = r.st;
r = H.insert(T, 52); assert.equal(r.out, false);                          // 52 is still there: not added twice
assert.equal(H.remove(T, 999).out, false);

// ---- Full table: refuses, never loops
let F = H.build(5, 'mod', 'probe', [0, 1, 2, 3, 4]);
r = H.insert(F, 10); assert.equal(r.out, false); assert.equal(r.at, -1); eq(r.st, F); assert.equal(r.visits.length, 5);
assert.equal(H.search(F, 10).visits.length, 5);
F = H.remove(F, 2).st; r = H.insert(F, 10); assert.equal(r.at, 2);         // no empty slot, so it takes the deleted one
assert.equal(H.load(r.st), 1); assert.equal(H.load(F), 0.8);

// ---- Chaining: load factor can pass 1
let C = H.build(5, 'mod', 'chain', [3, 8, 13, 4, 7, 18, 1]);
eq(C.slots, [[], [1], [7], [3, 8, 13, 18], [4]]);
assert.equal(H.load(C), 1.4);
r = H.search(C, 18); assert.equal(r.out, 4); assert.equal(r.at, 3);        // 4th in its chain
r = H.search(C, 23); assert.equal(r.at, -1); assert.equal(r.out, 0);
C = H.remove(C, 8).st; eq(C.slots[3], [3, 13, 18]); assert.equal(H.count(C), 6);
assert.equal(H.insert(C, 13).out, false);
// Words: CAT and ACT share slot 7 in a chained table of 11
const W = H.build(11, 'chars', 'chain', ['CAT', 'DOG', 'ACT']);
eq(W.slots[7], ['CAT', 'ACT']); eq(W.slots[9], ['DOG']);
// The old table is never changed by an operation
const before = JSON.stringify(T); H.insert(T, 5); H.remove(T, 12); assert.equal(JSON.stringify(T), before);
console.log('hashing ok');
