// Checks for the microscope challenge levels: node checks/microscope.js
const assert = require('assert');
require('../app.js');
require('../tools/microscope.js');
const T = globalThis.TT;
const seeded = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const bad = /NaN|undefined|Infinity/;

for (const lv of [1, 2, 3]) {
  const R = seeded(lv * 101);
  for (let i = 0; i < 300; i++) {
    const q = T.miMakeQ(lv, R);
    assert.ok(!bad.test(q.text + ' ' + q.ans + ' ' + q.why), `level ${lv}: ${q.text}`);
    assert.ok(Number.isFinite(q.ans) && q.ans > 0, q.text);
    assert.ok(T.miCheck(q.ans, q.ans) && !T.miCheck(q.ans * 1.01 + 1, q.ans), q.text);
    // Medium is the original question set.
    if (lv === 2) assert.match(q.text, /^(An eyepiece of ×\d+ is used with a ×\d+ objective\. What is the total magnification\?|A cell is \d+ µm long\. In a drawing it is [\d.]+ mm long\. What is the magnification of the drawing\?|A drawing of a cell is [\d.]+ mm long at ×\d+\. What is the actual length of the cell in µm\?|Convert [\d.]+ mm into µm\.)$/);
    // Hard: recompute every answer from the numbers in the question.
    if (lv === 3) {
      const n = (q.text.match(/\d+(\.\d+)?/g) || []).map(Number), near = x => assert.ok(Math.abs(x - q.ans) < 1e-6 * q.ans, `${q.text} → ${q.ans}, expected ${x}`);
      if (/drawing of a cell is .* cm long/.test(q.text)) near(n[0] * 10000 / n[1]);
      else if (/eyepiece and a/.test(q.text)) near(n[2] * 1000 / (n[0] * n[1]));
      else if (/field of view/.test(q.text)) near(n[1] / n[2]);
      else if (/scale bar/.test(q.text)) near(n[2] * n[1] / n[0]);
      else if (/textbook photo/.test(q.text)) near(n[1] * 10000 / n[0]);
      else assert.fail('unknown hard kind: ' + q.text);
    }
  }
}
// Fixed Hard cases, worked by hand.
const fixed = vals => { let i = 0; return () => vals[i++]; };
let q = T.miMakeQ(3, fixed([0, 0.4, 0.4])); // kind 0, act 45 (index 3 of 8), M 400 (index 2 of 6)
assert.equal(q.text, "A student's drawing of a cell is 1.8 cm long. The drawing is at ×400. What is the actual length of the cell in µm?"); assert.equal(q.ans, 45); // 18 000 µm ÷ 400
q = T.miMakeQ(3, fixed([0.5, 0, 0.99])); // kind 2, ×4 objective: 4500 µm, L = 500 → 9 cells
assert.equal(q.ans, 500); assert.match(q.text, /4500 µm across\. About 9 cells/);
q = T.miMakeQ(3, fixed([0.7, 0.5, 0, 0.55])); // kind 3: bar 25 mm = 10 µm, r 2.5 → cell 62.5 mm = 25 µm
assert.match(q.text, /25 mm long represents 10 µm\. A cell on the same drawing is 62\.5 mm/); assert.equal(q.ans, 25);
q = T.miMakeQ(3, fixed([0.9, 0, 0])); // kind 4: 20 µm at ×150 → 0.3 cm
assert.match(q.text, /20 µm across appears 0\.3 cm/); assert.equal(q.ans, 150);
// Easy stays one step with whole numbers.
for (let i = 0; i < 100; i++) assert.ok(Number.isInteger(T.miMakeQ(1).ans));
console.log('microscope challenge checks passed');

// Printable worksheet questions (TT.qmakers): plain text, clean, safe pictures.
{
  const QM = globalThis.TT.qmakers["microscope"], tag = /<\/?[a-z][^>]*>/i, bad = /NaN|undefined|Infinity/;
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
    assert.ok(n >= 160, 'microscope level ' + lv + ': ' + n + ' printable');
  }
}
console.log('microscope worksheet checks passed');
