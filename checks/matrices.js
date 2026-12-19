// Checks for Matrices: node checks/matrices.js
// Products are worked out by hand from the rows and columns here, not with the tool's own multiply function.
const assert = require('assert');
require('../app.js');
require('../tools/matrices.js');
const M = globalThis.TT.matrices;
// Hand-checked example: [1 2; 3 4] × [2 0; 1 5] = [4 10; 10 20]
assert.deepEqual(M.mul([[1, 2], [3, 4]], [[2, 0], [1, 5]]), [[4, 10], [10, 20]]);
// Any order: a 2×3 times a 3×2 gives 2×2; 3×2 times 2×3 gives 3×3.
assert.deepEqual(M.shape(M.mul([[1, 0, 2], [0, 1, 1]], [[1, 2], [3, 4], [5, 6]])), [2, 2]);
assert.deepEqual(M.shape(M.mul([[1, 2], [3, 4], [5, 6]], [[1, 0, 2], [0, 1, 1]])), [3, 3]);
assert.equal(M.mul([[1, 2, 3]], [[1, 2, 3]]), null, 'a 1×3 cannot multiply a 1×3');
assert.deepEqual(M.scal(3, [[1, -2]]), [[3, -6]]);
assert.deepEqual(M.add([[1, 2]], [[5, 6]], -1), [[-4, -4]]);
assert.deepEqual(M.parse('1, 2; 3, 4'), [[1, 2], [3, 4]]);
assert.deepEqual(M.parse('1 2\n3 4'), [[1, 2], [3, 4]]);
assert.deepEqual(M.parse('−1, 2'), [[-1, 2]], 'proper minus sign');
let seed = 77; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (const lvl of ['easy', 'medium', 'hard']) for (let i = 0; i < 300; i++) {
  const q = M.make(rnd, lvl);
  assert.ok(!/determinant|inverse|NaN|undefined/i.test(q.q + q.steps.join(' ')), q.q);
  if (q.kind === 'scalar') assert.ok(M.check(q, q.answer.map(r => r.join(', ')).join('; ')), q.q);
  if (q.kind === 'add') {
    const want = q.A.map((r, a) => r.map((v, b) => v + q.sg * q.B[a][b]));
    assert.deepEqual(q.answer, want, q.q);
    assert.ok(!M.check(q, q.answer.map(r => r.map(v => v + 1).join(', ')).join('; ')), q.q);
  }
  if (q.kind === 'mult') {
    // Entry by entry: row i of A, column j of B, added up.
    const [m, n] = M.shape(q.A), [n2, p] = M.shape(q.B);
    assert.equal(n, n2, 'the product is defined');
    for (let i = 0; i < m; i++) for (let j = 0; j < p; j++) {
      let s = 0; for (let k = 0; k < n; k++) s += q.A[i][k] * q.B[k][j];
      assert.equal(q.answer[i][j], s, `entry (${i + 1}, ${j + 1})`);
    }
    assert.ok(M.check(q, q.answer.map(r => r.join(', ')).join('; ')), q.q);
  }
  if (q.kind === 'nomul') assert.ok(M.shape(q.A)[1] !== M.shape(q.B)[0], 'columns of A differ from rows of B');
  if (q.kind === 'interpret') {
    assert.equal(q.answer[0], q.tab[q.row][q.col], q.q);
    assert.ok(M.check(q, String(q.answer[0])), q.q);
    assert.ok(q.row < q.tab.length, 'the row exists');
  }
}
console.log('matrices ok');
