// Easy / Medium / Hard challenges for the Clock trainer and Circuit lab: node checks/clock-circuit-levels.js
const assert = require('assert');
require('../app.js');
require('../clock.js');
require('../circuit.js');
const T = globalThis.TT;
const bad = s => /NaN|undefined|Infinity/.test(String(s));

// ---- Clock: an independent reader of the question text
const clock12 = (h, m, ap) => (h % 12 + (ap === 'pm' ? 12 : 0)) * 60 + m;
const durs = s => [...s.matchAll(/(\d+) h(?: (\d+) min)?|(\d+) min/g)].map(x => x[3] ? +x[3] : +x[1] * 60 + (+x[2] || 0));
const firstTime = s => {
  const a = s.match(/(\d{1,2}):(\d\d) (am|pm)/); if (a) return clock12(+a[1], +a[2], a[3]);
  const b = s.match(/\b([01]\d|2[0-3])([0-5]\d)\b/); return +b[1] * 60 + +b[2];
};
const solveClock = s => {
  const t = firstTime(s), d = durs(s).reduce((a, x) => a + x, 0);
  return ((/started/.test(s) ? t - d : t + d) % 1440 + 1440) % 1440;
};
// Fixed cases worked by hand.
assert.equal(solveClock('A train leaves at 10:50 pm. The journey takes 3 h 25 min. Set the clock to the time it arrives.'), 2 * 60 + 15); // 2:15 am
assert.equal(solveClock('A concert ends at 1:10 am. It lasted 2 h 45 min. Set the clock to the time it started.'), 22 * 60 + 25); // 10:25 pm
assert.equal(solveClock('A flight leaves at 2140 (24-hour time) and lands 4 h 35 min later.'), 2 * 60 + 15); // 0215
assert.equal(solveClock('Mei starts revising at 11:40 am. Mei does 1 h 35 min of Maths, takes a 15 min break, then does 50 min of Science.'), 14 * 60 + 20);

for (const h24 of [false, true]) for (let lv = 1; lv <= 3; lv++) for (let i = 0; i < 300; i++) {
  const q = T.ckQ(lv, h24), msg = JSON.stringify(q);
  assert.ok(!bad(q.text) && !bad(q.target) && !bad(q.why ?? ""), msg);
  assert.ok(Number.isInteger(q.target) && q.target >= 0 && q.target < 1440 && q.target % 5 === 0, msg); // reachable with the 5-min snap
  assert.ok(T.ckOk(q, q.target) && !T.ckOk(q, (q.target + 5) % 1440), msg);
  if (lv === 1) assert.ok(q.target % 15 === 0 && !q.exact, msg);
  if (lv === 2) assert.equal(q.exact, h24); // Medium: unchanged rule
  if (lv === 3) {
    assert.ok(q.exact && q.why && !T.ckOk(q, (q.target + 720) % 1440), msg); // am/pm matters
    if (/^It is /.test(q.text)) { // time in words: find the start by trying every 5 minutes
      const s = [...Array(288).keys()].map(x => x * 5).find(t => q.text.startsWith(`It is ${T.timeWords(Math.floor(t / 60), t % 60)} `) &&
        q.text.includes(t < 720 ? 'morning' : t < 1080 ? 'afternoon' : t < 1200 ? 'evening' : 'at night'));
      assert.equal(q.target, (s + durs(q.text)[0]) % 1440, msg);
    } else assert.equal(q.target, solveClock(q.text), msg);
  }
}

