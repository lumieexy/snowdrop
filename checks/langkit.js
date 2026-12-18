// Checks the language engine, every English and Chinese bank, the year filter and the My questions helpers.
const assert = require('assert');
const T = globalThis.TT, L = T.lang;

// Pinyin marks
for (const [a, b] of [['peng2 you5', 'péng you'], ['lv4', 'lǜ'], ['gui4', 'guì'], ['liu2', 'liú'], ['hou4', 'hòu'], ['xue2xiao4', 'xuéxiào'], ["jiao1'ao4", "jiāo'ào"], ['er2', 'ér'], ['nü3', 'nǚ']]) assert.equal(L.py(a), b);
assert.ok(T.pySame('peng2you5', 'péngyou') && T.pySame('péng you', 'péngyou') && T.pySame("jiao1ao4", "jiāo'ào") && !T.pySame('peng1you5', 'péngyou'));
assert.ok(L.same('Tim is wet because he fell into the pool', 'Tim is wet because he fell into the pool.') && L.same('枝', '支 / 枝') && !L.same('支枝', '支 / 枝'));
assert.equal(L.count('我喜欢 apples。', true), 3); assert.equal(L.count(' two  words '), 2);

// Banks: every band has questions, and each has one answer, three different wrong answers and a reason.
const full = (bank, name) => { for (let b = 0; b < 6; b++) assert.ok(bank.filter(x => x.b === b).length >= 3, `${name}: band ${b} is thin`); };
for (const [name, bank] of Object.entries({ grammar: T.grammarBank, vocab: T.vocabBank, synthesis: T.synthBank, liangci: T.liangciBank, cihui: T.cihuiBank })) {
  full(bank, name);
  for (const x of bank) {
    const w = `${name}: ${x.q}`, alts = x.a.split(' / ');
    assert.ok(x.q && x.a && x.why, w + ' is missing a part'); assert.equal(x.wrongs.length, 3, w + ' needs 3 wrong answers');
    assert.equal(new Set([...alts, ...x.wrongs].map(L.norm)).size, alts.length + 3, w + ' has a repeated choice');
  }
  assert.equal(new Set(bank.map(x => x.q)).size, bank.length, name + ': repeated question');
}
assert.ok(!T.liangciBank.some(x => x.wrongs.includes('个')), '个 is too loose to be marked wrong');
for (const [bank, n] of [[T.orderEn, 'wordorder'], [T.orderZh, 'duanju']]) { full(bank, n); for (const x of bank) { assert.ok(x.words.length >= 3 && x.why, x.text); assert.notEqual(L.mix(x.words).join('|'), x.words.join('|')); } }
full(T.editBank, 'editing'); for (const x of T.editBank) { assert.notEqual(x.text, x.fixed); assert.ok(!/ {2}|\[|\]/.test(x.fixed) && x.why, x.text); }
full(T.spellWords, 'spelling'); full(T.zhWords, 'zhWords');
for (const x of T.zhWords) {
  assert.match(x.w, /^[\u3400-\u9fff]+$/); assert.equal((x.n.match(/[1-5]/g) || []).length, x.w.length, x.w + ': one tone for each character');
  const w = T.toneWrongs(x.n); assert.ok(w.length === 3 && !w.includes(x.py), x.w + ' tone choices');
}
for (const r of T.radicals) assert.equal(new Set(r.ch).size, 4, r.r);
{ const all = T.radicals.flatMap(r => r.ch); assert.equal(new Set(all).size, all.length, 'a character sits in two 部首 groups'); }
for (const t of [T.compoTypes, T.zuowenTypes]) { for (let b = 0; b < 6; b++) assert.ok(t.some(x => x.bands.includes(b))); for (const x of t) assert.ok(x.topics.length === 3 && x.topics.every(a => a.length) && x.parts.length >= 4, x.name); }
for (const o of [T.oralEn, T.oralZh]) for (let b = 0; b < 6; b++) assert.ok(o.read.some(x => x.b === b) && o.talk.some(x => x.b === b));
for (const t of T.summaryTexts) assert.ok(t.s.filter(s => s[0] === '*').length >= 3 && t.s.some(s => s[0] !== '*'));

// Every worksheet maker, at every band and level.
const IDS = 'spelling wordorder grammar editing synthesis vocab compo summary oral pinyin hanzi radicals liangci duanju cihui tingxie zuowen kouyu'.split(' ');
const get = T.store.get;
for (let b = 0; b < 6; b++) {
  T.store.get = (k, d) => k === 'band' ? b : d;
  for (const id of IDS) for (const lv of [1, 2, 3]) for (let i = 0; i < 40; i++) {
    const q = T.qmakers[id].make(lv), w = `${id} band ${b} level ${lv}: ${JSON.stringify(q)}`;
    assert.ok(q.q && q.a && !/undefined|NaN|null/.test(q.q + q.a), w);
    if (q.choices) assert.ok(q.choices.includes(q.a) && new Set(q.choices).size === q.choices.length && q.choices.length >= 3, w);
  }
}
T.store.get = get;

// The year filter understands every level written on a tool.
assert.deepEqual(['P3–P6', 'Sec 1–4', 'P5–JC2', 'P1–Sec 4', 'P5–P6', 'JC1–2', 'Sec 3'].map(T.levelSpan), [[3, 6], [7, 10], [5, 12], [1, 10], [5, 6], [11, 12], [9, 9]]);
for (const [k, t] of Object.entries(T.tools)) { const [a, b] = T.levelSpan(t.level); assert.ok(a >= 1 && b <= 12 && a <= b, `${k}: level "${t.level}"`); const g = T.streamsOf(k); assert.ok(g.length && g.every(x => [1, 2, 3].includes(x)), k + ' streams'); }
for (const [bank, sep] of [[globalThis.TT.orderZh, ''], [globalThis.TT.orderEn, ' ']]) for (const it of bank) for (const a of it.alts) { // another right order uses exactly the same tiles
  let left = a; for (const w of it.words.slice().sort((p, q) => q.length - p.length)) { assert.ok(left.includes(w), `${a}: ${w}`); left = left.replace(w, ''); } assert.equal(left.trim(), '', a); }
console.log('langkit ok');
