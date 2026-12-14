// Checks for the area & perimeter challenges at Easy / Medium / Hard: node checks/areagrid.js
const assert = require('assert');
require('../app.js');
require('../tools/areagrid.js');
const T = globalThis.TT, H = T.agHardQ;
const bad = /NaN|undefined|Infinity/;
// An l × w block of grid cells, to answer a build question.
const block = (A, P) => { const s = P / 2, l = (s + Math.sqrt(s * s - 4 * A)) / 2, w = s - l, c = []; for (let r = 1; r <= w; r++) for (let k = 0; k < l; k++) c.push(r + ',' + k); return c; };

for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const g = T.agQ(lv), s = JSON.stringify(g);
  assert.ok(!bad.test(g.q + JSON.stringify(g.ch)), s);
  if (g.ch.build) {
    assert.ok(lv < 3, s);
    assert.ok(T.agCheck(g.ch, '', block(...g.ch.build)).ok, 'build key rejected: ' + s);
    assert.ok(!T.agCheck(g.ch, '', block(...g.ch.build).slice(1)).ok, s);
  } else {
    assert.ok(Number.isFinite(g.ch.ans) && g.ch.ans > 0, s);
    assert.ok(T.agCheck(g.ch, String(g.ch.ans)).ok && !T.agCheck(g.ch, String(g.ch.ans + 0.1)).ok, s);
  }
  if (lv === 1) assert.ok(!/π/.test(g.q), s);
}
const ks = new Set(); for (let i = 0; i < 300; i++) ks.add(T.agQ(3).kind); assert.equal(ks.size, T.agHard.length);
// Hand-worked Hard answers.
assert.equal(H.triH(8, 5).ans, 5); assert.ok(/area 20 cm²/.test(H.triH(8, 5).q));
assert.equal(H.trapH(3, 7, 4).ans, 4); assert.ok(/area 20 cm²/.test(H.trapH(3, 7, 4).q));
assert.equal(H.radius(14).ans, 14); assert.ok(/circumference 88 cm/.test(H.radius(14).q));
assert.equal(H.semi(14).ans, 36);                 // 22 + 14
assert.equal(H.rectP(30, 9).ans, 54);             // width 6
assert.ok(T.agCheck(H.ring(5, 3), '50.24').ok);   // 3.14 × 16
console.log('areagrid ok');
