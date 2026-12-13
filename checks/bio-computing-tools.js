// Checks for the Biology and Computing tools: node test.js tools/cells.js ... checks/bio-computing-tools.js
const assert = require('assert');
['cells', 'genetics', 'enzymes', 'photosynthesis', 'code', 'binary', 'logic', 'algorithms'].forEach(f => require('../tools/' + f + '.js'));
const T = globalThis.TT;

// Magnification = image ÷ actual, in the same units.
assert.equal(T.magnification(30, 'mm', 60, 'µm'), 500);
assert.equal(T.magnification(5, 'cm', 0.1, 'mm'), 500);
assert.equal(T.actualSize(12, 'mm', 400), 30);
assert.equal(T.imageSize(60, 'µm', 400), 24);
// Osmosis: gain below the isotonic point, none at it, lose above.
assert.ok(T.osmosisChange(0) > 0 && T.osmosisChange(1) < 0 && Math.abs(T.osmosisChange(T.POTATO_ISO)) === 0);

// Punnett squares and ratios.
const H = T.TRAITS.height.pheno;
let p = T.punnett('Tt', 'Tt', H);
assert.deepEqual(p.genos, { TT: 1, Tt: 2, tt: 1 }); assert.equal(T.ratio([1, 2, 1]), '1 : 2 : 1');
assert.deepEqual(p.phenos, { tall: 3, short: 1 }); assert.equal(T.ratio([3, 1]), '3 : 1');
p = T.punnett('Tt', 'tt', H); assert.deepEqual(p.phenos, { tall: 2, short: 2 }); assert.equal(T.ratio(Object.values(p.genos)), '1 : 1');
assert.deepEqual(T.punnett('TT', 'tt', H).genos, { Tt: 4 });
assert.deepEqual(T.punnett('RW', 'RW', T.TRAITS.roan.pheno).phenos, { red: 1, 'roan (red and white hairs)': 2, white: 1 });
assert.deepEqual(T.punnett('XX', 'XY', T.TRAITS.sex.pheno).phenos, { girl: 2, boy: 2 });
let seq = [0.1, 0.9], i = 0; const rng = () => seq[i++ % 2];
assert.deepEqual(T.breed('Tt', 'Tt', 4, rng), { Tt: 4 }); // T from parent 1, t from parent 2 every time
const big = T.breed('Tt', 'Tt', 20000); assert.ok(Math.abs(big.tt / 20000 - 0.25) < 0.02);

// Enzymes: optimum at 37 °C and the enzyme's own pH; denatured when hot.
assert.equal(Math.round(T.enzymeRate('amylase', 37, 7, 5)), 100);
assert.equal(Math.round(T.enzymeRate('pepsin', 37, 2, 5)), 100);
assert.ok(T.enzymeRate('pepsin', 37, 7, 5) < 1 && T.enzymeRate('amylase', 60, 7, 5) < 1);
assert.ok(T.enzymeRate('amylase', 30, 7, 5) < T.enzymeRate('amylase', 37, 7, 5) && T.enzymeRate('amylase', 45, 7, 5) < 100);
assert.ok(T.denatured('amylase', 60, 7) && !T.denatured('amylase', 5, 7));

// Photosynthesis: inverse square light, limiting factors.
assert.equal(T.lightAt(10), 100); assert.equal(T.lightAt(20), 25);
assert.equal(T.photoRate(40, 1, 30).limit, 'light');
assert.equal(T.photoRate(10, 0, 30).limit, 'carbon dioxide');
assert.equal(T.photoRate(10, 1, 5).limit, 'temperature');
assert.equal(T.INDICATOR.dark[1], 'yellow'); assert.equal(T.INDICATOR.bright[1], 'purple');

// Python error explanations.
let x = T.pyExplain('Traceback (most recent call last):\n  File "main.py", line 6, in <module>\n    print(Total)\nNameError: name \'Total\' is not defined');
assert.equal(x.type, 'NameError'); assert.equal(x.line, 6); assert.match(x.text, /"Total"/);
x = T.pyExplain('  File "main.py", line 2\n    print(2)\n    ^\nIndentationError: expected an indented block');
assert.equal(x.type, 'IndentationError'); assert.equal(x.line, 2);
assert.equal(T.pyExplain('Traceback (most recent call last):\n  File "main.py", line 4, in <module>\n  File "main.py", line 3, in f\nZeroDivisionError: division by zero').line, 3);

