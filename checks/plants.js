// Checks for the plants challenge levels: node checks/plants.js
const assert = require('assert');
require('../app.js');
require('../tools/plants.js');
const T = globalThis.TT;
const seeded = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const bad = /NaN|undefined|Infinity/;
// Independent answer: light, wind and temperature raise transpiration, humidity lowers it.
const effect = (k, up) => (k === 'humidity' ? !up : up);
const KEY = { 'light intensity': 'light', 'wind speed': 'wind', humidity: 'humidity', temperature: 'temp' };

const kinds = new Set();
for (const lv of [1, 2, 3]) {
  const R = seeded(lv * 31);
  for (let i = 0; i < 300; i++) {
    const q = T.plMakeQ(lv, R);
    assert.ok(!bad.test(q.text + ' ' + q.why), `level ${lv}: ${q.text}`);
    assert.equal(typeof q.inc, 'boolean', q.text);
    const one = q.text.match(/^The (light intensity|wind speed|humidity|temperature) (increases|decreases) and nothing else changes\. What happens to the rate of transpiration\?( Clue: .+)?$/);
    if (lv < 3) { assert.ok(one, q.text); assert.equal(!!one[3], lv === 1, q.text); assert.equal(q.inc, effect(KEY[one[1]], one[2] === 'increases'), q.text); }
    if (lv === 3) {
      assert.ok(!one, q.text);
      const two = [...q.text.matchAll(/the (light intensity|wind speed|humidity|temperature) (rises|falls)/g)];
      if (two.length) {
        kinds.add('two');
        assert.equal(two.length, 2, q.text);
        const e = two.map(m => effect(KEY[m[1]], m[2] === 'rises'));
        assert.equal(e[0], e[1], 'both factors must push the same way: ' + q.text);
        assert.equal(q.inc, e[0], q.text); // the model agrees with the rule
      } else kinds.add(q.text);
    }
  }
}
assert.ok(kinds.has('two') && kinds.size >= 6, 'Hard mixes two-factor and scenario questions');
// Fixed Hard cases worked by hand.
const fixed = vals => { let i = 0; return () => vals[i++]; };
let q = T.plMakeQ(3, fixed([0.9, 0])); // scenario 0: petroleum jelly → decreases
assert.match(q.text, /^Petroleum jelly/); assert.equal(q.inc, false);
q = T.plMakeQ(3, fixed([0.9, 0.2])); // scenario 1: plastic bag → decreases
assert.match(q.text, /plastic bag/); assert.equal(q.inc, false);
q = T.plMakeQ(3, fixed([0.9, 0.3])); // scenario 2: humid greenhouse → windy balcony → increases
assert.match(q.text, /balcony/); assert.equal(q.inc, true);
q = T.plMakeQ(3, fixed([0, 0.9, 0.7, 0])); // temperature, then humidity (from the 3 left), D false: temp falls, humidity rises → decreases
assert.match(q.text, /the temperature falls from 32 °C to 18 °C and the humidity rises from 30% to 85%/); assert.equal(q.inc, false);
assert.ok(T.plRate(q.after) < T.plRate(q.before));
console.log('plants challenge checks passed');

// Printable worksheet questions (TT.qmakers): plain text, clean, safe pictures.
{
  const QM = globalThis.TT.qmakers["plants"], tag = /<\/?[a-z][^>]*>/i, bad = /NaN|undefined|Infinity/;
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
    assert.ok(n >= 160, 'plants level ' + lv + ': ' + n + ' printable');
  }
}
console.log('plants worksheet checks passed');
