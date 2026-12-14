// Checks for the Biology rules tool (tools/biorules.js).
const assert = require('assert'), path = require('path');
require(path.join(__dirname, '..', 'app.js'));
require(path.join(__dirname, '..', 'tools', 'biorules.js'));
const B = globalThis.TT.br;

// DNA and RNA complements; lower case and spaces are fine, anything else is refused.
assert.equal(B.complement('ATGC'), 'TACG');
assert.equal(B.complement('atg cca'), 'TACGGT');
assert.equal(B.complement('AATTCCGG', true), 'UUAAGGCC');
assert.equal(B.complement('TACG', true), 'AUGC');
assert.equal(B.complement(B.complement('GATTACA')), 'GATTACA');
for (const bad of ['AUGC', 'ATGX', 'AT1G', '', '   ', null, undefined]) assert.equal(B.complement(bad), null, String(bad));
assert.equal(B.complement('AUG', true), null); // input must be DNA

// Chargaff: %A = %T, %C = %G, total 100.
assert.deepEqual(B.baseShares(30), { A: 30, T: 30, C: 20, G: 20 });
assert.deepEqual(B.baseShares(0), { A: 0, T: 0, C: 50, G: 50 });
assert.deepEqual(B.baseShares(50), { A: 50, T: 50, C: 0, G: 0 });
assert.deepEqual(B.baseShares(22), { A: 22, T: 22, C: 28, G: 28 });
for (let a = 0; a <= 50; a++) { const s = B.baseShares(a); assert.equal(s.A + s.T + s.C + s.G, 100); }
for (const bad of [-1, 51, NaN, '30']) assert.equal(B.baseShares(bad), null, String(bad));

// SA:V for cubes of side 1–6.
const SAV = { 1: [6, 1, 6], 2: [24, 8, 3], 3: [54, 27, 2], 4: [96, 64, 1.5], 5: [150, 125, 1.2], 6: [216, 216, 1] };
for (const [s, [sa, v, r]] of Object.entries(SAV)) { const o = B.saToV(+s); assert.equal(o.sa, sa); assert.equal(o.v, v); assert.ok(Math.abs(o.ratio - r) < 1e-12, s); }
for (let s = 1; s < 6; s++) assert.ok(B.saToV(s).ratio > B.saToV(s + 1).ratio); // bigger cube, smaller ratio
assert.equal(B.saToV(0), null); assert.equal(B.saToV(-2), null);

// Osmosis: water moves towards the more concentrated solution; equal means no net movement.
assert.equal(B.osmosisDirection(5, 20), 'AtoB');
assert.equal(B.osmosisDirection(0, 30), 'AtoB');
assert.equal(B.osmosisDirection(25, 10), 'BtoA');
assert.equal(B.osmosisDirection(10, 10), 'none');
assert.equal(B.osmosisDirection(0, 0), 'none');
assert.equal(B.osmosisDirection(-1, 5), null); assert.equal(B.osmosisDirection(NaN, 5), null);

// 10% energy rule, exact (no 0.1 float drift).
assert.deepEqual(B.energyChain(10000, 4), [10000, 1000, 100, 10]);
assert.deepEqual(B.energyChain(20000, 5), [20000, 2000, 200, 20, 2]);
assert.deepEqual(B.energyChain(150000, 3), [150000, 15000, 1500]);
assert.deepEqual(B.energyChain(500, 1), [500]);
assert.equal(B.energyChain(0, 3), null); assert.equal(B.energyChain(100, 0), null); assert.equal(B.energyChain(100, 2.5), null);

// Cross ratios.
let r = B.crossRatios('Aa', 'Aa');
assert.deepEqual([r.AA, r.Aa, r.aa, r.dominant, r.recessive], [1, 2, 1, 3, 1]);
assert.equal(r.genotypeRatio, '1 AA : 2 Aa : 1 aa'); assert.equal(r.phenotypeRatio, '3 dominant : 1 recessive');
r = B.crossRatios('Aa', 'aa');
assert.equal(r.genotypeRatio, '1 Aa : 1 aa'); assert.equal(r.phenotypeRatio, '1 dominant : 1 recessive');
r = B.crossRatios('AA', 'aa');
assert.equal(r.genotypeRatio, 'all Aa'); assert.equal(r.phenotypeRatio, 'all dominant');
r = B.crossRatios('AA', 'Aa');
assert.equal(r.genotypeRatio, '1 AA : 1 Aa'); assert.equal(r.phenotypeRatio, 'all dominant');
assert.equal(B.crossRatios('aa', 'aa').phenotypeRatio, 'all recessive');
assert.equal(B.crossRatios('aA', 'Aa').genotypeRatio, '1 AA : 2 Aa : 1 aa'); // order of letters does not matter
assert.equal(B.crossRatios('Ab', 'Aa'), null); assert.equal(B.crossRatios('A', 'aa'), null);

// Enzyme rule of thumb: doubles every 10 °C below the optimum, peak at it, zero when denatured.
assert.equal(B.enzymeRate(37), 1);
assert.ok(Math.abs(B.enzymeRate(27) / B.enzymeRate(17) - 2) < 1e-12);
assert.ok(B.enzymeRate(45) < 1 && B.enzymeRate(45) > 0); assert.equal(B.enzymeRate(65), 0);

