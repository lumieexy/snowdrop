// Checks for the recursion tracer: node checks/recursion.js
const assert = require('assert');
require('../app.js');
require('../tools/recursion.js');
const R = globalThis.TT.rec;
const last = (k, a) => { const st = R.trace(k, a); return st[st.length - 1]; };
const linesOk = (k, a) => { const n = R.CODE[k].split('\n').length; R.trace(k, a).forEach(z => assert.ok(z.line >= 0 && z.line <= n, `${k}: line ${z.line}`)); };

// ---- Factorial: 0! = 1 with 1 call; 5! = 120 with 6 calls, stack 6 deep, one base case
assert.equal(R.result('factorial', 0), 1); assert.equal(last('factorial', 0).calls, 1);
assert.equal(R.result('factorial', 5), 120);
let z = last('factorial', 5); assert.equal(z.calls, 6); assert.equal(z.maxDepth, 6); assert.equal(z.bases, 1); assert.equal(z.depth, 0);
assert.equal(R.result('factorial', 10), 3628800);
for (let n = 0; n <= 10; n++) assert.equal(last('factorial', n).calls, R.callsFact(n));
// The base case is reached with the deepest stack
const st5 = R.trace('factorial', 5); assert.equal(st5.find(q => q.kind === 'base').depth, 6);

// ---- Fibonacci: fib(5) = 5 with 15 calls (= 2F(6) − 1 = 2·8 − 1), 8 base cases, depth 5
assert.equal(R.result('fib', 5), 5); z = last('fib', 5);
assert.equal(z.calls, 15); assert.equal(R.callsFib(5), 15); assert.equal(z.bases, 8); assert.equal(z.maxDepth, 5);
[0, 1, 1, 2, 3, 5, 8, 13].forEach((v, n) => { assert.equal(R.result('fib', n), v); assert.equal(last('fib', n).calls, R.callsFib(n)); });
assert.equal(last('fib', 7).calls, 41);

// ---- Sum of a list: total([3, 1, 4, 1, 5]) = 14, 6 calls; total([]) = 0, 1 call
assert.equal(R.result('total', [3, 1, 4, 1, 5]), 14); assert.equal(last('total', [3, 1, 4, 1, 5]).calls, 6);
assert.equal(R.result('total', []), 0); assert.equal(last('total', []).calls, 1);
assert.equal(R.result('total', [-2, 7]), 5);

// ---- Binary search on [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
const items = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91];
// 23: mid (0+9)//2 = 4 → 16 < 23, go right; mid (5+9)//2 = 7 → 56 > 23, go left; mid (5+6)//2 = 5 → 23 found. 3 calls, returns 5
assert.equal(R.result('bsearch', { items, target: 23 }), 5); assert.equal(last('bsearch', { items, target: 23 }).calls, 3);
// 16 is found on the first call
assert.equal(last('bsearch', { items, target: 16 }).calls, 1);
// 40: 16 → right, 56 → left (5..6), 23 → right (6..6), 38 → right (7..6): low > high. 5 calls, returns -1
assert.equal(R.result('bsearch', { items, target: 40 }), -1); assert.equal(last('bsearch', { items, target: 40 }).calls, 5);
items.forEach((v, i) => { assert.equal(R.result('bsearch', { items, target: v }), i); assert.ok(last('bsearch', { items, target: v }).calls <= 4); });

// ---- Towers of Hanoi: 2ⁿ − 1 calls and moves; all discs end on C; never a bigger disc on a smaller one
for (let n = 1; n <= 5; n++) {
  const st = R.trace('hanoi', n), e = st[st.length - 1];
  assert.equal(e.calls, R.callsHanoi(n)); assert.equal(e.moves.length, R.movesHanoi(n));
  assert.deepStrictEqual(e.pegs.C, Array.from({ length: n }, (_, i) => n - i)); assert.equal(e.pegs.A.length + e.pegs.B.length, 0);
  st.forEach(q => Object.values(q.pegs).forEach(p => p.forEach((d, i) => i && assert.ok(d < p[i - 1], 'bigger disc on a smaller one'))));
  assert.equal(e.maxDepth, n);
}
assert.deepStrictEqual(last('hanoi', 2).moves, ['1:A→B', '2:A→C', '1:B→C']);
assert.equal(last('hanoi', 3).moves[0], '1:A→C');                                   // odd n: first move goes straight to the target

['factorial', 'fib', 'hanoi'].forEach(k => linesOk(k, 4)); linesOk('total', [1, 2]); linesOk('bsearch', { items, target: 40 });
// Every trace ends with an empty stack
['factorial', 'fib', 'hanoi'].forEach(k => assert.equal(last(k, 3).depth, 0));
// ---- Challenge levels: 300 questions per kind and level, answers accepted by the tool's own checker
{
  const lcg = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32;
  for (const k of ['factorial', 'fib', 'total', 'bsearch', 'hanoi']) for (const lv of [1, 2, 3]) {
    const r = lcg(lv * 31 + k.length);
    for (let i = 0; i < 300; i++) {
      const q = R.makeQ(k, lv, r), s = q.text + ' ' + q.answer + ' ' + (q.explain || '');
      assert.ok(!/NaN|undefined|Infinity|null/.test(s), s);
      assert.ok(R.check(q, q.answer), s); assert.ok(!R.check(q, q.answer + '9'), s);
    }
  }
  // Hard answers worked by hand
  assert.equal(R.callsFib(8), 67);                                    // 2 × fib(9) − 1 = 2 × 34 − 1
  assert.equal(R.trace('fib', 7).pop().bases, R.fibN(8));             // fib(7): 21 base cases
  assert.equal(R.trace('fib', 9).pop().maxDepth, 9);
  assert.equal(R.trace('factorial', 8).pop().maxDepth, 9);
  assert.equal(R.trace('hanoi', 5).pop().moves.filter(m => m.startsWith('1:')).length, 16);
  const mv = R.trace('hanoi', 4).pop().moves; assert.equal(mv[11][0], '3');  // move 12 = 2² × 3 → disc 3
  assert.equal(mv[7][0], '4');                                          // move 8 → disc 4
  // bsearch for 60: mid 4 (16), 7 (56), 8 (72), then low 8 > high 7 → -1
  const hq = []; const r = lcg(1); for (let i = 0; i < 400; i++) hq.push(R.makeQ('bsearch', 3, r));
  const m60 = hq.find(q => /for 60 .*value of mid/.test(q.text)); assert.ok(m60); assert.equal(m60.answer, '4,7,8');
  assert.ok(R.check({ answer: '4,7,8' }, '4, 7, 8') && R.check({ answer: '-1' }, '−1'));
  assert.equal(R.result('bsearch', { items, target: 60 }), -1); assert.equal(last('bsearch', { items, target: 60 }).calls, 4);
}
console.log('recursion ok');

// Printable worksheet questions (TT.qmakers): plain text, clean, safe pictures.
{
  const QM = globalThis.TT.qmakers["recursion"], tag = /<\/?[a-z][^>]*>/i, bad = /NaN|undefined|Infinity/;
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
    assert.ok(n >= 160, 'recursion level ' + lv + ': ' + n + ' printable');
  }
}
console.log('recursion worksheet checks passed');
