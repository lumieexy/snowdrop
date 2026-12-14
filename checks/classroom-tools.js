// Checks for the classroom tools: node checks/classroom-tools.js (also run by node test.js)
const assert = require('assert');
require('../app.js');
const IDS = ['timer', 'picker', 'groups', 'dice', 'scoreboard', 'exitticket'];
IDS.forEach(f => require('../tools/' + f + '.js'));
const T = globalThis.TT;
IDS.forEach(id => { const t = T.tools[id]; assert.equal(typeof t.mount, 'function', id); assert.equal(t.subject, 'All subjects', id); assert.equal(t.level, 'All levels', id); });
// Seeded rng (LCG) so the checks are deterministic.
const lcg = (s = 1) => () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32;

// Timer: countdown rounds up, stopwatch rounds down, time from timestamps
const M = T.tmr;
assert.equal(M.fmt(300000), '5:00');
assert.equal(M.fmt(299001), '5:00');
assert.equal(M.fmt(299000), '4:59');
assert.equal(M.fmt(1), '0:01');
assert.equal(M.fmt(0), '0:00');
assert.equal(M.fmt(-50), '0:00');
assert.equal(M.fmt(3723000), '1:02:03');
assert.equal(M.fmtWatch(65329), '1:05.32');
assert.equal(M.fmtWatch(0), '0:00.00');
assert.equal(M.fmtWatch(3600000), '1:00:00.00');
assert.equal(M.toMs(3, 30), 210000);
assert.equal(M.toMs(0, 0), 1000);
assert.equal(M.toMs(200, 0), 5999000);
assert.equal(M.toMs('x', ''), 1000);
const run = { dur: 60000, used: 0, since: 1000 };
assert.equal(M.elapsed(run, 11000), 10000);
assert.equal(M.left(run, 11000), 50000);
assert.equal(M.left(run, 99000), 0);
assert.equal(M.frac(run, 31000), .5);
const paused = { dur: 60000, used: 20000, since: null };
assert.equal(M.left(paused, 1e9), 40000);
assert.equal(M.left({ dur: 60000, used: 20000, since: 5000 }, 15000), 30000);
assert.equal(M.frac({ dur: 0, used: 0, since: null }, 0), 0);

// Name picker: no repeats until everyone is picked, duplicates count separately, empty list safe
const K = T.pk;
assert.deepEqual(K.parse(' Aisyah \n\n Wei Ling\nArjun, Priya \n'), ['Aisyah', 'Wei Ling', 'Arjun', 'Priya']);
assert.equal(K.parse('x'.repeat(60))[0].length, 40);
assert.equal(K.parse(Array(300).fill('a').join('\n')).length, 200);
{
  const r = K.pickNext({ names: [], picked: [], noRepeat: true }, lcg());
  assert.equal(r.index, -1); assert.equal(r.name, null);
  let st = { names: ['Wei Ling', 'Arjun', 'Wei Ling', 'Priya', 'Ethan'], picked: [], noRepeat: true }, rng = lcg(7);
  const seen = [];
  for (let i = 0; i < 5; i++) { const p = K.pickNext(st, rng); assert.ok(!p.newRound); seen.push(p.index); st = p.state; assert.equal(K.remaining(st), 4 - i); }
  assert.deepEqual(seen.slice().sort(), [0, 1, 2, 3, 4]);
  const again = K.pickNext(st, rng);
  assert.ok(again.newRound); assert.equal(again.state.picked.length, 1);
  assert.equal(K.pickNext({ names: ['A'], picked: [], noRepeat: false }, () => .9999999).index, 0);
  assert.equal(K.pickNext({ names: ['A', 'B'], picked: [], noRepeat: false }, () => 0).name, 'A');
  // Without noRepeat, the same person can come up again.
  let rep = { names: ['A', 'B'], picked: [], noRepeat: false }, hits = 0;
  for (let i = 0; i < 20; i++) { const p = K.pickNext(rep, () => 0); rep = p.state; hits += p.index === 0; }
  assert.equal(hits, 20);
  // A stale index (list shortened) is ignored.
  assert.equal(K.remaining({ names: ['A', 'B'], picked: [0, 5] }), 1);
}

// Group maker: everyone exactly once, sizes differ by at most 1, no empty groups
const G = T.grp;
assert.deepEqual(G.sizes(26, 4), [7, 7, 6, 6]);
assert.deepEqual(G.sizes(24, 6), [4, 4, 4, 4, 4, 4]);
assert.equal(G.groupCount(26, { size: 4 }), 7);
assert.equal(G.groupCount(24, { size: 4 }), 6);
assert.equal(G.groupCount(5, { count: 9 }), 5);
assert.equal(G.groupCount(5, { count: 0 }), 1);
assert.equal(G.groupCount(0, { size: 3 }), 0);
assert.deepEqual(G.makeGroups([], { size: 3 }, lcg()), []);
for (let n = 1; n <= 40; n++) for (const opts of [{ size: 3 }, { size: 4 }, { size: 5 }, { count: 2 }, { count: 6 }, { count: 50 }]) {
  const names = Array.from({ length: n }, (_, i) => 'P' + i), gs = G.makeGroups(names, opts, lcg(n));
  const flat = gs.flat(), ls = gs.map(g => g.length);
  assert.deepEqual(flat.slice().sort(), names.slice().sort(), `n=${n}`);
  assert.ok(Math.max(...ls) - Math.min(...ls) <= 1 && Math.min(...ls) >= 1, `n=${n} ${JSON.stringify(opts)} ${ls}`);
  if (opts.size) assert.ok(Math.max(...ls) <= opts.size, `size cap n=${n}`);
  if (opts.count) assert.equal(gs.length, Math.min(n, opts.count));
}
assert.notDeepEqual(G.makeGroups(['a', 'b', 'c', 'd', 'e', 'f'], { count: 2 }, lcg(3)).flat(), G.makeGroups(['a', 'b', 'c', 'd', 'e', 'f'], { count: 2 }, lcg(99)).flat());

