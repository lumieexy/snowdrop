// Checks for human reproduction: node checks/reproduction.js
const assert = require('assert');
const fs = require('fs');
const path = require('path');
require('../app.js');
require('../tools/reproduction.js');
const T = globalThis.TT;
const src = fs.readFileSync(path.join(__dirname, '..', 'tools', 'reproduction.js'), 'utf8');

// Tool registration
const tool = T.tools.reproduction;
assert.ok(tool, 'reproduction is not registered');
assert.equal(tool.name, 'Human reproduction');
assert.equal(tool.subject, 'Science');
assert.equal(tool.level, 'Sec 1–2');
assert.equal(typeof tool.mount, 'function');

// Quiz bank: at least 8 questions per level, each with four distinct options, a valid answer and a reason
for (const lv of ['easy', 'medium', 'hard']) {
  const bank = T.rpBank[lv];
  assert.ok(bank.length >= 8, `${lv} has ${bank.length} questions`);
  for (const q of bank) {
    assert.ok(q.q && q.q.length > 10, 'empty question in ' + lv);
    assert.equal(q.o.length, 4, 'needs four options: ' + q.q);
    assert.equal(new Set(q.o).size, 4, 'duplicate options: ' + q.q);
    assert.ok(Number.isInteger(q.a) && q.a >= 0 && q.a < 4, 'bad answer index: ' + q.q);
    assert.ok(q.why && q.why.length > 10, 'every answer needs a reason: ' + q.q);
  }
}

// Labels the peer asked for, spelled exactly
for (const s of ["'Organs'", "'Menstrual cycle'", "'Fertilisation'", '>Female<', '>Male<', 'Label it yourself', 'Real cycles vary from person to person.']) {
  assert.ok(src.includes(s), 'missing label ' + s);
}

// Day bar runs from 1 to 28
assert.ok(/id="rp-day" min="1" max="28"/.test(src), 'day bar must run 1 to 28');

// Reduced motion keeps the finished state: Play is left out, and the shared check is used
assert.ok(src.includes('TT.geoStill') && src.includes('reduced()'), 'reduced motion check missing');

// Wording limit: only the syllabus wording for sexual topics
assert.ok(!/intercourse|orgasm|arous|naked|nude|erect/i.test(src), 'sensitive wording found');

// Leader lines end inside their own part
for (const sex of ['female', 'male']) {
  for (const p of T.rpLeaders[sex]) assert.ok(p.inside(p.px, p.py), `${sex}: the leader for ${p.n} does not end inside its part`);
}

// Day 14: the egg has just left the ovary, so it is beside it. Gone after day 16.
const o = T.rpCycle.ovary, e14 = T.rpCycle.egg(14);
assert.ok(e14 && Math.hypot(e14.x - o.x, e14.y - o.y) <= 30, 'day 14 egg is not beside the ovary');
assert.equal(T.rpCycle.egg(17), null, 'the egg should not be shown after day 16');

// Lining: thickest-to-thin over days 1 to 5, building 6 to 13, thick from 14, slightly thicker to 21
const L = T.rpCycle.lining;
assert.ok(L(1) > L(5), 'lining should thin over days 1 to 5');
assert.ok(L(5) < L(10) && L(10) < L(14) && L(14) <= L(21), 'lining order must be day 5 < day 10 < day 14 <= day 21');

// The joining point is in the outer half of the oviduct (nearer the funnel than the uterus end)
const j = T.rpFert.joinPoint, f = T.rpFert.funnel, u = T.rpFert.uterusCorner;
assert.ok(Math.hypot(j[0] - f.x, j[1] - f.y) < Math.hypot(j[0] - u.x, j[1] - u.y), 'joining point is not in the outer half of the oviduct');

// The sperm and the ball stay inside the tract: cavity, channel, oviduct (and cervix and vagina for the sperm)
const sampleAll = (fn, out) => { for (let k = 0; k <= 400; k++) { const [x, y] = fn(k / 400); if (!out(x, y)) return [x, y]; } return null; };
const badSperm = sampleAll(T.rpFert.spPos, T.rpInside.sperm);
assert.equal(badSperm, null, 'a sperm point lies outside the tract: ' + JSON.stringify(badSperm));
const badBall = sampleAll(T.rpFert.ballPos, T.rpInside.ball);
assert.equal(badBall, null, 'a ball point lies outside the cavity, channel or oviduct: ' + JSON.stringify(badBall));
// The channel is present in the drawing, and the sperm nucleus is shown only from step 3
assert.ok(src.includes('CHANNEL'), 'the uterine channel is not drawn');
assert.equal(T.rpFert.states[0].head[1], 0, 'the sperm nucleus should not show in step 1');
assert.equal(T.rpFert.states[1].head[1], 0, 'the sperm nucleus should not show in step 2');
assert.equal(T.rpFert.states[2].head[1], 1, 'the sperm nucleus should show in step 3');

