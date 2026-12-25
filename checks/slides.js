// Checks for tutor-app/slideDeck.ts (teacher slides): node runs the TypeScript file directly. Synthetic data only.
const assert = require('assert');
const { topicSlides, planSlides, runs, isEmpty, MAX, cleanSvg } = require('../tutor-app/slideDeck.ts');

const ex = n => ({ q: 'Example ' + n, steps: Array.from({ length: n === 2 ? 7 : 2 }, (_, i) => 'step ' + (i + 1)), answer: 'A' + n });
const q = (diff, i) => ({ diff, q: diff + ' question ' + i, marks: 2, answer: 'ans ' + diff + i, steps: [['Method', 1], ['Answer', 1]] });
const topic = { id: 't', title: 'Fractions', data: {
  hook: 'Would you rather have 1/2 or 3/5 of a pizza?', bigIdea: ['a', 'b'],
  learn: [{ h: 'Parts', p: 'x^{2} and H_{2}O', svg: '<svg viewBox="0 0 10 10"></svg>' }, { h: '', p: '' }],
  examples: [ex(1), ex(2), ex(3)],
  words: Array.from({ length: 12 }, (_, i) => ['term' + i, 'meaning ' + i]),
  remember: ['r1'], tools: ['fractions', 'barmodel'],
  tutor: { goals: Array.from({ length: 6 }, (_, i) => 'goal ' + i), mistakes: ['adds denominators'] },
  questions: ['easy', 'easy', 'medium', 'hard', 'real', 'medium', 'easy', 'hard'].map(q),
} };
const s = topicSlides(topic, 'Maths · P4', id => id.toUpperCase());

// Every worked example: a problem slide followed by its solution slide(s), the last carrying the answer.
for (const n of [1, 2, 3]) {
  const i = s.findIndex(x => x.kind === 'example' && x.question === 'Example ' + n);
  assert.ok(i >= 0, 'example ' + n);
  assert.equal(s[i + 1].kind, 'solution');
  let j = i + 1; while (s[j + 1] && s[j + 1].kind === 'solution') j++;
  assert.equal(s[j].answer, 'A' + n);
}
assert.equal(s.filter(x => x.kind === 'solution').length, 4, '7 steps split into 5 + 2');

// Questions: each question slide is followed by its answer slide; one of each difficulty is picked first.
const qi = s.map((x, i) => x.kind === 'question' ? i : -1).filter(i => i >= 0);
assert.equal(qi.length, 6);
for (const i of qi) { assert.equal(s[i + 1].kind, 'answer'); assert.equal(s[i + 1].answer, s[i].answer); assert.match(s[i].notes, /Answer:/); }
assert.deepStrictEqual(qi.slice(0, 4).map(i => s[i].question.split(' ')[0]), ['easy', 'medium', 'hard', 'real']);

// Long lists split; no slide over MAX bullets; nothing empty; tools and the title are there.
assert.equal(s.filter(x => x.kind === 'words').length, 3, '12 key words over 3 slides');
assert.equal(s.filter(x => x.title.startsWith('Today we will learn')).length, 2, '6 goals over 2 slides');
assert.ok(s.every(x => !x.bullets || x.bullets.length <= MAX));
assert.ok(!s.some(isEmpty), 'no empty slide');
assert.equal(s[0].kind, 'title'); assert.match(s[0].sub, /Maths · P4/);
assert.deepStrictEqual(s.filter(x => x.kind === 'tool').map(x => x.title), ['Try it: FRACTIONS', 'Try it: BARMODEL']);
assert.equal(s.filter(x => x.kind === 'learn').length, 1, 'blank learn card dropped');
assert.equal(s[s.length - 1].title, 'Exit ticket');

// A bare topic still gives a sensible deck with nothing empty.
const bare = topicSlides({ title: 'Empty', data: null });
assert.ok(bare.length >= 2 && !bare.some(isEmpty));

// Plans: steps listed and split, one slide per step, exit check as a question; old shared plans have no keyWords.
const p = planSlides({ title: 'Plan', subject: 'Maths', level: 'P4', minutes: 60, objectives: ['o1', '', 'o2'],
  steps: Array.from({ length: 7 }, (_, i) => ({ minutes: 5, activity: 'do ' + i, materials: i ? '' : 'cards' })), exitCheck: 'What is 1/2 + 1/4?', notes: 'n' });
