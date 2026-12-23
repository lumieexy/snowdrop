// Checks for the Pyramids and Carbon cycle tabs of the food web tool: node checks/foodweb-pyr.js
const assert = require('assert');
require('../app.js');
require('../tools/foodweb.js');
const T = globalThis.TT;
const down = a => a.every((v, i) => i === 0 || v < a[i - 1]);

// Grass chain: upright pyramids of numbers and biomass.
assert.ok(down(T.pyrVals('grass', 'num', 1e4)), 'grass numbers get smaller up the chain');
assert.ok(down(T.pyrVals('grass', 'bio', 1e4)), 'grass biomass gets smaller up the chain');
// One tree and parasites on a dog: numbers pyramid upside down (smallest bar at the bottom), biomass upright.
for (const ex of ['tree', 'dog']) {
  const n = T.pyrVals(ex, 'num', 1e4);
  assert.ok(n[0] === Math.min(...n) && n[1] > n[0], `${ex} numbers pyramid is upside down at the bottom`);
  assert.ok(down(T.pyrVals(ex, 'bio', 1e4)), `${ex} biomass pyramid is upright`);
}
// Energy: each level gets 10% of the one below.
const e = T.pyrVals('grass', 'energy', 10000);
assert.ok(e.every((v, i) => i === 0 || Math.abs(v - e[i - 1] / 10) < 1e-9), 'each level gets 10% of the level below');
// Carbon model: cutting trees and burning fuel both raise the carbon dioxide level.
assert.strictEqual(T.carbCo2(0, 0), 400, 'starts at 400 ppm');
assert.ok(T.carbCo2(50, 0) > 400 && T.carbCo2(0, 50) > 400, 'cutting trees and burning fuel both raise CO2');
assert.ok(T.carbCo2(0, 100) > T.carbCo2(0, 50), 'more fuel, more CO2');
// Drawn widths (not just the numbers) must follow the values in every example and measure.
const sameOrder = (vals, ws) => vals.every((a, i) => vals.every((b, j) => (a - b) * (ws[i] - ws[j]) >= 0 && (a === b || ws[i] !== ws[j])));
for (const ex of Object.keys(T.EX)) for (const me of ['num', 'bio', 'energy']) {
  const v = T.pyrVals(ex, me, 1e4), w = T.pyrWidths(ex, me, 1e4);
  assert.ok(sameOrder(v, w), `${ex} ${me}: drawn widths follow the values`);
  assert.ok(w.every(x => x >= 40 && x <= 260), `${ex} ${me}: widths stay on the picture`);
}
// Grass chain: each bar is clearly narrower than the one below (upright shape, all three measures).
for (const me of ['num', 'bio', 'energy']) {
  const w = T.pyrWidths('grass', me, 1e4);
  assert.ok(w.every((x, i) => i === 0 || x < w[i - 1] - 10), `grass ${me}: each bar clearly narrower than the one below`);
}
// Dog example: the label is "dog", not "producer".
assert.ok(!/producer/.test(T.pyrSvg('dog', 'num', 1e4)), 'dog is labelled dog, not producer');
assert.ok(/producer: grass/.test(T.pyrSvg('grass', 'num', 1e4)), 'grass is still labelled producer');
assert.ok(/not to scale/.test(T.pyrSvg('grass', 'num', 1e4)), 'pyramid says not to scale');
// Carbon chips: every arrow belongs to one chip, and Respiration counts as pressed only when both its arrows are on.
const ids = T.CARB.map(a => a.id);
const chipIds = Object.values(T.carbKeys).flat();
assert.deepStrictEqual([...chipIds].sort(), [...ids].sort(), 'every carbon arrow is on exactly one chip');
assert.ok(T.carbKeys.resp.length === 2 && T.carbKeys.resp.includes('resp1') && T.carbKeys.resp.includes('resp2'), 'Respiration chip covers both respiration arrows');
// The food web tab stays the first tab and keeps its name.
assert.strictEqual(T.tools.foodweb.name, 'Food web builder');
console.log('foodweb pyramids and carbon: all checks passed');
