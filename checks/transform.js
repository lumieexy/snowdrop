// Checks for the Coordinates & transformations challenge levels: node checks/transform.js
const assert = require('assert');
require('../app.js');
require('../tools/transform.js');
const T = globalThis.TT, Q = T.tfQ;
const rnd = Math.random; let seed = 31337;
Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const kinds = new Set();
try {
  for (const lvl of [1, 2, 3]) for (let i = 0; i < 300; i++) {
    const q = Q.make(lvl), p = q.p, [x, y] = q.ans;
    assert.ok(!/NaN|undefined|Infinity/.test(q.q + q.ans + q.why), JSON.stringify(q));
    assert.ok(Q.isRight(q, String(x), String(y)) && Q.isRight(q, String(x).replace('-', '−'), String(y)), JSON.stringify(q));
    assert.ok(!Q.isRight(q, String(x + 1), String(y)) && !Q.isRight(q, String(x), ''), JSON.stringify(q));
    if (lvl === 3) {
      kinds.add(q.kind);   // recompute without the tool's helpers
      if (q.kind === 'reverse') { const r = { 90: ([a, b]) => [-b, a], 180: ([a, b]) => [-a, -b], 270: ([a, b]) => [b, -a] }[p.a](q.ans); assert.deepEqual(r.map(v => v || 0), p.img); }
      if (q.kind === 'enlarge') { assert.equal(x, p.c[0] + p.k * (p.p[0] - p.c[0])); assert.equal(y, p.c[1] + p.k * (p.p[1] - p.c[1])); }
      if (q.kind === 'centreE') { assert.equal(p.img[0], x + p.k * (p.a[0] - x)); assert.equal(p.img[1], y + p.k * (p.a[1] - y)); }
      if (q.kind === 'centreR') { assert.equal(x, (p.p[0] + p.img[0]) / 2); assert.equal(y, (p.p[1] + p.img[1]) / 2); }
      if (q.kind === 'midB') { assert.equal((p.a[0] + x) / 2, p.m[0]); assert.equal((p.a[1] + y) / 2, p.m[1]); }
    }
  }
} finally { Math.random = rnd; }
assert.equal(kinds.size, 6);
// Fixed cases by hand
assert.deepEqual(T.reflectPoint(T.translatePoint([2, 3], [1, -4]), 'y=x'), [-1, 3]);   // (3, −1) then swap
assert.deepEqual(T.enlargePoint([5, 1], [1, 3], -.5), [-1, 4]);
assert.ok(Q.isRight({ ans: [-2, 0] }, '−2', '0') && !Q.isRight({ ans: [-2, 0] }, '2', '0'));
// Printable worksheet questions: TT.qmakers.transform gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.transform.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `transform printable questions at level ${lv}: ${n}/200`);
}
console.log('transform checks passed');
