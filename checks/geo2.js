// node checks/geo2.js [out.html]: checks the two Geography tools, with answers worked out a second way.
const a = require('assert'), path = require('path'), fs = require('fs'); const ctx = {}; new Function('globalThis', fs.readFileSync(path.join(__dirname, '..', 'tools', 'geo2-kit.js'), 'utf8'))(ctx); const E = ctx.TT.geo2Kit, { bank, make } = E;
const N = s => +String(s).replace(/,/g, '').match(/[\d.]+/)[0], list = (s, g, n) => { const l = []; for (let x = s; l.length < n; x += g) l.push(x); return l; };
const rules = {
  gap: [/^There are (\d+) students.*sample of (\d+)\./, (m, r) => { a.equal(list(1, r, +m[2]).at(-1), m[1] - r + 1); }],
  next: [/starts at number (\d+) and takes every (\d+)th.*person (\d) /, (m, r) => a.equal(list(+m[1], +m[2], 9)[m[3] - 1], r)],
  strat: [/has (\d+) adults and (\d+) elderly.*sample of (\d+)\?/, (m, r) => a.equal(r * (+m[1] + +m[2]), m[1] * m[3])],
  pct: [/survey of (\d+) residents, (\d+) walk/, (m, r) => a.equal(r * m[1] / 100, +m[2])],
  dens: [/has ([\d,]+) people in an area of (\d)/, (m, r) => a.equal(r * m[2], N(m[1]))],
  co2: [/travels (\d+) km by train/, (m, r) => a.equal(160 * m[1] - 30 * m[1], r)],
  save: [/used (\d+) kWh of.*it used (\d+) kWh/, (m, r) => a.equal(m[1] * (100 - r) / 100, +m[2])]
};
let n = 0; const seen = {};
for (const [tool, lv] of Object.entries(bank)) {
  a.deepStrictEqual(Object.keys(lv), ['easy', 'medium', 'hard']);
  for (const s of Object.values(lv).flat()) if (Array.isArray(s)) { a(s[0].includes('{}') && new Set(s[1]).size === s[1].length); a.equal(new Set(s[2].map(i => i[0])).size, s[2].length); s[2].forEach(i => { a(i.length === 3 && s[1][i[1]] && i[2], i[0]); n++; }); }
  for (let l = 1; l <= 3; l++) for (let k = 0; k < 5000; k++) {
    const r = make(tool, l), v = r.opts[r.ans];
    a(v && r.opts.length >= 2 && new Set(r.opts).size === r.opts.length && !/NaN|undefined|\{\}/.test(r.q + r.opts + r.why), JSON.stringify(r));
    for (const [k2, [re, f]] of Object.entries(rules)) { const m = re.exec(r.q); if (m) { f(m, N(v)); seen[k2] = 1; a.equal(r.opts.length, 4, r.q); } }
  }
}
a.deepStrictEqual(Object.keys(seen).sort(), Object.keys(rules).sort());
// The made-up town: 18, 30 and 12 people, and each method does what its words say.
const all = E.PEOPLE.map((_, i) => i), share = { S: 3, A: 5, E: 2 };
a.deepStrictEqual(E.countBy(all), { S: 18, A: 30, E: 12 }); a.equal(E.TRUTH, 40);
const got = {};
for (const m of E.METHODS) for (const spot of Object.keys(E.SPOTS)) for (let k = 0; k < 1500; k++) { const s = E.sample(m.id, spot); a(s.length === 10 && new Set(s).size === 10 && s.every(i => E.PEOPLE[i]), m.id); if (['quota', 'stratified'].includes(m.id)) a.deepStrictEqual(E.countBy(s), share); if (m.id === 'systematic') a(s.every((x, i) => !i || x - s[i - 1] === 6)); (got[m.id] ||= {})[spot + s.map(i => i).sort((x, y) => x - y)] = E.yes(s); }
a.equal(Object.keys(got.convenience).length, 2); a.equal(Object.keys(got.quota).length, 2); a.equal(new Set(Object.keys(got.systematic).map(k => k.replace(/^\D+/, ''))).size, 6);
for (const m of ['simple', 'systematic', 'stratified']) { const v = Object.values(got[m]); a(Math.min(...v) < 40 && Math.max(...v) > 40, m); }
a(E.result(E.sample('convenience', 'school')).missing.length >= 1); console.log('convenience', E.yes(E.sample('convenience', 'school')), E.yes(E.sample('convenience', 'clinic')), 'quota', E.yes(E.sample('quota', 'school')), E.yes(E.sample('quota', 'clinic')));
a(E.stratSteps([300, 200], 50).join().includes('300 ÷ 500 × 50 = 30'));
E.DOCTOR.forEach(d => a(E.FAULTS[d[1]] && d.length === 4)); E.IDEA.forEach(d => a(E.IDEAS[d[1]]));
// Town: distances found by walking square by square, not by a sum.
const walk = (s, t) => { const D = Array(20).fill(-1), q = [s]; D[s] = 0; while (q.length) { const c = q.shift(); for (const d of [c % 5 && c - 1, c % 5 < 4 && c + 1, c - 5, c + 5]) if (d !== false && d >= 0 && d < 20 && D[d] < 0 && !(c % 5 === 0 && d === 0 && c !== 5)) { D[d] = D[c] + 1; q.push(d); } } return D[t]; };
for (let i = 1; i < 20; i++) for (let j = 1; j < 20; j++) a.equal(E.steps(i, j), walk(i, j), i + ' ' + j);
a.equal(E.TOTAL, 13); a(E.full(E.EXAMPLE)); { const j = E.judge(E.EXAMPLE); a.equal(j.total, 9); a.deepStrictEqual(j.score, [3, 3, 3]); }
// Every check can fail: moving pieces breaks each one at some point, and the cells it names are the ones to blame.
{ const kinds = E.PIECES.flatMap(p => Array(p[2]).fill(p[0])), fail = new Set(); for (let k = 0; k < 3000; k++) { const T = [...kinds, ...Array(7).fill(null)].map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]); for (const c of E.judge(T).checks) if (!c.pass) { fail.add(c.id); a(c.cells.every(i => T[i])); } } a.equal(fail.size, 9); }
a.equal(new Set(E.FIXES.map(f => f[1])).size, E.PLANS.length); a.equal(new Set(E.NATURE.map(f => f[1])).size, 4);
const sp = (m, k) => Array.from({ length: k }, () => E.yes(E.sample(m)));
const P = { c0: E.crowd(), c1: E.crowd(E.sample('convenience', 'school'), 10, 'school'), c2: E.crowd(E.sample('convenience', 'clinic'), 6, 'clinic'), c3: E.crowd(E.sample('quota', 'school'), 10, 'school'), c4: E.crowd(E.sample('simple')), c5: E.crowd(E.sample('systematic')), c6: E.crowd(E.sample('stratified')), s1: E.spread(sp('convenience', 20)), s2: E.spread(sp('simple', 20)), s3: E.spread(sp('stratified', 20)), s4: E.spread(sp('systematic', 1)), p1: E.place('spot'), p2: E.place('transect'), p3: E.place('spot', 1) };
for (const [k, s] of Object.entries(P)) a(!/NaN|undefined/.test(s), k);
for (const k of ['forest', ...E.PIECES.map(p => p[0])]) a(E.piece(k).length > 150 && !/NaN|undefined/.test(E.piece(k)), k);
const grid = `<div style="display:grid;grid-template-columns:repeat(5,68px);gap:3px;font-size:11px;text-align:center">${E.EXAMPLE.map((v, i) => { const k = v || (E.FOREST.includes(i) ? 'forest' : ''); return `<div style="border:1px solid #aaa;height:66px;background:#fff">${k ? E.piece(k) + (E.PIECES.find(p => p[0] === k)?.[1] || 'Forest') : ''}</div>`; }).join('')}</div>`;
if (process.argv[2]) require('fs').writeFileSync(process.argv[2], '<meta charset="utf-8"><body style="margin:0;display:flex;flex-wrap:wrap">' + Object.entries(P).map(([k, s]) => `<div style="width:390px;margin:4px;font:12px sans-serif">${k}${s}</div>`).join('') + `<div style="width:390px;margin:4px;font-family:sans-serif">${grid}</div>`);
console.log('all right', n, 'fixed questions,', Object.keys(rules).length, 'kinds of sum,', Object.keys(P).length, 'pictures');
