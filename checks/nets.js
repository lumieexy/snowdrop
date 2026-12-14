// Checks for the Nets of solids challenge levels: node checks/nets.js
const assert = require('assert');
require('../app.js');
require('../tools/nets.js');
const T = globalThis.TT, Q = T.netQ;
const rnd = Math.random; let seed = 6060;
Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const kinds = new Set();
try {
  for (const lvl of [1, 2, 3]) for (let i = 0; i < 300; i++) {
    const ch = Q.make(lvl), p = ch.p;
    assert.ok(!/NaN|undefined|Infinity/.test(ch.q + ch.ans + ch.why + ch.hint), JSON.stringify(ch));
    assert.ok(ch.ans > 0 && Q.isRight(ch, String(ch.ans)) && !Q.isRight(ch, String(ch.ans + 1)), JSON.stringify(ch));
    kinds.add(lvl + ch.kind);
    if (ch.kind === 'cuboid') assert.equal(ch.ans, 2 * (p.l * p.w + p.l * p.h + p.w * p.h));
    if (ch.kind === 'pyramid') assert.equal(ch.ans, p.b * p.b + 2 * p.b * p.l);
    if (ch.kind === 'cubeBack') assert.equal(6 * ch.ans ** 2, p.A);
    if (ch.kind === 'cuboidBack') assert.equal(2 * (p.l * p.w + (p.l + p.w) * ch.ans), p.A);
    if (ch.kind === 'openBox') assert.equal(ch.ans, p.l * p.w + 2 * p.h * (p.l + p.w));
    if (ch.kind === 'cylinder') { const A = 2 * Math.PI * p.r * (p.h + (p.closed ? p.r : 0)); assert.ok(Q.isRight(ch, A.toFixed(1))); }
    if (ch.kind === 'prismBack') assert.equal(p.b * p.t + (p.b + p.t + Math.hypot(p.b, p.t)) * ch.ans, p.A);
  }
} finally { Math.random = rnd; }
assert.equal([...kinds].filter(k => k[0] === '3').length, 5);
// Fixed cases by hand
assert.ok(Q.isRight({ ans: 2 * (6 * 4 + 6 * 3 + 4 * 3), tol: 0 }, '108'));                 // 6 × 4 × 3 cuboid
const cyl = { ans: +(2 * Math.PI * 7 * 7 + 2 * Math.PI * 7 * 10).toFixed(2), tol: .05 + 747.70 * .0005 };
assert.ok(Q.isRight(cyl, '747.7') && Q.isRight(cyl, '747.8') && !Q.isRight(cyl, '750'));     // 238π ≈ 747.7; 3.142 gives 747.8
assert.ok(Q.isRight({ ans: 3 * 4 + 12 * 10, tol: 0 }, '132 cm²'));                           // 3-4-5 prism, 10 long
// Printable worksheet questions: TT.qmakers.nets gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.nets.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `nets printable questions at level ${lv}: ${n}/200`);
}
console.log('nets checks passed');
