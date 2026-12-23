// Stage 2 parts: formulas at points and edges, and printed sums checked over many inputs. Node only: node test.js
const assert = require('assert');
const path = require('path');
const ROOT = path.join(__dirname, '..');
require('../app.js');
require(path.join(ROOT, 'tools', 'aa-parts.js'));
require(path.join(ROOT, 'tools', 'expert-mode.js'));
for (const f of ['tools/forces6.js', 'atom.js', 'circuit.js', 'tools/density.js', 'tools/light.js', 'tools/heating.js', 'tools/airquality.js', 'tools/bodycontrol.js', 'tools/cells.js', 'tools/motion.js']) require(path.join(ROOT, f));
const T = globalThis.TT;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol + 1e-9, `${msg}: expected ${b}, got ${a}`);
let n = 0;
// Seeded random so a failure can be reproduced.
let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const pick = a => a[Math.floor(rnd() * a.length)];
const range = (lo, hi, st) => lo + Math.floor(rnd() * ((hi - lo) / st + 1)) * st;

// 1. Machines (forces6). Ramp: push = W·h/l + friction; efficiency = useful ÷ work put in.
{
  const r = (W, l, h, f) => T.rampNums(W, l, h, f);
  assert.deepStrictEqual([r(500, 5, 1, 0).push, r(500, 5, 1, 0).work, r(500, 5, 1, 0).eff], [100, 500, 100], 'ramp, no friction');
  assert.deepStrictEqual([r(500, 5, 1, 100).push, r(500, 5, 1, 100).work, r(500, 5, 1, 100).useful, r(500, 5, 1, 100).eff], [200, 1000, 500, 50], 'ramp with friction');
  assert.deepStrictEqual([r(1000, 8, 2, 0).push, r(1000, 8, 2, 0).eff], [250, 100], 'steep long ramp');
  assert.strictEqual(r(300, 4, 0.5, 50).eff, 43, 'efficiency 150 ÷ 350');
  assert.strictEqual(r(500, 4.5, 1, 0).push, 111.1, 'push 1 d.p.');
  n += 5;
  // Wheelbarrow: lift = W·d1 ÷ d2; the two moments about the wheel are equal.
  const w = (W, d1, d2) => T.wheelNums(W, d1, d2);
  assert.deepStrictEqual([w(500, 40, 130).lift, w(500, 40, 130).loadM, w(500, 40, 130).handleM], [153.8, 200, 200], 'wheelbarrow 500 N');
  assert.deepStrictEqual([w(1000, 20, 160).lift, w(1000, 20, 160).loadM], [125, 200], 'wheelbarrow edge: short load, long handles');
  assert.deepStrictEqual([w(200, 80, 100).lift, w(200, 80, 100).loadM], [160, 160], 'wheelbarrow edge: load at the handles’ side');
  n += 3;
  for (let i = 0; i < 300; i++) {
    const W = range(100, 1000, 50), l = range(2, 8, 0.5), h = Math.min(2, Math.round((l - 0.5) * 4) / 4), f = range(0, 200, 10), R = T.rampNums(W, l, Math.max(0.5, h), f);
    // Printed: work = push × length, useful = W × h, efficiency = useful ÷ work.
    near(R.work, Math.round(R.push * l * 10) / 10, 0.11, 'work = push × length (printed)');
    near(R.eff, Math.round(R.useful / R.work * 100), 0.5, 'efficiency (printed)');
    const q = T.wheelNums(W, range(20, 80, 5), range(100, 160, 5));
    near(q.loadM, q.handleM, 0.11, 'moments equal (printed)');
  }
  n++;
}

// 2. Isotopes and Ar: Ar = (light × (100 − p) + heavy × p) ÷ 100.
{
  assert.strictEqual(T.isoAr('Chlorine', 25), 35.5, 'chlorine 25%');
  assert.strictEqual(T.isoAr('Boron', 80), 10.8, 'boron 80%');
  assert.strictEqual(T.isoAr('Copper', 31), 63.6, 'copper 31%');
  assert.strictEqual(T.isoAr('Bromine', 50), 80, 'bromine 50%: (79 + 81) ÷ 2');
  assert.strictEqual(T.isoAr('Chlorine', 0), 35, 'edge: all light');
  assert.strictEqual(T.isoAr('Chlorine', 100), 37, 'edge: all heavy');
  n += 6;
}

