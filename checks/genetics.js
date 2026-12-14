// Checks for the genetics lab challenge (Easy / Medium / Hard): node checks/genetics.js
const assert = require('assert');
require('../app.js');
require('../tools/genetics.js');
const G = globalThis.TT.ge;
const seeded = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; // mulberry32

for (const lv of [1, 2, 3]) {
  const rng = seeded(lv * 11);
  for (let i = 0; i < 300; i++) {
    const Q = G.makeQ(lv, rng);
    assert.doesNotMatch(JSON.stringify(Q), /NaN|undefined|Infinity/, JSON.stringify(Q));
    assert.ok(Q.ans >= 0 && Q.ans <= 100, Q.q);
    assert.ok(G.ok(Q, String(Q.ans)), Q.q);
    assert.ok(!G.ok(Q, String(Q.ans + 1)), Q.q);
    if (lv < 3) assert.equal(Q.ans % 25, 0, Q.q);
    if (lv === 1) assert.match(Q.q, /Hint/);
  }
}
// Medium accepts exactly what the old checker accepted (parseFloat === ans).
const M = G.makeQ(2, seeded(5));
assert.ok(G.ok(M, M.ans + '')); assert.ok(!G.ok(M, M.ans + 0.5 + ''));

// Hard, worked by hand.
const rng = seeded(3);
let Q = G.makeQ(3, rng, 0);                     // healthy child of two carriers: 2/3
assert.ok(G.ok(Q, '66.7') && G.ok(Q, '66.67') && !G.ok(Q, '75') && !G.ok(Q, '50'));
for (let i = 0; i < 50; i++) {                  // all n children have CF: (1/4)^n or (1/2)^n
  Q = G.makeQ(3, rng, 1); const n = +Q.q.match(/have (\d) children/)[1], f = /Ff × Ff/.test(Q.q) ? 0.25 : 0.5;
  assert.ok(G.ok(Q, String(100 * f ** n)), Q.q);
}
for (let i = 0; i < 50; i++) {                  // a boy/girl with CF: P(ff) × 1/2
  Q = G.makeQ(3, rng, 2); assert.equal(Q.ans, /and an Ff father/.test(Q.q) ? 12.5 : 25, Q.q);
}
for (let i = 0; i < 50; i++) {                  // test cross: half recessive → Aa, selfed → 25%; none → AA, selfed → 0%
  Q = G.makeQ(3, rng, 3); assert.equal(Q.ans, /half/.test(Q.q) ? 25 : 0, Q.q);
}
const abo = { 'IA IO,IB IO': { A: 25, B: 25, AB: 25, O: 25 }, 'IA IA,IB IB': { AB: 100, A: 0 }, 'IA IB,IO IO': { A: 50, B: 50, O: 0 }, 'IA IO,IA IO': { A: 75, O: 25 } };
let seen = 0;
for (let i = 0; i < 3000; i++) {
  Q = G.makeQ(3, rng, 4); const [, m, d, w] = Q.q.match(/genotype (\S+ \S+) and a father with genotype (\S+ \S+) .* group (\w+)\?/);
  const e = abo[m + ',' + d]?.[w]; if (e !== undefined) { assert.equal(Q.ans, e, Q.q); seen++; }
}
assert.ok(seen > 20, 'ABO fixed cases seen ' + seen);
console.log('genetics checks passed');

// Printable worksheet questions (TT.qmakers): plain text, clean, safe pictures.
{
  const QM = globalThis.TT.qmakers["genetics"], tag = /<\/?[a-z][^>]*>/i, bad = /NaN|undefined|Infinity/;
  for (const lv of [1, 2, 3]) {
    let n = 0;
    for (let i = 0; i < 200; i++) {
      const p = QM.make(lv); if (!p) continue; n++;
      const s = JSON.stringify(p);
      assert.ok(typeof p.q === 'string' && p.q.trim() && typeof p.a === 'string' && p.a.trim(), s);
      assert.ok(!bad.test(p.q + p.a + (p.choices || []).join()) && !tag.test(p.q) && !tag.test(p.a), s);
      if (p.choices) assert.ok(p.choices.includes(p.a), s);
      if (p.svg) assert.ok(p.svg.startsWith('<svg') && /viewBox=/.test(p.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(p.svg), s);
    }
    assert.ok(n >= 160, 'genetics level ' + lv + ': ' + n + ' printable');
  }
}
console.log('genetics worksheet checks passed');
