// Checks for Expert mode (stage 1): node checks/expert-missions.js
// Data shape, tags, options and formulas only. Targets (buttons, controls, ranges, options) are checked in a real browser: node checks/expert-browser.js.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
require('../app.js');
require('../tools/expert-mode.js');
require('../tools/moments.js');
require('../tools/body.js');
require('../tools/separation.js');
const T = globalThis.TT;
const bank = require(path.join(ROOT, 'expert-missions.json'));
const near = (a, b, tol = 1e-9, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} expected ${b}, got ${a}`);
let n = 0;

// 1. Every tool with missions exists, and each mission is well formed.
for (const [id, list] of Object.entries(bank)) {
  assert.ok(['tools', '.'].some(d => fs.existsSync(path.join(ROOT, d, id + '.js'))), `mission tool "${id}" has no file`);
  assert.ok(Array.isArray(list) && list.length >= 1, `${id} has no missions`);
  list.forEach((m, i) => {
    const where = `${id} mission ${i + 1}`; n++;
    for (const k of ['t', 'topic', 'title', 'story', 'set', 'ask', 'opts', 'do', 'see', 'why', 'more']) assert.ok(m[k] !== undefined, `${where} has no ${k}`);
    assert.ok(/^[A-E]$/.test(m.t), `${where} level tag ${m.t}`);
    assert.strictEqual(m.opts.length, 4, `${where} needs 4 options`);
    assert.strictEqual(new Set(m.opts.map(x => x.trim().toLowerCase())).size, 4, `${where} has two equal options`);
    assert.strictEqual(m.more.length, 2, `${where} more = [question, answer]`);
    assert.ok(m.why.length >= 2, `${where} needs why lines`);
    // Actions: their shape only. Whether a button, control, range or option exists is checked in the browser run.
    for (const a of [...m.set, ...m.do]) {
      if (a[0] === 'press') assert.strictEqual(typeof a[1], 'string', `${where} press text`);
      else if (a[0] === 'set') {
        assert.strictEqual(typeof a[1], 'string', `${where} set id`);
        assert.ok(typeof a[2] === 'number' || typeof a[2] === 'string', `${where}: #${a[1]} value`);
      } else if (a[0] === 'wait') assert.ok(typeof a[1] === 'number', `${where} wait ms`);
      else if (a[0] === 'key') assert.strictEqual(typeof a[1], 'string', `${where} key selector`);
      else if (a[0] === 'drag') assert.ok(typeof a[1] === 'string' && [a[2], a[3]].every(p => p.length === 2 && p.every(Number.isFinite)), `${where} drag points`);
      else assert.fail(`${where}: unknown action ${a[0]}`);
    }
  });
}

// 2. Moments: Heavy beam. Each point compared with the hand formulas (push at B = (2W + Fx) / b, push at A = W + F − push at B).
{
  const hand = (W, F, x, b) => { const pb = (2 * W + F * x) / b; return { pb, pa: W + F - pb }; };
  for (const [W, F, x, b] of [[0, 600, 2, 4], [0, 600, 1, 4], [200, 300, 1, 3], [200, 100, 4, 3], [100, 400, 2.5, 3.5]]) {
    const r = T.hbSolve(W, F, x, b), h = hand(W, F, x, b);
    assert.ok(!r.tip, `W${W} F${F} x${x} b${b} should not tip`);
    near(r.pushB, Math.round(h.pb * 10) / 10, 0.051, `push B at ${[W, F, x, b]}`);
    near(r.pushA + r.pushB, W + F, 1e-9, `up = down at ${[W, F, x, b]}`);
    near(r.total, 2 * W + F * x, 1e-9, 'clockwise total');
    n++;
  }
  // Mission numbers as printed: 150 N and 450 N; 200 N load just about to tip; push at A exactly zero at the edge.
  assert.deepStrictEqual([T.hbSolve(0, 600, 1, 4).pushA, T.hbSolve(0, 600, 1, 4).pushB], [450, 150]);
  assert.deepStrictEqual([T.hbSolve(0, 600, 2.5, 2.5).pushA, T.hbSolve(0, 600, 2.5, 2.5).pushB], [0, 600]);
  const eq = T.hbSolve(200, 200, 4, 3);
  assert.ok(eq.equal && !eq.tip && eq.pushA === 0, 'equal moments: just about to tip, push at A = 0');
  assert.strictEqual(eq.pushB, 400, 'equal: B carries all 400 N');
  // Tips: the load past B is more than the plank's weight can hold. Whole tenths, so no rounding flips it.
  const tp = T.hbSolve(100, 200, 4, 2.5);
  assert.ok(tp.tip && tp.pushA === 0 && tp.pushB === 300, 'tips about B with push at A = 0');
  assert.ok(!T.hbSolve(200, 200, 3.9, 3).tip, 'a hair inside the edge does not tip');
  assert.ok(T.hbSolve(200, 200, 3.9, 3).pushA > 0, 'a hair inside the edge keeps a push at A');
  const empty = T.hbSolve(0, 0, 2, 3);
  assert.ok(empty.empty && !empty.tip, 'nothing on the plank is not a tip');
  n += 6;
}

