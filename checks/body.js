// Checks for the body challenge levels: node checks/body.js
const assert = require('assert');
require('../app.js');
require('../tools/body.js');
const T = globalThis.TT;
const seeded = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const bad = /NaN|undefined|Infinity|null/;
const ids = Object.keys(T.BY_ORGANS);

for (const lv of [1, 2, 3]) {
  const R = seeded(lv * 19);
  let prev = null;
  for (let i = 0; i < 300; i++) {
    const parts = ids.slice(i % 10, i % 10 + 8), q = T.byMakeQ(lv, parts, prev, R);
    assert.ok(!bad.test(q.text) && T.BY_ORGANS[q.id], `level ${lv}: ${q.text} → ${q.id}`);
    assert.ok(T.byCheck(q.id, T.BY_ORGANS[q.id][0]), 'the organ name is accepted: ' + q.id);
    assert.notEqual(q.id, prev, 'never the same answer twice in a row');
    assert.equal(q.glow, lv < 3);
    if (lv < 3) assert.ok(parts.includes(q.id), 'Easy/Medium pick a visible organ');
    if (lv === 2) assert.equal(q.text, 'One organ is glowing orange (labels are hidden). Type its name.');
    if (lv === 1) assert.ok(q.text.includes(`starts with “${T.BY_ORGANS[q.id][0][0]}”`), q.text);
    if (lv === 3) assert.ok(!new RegExp(`\\b${T.BY_ORGANS[q.id][0]}\\b`, 'i').test(q.text), 'Hard question gives away its answer: ' + q.text);
    prev = q.id;
  }
}
// Hard answers worked out independently.
const hard = text => { for (let i = 0; i < 4000; i++) { const q = T.byMakeQ(3, ids, null, seeded(i * 7919 + 1)); if (q.text.startsWith(text)) return q; } assert.fail('not generated: ' + text); };
assert.ok(T.byCheck(hard('Food passes: stomach → ? → large intestine').id, 'small intestine'));
assert.ok(T.byCheck(hard('Blood flows: right atrium → ? → pulmonary artery').id, 'right ventricle'));
assert.ok(T.byCheck(hard('Blood flows: pulmonary artery → ? → pulmonary vein').id, 'lungs'));
assert.ok(T.byCheck(hard('Air passes: trachea → ? → bronchioles').id, 'bronchi'));
assert.ok(T.byCheck(hard('Which valve stops blood flowing back from the left ventricle').id, 'bicuspid valve'));
assert.ok(T.byCheck(hard('Which blood vessel is the only artery that carries deoxygenated blood').id, 'pulmonary artery'));
assert.ok(T.byCheck(hard('Which organ breaks down excess amino acids').id, 'liver'));
assert.ok(!T.byCheck(hard('Which chamber of the heart has the thickest').id, 'heart'));
console.log('body challenge checks passed');

// Printable worksheet questions (TT.qmakers): plain text, clean, safe pictures.
{
  const QM = globalThis.TT.qmakers["body"], tag = /<\/?[a-z][^>]*>/i, bad = /NaN|undefined|Infinity/;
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
    assert.ok(lv === 3 ? n >= 160 : n === 0, 'body' + ' level ' + lv + ': ' + n);
  }
}
console.log('body worksheet checks passed');
