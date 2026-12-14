// Checks for the rates of reaction challenge: node checks/rates.js
const assert = require('assert');
require('../app.js');
require('../tools/rates.js');
const T = globalThis.TT, bad = /NaN|undefined|Infinity/;

const r = T.rtRun({ rx: 'marble', T: 25, c: 1, size: 1, cat: true }); assert.equal(r.Vmax, 96); assert.ok(r.V(1e6) > 95.9);
for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = T.rtQ(lv);
  assert.ok(!bad.test(q.q + q.a + q.o + (q.why || '')), JSON.stringify(q));
  assert.equal(q.o.filter(o => o === q.a).length, 1, JSON.stringify(q)); assert.equal(new Set(q.o).size, q.o.length); assert.ok(q.o.length >= 2);
}
// Hard numbers worked out independently from the question text.
let n = 0;
for (let i = 0; i < 2000; i++) {
  const q = T.rtQ(3); let m;
  if ((m = q.q.match(/^([\d.]+) cm³ of gas is collected in the first (\d+) s/))) { n++; assert.equal(parseFloat(q.a), +(m[1] / m[2]).toFixed(2)); }
  if ((m = q.q.match(/takes (\d+) s at (\d+) °C.*at (\d+) °C/))) { n++; assert.equal(parseFloat(q.a), +(m[1] / 2 ** ((m[3] - m[2]) / 10)).toFixed(1)); }
  if ((m = q.q.match(/falls by ([\d.]+) g/))) { n++; assert.equal(parseFloat(q.a), Math.round(m[1] / 44 * 24000)); }
  if (/water is added first/.test(q.q)) assert.equal(q.a, 'less steep, same final volume');
  if (/without the MnO₂/.test(q.q)) assert.equal(q.a, 'less steep, same final volume');
}
assert.ok(n > 300);
assert.equal(+(80 / 4).toFixed(1), 20);   // 80 s at 25 °C → 20 °C hotter → 2 doublings → 20 s
console.log('rates ok');
