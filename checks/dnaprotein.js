// Checks for the DNA to protein tool: node checks/dnaprotein.js
const assert = require('assert'), path = require('path');
['app.js', 'tools/dnaprotein.js'].forEach(f => require(path.join(__dirname, '..', f)));
const dp = globalThis.TT.dp;

// ---- Genetic code: compare all 64 codons with an independently written amino acid → codons list ----
const BY_AA = {
  Phe: 'UUU UUC', Leu: 'UUA UUG CUU CUC CUA CUG', Ile: 'AUU AUC AUA', Met: 'AUG', Val: 'GUU GUC GUA GUG',
  Ser: 'UCU UCC UCA UCG AGU AGC', Pro: 'CCU CCC CCA CCG', Thr: 'ACU ACC ACA ACG', Ala: 'GCU GCC GCA GCG',
  Tyr: 'UAU UAC', Stop: 'UAA UAG UGA', His: 'CAU CAC', Gln: 'CAA CAG', Asn: 'AAU AAC', Lys: 'AAA AAG',
  Asp: 'GAU GAC', Glu: 'GAA GAG', Cys: 'UGU UGC', Trp: 'UGG', Arg: 'CGU CGC CGA CGG AGA AGG', Gly: 'GGU GGC GGA GGG',
};
const all = Object.values(BY_AA).flatMap(s => s.split(' '));
assert.equal(all.length, 64); assert.equal(new Set(all).size, 64); assert.equal(new Set(dp.codons).size, 64);
for (const [aa, list] of Object.entries(BY_AA)) for (const c of list.split(' ')) assert.equal(dp.AA[dp.codon(c)], aa, `${c} should be ${aa}`);
const count = aa => dp.codons.filter(c => dp.AA[dp.codon(c)] === aa).length;
assert.equal(count('Stop'), 3); assert.equal(count('Met'), 1); assert.equal(count('Trp'), 1);
for (const aa of ['Leu', 'Ser', 'Arg']) assert.equal(count(aa), 6, aa);
assert.equal(new Set(dp.codons.map(dp.codon)).size, 21, '20 amino acids + stop');
assert.equal(dp.codon('ATG'), null); assert.equal(dp.codon('AU'), null);

// ---- Strands ----
const s = 'GCATGGCTAAATTCGGATGCTGGCACTAAGC';
assert.equal(dp.complement('ATGC'), 'TACG'); assert.equal(dp.transcribe('ATGTTT'), 'AUGUUU');
assert.equal(dp.mrnaFromTemplate(dp.complement(s)), dp.transcribe(s), 'mRNA from template = coding with U');
assert.equal(dp.clean(" 5'-atg cca-3′ "), 'ATGCCA'); assert.ok(dp.valid('ATGC')); assert.ok(!dp.valid('AUGC')); assert.ok(!dp.valid(''));
const R = dp.replicate(s); assert.equal(R[0].old, s); assert.equal(R[1].made, s); assert.equal(R[0].made, dp.complement(s));
R.forEach(d => assert.equal(dp.complement(d.old), d.made, 'each daughter: one old strand paired with a new one'));

// ---- Translation from the first AUG to the first stop ----
let T = dp.translate(dp.transcribe(s));
assert.equal(T.start, 2); assert.deepEqual(T.codons, ['AUG', 'GCU', 'AAA', 'UUC', 'GGA', 'UGC', 'UGG', 'CAC', 'UAA']);
assert.equal(dp.protein(T), 'Met–Ala–Lys–Phe–Gly–Cys–Trp–His'); assert.ok(T.stop); assert.equal(T.end, 29);
assert.equal(dp.translate('UUUCCC').start, -1); assert.ok(!dp.translate('AUGUUUCC').stop);