assert.equal(p.filter(x => x.title.startsWith('Lesson plan')).length, 2);
assert.equal(p.filter(x => x.title.startsWith('Step ')).length, 7);
assert.equal(p[p.length - 1].kind, 'question');
assert.ok(p.every(x => !x.bullets || x.bullets.length <= MAX) && !p.some(isEmpty));
assert.ok(!planSlides({ title: 'x' }).some(isEmpty));

// Markup becomes runs, never HTML.
assert.deepStrictEqual(runs('**H**_{2}O x^{2} *i* <b>'), [{ text: 'H', b: true }, { text: '2', sub: true }, { text: 'O x' }, { text: '2', sup: true }, { text: ' ' }, { text: 'i', i: true }, { text: ' <b>' }]);

// Site markup on lesson text: bold, powers, subscripts, italics, and the complex-conjugate stars that must stay as they are.
assert.deepStrictEqual(runs('**Key** idea'), [{ text: 'Key', b: true }, { text: ' idea' }]);
assert.deepStrictEqual(runs('x^{2} + 1'), [{ text: 'x' }, { text: '2', sup: true }, { text: ' + 1' }]);
assert.deepStrictEqual(runs('H_{2}O'), [{ text: 'H' }, { text: '2', sub: true }, { text: 'O' }]);
assert.deepStrictEqual(runs('Write *seventy-three* in numerals'), [{ text: 'Write ' }, { text: 'seventy-three', i: true }, { text: ' in numerals' }]);
assert.deepStrictEqual(runs('Find z* and zz*'), [{ text: 'Find z* and zz*' }], 'conjugate stars stay');
assert.deepStrictEqual(runs('z* = 2 + 5i; zz* = 29'), [{ text: 'z* = 2 + 5i; zz* = 29' }], 'conjugate stars stay');
// Line breaks are kept as "\n" in the text (the page shows them with white-space: pre-line).
assert.deepStrictEqual(runs('A) 1\nB) 2'), [{ text: 'A) 1\nB) 2' }]);

// Stars after a letter, digit, _ or ")" are not italics, and bold keeps sub and superscripts inside it.
const plain = s => runs(s).every(r => !r.i);
assert.ok(plain('z* = x − iy is the reflection of z in the real axis, so |z*| = |z| and arg z* = −arg z'), 'conjugate sentence stays plain');
assert.ok(plain('“Low fat*” in big letters. In small print: “*'), 'footnote stars stay plain');
assert.deepStrictEqual(runs('**activation energy (E_{a})**'), [{ text: 'activation energy (E', b: true }, { text: 'a', sub: true, b: true }, { text: ')', b: true }]);

// app.js TT.fmt (the public toolkit) must match runs() on the same sentences. Only its italics line is run.
const fs = require('fs');
const path = require('path');
const appSrc = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
const fmtLine = appSrc.split('\n').find(l => l.includes('TT.fmt = '));
assert.ok(fmtLine, 'TT.fmt is in app.js');
const TT = { esc: s => s };
new Function('TT', fmtLine + ';')(TT);
assert.ok(!/<i>/.test(TT.fmt('z* = x − iy, so |z*| = |z| and arg z* = −arg z')), 'TT.fmt keeps conjugate stars');
assert.ok(!/<i>/.test(TT.fmt('“Low fat*” in big letters. In small print: “*')), 'TT.fmt keeps footnote stars');
assert.strictEqual(TT.fmt('Write *seventy-three* in numerals'), 'Write <i>seventy-three</i> in numerals');

// Safari before 16.4 cannot parse a lookbehind, which would stop all of app.js from loading.
for (const f of ['app.js', 'tutor-app/slideDeck.ts']) {
  const t = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  assert.ok(!t.includes('(?<=') && !t.includes('(?<!'), f + ' must not use a lookbehind');
}

