// Checks for the Equilibrium tool: node checks/equilibrium.js
const assert = require('assert'), path = require('path');
['app.js', 'tools/equilibrium.js'].forEach(f => require(path.join(__dirname, '..', f)));
const eq = globalThis.TT.eq, X = eq.rxns;
const near = (a, b, msg, rel = 1e-3) => assert.ok(Math.abs(a - b) <= rel * Math.abs(b) + 1e-12, `${msg}: ${a} ≠ ${b}`);

// ---- Units ----
assert.equal(eq.unitsKc(0), 'no units'); assert.equal(eq.unitsKc(-2), 'mol⁻² dm⁶'); assert.equal(eq.unitsKc(1), 'mol dm⁻³'); assert.equal(eq.unitsKc(-1), 'mol⁻¹ dm³');
assert.equal(eq.unitsKp(-2, 'atm'), 'atm⁻²'); assert.equal(eq.unitsKp(1, 'kPa'), 'kPa'); assert.equal(eq.unitsKp(-1, 'Pa'), 'Pa⁻¹');
assert.deepEqual(Object.values(X).map(eq.dn), [0, -2, -1, 1, 0]);
assert.equal(eq.expr(X.nh3), '[NH₃]² / ([N₂][H₂]³)'); assert.equal(eq.expr(X.n2o4, true), 'p(NO₂)² / p(N₂O₄)');

// ---- ICE tables: the textbook examples, worked by hand ----
let r = eq.ice(X.hi, X.hi.ice); near(r.x, 0.78, 'HI x'); assert.deepEqual(r.n.map(v => +v.toFixed(2)), [0.22, 0.22, 1.56]); near(r.Kc, 1.56 ** 2 / 0.22 ** 2, 'HI Kc'); near(r.Kp, r.Kc, 'Δn = 0: Kp = Kc');
r = eq.ice(X.ester, X.ester.ice); near(r.Kc, 0.667 ** 2 / 0.333 ** 2, 'ester Kc'); assert.ok(Math.abs(r.Kc - 4) < 0.02); assert.equal(r.Kp, undefined);
r = eq.ice(X.nh3, X.nh3.ice); assert.deepEqual(r.n.map(v => +v.toFixed(2)), [0.8, 2.4, 0.4]); near(r.Kc, 0.16 / (0.8 * 2.4 ** 3), 'NH3 Kc'); assert.equal(r.unitsKc, 'mol⁻² dm⁶');
near(r.Kp, (200 * 0.4 / 3.6) ** 2 / ((200 * 0.8 / 3.6) * (200 * 2.4 / 3.6) ** 3), 'NH3 Kp');
r = eq.ice(X.n2o4, X.n2o4.ice); near(r.Kc, 0.1, 'N2O4 Kc (V = 2 dm³)'); near(r.Kp, (1 / 3) ** 2 / (2 / 3), 'N2O4 Kp'); near(r.xf[0] + r.xf[1], 1, 'mole fractions sum to 1');
r = eq.ice(X.so3, X.so3.ice); near(r.Kc, 1.8 ** 2 / (0.2 ** 2 * 0.1), 'SO3 Kc = 810'); near(r.Kp, (2 * 1.8 / 2.1) ** 2 / ((2 * 0.2 / 2.1) ** 2 * (2 * 0.1 / 2.1)), 'SO3 Kp');
// Known species need not be a product: give equilibrium N2 instead.
r = eq.ice(X.nh3, { n0: [1, 3, 0], V: 1, known: 0, nEq: 0.8, P: 200 }); near(r.n[2], 0.4, 'NH3 from N2');
// Kp = Kc(RT)^Δn when the pressure is the ideal-gas pressure (SI: Pa, mol m⁻³).
for (const k of ['nh3', 'so3', 'n2o4', 'hi']) {
  const R = 8.314, T = 700, ice = X[k].ice, base = eq.ice(X[k], ice), P = base.n.reduce((a, b) => a + b) * R * T / (ice.V / 1000);
  const res = eq.ice(X[k], { ...ice, P }), dn = eq.dn(X[k]);
  near(res.Kp, res.Kc * 1000 ** dn * (R * T) ** dn, k + ': Kp = Kc(RT)^Δn');
}
// Bad input is refused rather than giving nonsense.
assert.ok(eq.ice(X.nh3, { n0: [1, 3, 0], V: 1, known: 2, nEq: 3, P: 1 }).error); // would need negative N2
assert.ok(eq.ice(X.hi, { n0: [1, 1, 0], V: 0, known: 2, nEq: 1, P: 1 }).error);
assert.ok(eq.ice(X.hi, { n0: [1, 1, 0], V: 1, known: 2, nEq: 0, P: 1 }).error);
for (const k in X) { const s = eq.ice(X[k], X[k].ice).steps; assert.ok(s.length >= 4 && !s.some(t => /NaN|undefined|Infinity/.test(t)), k); }

