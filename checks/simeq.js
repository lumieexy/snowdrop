// Checks for the Simultaneous equations challenge levels: node checks/simeq.js
const assert = require('assert');
require('../app.js'); require('../equation.js');
require('../tools/simeq.js');
const SE = globalThis.TT.se;
const rnd = Math.random; let seed = 2024;
Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const kinds = new Set();
try {
  for (const lvl of [1, 2, 3]) for (let i = 0; i < 300; i++) {
    const q = SE.makeQ(lvl), [u, v] = q.v || ['x', 'y'];
    assert.ok(!/NaN|undefined|Infinity/.test(q.text + q.x + q.y + (q.why || '')), JSON.stringify(q));
    assert.ok(Number.isInteger(q.x) && Number.isInteger(q.y));
    // the stored answer satisfies both equations, and they have one solution
    q.e.forEach(([a, b, c]) => assert.equal(a * q.x + b * q.y, c, JSON.stringify(q)));
    assert.notEqual(q.e[0][0] * q.e[1][1], q.e[1][0] * q.e[0][1]);
    assert.ok(SE.isRight(q, `${u} = ${q.x}, ${v} = ${q.y}`) && SE.isRight(q, `${q.x}, ${q.y}`.replace(/-/g, '−')), JSON.stringify(q));
    assert.ok(!SE.isRight(q, `${u} = ${q.x + 1}, ${v} = ${q.y}`) && !SE.isRight(q, ''));
    if (lvl === 3) {
      kinds.add(q.kind);
      const s = SE.solve(q.e[0], q.e[1]);   // independent: the exact solver agrees
      assert.equal(s.x.n / s.x.d, q.x); assert.equal(s.y.n / s.y.d, q.y);
    }
  }
} finally { Math.random = rnd; }
assert.equal(kinds.size, 5);
// Fixed cases by hand
assert.ok(SE.isRight({ x: 2, y: -1, v: ['m', 'c'] }, 'c = -1, m = 2'));                 // by name, any order
assert.ok(SE.isRight({ x: 12, y: 7 }, 'x=12 y=7'));   // 2A + 3C = 45, A + C = 19 → A = 12, C = 7
assert.equal(2 * 12 + 3 * 7, 45);
// Printable worksheet questions: TT.qmakers.simeq gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.simeq.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `simeq printable questions at level ${lv}: ${n}/200`);
}
console.log('simeq checks passed');
