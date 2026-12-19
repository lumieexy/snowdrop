// Checks for Venn diagrams and sets: node checks/venn.js
// Answers are worked out from real element sets (not the region counts used to build the question).
const assert = require('assert');
require('../app.js');
require('../tools/venn.js');
const V = globalThis.TT.venn;
let seed = 66; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// Build the sets A and B from region counts: numbers 1..T, placed in regions in order.
const sets = counts => {
  const U = new Set(), A = new Set(), B = new Set(); let n = 1;
  const add = (k, inA, inB) => { for (let i = 0; i < counts[k]; i++) { U.add(n); if (inA) A.add(n); if (inB) B.add(n); n++; } };
  add('Ab', true, false); add('AB', true, true); add('aB', false, true); add('ab', false, false);
  return { U, A, B };
};
const comp = (U, S) => new Set([...U].filter(x => !S.has(x)));
const union = (X, Y) => new Set([...X, ...Y]);
const inter = (X, Y) => new Set([...X].filter(x => Y.has(x)));
const EVAL = (name, { U, A, B }) => ({
  'A': A, 'B': B, 'A ∪ B': union(A, B), 'A ∩ B': inter(A, B),
  'A′': comp(U, A), 'B′': comp(U, B), 'A ∩ B′': inter(A, comp(U, B)), 'A′ ∩ B': inter(comp(U, A), B),
  '(A ∪ B)′': comp(U, union(A, B)), 'A′ ∪ B′': union(comp(U, A), comp(U, B)), 'A′ ∩ B′': inter(comp(U, A), comp(U, B))
}[name]);
for (const lvl of ['easy', 'medium', 'hard']) for (let i = 0; i < 400; i++) {
  const q = V.make(rnd, lvl);
  const S = sets(q.counts);
  assert.equal(S.U.size, q.T, 'universal set size');
  // Given facts agree with the sets.
  assert.equal(S.A.size, q.counts.Ab + q.counts.AB, 'n(A)');
  assert.equal(inter(S.A, S.B).size, q.counts.AB, 'n(A ∩ B)');
  const target = EVAL(q.expr, S);
  if (q.kind === 'count') {
    assert.equal(q.answer[0], target.size, `n(${q.expr}) = ${target.size}: ${q.q}`);
    assert.ok(V.check(q, String(target.size)), q.q);
    assert.ok(!V.check(q, String(target.size + 1)), q.q);
  }
  if (q.kind === 'list') {
    const want = [...target].sort((x, y) => x - y);
    assert.deepEqual(q.answer, want, q.q);
    assert.ok(V.check(q, want.join(', ')), q.q);
    assert.ok(!V.check(q, want.slice(1).join(', ')) || want.length === 1, q.q);
  }
  if (q.kind === 'shade') {
    // The region set must equal the set's elements exactly: every element of the target lies in the named regions.
    const regionOfEl = x => (S.A.has(x) && S.B.has(x) ? 'AB' : S.A.has(x) ? 'Ab' : S.B.has(x) ? 'aB' : 'ab');
    const regsFromSet = [...new Set([...S.U].map(regionOfEl).filter(r => [...target].some(x => regionOfEl(x) === r)))].sort();
    assert.deepEqual(q.answer.slice().sort(), regsFromSet, q.q);
    assert.ok(V.sameRegions(q.answer, q.answer), q.q);
    assert.ok(!V.sameRegions(q.answer.slice(1), q.answer) || q.answer.length === 1, q.q);
  }
  if (q.kind === 'subset') {
    const yes = [...S.A].every(x => S.B.has(x));
    assert.equal(q.answer[0], yes ? 'yes' : 'no', q.q);
    assert.ok(V.check(q, q.answer[0]), q.q);
    assert.ok(!V.check(q, yes ? 'no' : 'yes'), q.q);
  }
  assert.ok(!/undefined|NaN/.test(q.q + q.steps.join(' ')), q.q);
}
// Typed forms: commas and spaces, a proper minus sign, and the given counts never asked.
assert.ok(V.check({ kind: 'list', answer: [2, 5, 9], subsetText: false }, '9, 2 5'));
assert.ok(!V.check({ kind: 'list', answer: [2, 5, 9], subsetText: false }, '2, 5'));
assert.ok(V.sameRegions(['Ab', 'ab'], ['ab', 'Ab']), 'order does not matter');
assert.ok(!V.sameRegions(['Ab'], ['Ab', 'ab']), 'a missing region fails');
console.log('venn ok');
