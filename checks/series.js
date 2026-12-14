// Checks for sequences and series: node checks/series.js
const assert = require('assert');
require('../app.js');
require('../tools/series.js');
const S = globalThis.TT.ser;
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} is not ${b} (±${tol})`);

// ---- AP
assert.equal(S.apTerm(3, 2, 8), 17);
assert.equal(S.apSum(3, 2, 8), 80);
assert.equal(S.apSum(1, 1, 100), 5050);
assert.equal(S.apSum(10, -3, 5), 20);
// ---- GP
assert.equal(S.gpTerm(3, 2, 5), 48);
near(S.gpSum(1, 0.5, 10), 1023 / 512);
assert.equal(S.gpSum(4, 1, 7), 28);          // r = 1: no division by zero
assert.equal(S.gpSum(2, -1, 5), 2);          // 2 − 2 + 2 − 2 + 2
near(S.gpSum(5, -0.5, 6), 5 * (1 - 1 / 64) / 1.5);
// ---- Formulas match brute-force sums, many times over
for (let i = 0; i < 500; i++) {
  const a = Math.round(Math.random() * 40 - 20) / 2, d = Math.round(Math.random() * 20 - 10) / 2, r = Math.round(Math.random() * 60 - 30) / 20, n = 1 + Math.floor(Math.random() * 30);
  near(S.apSum(a, d, n), S.sigma(k => S.apTerm(a, d, k), 1, n), 1e-9);
  near(S.gpSum(a, r, n), S.sigma(k => S.gpTerm(a, r, k), 1, n), 1e-9);
}
// ---- Sum to infinity and the |r| < 1 condition
assert.equal(S.sumInf(6, 0.5), 12);
near(S.sumInf(9, -1 / 3), 6.75);
assert.equal(S.sumInf(3, 1), null);
assert.equal(S.sumInf(3, -1), null);
assert.equal(S.sumInf(3, 1.2), null);
near(S.gpSum(6, 0.5, 60), 12, 1e-12);       // partial sums approach S∞
assert.equal(S.gpNFor(1, 0.5, 1.99), 8);     // S7 = 1.984…, S8 = 1.992…
assert.equal(S.gpNFor(1, 0.5, 2), null);     // never passes S∞
// ---- Sigma
assert.equal(S.sigma(k => k * k, 1, 10), 385);
assert.equal(S.sigma(k => 2 ** k, 1, 5), 62);
assert.equal(S.sigma(k => k, 5, 4), 0);     // empty sum
// ---- Recurrences: the stated limit is a fixed point, and stable ones converge to it from u₁ in the slider range
S.REC.forEach(q => near(q.f(q.L), q.L, 1e-12));
[0, 1, 2, 3].forEach(i => [0.5, 1, 4].forEach(u1 => { const u = S.iterate(S.REC[i].f, u1, 60); near(u[u.length - 1], S.REC[i].L, 1e-6); }));
const un = S.iterate(S.REC[4].f, 2, 10); assert.ok(Math.abs(un[9] - 1) > 100);   // 2u − 1 runs away from 1
assert.deepEqual(S.iterate(u => u / 2 + 3, 0, 4), [0, 3, 4.5, 5.25]);
assert.deepEqual(S.iterate(u => 2 + 1 / u, 0, 5), [0]);                           // stops at a non-finite term
// ---- Challenge questions: every level, no broken text, the stored answer passes the Check button's own test
for (const lvl of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const c = S.makeQ(lvl);
  assert.ok(!/NaN|undefined|Infinity/.test(c.q + c.how + c.ans) && isFinite(c.ans), `level ${lvl}: ${c.q}`);
  assert.ok(S.accept(c, String(c.ans)) && S.accept(c, String(c.ans).replace('-', '−')), `level ${lvl} answer refused: ${c.q}`);
  assert.ok(!S.accept(c, String(c.ans + Math.max(1, Math.abs(c.ans) * 0.01))), `level ${lvl} wrong answer accepted: ${c.q}`);
}
// Hard, worked by hand
const H = S.hard;
assert.equal(H.twoTerms(2, 3, 4, 10, 20).ans, 610);       // u4 = 11, u10 = 29 ⇒ d = 3, a = 2; S20 = 10(4 + 57)
assert.ok(H.twoTerms(2, 3, 4, 10, 20).q.includes('11') && H.twoTerms(2, 3, 4, 10, 20).q.includes('29'));
assert.equal(H.leastN(1, 1, 2, 1).ans, 7);                // (1/2)ⁿ < 0.01: 1/128
assert.equal(H.leastN(10, 2, 3, 1).ans, 12);              // n > ln 0.01 / ln(2/3) = 11.36
[[5, 3, 4, 0.1], [7, 4, 5, 0.5], [2, 1, 3, 1]].forEach(([a, p, q, pct]) => assert.equal(H.leastN(a, p, q, pct).ans, Math.floor(Math.log(pct / 100) / Math.log(p / q)) + 1));
assert.equal(H.sigmaAP(3, -2, 5, 14).ans, 265);           // 13 + 16 + … + 40, 10 terms
assert.equal(H.gpTwo(2, 3, 6).ans, 728);                  // u2 = 6, u5 = 162 ⇒ r = 3, a = 2
assert.equal(H.multiples(7, 100, 500).ans, 17157);        // 105 + 112 + … + 497, 57 terms
assert.ok(S.accept({ ans: 0.75 }, '3/4') && !S.accept({ ans: 0.75 }, 'abc'));
// Text: ordinals read right (2nd, not 2th) and "between" never lands on a multiple.
for (const lv of [1, 2, 3]) for (let i = 0; i < 2000; i++) {
  const q = S.makeQ(lv).q;
  for (const [, n] of q.matchAll(/\b(\d+)th\b/g)) assert.ok(n % 10 > 3 || n % 10 === 0 || (n % 100 > 10 && n % 100 < 14), q);
  const m = q.match(/multiples of (\d+) between (\d+) and (\d+)/); if (m) assert.ok(m[2] % m[1] && m[3] % m[1], q);
}
assert.ok(/The 2nd term .* the 11th term/.test(H.twoTerms(3, 2, 2, 11, 20).q));
// Printable worksheet questions: TT.qmakers.series gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.series.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `series printable questions at level ${lv}: ${n}/200`);
}
console.log('series ok');