// ---- Q vs K ----
assert.equal(eq.direction(1, 10), 'forward'); assert.equal(eq.direction(10, 1), 'backward'); assert.equal(eq.direction(4, 4), 'equilibrium');
assert.equal(eq.Q(X.hi, [0.5, 0.5, 1]), 4); assert.match(eq.directionWhy(1, 54), /forward/);

// ---- Equilibrate: Q = K afterwards, and amounts change in stoichiometric ratio ----
for (const k in X) for (const start of [X[k].sp.map(s => s[2] < 0 ? 1 : 0), X[k].sp.map(() => 0.7), X[k].sp.map(s => s[2] > 0 ? 1.5 : 0.01)]) {
  const end = eq.equilibrate(X[k], start, X[k].K); near(eq.Q(X[k], end), X[k].K, k + ' Q → K', 1e-6);
  const xi = X[k].sp.map((s, i) => (end[i] - start[i]) / s[2]); xi.forEach(v => near(v, xi[0], k + ' stoichiometric', 1e-6));
  assert.ok(end.every(v => v > 0));
}
// van 't Hoff: exothermic K falls on heating, endothermic rises; ΔH = null leaves K alone.
assert.ok(eq.Kat(X.nh3, 750) < X.nh3.K && eq.Kat(X.nh3, 650) > X.nh3.K); assert.ok(eq.Kat(X.n2o4, 380) > X.n2o4.K); assert.equal(eq.Kat(X.ester, 350), X.ester.K);

// ---- Le Chatelier: the rule and the simulation agree for every reaction and change ----
const sign = (r, a, b) => { const P = r.sp.findIndex(s => s[2] > 0); return Math.abs(b[P] - a[P]) < 1e-9 ? 'none' : b[P] > a[P] ? 'right' : 'left'; };
for (const k in X) {
  const R0 = X[k], c = eq.equilibrate(R0, R0.sp.map(s => s[2] < 0 ? 1 : 0), R0.K);
  const changes = [...R0.sp.map((_, i) => ['add', i]), ...R0.sp.map((s, i) => ['remove', i]).filter(([, i]) => R0.sp[i][2] > 0), ['pUp'], ['pDown'], ['tUp'], ['tDown'], ['cat']];
  for (const [ch, i] of changes) {
    const S = eq.shift(R0, ch, i), A = eq.apply(R0, c, R0.T, ch, i);
    near(eq.Q(R0, A.end), A.K, `${k} ${ch} reaches the new K`, 1e-6);
    // Compare product concentration right after the change with the new equilibrium; for 'add product' that is "left".
    assert.equal(sign(R0, A.c1, A.end), S.shift, `${k} ${ch} ${i}: rule says ${S.shift}`);
    assert.equal(S.K === 'same', Math.abs(A.K - R0.K) < 1e-12, `${k} ${ch}: only temperature changes K`);
    assert.ok(S.why.length > 40);
  }
}
assert.equal(eq.shift(X.hi, 'pUp').shift, 'none'); assert.equal(eq.shift(X.nh3, 'pUp').shift, 'right'); assert.equal(eq.shift(X.n2o4, 'pUp').shift, 'left');
assert.equal(eq.shift(X.nh3, 'tUp').shift, 'left'); assert.equal(eq.shift(X.n2o4, 'tUp').K, 'up'); assert.equal(eq.shift(X.ester, 'pUp').shift, 'none');
assert.equal(eq.shift(X.so3, 'cat').shift, 'none');
// Curve starts at the disturbed values and ends near the new equilibrium.
const cv = eq.curve([1, 0], [0.6, 0.8]); assert.deepEqual(cv[0], [1, 0]); assert.ok(Math.abs(cv.at(-1)[0] - 0.6) < 0.002);
assert.equal(eq.sf(0.0144675), '0.0145'); assert.equal(eq.sf(4.6875e-6), '4.69 × 10⁻⁶'); assert.equal(eq.sf(-2.5), '−2.5');
assert.equal(globalThis.TT.tools.equilibrium.level, 'JC1–2');

