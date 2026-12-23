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
// With the plastic bag on, the fan makes no difference.
assert.strictEqual(B.potoDistance({ wind: true, humid: true }), B.potoDistance({ humid: true }), 'bag on: fan has no effect');

// CO₂ indicator and leaf starch.
assert.equal(B.indicator(1).name, 'yellow'); assert.equal(B.indicator(0).name, 'red'); assert.equal(B.indicator(-1).name, 'purple');
assert.ok(B.leafStarch({ chlorophyll: true, light: true }));
assert.ok(!B.leafStarch({ chlorophyll: false, light: true }) && !B.leafStarch({ chlorophyll: true, light: false }));

// ---------- Experimental errors ----------
// No errors = the old behaviour, exactly.
for (const s of Object.keys(B.FOODS)) for (const t of ['iodine', 'benedict', 'biuret', 'ethanol']) assert.deepEqual(B.foodTest(s, t, {}), B.foodTest(s, t), s + t);
for (const v of [10, 20, 30, 40, 50, 60]) { const T = B.amylaseTime(v); assert.equal(B.amylaseRun(v, true).t, T > 720 ? Infinity : Math.ceil(T / 30) * 30); assert.equal(B.amylaseRun(v, true).end, v); }
for (const v of [4, 5, 6, 7, 8, 9]) { const T = B.amylaseTime(35, v); assert.equal(B.amylaseRun(v, false, {}).t, T > 720 ? Infinity : Math.ceil(T / 30) * 30); }
for (const sap of [.2, .3, .4]) B.POT_C.forEach((c, i) => {
  const m1 = +(B.POT_M0[i] * (1 + B.osmosisChange(c, sap) / 100)).toFixed(2), r = B.potatoRun(i, sap, {});
  assert.equal(r.m0, B.POT_M0[i]); assert.equal(r.m1, m1); assert.equal(r.pc, (m1 - B.POT_M0[i]) / B.POT_M0[i] * 100);
});
for (let d = 5; d <= 60; d += 5) { assert.equal(B.bubbleRate(d, {}, d - 5), B.bubbleRate(d)); assert.equal(B.pondTemp(d), 25); }
for (const c of [{}, { wind: true }, { light: false }, { humid: true }]) assert.equal(B.potoDistance(c, {}, 0), B.potoDistance(c));
for (const chl of [true, false]) for (const light of [true, false]) assert.equal(B.leafColour({ chlorophyll: chl, light }).starch, B.leafStarch({ chlorophyll: chl, light }));
assert.deepEqual(B.co2Tubes().map(t => t[2]), [1, 0, -1, 1]);
assert.deepEqual(B.viskingTest('out', 0), { s: 0, r: 0 }); assert.deepEqual(B.viskingTest('out', 30), { s: 0, r: 3 });

