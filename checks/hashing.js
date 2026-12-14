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

// ---- Challenge levels: 300 questions per level, seeded so every run is the same
const lcg = s => () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
const kinds = {};
for (const lv of [1, 2, 3]) {
  const rng = lcg(lv * 97);
  for (let i = 0; i < 300; i++) {
    const q = H.makeQ(lv, rng); kinds[q.kind] = lv;
    assert.ok(!/NaN|undefined|Infinity|null/.test(q.text + q.answer + q.explain), JSON.stringify(q));
    assert.ok(!/mod \d+ = \d+ [A-Z]/.test(q.explain), 'sentence break after the hash working: ' + q.explain);
    assert.ok(/^\d+$/.test(q.answer), q.text);
    assert.ok(H.check(q, q.answer) && H.check(q, `slot ${q.answer}`) && !H.check(q, String(+q.answer + 1)), q.text);
    if (q.kind === 'hclust') {   // re-work the total probes with an independent linear-probing count
      const keys = q.text.match(/Insert ([\d, ]+) in/)[1].split(', ').map(Number), slots = Array(7).fill(null); let tot = 0;
      for (const k of keys) { let i = k % 7; tot++; while (slots[i] !== null) { i = (i + 1) % 7; tot++; } slots[i] = k; }
      assert.equal(q.answer, String(tot), q.text);
    }
  }
}
eq(Object.keys(kinds).sort(), ['chars', 'emod', 'eprobe', 'hana', 'hchain', 'hclust', 'hdel', 'probe']);
assert.equal(H.makeQ(2, lcg(1)).kind in { chars: 1, probe: 1 }, true);   // Medium is the original question set
// Hard cases worked by hand: 10, 17, 24 all hash to 3 in size 7; delete 17 leaves a marker at 4
let D = H.remove(H.build(7, 'mod', 'probe', [10, 17, 24]), 17).st;
assert.equal(H.search(D, 24).visits.length, 3);                            // 3, 4 (deleted, keep going), 5
assert.equal(H.search(D, 66).visits.length, 4);                            // 66 mod 7 = 3: 3, 4, 5, then 6 is empty
// 10→3 (1), 17→3,4 (2), 24→3,4,5 (3), 11→4,5,6 (3), 30→2 (1): 10 probes
assert.equal([10, 17, 24, 11, 30].reduce((a, k) => { const r = H.insert(a.t, k); return { t: r.st, n: a.n + r.visits.length }; }, { t: H.make(7, 'mod', 'probe'), n: 0 }).n, 10);
assert.equal(H.insert(H.build(11, 'chars', 'probe', ['CAT']), 'ACT').at, 8);  // CAT = 216 mod 11 = 7, ACT collides, goes to 8
console.log('hashing ok');

// Printable worksheet questions (TT.qmakers): plain text, clean, safe pictures.
{
  const QM = globalThis.TT.qmakers["hashing"], tag = /<\/?[a-z][^>]*>/i, bad = /NaN|undefined|Infinity/;
  for (const lv of [1, 2, 3]) {
    let n = 0;
    for (let i = 0; i < 200; i++) {
      const p = QM.make(lv); if (!p) continue; n++;
      const s = JSON.stringify(p);
      assert.ok(typeof p.q === 'string' && p.q.trim() && typeof p.a === 'string' && p.a.trim(), s);
      assert.ok(!bad.test(p.q + p.a + (p.choices || []).join()) && !tag.test(p.q) && !tag.test(p.a), s);
      if (p.choices) assert.ok(p.choices.includes(p.a), s);
      if (p.svg) assert.ok(p.svg.startsWith('<svg') && /viewBox=/.test(p.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(p.svg), s);
    }
    assert.ok(n >= 160, 'hashing level ' + lv + ': ' + n + ' printable');
  }
}
console.log('hashing worksheet checks passed');