// Multiple choice: a matching question, and near misses that must not match.
const { mcqOf, bulletsOf } = require('../tutor-app/slideDeck.ts');
const mq = (extra = {}) => ({ q: 'What measures current?\nA. Voltmeter\nB. Ammeter\nC. Thermometer\nD. Balance', answer: 'B. Ammeter', ...extra });
assert.deepStrictEqual(mcqOf(mq()), { question: 'What measures current?', choices: ['Voltmeter', 'Ammeter', 'Thermometer', 'Balance'], correct: 1 });
assert.strictEqual(mcqOf({ q: 'Three options?\nA. x\nB. y\nC. z', answer: 'A. x' }), null, 'three options do not match');
assert.strictEqual(mcqOf(mq({ answer: 'Ammeter' })), null, 'answer with no letter does not match');
assert.strictEqual(mcqOf(mq({ answer: 'E. Ammeter' })), null, 'letter E is not an answer');
assert.strictEqual(mcqOf(mq({ q: 'A. Voltmeter\nB. Ammeter\nC. Thermometer\nD. Balance' })), null, 'no question text before the options');
assert.strictEqual(mcqOf({ q: 'Plain question?', answer: 'x' }), null);

// Bullets: "• " lines only; split at 4 bullets or about 330 characters.
assert.strictEqual(bulletsOf('Plain text'), null);
assert.strictEqual(bulletsOf('• one\nplain'), null, 'mixed text is not bullets');
const long = Array.from({ length: 9 }, (_, i) => '• ' + String(i).repeat(100));
const bl = topicSlides({ title: 'B', data: { learn: [{ h: 'Parts', p: long.join('\n'), svg: '<svg viewBox="0 0 10 10"></svg>' }, { h: 'Plain', p: 'Text here', svg: '<svg viewBox="0 0 10 10"></svg>' }] } });
const bulletSlides = bl.filter(x => x.kind === 'learn' && x.bullets);
assert.ok(bulletSlides.length >= 3, 'bullets split over slides');
assert.ok(bulletSlides.every(x => x.bullets.length <= 4 && (x.bullets.length === 1 || x.bullets.join('').length <= 330)), 'max 4 bullets and about 330 characters');
assert.equal(bulletSlides.reduce((n, x) => n + x.bullets.length, 0), 9, 'every bullet kept');
const picSlide = bl.findIndex(x => x.kind === 'learn' && x.title === 'Parts' && x.svg);
assert.ok(picSlide > 0 && !bl[picSlide].bullets, 'picture on its own slide after the bullets');
const plainCard = bl.find(x => x.title === 'Plain');
assert.ok(plainCard.body === 'Text here' && plainCard.svg, 'other learn cards unchanged');

// A topic with multiple choice: tools straight after learn, before examples; all the MCQs last, then Score; no answer slides.
const mcqTopic = { id: 'm', title: 'Circuits', data: {
  learn: [{ h: 'Parts', p: 'Cells and wires.' }],
  toolHow: { circuit: 'Build a circuit and watch the current.' },
  tools: ['circuit'], examples: [ex(1)],
  questions: [{ q: 'Plain?', answer: 'x', diff: 'easy' }, mq(), mq({ answer: 'D. Balance' }), mq({ answer: 'A. Voltmeter' })],
} };
const ms = topicSlides(mcqTopic, '', id => id.toUpperCase());
const idx = k => ms.findIndex(x => x.kind === k);
const tIdx = ms.findIndex(x => x.kind === 'tool'), eIdx = ms.findIndex(x => x.kind === 'example'), lIdx = ms.findIndex(x => x.kind === 'learn');
assert.ok(lIdx < tIdx && tIdx < eIdx, 'tools after learn, before examples');
assert.equal(ms[tIdx].body, 'Build a circuit and watch the current.', 'tool text from toolHow');
assert.deepStrictEqual(ms.slice(-4).map(x => x.kind), ['question', 'question', 'question', 'score']);
assert.ok(ms.slice(-4, -1).every(x => x.choices && x.choices.length === 4 && typeof x.correct === 'number'));
assert.equal(ms[ms.length - 4].notes, 'Answer: B');
assert.equal(ms.filter(x => x.kind === 'answer').length, 0, 'no answer slides when there is multiple choice');
assert.ok(!ms.some(x => x.kind === 'question' && !x.choices), 'the plain question is dropped in an MCQ topic');
assert.ok(!ms.some(isEmpty));

// A topic with no multiple choice keeps the same question slides as before.
const plainQs = s.filter(x => x.kind === 'question' || x.kind === 'answer');
assert.ok(plainQs.length === 12 && !s.some(x => x.choices || x.kind === 'score'), 'no MCQ slides without MCQs');

