// Checks for the flowchart challenge levels: node checks/flowchart.js
const assert = require('assert');
require('../app.js');
require('../tools/flowchart.js');
const T = globalThis.TT;

const lcg = s => () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
const seen = new Set();
// How many times the run visits the decision box: an independent count from stepping the chart
const visits = (chart, ins) => { let st = T.fcInit(chart, ins.map(String)), n = 0; while (!st.done) { if (st.at === 'd') n++; st = T.fcStep(chart, st); } return n; };
for (const lv of [1, 2, 3]) {
  const rng = lcg(lv * 7 + 3);
  for (let i = 0; i < 300; i++) {
    const q = T.fcMakeQ(lv, rng); seen.add(q.kind);
    assert.ok(!/NaN|undefined|Infinity/.test(q.text + q.answer + q.explain), JSON.stringify(q));
    assert.ok(q.answer !== '' && T.fcCheck(q, q.answer) && T.fcCheck(q, ` "${q.answer}" `), JSON.stringify(q));
    assert.ok(T.FC_PRESETS[q.chart] || T.FC_HARD[q.chart], q.chart);
    const n = q.ins[0];
    if (q.kind === 'hdigits') assert.equal(+q.answer, [...String(n)].reduce((a, d) => a + +d, 0));
    if (q.kind === 'hdouble') assert.equal(+q.answer, Math.ceil(Math.log2(n)));
    if (q.kind === 'hcount') assert.equal(+q.answer, visits(T.FC_PRESETS.sum, [n]));
    if (q.kind === 'hreverse') { const t = +q.text.match(/output (\d+)/)[1]; assert.equal(T.fcRun(T.FC_PRESETS.sum, [q.answer]).outputs[0], String(t)); }
  }
}
assert.deepEqual([...seen].sort(), ['easy', 'hcount', 'hdigits', 'hdouble', 'hreverse', 'trace']);
// Hand-worked Hard cases
assert.equal(T.fcRun(T.FC_HARD.digits, ['4096']).outputs[0], '19');       // 4 + 0 + 9 + 6
assert.equal(T.fcRun(T.FC_HARD.doubling, ['100']).outputs[0], '7');       // 1 → 128 takes 7 doublings
assert.equal(T.fcRun(T.FC_HARD.doubling, ['64']).outputs[0], '6');        // stops exactly at 64
assert.equal(visits(T.FC_PRESETS.sum, [5]), 6);                           // TRUE 5 times, FALSE once
console.log('flowchart ok');

// Printable worksheet questions (TT.qmakers): plain text, clean, safe pictures.
{
  const QM = globalThis.TT.qmakers["flowchart"], tag = /<\/?[a-z][^>]*>/i, bad = /NaN|undefined|Infinity/;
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
    assert.ok(n >= 160, 'flowchart level ' + lv + ': ' + n + ' printable');
  }
}
console.log('flowchart worksheet checks passed');