// ---- Mutation types ----
const e = (k, p, b, n) => dp.effect(s, k, p, b, n);
assert.equal(e('sub', 7, 'C').type, 'silent');          // GCU → GCC, Ala
assert.equal(e('sub', 8, 'G').type, 'missense');        // AAA → GAA, Lys → Glu
assert.match(e('sub', 8, 'G').why, /Lys.*Glu/);
assert.equal(e('sub', 22, 'A').type, 'nonsense');       // UGG → UGA
assert.equal(dp.protein(e('sub', 22, 'A').after), 'Met–Ala–Lys–Phe–Gly–Cys');
assert.equal(e('sub', 3, 'C').type, 'start codon lost'); // AUG → ACG
assert.equal(e('sub', 27, 'C').type, 'stop codon lost');  // UAA → UCA
assert.equal(e('sub', 0, 'T').type, 'outside the gene'); assert.equal(dp.protein(e('sub', 0, 'T').after), dp.protein(T));
assert.equal(e('sub', 8, 'A').type, 'no change');
// Frameshifts: 1 or 2 bases; whole codons keep the frame.
let f = e('ins', 12, 'G', 1); assert.equal(f.type, 'frameshift'); assert.notEqual(dp.protein(f.after), dp.protein(T));
assert.ok(dp.protein(f.after).startsWith('Met–Ala–Lys–'), 'unchanged before the insertion');
assert.equal(e('del', 10, 'A', 1).type, 'frameshift'); assert.equal(e('del', 10, 'A', 2).type, 'frameshift'); assert.equal(e('ins', 12, 'C', 2).type, 'frameshift');
f = e('del', 8, 'A', 3); assert.equal(f.type, 'in-frame deletion'); assert.equal(dp.protein(f.after), 'Met–Ala–Phe–Gly–Cys–Trp–His');
f = e('ins', 8, 'G', 3); assert.equal(f.type, 'in-frame insertion'); assert.equal(dp.protein(f.after), 'Met–Ala–Gly–Lys–Phe–Gly–Cys–Trp–His');
assert.equal(dp.mutate('ABCDE', 'sub', 1, 'X'), 'AXCDE'); assert.equal(dp.mutate('ABCDE', 'ins', 1, 'X', 2), 'AXXBCDE'); assert.equal(dp.mutate('ABCDE', 'del', 1, '', 2), 'ADE');
// Every single-base substitution in the gene is classified, never left blank.
for (let p = 0; p < s.length; p++) for (const b of 'ATCG') { const r = e('sub', p, b); assert.ok(r.type && r.why.length > 20 && !/undefined|NaN/.test(r.why), `${p}${b}`); }

// ---- Replication fork: polymerase adds to the 3′ end, so the new strand grows towards its 3′ end ----
assert.deepEqual(dp.newStrand('3'), { left: '5', grows: 'right', kind: 'leading' }); // template 3′→5′ towards a right-moving fork
assert.deepEqual(dp.newStrand('5'), { left: '3', grows: 'left', kind: 'lagging' });
assert.equal(globalThis.TT.tools.dnaprotein.level, 'JC1–2');