// 3. Sensor circuit: R (kΩ), I = V ÷ R (mA), the two voltages add up to the supply.
{
  const C = (V, Rf, k, x, side, at) => T.senseCircuit(V, Rf, k, x, side, at);
  assert.deepStrictEqual([C(6, 4, 'thermistor', 20, 'resistor', 3).Rs, C(6, 4, 'thermistor', 20, 'resistor', 3).I], [4, 0.75], 'thermistor at 20 °C');
  assert.strictEqual(C(6, 4, 'thermistor', 20, 'resistor', 3).on, true, 'on: resistor volts 3 at switch-on 3');
  assert.strictEqual(C(9, 2, 'ldr', 25, 'sensor', 5).Rs, 8, 'LDR at level 25');
  assert.strictEqual(C(9, 2, 'ldr', 25, 'sensor', 5).on, true, 'LDR lamp on: sensor volts 7.2 ≥ 5');
  assert.strictEqual(C(12, 10, 'thermistor', 80, 'sensor', 10).on, false, 'hot thermistor, sensor volts below switch-on');
  assert.strictEqual(C(12, 10, 'thermistor', 80, 'sensor', 10).Rs, 0.5, 'thermistor at 80 °C');
  assert.strictEqual(C(9, 2, 'ldr', 0, 'sensor', 5).Rs, 16, 'LDR in the dark');
  n += 7;
  for (let i = 0; i < 300; i++) {
    const V = range(3, 12, 0.5), Rf = range(0.5, 10, 0.5), k = pick(['thermistor', 'ldr']), x = range(0, k === 'ldr' ? 100 : 80, 1), at = range(1, 10, 0.5);
    const c = C(V, Rf, k, x, 'resistor', at), s = C(V, Rf, k, x, 'sensor', at);
    near(c.Vf + s.Vs, V, 0.005, 'the two voltages add up to the supply (printed)');
    near(c.I, Math.round(V / c.Rt * 100) / 100, 0.011, 'current printed');
    assert.strictEqual(c.on, c.Vf >= at, 'switch rule uses the voltage across the chosen part');
  }
  n++;
}

// 4. Floating depth: block depth = 10 × block ÷ liquid; ball share = average ÷ liquid.
{
  assert.deepStrictEqual([T.fdBlock(0.6, 1).depth, T.fdBlock(0.6, 1).weight, T.fdBlock(0.6, 1).push], [6, 6, 6], 'block floats at 6 cm');
  assert.ok(T.fdBlock(1.2, 1).sinks && T.fdBlock(1.2, 1).push === 10, 'denser block sinks; push is the liquid’s');
  assert.ok(T.fdBlock(1, 1).neutral, 'equal density: neutral');
  assert.deepStrictEqual([T.fdBall(2.7, 20, 200, 1).mass, T.fdBall(2.7, 20, 200, 1).avg, T.fdBall(2.7, 20, 200, 1).share], [54, 0.27, 27], 'aluminium ball in 200 cm³');
  assert.ok(T.fdBall(7.8, 100, 600, 1).sinks && T.fdBall(7.8, 100, 600, 1).share === 100, 'steel ball sinks');
  assert.strictEqual(T.fdBall(2.7, 20, 200, 1).weight, 0.5, 'weight = mass ÷ 100 N');
  n += 6;
  for (let i = 0; i < 300; i++) {
    const b = range(0.1, 1.5, 0.05), l = range(0.7, 1.3, 0.05), D = T.fdBlock(b, l);
    if (!D.sinks && !D.neutral) near(D.push, D.weight, 0.11, 'floating: push = weight (printed)');
    const mv = range(10, 100, 5), ov = range(Math.max(50, mv), 600, 10), metal = pick([2.7, 7.8]), B = T.fdBall(metal, mv, ov, l);
    if (!B.sinks) near(B.push, B.weight, 0.11, 'floating ball: push = weight (printed)');
    near(B.avg, Math.round(B.mass / ov * 100) / 100, 0.0051, 'average density (printed)');
  }
  n++;
}

