// Checks for Surds: node checks/surds.js. Answers are worked out here from the question text, not from the generator.
const assert = require('assert');
require('../app.js');
require('../tools/surds.js');
const S = globalThis.TT.surds;
// Brute-force simplest form: find the biggest s with s² dividing n, by trying every s.
const simplestBrute = n => { let s = 1; for (let d = 1; d * d <= n; d++) if (n % (d * d) === 0) s = d; return { s, r: n / (s * s) }; };
assert.equal(S.text(simplestBrute(12).s, simplestBrute(12).r), '2√3');
assert.equal(S.text(simplestBrute(50).s, simplestBrute(50).r), '5√2');
assert.equal(S.text(simplestBrute(36).s, simplestBrute(36).r), '6');
// The check accepts equal forms that are simplest, and rejects the rest.
const q12 = { value: Math.sqrt(12), simplest: '2√3' };
assert.ok(S.check(q12, '2√3').ok && S.check(q12, '2sqrt3').ok && S.check(q12, '2 sqrt(3)').ok);
assert.ok(!S.check(q12, '√12').ok, 'an unsimplified root is not accepted');
assert.ok(!S.check(q12, '3√2').ok, 'a wrong value is rejected');
assert.ok(S.check({ value: 5 / Math.sqrt(2), simplest: '5√2/2' }, '5sqrt(2)/2').ok, 'rationalised form is accepted');
assert.ok(!S.check({ value: 5 / Math.sqrt(2) }, '5/√2').ok, 'a root on the bottom is rejected');
// Every generated question: parse the numbers from its text and work the answer out again.
let seed = 77; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (const lvl of ['easy', 'medium', 'hard']) for (let i = 0; i < 300; i++) {
  const q = S.make(rnd, lvl);
  let independent;
  if (q.kind === 'simplify') {
    const n = +q.q.match(/√(\d+)/)[1]; independent = Math.sqrt(n);
  } else if (q.kind === 'add') {
    const [a, b] = [...q.q.matchAll(/√(\d+)/g)].map(m => Math.sqrt(+m[1])); independent = a + b;
  } else if (q.kind === 'multiply') {
    const [a, b] = [...q.q.matchAll(/√(\d+)/g)].map(m => Math.sqrt(+m[1])); independent = a * b;
  } else {
    const [, k, n] = q.q.match(/(\d+)\/√(\d+)/); independent = +k / Math.sqrt(+n);
  }
  assert.ok(Math.abs(q.value - independent) < 1e-9, `${q.q}: value ${q.value} vs ${independent}`);
  const res = S.check(q, q.simplest);
  assert.ok(res.ok, `${q.q} rejects its own answer ${q.simplest}: ${res.why}`);
  assert.ok(!S.check(q, String(independent + 1)).ok, q.q);
}
// The explore panel's maths: 12 = 2² × 3 and 72 = 6² × 2.
assert.deepEqual(S.split(12), { s: 2, r: 3 });
assert.deepEqual(S.split(72), { s: 6, r: 2 });
assert.ok(S.squareFree(7) && !S.squareFree(12));
// Brackets after the root sign are read; a product of roots gets its own message.
const q2 = { value: 2 * Math.sqrt(2), simplest: '2√2' };
assert.ok(S.check({ value: 2 * Math.sqrt(3), simplest: '2√3' }, '2√(3)').ok, '2√(3) is accepted');
assert.ok(S.check({ value: 2 * Math.sqrt(3), simplest: '2√3' }, '2 sqrt(3)').ok);
const prod = S.check({ value: Math.sqrt(22), simplest: '√22' }, '√2 × √11');
assert.ok(!prod.ok && prod.product && /multiply them together/.test(prod.why), 'product of roots gets its own message');
assert.ok(S.check({ value: Math.sqrt(22), simplest: '√22' }, '√22').ok, 'a single simplest root is accepted');
// Right value but not finished: partial, never ok, never counted as wrong by the tool.
const u1 = S.check({ value: 4 * Math.sqrt(6), simplest: '4√6' }, '√6+3√6');
assert.ok(!u1.ok && u1.partial && /collect the like terms/.test(u1.why), '√6+3√6 is right but unfinished');
const u2 = S.check({ value: 2 * Math.sqrt(2), simplest: '2√2' }, '4√2/2');
assert.ok(!u2.ok && u2.partial && /common factor/.test(u2.why), '4√2/2 is right but unfinished');
assert.ok(!S.check({ value: 2 * Math.sqrt(2), simplest: '2√2' }, '√8').ok && S.check({ value: 2 * Math.sqrt(2), simplest: '2√2' }, '√8').partial, '√8 is right but not simplest');
assert.ok(!S.check({ value: 4 * Math.sqrt(6), simplest: '4√6' }, '3√6').partial, 'a wrong value is not partial');
console.log('surds ok');
