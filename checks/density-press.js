// Checks for Presses and manometers: node checks/density-press.js
const assert = require('assert');
require('../app.js');
require('../tools/density.js');
const T = globalThis.TT;
const near = (a, b, tol, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} is not ${b}`);

// Hydraulic press: 50 N on 2 cm² gives 500 N on 20 cm²; a 10 cm push on the small piston moves the large one 1 cm.
assert.strictEqual(T.pressLaw.F2(50, 2, 20), 500, 'F2 = F1 × A2 ÷ A1');
const d2 = 10 * 2 / 20; assert.strictEqual(d2, 1, 'small piston moves further: A1 × d1 = A2 × d2');
near(50 * 0.1, 500 * 0.01, 1e-9, 'work in = work out');
near(50 / (2 * 1e-4), 250000, 1e-6, 'pressure');
near(T.pressLaw.h(1000, 1000), 0.1, 1e-12, 'water h');
near(T.pressLaw.h(1000, 13600), 0.1 / 13.6, 1e-12, 'mercury h');

// Every sum shown on screen must be true when worked out from the numbers shown.
// A sum is a run of numbers joined by × ÷ + − and an "=" with a result; both sides use the displayed digits.
const plain = s => s.replace(/<[^>]+>/g, '').replace(/,/g, '').replace(/−/g, '-');
const sums = line => {
  const out = [], re = /((?:\d+(?:\.\d+)?)(?:\s*[×÷+\-]\s*\d+(?:\.\d+)?)+)\s*=\s*(\d+(?:\.\d+)?)/g;
  let m; while ((m = re.exec(plain(line)))) out.push([m[1], m[2]]);
  return out;
};
const checkSums = (lines, label) => {
  let n = 0;
  for (const line of lines) for (const [expr, res] of sums(line)) {
    const v = Function(`return (${expr.replace(/×/g, '*').replace(/÷/g, '/')})`)(), shown = +res;
    n++;
    assert.ok(Math.abs(v - shown) <= Math.max(0.5, 0.01 * Math.abs(v)), `${label}: "${expr} = ${res}" is not true (works out to ${v})`);
  }
  return n;
};

// Hydraulic press over many settings, with and without the air bubble.
let total = 0, bubbleSeen = false;
for (const A1 of [1, 2, 3, 5, 7, 10]) for (const A2 of [10, 25, 40, 60, 100]) for (const F1 of [10, 50, 120, 200]) for (const d1 of [0, 0.5, 3, 10]) for (const bub of [false, true]) {
  const L = T.pressHyd({ A1, A2, F1, d1, bub });
  total += checkSums(L.steps, `press A1=${A1} A2=${A2} F1=${F1} d1=${d1} bubble=${bub}`);
  if (bub) {
    bubbleSeen = true;
    const all = L.steps.join(' ');
    assert.ok(!/F₂ = F₁ × A₂ ÷ A₁/.test(all), 'bubble: no F₂ sum shown');
    assert.ok(!/A₁ × d₁ = A₂ × d₂/.test(all), 'bubble: no claim that A₁d₁ = A₂d₂');
    assert.ok(!/250,000 Pa/.test(all), 'bubble: no false pressure claim');
    assert.ok(L.W2 < L.W1 || d1 === 0, 'bubble: work out is less than work in');
    assert.ok(/air/.test(all), 'bubble: says the air takes the work');
  } else {
    assert.ok(Math.abs(L.W2 - L.W1) < 1e-9, 'no bubble: work out equals work in');
  }
}
assert.ok(bubbleSeen && total > 200, 'press sums were checked');

// Manometer: water and mercury over the slider ranges, with h rounded to 3 significant figures before the sums.
let mtotal = 0;
for (const liq of [0, 1]) {
  const lo = liq ? 70 : T.ATM / 1000 - 3, hi = liq ? 130 : T.ATM / 1000 + 3;
  for (let p = lo; p <= hi + 1e-9; p += 0.5) {
    const L = T.pressMan({ p, liq });
    mtotal += checkSums(L.steps, `manometer liquid=${liq} p=${p}`);
    if (L.hm > 0) assert.ok(/h = [\d.]+ m/.test(L.steps[1]) && L.hm.toPrecision(3) === L.hs, 'h uses 3 significant figures');
  }
}
assert.ok(mtotal > 50, 'manometer sums were checked');
// The mercury example from the lesson: 3 kPa gives h = 0.0221 m and the sum uses it.
const ex = T.pressMan({ p: T.ATM / 1000 - 3, liq: 1 });
assert.strictEqual(ex.hs, '0.0221', 'mercury 3 kPa gives h = 0.0221 m');
assert.ok(ex.steps.some(x => /0\.0221 × 13600 × 10 = 3010/.test(plain(x))), 'the sum uses h = 0.0221 m');
// Mercury range: 30 kPa gives about 22 cm.
const big = T.pressMan({ p: 130, liq: 1 });
near(big.hcm, 22.1, 0.05, 'mercury 30 kPa is about 22 cm');
console.log('density press: all checks passed');

// Air bubble ON: no force is worked out, the text says the piston rises less and that work out is less than work in
{ const r = TT.pressHyd({ A1: 2, A2: 20, F1: 50, d1: 10, bub: true }), txt = [r.big, ...r.steps].join(' ');
  assert.ok(!/less force/.test(txt), 'bubble text still says less force');
  assert.ok(!/200 N/.test(txt), 'bubble text shows a force number');
  assert.ok(/rises only/.test(txt) && /Work out is less than work in/.test(txt), 'bubble text lost the rise or work points');
  console.log('density bubble text ok'); }