// 5. Prism: sin c = outside ÷ n; total internal reflection when 45° > c; else sin r = n sin 45° ÷ outside.
{
  const P = (n, o) => T.prismNums(n, o);
  assert.deepStrictEqual([P(1.5, 1).tir, P(1.5, 1).c, P(1.5, 1).r], [true, 41.8, null], 'glass in air: total internal reflection');
  assert.deepStrictEqual([P(1.3, 1).tir, P(1.3, 1).c, P(1.3, 1).r], [false, 50.3, 66.8], 'low index: refracts');
  assert.deepStrictEqual([P(1.6, 1.33).c, P(1.6, 1.33).r], [56.2, 58.3], 'glass in water');
  assert.strictEqual(P(1.42, 1).tir, true, 'just over the limit (c = 44.8)');
  assert.ok(P(1.3, 1.33).none && P(1.3, 1.33).c === null && P(1.3, 1.33).r !== null, 'n below the outside index: no critical angle');
  n += 5;
}

// 6. Mixing hot and cold with ice: energy in equals energy out, and the ice case is right.
{
  const M = (mh, th, mc, tc, mi) => T.mixNums(mh, th, mc, tc, mi);
  assert.deepStrictEqual([M(200, 80, 200, 10, 0).Tf, M(200, 80, 200, 10, 0).lost, M(200, 80, 200, 10, 0).gained], [45, 29400, 29400], 'no ice');
  assert.deepStrictEqual([M(200, 80, 200, 10, 50).Tf, M(200, 80, 200, 10, 50).lost, M(200, 80, 200, 10, 50).gained], [31.2, 41022, 41022], 'ice melts and warms');
  assert.deepStrictEqual([M(50, 40, 0, 0, 300).Tf, M(50, 40, 0, 0, 300).iceLeft, M(50, 40, 0, 0, 300).melted], [0, 274.9, 25.1], 'not enough heat: 0 °C and ice left');
  n += 3;
  for (let i = 0; i < 300; i++) {
    const mh = range(50, 500, 10), th = range(30, 100, 1), mc = range(0, 500, 10), tc = range(0, 30, 1), mi = range(0, 300, 10), M1 = M(mh, th, mc, tc, mi);
    assert.strictEqual(M1.lost, M1.gained, `energy out = energy in for ${[mh, th, mc, tc, mi]}`);
    assert.ok(M1.Tf >= 0 && M1.Tf <= Math.max(th, tc) + 1e-9, 'final temperature between the start temperatures and 0');
    if (!M1.all) assert.strictEqual(M1.Tf, 0, 'not all ice melts: 0 °C');
  }
  n++;
}

// 7. Pond and algae: with no fertiliser every line stays level; with fertiliser the order is right.
{
  const lv = f => [0, 5, 10, 15, 20].map(d => T.pondAt(f, d));
  for (const k of ['algae', 'light', 'plants', 'bact', 'o2', 'fish']) assert.ok(lv('None').every(p => p[k] === lv('None')[0][k]), `None: ${k} stays level`);
  const days = Array.from({ length: 21 }, (_, d) => T.pondAt('Some', d));
  const mono = (k, up) => days.every((p, i) => i === 0 || (up ? p[k] >= days[i - 1][k] - 1e-9 : p[k] <= days[i - 1][k] + 1e-9));
  assert.ok(mono('algae', true) && mono('light', false) && mono('plants', false) && mono('bact', true) && mono('o2', false) && mono('fish', false), 'Some: each step moves the right way');
  const first = (k, pred) => days.findIndex(p => pred(p));
  assert.ok(first('algae', p => p.algae >= 50) < first('light', p => p.light < 40) && first('light', p => p.light < 40) <= first('plants', p => p.plants < 50), 'algae, then light, then plants');
  assert.ok(first('plants', p => p.plants < 100) <= first('bact', p => p.bact >= 40) && first('bact', p => p.bact >= 40) <= first('o2', p => p.o2 < 60) && first('o2', p => p.o2 < 60) <= first('fish', p => p.fish < 50), 'then plants start to fall, bacteria rise, oxygen falls, fish die');
  n += 4;
}