// ---- Circuit: answers worked out again here without ciSolve
const pr = rs => 1 / rs.reduce((a, r) => a + 1 / r, 0);
const solve = (comps, V) => {
  const ser = comps.filter(c => !c.par), par = comps.filter(c => c.par), Rb = par.length ? pr(par.map(c => c.R)) : 0;
  const R = ser.reduce((a, c) => a + c.R, 0) + Rb, I = V / R, Vb = I * Rb;
  return { R, I, parts: comps.map(c => { const v = c.par ? Vb : I * c.R, i = c.par ? Vb / c.R : I; return { V: v, I: i, P: v * i }; }) };
};
// Fixed case by hand: 6 V, 2 Ω in series with 6 Ω ∥ 3 Ω → R = 4 Ω, I = 1.5 A, 3 V on the bank, 0.5 A in the 6 Ω, 3 W in the 3 Ω.
const fx = solve([{ R: 2 }, { R: 6, par: true }, { R: 3, par: true }], 6);
assert.ok(Math.abs(fx.R - 4) < 1e-9 && Math.abs(fx.I - 1.5) < 1e-9 && Math.abs(fx.parts[1].I - 0.5) < 1e-9 && Math.abs(fx.parts[2].P - 3) < 1e-9);
const n2 = T.ciSolve([{ R: 2, par: false }, { R: 6, par: true }, { R: 3, par: true }], 6);
assert.ok(Math.abs(n2.parts[1].I - 0.5) < 1e-9 && Math.abs(n2.parts[2].P - 3) < 1e-9);

const seen = new Set();
for (let lv = 1; lv <= 3; lv++) for (let i = 0; i < 300; i++) {
  const q = T.ciChallenge(lv), msg = JSON.stringify(q), m = solve(q.comps, q.V);
  assert.ok(!bad(q.q) && !bad(q.answer) && !bad(q.why ?? "") && Number.isFinite(q.answer), msg);
  assert.ok(T.ciCheck(q.answer, q.answer) && !T.ciCheck(q.answer + 1, q.answer), msg);
  const exact = q.ask === 'R' ? (q.unk >= 0 ? q.comps[q.unk].R : m.R) : q.ask === 'I' ? (lv === 3 ? m.parts[q.j].I : m.I)
    : q.ask === 'V' ? m.parts[q.j].V : q.ask === 'P' ? m.parts[q.j].P : m.parts[q.j].I / m.parts[q.j + 1].I;
  assert.ok(T.ciCheck(exact, q.answer), msg);
  if (lv === 1) assert.ok(Number.isInteger(q.answer) && q.comps.length === 2 && q.comps.every(c => !c.par), msg);
  if (lv === 3) {
    seen.add(q.ask + (q.unk >= 0 ? 'unk' : ''));
    if (q.unk >= 0) { // the reading given in the text really leads back to the hidden resistor
      const r = +q.q.match(/reads ([\d.]+)/)[1], R1 = q.comps[0].R;
      const R2 = q.comps[1].par ? q.V / (r - q.V / R1) : /voltmeter/.test(q.q) ? (q.V - r) / (r / R1) : q.V / r - R1;
      assert.ok(Math.abs(R2 - q.answer) < 1e-6, msg);
      assert.ok(!q.q.includes(`= ${q.answer} Ω`), msg);
    }
  }
}
assert.deepEqual([...seen].sort(), ['I', 'P', 'Runk', 'ratio']);
// Printable worksheet questions: TT.qmakers.clock gives plain text, mostly non-null, safe svg.
for (const lv of [1, 2, 3]) {
  const tag = /<\/?[a-z][^>]*>/i, nan = /NaN|undefined|Infinity/;
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const r = globalThis.TT.qmakers.clock.make(lv); if (!r) continue; n++;
    const s = JSON.stringify(r);
    assert.ok(r.q && r.a && !nan.test(r.q + r.a) && !tag.test(r.q + r.a), s);
    if (r.choices) assert.ok(r.choices.includes(r.a) && !nan.test(r.choices.join()), s);
    if (r.svg) assert.ok(/^<svg/.test(r.svg) && /viewBox/.test(r.svg) && !nan.test(r.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(r.svg), s);
  }
  assert.ok(n >= 160, `clock printable questions at level ${lv}: ${n}/200`);
}
for (let i = 0; i < 300; i++) assert.ok(!/Set the clock/.test(T.qmakers.clock.make(3).q));
console.log('clock-circuit-levels checks passed');
