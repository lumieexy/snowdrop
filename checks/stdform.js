// Checks for the Standard form & sig figs challenge levels: node checks/stdform.js
const assert = require('assert');
require('../app.js');
require('../tools/stdform.js');
const T = globalThis.TT, Q = T.sfQ;
const rnd = Math.random; let seed = 8080;
Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const kinds = new Set();
// typed form of a stored answer: '4.5e-3' → '4.5 × 10^-3'
const typed = ch => ch.t === 'std' || ch.t === 'stdk' ? ch.a.replace('e', ' × 10^') : ch.a;
try {
  for (const mode of ['to', 'from', 'round']) for (const lvl of [1, 2, 3]) for (let i = 0; i < 300; i++) {
    const ch = Q.make(mode, lvl);
    assert.ok(!/NaN|undefined|Infinity/.test(ch.q + ch.a + ch.why), JSON.stringify(ch));
    assert.ok(Q.isRight(ch, typed(ch)) && Q.isRight(ch, ch.a), JSON.stringify(ch));
    if (ch.t !== 'round') assert.ok(!Q.isRight(ch, ch.a.replace(/(e?-?)(\d+)$/, (_, s, d) => s + (+d + 1))), 'off by a power ' + JSON.stringify(ch));
    if (ch.t === 'std' || ch.t === 'stdk') { const A = +ch.a.split('e')[0]; assert.ok(A >= 1 && A < 10, JSON.stringify(ch)); }
    if (lvl === 3 && ch.kind) {
      kinds.add(mode + ch.kind); const p = ch.p, v = +ch.a;
      if (ch.kind === 'times') assert.ok(Math.abs(v / ((p.a / 10) * 10 ** p.m * (p.b / 10) * 10 ** p.n) - 1) < 1e-9);
      if (ch.kind === 'divide') assert.ok(Math.abs(v / (p.c / 10 * 10 ** p.m) - 1) < 1e-9);
      if (ch.kind === 'fix') assert.ok(Math.abs(v / (+p.A0 * 10 ** p.e) - 1) < 1e-9);
    }
  }
} finally { Math.random = rnd; }
assert.equal(kinds.size, 8);
// Fixed Hard cases by hand
assert.ok(Q.isRight({ t: 'std', a: '1.2e6' }, '1.2 × 10^6'));                         // (3 × 10^4) × (4 × 10^1) = 12 × 10^5
assert.ok(!Q.isRight({ t: 'std', a: '1.2e6' }, '12 × 10^5'));                         // right value, not standard form
assert.ok(Q.isRight({ t: 'stdk', k: 3, a: '4.50e6' }, '4.50 × 10^6') && !Q.isRight({ t: 'stdk', k: 3, a: '4.50e6' }, '4.5 × 10^6'));  // 4 501 234 to 3 s.f.
assert.equal(T.sfRound('19.996', 3).result, '20.0');
assert.ok(Q.isRight({ t: 'round', a: '20.0' }, '20.0') && !Q.isRight({ t: 'round', a: '20.0' }, '20'));
assert.ok(Q.isRight({ t: 'num', a: '0.000036' }, '0.000 036'));                       // 0.36 × 10^-4
// Printable worksheet questions: TT.qmakers.stdform gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.stdform.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `stdform printable questions at level ${lv}: ${n}/200`);
}
console.log('stdform checks passed');