// Dice & spinner: pointer at top, wheel turns clockwise by angle
const D = T.dc;
assert.equal(D.sectorAt(0, 4), 0);
assert.equal(D.sectorAt(10, 4), 3);
assert.equal(D.sectorAt(350, 4), 0);
assert.equal(D.sectorAt(90, 4), 3);
assert.equal(D.sectorAt(270, 4), 1);
assert.equal(D.sectorAt(180, 4), 2);
assert.equal(D.sectorAt(720, 4), 0);
assert.equal(D.sectorAt(-45, 4), 0);
assert.equal(D.sectorAt(-91, 4), 1);
for (let n = 2; n <= 12; n++) for (let i = 0; i < n; i++) for (const j of [-.5, 0, .5]) {
  const cur = 1234.5, a = D.spinTarget(cur, i, n, 5, j);
  assert.equal(D.sectorAt(a, n), i, `n=${n} i=${i} j=${j}`);
  assert.ok(a >= cur + 360 * 4 && a < cur + 360 * 6, `turns n=${n}`);
}
for (let v = 1; v <= 6; v++) assert.equal(D.pips(v).length, v);
assert.deepEqual(D.pips(1), [[1, 1]]);
const p2 = D.sumProbs(2);
assert.ok(Math.abs(p2[7] - 6 / 36) < 1e-12 && Math.abs(p2[2] - 1 / 36) < 1e-12 && !p2[1] && !p2[13]);
assert.ok(Math.abs(Object.values(D.sumProbs(4)).reduce((a, b) => a + b, 0) - 1) < 1e-12);
assert.ok(Math.abs(D.sumProbs(1)[3] - 1 / 6) < 1e-12);
let c = {};
['H', 'T', 'H', 'H'].forEach(k => c = D.tally(c, k));
assert.deepEqual(c, { H: 3, T: 1 });
assert.equal(D.total(c), 4);
assert.deepEqual(D.relFreq(c), { H: .75, T: .25 });
assert.deepEqual(D.relFreq({}), {});
assert.deepEqual(D.relFreq({ H: 0 }), { H: 0 });
const lp = D.labelProbs(['Red', 'Blue', 'Red', 'Green', 'Red', 'Yellow']);
assert.ok(Math.abs(lp.Red - .5) < 1e-12 && Math.abs(lp.Blue - 1 / 6) < 1e-12);

// Scoreboard: competition ranking with ties
const S = T.sb;
assert.deepEqual(S.rank([12, 9, 9, 5]), [1, 2, 2, 4]);
assert.deepEqual(S.rank([0, 0, 0]), [1, 1, 1]);
assert.deepEqual(S.rank([3, 7, 7, 7]), [4, 1, 1, 1]);
assert.deepEqual(S.labels([12, 9, 9, 5]), ['1st', '=2nd', '=2nd', '4th']);
assert.deepEqual(S.leaders([12, 9, 9, 5]), [0]);
assert.deepEqual(S.leaders([8, 8, 2]), [0, 1]);
assert.deepEqual(S.leaders([0, 0, 0, 0]), []);
assert.deepEqual(S.leaders([]), []);
assert.deepEqual([1, 2, 3, 4, 11, 12, 13, 21, 22, 101, 111].map(S.ordinal), ['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd', '101st', '111th']);
assert.equal(S.bump(0, -1), 0);
assert.equal(S.bump(4, 5), 9);

// Exit ticket: whole percentages that add to 100, zero-safe
const X = T.xt;
assert.deepEqual(X.summary({ red: 0, amber: 0, green: 0 }), { total: 0, pct: { red: 0, amber: 0, green: 0 } });
assert.deepEqual(X.summary({}), { total: 0, pct: { red: 0, amber: 0, green: 0 } });
assert.deepEqual(X.summary({ red: 1, amber: 1, green: 1 }).pct, { red: 34, amber: 33, green: 33 });
assert.deepEqual(X.summary({ red: 3, amber: 7, green: 14 }), { total: 24, pct: { red: 13, amber: 29, green: 58 } });
assert.deepEqual(X.summary({ red: 0, amber: 0, green: 5 }).pct, { red: 0, amber: 0, green: 100 });
for (let r = 0; r < 12; r++) for (let a = 0; a < 12; a++) for (let g = 0; g < 12; g++) {
  const { total, pct } = X.summary({ red: r, amber: a, green: g });
  assert.equal(total, r + a + g);
  if (total) assert.equal(pct.red + pct.amber + pct.green, 100, `${r},${a},${g}`);
}
assert.match(X.advice({ red: 0, amber: 0, green: 0 }), /Tap/);
assert.match(X.advice({ red: 10, amber: 5, green: 5 }), /reteach/);
assert.match(X.advice({ red: 1, amber: 2, green: 17 }), /move on.*3 who are/);
assert.doesNotMatch(X.advice({ red: 0, amber: 0, green: 9 }), /Check in/);
assert.match(X.advice({ red: 2, amber: 8, green: 10 }), /mixed/);

console.log('classroom tools: all checks passed');
