// Checks for the Physics lab: node checks/physlab.js
const assert = require('assert');
require('../app.js');
require('../tools/physlab.js');
const P = globalThis.TT.pl;
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} is not ${b} (±${tol})`);

// ---- Instruments, including zero error
near(P.vernierReading(2.3, 7), 2.37);
near(P.vernierReading(2.3, 7, 0.03), 2.34);       // positive zero error: subtract
near(P.vernierReading(2.3, 7, -0.02), 2.39);      // negative zero error: minus a negative adds
near(P.micrometerReading(5.5, 28), 5.78);
near(P.micrometerReading(5.5, 28, 0.02), 5.76);
near(P.micrometerReading(5.5, 28, -0.03), 5.81);
near(P.micrometerReading(-0.5, 47), -0.03);       // thimble 47 with sleeve just below zero = −0.03 mm zero error
assert.deepEqual(P.vernierParts(2.37), { main: 2.3, div: 7 });
assert.deepEqual(P.vernierParts(-0.02), { main: -0.1, div: 8 }); // vernier zero left of main zero: line 8 lines up
assert.deepEqual(P.micrometerParts(5.78), { sleeve: 5.5, thimble: 28 });
assert.deepEqual(P.micrometerParts(-0.03), { sleeve: -0.5, thimble: 47 });
for (let h = -50; h <= 800; h++) { const v = P.vernierParts(h / 100), m = P.micrometerParts(h / 100); near(P.vernierReading(v.main, v.div), h / 100); near(P.micrometerReading(m.sleeve, m.thimble), h / 100); }

// ---- Line fit on exact data
let F = P.fitLine([0, 1, 2, 3, 4].map(x => ({ x, y: 2 * x + 1 })));
near(F.m, 2); near(F.c, 1);
F = P.fitLine([{ x: -2, y: 7 }, { x: 4, y: -5 }]); near(F.m, -2); near(F.c, 3);
assert.equal(P.fitLine([{ x: 1, y: 1 }]), null);
assert.equal(P.fitLine([{ x: 1, y: 1 }, { x: 1, y: 2 }]), null);

// ---- Pendulum: ideal data gives g = 9.81
near(P.period(1, 9.81), 2.006, 0.001);
F = P.fitLine([0.2, 0.4, 0.6, 0.8, 1.0].map(l => ({ x: l, y: P.period(l, 9.81) ** 2 })));
near(P.gFromGradient(F.m), 9.81, 1e-9); near(F.c, 0, 1e-12);

// ---- Spring, density, specific heat capacity, Snell, critical angle, Ohm
near(P.springK(2, 0.1), 20);
near(P.densityFromDisplacement(32.4, 50, 62), 2.7, 1e-12);
near(P.shc(28800, 1, 32), 900);
near(P.snell(30, 1.5), 19.47, 0.01);
near(P.snell(0, 1.5), 0);
near(P.criticalAngle(1.5), 41.8, 0.05);
near(P.criticalAngle(1.33), 48.75, 0.05);
assert.equal(P.emerge(42, 1.5), null);              // beyond c: total internal reflection
near(P.emerge(19.47, 1.5), 30, 0.02);               // reversible path
near(P.ohm(6, 0.5), 12);
near(P.unknownMass(50, 32, 20), 80);
near(P.speed(160, 0.5), 320);
assert.equal(P.sf(9.806, 3), '9.81'); assert.equal(P.sf(28800, 3), '28800'); assert.equal(P.sf(0.04012, 3), '0.0401'); assert.equal(P.sf(-1.5, 2), '−1.5');

// ---- Each bench's auto-filled (noisy, seeded) readings give the right physics
const L = P.labs, fitOf = (id, seed = 1) => {
  const d = L[id], S = d.init(P.rng(seed)); S.rows = d.auto(S);
  return { S, F: P.fitLine(P.points(d, S).filter(p => !p.out)) };
};
for (const seed of [1, 2, 3]) {
  near(P.gFromGradient(fitOf('pend', seed).F.m), 9.81, 0.15);
  near(fitOf('hooke', seed).F.m * 100, 20, 0.6);      // k in N/m from the straight part only
  near(fitOf('dens', seed).F.m, 2.7, 0.08);
  near(fitOf('refr', seed).F.m, 1.5, 0.04);
  near(fitOf('sound', seed).F.m, 340, 8);
  let r = fitOf('mom', seed); near(50 * r.F.m, r.S.M, 2);
  r = fitOf('ohm', seed); near(1 / r.F.m, r.S.R, 0.15);
  r = fitOf('shc', seed); const c = 48 / r.F.m; assert.ok(c > 900 && c < 1000, 'c with heat loss is a little above 900: ' + c);
}
// Same seed → same readings (deterministic noise).
assert.deepEqual(fitOf('pend', 5).S.rows, fitOf('pend', 5).S.rows);
// Hooke model bends after the limit of proportionality (6 N).
assert.ok(P.hookeExt(8) > 8 * 5 + 1);
// Lamp: resistance rises with V; resistor circuit obeys V = IR.
const a = P.circuit('lamp', 0, 1), b = P.circuit('lamp', 0, 0); assert.ok(b.V / b.I > a.V / a.I);
const rc = P.circuit('res', 10, 0.5); near(rc.V / rc.I, 10, 1e-9);
// What the student is checked against matches what is drawn.
{ const h = L.hooke, S = h.init(P.rng(4)); for (let n = 0; n <= 8; n++) { S.n = n; assert.ok(Math.abs(h.ask(S).v - h.target(S)) <= 0.05 + 1e-9, 'hooke ' + n); } }
{ const r = L.refr, S = r.init(P.rng(4)); for (let i = 10; i <= 70; i++) { S.i = i; assert.equal(Math.round(r.rDraw(S)), r.ask(S).v); } }
near(P.fitLine([[0, 1], [2, 5]]).m, 2); // [x, y] pairs also accepted
// Every challenge generator gives a finite answer and a question.
for (const id of Object.keys(L)) for (let k = 0; k < 50; k++) { const q = L[id].chal(); assert.ok(isFinite(q.a) && q.q && q.work, id); }

// ---- Teacher-set experimental errors
const ET = P.errorTypes, ids = Object.keys(L);
const rowsOf = (id, seed) => { const d = L[id], S = d.init(P.rng(seed)); d.prep?.(S); return { d, S, rows: d.auto(S) }; };
const fitE = (id, rows) => P.fitLine(P.points(L[id], { rows }).filter(p => !p.out));
const rms = (id, rows) => { const F = fitE(id, rows), p = P.points(L[id], { rows }).filter(q => !q.out); return Math.sqrt(p.reduce((s, q) => s + (q.y - F.m * q.x - F.c) ** 2, 0) / p.length); };
assert.deepEqual(ids.sort(), Object.keys(ET).sort(), 'every practical has an error list');
for (const id of ids) {
  const { rows } = rowsOf(id, 1), copy = JSON.parse(JSON.stringify(rows));
  // No errors = old behaviour (same rows, untouched).
  assert.equal(P.applyErrors(id, rows, {}, 1), rows); assert.equal(P.applyErrors(id, rows, undefined, 1), rows);
  for (const e of ET[id]) {
    assert.ok(e.name && e.effect && e.fix && P.errorKinds[e.kind] && e.sizes.length, id + ' ' + e.id);
    for (const v of e.sizes) {
      const out = P.applyErrors(id, rows, { [e.id]: v }, 3);
      assert.equal(out.length, rows.length); assert.notDeepEqual(out, rows, `${id}.${e.id} changes something`);
      assert.deepEqual(out, P.applyErrors(id, rows, { [e.id]: v }, 3), 'deterministic');
      assert.ok(P.errSize(e, v));
    }
    assert.deepEqual(rows, copy, `${id}.${e.id} must not change the rows passed in`);
  }
}
// Constant offsets shift the intercept, not the gradient.
const shift = (id, err, v, dx, dy, seed = 2) => {
  const { rows } = rowsOf(id, seed), A = fitE(id, rows), B = fitE(id, P.applyErrors(id, rows, { [err]: v }, seed));
  near(B.m, A.m, Math.abs(A.m) * 1e-6); near(B.c - A.c, dy - A.m * dx, 1e-6 * (1 + Math.abs(A.c)));
};
shift('dens', 'tare', 1, 0, 1); shift('dens', 'tare', -0.5, 0, -0.5);                  // balance zero error
shift('ohm', 'zeroA', 0.02, 0, 0.02); shift('ohm', 'zeroV', -0.1, -0.1, 0);              // meter zero errors
shift('mom', 'pivot', 1, 0, 1); shift('shc', 'therm', -2, 0, -2);                        // c.g. offset, uncalibrated thermometer
shift('sound', 'late', 0.5, -0.5 / 20, 0); shift('sound', 'dist', 5, 0, 10);             // reaction time, distance
shift('pend', 'bobtop', 0.02, -0.02, 0); shift('pend', 'worn', 0.01, 0.01, 0);           // length offsets
{ // Parallax on the loaded readings: same gradient once the (eye-level) unloaded point is left out.
  const { rows } = rowsOf('hooke', 2), drop = r => r.map(w => w.F === 0 ? { ...w, ex: true } : w);
  const A = fitE('hooke', drop(rows)), B = fitE('hooke', drop(P.applyErrors('hooke', rows, { parallax: 0.4 }, 2)));
  near(B.m, A.m, 1e-6); assert.ok(B.c < A.c);
}
{ // Zero error on the calipers: every object reading (and so the corrected size) shifts by it; the zero row does not.
  const { rows } = rowsOf('inst', 2), out = P.applyErrors('inst', rows, { zero: 0.02 }, 2);
  rows.forEach((w, k) => near(out[k].R - w.R, w.zero ? 0 : 0.02, 1e-9));
}
// Stopwatch started late on the pendulum: T² shifts down, g changes by under 3 %.
{ const { rows } = rowsOf('pend', 2), A = fitE('pend', rows), B = fitE('pend', P.applyErrors('pend', rows, { late: 0.4 }, 2)); assert.ok(B.c < A.c); near(P.gFromGradient(B.m) / P.gFromGradient(A.m), 1, 0.03); }
// Random noise increases scatter, but the gradient stays right on average.
for (const [id, err, tol] of [['pend', 'noise', 0.03], ['pend', 'one', 0.08], ['hooke', 'noise', 0.03], ['dens', 'noise', 0.04], ['mom', 'noise', 0.03], ['shc', 'noise', 0.03], ['refr', 'noise', 0.04], ['sound', 'noise', 0.03], ['sound', 'one', 0.08], ['ohm', 'noise', 0.04]]) {
  let r0 = 0, r1 = 0, m0 = 0, m1 = 0; const N = 30;
  for (let s = 1; s <= N; s++) { const { rows } = rowsOf(id, s), out = P.applyErrors(id, rows, { [err]: ET[id].find(e => e.id === err).sizes.slice(-1)[0] }, s); r0 += rms(id, rows); r1 += rms(id, out); m0 += fitE(id, rows).m; m1 += fitE(id, out).m; }
  assert.ok(r1 > 1.5 * r0, `${id}.${err} scatter ${r1 / N} vs ${r0 / N}`); near(m1 / m0, 1, tol);
}
// Heat loss makes c too big.
for (const v of [1, 2]) for (let s = 1; s <= 5; s++) { const { rows } = rowsOf('shc', s); assert.ok(48 / fitE('shc', P.applyErrors('shc', rows, { loss: v }, s)).m > 48 / fitE('shc', rows).m * 1.05, 'heat loss raises c'); }
// Spring past its limit of proportionality: k from the line comes out too small.
{ const { rows } = rowsOf('hooke', 3); assert.ok(fitE('hooke', P.applyErrors('hooke', rows, { limit: 4 }, 3)).m < fitE('hooke', rows).m * 0.97); }
// An anomaly is the point furthest from the line, and excluding it restores the fit.
for (const id of ['pend', 'dens', 'mom', 'shc', 'refr', 'sound', 'ohm', 'hooke']) for (let s = 1; s <= 10; s++) {
  const { rows } = rowsOf(id, s), out = P.applyErrors(id, rows, { anomaly: 1 }, s), j = out.findIndex((w, k) => w !== rows[k]);
  assert.equal(out.filter((w, k) => w !== rows[k]).length, 1, id + ' one anomaly');
  if (P.points(L[id], { rows: [out[j]] })[0].out) continue; // landed on a point already left out (Hooke, beyond 6 N)
  // Detectable: of all the points, leaving out the anomaly leaves by far the straightest line (the student's "exclude" test).
  const left = out.map((w, k) => P.points(L[id], { rows: [w] })[0].out ? Infinity : rms(id, out.map((o, i) => i === k ? { ...o, ex: true } : o)));
  assert.equal(left.indexOf(Math.min(...left)), j, `${id} seed ${s}: excluding the anomaly fits best`);
  const ex = out.map((w, k) => k === j ? { ...w, ex: true } : w), m0 = fitE(id, rows).m;
  assert.ok(rms(id, ex) < rms(id, out) / 2, id + ' excluding it tightens the fit'); near(fitE(id, ex).m / m0, 1, 0.05);
}
// Wrong unit: one value 10–1000× off. Wrong precision: shown with fewer decimals.
{ const { rows } = rowsOf('ohm', 1), out = P.applyErrors('ohm', rows, { units: 1 }, 1), j = out.findIndex((w, k) => w !== rows[k]); near(out[j].I, rows[j].I * 1000, 1e-9); assert.equal(out[j]._c[0], 1); }
{ const { rows } = rowsOf('inst', 1), out = P.applyErrors('inst', rows, { precision: 1 }, 1), w = out.find((w, k) => w !== rows[k]); assert.match(w._c[1], /^\d+\.\d$/); }
// Spot the error: exactly one option can be right, for every practical and every draw.
for (const id of ids) for (let s = 1; s <= 200; s++) {
  const q = P.spot(id, P.rng(s)), T = ET[id], e = T.find(o => o.id === q.id), O = q.opts.map(o => T.find(x => x.id === o));
  assert.equal(q.opts.length, 4, id); assert.equal(new Set(q.opts).size, 4); assert.equal(q.opts.filter(o => o === q.id).length, 1);
  assert.ok(O.every(o => o === e || !e.same || o.same !== e.same), `${id}: no look-alike of the answer among the options`);
  assert.ok(e.sizes.includes(q.v) && q.kind === e.kind);
}

// ---- Challenge levels: every practical, Easy / Medium / Hard
{
  const T = globalThis.TT, ids = Object.keys(P.labs);
  assert.equal(ids.length, 10);
  for (const id of ids) for (const lv of [1, 2, 3]) for (let k = 0; k < 300; k++) {
    const q = P.makeQ(id, lv), txt = q.q + q.work + q.hint + q.a + q.unit;
    assert.ok(Number.isFinite(q.a) && q.q && q.work && q.hint && !/NaN|undefined|Infinity/.test(txt), `${id} L${lv}: ${txt}`);
    assert.ok(P.checkQ(q, q.a), `${id} L${lv}: own answer rejected`);
    if (!(q.abs < 0.01)) assert.ok(P.checkQ(q, parseFloat(P.sf(q.a))), `${id} L${lv}: 3 s.f. answer ${P.sf(q.a)} rejected for ${q.a}`);
  }
  // Hard answers worked out by hand: pin the random picks to the first (or second) choice of each list.
  const pick0 = T.pick, rint0 = T.rint;
  const pinned = (n, f) => { T.pick = a => typeof a[0] === 'function' ? a[n] : a[0]; T.rint = a => a; try { return f(); } finally { T.pick = pick0; T.rint = rint0; } };
  const hard = (id, n = 0) => pinned(n, () => P.makeQ(id, 3)).a;
  near(hard('inst'), 1);                // reading = 1.49 + 0.02 = 1.51 mm; (1.51 − 1.5) ÷ 0.01 = 1
  near(hard('pend'), 9.79, 0.01);       // 20T = 25.4 s, T = 1.27 s; g = 4π² × 0.40 ÷ 1.27²
  near(hard('hooke'), 14.5, 1e-9);      // 3.0 cm per 2 N → 4.5 cm for 3 N; 10.0 + 4.5
  near(hard('hooke', 2), 5, 1e-9);      // parallel: 2 N shared, 1 N ÷ 20 N/m = 0.05 m
  near(hard('dens'), 16.2, 1e-9);       // 2.7 g/cm³ × 6 cm³
  near(hard('mom'), 25, 1e-9);          // M × 20 = 20 × 25
  near(hard('mom', 1), 64, 1e-9);       // 20 × 40 + 30 × 20 = 1400 = 100 × d → d = 14 → 64 cm mark
  near(hard('shc'), 61.92, 0.01);       // 24 × 300 = 7200 J; 7200 ÷ (0.5 × 390) = 36.92 °C rise
  near(hard('refr'), 22.08, 0.01);      // sin r = 0.5 ÷ 1.33
  near(hard('crit'), 41.81, 0.01);      // sin c = 2.0 ÷ 3.0
  near(hard('sound'), 66, 1e-9);        // 330 × 0.40 ÷ 2
  near(hard('sound', 1), 255, 1e-9);    // v = 170 ÷ 0.5 = 340; far cliff 340 × 1.0 ÷ 2 = 170; 85 + 170
  near(hard('ohm'), 0.75, 1e-9);        // 6 V ÷ (2 + 6) Ω
  near(hard('ohm', 1), 2, 1e-9);        // 3 × 6 ÷ 9
  near(hard('ohm', 2), 1, 1e-9);        // 2 Ω × 2 (twice as long) ÷ 2² (twice the diameter)
}

// Density: the stone stays inside the cylinder (bottom at y = 340), and the water goes from V1 to V1 + V, never down, as it is lowered.
for (const V1 of [40, 50]) for (const v of [6, 24.5]) {
  let last = V1; const at = sy => ({ V1, vols: [v], i: 0, sy });
  for (let k = 0; k <= 50; k++) { const S = at(k / 50), L = TT.pl.dnLevel(S); assert.ok(TT.pl.dnStone(S).bottom <= 340 && L >= last); last = L; }
  assert.equal(TT.pl.dnLevel(at(0)), V1); assert.equal(last, V1 + v);
}
console.log('physlab checks passed');

// ---- Printable worksheet maker (TT.qmakers.physlab): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.physlab.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'physlab level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'physlab level ' + lv + ': only ' + n + ' of 200 printable');
  }
}