// Benedict's not heated: negative even with plenty of sugar.
for (const s of ['glucose', 'juice', 'milk']) assert.ok(!B.foodTest(s, 'benedict', { unheated: 1 }).positive, s);
// Contamination: false positive with the water control and with sucrose.
assert.ok(B.foodTest('water', 'benedict', { contam: 1 }).positive && B.foodTest('sucrose', 'benedict', { contam: 1 }).positive);
assert.ok(B.foodTest('sucrose', 'benedict', { sucrose: 1 }).positive && !B.foodTest('water', 'benedict', { sucrose: 1 }).positive);
assert.ok(!B.foodTest('starch', 'iodine', { hotIodine: 1 }).positive && !B.foodTest('oil', 'ethanol', { noWater: 1 }).positive && !B.foodTest('albumen', 'biuret', { little: 1 }).positive);
assert.ok(B.foodTest('glucose', 'benedict', { little: 1 }).level < B.foodTest('glucose', 'benedict').level);
// Not blotted: every final mass and % change too high.
B.POT_C.forEach((c, i) => { const a = B.potatoRun(i, .3), b = B.potatoRun(i, .3, { notBlotted: 1 }); assert.ok(b.m1 > a.m1 && b.pc > a.pc, 'blot ' + i); });
assert.ok(B.potatoRun(0, .3, { notBlotted: 2 }).pc > B.potatoRun(0, .3, { notBlotted: .5 }).pc, 'bigger error, bigger effect');
// Lamp heating: the rate is no longer set by distance (light) alone — the water warms more close to the lamp.
const lh = { lampHeat: 1 };
assert.ok(B.pondTemp(10, lh) > B.pondTemp(50, lh) && B.pondTemp(50, lh) > 25);
assert.ok(B.bubbleRate(10, lh) > B.bubbleRate(10));
assert.ok(Math.abs(B.bubbleRate(10, lh) / B.bubbleRate(50, lh) - B.bubbleRate(10) / B.bubbleRate(50)) > .5, 'ratio changed by heat');
assert.ok(B.bubbleRate(15, { noAdjust: 1 }, 10) > B.bubbleRate(15), 'no time to adjust: count carries the old, higher rate');
assert.ok(B.bubbleRate(50, { roomLight: 1 }) > B.bubbleRate(50));
assert.ok(B.pondTemp(10, { lampHeat: 2 }) > 40 && B.bubbleRate(10, { lampHeat: 2 }) < B.bubbleRate(10, lh), 'too hot: enzymes denature, rate falls');
// Not destarched: the leaf from the dark and the covered part are positive; not boiled: all negative.
assert.ok(B.leafColour({ chlorophyll: true, light: false }, { notDestarched: 1 }).starch);
assert.ok(!B.leafColour({ chlorophyll: false, light: true }, { notDestarched: 1 }).starch, 'white part has no chloroplasts');
assert.ok(!B.leafColour({ chlorophyll: true, light: true }, { notBoiled: 1 }).starch);
// Enzymes, potometer, respiration.
assert.ok(B.amylaseRun(40, true, { tile: 1 }).t > B.amylaseRun(40, true).t);
assert.equal(B.amylaseRun(60, true).t, Infinity); assert.ok(B.amylaseRun(10, true, { noEquil: 1 }).t < B.amylaseRun(10, true).t);
assert.equal(new Set([4, 5, 6, 7, 8, 9].map(v => B.amylaseRun(v, false, { noBuffer: 1 }).t)).size, 1, 'no buffer: same time at every pH');
assert.ok([10, 20, 30, 40, 50].every(v => B.amylaseRun(v, true, { interval: 1 }).t % 60 === 0));
assert.ok(B.amylaseRun(60, true, { drift: 1 }).end < 60 && B.amylaseRun(10, true, { drift: 1 }).end > 10);
assert.ok(B.potoDistance({}, { wet: 1 }) < B.potoDistance({}) && B.potoDistance({}, { notSettled: 1 }, 0) > B.potoDistance({}, { notSettled: 1 }, 1));
assert.equal(B.co2Tubes({ noControl: 1 }).length, 3); assert.equal(B.indicator(B.co2Tubes({ tooLong: 1 })[1][2]).name, 'yellow');
assert.ok(B.co2Tubes({ exposed: 1 }).every(t => B.indicator(t[2]).name === 'red'));
assert.deepEqual(B.viskingTest('out', 30, { leak: 1 }), { s: 1, r: 3 }); assert.ok(B.viskingTest('out', 0, { notRinsed: 1 }).r > 0);

// Catalogue and "Spot the error": every practical has errors; each error changes the student's results, differs from every other
// error, and has exactly one correct error option and exactly one correct kind.
const PIDS = ['food', 'temp', 'ph', 'potato', 'visking', 'pondweed', 'leaf', 'poto', 'co2'];
assert.deepEqual(Object.keys(B.errorTypes).sort(), [...PIDS].sort());
for (const pid of PIDS) {
  const L = B.errorTypes[pid], base = JSON.stringify(B.spotData(pid)), seen = new Set([base]);
  assert.ok(L.length >= 2, pid); assert.equal(new Set(L.map(e => e.id)).size, L.length, pid + ' ids unique');
  for (const e of L) {
    for (const k of ['label', 'does', 'avoid']) assert.ok(typeof e[k] === 'string' && e[k].length > 5, `${pid}.${e.id}.${k}`);
    assert.ok(e.kind in B.KINDS, e.id);
    const d = JSON.stringify(B.spotData(pid, e.id));
    assert.ok(!seen.has(d), `${pid}.${e.id} results must differ from no error and from the other errors`); seen.add(d);
    const o = B.spotOptions(pid, e.id);
    assert.equal(o.errors.filter(x => x.correct).length, 1, `${pid}.${e.id} one correct error`);
    assert.equal(o.errors.find(x => x.correct).id, e.id);
    assert.equal(o.kinds.filter(x => x.correct).length, 1, `${pid}.${e.id} one correct kind`);
    assert.ok(o.kinds.length >= 2);
    for (const k of e.ex) assert.ok(!o.kinds.some(x => x.k === k), `${pid}.${e.id}: defensible kind ${k} must not be offered`);
  }
}
assert.throws(() => B.spotData('nope'));

