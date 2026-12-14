// Checks for the column-method challenges at Easy / Medium / Hard: node checks/columns.js
const assert = require('assert');
require('../app.js');
require('../tools/columns.js');
const C = globalThis.TT.col, H = C.hardQ;
const bad = /NaN|undefined|Infinity/;
const calc = { add: (a, b) => String(a + b), sub: (a, b) => String(a - b), mul: (a, b) => String(a * b), div: (a, b) => Math.floor(a / b) + (a % b ? ' r ' + a % b : '') };

for (const o of ['add', 'sub', 'mul', 'div']) for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = C.makeQ(o, lv), s = JSON.stringify(q);
  assert.ok(!bad.test(q.t + q.ans + (q.why || '')), s);
  assert.ok(C.checkQ(q, q.ans, o).ok, 'key rejected: ' + s);
  assert.ok(!C.checkQ(q, '1' + q.ans, o).ok && !C.checkQ(q, '', o).ok, s);
  assert.ok(q.a >= 0 && q.b > 0 && !C[o](q.a, q.b).error, s);   // "step by step" can show it
  if (!q.why) assert.equal(q.ans, calc[o](q.a, q.b), s);       // worked out independently
  if (lv === 1) assert.ok(q.a < 100 && q.b < 100, s);
}
for (const o of ['add', 'sub', 'mul', 'div']) { const ks = new Set(); for (let i = 0; i < 300; i++) ks.add(C.makeQ(o, 3).kind); assert.equal(ks.size, C.hard[o].length, o); }
// Hand-worked Hard answers.
assert.equal(H.calc('sub', 50004, 2768).ans, '47236');
assert.ok(C.checkQ(H.calc('add', 48976, 7859), '56 835', 'add').ok);
assert.equal(H.calc('mul', 2863, 39).ans, '111657');
assert.equal(H.calc('div', 28039, 4).ans, '7009 r 3');
assert.equal(H.buses(245, 9).ans, '28');      // 27 r 2 → 28 buses
assert.equal(H.packs(835, 7).ans, '119');     // 119 r 2 → 119 trays
assert.equal(H.boxes(125, 48).ans, '6000');
// Printable worksheet questions: TT.qmakers.columns gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.columns.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `columns printable questions at level ${lv}: ${n}/200`);
}
console.log('columns ok');
