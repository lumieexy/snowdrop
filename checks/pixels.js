// Checks for the pixels challenge levels: node checks/pixels.js
const assert = require('assert');
require('../app.js');
require('../tools/pixels.js');
const T = globalThis.TT;
const lcg = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32;

for (const lv of [1, 2, 3]) {
  const r = lcg(lv * 7);
  for (let i = 0; i < 300; i++) {
    const q = T.pxMakeQ(lv, r), s = q.text + ' ' + q.answer + ' ' + (q.explain || '');
    assert.ok(!/NaN|undefined|Infinity/.test(s), s);
    assert.ok(!/\bA 8/.test(q.text), 'An before 8: ' + q.text);
    assert.ok(T.pxCheck(q, String(q.answer)), s);
    assert.ok(!T.pxCheck(q, String(q.answer + 1)), s);
    if (lv === 3) assert.ok(Number.isFinite(q.answer) && q.answer > 0);
  }
}
// Medium is still the original three kinds
const m = new Set(); const r2 = lcg(3); for (let i = 0; i < 200; i++) m.add(T.pxMakeQ(2, r2).label); assert.equal(m.size, 3);
// Hard answers worked by hand
assert.equal(1920 * 1080 * 24 / 8 / 1000, 6220.8);                       // kB question: 6 220 800 bytes
assert.ok(T.pxCheck({ answer: 6220.8, tol: 0.051 }, '6220.8') && T.pxCheck({ answer: 6220.8, tol: 0.051 }, '6,220.8') && !T.pxCheck({ answer: 6220.8, tol: 0.051 }, '6221'));
assert.equal(T.pxBitsFor(20), 5); assert.equal(40 * 10 * 5 / 8, 250);   // 20 colours → 5 bits; 40 × 10 × 5 bits = 250 bytes
assert.equal(T.pxBitsFor(9), 4); assert.equal(T.pxBitsFor(200), 8);
assert.equal(153600 * 8 / (640 * 480), 4);                                // 153 600 bytes at 640 × 480 → 4-bit
// generator agrees with an independent recompute for every Hard question
const r3 = lcg(99);
for (let i = 0; i < 300; i++) {
  const q = T.pxMakeQ(3, r3), n = q.text.replace(/,/g, '').match(/\d+(\.\d+)?/g).map(Number);
  if (/kB/.test(q.label)) assert.equal(q.answer, Math.round(n[0] * n[1] * n[2] / 800) / 10);
  else if (/colour depth in bits/.test(q.text)) assert.equal(q.answer, n[2] * 8 / (n[0] * n[1]));
  else if (/pixels high/.test(q.text)) assert.equal(q.answer, n[2] * 8 / (n[0] * n[1]));
  else { const d = Math.ceil(Math.log2(n[2])); assert.equal(q.answer, n[0] * n[1] * d / 8); }
}
console.log('pixels checks passed');

// Printable worksheet questions (TT.qmakers): plain text, clean, safe pictures.
{
  const QM = globalThis.TT.qmakers["pixels"], tag = /<\/?[a-z][^>]*>/i, bad = /NaN|undefined|Infinity/;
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
    assert.ok(n >= 160, 'pixels level ' + lv + ': ' + n + ' printable');
  }
}
console.log('pixels worksheet checks passed');