console.log('biolab checks passed');

// Challenge levels: 300 questions per practical and level; right answer first, options distinct, no NaN/undefined.
const badTxt = x => /NaN|undefined|Infinity|null/.test(String(x));
for (const lvl of [1, 2, 3]) for (const pid of B.QIDS) for (let i = 0; i < 300; i++) {
  const [q, a, why] = B.makeQ(pid, lvl), tag = `${pid} L${lvl}: ${q} [${a}]`;
  assert.ok(q && why && !badTxt(q) && !badTxt(why) && a.every(o => o && !badTxt(o)), tag);
  assert.equal(new Set(a).size, a.length, 'distinct options ' + tag);
  assert.ok(lvl === 1 ? a.length === 2 : a.length >= 3, tag);
}
// Hard answers worked out by hand for fixed cases (TT.pick / TT.rint / TT.shuffle draw from Math.random).
const fixed = (seq, f) => { const r = Math.random; let i = 0; Math.random = () => seq[i++ % seq.length]; try { return f(); } finally { Math.random = r; } };
const H = B.HARD;
let h = fixed([.5, 0], H.temp[0]); assert.ok(/20 °C .*240 s.*30 °C it took 120 s/.test(h[0]), h[0]); assert.equal(h[1][0], '2.0 times'); // 240 ÷ 120
h = fixed([0, 0, .4], H.potato[0]); assert.ok(/2\.20 g.*1\.98 g/.test(h[0]), h[0]); assert.equal(h[1][0], '−10.0%');
h = fixed([0, .5, .5], H.potato[2]); assert.ok(/0\.2 mol\/dm³ sucrose changed mass by \+6\.0%.*0\.4 mol\/dm³ changed by −7\.0%/.test(h[0]), h[0]); assert.equal(h[1][0], '0.29'); // 0.2 + 0.2 × 6/13
h = fixed([0], H.pondweed[0]); assert.ok(/from 15 cm to 20 cm/.test(h[0]), h[0]); assert.equal(h[1][0], '× 9/16');
h = fixed([.99, 0, .99], H.poto[0]); assert.ok(/radius of 1 mm.*15 mm in 10 min/.test(h[0]), h[0]); assert.equal(h[1][0], '4.7 mm³/min'); // π × 1² × 15 ÷ 10
h = fixed([.4, .5], H.co2[1]); assert.ok(/500 cm³.*16 times/.test(h[0]), h[0]); assert.equal(h[1][0], '320 cm³'); // 4% of 500 × 16
h = fixed([0], H.leaf[0]); assert.ok(/soda lime/.test(h[0])); assert.equal(h[1][0], 'No part of the leaf');
// Potometer distance: recompute from the numbers in every question.
for (let i = 0; i < 300; i++) {
  const [q, a] = H.poto[1](), [, R, r, t] = q.match(/at ([\d.]+) mm³\/min.*radius of ([\d.]+) mm.*in (\d+) min/).map(Number);
  assert.equal(a[0], Math.round(R * t / (Math.PI * r * r)) + ' mm', q);
}
// Food-test unknowns: Easy is one substance, Hard a 2–3 part mixture; every unknown can be tested.
for (const lvl of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const u = B.makeUnk(lvl);
  assert.ok(u.name && !badTxt(u.name), JSON.stringify(u));
  if (lvl === 1) assert.ok(!u.name.includes('+') && Object.values(B.FOODS).some(f => f.name === u.name), u.name);
  if (lvl === 3) assert.ok([2, 3].includes(u.name.split(' + ').length), u.name);
  for (const t of ['iodine', 'benedict', 'biuret', 'ethanol']) assert.equal(typeof B.foodTest(u, t).positive, 'boolean');
}
assert.ok(!B.foodTest({ name: 'starch + sucrose', s: 1, su: 1 }, 'benedict').positive, 'sucrose in a Hard unknown stays Benedict-negative');
console.log('biolab challenge levels: ok');

// Printable worksheet questions (TT.qmakers): plain text, clean, safe pictures.
{
  const QM = globalThis.TT.qmakers["biolab"], tag = /<\/?[a-z][^>]*>/i, bad = /NaN|undefined|Infinity/;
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
    assert.ok(n >= 160, 'biolab level ' + lv + ': ' + n + ' printable');
  }
}
console.log('biolab worksheet checks passed');