// 8. Reaction time: stopping = thinking + braking, with the printed figures added up.
{
  assert.deepStrictEqual([T.brake(15, 0.7, 'dry').td, T.brake(15, 0.7, 'dry').db, T.brake(15, 0.7, 'dry').sd], [10.5, 14.1, 24.6], 'dry, 15 m/s');
  assert.strictEqual(T.brake(30, 1.5, 'wet').sd, 157.5, 'wet, 30 m/s, 1.5 s');
  assert.strictEqual(T.brake(10, 0.2, 'dry').db, 6.3, 'braking 6.25 rounds to 6.3');
  n += 3;
  for (let i = 0; i < 300; i++) {
    const v = range(5, 30, 1), t = range(0.2, 1.5, 0.05), road = pick(['dry', 'wet']), B = T.brake(v, t, road);
    near(B.sd, Math.round((B.td + B.db) * 10) / 10, 1e-9, 'stopping = thinking + braking (printed)');
  }
  n++;
}

// 9. Cells: surface area, volume and the dye share.
{
  const C = (s, shape, nn) => T.cellSA(shape, s, nn);
  assert.deepStrictEqual([C(5, 'cube', 1).sa, C(5, 'cube', 1).vol], [15000, 125000], 'cube side 50 µm');
  assert.strictEqual(C(5, 'sheet', 1).sa, 25000, 'sheet: same volume, 10 a²');
  assert.strictEqual(C(5, 'cut', 2).sa, 30000, 'cut into 8 cubes');
  assert.strictEqual(C(5, 'cut', 2).vol, 125000, 'cutting keeps the volume');
  assert.strictEqual(T.cellReached([50, 50, 50], 10), 78.4, 'dye 10 µm into a 50 µm cube');
  assert.strictEqual(T.cellReached([100, 100, 25], 12.5), 100, 'sheet fully dyed at a quarter of its height');
  n += 6;
  for (let i = 0; i < 300; i++) {
    const s = range(1, 10, 1), nn = range(1, 5, 1), shape = pick(['cube', 'sheet', 'cut']), c = C(s, shape, nn);
    const a = s * 10;
    near(c.sa / c.vol * a, shape === 'sheet' ? 10 : shape === 'cut' ? 6 * nn : 6, 1e-6, 'ratio scales with side');
    assert.ok(T.cellReached(c.dims, 0) === 0 && T.cellReached(c.dims, Math.min(...c.dims) / 2) === 100, 'dye share from 0 to 100');
  }
  n++;
}

// 10. Force and acceleration: resultant, acceleration, distance = area under the graph.
{
  const R = (m, F, r) => T.roadNums(m, F, r);
  assert.deepStrictEqual([R(800, 2000, 1000).res, R(800, 2000, 1000).a, R(800, 2000, 1000).dist], [1000, 1.25, 62.5], 'road: 1.25 m/s²');
  assert.ok(R(800, 800, 1000).still && R(800, 800, 1000).fr === 800 && R(800, 800, 1000).res === 0, 'not above friction: still, friction matches the force');
  assert.ok(R(800, 1000, 1000).still, 'equal force and friction: still');
  const L = (m, p) => T.liftNums(m, p);
  assert.deepStrictEqual([L(800, 12000).W, L(800, 12000).res, L(800, 12000).a, L(800, 12000).dir], [8000, 4000, 5, 'up'], 'lift: up');
  assert.strictEqual(L(800, 8000).dir, 'none', 'lift: steady or still');
  assert.strictEqual(L(800, 4000).dir, 'down', 'lift: down');
  n += 7;
  for (let i = 0; i < 300; i++) {
    const m = range(100, 2000, 50), F = range(0, 5000, 100), r = range(0, 3000, 100), x = R(m, F, r);
    near(x.dist, 5 * x.v10, 1e-9, 'distance = area under the graph');
    if (!x.still) near(x.res, F - r, 1e-9, 'resultant = F − friction');
  }
  n++;
}

// 11. Heating curve tool still lists its own name; the parts bar is shared by every new part.
assert.ok(T.tools.heating && T.tools.motion && T.tools.cells, 'the tools are still registered');
console.log(`expert parts ok (${n} groups of checks)`);
