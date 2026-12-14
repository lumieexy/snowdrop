// Checks for the Formula sheets challenge levels: node checks/formulas.js
const assert = require('assert');
require('../app.js');
require('../tools/formulas.js');
const T = globalThis.TT, Q = T.formulaQ;
// every sheet in the tool has a challenge
assert.deepEqual(T.formulaSheets.map(s => s.key).sort(), Q.sheets.slice().sort());
const rnd = Math.random; let seed = 1717;
Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const kinds = new Set();
try {
  for (const sheet of Q.sheets) for (const lvl of [1, 2, 3]) for (let i = 0; i < 300; i++) {
    const ch = Q.make(sheet, lvl), p = ch.p;
    assert.ok(!/NaN|undefined|Infinity/.test(ch.q + ch.ans + ch.why + ch.hint), JSON.stringify(ch));
    assert.ok(ch.ans > 0 && Q.isRight(ch, String(ch.ans)) && Q.isRight(ch, ch.ans.toFixed(ch.tol ? 3 : 2)), JSON.stringify(ch));
    assert.ok(!Q.isRight(ch, String(+(ch.ans * 1.1 + 0.01).toFixed(4))), JSON.stringify(ch));
    if (lvl === 1) assert.ok(Number.isInteger(ch.ans), 'Easy answers are whole numbers ' + JSON.stringify(ch));
    if (lvl === 3) kinds.add(sheet + ch.kind);
    if (ch.kind === 'rearrange') assert.ok(Math.abs(p.k * ch.ans * p.other - p.P) < 1e-6);
    if (ch.kind === 'circle') assert.ok(Math.abs(22 / 7 * ch.ans ** 2 - p.A) < 1e-6);
    if (ch.kind === 'pythag') assert.equal(ch.ans ** 2 + p.a ** 2, p.c ** 2);
    if (ch.kind === 'chain') assert.ok(Math.abs(ch.ans - p.I ** 2 * p.R) < 1e-6);
    if (ch.kind === 'units') assert.ok(Math.abs(ch.ans - p.c * p.V / 1000) < 1e-9);
    if (ch.kind === 'micro') assert.ok(Math.abs(ch.ans - p.act * p.M / 1000) < 1e-9);
  }
} finally { Math.random = rnd; }
assert.equal(kinds.size, 10);   // rearrange + one special kind on each of 5 sheets
// Fixed cases by hand
assert.ok(Q.isRight({ ans: 2 * 2 * 12 }, '48 W'));                 // I = 2 A, R = 12 Ω: V = 24 V, P = 48 W
assert.ok(Q.isRight({ ans: 0.015, tol: 0.0005 }, '0.015') && !Q.isRight({ ans: 0.015, tol: 0.0005 }, '0.016'));   // 150 cm³ of 0.1 mol/dm³
assert.ok(Q.isRight({ ans: 14 }, '14') && Math.abs(22 / 7 * 14 * 14 - 616) < 1e-9);   // area 616 cm² → r = 14
// Printable worksheet questions: TT.qmakers.formulas gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.formulas.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `formulas printable questions at level ${lv}: ${n}/200`);
}
console.log('formulas checks passed');
