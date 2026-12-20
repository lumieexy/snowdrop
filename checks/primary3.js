// node checks/primary3.js: the primary content checks (same as tuition-content/toolkit-src/primary-check.js), run on the copy in tools/primary-kit.js.
const fs = require("fs"), path = require("path");
const ctx = {};
// Load the kit in this realm (a vm context would make its arrays fail deepStrictEqual).
new Function("globalThis", fs.readFileSync(path.join(__dirname, "..", "tools", "primary-kit.js"), "utf8"))(ctx);
const a = require('assert'), E = ctx.TT.primaryKit, { bank, make } = E;
let n = 0; const seen = {}, N = s => +String(s).replace(/[^\d.]/g, ''), S = v => v.reduce((x, y) => x + +y, 0);
const rules = {
  avg: [/^Find the average of ([\d, ]+) and (\d+)\./, (m, R) => { const v = [...m[1].split(', '), m[2]]; a.equal(S(v) / v.length, R); }],
  total: [/^(\d+) numbers have an average of (\d+)\. What/, (m, R) => a.equal(R / m[1], +m[2])],
  zero: [/sold ([\d, ]+) and (\d+) fans/, (m, R) => { const v = [...m[1].split(', '), m[2]]; a(v.length === 5 && v.includes('0')); a.equal(S(v) / 5, R); }],
  miss: [/4 pupils is (\d+) kg.*masses of (\d+) kg, (\d+) kg and (\d+) kg/, (m, R) => a.equal((+m[2] + +m[3] + +m[4] + R) / 4, +m[1])],
  join: [/average of (\d+) tests is (\d+) marks\. The next test score is (\d+)/, (m, R) => { a(+m[3] <= 100); a.equal(R * (+m[1] + 1), m[1] * m[2] + +m[3]); }],
  target: [/average for (\d+) tests is (\d+) marks.*make the average (\d+)/, (m, R) => { a(R <= 100, R); a.equal((m[1] * m[2] + R) / (+m[1] + 1), +m[3]); }],
  remove: [/average of (\d+) numbers is (\d+)\. One.*other (\d+) is (\d+)/, (m, R) => a.equal(m[3] * m[4] + R, m[1] * m[2])],
  spring: [/spring is (\d+) cm long\. With a 100 g load it is (\d+) cm long.*with a (\d)00 g/, (m, R) => a.equal(R, +m[1] + (m[2] - m[1]) * m[3])],
  ext: [/spring is (\d+) cm long\. With a load it is (\d+)/, (m, R) => a.equal(+m[1] + R, +m[2])]
};
for (const [tool, lv] of Object.entries(bank)) {
  a.deepStrictEqual(Object.keys(lv), ['easy', 'medium', 'hard']);
  for (const s of Object.values(lv).flat()) if (Array.isArray(s)) { a(s[0].includes('{}') && new Set(s[1]).size === s[1].length); a.equal(new Set(s[2].map(i => i[0])).size, s[2].length); s[2].forEach(i => { a(i.length === 3 && s[1][i[1]] && i[2], i[0]); n++; }); }
  for (let l = 1; l <= 3; l++) for (let k = 0; k < 6000; k++) {
    const r = make(tool, l), R = r.opts[r.ans];
    a(R && r.opts.length >= 2 && new Set(r.opts).size === r.opts.length && !/NaN|undefined|\{\}/.test(r.q + r.opts + r.why), JSON.stringify(r));
    for (const [k2, [re, f]] of Object.entries(rules)) { const m = re.exec(r.q); if (m) { f(m, N(R)); seen[k2] = 1; a.equal(r.opts.length, 4, r.q); } }
  }
}
a.deepStrictEqual(Object.keys(seen).sort(), Object.keys(rules).sort());
for (const T of E.TOWERS) { const w = [...T.v], avg = S(w) / w.length; a(Number.isInteger(avg) && w.length === T.names.length); for (const [f, t] of E.moves(T.v)) { w[f]--; w[t]++; a(w[f] >= avg && w[t] <= avg); } a(w.every(x => x === avg)); }
a.equal(S(E.JOIN.v) / 4, 6);
// eval only sees the fixed sums written in our own file.
for (const t of E.TOTALS) for (const [, w] of t.steps) for (const x of w.split(' and ')) { const [l, r] = x.replace(/ kg/g, '').split(' = '); a.equal(eval(l.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-')), +r, x); }
for (const s of Object.values(E.SURFACES)) a.equal(s.n * s.cm, 168);
a.deepStrictEqual([0, 100, 300, 500].map(E.springLen), [10, 12, 16, 20]);
for (const [k, x] of Object.entries(E.LIVING)) for (const p of x.parts) a(E.pictures[k].includes(`<g id="${p[0]}"`) && E.KINDS.includes(p[2]) && p.length === 5, k + p[0]);
a.equal(E.SORT.filter(s => s[1]).length, 5); E.SORT.forEach(s => a(E.KINDS[s[1]] && E.PURPOSES[s[2]] && s[3])); a.equal(new Set(E.SORT.map(s => s[2])).size, 4);
for (const b of ['leaves', 'bark']) for (let g = 0; g <= 5; g++) a.equal((E.hide(b, g).match(/id="insect/g) || []).length, 10 - g);
const P = { ...E.pictures, t1: E.towers(E.TOWERS[0].v, E.TOWERS[0].names), t2: E.towers([7, 7, 7], E.TOWERS[0].names, 7), t3: E.towers(E.TOWERS[1].v, E.TOWERS[1].names, 5), t4: E.towers(E.TOWERS[2].v, E.TOWERS[2].names, 3), f0: E.friction('glass', 0), f1: E.friction('glass', 84), f2: E.friction('wood', 42), f3: E.friction('carpet', 24), g1: E.gravity('earth', 60), g2: E.gravity('moon', 10), s0: E.spring(0), s3: E.spring(300), s5: E.spring(500), h1: E.hide('leaves'), h2: E.hide('leaves', 5), h3: E.hide('bark', 2) };
for (const [k, s] of Object.entries(P)) { const ids = [...s.matchAll(/ id="([^"]+)"/g)].map(m => m[1]); a(new Set(ids).size === ids.length && !/NaN|undefined/.test(s), k); }
if (process.argv[2]) require('fs').writeFileSync(process.argv[2], '<meta charset=utf-8><style>body{margin:8px;display:grid;grid-template-columns:repeat(4,1fr);gap:8px;font:14px Segoe UI}svg{width:100%;border:1px solid #888}</style>' + Object.entries(P).map(([k, v]) => `<div>${k}${v}</div>`).join(''));
console.log('ok', n, 'written items,', Object.keys(seen).length, 'kinds worked out twice,', Object.keys(P).length, 'pictures');