// ---- Challenge questions (Easy / Medium / Hard) ----
const seeded = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const bad = /NaN|undefined|Infinity|null/, seen = new Set();
// Independent helpers: my own template → mRNA and translation from the first AUG.
const T2M = { A: 'U', T: 'A', C: 'G', G: 'C' };
const myPep = m => { const out = []; for (let i = m.indexOf('AUG'); i + 3 <= m.length; i += 3) { const a = dp.codon(m.slice(i, i + 3)); if (a === '*') break; out.push(dp.AA[a]); } return out.join('–'); };
const CODONS = { Ala: 4, Arg: 6, Asn: 2, Asp: 2, Cys: 2, Gln: 2, Glu: 2, Gly: 4, His: 2, Ile: 3, Leu: 6, Lys: 2, Met: 1, Phe: 2, Pro: 4, Ser: 6, Thr: 4, Trp: 1, Tyr: 2, Val: 4 };
for (const lv of [1, 2, 3]) {
  const rng = seeded(lv * 31);
  for (let i = 0; i < 300; i++) {
    const q = dp.makeQ(lv, rng); seen.add(lv + q.kind);
    for (const v of [q.text, q.show, q.work, String(q.ans)]) assert.ok(typeof v === 'string' && v && !bad.test(v), `${lv} ${q.kind}: ${v}`);
    assert.ok(dp.ok(q, q.show) && dp.ok(q, q.ans), `answer accepted: ${q.text} ${q.show}`);
    if (q.choices) { assert.ok(q.choices.includes(q.ans), q.ans); assert.ok(!dp.ok(q, q.choices.find(c => c !== q.ans))); }
    if (q.type === 'aa') { assert.ok(dp.ok(q, q.ans.toUpperCase().replace(/–/g, ' '))); assert.ok(!dp.ok(q, q.ans + '–Gly')); }
    if (q.type === 'seq') assert.ok(!dp.ok(q, q.ans.slice(1)) && !dp.ok(q, ''));
    if (q.kind === 'template' && lv === 3) { const t = q.text.match(/3′-([ATCG]+)-5′/)[1]; assert.equal(q.ans, myPep([...t].map(b => T2M[b]).join(''))); }
    if (q.kind === 'degeneracy') assert.equal(+q.ans, q.text.match(/is ([A-Za-z–]+)\./)[1].split('–').reduce((t, a) => t * CODONS[a], 1));
    if (q.kind === 'meselson') assert.equal(+q.ans, q.light ? 1 - 2 / 2 ** q.g : 2 / 2 ** q.g);
    if (q.kind === 'mutation') {
      const before = myPep(dp.transcribe(q.dna)), after = myPep(dp.transcribe(q.mut)), d = q.mut.length - q.dna.length;
      const want = d % 3 ? 'frameshift' : d ? 'in-frame deletion' : before === after ? 'silent' : after.split('–').length < before.split('–').length ? 'nonsense' : 'missense';
      assert.equal(q.ans, want, q.text);
      if (want === 'in-frame deletion') assert.equal(after.split('–').length, before.split('–').length - 1, 'a whole codon goes: ' + q.text);
    }
  }
}
['1coding', '1template', '1anticodon', '2translate', '2transcribe', '3template', '3mutation', '3degeneracy', '3meselson'].forEach(k => assert.ok(seen.has(k), 'kind made: ' + k));
// Fixed cases by hand.
assert.equal(myPep('GCAUGGCUAAAUAAGG'), 'Met–Ala–Lys');
assert.ok(dp.ok({ type: 'aa', ans: 'Met–Ala–Lys' }, 'met-ala-lys') && dp.ok({ type: 'aa', ans: 'Met–Ala–Lys' }, 'Met Ala Lys Stop') && !dp.ok({ type: 'aa', ans: 'Met–Ala–Lys' }, 'Met-Lys-Ala'));
assert.ok(dp.ok({ type: 'seq', ans: 'UAC' }, "3'-uac-5'") && !dp.ok({ type: 'seq', ans: 'UAC' }, 'TAC'));
assert.ok(dp.ok({ type: 'num', ans: '0.25' }, '2/8') && dp.ok({ type: 'num', ans: '0.25' }, '0.25') && !dp.ok({ type: 'num', ans: '0.25' }, '1/2'));
assert.equal(dp.effect('GCATGGCTAAATTCTAAGC', 'sub', 8, 'T').type, 'nonsense'); // AAA (Lys) → TAA, a stop
console.log('dnaprotein checks passed');

// Printable worksheet questions (TT.qmakers): plain text, clean, safe pictures.
{
  const QM = globalThis.TT.qmakers["dnaprotein"], tag = /<\/?[a-z][^>]*>/i, bad = /NaN|undefined|Infinity/;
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
    assert.ok(n >= 160, 'dnaprotein level ' + lv + ': ' + n + ' printable');
  }
}
console.log('dnaprotein worksheet checks passed');
