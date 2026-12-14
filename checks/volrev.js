// Checks for areas and volumes of revolution: node checks/volrev.js
const assert = require('assert');
require('../app.js');
require('../tools/volrev.js');
const V = globalThis.TT.vr;
const near = (a, b, tol = 1e-6, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} is not ${b} (±${tol})`);
const sq = x => x * x;

// ---- Limit of a sum, by hand: y = x² on [0, 1], n = 4, Δx = 1/4
let S = V.sums(sq, 0, 1, 4);
near(S.dx, 0.25); near(S.lower, 14 / 64, 1e-12, 'lower'); near(S.upper, 30 / 64, 1e-12, 'upper');
near(V.simpson(sq, 0, 1), 1 / 3, 1e-12);
S = V.sums(sq, 0, 1, 200); assert.ok(S.lower < 1 / 3 && S.upper > 1 / 3 && S.upper - S.lower <= 1 / 200 + 1e-12);   // gap = (f(1) − f(0))Δx
// Not monotone: sin x on [0, π], one strip: least 0, greatest 1
S = V.sums(Math.sin, 0, Math.PI, 1); near(S.lower, 0, 1e-12); near(S.upper, Math.PI, 1e-9);
assert.ok(isNaN(V.sums(x => 1 / x, -1, 1, 4).lower));                                  // undefined at 0 → NaN, not Infinity
near(V.simpson(Math.sin, 0, Math.PI), 2, 1e-9);

// ---- Between two curves
near(V.between(x => x, sq, 0, 1).total, 1 / 6, 1e-9);                                   // ∫(x − x²) = 1/2 − 1/3
near(V.between(x => 4 - x * x, x => x + 2, -2, 1).total, 4.5, 1e-9);                  // ∫(2 − x − x²) from −2 to 1
let B = V.between(Math.sin, Math.cos, Math.PI / 4, 5 * Math.PI / 4); near(B.total, 2 * Math.SQRT2, 1e-9); assert.equal(B.pieces.length, 1);
B = V.between(Math.sin, Math.cos, 0, Math.PI); assert.equal(B.pieces.length, 2);       // cross at π/4: (√2 − 1) + (1 + √2) = 2√2
near(B.pieces[0].area, Math.SQRT2 - 1, 1e-9); near(B.pieces[1].area, 1 + Math.SQRT2, 1e-9); assert.ok(!B.pieces[0].fTop && B.pieces[1].fTop);
B = V.between(x => x, sq, -1, 2); near(B.total, 5 / 6 + 1 / 6 + 5 / 6, 1e-9);          // ∫|x − x²| over three pieces
const R = V.roots(x => x - x * x, -1, 2); assert.equal(R.length, 2); near(R[0], 0, 1e-9); near(R[1], 1, 1e-9);

// ---- Volumes, by hand
near(V.volX(sq, 0, 1), Math.PI / 5, 1e-9);                                              // π∫x⁴ dx
near(V.volX(Math.sqrt, 0, 4), 8 * Math.PI, 1e-9);                                       // π∫x dx = 8π
near(V.volX(x => 1 / x, 1, 3), Math.PI * 2 / 3, 1e-9);                                  // π[−1/x] from 1 to 3
let Y = V.volY(sq, 0, 2); near(Y.c, 0); near(Y.d, 4); near(Y.V, 8 * Math.PI, 1e-6);      // x² = y: π∫y dy from 0 to 4
Y = V.volY(Math.sqrt, 0, 4); near(Y.V, 32 * Math.PI / 5, 1e-6);                          // x² = y⁴ from 0 to 2
Y = V.volY(x => 4 - x * x, 0, 2); near(Y.V, 8 * Math.PI, 1e-6);                          // decreasing: x² = 4 − y
Y = V.volY(Math.exp, 0, 1); near(Y.V, Math.PI * (Math.E - 2), 1e-6);                     // π∫(ln y)² dy from 1 to e = π(e − 2)
Y = V.volY(sq, -2, 0); near(Y.V, 8 * Math.PI, 1e-6);                                     // left branch, same volume
assert.ok(V.monotone(sq, 0, 2) && !V.monotone(sq, -1, 1) && !V.monotone(Math.sin, 0, Math.PI) && V.monotone(Math.sin, Math.PI / 2, Math.PI));
near(V.inverse(Math.sin, Math.PI / 2, Math.PI)(0.5), 5 * Math.PI / 6, 1e-9);

// ---- Every preset's text matches its function: x² from g2 at a sample point
const g2 = { y: y => y, 'y⁴': y => y ** 4, '(ln y)²': y => Math.log(y) ** 2, '(sin⁻¹ y)²': y => Math.asin(y) ** 2, '4 − y': y => 4 - y, '1/y²': y => 1 / y / y };
V.curves.forEach(c => { const x = c.a + (c.b - c.a) * 0.37; if (x >= c.inv[0] && x <= c.inv[1]) near(g2[c.g2](c.f(x)), x * x, 1e-9, c.t); });
assert.equal(V.n4(Math.PI * 1000), '3142'); assert.equal(V.n4(-0.5), '−0.5'); assert.equal(V.n4(NaN), '—');
// ---- Challenge: every level, no broken text, the stored answer (and its 3 s.f. form) passes the Check button's test
for (const lvl of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const c = V.makeQ(lvl);
  assert.ok(!/NaN|undefined|Infinity|—|= -|\d-|(^|[^\d.])1x|0x/.test(c.q + c.how) && isFinite(c.ans), `level ${lvl}: ${c.q} | ${c.how}`);
  assert.ok(V.accept(c, String(c.ans)) && V.accept(c, String(+c.ans.toPrecision(3))), `level ${lvl} answer refused: ${c.q}`);
  assert.ok(!V.accept(c, String(c.ans + Math.max(0.1, Math.abs(c.ans) * 0.02))), `level ${lvl} wrong answer accepted: ${c.q}`);
}
// Hard, worked by hand
const H = V.hard, P = Math.PI, ok = (a, b) => assert.ok(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), `${a} is not ${b}`);
let c = H.between(0, 2); ok(c.ans, 4 / 3); assert.ok(c.q.includes('y = 2x.'));
c = H.between(-3, 2); ok(c.ans, 125 / 6); assert.ok(c.q.includes('y = −x + 6'));   // [−x²/2 + 6x − x³/3] from −3 to 2
ok(V.simpson(x => -x + 6 - x * x, -3, 2), 125 / 6);
ok(H.volY('x²', 5).ans, 25 * P / 2); ok(H.volY('√x', 2).ans, 32 * P / 5);
ok(H.washer(2).ans, P * (32 / 3 - 32 / 5));                                         // π∫(4x² − x⁴) dx from 0 to 2
ok(H.revLn(2).ans, Math.exp(2));
c = H.revK(3, 4); assert.equal(c.ans, 4); assert.ok(c.q.includes('is 36.'));
ok(H.expVol(1).ans, P * (Math.E ** 2 - 1) / 2);
assert.ok(V.accept({ ans: 125 / 6, tol: 1e-6 }, '125/6') && V.accept({ ans: 125 / 6, tol: 1e-6 }, '20.8') && !V.accept({ ans: 125 / 6, tol: 1e-6 }, '21'));
// Printable worksheet questions: TT.qmakers.volrev gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.volrev.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `volrev printable questions at level ${lv}: ${n}/200`);
}
console.log('volrev ok');
