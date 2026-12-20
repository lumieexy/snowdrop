// node checks/english2.js: the English content checks (the same checks as tuition-content/toolkit-src/english-check.js), run on the copy in tools/english-kit.js.
const fs = require("fs"), path = require("path");
// Load the kit in this realm (a vm context would make its arrays fail deepStrictEqual).
const ctx = {};
new Function("globalThis", fs.readFileSync(path.join(__dirname, "..", "tools", "english-kit.js"), "utf8"))(ctx);
const a = require('assert'), E = ctx.TT.englishKit, { TASKS, GAPS, POSTERS, READERS, pictures: P, bank, make } = E;
let n = 0; const seen = {}, hit = (k, f) => { seen[k] = 1; f(); }, num = s => +s.replace(/[^\d.]/g, '');
for (const [tool, lv] of Object.entries(bank)) {
  a.deepStrictEqual(Object.keys(lv), ['easy', 'medium', 'hard']);
  for (const s of Object.values(lv).flat()) if (Array.isArray(s)) { a(s[0].includes('{}') && new Set(s[1]).size === s[1].length); a.equal(new Set(s[2].map(i => i[0])).size, s[2].length); s[2].forEach(i => { a(i.length === 3 && s[1][i[1]] && i[2], i[0]); n++; }); }
  for (let l = 1; l <= 3; l++) for (let k = 0; k < 5000; k++) {
    const r = make(tool, l), R = r.opts[r.ans]; let m;
    a(R && r.opts.length >= 2 && new Set(r.opts).size === r.opts.length && !/NaN|undefined|\{\}/.test(r.q + r.opts + r.why), JSON.stringify(r));
    if (m = /^(\d+) students were asked: (\d+) .*?, (\d+) .* and (\d+) have/.exec(r.q)) hit('finding', () => { const v = m.slice(1).map(Number); a.equal(v[1] + v[2] + v[3], v[0]); a(v[1] > v[0] / 2 && v[2] > 0 && v[3] > 0 && R.includes(`${v[1]} out of ${v[0]}`), r.q); });
    if (m = /One cup costs \$(\d+)/.exec(r.q)) hit('offer', () => a.equal(num(R), +m[1] + m[1] / 2));
    if (m = /wanted, (\d+) pm to (\d+) pm, \$(\d+)/.exec(r.q)) hit('pay', () => { a(+m[2] <= 11); a.equal(num(R), (m[2] - m[1]) * m[3]); });
  }
}
a.equal(Object.keys(seen).length, 3);
for (const t of TASKS) { const f = t.parts.at(-1)[1], g = t.parts.map(p => p[1]).join('\n'); if (/Dear Sir or Madam/.test(g)) a(/faithfully/.test(f)); if (/Dear M/.test(g)) a(/sincerely/.test(f)); a.equal(new Set(t.parts.map(p => p[0])).size, t.parts.length); }
for (const x of GAPS) { a.equal(x.points.filter(p => p[1] < 0).length, 1); a(x.points.every(p => p[1] < x.text.length) && x.fix[1] > 0 && x.fix[1] < x.text.length); }
for (const [k, x] of Object.entries(POSTERS)) a.deepStrictEqual(x.parts.map(p => p[0]).sort(), [...P[k].matchAll(/<g id="([^"]+)"/g)].map(m => m[1]).sort(), k);
for (const k in READERS) a(P['music_' + k]);
const all = JSON.stringify({ TASKS, GAPS, READERS }) + Object.values(P).join(); const day = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
for (const [, d, x] of (all + JSON.stringify(bank)).matchAll(/(\w+day) (\d+) March/g)) a.equal(day[new Date(2027, 2, +x).getDay()], d, d + x); // real days in 2027
a(!/[—–]/.test(all + JSON.stringify(bank)));
if (process.argv[2]) require('fs').writeFileSync(process.argv[2], '<meta charset=utf-8><style>body{margin:8px;display:grid;grid-template-columns:repeat(3,1fr);gap:8px;font:14px Segoe UI}svg{width:100%;border:1px solid #888}</style>' + Object.entries(P).map(([k, v]) => `<div>${k}${v}</div>`).join(''));
console.log('ok', n, 'written items, 3 kinds worked out twice,', Object.keys(P).length, 'pictures');
