// Checks for moments & levers: node checks/moments.js
const assert = require('assert');
require('../app.js');
require('../tools/moments.js');
const T = globalThis.TT, near = (a, b, tol, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} is not ${b} (±${tol})`);

// 2 kg at 30 cm left = 6 N m anticlockwise; 1 kg at 20 cm + 1 kg at 40 cm right = 6 N m clockwise → balanced
assert.deepEqual(T.mmMoments([{ m: 2, d: -0.3 }, { m: 1, d: 0.2 }, { m: 1, d: 0.4 }]), { cw: 6, acw: 6, net: 0 });
assert.equal(T.mmBalanceDist([{ m: 2, d: -0.3 }], 1), null);   // would need 60 cm: off the 50 cm half-beam

// ---- Challenge: 300 per level, finite, own answer accepted, wrong one rejected, every mass drawn on the beam
for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = T.mmQ(lv);
  assert.ok(!/NaN|undefined|Infinity/.test(q.q + q.a + q.work + q.unit), JSON.stringify(q));
  assert.ok(Number.isFinite(q.a) && q.a > 0, JSON.stringify(q));
  assert.ok(T.mmQ.check(q, String(q.a)), 'own answer rejected ' + JSON.stringify(q));
  assert.ok(!T.mmQ.check(q, String(q.a * 1.1 + 0.1)), 'wrong answer accepted ' + JSON.stringify(q));
  assert.ok(q.ws.every(w => [0.5, 1, 2].includes(w.m) && Math.abs(w.d) <= 0.5 && w.d), JSON.stringify(q.ws));
  if (lv === 3 && q.unit !== 'kg') assert.ok(T.mmQ.check(q, q.a.toFixed(1)), 'rounded answer rejected ' + q.q);
}
// Hard, worked independently from the numbers in each question (g = 10 N/kg)
const seen = new Set();
for (let i = 0; i < 400; i++) {
  const q = T.mmQ(3), n = q.q.match(/\d+(\.\d+)?/g).map(Number);
  if (/third mass hung/.test(q.q)) { seen.add('R'); const m3 = (n[0] * n[1] + n[2] * n[3]) / n[4]; near(q.a, (n[0] + n[2] + m3) * 10, 1e-6); }
  else if (/What mass/.test(q.q)) { seen.add('m'); near(q.a, (n[0] * n[1] + n[2] * n[3]) / n[4], 1e-6); }
  else { seen.add('d'); near(q.a, Math.abs(n[0] * n[1] - n[2] * n[3]) / n[4], 1e-6); }   // distances in cm, so the 10s cancel
}
assert.equal(seen.size, 3);
for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) { const q = T.mmQ(lv); if (q.unit === 'N') assert.ok(/g = 10 N\/kg/.test(q.q), 'a force answer needs g stated: ' + q.q); }
// Fixed cases: 2 kg at 30 cm + 1 kg at 50 cm left, unknown at 40 cm right → (60 + 50) ÷ 40 = 2.75 kg, pivot force 30 + 27.5 = 57.5 N
near((2 * 30 + 1 * 50) / 40, 2.75, 1e-12); near((2 + 1 + 2.75) * 10, 57.5, 1e-12);
console.log('moments ok');

// The "Unbalanced" preset (PRE[0]) and the opening view are really unbalanced. Both lists are read from the tool's source.
{
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'tools', 'moments.js'), 'utf8');
  const pre = new Function('return ' + src.match(/const PRE = (\[\[.*\]\]);/)[1])();
  const open = new Function('return ' + src.match(/let ws = (\[\{.*?\}\]), quiz/)[1])();
  for (const ws of [pre[0], open]) assert.ok(Math.abs(T.mmMoments(ws).net) > 0.01, 'unbalanced preset is balanced: ' + JSON.stringify(ws));
}

// ---- Printable worksheet maker (TT.qmakers.moments): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.moments.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'moments level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'moments level ' + lv + ': only ' + n + ' of 200 printable');
  }
}
