// Checks for How heat travels: node checks/heatflow.js
const assert = require('assert');
require('../app.js');
require('../tools/heatflow.js');
const T = globalThis.TT;

// Conduction: the heat front reaches a pin sooner in copper than iron, glass, wood. Wood never drops the far pins.
const pin = m => T.hfPinTau(m, 0.32);
assert.ok(pin('copper') < pin('iron'), `copper ${pin('copper')} should drop its pin before iron ${pin('iron')}`);
assert.ok(pin('iron') < pin('glass') || pin('glass') === null, 'iron before glass');
assert.strictEqual(T.hfPinTau('wood', 0.64), null, 'wood does not carry heat to the far pins');
assert.ok(T.hfTemp('copper', 0, 60) > T.hfTemp('copper', 1, 60), 'hot end is hotter than far end');
// Pins drop from the hot end: each near pin drops no later than a farther one, in every material that drops them.
for (const m of ['copper', 'iron', 'glass', 'wood']) {
  const taus = T.hfPins.map(x => T.hfPinTau(m, x)).filter(t => t != null);
  assert.deepStrictEqual(taus, [...taus].sort((a, b) => a - b), `${m} pins drop in order`);
}

// Radiation: dull black cools faster than shiny silver, and ends cooler after 30 minutes.
const kBlack = T.hfRadK('black', 1), kSilver = T.hfRadK('silver', 1);
assert.ok(kBlack > kSilver, 'dull black emits faster than shiny silver');
assert.ok(T.hfCool(kBlack, 90, 20, 30) < T.hfCool(kSilver, 90, 20, 30), 'black can ends cooler');
assert.ok(T.hfRadK('white', 1) > kSilver && T.hfRadK('black', 1) > T.hfRadK('white', 1), 'order black > white > silver');
assert.ok(T.hfRadK('black', 2) > T.hfRadK('black', 1), 'larger surface loses heat faster');
assert.strictEqual(T.hfCool(kBlack, 90, 20, 0), 90, 'starts at the start temperature');

// Vacuum flask: with all three parts it keeps the drink hottest; taking any part away raises the loss rate.
const all = T.hfFlaskK(true, true, true);
assert.ok(T.hfFlaskK(false, true, true) > all, 'no vacuum loses more');
assert.ok(T.hfFlaskK(true, false, true) > all, 'no silvered walls loses more');
assert.ok(T.hfFlaskK(true, true, false) > all, 'no stopper loses more');
assert.ok(T.hfCool(all, 95, 20, 180) > T.hfCool(T.hfFlaskK(false, false, false), 95, 20, 180), 'flask keeps drink hotter than an open can');

// Challenge: 4 options each, answers index the right option, and every question has a reason.
for (const lv of [1, 2, 3]) {
  for (const x of T.hfBank[lv]) {
    assert.strictEqual(x.o.length, 4, x.q);
    assert.ok(x.a >= 0 && x.a < 4 && x.why.length > 0, x.q);
  }
}

console.log('heatflow: all checks passed');
