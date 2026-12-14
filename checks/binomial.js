// Checks for the binomial distribution and discrete tables: node checks/binomial.js
const assert = require('assert');
require('../app.js');
require('../tools/binomial.js');
const B = globalThis.TT.bn;
const near = (a, b, tol = 1e-6, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} is not ${b} (±${tol})`);

// ---- B(10, 0.3), worked by hand: P(X = 3) = 120 × 0.027 × 0.7⁷
let d = B.dist(10, 0.3);
near(d[3], 120 * 0.027 * 0.7 ** 7, 1e-12); near(d[3], 0.266828, 1e-6);
near(B.range(d, 0, 3), 0.649611, 1e-6);                       // P(X ≤ 3)
near(1 - B.range(d, 0, 2), 0.617217, 1e-6);                   // P(X ≥ 3) = 1 − P(X ≤ 2)
near(B.range(d, 2, 5), B.range(d, 0, 5) - B.range(d, 0, 1), 1e-12);
near(d.reduce((s, p) => s + p, 0), 1, 1e-12);
near(d.reduce((s, p, r) => s + r * p, 0), 3, 1e-12);          // E = np
near(d.reduce((s, p, r) => s + r * r * p, 0) - 9, 2.1, 1e-12);  // Var = np(1 − p)
assert.equal(B.nCr(10, 3), 120); assert.equal(B.nCr(52, 5), 2598960); assert.equal(B.nCr(7, 0), 1);
// ---- Edges: range ends clipped, p = 0 and 1, big n
assert.equal(B.range(d, -5, -1), 0); near(B.range(d, 0, 99), 1, 1e-12); near(B.range(d, 11, 20), 0);
assert.deepEqual(B.dist(4, 0), [1, 0, 0, 0, 0]); assert.deepEqual(B.dist(4, 1), [0, 0, 0, 0, 1]);
d = B.dist(1000, 0.5); assert.ok(d.every(isFinite)); near(d.reduce((s, p) => s + p, 0), 1, 1e-9); near(d[500], 0.0252250181, 1e-9);
// ---- Mode
assert.deepEqual(B.modes(10, 0.3), [3]); assert.deepEqual(B.modes(9, 0.5), [4, 5]); assert.deepEqual(B.modes(4, 0), [0]); assert.deepEqual(B.modes(4, 1), [4]);
assert.deepEqual(B.modes(5, 1 / 3), [1, 2]);                   // (n + 1)p = 2: P(1) = P(2) = 80/243
d = B.dist(5, 1 / 3); near(d[1], d[2], 1e-12); near(d[1], 80 / 243, 1e-12);

// ---- Number reading
assert.equal(B.num('0.2'), 0.2); near(B.num('1/6'), 1 / 6, 1e-15); assert.equal(B.num(' −3 '), -3); assert.equal(B.num('.5'), 0.5);
assert.ok(isNaN(B.num(''))); assert.ok(isNaN(B.num('abc'))); assert.ok(isNaN(B.num('1/'))); assert.ok(isNaN(B.num('2+2')));
assert.equal(B.num('1/0'), Infinity);                         // caught by table(): not finite

// ---- Custom table, worked by hand: x = 1, 2, 3 with 0.2, 0.5, 0.3
let T = B.table([1, 2, 3], [0.2, 0.5, 0.3]);
assert.deepEqual(T.problems, []); near(T.E, 2.1, 1e-12); near(T.E2, 4.9, 1e-12); near(T.V, 0.49, 1e-12);
T = B.table([1, 2, 3, 4, 5, 6], Array(6).fill(1 / 6)); assert.deepEqual(T.problems, []); near(T.E, 3.5, 1e-12); near(T.V, 35 / 12, 1e-12);
assert.ok(B.table([1, 2], [0.5, 0.4]).problems[0].includes('0.9'));
assert.ok(B.table([1, 2], [1.5, -0.5]).problems[0].includes('between 0 and 1'));
assert.ok(B.table([1, 1], [0.5, 0.5]).problems.some(p => p.includes('once')));
assert.ok(B.table([1, NaN], [0.5, 0.5]).problems[0].includes('number'));
assert.ok(B.table([1], [Infinity]).problems[0].includes('number'));
assert.ok(B.table([], []).problems.length);
assert.equal(B.p3(0.266828), '0.267'); assert.equal(B.p3(0), '0'); assert.equal(B.p3(0.649611), '0.650'); assert.equal(B.p3(1), '1'); assert.equal(B.p3(1.2e-7), '1.20e−7');

// ---- Challenge: every level, no broken text, the stored answer (and its 3 s.f. form) passes the Check button's test
for (const lvl of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const c = B.makeQ(lvl);
  assert.ok(!/NaN|undefined|Infinity/.test(c.q + c.how + c.ans) && isFinite(c.ans), `level ${lvl}: ${c.q}`);
  assert.ok(B.accept(c, String(c.ans)) && B.accept(c, String(+c.ans.toPrecision(3))), `level ${lvl} answer refused: ${c.q}`);
  assert.ok(!B.accept(c, String(c.ans * 1.02 + 1e-3)), `level ${lvl} wrong answer accepted: ${c.q}`);
}
// Hard, worked by hand (P(X ≤ 2) = 0.382783, P(X ≤ 5) = 0.952651 for B(10, 0.3))
const H = B.hard, by = (n, p, r) => B.nCr(n, r) * p ** r * (1 - p) ** (n - r);
near(H.between(10, 0.3, 2, 5).ans, by(10, 0.3, 3) + by(10, 0.3, 4) + by(10, 0.3, 5)); near(H.between(10, 0.3, 2, 5).ans, 0.952651 - 0.382783, 2e-6);
assert.equal(H.leastN(0.1, 0.95).ans, 29);                   // 0.9ⁿ < 0.05 ⇒ n > 28.4
assert.equal(H.leastN(0.2, 0.9).ans, 11);                    // 0.8ⁿ < 0.1 ⇒ n > 10.3
let c = H.findN(20, 0.3); assert.equal(c.ans, 20); assert.ok(c.q.includes('E(X) = 6 ') && c.q.includes('Var(X) = 4.2'));
near(H.cond(10, 0.3, 2, 5).ans, (0.952651 - 0.382783) / 0.952651, 3e-6);
const q = 1 - 0.9 ** 10 - 10 * 0.1 * 0.9 ** 9; near(q, 0.2639010709, 1e-9);
near(H.boxes(10, 0.1, 1, 5, 2).ans, 10 * q * q * (1 - q) ** 3, 1e-12);
assert.ok(B.accept({ ans: 0.25 }, '1/4') && !B.accept({ ans: 0.25 }, 'x'));
for (let i = 0; i < 2000; i++) { const q = globalThis.TT.bn.makeQ(3).q; assert.ok(!/exactly 1 of \d+ boxes are/.test(q), q); } // "1 … is rejected"
// Printable worksheet questions: TT.qmakers.binomial gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.binomial.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `binomial printable questions at level ${lv}: ${n}/200`);
}
console.log('binomial ok');
