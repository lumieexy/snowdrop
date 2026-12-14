// Checks for the cells challenge levels: node checks/cells.js
const assert = require('assert');
require('../app.js');
require('../tools/cells.js');
const T = globalThis.TT;
const seeded = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const bad = /NaN|undefined|Infinity|null/;
const PARTS = {
  animal: ['membrane', 'cytoplasm', 'nucleus', 'mito', 'rer', 'ser', 'golgi', 'ribo'],
  plant: ['wall', 'membrane', 'cytoplasm', 'vacuole', 'nucleus', 'chloro', 'mito', 'rer'],
  rbc: ['bicon', 'haem', 'nonuc', 'membrane'],
  roothair: ['hair', 'wall', 'membrane', 'cytoplasm', 'sap', 'nucleus', 'mito'],
  palisade: ['chloro', 'wall', 'membrane', 'vacuole', 'nucleus', 'cytoplasm'],
  neurone: ['dendrite', 'body', 'nucleus', 'axon', 'myelin', 'terminal']
};
const nums = t => (t.match(/\d+(\.\d+)?/g) || []).map(Number);

for (const lv of [1, 2, 3]) {
  const R = seeded(lv * 53);
  for (const cell of Object.keys(PARTS)) for (let i = 0; i < 50; i++) {
    const q = T.ceMakeQ(lv, 'cell', cell, R);
    assert.ok(!bad.test(q.text) && PARTS[cell].includes(q.target), `${lv} ${cell}: ${q.text} → ${q.target}`);
    if (lv === 3) assert.ok(q.target !== 'body', 'cell body has no unambiguous hard clue');
  }
  for (const tab of ['mic', 'osm']) for (let i = 0; i < 300; i++) {
    const q = T.ceMakeQ(lv, tab, 'animal', R);
    assert.ok(!bad.test([q.text, q.ans, q.good, q.bad].join(' ')), `${lv} ${tab}: ${q.text}`);
    assert.ok(T.ceCheck(String(q.ans), q), `${lv} ${tab}: own answer rejected: ${q.text} → ${q.ans}`);
    if (typeof q.ans === 'number') {
      assert.ok(Number.isFinite(q.ans) && !T.ceCheck(String(q.ans + 1), q), q.text);
      if (q.ans < 0) assert.ok(T.ceCheck(String(q.ans).replace('-', '−'), q), 'typographic minus accepted');
    } else assert.ok(!T.ceCheck('xyz', q) && T.ceCheck(' ' + q.ans.toUpperCase() + ' ', q), q.text);
    if (lv === 2 && tab === 'mic') assert.match(q.text, /^(A cell is \d+ µm long\. Its image in a drawing is [\d.]+ mm long\. What is the magnification\? \(number only\)|A drawing of a cell is [\d.]+ mm long and the magnification is ×\d+\. What is the actual length in µm\?)$/);
    if (lv === 2 && tab === 'osm') assert.match(q.text, /^Potato cells have the same water potential as about 0\.3 mol\/dm³ sucrose\. Will a potato strip in [01]\.\d mol\/dm³ sucrose gain or lose mass\? \(type gain or lose\)$/);
    if (/^A potato strip had a mass/.test(q.text)) assert.match(q.text, /mass of \d\.\d\d g\. .* mass was \d\.\d\d g\./, 'both masses to 2 d.p.: ' + q.text);
    if (lv === 3) { // work the Hard answers out again from the question text
      const n = nums(q.text), near = (x, tol = 1e-6) => assert.ok(Math.abs(x - q.ans) <= tol, `${q.text} → ${q.ans}, expected ${x}`);
      if (/How long, in mm/.test(q.text)) near(n[0] * n[1] / 1000);
      else if (/cm long at/.test(q.text)) near(n[0] * 10000 / n[1]);
      else if (/scale bar/.test(q.text)) near(n[2] * n[1] / n[0]);
      else if (/mitochondrion/.test(q.text)) near(n[1] * 1000 / n[0]);
      else if (/straight-line/.test(q.text)) {
        const y = [...q.text.matchAll(/([+−])([\d.]+)%/g)].map(m => (m[1] === '−' ? -1 : 1) * +m[2]);
        near(q.c1 - y[0] * (q.c2 - q.c1) / (y[1] - y[0]), 1e-9); assert.ok(y[0] > 0 && y[1] < 0, q.text);
      } else if (/percentage change/.test(q.text)) near((n[2] - n[0]) / n[0] * 100, 1e-9);
      else if (/turgid or plasmolysed|burst or shrink/.test(q.text)) assert.equal(q.ans, /pure water|distilled/.test(q.text) ? (/Red/.test(q.text) ? 'burst' : 'turgid') : (/Red/.test(q.text) ? 'shrink' : 'plasmolysed'));
      else assert.fail('unknown hard kind: ' + q.text);
    }
  }
}
// Fixed Hard cases worked by hand.
const fixed = vals => { let i = 0; return () => vals[i++]; };
let q = T.ceMakeQ(3, 'mic', 'animal', fixed([0, 0, 0.9])); // 12 µm at ×1500 → 18 000 µm = 18 mm
assert.match(q.text, /12 µm long.*×1500/); assert.equal(q.ans, 18);
q = T.ceMakeQ(3, 'mic', 'animal', fixed([0.9, 0.9, 0.9])); // 2.5 µm mitochondrion at ×40 000 → 100 mm
assert.match(q.text, /2\.5 µm long\. In an electron micrograph it is 100 mm/); assert.equal(q.ans, 40000);
q = T.ceMakeQ(3, 'osm', 'animal', fixed([0, 0.5, 0.5, 0, 0.9])); // iso 0.3, 30 %/(mol/dm³): +9% at 0, −15% at 0.8
assert.match(q.text, /\+9% in 0 mol\/dm³ sucrose and by −15% in 0\.8/); assert.equal(q.ans, 0.3);
assert.ok(T.ceCheck('0.30', q) && T.ceCheck('0.305', q) && !T.ceCheck('0.32', q));
q = T.ceMakeQ(3, 'osm', 'animal', fixed([0.5, 0.3, 0.3])); // 2.40 g, −10% → 2.16 g
assert.match(q.text, /2\.40 g\. .* 2\.16 g/); assert.equal(q.ans, -10); assert.ok(T.ceCheck('-10', q) && T.ceCheck('−10%', q) && !T.ceCheck('10', q));
q = T.ceMakeQ(3, 'osm', 'animal', fixed([0.9, 0.3])); // onion in 1.0 mol/dm³ → plasmolysed
assert.equal(q.ans, 'plasmolysed'); assert.ok(T.ceCheck('Plasmolyzed', q) && !T.ceCheck('turgid', q));
q = T.ceMakeQ(3, 'cell', 'rbc', fixed([0.4])); // rbc parts with clues: bicon, haem, nonuc, membrane → haem
assert.equal(q.target, 'haem'); assert.match(q.text, /Carbon monoxide/);
console.log('cells challenge checks passed');

// Printable worksheet questions (TT.qmakers): plain text, clean, safe pictures.
{
  const QM = globalThis.TT.qmakers["cells"], tag = /<\/?[a-z][^>]*>/i, bad = /NaN|undefined|Infinity/;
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
    assert.ok(n >= 160, 'cells level ' + lv + ': ' + n + ' printable');
  }
}
console.log('cells worksheet checks passed');
