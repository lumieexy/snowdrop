// Checks for the Big O lab: node checks/bigo.js
const assert = require('assert');
require('../app.js');
require('../tools/algorithms.js');
require('../tools/bigo.js');
const B = globalThis.TT.bigo, TT = globalThis.TT;

// ---- The fast counters give exactly the same comparison counts as the step-by-step tracer in algorithms.js
const rnd = B.rng(42);
for (let trial = 0; trial < 40; trial++) {
  const n = 2 + Math.floor(rnd() * 11);
  ['random', 'sorted', 'reversed'].forEach(order => {
    const a = B.data(n, order, rnd), t = a[Math.floor(rnd() * n)], sorted = a.slice().sort((x, y) => x - y);
    ['bubble', 'insertion', 'merge'].forEach(k => assert.equal(B.count(k, a), TT.algoCounts(k, a).c, `${k} ${a}`));
    assert.equal(B.count('linear', a, t), TT.algoCounts('linear', a, t).c);
    assert.equal(B.count('linear', a, n + 1), TT.algoCounts('linear', a, n + 1).c);
    assert.equal(B.count('binary', a, t), TT.algoCounts('binary', sorted, t).c);
    assert.equal(B.count('binary', a, n + 1), TT.algoCounts('binary', sorted, n + 1).c);
  });
}

// ---- Hand-worked counts
assert.equal(B.count('bubble', B.data(10, 'sorted')), 9);            // one pass, no swaps: n − 1
assert.equal(B.count('bubble', B.data(10, 'reversed')), 45);         // 9 + 8 + … + 1 = n(n − 1)/2
assert.equal(B.count('insertion', B.data(10, 'sorted')), 9);
assert.equal(B.count('insertion', B.data(10, 'reversed')), 45);
assert.equal(B.count('quick', B.data(10, 'sorted')), 45);            // last-item pivot on sorted data: worst case
assert.equal(B.count('quick', B.data(10, 'reversed')), 45);
assert.equal(B.count('quick', B.data(2000, 'sorted')), 1999000);     // no stack overflow at n = 2000
assert.equal(B.count('quick', [3, 1, 2]), 2);                         // pivot 2: compare 3 and 1 with it, then [1] and [3] need nothing
assert.equal(B.count('merge', [4, 3, 2, 1]), 4);                     // merge [4],[3]: 1; [2],[1]: 1; [3,4],[1,2]: 2
assert.equal(B.count('merge', [1, 2, 3, 4]), 4);                     // [1],[2]: 1; [3],[4]: 1; [1,2],[3,4]: 2 (left empties first)
assert.equal(B.count('nested', [1, 2, 3, 4, 5]), 25);
assert.equal(B.count('binary', B.data(1000, 'sorted'), 1001), 10);   // ⌊log₂ 1000⌋ + 1
assert.equal(B.count('binary', B.data(1000, 'sorted'), B.target('binary', 1000, 'first')), 1);   // middle item: found at once
assert.equal(B.count('linear', B.data(50, 'random', B.rng(3)), 51), 50);
assert.equal(B.measure('linear', 100, 'random', 'first'), 1);
assert.equal(B.measure('linear', 100, 'random', 'absent'), 100);

// ---- Quick sort really sorts (check the partition by sorting a copy the same way)
const qs = a => { a = a.slice(); const todo = [[0, a.length - 1]]; while (todo.length) { const [lo, hi] = todo.pop(); if (lo >= hi) continue; const pv = a[hi]; let i = lo - 1; for (let j = lo; j < hi; j++) if (a[j] <= pv) { i++; [a[i], a[j]] = [a[j], a[i]]; } [a[i + 1], a[hi]] = [a[hi], a[i + 1]]; todo.push([lo, i], [i + 2, hi]); } return a; };
for (let k = 0; k < 20; k++) { const a = B.data(30, 'random', rnd); assert.deepStrictEqual(qs(a), B.data(30, 'sorted')); }

