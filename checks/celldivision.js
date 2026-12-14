// Checks for the Cell division tool: node checks/celldivision.js
const assert = require('assert'), path = require('path');
['app.js', 'tools/celldivision.js'].forEach(f => require(path.join(__dirname, '..', f)));
const cd = globalThis.TT.cd, M = cd.stages.mitosis, E = cd.stages.meiosis;
const by = (S, id) => S.find(s => s.id === id);

// ---- Chromosome number and DNA content, human (2n = 46) ----
const h = (S, id) => cd.row(by(S, id), 46);
assert.deepEqual([h(M, 'g1').chr, h(M, 'g1').dna], [46, 2]); assert.equal(h(M, 's').dna, 4); assert.equal(h(M, 'g2').chr, 46);
assert.equal(h(M, 'meta').chr, 46); assert.equal(h(M, 'ana').chr, 92); assert.deepEqual([h(M, 'telo').chr, h(M, 'telo').dna, h(M, 'telo').cells], [46, 2, 2]);
assert.deepEqual([h(E, 'ana1').chr, h(E, 'ana1').dna], [46, 4]); // centromeres do not split in anaphase I
assert.deepEqual([h(E, 'telo1').chr, h(E, 'telo1').ploidy, h(E, 'telo1').dna], [23, 'n', 2]);
assert.equal(h(E, 'ana2').chr, 46); assert.deepEqual([h(E, 'telo2').chr, h(E, 'telo2').dna, h(E, 'telo2').cells], [23, 1, 4]);
for (const t of [4, 8, 46]) { assert.equal(cd.row(E.at(-1), t).chr, t / 2, '2n → n'); assert.equal(cd.row(M.at(-1), t).chr, t, 'mitosis keeps 2n'); }
// DNA is conserved across divisions: cells × DNA per cell.
assert.equal(by(M, 'ana').d * 1, M.at(-1).d * M.at(-1).cells); assert.equal(by(E, 'g2').d, E.at(-1).d * E.at(-1).cells);
// DNA only rises in S; meiosis halves it twice, mitosis once.
const drops = S => S.slice(1).filter((s, i) => s.d < S[i].d).length;
assert.equal(drops(M), 1); assert.equal(drops(E), 2); assert.equal(E.filter(s => s.id.startsWith('s')).length, 1, 'no S phase before meiosis II');
assert.equal(cd.combos(23), 8388608); assert.equal(cd.combos(2), 4);

// ---- The drawings agree with the table for the 2n = 4 model ----
for (const [proc, S] of [['mitosis', M], ['meiosis', E]]) for (const s of S) {
  const cells = cd.scene(proc, s.id), r = cd.row(s, 4);
  assert.ok(cells.length >= 1 && cells.every(c => c.r > 0 && isFinite(c.cx)), proc + s.id);
  if (cells[0].chromatin) continue;
  // After telophase the picture shows the daughter cells; before it, one cell (or two in meiosis II).
  const perCell = cells.map(c => c.items.length);
  assert.ok(perCell.every(n => n === r.chr), `${proc} ${s.id}: ${perCell} centromeres per cell, table says ${r.chr}`);
  const ctsPerCell = cells.map(c => c.items.reduce((a, i) => a + i.cts.length, 0));
  assert.ok(ctsPerCell.every(n => n === r.dna * 2), `${proc} ${s.id}: chromatids ${ctsPerCell} vs DNA ${r.dna}C`); // one chromatid = 1 DNA molecule; 2C = 4 molecules when n = 2
  assert.equal(cells.length, ['telo', 'telo1', 'pro2', 'meta2', 'ana2', 'telo2'].includes(s.id) ? r.cells : 1, proc + s.id + ' cell count');
  for (const c of cells) for (const i of c.items) assert.ok(i.cts.every(t => t && (t.par === 'm' || t.par === 'p')) && i.len > 0, proc + s.id);
}
// Each daughter of meiosis I holds one of each homologous pair, never both of a pair.
for (const o of [[true, true], [true, false], [false, true], [false, false]]) for (const c of cd.scene('meiosis', 'telo1', o)) assert.deepEqual(c.items.map(i => i.h[0]).sort(), ['A', 'B']);
// Mitosis daughters are identical to the parent: one of every chromosome.
for (const c of cd.scene('mitosis', 'telo')) assert.deepEqual(c.items.map(i => i.h), ['Am', 'Ap', 'Bm', 'Bp']);

// ---- Crossing over and independent assortment ----
assert.equal(cd.scene('meiosis', 'pro1')[0].items.flatMap(i => i.cts).filter(t => t.tip).length, 2, 'two recombinant chromatids');
assert.equal(cd.scene('meiosis', 'pro1')[0].items.filter(i => i.h[0] === 'B').flatMap(i => i.cts).filter(t => t.tip).length, 0);
const g = cd.gametes([true, true]); assert.equal(g.length, 4); assert.equal(g.filter(x => x.includes('*')).length, 2, '2 recombinant, 2 parental gametes');
// Line-ups give 2ⁿ = 4 different chromosome combinations (ignoring crossing over).
const combos = new Set([[true, true], [true, false], [false, true], [false, false]].flatMap(o => cd.gametes(o).map(x => x.replace(/\*/g, ''))));
assert.equal(combos.size, cd.combos(2));
assert.equal(globalThis.TT.tools.celldivision.level, 'JC1–2');
console.log('celldivision checks passed');