// Tools come before the examples in the existing topic too.
assert.ok(s.findIndex(x => x.kind === 'learn') < s.findIndex(x => x.kind === 'tool') && s.findIndex(x => x.kind === 'tool') < s.findIndex(x => x.kind === 'example'));

// toolLevel: a topic with toolLevel 3 passes 3 to its tool slide; one without passes nothing; junk values pass nothing.
const lv3 = topicSlides({ title: 'Levels', data: { tools: ['circuit'], toolLevel: 3 } }).find(x => x.kind === 'tool');
assert.strictEqual(lv3.toolLevel, 3, 'toolLevel 3 passes through');
const lvNone = topicSlides({ title: 'Levels', data: { tools: ['circuit'] } }).find(x => x.kind === 'tool');
assert.ok(!('toolLevel' in lvNone), 'no toolLevel passes nothing');
const lvJunk = topicSlides({ title: 'Levels', data: { tools: ['circuit'], toolLevel: 9 } }).find(x => x.kind === 'tool');
assert.ok(!('toolLevel' in lvJunk), 'toolLevel 9 passes nothing');
const lv4 = topicSlides({ title: 'Expert', data: { tools: ['moments'], toolLevel: 4 } }).find(x => x.kind === 'tool');
assert.strictEqual(lv4.toolLevel, 4, 'toolLevel 4 (Expert) passes through');

// toolQs: the topic's questions for a tool reach its tool slide; none means none. lessonQs gives back the box when there are no questions.
const qsData = [{ q: 'Which is right?', opts: ['A', 'B', 'C', 'D'], why: 'Because.' }];
const withQs = topicSlides({ title: 'Qs', data: { tools: ['circuit'], toolQs: { circuit: qsData } } }).find(x => x.kind === 'tool');
assert.strictEqual(withQs.toolQs, qsData, 'toolQs reaches the tool slide');
assert.ok(!('toolQs' in lvNone), 'no toolQs passes nothing');
require('../tools/geo-shared.js');
const qbox = {};
assert.strictEqual(globalThis.TT.lessonQs(qbox, 'circuit', undefined), qbox, 'no questions: box unchanged');
assert.strictEqual(globalThis.TT.lessonQs(qbox, 'circuit', []), qbox, 'empty questions: box unchanged');
// toolMissions: a lesson's Expert missions pass through in its order; a tool without them passes none.
const tm = topicSlides({ title: 'Missions', data: { tools: ['motion', 'circuit'], toolMissions: { motion: ['Lift', 'Stop'] } } }).filter(x => x.kind === 'tool');
assert.deepStrictEqual(tm[0].toolMissions, ['Lift', 'Stop'], 'the lesson order is kept');
assert.ok(!('toolMissions' in tm[1]), 'a tool with no missions passes none');
// SVG from a lesson is only drawn after it is parsed and cleaned; with no DOM (here) nothing is drawn.
assert.strictEqual(cleanSvg('<svg onload="alert(1)"></svg>'), '', 'no DOM: nothing is drawn');

// A multiple-choice question with a picture keeps the picture on its slide (the presenter and the PowerPoint export read it there).
{
  const svg = '<svg viewBox="0 0 10 10"><rect width="5" height="5"/></svg>';
  const topic = { id: 'angles', title: 'Angles', data: { questions: [{ q: 'Which is acute?\nA. 90\nB. 45\nC. 180\nD. 270', answer: 'B. 45', svg }] } };
  const mcq = topicSlides(topic, 'Maths', (id) => id).filter((s) => s.kind === 'question' && s.choices);
  assert.strictEqual(mcq.length, 1, 'one multiple-choice slide');
  assert.strictEqual(mcq[0].svg, svg, 'the multiple-choice slide keeps its picture');
  assert.strictEqual(mcq[0].choices.length, 4, 'four choices');
  assert.strictEqual(mcq[0].correct, 1, 'the answer is kept on the presenter slide, not the shared copy');
}
{ // numbered steps stay in order on one slide; other text stays as it is
  const [, a, b] = topicSlides({ title: 'T', data: { learn: [{ h: 'Why?', p: '1. Hot.\n2. It bends.\n3. Off.' }, { h: 'Text', p: '1. only one' }] } });
  assert.deepStrictEqual([a.bullets, a.numbered, b.body, b.bullets], [['Hot.', 'It bends.', 'Off.'], true, '1. only one', undefined]);
}
console.log('slide picture checks ok');
