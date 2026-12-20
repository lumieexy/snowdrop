// Checks for the eight toolkit tools: the question bank (same checks as toolkit-src/check.js, run on the copies here),
// every group a tool animates exists in its picture, and every tool registers. node test.js runs this.
const assert = require('assert');
globalThis.TT = globalThis.TT || {};
globalThis.TT.tools = globalThis.TT.tools || {};
require('../tools/kit-drawings.js');
require('../tools/kit-questions.js');
for (const f of ['validation', 'netsafety', 'insidepc', 'electrostatics', 'airquality', 'polymers', 'infection', 'bodycontrol']) require('../tools/' + f + '.js');
const TT = globalThis.TT;
const { bank, make, cd } = TT.kitBank, D = TT.kitDrawings;
let n = 0;
const seen = {}, hit = (k, f) => { seen[k] = (seen[k] || 0) + 1; f(); };
const num = s => +s.replace(/[^\d.]/g, '');
for (const [tool, lv] of Object.entries(bank)) {
  assert.deepStrictEqual(Object.keys(lv), ['easy', 'medium', 'hard']);
  for (const sets of Object.values(lv)) for (const s of sets) if (Array.isArray(s)) {
    const [q, o, items] = s;
    assert(q.includes('{}') && new Set(o).size === o.length, q);
    assert.equal(new Set(items.map(i => i[0])).size, items.length);
    items.forEach(i => { assert(i.length === 3 && o[i[1]] && i[2], i[0]); n++; });
  }
  for (let l = 1; l <= 3; l++) for (let k = 0; k < 4000; k++) {
    const r = make(tool, l), R = r.opts[r.ans]; let m;
    assert(R !== undefined && new Set(r.opts).size === r.opts.length && !/NaN|undefined|\{\}/.test(r.q + r.opts + r.why), JSON.stringify(r));
    if (m = /parity bit is added to (\d+) for (\w+)/.exec(r.q)) hit('parity', () => assert.equal([...(m[1] + R)].filter(c => c === '1').length % 2 === 0, m[2] === 'even'));
    if (m = /checksum of ([\d, ]+)\./.exec(r.q)) hit('checksum', () => assert.equal(m[1].split(', ').reduce((x, y) => x + +y, 0) % 256, +R));
    if (m = /check digit of (\d)(\d)(\d)(\d)/.exec(r.q)) hit('checkdigit', () => assert.equal((5 * m[1] + 4 * m[2] + 3 * m[3] + 2 * m[4]) % 11, +R));
    if (m = /types (\d)(\d)(\d)(\d) with check digit (\d)/.exec(r.q)) hit('typo', () => assert.equal((5 * m[1] + 4 * m[2] + 3 * m[3] + 2 * m[4]) % 11 === +m[5], R === 'accepted'));
    if (m = /removes (\d+) tonnes/.exec(r.q)) hit('fgd', () => assert.equal(m[1] / 64 * 100, num(R)));
    if (m = /has ([\d ]+) repeat units/.exec(r.q)) hit('units', () => assert.equal(num(m[1]) * 28, num(R)));
    if (m = /bytes are in (\d) (.)(i?)B/.exec(r.q)) hit('bytes', () => assert.equal(m[1] * (m[3] ? 1024 : 1000) ** (m[2].toLowerCase() === 'k' ? 1 : 2), num(R)));
    if (m = /sold as ([\d ]+) GB/.exec(r.q)) hit('gib', () => assert.equal({ 250: 232.8, 500: 465.7, 750: 698.5, 1000: 931.3 }[num(m[1])], num(R)));
    if (m = /from (\d+) to (\d+)\. Is (\d+)/.exec(r.q)) hit('range', () => assert.equal(+m[3] >= +m[1] && +m[3] <= +m[2], R === 'accepted'));
    if (m = /Address (\d+) holds the value (\d+)/.exec(r.q)) hit('read', () => assert(R.startsWith(m[1] + ' goes out on the address bus') && R.includes(m[2] + ' comes back')));
    if (m = /WRITES the value (\d+) to address (\d+)/.exec(r.q)) hit('write', () => assert(R.startsWith(m[2] + ' goes out on the address bus') && R.includes(m[1] + ' goes out on the data')));
  }
}
assert.equal(Object.keys(seen).length, 11, Object.keys(seen).join());
assert.equal(cd('7294'), 1); assert.equal(cd('1234'), 8); assert.equal(cd('2134'), 9); // same as the Data Validation lesson
for (const [k, s] of Object.entries(D)) { const ids = [...s.matchAll(/ id="([^"]+)"/g)].map(x => x[1]); assert.equal(new Set(ids).size, ids.length, k); }

// Every group a tool animates or taps must exist in its picture.
const ids = k => new Set([...D[k].matchAll(/ id="([^"]+)"/g)].map(x => x[1]));
const need = {
  rub: ['rod', 'cloth', 'electrons', 'result'], fieldpos: ['lines', 'charge'], fieldneg: ['lines', 'charge'], fieldpair: ['lines', 'charge'],
  precipitator: ['plates', 'grid', 'smokein', 'stuck', 'clean'], induct1: ['electrons'], induct2: ['electrons', 'earth'],
  sources: ['volcano', 'lightning', 'car', 'power', 'cattle'], converter: ['in', 'box', 'flow', 'out', 'note'], fgd: ['tower', 'spray', 'in', 'out', 'solid', 'note'],
  addition: ['monomers', 'chain', 'bracket'], nylon: ['a', 'b', 'joined', 'link', 'water'], terylene: ['a', 'b', 'joined', 'link', 'water'],
  germs: ['viruscoat', 'virusgene', 'wall', 'dna'], antibodies: ['vaccine', 'first', 'germ', 'second'],
  reflex: ['receptor', 'sensory', 'relay', 'motor', 'effector'], glucose: ['high', 'insulin', 'store', 'low', 'glucagon', 'release', 'normal'],
  nephron: ['filtered', 'back', 'urine'], dialysis: ['urea', 'glucose'],
  star: ['links', 'switch', 'nodes', 'link-A', 'link-B', 'link-C', 'link-D'], mesh: ['links', 'nodes', 'link-AB', 'link-AC', 'link-BC', 'link-BD', 'link-CD'],
  buses: ['cpu', 'ram', 'cell-20', 'cell-21', 'cell-22', 'address', 'data', 'storage'],
};
for (const [pic, parts] of Object.entries(need)) for (const p of parts) assert(ids(pic).has(p), `${pic} has group ${p}`);
// Every tool registers under its own id.
for (const f of ['validation', 'netsafety', 'insidepc', 'electrostatics', 'airquality', 'polymers', 'infection', 'bodycontrol']) assert(TT.tools[f] && typeof TT.tools[f].mount === 'function', f);
console.log('kit8 checks passed', { items: n, kinds: Object.keys(seen).length, pictures: Object.keys(D).length, tools: 8 });