// ---- Same seed, same answer; data is a permutation of 1..n
assert.equal(B.measure('bubble', 200, 'random', null, 7), B.measure('bubble', 200, 'random', null, 7));
assert.deepStrictEqual(B.data(20, 'random', B.rng(9)).sort((x, y) => x - y), B.data(20, 'sorted'));

// ---- The curve fit names the right growth
const pts = (k, order, tgt, N = 1000) => Array.from({ length: 10 }, (_, i) => { const n = N * (i + 1) / 10; return [n, B.measure(k, n, order, tgt, i + 1)]; });
assert.equal(B.fit(pts('bubble', 'reversed')).name, 'O(n²)');
assert.equal(B.fit(pts('bubble', 'random')).name, 'O(n²)');
assert.equal(B.fit(pts('bubble', 'sorted')).name, 'O(n)');
assert.equal(B.fit(pts('insertion', 'sorted')).name, 'O(n)');
assert.equal(B.fit(pts('linear', 'random', 'absent')).name, 'O(n)');
assert.equal(B.fit(pts('linear', 'random', 'first')).name, 'O(1)');
assert.equal(B.fit(pts('binary', 'sorted', 'absent')).name, 'O(log n)');
assert.equal(B.fit(pts('merge', 'random')).name, 'O(n log n)');
assert.equal(B.fit(pts('quick', 'random')).name, 'O(n log n)');
assert.equal(B.fit(pts('quick', 'sorted')).name, 'O(n²)');
assert.equal(B.fit(pts('nested', 'random', null, 100)).name, 'O(n²)');
assert.equal(B.fit(pts('bubble', 'random', null, 10)).name, 'O(n²)');   // still right with small n
console.log('bigo ok');
// ---- Best ≤ average ≤ worst in the case table (rows without a way to make that input show "—")
Object.entries(B.CASES).forEach(([k, rows]) => {
  const v = rows.map(r => r[2] ? B.measure(k, 300, r[2][0], r[2][1] || 'random', 5, 3) : null).filter(x => x !== null);
  for (let i = 1; i < v.length; i++) assert.ok(v[i - 1] <= v[i], `${k}: case counts ${v}`);
});
console.log('bigo cases ok');
// ---- Challenge levels: 300 questions per level, clean text, the stored answer passes the checker
for (const lv of [1, 2, 3]) {
  const r = B.rng(lv * 31);
  for (let i = 0; i < 300; i++) {
    const q = B.makeQ(lv, r);
    assert.ok(Number.isFinite(q.ans) && !/NaN|undefined|Infinity/.test(q.text + q.ans + (q.why || '')), JSON.stringify(q));
    assert.ok(B.check(q, q.ans.toLocaleString('en-GB')) && !B.check(q, q.ans + 1), JSON.stringify(q));
  }
}
// Hard answers checked against the real counters
assert.equal(B.count('merge', B.data(16, 'sorted')), 16 * 4 / 2);           // sorted merge sort: 4 levels × 8
assert.equal(B.count('merge', B.data(64, 'sorted')), 64 * 6 / 2);
assert.equal(B.count('quick', B.data(10, 'sorted')), 45);                   // 9 + 8 + … + 1
assert.equal(B.count('insertion', B.data(12, 'reversed')), 66);             // 11 × 12 / 2
let c = 0; for (let i = 0; i < 9; i++) for (let j = i; j < 9; j++) c++; assert.equal(c, 45);   // range(i, 9): 9 × 10 / 2
assert.equal(3 * 2 ** 10 * 20 / 10, 6144);                                   // O(n log n): 3 ms at 2^10 → 2^20 is ×2048
console.log('bigo levels ok');

// Printable worksheet questions (TT.qmakers): plain text, clean, safe pictures.
{
  const QM = globalThis.TT.qmakers["bigo"], tag = /<\/?[a-z][^>]*>/i, bad = /NaN|undefined|Infinity/;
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
    assert.ok(n >= 160, 'bigo level ' + lv + ': ' + n + ' printable');
  }
}
console.log('bigo worksheet checks passed');
