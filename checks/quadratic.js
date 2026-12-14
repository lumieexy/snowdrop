// Checks for the Quadratic explorer challenge levels: node checks/quadratic.js
const assert = require('assert');
require('../app.js');
require('../tools/quadratic.js');
const T = globalThis.TT, Q = T.qdQ;
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} is not ${b}`);
const rnd = Math.random; let seed = 99;
Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const kinds = new Set();
try {
  for (const lvl of [1, 2, 3]) for (let i = 0; i < 300; i++) {
    const q = Q.make(lvl), p = q.p;
    assert.ok(!/NaN|undefined|Infinity/.test(q.text + q.a + q.hint + q.work), JSON.stringify(q));
    assert.ok(Q.isRight(q, String(q.a)) && Q.isRight(q, T.qdFrac(q.a).replace('/', '/')), 'own answer rejected ' + JSON.stringify(q));
    if (q.tol > 1e-6) assert.ok(Q.isRight(q, q.a.toFixed(2)));
    assert.ok(!Q.isRight(q, String(q.a + 0.5)));
    if (lvl === 3) kinds.add(q.kind);
    // Independent working
    if (q.kind === 'formula') { near(p.a * q.a * q.a + p.b * q.a + p.c, 0, 1e-8); assert.ok(q.a >= (-p.b) / (2 * p.a) - 1e-9); }
    if (q.kind === 'equal') near(p.b * p.b - 4 * q.a, 0);
    if (q.kind === 'tp') { const h = -p.b / (2 * p.a); near(q.a, p.a * h * h + p.b * h + p.c); }
    if (q.kind === 'area') { near(q.a * (q.a + p.p), p.A); assert.ok(q.a > 0); }
    if (q.kind === 'reverse') { const b = -2 * p.h; near(p.h * p.h + b * p.h + q.a, p.k); }
    if (q.kind === 'solve') near(q.a * q.a + p.b * q.a + p.c, 0);
  }
} finally { Math.random = rnd; }
assert.equal(kinds.size, 5);
// Fixed Hard cases worked by hand
assert.ok(Q.isRight({ a: 49 / 4, tol: 1e-9 }, '49/4') && Q.isRight({ a: 49 / 4, tol: 1e-9 }, '12.25'));   // x² − 7x + k: k = 49/4
near(T.qdInfo(2, 3, -3).vertex.y, -33 / 8);                               // 2x² + 3x − 3 → k = −33/8
near(T.qdInfo(1, 3, -5).roots[1], (-3 + Math.sqrt(29)) / 2);              // larger root ≈ 1.19
assert.ok(Q.isRight({ a: (-3 + Math.sqrt(29)) / 2, tol: 0.0051 }, '1.19') && !Q.isRight({ a: (-3 + Math.sqrt(29)) / 2, tol: 0.0051 }, '1.2'));
assert.ok(!Q.isRight({ a: 0, tol: 1e-9 }, '') && !Q.isRight({ a: 1, tol: 1e-9 }, '1/0'));
// Printable worksheet questions: TT.qmakers.quadratic gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.quadratic.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `quadratic printable questions at level ${lv}: ${n}/200`);
}
console.log('quadratic checks passed');