// ---- Challenge: sound questions at every level, exactly one right button
const bad = /NaN|undefined|Infinity/;
for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = eq.makeQ(lv);
  assert.ok(!bad.test(q.q + q.a + q.o + q.why), JSON.stringify(q));
  assert.equal(q.o.filter(o => o === q.a).length, 1, JSON.stringify(q)); assert.equal(new Set(q.o).size, q.o.length); assert.ok(q.o.length >= 2);
}
// Hard answers worked out independently from the question text.
const pn = s => +s.match(/^[−\d.]+( × 10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)?/)[0].replace('−', '-').replace(/ × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/, (_, e) => 'e' + [...e].map(c => c === '⁻' ? '-' : '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join(''));
const close = (a, b) => Math.abs(a / b - 1) < 0.006;
let hn = 0;
for (let i = 0; i < 3000; i++) {
  const q = eq.makeQ(3); let m;
  if ((m = q.q.match(/^H₂ \+ I₂ ⇌ 2HI: (\d) mol of H₂ and (\d) mol of I₂ are put in a ([\d.]+) dm³ flask\. At equilibrium there are ([\d.]+) mol of HI/))) {
    hn++; const [a, b, , n] = m.slice(1).map(Number), x = n / 2; assert.ok(close(pn(q.a), n * n / ((a - x) * (b - x))), q.q + ' ' + q.a);
  }
  if ((m = q.q.match(/^N₂O₄ ⇌ 2NO₂: (\d) mol of N₂O₄ are put in a ([\d.]+) dm³ flask\. At equilibrium there are ([\d.]+) mol of NO₂/))) {
    hn++; const [a, V, n] = m.slice(1).map(Number); assert.ok(close(pn(q.a), (n / V) ** 2 / ((a - n / 2) / V)), q.q + ' ' + q.a); assert.match(q.a, /mol dm⁻³$/);
  }
  if ((m = q.q.match(/^N₂O₄ ⇌ 2NO₂: 1 mol of N₂O₄ reach equilibrium at a total pressure of (\d+) atm, when ([\d.]+) mol of NO₂/))) {
    hn++; const [P, n] = m.slice(1).map(Number), a = 1 - n / 2, t = a + n; assert.ok(close(pn(q.a), (n / t * P) ** 2 / (a / t * P)), q.q); assert.match(q.a, /atm$/);
  }
  if ((m = q.q.match(/Kc = ([\d.]+) \(units ignored here\)\. What is Kc for (.+), at/))) {
    hn++; const K = +m[1], v = { 'the reverse reaction': 1 / K, 'the same reaction with every coefficient halved': Math.sqrt(K), 'the same reaction with every coefficient doubled': K * K, 'the reverse reaction with every coefficient halved': 1 / Math.sqrt(K) }[m[2]];
    assert.ok(close(pn(q.a), v), q.q);
  }
  if ((m = q.q.match(/^N₂O₄ ⇌ 2NO₂, ΔH = \+57\.2 kJ mol⁻¹\. The temperature is (raised|lowered)/))) assert.equal(q.a, m[1] === 'raised' ? 'Kc increases; [NO₂] increases' : 'Kc decreases; [NO₂] decreases');
}
assert.ok(hn > 200);
// Fixed case: 1 mol H₂ + 1 mol I₂, 1.56 mol HI at equilibrium: Kc = 1.56² / 0.22² ≈ 50.3.
assert.ok(close(1.56 ** 2 / 0.22 ** 2, 50.28));
console.log('equilibrium checks passed');

// ---- Printable worksheet maker (TT.qmakers.equilibrium): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.equilibrium.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'equilibrium level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'equilibrium level ' + lv + ': only ' + n + ' of 200 printable');
  }
}
