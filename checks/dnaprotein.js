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
console.log('dnaprotein checks passed');
