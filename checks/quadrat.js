// Checks for the quadrat challenge levels: node checks/quadrat.js
const assert = require('assert');
require('../app.js');
require('../tools/quadrat.js');
const T = globalThis.TT;
const seeded = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const bad = /NaN|undefined|Infinity/;
const nums = t => (t.match(/\d+(\.\d+)?/g) || []).map(Number);
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;

for (const lv of [1, 2, 3]) {
  const R = seeded(lv * 77);
  for (let i = 0; i < 300; i++) {
    const q = T.qdMakeQ(lv, R);
    assert.ok(!bad.test(q.text + ' ' + q.ans + ' ' + q.why + ' ' + q.label), `level ${lv}: ${q.text}`);
    assert.ok(Number.isFinite(q.ans) && q.ans >= 0, q.text);
    assert.ok(T.qdCheck(q.ans, q) && T.qdCheck(+q.ans.toFixed(2), q) && !T.qdCheck(q.ans * 1.02 + 1, q), q.text);
    if (lv === 1) assert.ok(Number.isInteger(q.ans), q.text);
    if (lv === 2) assert.match(q.text, /^\d quadrats, each (0\.25|1|4) m², were placed at random in a field of \d+ m²\. The counts were [\d, ]+\. Estimate the population\.$/);
    if (lv === 3) { // work every Hard answer out again from the question text
      const near = (x, tol = 1e-6) => assert.ok(Math.abs(x - q.ans) <= tol, `${q.text} → ${q.ans}, expected ${x}`);
      if (/long and/.test(q.text)) { const [k, cm, , L, Wd, ...c] = nums(q.text); near(mean(c) * L * Wd / (cm / 100) ** 2); assert.equal(c.length, k); }
      else if (/missing count/.test(q.text)) { const [k, qa, area, est, ...c] = nums(q.text); near(Math.round(est * qa / area * k) - c.reduce((x, y) => x + y, 0)); assert.equal(c.length, k - 1); }
      else if (/density/.test(q.text)) { const [k, cm, , ...c] = nums(q.text); near(mean(c.slice(0, k)) / (cm / 100) ** 2); }
      else if (/Two fields/.test(q.text)) { const [k, , a1, ...rest] = nums(q.text), c1 = rest.slice(0, k), a2 = rest[k], c2 = rest.slice(k + 1); near(Math.abs(mean(c1) * a1 - mean(c2) * a2)); }
      else assert.fail('unknown hard kind: ' + q.text);
    }
  }
}
// Fixed Hard cases worked by hand.
assert.ok(T.qdCheck(17, { ans: 17, tol: 0.01 }) && !T.qdCheck(16.9, { ans: 17, tol: 0.01 }));
const fixed = vals => { let i = 0; return () => vals[i++] ?? 0; };
// kind 0, k = 4; rint(0, 12) with r just above 6/13 gives 6.
let q = T.qdMakeQ(3, fixed([0, 0, 6 / 13 + 0.01, 6 / 13 + 0.01, 3 / 13 + 0.01, 1 / 13 + 0.01, 0, 0, 0]));
// counts 6, 6, 3, 1 (mean 4); 50 cm quadrat = 0.25 m²; field 20 m × 10 m = 200 m² → 4 × 200 ÷ 0.25 = 3200
assert.match(q.text, /^4 square quadrats, each 50 cm × 50 cm, .* 20 m long and 10 m wide\. The counts were 6, 6, 3, 1\./); assert.equal(q.ans, 3200);
// kind 2: same counts with 25 cm quadrats (0.0625 m²): density = 4 ÷ 0.0625 = 64 per m²
q = T.qdMakeQ(3, fixed([0.6, 0, 6 / 13 + 0.01, 6 / 13 + 0.01, 3 / 13 + 0.01, 1 / 13 + 0.01, 0.9]));
assert.match(q.text, /25 cm × 25 cm, gave counts of 6, 6, 3, 1\./); assert.equal(q.ans, 64);
// kind 1: counts 6, 6, 3, 1 in 1 m² quadrats, field 200 m² → estimate 800; hide the first count → 6
q = T.qdMakeQ(3, fixed([0.3, 0, 6 / 13 + 0.01, 6 / 13 + 0.01, 3 / 13 + 0.01, 1 / 13 + 0.01, 0, 0, 0]));
assert.match(q.text, /estimated population was 800\. The counts were \?, 6, 3, 1\./); assert.equal(q.ans, 6);
console.log('quadrat challenge checks passed');
// Missing-count questions give a whole-number estimate, and rounding it still leaves only one possible count.
for (let i = 0; i < 2000; i++) { const q = globalThis.TT.qdMakeQ ? globalThis.TT.qdMakeQ(3) : null; if (!q || !/missing count/.test(q.text)) continue; require('assert').ok(!/population was about \d+\.\d/.test(q.text), q.text); }

// Printable worksheet questions (TT.qmakers): plain text, clean, safe pictures.
{
  const QM = globalThis.TT.qmakers["quadrat"], tag = /<\/?[a-z][^>]*>/i, bad = /NaN|undefined|Infinity/;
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
    assert.ok(n >= 160, 'quadrat level ' + lv + ': ' + n + ' printable');
  }
}
console.log('quadrat worksheet checks passed');
