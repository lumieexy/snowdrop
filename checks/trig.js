// Checks for the Trigonometry lab challenge levels: node checks/trig.js
const assert = require('assert');
require('../app.js');
require('../tools/trig.js');
const T = globalThis.TT, Q = T.trigQ, D = Math.PI / 180;
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} is not ${b}`);
const rnd = Math.random; let seed = 4242;
Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const kinds = new Set();
try {
  for (const lvl of [1, 2, 3]) for (let i = 0; i < 300; i++) {
    const q = Q.make(lvl), p = q.p;
    assert.ok(!/NaN|undefined|Infinity/.test(q.text + q.value + q.hint + (q.work || '')), JSON.stringify(q));
    assert.ok(q.value > 0, JSON.stringify(q));
    assert.ok(Q.isRight(q, String(q.value)) && Q.isRight(q, String(+q.value.toPrecision(3))) && Q.isRight(q, q.value.toFixed(1)), 'own answer rejected ' + JSON.stringify(q));
    assert.ok(!Q.isRight(q, String(q.value * 1.05 + 0.1)));
    if (lvl === 3) kinds.add(q.kind);
    // Independent working from the numbers in the question
    if (q.kind === 'hyp') near(q.value, Math.sqrt(p.a ** 2 + p.b ** 2));
    if (q.kind === 'leg') near(q.value, Math.sqrt(p.c ** 2 - p.a ** 2));
    if (q.kind === 'sine') near(q.value, p.a / Math.sin(p.A * D) * Math.sin(p.B * D));
    if (q.kind === 'cosSide') near(q.value, Math.sqrt(p.b ** 2 + p.c ** 2 - 2 * p.b * p.c * Math.cos(p.A * D)));
    if (q.kind === 'cosAngle') { assert.ok(p.z > p.x && p.z > p.y && p.z < p.x + p.y); near(Math.cos(q.value * D), (p.x ** 2 + p.y ** 2 - p.z ** 2) / (2 * p.x * p.y), 1e-9); }
    if (q.kind === 'area') near(0.5 * p.a * q.value * Math.sin(p.C * D), p.area, 1e-9);
    if (q.kind === 'elev') near(q.value / Math.tan(p.t1 * D) - q.value / Math.tan(p.t2 * D), p.d, 1e-9);
  }
} finally { Math.random = rnd; }
assert.equal(kinds.size, 5);
// Fixed Hard cases worked by hand
near(T.cosineAngle(7, 3, 5), 120, 1e-9);                     // sides 3, 5, 7: cos C = (9 + 25 − 49)/30 = −½ → 120°
near(T.sineRule(10, 30, 90), 20, 1e-9);                      // a = 10 opposite 30°, side opposite 90° is 20
near(40 / (1 / Math.tan(30 * D) - 1 / Math.tan(60 * D)), 20 * Math.sqrt(3), 1e-9);   // classic: 30°, 60°, 40 m → 20√3 ≈ 34.6 m
assert.ok(Q.isRight({ value: 34.641 }, '34.6') && !Q.isRight({ value: 34.641 }, '34.4') && !Q.isRight({ value: 5 }, ''));
// Printable worksheet questions: TT.qmakers.trig gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.trig.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `trig printable questions at level ${lv}: ${n}/200`);
}
console.log('trig checks passed');
