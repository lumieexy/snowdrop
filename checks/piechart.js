// Checks for the pie chart challenges at Easy / Medium / Hard: node checks/piechart.js
const assert = require('assert');
require('../app.js');
require('../tools/piechart.js');
const T = globalThis.TT, H = T.pieHardQ;
const bad = /NaN|undefined|Infinity/;
const pies = [[[12, 8, 6, 4], ['Bus', 'Walk', 'Car', 'MRT']], [[7, 3, 0, 11, 9], ['A', 'B', 'C', 'D', 'E']], [[5], ['Only']]];

for (const [vals, names] of pies) for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const pie = T.pieSlices(vals), ch = T.pieQ(pie, names, lv), s = JSON.stringify(ch);
  assert.ok(Array.isArray(ch) && !bad.test(ch.join('|')), s);
  assert.ok(T.pieCheck(ch, String(ch[4])).ok && T.pieCheck(ch, String(ch[1])).ok, 'key rejected: ' + s);
  assert.ok(!T.pieCheck(ch, String(ch[1] + 2)).ok, s);
}
assert.equal(T.pieQ(null, [], 3), null);
const ks = new Set(); for (let i = 0; i < 300; i++) ks.add(T.pieQ(T.pieSlices([12, 8, 6, 4]), ['a', 'b', 'c', 'd'], 3).kind); assert.equal(ks.size, T.pieHard.length);
// Hard, worked by hand.
assert.equal(H.total('Bus', 72, 30)[1], 150);             // 72° = 30 → 360° = 150
assert.equal(H.ratio([2, 3, 4], 2)[1], 160);              // 9 parts = 360°, 4 parts
assert.equal(H.ratio([1, 3, 5], 0)[1], 40);
assert.equal(H.pctDiff(35, 20, 240)[1], 36);              // 15% of 240
assert.ok(T.pieCheck(H.both('Bus', 'Car', 18, 30), '216').ok); // 18/30 × 360
// Printable worksheet questions: TT.qmakers.piechart gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.piechart.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `piechart printable questions at level ${lv}: ${n}/200`);
}
console.log('piechart ok');