// Base conversion.
assert.equal(T.parseBase('10110101', 2), 181); assert.equal(T.toBin(181, 8), '10110101'); assert.equal(T.toHex(181), 'B5');
assert.equal(T.parseBase('ff', 16), 255); assert.equal(T.parseBase('12', 2), null); assert.equal(T.parseBase('G1', 16), null);
assert.equal(T.divSteps(13).map(s => s.r).reverse().join(''), '1101');
// Binary addition with carries and overflow.
let a = T.binAdd('00000011', '00000001'); assert.equal(a.sum, '00000100'); assert.equal(a.overflow, false); assert.deepEqual(a.carries, [0, 0, 0, 0, 0, 1, 1, 0]);
a = T.binAdd('11001000', '01100100'); assert.equal(a.overflow, true); assert.equal(a.total, 300); assert.equal(a.kept, 44); assert.equal(a.sum, '00101100');
assert.equal(T.binAdd('11111111', '00000001').sum, '00000000');
assert.equal(T.charCodes('A')[0].bin, '01000001'); assert.equal(T.charCodes('€')[0].utf8.length, 3);
assert.equal(T.imageBits(800, 600, 24), 11520000); assert.equal(T.soundBits(44100, 16, 60, 2), 84672000);
assert.equal(T.units(2048).bin[1][1], 2); assert.equal(T.units(2000).dec[1][1], 2);

// Logic gates and truth tables.
const tt = (t) => [[0, 0], [0, 1], [1, 0], [1, 1]].map(([p, q]) => T.gate(t, p, q)).join('');
assert.equal(tt('AND'), '0001'); assert.equal(tt('OR'), '0111'); assert.equal(tt('NAND'), '1110'); assert.equal(tt('NOR'), '1000'); assert.equal(tt('XOR'), '0110');
assert.equal(T.gate('NOT', 0), 1); assert.equal(T.gate('NOT', 1), 0);
const C = n => T.CIRCUITS.find(c => c.name === n), col = c => T.truthTable(c).map(r => r.q).join('');
assert.equal(col(C('XOR from 4 gates')), '0110');
assert.equal(col(C('(A AND B) OR C')), '01010111');
assert.equal(col(C('Majority vote')), '00010111');
assert.equal(T.circuitExpr(C('NAND then OR')), 'NOT (A AND B) OR (B AND C)');
T.CIRCUITS.forEach(c => assert.ok(c.g.length <= 5 && T.truthTable(c).length === 2 ** c.ins.length));

// Algorithm step counts on a fixed list.
const L = [5, 1, 4, 2, 8];
assert.deepEqual(T.algoCounts('bubble', L), { c: 9, s: 4, a: [1, 2, 4, 5, 8] });
assert.deepEqual(T.algoCounts('insertion', L), { c: 7, s: 4, a: [1, 2, 4, 5, 8] });
assert.equal(T.algoCounts('merge', L).c, 8);
assert.equal(T.algoCounts('linear', L, 2).c, 4); assert.equal(T.algoCounts('linear', L, 9).c, 5);
assert.equal(T.algoCounts('binary', [1, 2, 4, 5, 8], 4).c, 1); assert.equal(T.algoCounts('binary', [1, 2, 4, 5, 8], 8).c, 3);
assert.equal(T.algoCounts('bubble', [1, 2, 3, 4]).c, 3); // already sorted: one pass, early exit
for (let k = 0; k < 100; k++) { const r = T.shuffle([...Array(10).keys()]); for (const m of ['bubble', 'insertion', 'merge']) assert.equal(T.algoCounts(m, r).a.join(), '0,1,2,3,4,5,6,7,8,9', m); }
// Every traced line exists in the shown Python code.
for (const m of Object.keys(T.ALGO_CODE)) { const n = T.ALGO_CODE[m].split('\n').length; T.algoTrace(m, [3, 1, 2], 2).forEach(s => assert.ok(s.line >= 1 && s.line <= n, m + ' line ' + s.line)); }