// No invented millimetre figures
assert.ok(!/\bmm\b/.test(src), 'the tool should not show mm figures');

// Hormones: oestrogen peaks before day 14; progesterone rises after ovulation; both fall near day 28; the lining follows.
{
  const H = TT.rpHormone, days = Array.from({ length: 28 }, (_, i) => i + 1);
  const peak = f => days.reduce((b, d) => f(d) > f(b) ? d : b, 1);
  assert.ok(peak(d => H.oestrogen(d)) < 14, 'oestrogen peaks before day 14');
  assert.ok(peak(d => H.progesterone(d, false)) > 14, 'progesterone peaks after ovulation');
  assert.ok(H.progesterone(14, false) < H.progesterone(21, false), 'progesterone rises after day 14');
  assert.ok(H.oestrogen(28) < H.oestrogen(12) / 3 && H.progesterone(28, false) < H.progesterone(21, false) / 3, 'both hormones fall near day 28');
  // Lining: thick on day 1, thin by day 5, builds up to day 14, stays thick to about day 25, then breaks down.
  assert.ok(H.lining(1, false) > H.lining(5, false) && H.lining(5, false) < H.lining(14, false), 'lining: thick, thin by day 5, then builds up');
  assert.ok(H.lining(25, false) >= H.lining(14, false) && H.lining(28, false) < H.lining(25, false) / 2, 'lining stays thick to about day 25, then breaks down');
  // The Menstrual cycle tab uses the same lining data, so the two tabs cannot disagree.
  const RC = TT.rpCycle;
  for (let d = 1; d <= 28; d++) assert.ok(Math.abs(H.lining(d, false) - 9 * RC.lining(d)) < 1e-9, 'day ' + d + ' lining matches the cycle tab');
  // Oestrogen has a second, smaller hump near day 21, and the day-28 fall is real.
  assert.ok(H.oestrogen(21) > H.oestrogen(18) && H.oestrogen(21) > H.oestrogen(24) && H.oestrogen(21) < H.oestrogen(12), 'second, smaller oestrogen hump near day 21');
  // Egg fertilised changes nothing before day 21.
  for (let d = 1; d < 21; d++) { assert.strictEqual(H.lining(d, true), H.lining(d, false), 'fertilised lining same on day ' + d); assert.strictEqual(H.progesterone(d, true), H.progesterone(d, false), 'fertilised progesterone same on day ' + d); assert.strictEqual(H.oestrogen(d), H.oestrogen(d), 'oestrogen same'); }
  assert.ok(H.lining(28, true) > 2 * H.lining(28, false), 'a fertilised egg keeps the lining');
  assert.ok(H.progesterone(28, true) >= 80, 'progesterone stays high when fertilised');
  for (const d of days) for (const f of [false, true]) assert.ok([H.oestrogen(d), H.progesterone(d, f), H.lining(d, f)].every(v => Number.isFinite(v) && v >= 0 && v <= 100), `day ${d}`);
}
// Placenta: substances move the way their concentration points; the list is complete.
{
  const S = TT.rpPlacenta.SUBS;
  assert.strictEqual(S.length, 6, 'six substances');
  for (const s of S) assert.ok(s.from === 'm' ? s.m > s.f : s.f > s.m, `${s.n} moves down its concentration gradient`);
  assert.ok(S.filter(s => s.from === 'm').map(s => s.n).includes('Antibodies'), 'antibodies cross from mother to baby');
  assert.ok(S.filter(s => s.from === 'f').map(s => s.n).includes('Urea'), 'urea crosses from baby to mother');
}
// No FSH or LH on the hormone tab
assert.ok(!/\b(FSH|LH)\b/.test(src), 'no FSH or LH');

console.log('reproduction: all checks passed');
