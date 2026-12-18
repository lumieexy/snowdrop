// Checks the PSLE score planner and the revision planner.
const assert = require('assert');
const T = globalThis.TT;

assert.deepEqual([100, 90, 89, 85, 80, 75, 74, 65, 64, 45, 44, 20, 19, 0].map(m => T.alOf(m)), [1, 1, 2, 2, 3, 4, 5, 5, 6, 6, 7, 7, 8, 8]);
assert.deepEqual([100, 75, 74, 30, 29].map(m => T.alOf(m, true)), [6, 6, 7, 7, 8]);
assert.equal(T.alNext(78), 2); assert.equal(T.alNext(95), null); assert.equal(T.alNext(19), 1); assert.equal(T.alNext(70, true), 5); assert.equal(T.alNext(80, true), null);
const post = (...m) => T.alPosting(m.map(x => ({ mark: x })));
assert.equal(post(100, 100, 100, 100).score, 4); assert.match(post(65, 65, 65, 65).group, /Group 3$/); // 20
assert.match(post(65, 65, 65, 45).group, /2 or 3/); assert.match(post(65, 45, 45, 45).group, /Group 2$/); assert.match(post(45, 45, 45, 20).group, /1 or 2/); // 21, 23, 25
assert.match(post(45, 45, 20, 20).group, /Group 1$/); assert.match(post(10, 45, 45, 45).group, /Below/); // 26; 26 with AL8 English

const subs = [{ name: 'A', date: '2027-01-10', need: 3 }, { name: 'B', date: '2027-01-12', need: 1 }];
const p = T.revPlan(subs, '2027-01-01', 2, 0), n = s => p.reduce((k, d) => k + d.do.filter(x => x === s).length, 0);
assert.equal(p.length, 11); assert.ok(n('A') > n('B') && n('B') > 0);
assert.deepEqual(p.find(d => d.date === '2027-01-09').do, ['A', 'A']); // the day before an exam belongs to it
assert.deepEqual(p.find(d => d.date === '2027-01-03').do, []); // Sunday off
assert.ok(p.every(d => d.date < '2027-01-10' || !d.do.includes('A')), 'no revision after the exam');
assert.deepEqual(p.find(d => d.date === '2027-01-10').exam, ['A']);
assert.deepEqual(T.revPlan(subs, '2027-02-01', 2), []);
console.log('study tools ok');
