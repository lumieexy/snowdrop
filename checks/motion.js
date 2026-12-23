// Checks for motion & forces: node checks/motion.js
const assert = require('assert');
require('../app.js');
require('../tools/motion.js');
const T = globalThis.TT, near = (a, b, tol, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} is not ${b} (±${tol})`);

// ---- See-saw challenge: 300 per level, finite, and the stored answer passes the tool's own checker
for (const lv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
  const q = T.motionQ(lv);
  assert.ok(!/NaN|undefined|Infinity/.test(q.q + q.a + q.work + q.label), JSON.stringify(q));
  assert.ok(Number.isFinite(q.a) && q.a > 0, JSON.stringify(q));
  assert.ok(T.motionQ.check(q, String(q.a)) && T.motionQ.check(q, q.a.toFixed(2)), 'own answer rejected ' + JSON.stringify(q));
  assert.ok(!T.motionQ.check(q, String(q.a * 1.2 + 0.1)), 'wrong answer accepted ' + JSON.stringify(q));
}
// Medium is today's question: answer ≤ 3 m
for (let i = 0; i < 300; i++) assert.ok(T.motionQ(2).a <= 3);
// Easy children are child-sized (an 80 kg child read oddly)
for (let i = 0; i < 300; i++) assert.ok(T.motionQ(1).q.match(/\d+(?= kg)/g).every(m => +m <= 60), 'child too heavy');
// Hard answers by hand: 25 kg at 1.5 m + 45 kg at 1.2 m balanced by 55 kg → (37.5 + 54) / 55 = 1.6636 m
near((25 * 1.5 + 45 * 1.2) / 55, 1.6636, 1e-4);
// 42 kg at 1.8 m, other child at 2.4 m → 31.5 kg; 60 kg at 2.5 m moves 0.5 m in, 45 kg child → 60 × 2 / 45 = 2.67 m
near(42 * 1.8 / 2.4, 31.5, 1e-9); near(60 * 2 / 45, 2.6667, 1e-4);
// Every Hard kind appears, and its answer matches the numbers in its own question
const seen = new Set();
for (let i = 0; i < 300; i++) {
  const q = T.motionQ(3), n = q.q.match(/\d+(\.\d+)?/g).map(Number);
  if (/adult/.test(q.q)) { seen.add(0); assert.ok(n[4] > n[0] && n[4] > n[2], 'adult lighter than a child: ' + q.q); near(q.a, (n[0] * n[1] + n[2] * n[3]) / n[4], 1e-9); }
  else if (/mass\?/.test(q.q)) { seen.add(1); near(q.a, n[0] * n[1] / n[2], 1e-9); }
  else { seen.add(2); near(q.a, n[0] * (n[1] - n[4]) / n[2], 1e-9); }
}
assert.equal(seen.size, 3);
console.log('motion ok');

// ---- Printable worksheet maker (TT.qmakers.motion): mostly printable, plain text, choices hold the answer, safe svg
{
  const tag = /<\/?[a-z][^>]*>/i, bad = /\bNaN\b|undefined|Infinity|\de[+-]?\d/, screen = /\b(tap|drag) (the|on|it|a|an|X)\b|\bslider|\bclick/i;
  for (const lv of [1, 2, 3]) {
    let n = 0, mc = 0, first = 0;
    for (let i = 0; i < 200; i++) {
      const r = globalThis.TT.qmakers.motion.make(lv); if (!r) continue; n++; const m = JSON.stringify(r);
      assert.ok(typeof r.q === 'string' && r.q.trim() && typeof r.a === 'string' && r.a.trim(), m);
      assert.ok(!bad.test(r.q + r.a) && !tag.test(r.q) && !tag.test(r.a) && !screen.test(r.q), m);
      if (r.choices) {
        assert.ok(r.choices.includes(r.a) && new Set(r.choices).size === r.choices.length && r.choices.every(c => typeof c === 'string' && c && !tag.test(c)), m);
        if (r.choices.length >= 3) { mc++; first += r.choices[0] === r.a; }
      }
      if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), m);
    }
    assert.ok(mc < 20 || first < 0.6 * mc, 'motion level ' + lv + ': the answer is nearly always choice A');
    assert.ok(n >= 160, 'motion level ' + lv + ': only ' + n + ' of 200 printable');
  }
}

// ---- Speed & graphs with a negative acceleration: the axis must draw (this used to throw) and show 0 and the negative value
{
  const store = {};
  const stub = id => (store[id] ??= { id, innerHTML: '', textContent: '', value: '', disabled: false, dataset: {}, setAttribute() {}, oninput: null, onclick: null });
  const el = { isConnected: true, innerHTML: '', querySelector: sel => stub(sel.replace(/^#/, '')), querySelectorAll: () => [] };
  globalThis.requestAnimationFrame ??= () => 0;
  T.tools.motion.mount(el);
  store['mo-a'].oninput({ target: { value: '-2' } });
  const svg = store['mo-g'].innerHTML;
  assert.ok(svg.includes('>−2</text>'), 'acceleration axis does not show −2');
  assert.ok(svg.includes('>0</text>'), 'acceleration axis does not show 0');
  assert.ok(/<path d="M[^"]*" class="gr"/.test(svg), 'acceleration line not drawn');
}
console.log('motion speed graph ok');
