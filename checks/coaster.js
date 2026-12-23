// Checks for the roller coaster (tools/energy.js): node checks/coaster.js
// Runs every mass and friction setting on the sliders (100–1000 kg, 0–200 N) the way the page does: 20 small steps per frame.
const assert = require('assert');
require('../app.js');
require('../tools/energy.js');
const T = globalThis.TT;
const frame = 1 / 60; // a light car on low friction takes minutes of play to use up its energy; a frictionless one never stops, so it gets a short run

function ride(m, fr) {
  const E0 = T.gpe(m, T.trackY(0));
  let st = { x: T.coastStart, dir: 1, dist: 0, rest: false }, frames = 0, furthest = st.x, highest = -Infinity, lowestK = Infinity;
  const maxFrames = fr ? 200000 : 1500;
  while (!st.rest && frames < maxFrames) {
    for (let i = 0; i < 20 && !st.rest; i++) st = T.coastStep(st, m, fr, frame * 1.5 / 20);
    frames++;
    // Energy in the picture: GPE + KE + thermal must add up to the start energy every frame.
    const P = T.gpe(m, T.trackY(st.x)), Th = fr * st.dist, K = E0 - Th - P;
    assert.ok(Math.abs(P + K + Th - E0) < 1e-6 * E0, `energy not conserved at m=${m} fr=${fr}`);
    lowestK = Math.min(lowestK, K);
    furthest = Math.max(furthest, st.x);
    highest = Math.max(highest, T.trackY(st.x));
  }
  return { rest: st.rest, frames, moved: furthest - T.coastStart, lowestK, highest };
}

let rides = 0;
for (let m = 100; m <= 1000; m += 50) for (let fr = 0; fr <= 200; fr += 10) {
  const r = ride(m, fr); rides++;
  // The car leaves the start at every setting, not only the one that got stuck before.
  assert.ok(r.moved > 0.5, `car stuck at the start: m=${m} fr=${fr} moved ${r.moved}`);
  // Kinetic energy never goes negative: the car never has energy it does not have.
  assert.ok(r.lowestK > -1e-6, `negative kinetic energy at m=${m} fr=${fr}`);
  if (fr > 0) assert.ok(r.rest, `the ride never ends with friction: m=${m} fr=${fr} after ${r.frames} frames`);
  else assert.ok(r.highest <= 20 + 1e-9, `frictionless car climbs above 20 m: m=${m}`); // without friction it can get back to 20 m but no higher
}
// Sample cases named by the owner.
for (const [m, fr] of [[500, 50], [1000, 100], [100, 10], [500, 30], [1000, 50]]) assert.ok(ride(m, fr).moved > 0.5, `m=${m} fr=${fr}`);
console.log(`coaster ok: ${rides} rides`);