// 3. Body: Heart pressures. Valve order, never both open, the peak, and the both-shut phases.
for (const S of ['Left', 'Right']) {
  const ev = T.hpEvents(S).map(e => e.what);
  assert.deepStrictEqual(ev, ['AV shuts', 'SV opens', 'SV shuts', 'AV opens'], `${S}: valve order in one beat`);
  for (let i = 0; i <= 1000; i++) { const v = T.hpValves(S, i / 1000); assert.ok(!(v.av && v.sv), `${S}: both valves open at ${i / 10} %`); }
  let top = 0; for (let i = 0; i <= 100; i++) if (T.hpAt(S, i / 100).ven > T.hpAt(S, top / 100).ven) top = i;
  assert.strictEqual(top, 33, `${S}: highest ventricle pressure at 33 %`);
  // each both-shut phase (first valve to artery valve, and artery valve to refill) holds a whole percent the buttons can jump to
  const evs = T.hpEvents(S), at = name => evs.find(x => x.what === name).p * 100;
  assert.ok(Math.ceil(at('AV shuts') - 1e-9) < at('SV opens'), `${S}: no whole percent with both valves shut before the artery valve opens`);
  assert.ok(Math.ceil(at('SV shuts') - 1e-9) < at('AV opens'), `${S}: no whole percent with both valves shut before the refill`);
  n++;
}
// Left and right peaks and ranges, as the mission says.
near(T.hpAt('Left', 0.33).ven, 16, 1e-9, 'left ventricle peak'); near(T.hpAt('Right', 0.33).ven, 3.3, 1e-9, 'right ventricle peak');
for (let i = 0; i <= 100; i++) {
  const L = T.hpAt('Left', i / 100), R = T.hpAt('Right', i / 100);
  assert.ok(L.atr >= 0.45 && L.atr <= 1.55, `left atrium ${L.atr} at ${i} %`);
  assert.ok(L.art >= 10.45 && L.art <= 16.05, `aorta ${L.art} at ${i} %`);
  assert.ok(R.art >= 1.25 && R.art <= 3.35, `pulmonary artery ${R.art} at ${i} %`);
  assert.ok(R.atr < R.art, `right atrium below pulmonary artery at ${i} %`);
}
n += 2;

// 4. Separation: Solubility curves. Table values, straight lines, and the solid left out.
const KNO3 = [13, 21, 32, 46, 64, 85, 110, 138, 169], NaCl = [35.7, 35.8, 35.9, 36.1, 36.4, 36.7, 37.0, 37.5, 38.0], KCl = [28.0, 31.2, 34.2, 37.2, 40.1, 42.6, 45.8, 48.3, 51.3];
for (const [k, tab] of [['KNO3', KNO3], ['NaCl', NaCl], ['KCl', KCl]]) {
  for (let i = 0; i < 9; i++) near(T.solAt(k, i * 10), tab[i], 1e-9, `${k} at ${i * 10} C`);
  near(T.solAt(k, 65), (tab[6] + tab[7]) / 2, 1e-9, `${k} halfway between 60 and 70`);
  n++;
}
near(T.solAt('KNO3', 63), 118.4, 1e-9, 'KNO3 at 63 C');
assert.strictEqual(T.solSolid(100, T.solAt('KNO3', 20), 100), 68, 'KNO3: 100 g at 20 C leaves 68 g');
assert.strictEqual(T.solSolid(37, T.solAt('NaCl', 20), 100), 1.1, 'NaCl: 37 g at 20 C leaves 1.1 g');
assert.strictEqual(T.solSolid(10, T.solAt('KCl', 20), 100), 0, 'KCl: 10 g at 20 C all dissolves');
assert.strictEqual(T.solSolid(60, T.solAt('KNO3', 63), 50), 0.8, 'KNO3 in 50 g water at 63 C leaves 0.8 g');
assert.strictEqual(T.solSolid(60, T.solAt('KNO3', 64), 50), 0, 'edge: all dissolved at 64 C, no 0.0 g solid');
assert.ok(T.solSolid(0, 35, 100) === 0 && T.solSolid(5, 35.9, 100) === 0, 'never negative');
n += 6;

// 5. Level: a stored 4 is Expert. Challenge makers still get 1 to 3, and a tool without missions opens at Hard.
{
  const store = { lvl: 4 };
  const saved = T.store; T.store = { get: (k, d) => (k in store ? store[k] : d), set: (k, v) => { store[k] = v; } };
  assert.strictEqual(T.level('nothere'), 3, 'stored Expert reads as Hard for challenge makers');
  assert.strictEqual(T.expertOn(), true, 'stored 4 is Expert');
  store.lvl = 2; assert.strictEqual(T.level('nothere'), 2, 'Medium is unchanged');
  assert.strictEqual(T.expertOn(), false, 'Medium is not Expert');
  T.store = saved;
  n++;
}

console.log(`expert missions ok (${Object.keys(bank).length} tools, ${Object.values(bank).reduce((a, l) => a + l.length, 0)} missions, ${n} checks)`);
