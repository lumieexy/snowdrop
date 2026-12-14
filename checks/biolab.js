// Checks for the Biology lab (tools/biolab.js): food tests, Benedict's scale, amylase, osmosis, pondweed, potometer.
const assert = require('assert'), path = require('path');
require(path.join(__dirname, '..', 'app.js'));
require(path.join(__dirname, '..', 'tools', 'biolab.js'));
const B = globalThis.TT.bl;

// Food tests: each positive and each negative, with O-level colours.
const pos = (food, test) => B.foodTest(food, test).positive;
assert.ok(pos('starch', 'iodine')); assert.match(B.foodTest('starch', 'iodine').short, /blue-black/);
assert.ok(!pos('glucose', 'iodine')); assert.equal(B.foodTest('glucose', 'iodine').short, 'brown');
assert.ok(pos('glucose', 'benedict')); assert.match(B.foodTest('glucose', 'benedict').short, /brick-red/);
assert.ok(!pos('sucrose', 'benedict'), 'sucrose is not a reducing sugar'); assert.equal(B.foodTest('starch', 'benedict').short, 'blue');
assert.ok(pos('albumen', 'biuret')); assert.equal(B.foodTest('albumen', 'biuret').short, 'violet');
assert.ok(!pos('oil', 'biuret')); assert.equal(B.foodTest('oil', 'biuret').short, 'blue');
assert.ok(pos('oil', 'ethanol')); assert.match(B.foodTest('oil', 'ethanol').short, /emulsion/);
assert.ok(!pos('glucose', 'ethanol')); assert.equal(B.foodTest('glucose', 'ethanol').short, 'clear');
for (const t of ['iodine', 'benedict', 'biuret', 'ethanol']) assert.ok(!pos('water', t), 'water control negative for ' + t);
// Mixtures: milk has protein, fat and reducing sugar but no starch; an object sample works too.
assert.deepEqual(['iodine', 'benedict', 'biuret', 'ethanol'].map(t => pos('milk', t)), [false, true, true, true]);
assert.deepEqual(['iodine', 'benedict', 'biuret', 'ethanol'].map(t => pos({ s: 1, p: 1 }, t)), [true, false, true, false]);
assert.throws(() => B.foodTest('starch', 'litmus')); assert.throws(() => B.foodTest('nope', 'iodine'));

// Benedict's scale: blue → green → yellow → orange → brick-red as reducing sugar increases.
assert.deepEqual([0, 1, 2, 3, 4].map(l => B.benedictColour(l).name), ['blue', 'green', 'yellow', 'orange', 'brick-red']);
assert.ok(!B.benedictColour(0).ppt && B.benedictColour(1).ppt);
assert.equal(B.benedictColour(9).name, 'brick-red'); assert.equal(B.benedictColour(-2).name, 'blue');
assert.equal(B.foodTest('dglucose', 'benedict').level < B.foodTest('glucose', 'benedict').level, true);

// Amylase: fastest (shortest time) at the optimum 40 °C, slower either side, denatured (never) at 60 °C and above.
const ts = [10, 20, 30, 40, 50, 60].map(t => B.amylaseTime(t));
assert.equal(Math.min(...ts.filter(Number.isFinite)), B.amylaseTime(40));
for (let t = 0; t <= 80; t++) assert.ok(B.amylaseTime(t) >= B.amylaseTime(40), 't=' + t);
assert.ok(ts[0] > ts[1] && ts[1] > ts[2] && ts[2] > ts[3], 'faster as it warms to the optimum');
assert.ok(B.amylaseTime(50) > B.amylaseTime(40) && Number.isFinite(B.amylaseTime(50)), 'slower above the optimum');
assert.equal(B.amylaseTime(60), Infinity); assert.equal(B.amylaseTime(70), Infinity);
assert.ok(Number.isFinite(B.amylaseTime(10)), 'cold slows but does not denature');
// pH: optimum 7, denatured far from it.
for (let p = 3; p <= 10; p += .5) assert.ok(B.amylaseTime(35, p) >= B.amylaseTime(35, 7));
assert.equal(B.amylaseTime(35, 2), Infinity); assert.ok(Number.isFinite(B.amylaseTime(35, 5)));

// Osmosis: gain in dilute solutions, loss in concentrated ones, zero at the sap concentration.
assert.ok(B.osmosisChange(0, .3) > 0); assert.ok(B.osmosisChange(1, .3) < 0);
assert.ok(Math.abs(B.osmosisChange(.3, .3)) < 1e-12);
for (const sap of [.2, .25, .3, .35, .4]) {
  const pts = [0, .2, .4, .6, .8, 1].map(c => [c, B.osmosisChange(c, sap)]);
  assert.ok(Math.abs(B.noChange(pts) - sap) < .02, 'no-change point ≈ sap ' + sap);
  for (let i = 1; i < pts.length; i++) assert.ok(pts[i][1] < pts[i - 1][1], 'falls with concentration');
}
assert.equal(B.noChange([[0, 2], [1, 1]]), null); assert.equal(B.noChange([[0, 4], [1, -4]]), .5);

// Pondweed: fewer bubbles the further the lamp.
for (let d = 5; d < 60; d += 5) assert.ok(B.bubbleRate(d + 5) < B.bubbleRate(d), 'd=' + d);
assert.equal(B.bubbleRate(0), 0);

// Potometer: volume = π r² × distance ÷ time.
assert.ok(Math.abs(B.potometerRate(30, 5, .5) - Math.PI * .25 * 6) < 1e-9);
assert.equal(B.potometerRate(10, 0, 1), 0);
const base = B.potoDistance({});
assert.ok(B.potoDistance({ wind: true }) > base && B.potoDistance({ light: false }) < base && B.potoDistance({ humid: true }) < base);

// CO₂ indicator and leaf starch.
assert.equal(B.indicator(1).name, 'yellow'); assert.equal(B.indicator(0).name, 'red'); assert.equal(B.indicator(-1).name, 'purple');
assert.ok(B.leafStarch({ chlorophyll: true, light: true }));
assert.ok(!B.leafStarch({ chlorophyll: false, light: true }) && !B.leafStarch({ chlorophyll: true, light: false }));

console.log('biolab checks passed');
