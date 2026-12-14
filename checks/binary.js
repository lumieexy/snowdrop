// Checks for the binary challenge levels: node checks/binary.js
const assert = require('assert');
require('../app.js');
require('../tools/binary.js');
const T = globalThis.TT;
const lcg = seed => () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;

for (const lv of [1, 2, 3]) {
  const r = lcg(lv * 53);
  for (let i = 0; i < 300; i++) {
    const q = T.binQ(lv, r);
    assert.ok(Number.isInteger(q.n) && !/NaN|undefined|Infinity/.test(q.text + q.ans + (q.why || '')), JSON.stringify(q));
    assert.ok(T.binCheck(q, q.ans), JSON.stringify(q));
    assert.ok(!T.binCheck(q, q.to === 2 ? T.toBin(q.n + 1) : q.to === 16 ? T.toHex(q.n + 1) : String(q.n + 1)));
    if (lv === 1) assert.ok(q.n <= 31);
  }
}
// Hard answers worked by hand
assert.equal(T.binAdd('11001000', '01100100').sum, '00101100');   // 200 + 100 = 300, overflow: 300 − 256 = 44
assert.ok(T.binAdd('11001000', '01100100').overflow);
assert.equal(T.parseBase('BEEF', 16), 48879);
assert.equal(T.toBin(0xA5C3, 16), '1010010111000011');               // A=1010 5=0101 C=1100 3=0011
assert.equal(T.imageBits(640, 480, 24) / 8, 921600);
assert.equal(Math.ceil(Math.log2(300)), 9);                           // 256 < 300 ≤ 512
assert.ok(T.binCheck({ to: 0, n: 921600 }, '921,600'));
console.log('binary checks passed');

// Printable worksheet questions (TT.qmakers): plain text, clean, safe pictures.
{
  const QM = globalThis.TT.qmakers["binary"], tag = /<\/?[a-z][^>]*>/i, bad = /NaN|undefined|Infinity/;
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
    assert.ok(n >= 160, 'binary level ' + lv + ': ' + n + ' printable');
  }
}
console.log('binary worksheet checks passed');
