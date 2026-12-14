// Checks for the chi-squared test: node checks/chisquare.js
const assert = require('assert');
require('../app.js');
require('../tools/chisquare.js');
const C = globalThis.TT.chi;
const near = (a, b, tol, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} is not ${b} (±${tol})`);

// ---- Critical values at p = 0.05 against the printed table
[[1, 3.841], [2, 5.991], [3, 7.815], [4, 9.488], [5, 11.070], [6, 12.592], [10, 18.307]].forEach(([k, v]) => near(C.crit(k), v, 5e-4, 'df ' + k));
near(C.crit(1, 0.01), 6.635, 5e-4); near(C.crit(3, 0.01), 11.345, 5e-4);
// CDF: df 2 is exponential, P = 1 − e^(−x/2); df 1 at 3.841 is 0.95
near(C.cdf(3, 2), 1 - Math.exp(-1.5), 1e-12); near(C.cdf(3.841459, 1), 0.95, 1e-6); near(C.cdf(30, 4), 1 - 16 * Math.exp(-15), 1e-12);   // df 4: P = 1 − e^(−x/2)(1 + x/2)

// ---- Mendel's dihybrid cross, worked by hand: N = 556, E = 312.75, 104.25, 104.25, 34.75
let r = C.test([315, 108, 101, 32], [9, 3, 3, 1]);
assert.equal(r.N, 556); assert.equal(r.df, 3);
[312.75, 104.25, 104.25, 34.75].forEach((e, i) => near(r.E[i], e, 1e-9));
near(r.chi, 0.016187 + 0.134892 + 0.101319 + 0.217626, 1e-5);   // 0.470024
assert.ok(!r.reject && !r.lowE); near(r.p, 0.9254, 1e-3);
assert.equal(C.conclude(r, '9:3:3:1'), 'The calculated χ² value of 0.470 is less than the critical value of 7.815 at 3 degrees of freedom and p = 0.05. The probability that the difference between the observed and expected results is due to chance is more than 0.05. The difference is not significant and is due to chance, so the null hypothesis is not rejected: the results fit a 9:3:3:1 ratio.');
// ---- 3:1 that does not fit: 60 : 40, E = 75, 25 → χ² = 3 + 9 = 12
r = C.test([60, 40], [3, 1]); near(r.chi, 12, 1e-12); assert.ok(r.reject); assert.equal(r.df, 1);
assert.ok(C.conclude(r, '3:1').includes('greater than the critical value of 3.841 at 1 degree of freedom') && C.conclude(r, '3:1').includes('null hypothesis is rejected'));
// ---- Small expected counts flagged
assert.ok(C.test([10, 2, 3, 1], [9, 3, 3, 1]).lowE);
// ---- Bad input
assert.ok(C.test([1, 2], [9, 3, 3, 1]).error); assert.ok(C.test([0, 0], [1, 1]).error); assert.ok(C.test([NaN, 3], [1, 1]).error);
assert.ok(C.test([-1, 3], [1, 1]).error); assert.ok(C.test([1e300, 3], [1, 1]).error); assert.ok(C.test([1.5, 3], [1, 1]).error);
// ---- Ratio parsing
assert.deepEqual(C.parse('9:3:3:1'), [9, 3, 3, 1]); assert.deepEqual(C.parse(' 15 : 1 '), [15, 1]);
assert.equal(C.parse('3'), null); assert.equal(C.parse('3:0'), null); assert.equal(C.parse('a:b'), null); assert.equal(C.parse(''), null);

// ---- Challenge questions (Easy / Medium / Hard) ----
const seeded = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const bad = /NaN|undefined|Infinity/;
const myChi = (obs, ratio) => { const N = obs.reduce((a, b) => a + b, 0), R = ratio.reduce((a, b) => a + b, 0); return obs.reduce((a, o, i) => a + (o - N * ratio[i] / R) ** 2 / (N * ratio[i] / R), 0); };
const CRIT = { 1: 3.841, 2: 5.991, 3: 7.815 };
const seen = new Set();
for (const lv of [1, 2, 3]) {
  const rng = seeded(lv * 101);
  for (let i = 0; i < 300; i++) {
    const q = C.makeQ(lv, rng); seen.add(lv + q.kind);
    for (const v of [q.text, q.show, q.work, String(q.ans)]) assert.ok(typeof v === 'string' && v && !bad.test(v), `${lv} ${q.kind}: ${v}`);
    assert.ok(C.ok(q, q.show), `shown answer accepted: ${q.text} ${q.show}`);
    if (q.choices) { assert.ok(q.choices.includes(q.ans)); assert.ok(!C.ok(q, q.choices.find(c => c !== q.ans))); }
    else { assert.ok(C.ok(q, String(q.ans))); assert.ok(!C.ok(q, String(q.ans + 1))); }
    // Hard answers worked out again here, independently of the tool.
    if (q.kind === 'term') assert.ok(+q.text.match(/O = (-?\d+)/)[1] > 0, q.text);
    if (q.kind === 'dihybrid') { near(q.ans, myChi(q.obs, q.ratio), 1e-9); assert.equal(+q.text.match(/(\d+) offspring/)[1], q.obs.reduce((a, b) => a + b, 0), 'stated total = sum of classes: ' + q.text); }
    if (q.kind === 'reverse') { const E2 = q.N / 4, O2 = q.ans; near(myChi([q.N - O2, O2], [3, 1]), q.chi, 5e-4); assert.ok(O2 < E2); }
    if (q.kind === 'which') { const fits = q.choices.filter(x => myChi(q.obs, x.split(':').map(Number)) < CRIT[2]); assert.deepEqual(fits, [q.ans], q.text); }
    if (q.kind === 'min') { const D = q.ans, N = q.N; assert.ok(myChi([D, N - D], [1, 1]) > CRIT[1] && myChi([D - 1, N - D + 1], [1, 1]) < CRIT[1], q.text); }
    if (q.kind === 'sig') { const o = q.text.match(/counts are ([\d, ]+)\./)[1].split(', ').map(Number), rt = q.text.match(/a ([\d:]+) ratio/)[1].split(':').map(Number);
      assert.equal(q.ans.startsWith('Significant'), myChi(o, rt) > CRIT[rt.length - 1]); }
  }
}
['1exp', '1df', '1term', '2chi', '2sig', '3dihybrid', '3reverse', '3which', '3min'].forEach(k => assert.ok(seen.has(k), 'kind made: ' + k));
// Fixed cases worked by hand: 3:1 with 120 offspring and 24 recessive → χ² = 36/90 + 36/30 = 1.6; 1:1 with 100 offspring needs 60 (χ² = 4 > 3.841; 59 gives 3.24).
near(myChi([96, 24], [3, 1]), 1.6, 1e-12); assert.ok(C.ok({ ans: 1.6, tol: 0.02 }, '1.60') && !C.ok({ ans: 1.6, tol: 0.02 }, '1.7'));
console.log('chisquare ok');
// The stated total in "which ratio fits" must equal the counts given.
for (let i = 0; i < 2000; i++) { const q = globalThis.TT.chi.makeQ(3); if (q.kind !== 'which') continue; const m = q.text.match(/gives (\d+) offspring/); require('assert').equal(+m[1], q.obs.reduce((a, b) => a + b, 0), q.text); }
console.log('chisquare totals ok');

// Printable worksheet questions (TT.qmakers): plain text, clean, safe pictures.
{
  const QM = globalThis.TT.qmakers["chisquare"], tag = /<\/?[a-z][^>]*>/i, bad = /NaN|undefined|Infinity/;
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
    assert.ok(n >= 160, 'chisquare level ' + lv + ': ' + n + ' printable');
  }
}
console.log('chisquare worksheet checks passed');
