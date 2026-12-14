// Checks for the 118-element periodic table (tools/periodic.js) against the full table in tools/ptable.js.
const assert = require('assert'), path = require('path'), fs = require('fs');
require(path.join(__dirname, '..', 'app.js'));
['periodic', 'moles'].forEach(f => require(path.join(__dirname, '..', 'tools', f + '.js')));
const T = globalThis.TT, E = T.ptElements;

assert.equal(E.length, 118);
E.forEach((e, i) => assert.equal(e.z, i + 1, e.sym));
assert.equal(new Set(E.map(e => e.sym)).size, 118);
// Symbols in the same order as ptable.js's PT rows ([Z, 'Sym', ...]).
const pt = [...fs.readFileSync(path.join(__dirname, '..', 'tools', 'ptable.js'), 'utf8').matchAll(/^\s*\[(\d+),'(\w+)'/gm)].map(m => [+m[1], m[2]]);
assert.equal(pt.length, 118);
pt.forEach(([z, s]) => assert.equal(E[z - 1].sym, s, 'Z ' + z));
// Shells add up to Z for every element; spot values.
E.forEach(e => assert.equal(T.ptConfig(e.z).shells.reduce((a, b) => a + b, 0), e.z, e.sym));
const cfg = s => T.ptConfig(E.find(e => e.sym === s).z).text;
assert.equal(cfg('Fe'), '2.8.14.2'); assert.equal(cfg('Ca'), '2.8.8.2'); assert.equal(cfg('Na'), '2.8.1'); assert.equal(cfg('Ar'), '2.8.8');
assert.equal(cfg('I'), '2.8.18.18.7'); assert.equal(cfg('Pb'), '2.8.18.32.18.4');
// Families and layout.
const el = s => E.find(e => e.sym === s);
const count = c => E.filter(e => e.cat === c).length;
assert.equal(count('lanthanide'), 15); assert.equal(count('actinide'), 15); assert.equal(count('noble'), 7); assert.equal(count('alkali'), 6);
assert.equal(el('La').cat, 'lanthanide'); assert.equal(el('Lu').cat, 'lanthanide'); assert.equal(el('Ac').cat, 'actinide'); assert.equal(el('Lr').cat, 'actinide');
assert.equal(el('Pb').cat, 'post'); assert.equal(el('Al').cat, 'post'); assert.equal(el('Sb').cat, 'metalloid'); assert.equal(el('I').cat, 'halogen');
assert.equal(el('H').cat, 'nonmetal'); assert.equal(el('Au').cat, 'transition'); assert.equal(el('Ba').cat, 'alkaline');
assert.equal(el('U').group, null); assert.equal(el('U').period, 7); assert.equal(el('Nd').period, 6); assert.equal(el('Hg').state, 'liquid');
assert.equal(T.ptValence(el('Pb')), 4); assert.equal(T.ptValence(el('U')), null); assert.equal(T.ptValence(el('He')), 2);
// No two elements share a grid cell; main-table rows 1–7, f-block rows 9–10.
assert.equal(new Set(E.map(e => e.row + ',' + e.col)).size, 118);
E.forEach(e => assert.ok(e.col >= 1 && e.col <= 18 && [1, 2, 3, 4, 5, 6, 7, 9, 10].includes(e.row), e.sym));
// Every O-level Ar in the mole calculator is in the table and agrees.
Object.keys(T.moAR).forEach(s => assert.equal(el(s).Ar, T.moAR[s], s));
console.log('periodic-118 ok');
