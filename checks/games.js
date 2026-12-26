// node checks/games.js   Checks the facts and the makers behind the games page, without a browser.
const fs = require('fs'), path = require('path'), assert = require('assert');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const files = ['kit', 'any', 'maths', 'science', 'language', 'world'].map(f => read(`games/${f}.js`));
// Its own world, so it cannot disturb the other checks.
const G = require('vm').runInNewContext(`${read('app.js')}\n${files.join('\n;\n')}\nG;`, { TT: {}, IntersectionObserver: class {}, matchMedia: () => ({ matches: false }), localStorage: { getItem: () => null, setItem() {} }, console });
const M = G.maths, S = G.science, W = G.words, X = G.world, N = 400;
const icons = require('vm').runInNewContext(`${read('icons.js').split('  // ---------- existing tools ----------')[0]}${read('games/icons.js')} return TT.icons; })({})`, {});
assert.equal(Object.keys(icons).length, 50); assert.equal(G.list.length, 50); assert.equal(new Set(G.list.map(g => g.id)).size, 50);
for (const g of G.list) { assert(g.name && g.blurb && g.how && g.play && g.lv.length, g.id); assert(icons[g.id], 'no icon: ' + g.id); assert(!/undefined|NaN/.test(icons[g.id]), g.id); for (const [, u] of icons[g.id].matchAll(/url\(#([^)]+)\)/g)) assert(icons[g.id].includes(`id="${u}"`), `${g.id}: ${u}`); assert(g.lv.length && !g.art); }
const tidy = (s, w) => { assert(!/undefined|NaN|\d\.\d{3,}|null/.test(s), w + ': ' + s); };
for (const [name, sets] of [['escape', M.escape], ['shop', M.shop]]) for (const set of sets) for (const f of set) for (let i = 0; i < N; i++) { const [q, a, why] = f(); assert(Number.isFinite(a) && a > 0, name + q); assert(Math.abs(a * 100 - Math.round(a * 100)) < 1e-6, `${name} ${a} ${q}`); tidy(q + why, name); }
for (const f of M.pizza) for (let i = 0; i < N; i++) { const o = f(); assert(Number.isInteger(o.k) && o.k > 0 && o.k <= o.n * 3, o.say); const v = o.say.split(' + ').reduce((s, p) => s + p.replace(/ of /g, '*').split('*').reduce((t, x) => { const m = x.trim().match(/^(?:(\d+) )?(\d+)\/(\d+)$/); return t * ((+m[1] || 0) + m[2] / m[3]); }, 1), 0); assert(Math.abs(v * o.n - o.k) < 1e-9, o.say + ' ' + o.k); }
for (const k of [0, 1, 2]) for (let i = 0; i < 100; i++) { const p = M.target(k); assert.equal(eval(p.way.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/')), p.goal); assert.deepEqual(p.way.match(/\d+/g).map(Number).sort((a, b) => a - b), p.n.slice().sort((a, b) => a - b)); }
for (const [k, f] of Object.entries(M.cannon)) for (let i = 0; i < N; i++) { const [x, svg, why] = f(); assert(x > 0 && x < 360 && Number.isInteger(x), k + x); tidy(svg.replace(/\d+\.\d{3,}/g, '1') + why, k); assert(why.includes(x + '°'), k + why); assert(/>x</.test(svg) || k === 'poly', k); }
for (const f of M.nline) for (let i = 0; i < N; i++) { const [lo, hi, step, n] = f(); assert(n.v >= lo && n.v <= hi && step > 0, n.s); tidy(n.t, 'line'); }
for (const f of M.blast) for (let i = 0; i < N; i++) { const [q, a] = f(); assert(Math.abs(eval(q.replace('×', '*').replace('÷', '/').replace('−', '-')) - a) < 1e-9, q); }
for (const set of M.smash) for (const f of set) for (let i = 0; i < 60; i++) { const b = M.board(f()); assert.equal(b.xs.length, 16, b.name); assert.equal(new Set(b.xs).size, 16); assert(b.xs.some(b.f) && !b.xs.every(b.f), b.name); }
for (const k of [0, 1]) for (let i = 0; i < N; i++) { const z = M.laser(k); for (const [x, y] of z.p) assert.equal(z.m * x + z.b, y); }
for (const f of M.machine) for (let i = 0; i < N; i++) { const [g, r] = f(); tidy(r, 'machine'); assert(Number.isInteger(g(7))); }
for (let i = 0; i < N; i++) { const z = M.slope(); for (const a of [...M.slopeAsk, ...M.slopeJc]) { let ok = 0; for (let x = -4; x <= 4; x += .05) { const y = a[3] ? z.d(x) * 95 / Math.abs(z.d((z.p + z.q) / 2)) : z.f(x) * 34; if (Math.abs(y) < 135 && a[1](z, x)) ok++; } assert(ok > 2, a[0] + ' ' + ok); } }
// Science
for (const w of S.webs) { for (const p of w.eaten.replace(/_/g, ' ').split(/[ ](?=[^>]*>)|>/).filter(Boolean)) void p; for (const e of w.eaten.split(' ')) for (const n of e.replace(/_/g, ' ').split('>')) assert(w.at[n], n); }
const field = S.webs[0]; assert.equal(S.effect(field, 'frog', 'grasshopper').sign, 1); assert.equal(S.effect(field, 'frog', 'snake').sign, -1); assert.equal(S.effect(field, 'frog', 'grass').sign, -1); assert.equal(S.effect(field, 'grass', 'frog').sign, -1);
for (const c of S.cases) { const rows = Object.values(c.who).map(r => { assert.equal(r.length, c.tests.length); return r.join('|'); }); assert.equal(new Set(rows).size, rows.length); }
for (const f of S.fair) { assert(f[3].length >= 3); for (const k of f[3]) assert(k[1] !== k[2]); }
for (const set of S.journeys) for (const j of set) assert.equal(new Set([...j.want, ...(j.extra || [])]).size, j.want.length + (j.extra || []).length, j.clue);
assert.equal(S.el.length, 36); assert.equal(S.elName.length, 36); assert.deepEqual(S.at(5), [2, 13]); assert.deepEqual(S.at(12), [3, 2]); assert.deepEqual(S.at(13), [3, 13]); assert.deepEqual(S.at(36), [4, 18]); assert.equal(S.shells(20), '2, 8, 8, 2');
assert.equal(new Set(Array.from({ length: 36 }, (_, i) => S.at(i + 1).join())).size, 36);
for (const s of S.clues) for (const [e] of s) assert(S.el.includes(e), e);
const f = (a, n, b, m) => S.formula(a, n, b, m).replace(/<\/?sub>/g, ''); assert.equal(f('Al', 2, 'SO4', 3), 'Al2(SO4)3'); assert.equal(f('Mg', 1, 'Cl', 2), 'MgCl2'); assert.equal(f('NH4', 2, 'CO3', 1), '(NH4)2CO3'); assert.equal(f('Ca', 1, 'OH', 2), 'Ca(OH)2');
for (const q of S.landQ) for (let i = 0; i < N; i++) { const [t, a, why] = q(); assert(a > 0); tidy(t + why, 'land'); }
assert.deepEqual(S.cross('HhSs', 'HhSs'), { DD: 9, Dr: 3, rD: 3, rr: 1 }); assert.deepEqual(S.cross('Hh', 'hh'), { D: 2, r: 2 });
for (const lv of S.sort) for (const s of lv) for (const [t, b] of s.items) assert(s.bins[b], t);
// Words
for (const s of W.gates) for (const [q, a, w, why] of s) { assert(q.split('___').length === 2 && a && w.split(';').length === 2 && why, q); assert(!w.split(';').includes(a), q); }
for (const s of W.typo) for (const r of s) { assert(r.why && r.alt && r.bad !== r.good && r.alt !== r.good && r.alt !== r.bad, r.pre + r.bad); }
for (const s of W.punct) for (const r of s) { assert(r.marks.length && r.why && !r.full.includes('~'), r.full); }
for (const s of W.vault) for (const [w, c] of s) assert(/^[a-z]+$/.test(w) && c, w);
for (const s of [...W.syn, ...W.zh]) { const all = s.flat(); assert.equal(new Set(all).size, all.length); assert(s.length >= 8 || s === W.syn[0] || s === W.zh[0]); }
for (const s of W.liang) assert.equal(new Set(s.map(x => x[0])).size, s.length);
for (const s of W.idiom) for (const [w, m, x] of s) assert([...w].length === 4 && [...x].length === 2 && ![...x].some(k => w.includes(k)) && m, w);
// World
for (let i = 0; i < N; i++) { const r = X.route(); let [x, y] = r.from; for (const s of r.say) { const [, n, d] = s.match(/^(\d) squares? (.+)$/); if (d.includes('north')) y += +n; if (d.includes('south')) y -= +n; if (d.includes('east')) x += +n; if (d.includes('west')) x -= +n; } assert.deepEqual([x, y], r.to); }
for (const k of [0, 1, 2]) for (let i = 0; i < 120; i++) { const m = X.maze(k), p = X.walk(m, X.parse(m.sample)).at(-1); assert.deepEqual([p[0], p[1]], m.goal); assert(m.sample.length <= m.max); }
for (const f of X.bits) for (let i = 0; i < N; i++) { const r = f(); assert(r.n > 0 && r.n < 2 ** r.w); if (r.neg) assert.equal(r.n - 256, -+r.ask.match(/\d+/)[0]); }
for (const k of [0, 1]) for (let i = 0; i < 100; i++) { const l = X.lock(k); for (const s of l.yes) assert.equal(X.ev(l.e, s), 1); }
for (const set of [...X.bugs, ...X.spot]) for (const [q, lines, bad, fix, why] of set) assert(lines[bad] && fix && why && fix !== lines[bad], q);
for (const c of Object.values(X.climates)) assert(c.t.length === 12 && c.r.length === 12);
console.log('games ok');