// The tool registers with the expected metadata.
const t = globalThis.TT.tools.biorules;
assert.equal(t.name, 'Biology rules'); assert.equal(t.subject, 'Biology'); assert.equal(t.level, 'Sec 1–4'); assert.equal(typeof t.mount, 'function');

// Challenge levels: 300 questions per rule and level, all well-formed and accepted by the tool's own checker.
const bad = x => /NaN|undefined|Infinity|null/.test(String(x));
for (const lvl of [1, 2, 3]) for (const rule of B.RULE_IDS) for (let i = 0; i < 300; i++) {
  const q = B.makeQ(rule, lvl), tag = `${rule} L${lvl}: ${q.q}`;
  assert.ok(q.q && !bad(q.q) && !bad(q.ans) && !bad(q.why), tag);
  if (q.kind === 'num') assert.ok(Number.isFinite(q.ans), tag);
  if (q.kind === 'choice') { assert.ok(q.choices.includes(q.ans), tag); assert.equal(new Set(q.choices).size, q.choices.length, tag); }
  const typed = q.kind === 'num' ? String(+q.ans.toFixed(4)) : q.ans;
  assert.equal(B.isRight(q, typed), true, tag);
  if (q.kind !== 'choice') assert.notEqual(B.isRight(q, q.kind === 'num' ? String(q.ans + 5) : 'A'), true, tag);
}
assert.equal(B.isRight({ kind: 'num', ans: -4.2, tol: .051 }, '−4.2'), true, 'a typed minus sign is accepted');
assert.equal(B.isRight({ kind: 'choice', ans: 'x' }, null), 'Pick an answer first.');
// Hard answers worked out by hand for fixed cases (TT.pick / TT.rint draw from Math.random).
const fixed = (seq, f) => { const r = Math.random; let i = 0; Math.random = () => seq[i++ % seq.length]; try { return f(); } finally { Math.random = r; } };
const H = B.HARD;
// DNA: 2400 bases, 30% A → C = 20% of 2400 = 480. pick n (idx 3 of 6), b 'A' (0), p 30 (3 of 5), tgt from ['C','G'] (0).
let q = fixed([3.5 / 6, 0, 3.5 / 5, 0], H.dna[1]); assert.ok(/2,400 bases/.test(q.q) && /30% of them are A/.test(q.q), q.q); assert.equal(q.ans, 480);
// mRNA AUG... → template TAC...
q = fixed([0], H.dna[0]); assert.equal(q.ans, 'TTTTTTTTT'); assert.ok(q.q.includes('AAAAAAAAA'));
// Cuboid 1 × 2 × 3: SA 22, V 6, ratio 3.67.
q = fixed([0, 0, 0], H.sav[0]); assert.ok(/1 cm × 2 cm × 3 cm/.test(q.q)); assert.equal(q.ans, 3.67); assert.equal(B.isRight(q, '3.67'), true);
// 4 cm cube cut into 8 cubes of 2 cm → SA doubles.
q = fixed([.75, 0], H.sav[1]); assert.ok(/4 cm cube/.test(q.q) && /8 equal cubes of side 2/.test(q.q), q.q); assert.equal(q.ans, 2);
// Producer 50000 kJ, 8% then 15% → 600 kJ.
q = fixed([.3, .3, .4], H.energy[2]); assert.ok(/50,000 kJ\. 8%/.test(q.q) && /15%/.test(q.q), q.q); assert.equal(q.ans, 600);
// Snake (level 3) gets 20 kJ → grass 20000 kJ.
q = fixed([.99, .3], H.energy[0]); assert.ok(/snake receives 20 kJ/.test(q.q), q.q); assert.equal(q.ans, 20000);
// Aa × Aa, 240 seeds, white → 60.
q = fixed([0, .3, 0], H.cross[0]); assert.ok(/Aa × Aa gives 240/.test(q.q) && /be white/.test(q.q), q.q); assert.equal(q.ans, 60);
// 20 s at 27 °C, 20 °C cooler → 80 s.
q = fixed([0, 0, .9], H.enz[0]); assert.ok(/20 s at 27 °C/.test(q.q) && /at 7 °C/.test(q.q), q.q); assert.equal(q.ans, 80);
// Potato strip 1.80 g → 1.62 g is −10.0%.
q = fixed([0, 0, .4], H.osm[0]); assert.ok(/1\.80 g/.test(q.q) && /1\.62 g/.test(q.q), q.q); assert.equal(q.ans, -10); assert.equal(B.isRight(q, '-10'), true);
console.log('biorules challenge levels: ok');

// Printable worksheet questions (TT.qmakers): plain text, clean, safe pictures.
{
  const QM = globalThis.TT.qmakers["biorules"], tag = /<\/?[a-z][^>]*>/i, bad = /NaN|undefined|Infinity/;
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
    assert.ok(n >= 160, 'biorules level ' + lv + ': ' + n + ' printable');
  }
}
console.log('biorules worksheet checks passed');
