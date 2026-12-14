// Checks for complex numbers: node checks/complex.js
const assert = require('assert');
require('../app.js');
require('../tools/complex.js');
const C = globalThis.TT.cx, P = Math.PI;
const near = (a, b, tol = 1e-12) => assert.ok(Math.abs(a - b) <= tol, `${a} is not ${b}`);
const nearZ = (z, w) => { near(z[0], w[0]); near(z[1], w[1]); };

// ---- Arithmetic, worked by hand: z = 3 + 4i, w = 1 − i
nearZ(C.add([3, 4], [1, -1]), [4, 3]);
nearZ(C.mul([3, 4], [1, -1]), [7, 1]);                 // 3 − 3i + 4i − 4i² = 7 + i
nearZ(C.div([3, 4], [1, -1]), [-0.5, 3.5]);            // (3 + 4i)(1 + i)/2 = (−1 + 7i)/2
nearZ(C.conj([3, 4]), [3, -4]);
assert.equal(C.div([1, 1], [0, 0]), null);
near(C.mod([3, 4]), 5); near(C.mod(C.mul([3, 4], [1, -1])), 5 * Math.SQRT2);   // |zw| = |z||w|

// ---- Principal argument in (−π, π]
near(C.arg([-1, 0]), P); near(C.arg([-1, -0]), P);    // −0 must not give −π
near(C.arg(C.conj([-1, 0])), P);
near(C.arg([-1, -1]), -3 * P / 4); near(C.arg([0, -2]), -P / 2); near(C.arg([1, Math.sqrt(3)]), P / 3);
assert.equal(C.arg([0, 0]), null);
assert.equal(C.piFrac(P), 'π'); assert.equal(C.piFrac(-3 * P / 4), '−3π/4'); assert.equal(C.piFrac(P / 6), 'π/6'); assert.equal(C.piFrac(5 * P / 12), '5π/12');
assert.equal(C.piFrac(0), '0'); assert.equal(C.piFrac(Math.atan2(4, 3)), null);
assert.equal(C.surd([1, -1]), '√2'); assert.equal(C.surd([3, 4]), null); assert.equal(C.surd([1, 2]), '√5');

// ---- Text forms
assert.equal(C.show([3, -4]), '3 − 4i'); assert.equal(C.show([0, -1]), '−i'); assert.equal(C.show([2, 0]), '2'); assert.equal(C.show([0, 0]), '0'); assert.equal(C.show([-0.5, 3.5]), '−0.5 + 3.5i');
assert.equal(C.polar([1, 1]), '√2(cos(π/4) + i sin(π/4)) = √2e^(iπ/4)');
assert.equal(C.polar([0, -2]), '2(cos(−π/2) + i sin(−π/2)) = 2e^(i(−π/2))');

// ---- Roots: z³ = 8 gives 2 and 2e^(±2πi/3)
const r3 = C.roots([8, 0], 3);
assert.deepEqual(r3.map(r => C.piFrac(r.th)), ['−2π/3', '0', '2π/3']);
r3.forEach(r => { near(C.mod(r.z), 2); let p = [1, 0]; for (let i = 0; i < 3; i++) p = C.mul(p, r.z); nearZ(p, [8, 0]); });
// z⁴ = −16: 2e^(±iπ/4), 2e^(±3iπ/4); roots of zⁿ = a add to 0 and all args are principal
assert.deepEqual(C.roots([-16, 0], 4).map(r => C.piFrac(r.th)), ['−3π/4', '−π/4', 'π/4', '3π/4']);
for (let n = 2; n <= 8; n++) for (const a of [[8, 0], [-16, 0], [1, 1], [0, -3], [-2, -5]]) {
  const R = C.roots(a, n); assert.equal(R.length, n);
  const sum = R.reduce((s, r) => C.add(s, r.z), [0, 0]); near(sum[0], 0, 1e-9); near(sum[1], 0, 1e-9);
  R.forEach(r => { assert.ok(r.th > -P && r.th <= P + 1e-12); let p = [1, 0]; for (let i = 0; i < n; i++) p = C.mul(p, r.z); near(p[0], a[0], 1e-9); near(p[1], a[1], 1e-9); });
}

// ---- Challenge: every level, no broken text, the stored answer (and its 3 s.f. form) passes the Check button's test
for (const lvl of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const c = C.makeQ(lvl);
  assert.ok(!/NaN|undefined|Infinity|null|\+ -|= -|\d{6}/.test(c.q + c.how) && isFinite(c.ans), `level ${lvl}: ${c.q} | ${c.how}`);
  assert.ok(C.accept(c, String(c.ans)) && C.accept(c, String(+c.ans.toPrecision(3)).replace('-', '−')), `level ${lvl} answer refused: ${c.q}`);
  assert.ok(!C.accept(c, String(c.ans + Math.max(0.05, Math.abs(c.ans) * 0.02))), `level ${lvl} wrong answer accepted: ${c.q}`);
}
// Hard, worked by hand
const H = C.hard;
let c = H.conjEq(1, 5, 2); near(c.ans, Math.sqrt(26)); assert.ok(c.q.includes('= 11 + 7i'));     // 1 + 5i + 2i(1 − 5i) = 11 + 7i
c = H.realRoot(3, 4, -1); assert.equal(c.ans, -1); assert.ok(c.q.includes('z³ − 5z² + 19z + 25 = 0'));  // (z + 1)(z² − 6z + 25)
assert.ok(H.realRoot(0, 2, 3).q.includes('z³ − 3z² + 4z − 12 = 0'));                              // (z − 3)(z² + 4)
near(H.deMoivre(1, 6).ans, 64, 1e-9);        // (1 + i√3)⁶ = 2⁶ e^(2πi)
near(H.deMoivre(0, 3).ans, -2, 1e-9);        // (1 + i)³ = −2 + 2i
near(H.deMoivre(2, 4).ans, -8, 1e-9);        // (√3 + i)⁴ = 16 e^(2πi/3)
near(H.argPow(1, 1, 5).ans, -3 * P / 4, 1e-12);                       // 5π/4 − 2π
near(H.argPow(3, 2, 6).ans, 6 * Math.atan(2 / 3) - 2 * P, 1e-12);
assert.ok(C.accept({ ans: 0.75 }, '3/4') && C.accept({ ans: -2.7552 }, '−2.76') && !C.accept({ ans: 1 }, '1.1'));
// Printable worksheet questions: TT.qmakers.complex gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.complex.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `complex printable questions at level ${lv}: ${n}/200`);
}
console.log('complex ok');
