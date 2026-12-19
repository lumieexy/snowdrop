// Checks for R-formula and trig identities: node checks/rformula.js
// The R and α values are checked by expanding R sin(θ + α) back into a sin θ + b cos θ at many angles.
const assert = require('assert');
require('../app.js');
require('../tools/rformula.js');
const F = globalThis.TT.rFormula;
const at = (f, th) => f(th * Math.PI / 180);
let seed = 44; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (const lvl of ['easy', 'medium', 'hard']) for (let i = 0; i < 300; i++) {
  const q = F.make(rnd, lvl);
  assert.ok(!/NaN|undefined/.test(q.q + q.steps.join(' ')), q.q);
  if (q.kind === 'id') {
    const [sn, cs] = q.q.match(/sin θ = (\d+)\/(\d+)/).slice(1).map(Number);
    assert.ok(Math.abs(Math.sqrt(1 - (sn / cs) ** 2) - q.answer[0]) < 1e-9, q.q);
    assert.ok(F.check(q, q.answer[0].toFixed(2)), q.q);
    assert.ok(!F.check(q, (q.answer[0] + 0.05).toFixed(2)), q.q);
    continue;
  }
  const [R, al] = q.answer;
  // Expand R sin(θ + α) and compare with a sin θ + b cos θ, or R cos(θ − α) with a cos θ + b sin θ.
  const Rr = Math.round(R * 100) / 100, alr = Math.round((q.kind === 'max' ? q.al : al) * 10) / 10;
  for (const th of [0, 17, 45, 90, 133, 200, 275, 359]) {
    if (q.kind === 'cos') {
      const got = Rr * Math.cos((th - alr) * Math.PI / 180), want = q.a * Math.cos(th * Math.PI / 180) + q.b * Math.sin(th * Math.PI / 180);
      assert.ok(Math.abs(got - want) < 0.05 * (q.R / 2 + 1), `${q.q} at ${th}`);
    } else {
      const got = Rr * Math.sin((th + alr) * Math.PI / 180), want = q.a * Math.sin(th * Math.PI / 180) + q.b * Math.cos(th * Math.PI / 180);
      assert.ok(Math.abs(got - want) < 0.05 * (q.R / 2 + 1), `${q.q} at ${th}`);
    }
  }
  const second = q.kind === 'max' ? 90 - alr : alr;
  assert.ok(F.check(q, `${Rr}, ${second}`), q.q);
  assert.ok(!F.check(q, `${Rr + 0.5}, ${second}`), q.q);
  if (q.kind === 'max') {
    // The maximum of R sin(θ + α) is R, at θ = 90° − α: check it over a fine grid of angles.
    let best = -Infinity, arg = 0;
    for (let th = 0; th < 360; th += 0.5) { const v = q.a * Math.sin(th * Math.PI / 180) + q.b * Math.cos(th * Math.PI / 180); if (v > best) { best = v; arg = th; } }
    assert.ok(Math.abs(best - q.R) < 0.02, 'maximum equals R');
    assert.ok(Math.abs(arg - (90 - q.al)) < 1, 'maximum at 90 − α');
  }
}
console.log('rformula ok');
