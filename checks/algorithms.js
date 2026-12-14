// Checks for the algorithms challenge levels: node checks/algorithms.js
const assert = require('assert');
require('../app.js');
require('../tools/algorithms.js');
const T = globalThis.TT;
const lcg = seed => () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;

// Every level and algorithm: 300 questions, clean text, the stored answer passes the tool's own checker.
for (const k of ['linear', 'binary', 'bubble', 'insertion', 'merge']) for (const lv of [1, 2, 3]) {
  const r = lcg(lv * 97 + k.length);
  for (let i = 0; i < 300; i++) {
    const q = T.algoQ(k, lv, r);
    assert.ok(q.ans && !/NaN|undefined|Infinity/.test(q.text + q.ans + (q.why || '')), k + lv + JSON.stringify(q));
    assert.ok(T.algoCheck(q, q.ans.replace(/,/g, ', ')), k + lv + JSON.stringify(q));
    assert.ok(!T.algoCheck(q, q.ans + ',0'));
  }
}

// Hard answers worked by hand
// bubble [5,1,4,2,8,7]: pass 1 → 1,4,2,5,7,8; pass 2 → 1,2,4,5,7,8. Swaps = inversions = 4 + 2 + 1... (5>1,4,2; 4>2; 8>7) = 5
assert.equal(T.algoCounts('bubble', [5, 1, 4, 2, 8, 7]).s, 5);
// bubble passes: pass 1 swaps, pass 2 swaps (4,2), pass 3 none → 3 passes
assert.equal(T.algoTrace('bubble', [5, 1, 4, 2, 8, 7]).filter(z => z.line === 9).length, 3);
// insertion shifts also = inversions = 5
assert.equal(T.algoCounts('insertion', [5, 1, 4, 2, 8, 7]).s, 5);
// binary search for 6 in [1,3,5,7,9,11,13,15]: mid 3 (7) → high 2; mid 1 (3) → low 2; mid 2 (5) → low 3 > high: checked 7,3,5
assert.deepEqual(T.algoTrace('binary', [1, 3, 5, 7, 9, 11, 13, 15], 6).filter(z => z.line === 6).map(z => z.a[z.hl.mid]), [7, 3, 5]);
// merging [1,4,6,9] and [2,3,5,7]: take 1,2,3,4,5,6,7 (7 comparisons), then 9 left over
// (left half [1,4,6,9]: 1+1+2 = 4; right [2,3,5,7]: 1+1+2 = 4; final merge 7) = 15
assert.equal(T.algoCounts('merge', [1, 4, 6, 9, 2, 3, 5, 7]).c, 15);
// checker ignores spaces and separators
assert.ok(T.algoCheck({ ans: '3,-1' }, '3 , -1'));
console.log('algorithms checks passed');
