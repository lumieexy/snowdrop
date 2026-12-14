// Checks for the Shapes & solids challenge levels: node checks/shapes.js
const assert = require('assert');
require('../app.js');
require('../tools/shapes.js');
const T = globalThis.TT, Q = T.shapesQ;
const rnd = Math.random; let seed = 4242;
Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const kinds = new Set();
try {
  for (const lvl of [1, 2, 3]) for (let i = 0; i < 300; i++) {
    const c = Q.make(lvl), p = c.p;
    assert.ok(!/NaN|undefined|Infinity/.test(c.q + c.ans + (c.why || '')), JSON.stringify(c));
    assert.ok(Number.isFinite(c.ans) && c.ans >= 0, JSON.stringify(c));
    assert.ok(Q.isRight(c, String(c.ans)) && !Q.isRight(c, String(c.ans + 1)), JSON.stringify(c));
    if (lvl === 3) {
      kinds.add(c.kind);
      if (c.kind === 'interior') { assert.ok(Number.isInteger(c.ans)); assert.equal(c.ans + 360 / p.n, 180); }
      if (c.kind === 'exterior') assert.equal(c.ans * p.e, 360);
      if (c.kind === 'height') assert.equal(p.l * p.w * c.ans, p.V);
      if (c.kind === 'tank') assert.ok(Math.abs(c.ans * 1000 - p.l * p.w * p.h * p.f[0] / p.f[1]) < 1e-6);
      if (c.kind === 'prism') { const F = c.ans, n = p.n; if (p.k === 'edges') assert.equal(F, p.pyr ? 2 * n : 3 * n); }
      if (c.kind === 'surface') assert.equal(c.ans, 2 * (p.l * p.w + p.l * p.h + p.w * p.h));
    }
  }
} finally { Math.random = rnd; }
assert.equal(kinds.size, 6);
// Fixed cases by hand
assert.equal(180 * (8 - 2) / 8, 135);                                            // regular octagon
assert.ok(Q.isRight({ ans: 2 * (5 * 4 + 5 * 3 + 4 * 3) }, '94'));                 // 5×4×3 cuboid surface area
assert.ok(Q.isRight({ ans: 30 * 20 * 40 * 3 / 4 / 1000 }, '18'));                // 3/4 of a 30×20×40 tank = 18 ℓ
assert.ok(!Q.isRight({ ans: 5 }, '') && !Q.isRight({ ans: 5 }, 'five'));
// Printable worksheet questions: TT.qmakers.shapes gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.shapes.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `shapes printable questions at level ${lv}: ${n}/200`);
}
console.log('shapes checks passed');
