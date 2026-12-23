// Checks for saved drawings and shared links: the token, the ended link, another tutor's lesson refused, and notes
// never in the shared copy. The rules are pure (convex/shareRules.ts, convex/shareRules.ts); the Convex functions call them.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { newToken, linkState, canOpenLesson, cleanSlides, LINK_MS, LINKS_PER_DAY, SHARE_SLIDES } = require('../convex/shareRules.ts');
const { drawingsProblem, cleanDrawings, STROKE_KINDS } = require('../convex/shareRules.ts');
const { COLOURS, LIGHTS } = require('../tutor-app/slideDraw.ts');

const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

// Token: random, made on the server, at least 128 bits, and URL-safe.
const tokens = Array.from({ length: 200 }, () => newToken());
assert.strictEqual(new Set(tokens).size, tokens.length, 'tokens do not repeat');
for (const t of tokens) {
  assert.ok(/^[A-Za-z0-9_-]+$/.test(t), 'token is URL-safe');
  assert.ok(Buffer.from(t.replace(/-/g, '+').replace(/_/g, '/'), 'base64').length >= 16, 'token holds at least 128 bits');
}
assert.ok(tokens[0].length >= 27, 'token is long enough to guess-proof');

// Ended link: live until 30 days, then ended; turned off ends it at once.
const made = 1_000_000;
assert.strictEqual(LINK_MS, 30 * 24 * 60 * 60 * 1000, 'links last 30 days');
assert.strictEqual(linkState({ expiresAt: made + LINK_MS }, made + LINK_MS - 1), 'live', 'live just before 30 days');
assert.strictEqual(linkState({ expiresAt: made + LINK_MS }, made + LINK_MS), 'ended', 'ended at 30 days');
assert.strictEqual(linkState({ expiresAt: made + LINK_MS, endedAt: made + 5 }, made + 6), 'ended', 'turned off means ended');
assert.strictEqual(LINKS_PER_DAY, 30, 'links per tutor per day');

// Another tutor's lesson is refused; their own or a granted one is allowed; the owner can open any.
const tutorA = 'tA', tutorB = 'tB';
assert.strictEqual(canOpenLesson({ id: tutorB, role: 'tutor' }, { kind: 'plan', tutorId: tutorA, granted: false }), false, "another tutor's plan is refused");
assert.strictEqual(canOpenLesson({ id: tutorA, role: 'tutor' }, { kind: 'plan', tutorId: tutorA, granted: false }), true, 'own plan is allowed');
assert.strictEqual(canOpenLesson({ id: tutorB, role: 'tutor' }, { kind: 'plan', tutorId: tutorA, granted: true }), true, 'a plan shared with the tutor is allowed');
assert.strictEqual(canOpenLesson({ id: tutorB, role: 'tutor' }, { kind: 'topic', granted: false }), false, 'a topic from a course not shared with the tutor is refused');
assert.strictEqual(canOpenLesson({ id: tutorB, role: 'tutor' }, { kind: 'topic', granted: true }), true, 'a topic in a shared course is allowed');
assert.strictEqual(canOpenLesson({ id: 'o', role: 'owner' }, { kind: 'topic', granted: false }), true, 'owner may open any lesson');
assert.strictEqual(canOpenLesson({ id: 's', role: 'student' }, { kind: 'topic', granted: true }), false, 'a student cannot share');

// Notes never reach the shared copy: a deck full of notes, answers and tutor details comes out without them.
const SECRET = 'SECRET-NOTE-7731';
const deck = [
  { kind: 'title', title: 'Fractions', sub: 'Sec 1', notes: 'Goals: ' + SECRET, tutorName: 'Ms Khoo', email: 'x@example.com' },
  { kind: 'question', title: 'Q1', question: '1 + 1 = ?', answer: 'The answer is ' + SECRET, choices: ['1', '2', '3', '4'], correct: 1, notes: SECRET },
  { kind: 'answer', title: 'Answer', answer: 'shown on purpose', answers: ['one mark'], notes: SECRET },
  { kind: 'tool', title: 'Try it: Fraction bars', tool: 'fractions', body: 'Plan: ' + SECRET, toolQs: [{ q: SECRET }], toolLevel: 2 },
  { kind: 'learn', title: 'Step', body: 'Hello', studentName: 'Raevyn', homework: SECRET, svg: '<svg viewBox="0 0 10 10"><script>alert(1)</script></svg>' },
];
const out = cleanSlides(deck);
assert.ok(out.slides, 'the deck is accepted');
const text = JSON.stringify(out.slides);
assert.ok(!text.includes(SECRET), 'no notes, hidden answers, plan text or homework in the shared copy');
assert.ok(!/Khoo|x@example|Raevyn/.test(text), 'no tutor or student names in the shared copy');
assert.ok(!text.includes('"notes"') && !text.includes('"correct"') && !text.includes('"tool":'), 'notes, correct and tool ids are dropped');
assert.ok(text.includes('shown on purpose'), 'an answer slide keeps its answer (it is shown on the slide)');
assert.ok(!out.slides[1].answer, 'a question keeps its answer back');
assert.ok(!String(out.slides[4].svg ?? '').includes('script'), 'the script element is dropped from the picture');
assert.deepStrictEqual(out.slides[3], { kind: 'tool', title: 'Try it: Fraction bars' }, 'a tool slide shows its name only');
assert.deepStrictEqual(out.slides[1].choices, ['1', '2', '3', '4'], 'choices are kept');

// The server refuses what the shared copy cannot hold.
assert.ok(cleanSlides([]).problem, 'no slides refused');
assert.ok(cleanSlides(Array.from({ length: SHARE_SLIDES + 1 }, () => ({ kind: 'learn', title: 'x' }))).problem, 'too many slides refused');
assert.ok(cleanSlides([{ kind: 'score', title: 'x' }]).problem, 'an unknown kind refused (score is never shared)');
assert.ok(cleanSlides([{ kind: 'learn', title: 'x', choices: ['a'] }]).slides[0].choices === undefined, 'a wrong choice list is not kept');

// Drawings: the shape and colours are checked; each point must be a finite number near the slide.
const ok = [{ n: 0, strokes: [{ k: 'pen', c: '#16181f', p: [[0.1, 0.2], [0.3, 0.4]] }] }];
assert.strictEqual(drawingsProblem(ok), null, 'a good drawing is accepted');
assert.strictEqual(drawingsProblem([{ n: 0, strokes: [{ k: 'pen', c: '#ff0000', p: [[0.1, 0.2]] }] }]) !== null, true, 'a colour off the list is refused');
assert.strictEqual(drawingsProblem([{ n: 0, strokes: [{ k: 'pen', c: '#16181f', p: [[NaN, 0.2]] }] }]) !== null, true, 'a NaN point is refused');
assert.strictEqual(drawingsProblem([{ n: 0, strokes: [{ k: 'script', c: '#16181f', p: [[0.1, 0.2]] }] }]) !== null, true, 'an unknown stroke kind is refused');
assert.strictEqual(drawingsProblem([{ n: 999, strokes: [] }]) !== null, true, 'a slide number out of range is refused');
assert.strictEqual(drawingsProblem([{ n: 0, strokes: [{ k: 'pen', c: '#16181f', p: [[0.1, 0.2]] }] }, { n: 0, strokes: [] }]) !== null, true, 'a slide repeated is refused');
assert.strictEqual(drawingsProblem([{ n: 0, strokes: Array.from({ length: 401 }, () => ({ k: 'pen', c: '#16181f', p: [[0, 0]] })) }]) !== null, true, 'too many lines refused');
const cleaned = cleanDrawings([{ n: 2, strokes: [{ k: 'pen', c: '#16181f', p: [[0.5, 0.5]], extra: SECRET }] }, { n: 3, strokes: [] }]);
assert.deepStrictEqual(cleaned, [{ n: 2, strokes: [{ k: 'pen', c: '#16181f', p: [[0.5, 0.5]] }] }], 'extra fields and empty slides are dropped');
assert.ok(!JSON.stringify(cleaned).includes(SECRET), 'drawings carry no extra data');

// The colour and stroke lists match the page's lists.
const DR = read('convex/shareRules.ts');
for (const [c] of [...COLOURS, ...LIGHTS]) assert.ok(c === 'ink' || DR.includes(`"${c}"`), `drawRules knows colour ${c}`);
for (const k of ['pen', 'dots', 'line', 'dline', 'arrow', 'hl', 'erase']) assert.ok(STROKE_KINDS.includes(k), `kind ${k}`);

// Wiring: the Convex functions use the checks, the shared page is noindex and has no sign-in, and Send link is for topics only.
const L = read('convex/lessons.ts');
assert.ok(/canOpenLesson\(\{ id: me\._id/.test(L) && L.includes('That lesson was not shared with you'), 'saving and sharing check access');
assert.ok(/export const viewLink = query\(/.test(L) && /cleanSlides\(row\.slides\)/.test(L), 'the shared copy is cleaned again when read');
assert.ok(/export const createLink = mutation\(/.test(L) && /if \(recent\.filter\(\(r\) => r\.createdAt > now - DAY_MS\)\.length >= LINKS_PER_DAY\)/.test(L), 'links are capped per tutor per day');
assert.ok(/const token = newToken\(\)/.test(L) && !/Date\.now\(\)\.toString\(\)/.test(L), 'token comes from the server');
const SH = read('tutor-app/SharedSlides.tsx');
assert.ok(/content = "noindex"/.test(SH), 'shared page is noindex');
assert.ok(/This link has ended\. Ask your tutor for a new one\./.test(SH), 'ended link message');
const SL = read('tutor-app/Slides.tsx');
assert.ok(/const canShare = !readOnly && source\?\.kind === "topic";/.test(SL), 'Send link only for topics (plans are never shared)');
assert.ok(/const canDraw = !toolHere && !grid && !readOnly;/.test(SL), 'shared view cannot draw');
const APP = read('tutor-app/App.tsx');
assert.ok(/hash\.startsWith\("#share\/"\)/.test(APP), 'the link route opens before sign-in');
assert.ok(!/notes/.test(read('convex/shareRules.ts').slice(read('convex/shareRules.ts').indexOf('export function cleanSlides'))), 'the clean-up never keeps notes');

// Schema: the two tables are new and optional; the questions table is not touched.
const SCH = read('convex/schema.ts');
assert.ok(/slideDrawings: defineTable/.test(SCH) && /sharedLinks: defineTable/.test(SCH), 'the two new tables exist');
assert.ok(/questions: defineTable\(\{[\s\S]*?source: v\.union/.test(SCH), 'the questions table is still there');

// Pictures: an allowlist parser (convex/svgAllow.ts). Each attack must be refused or stripped.
const { keepSvg } = require('../convex/shareRules.ts');
const { pickSlides, toolNamesFor } = require('../convex/shareRules.ts');
// The old blocklist, kept here only to show it let these through.
const oldBlocklist = x => x.trim().startsWith('<svg') && !/<script|<foreignObject|<iframe|<object|<embed|<image|on[a-z]+\s*=|href/i.test(x);
const attacks = {
  onload: '<svg/onload=alert(1)><rect/></svg>',
  xlinkHref: '<svg viewBox="0 0 1 1"><a xlink:href="javascript:alert(1)"><rect/></a></svg>',
  entityLink: '<svg viewBox="0 0 1 1"><a href="&#106;avascript:alert(1)"><text>x</text></a></svg>',
  secondElement: '<svg viewBox="0 0 1 1"><rect/></svg><rect/>',
  styleUrl: '<svg viewBox="0 0 1 1"><style>rect{fill:url(http://x.example/a)}</style><rect/></svg>',
  setHref: '<svg viewBox="0 0 1 1"><set attributeName="href" to="javascript:alert(1)"/></svg>',
};
// The old check accepted the ones it could not see (the blocklist missed them); the new one refuses or strips all of them.
// (The old blocklist already refused <svg/onload=... because of its onload= pattern, so that case is not a failure of the old code.)
assert.ok(oldBlocklist(attacks.secondElement), 'old code let a second element through');
assert.ok(oldBlocklist(attacks.styleUrl), 'old code let a style url through');
for (const [name, markup] of Object.entries(attacks)) {
  const out = keepSvg(markup);
  if (out !== null) {
    assert.ok(!/javascript|href|url\(|onload|<style|<set|<a[ >]|alert/i.test(out), name + ' stripped');
  }
}
assert.strictEqual(keepSvg(attacks.onload), null, '<svg/onload> refused');
assert.strictEqual(keepSvg(attacks.secondElement), null, 'a second element after </svg> refused');
assert.strictEqual(keepSvg(attacks.entityLink).includes('href'), false, 'a link with entities is stripped');
// A lesson picture keeps its drawing parts, its text (escaped) and its checked attributes.
const pic = '<svg viewBox="0 0 100 50" xmlns="http://www.w3.org/2000/svg"><rect x="1" y="2" width="10" height="5" fill="none" stroke="currentColor" stroke-width="2"/><text x="5" y="20" font-size="12" onclick="x()">P(Z < 1) &amp; more</text><g transform="translate(3 4)"><circle cx="5" cy="5" r="2"/></g></svg>';
const kept = keepSvg(pic);
assert.ok(kept && kept.startsWith('<svg viewBox="0 0 100 50"'), 'the root keeps its viewBox');
assert.ok(/<rect x="1" y="2" width="10" height="5" fill="none" stroke="currentColor" stroke-width="2"\/>/.test(kept), 'shapes keep their checked attributes');
assert.ok(kept.includes('P(Z &lt; 1) &amp; more'), 'text is kept and escaped');
assert.ok(!kept.includes('onclick'), 'an unknown attribute is dropped');
assert.ok(kept.includes('<g transform="translate(3 4)"><circle'), 'groups and transforms are kept');
assert.strictEqual(keepSvg('<html><svg viewBox="0 0 1 1"></svg></html>'), null, 'not a bare svg refused');
assert.strictEqual(keepSvg('<svg width="1"><rect/></svg>'), null, 'a picture needs a viewBox');
assert.strictEqual(keepSvg('<svg viewBox="0 0 1 1"><rect fill="url(#x)"/></svg>'), '<svg viewBox="0 0 1 1"><rect/></svg>', 'url() paint is dropped');
assert.strictEqual(keepSvg('<svg viewBox="0 0 1 1"><rect fill="red" stroke="&#x3C;b&#x3E;"/></svg>'), '<svg viewBox="0 0 1 1"><rect fill="red"/></svg>', 'a bad colour value is dropped');
assert.strictEqual(keepSvg('<svg viewBox="0 0 1 1"><rect/>&bogus;</svg>'), null, 'an unknown entity refused');
assert.strictEqual(keepSvg(12), null, 'a non-text picture refused');
assert.strictEqual(keepSvg('x'.repeat(4501)), null, 'a picture over the size limit refused');

// Browser input: the page sends ids and numbers. Slide numbers must be in range; tool names must be plain short text.
assert.deepStrictEqual(pickSlides(undefined, 3), [0, 1, 2], 'all slides by default');
assert.deepStrictEqual(pickSlides([2, 0, 2], 3), [0, 2], 'numbers are sorted and unique');
assert.strictEqual(pickSlides([5], 3), null, 'a slide number out of range is refused');
assert.strictEqual(pickSlides([], 3), null, 'no slides refused');
assert.deepStrictEqual(toolNamesFor({ fr: 'Fraction bars', x: '<img src=x>' }, ['fr', 'x']), { fr: 'Fraction bars' }, 'only plain tool names are kept');
assert.deepStrictEqual(toolNamesFor({ other: 'Not listed' }, ['fr']), {}, 'a name for a tool the topic does not list is ignored');

// The Convex side: the browser cannot send slide text, and the server builds the copy from the database.
const LES = read('convex/lessons.ts');
const create = LES.slice(LES.indexOf('export const createLink'), LES.indexOf('// The tutor\'s own links'));
const argsBlock = create.slice(0, create.indexOf('handler'));
assert.ok(!/slides/.test(argsBlock), 'createLink takes no slide text from the page');
assert.ok(/ctx\.db\.query\("topics"\)/.test(create) && /topicSlides\(/.test(create), 'the copy is built from the stored topic');
assert.ok(/buildShare\(built/.test(create), 'the copy is made by buildShare, which applies the allowlist');
assert.ok(/\bslides\b\s*:/.test(create) === true, 'the stored copy is what was built');
assert.ok(/keepSvg\(s\.svg\)/.test(read('convex/shareRules.ts')), 'pictures pass the allowlist in cleanSlides');
const SLD = read('tutor-app/Slides.tsx');
const call = SLD.slice(SLD.indexOf('await createLink({'), SLD.indexOf('});', SLD.indexOf('await createLink({')));
assert.ok(call.includes('include: slides.map') && !/\btitle:|\bslides:/.test(call), 'the page sends ids, numbers and drawings only');

console.log('shares checks ok');

// The shared copy: score slides are left out, drawings follow their slides, and the size is checked in UTF-8 bytes.
const { buildShare } = require('../convex/shareRules.ts');
const { ROW_BYTES } = require('../convex/shareRules.ts');
const { topicSlides: buildTopic, mcqOf: mcqFrom } = require('../tutor-app/slideDeck.ts');
{
  const built = [
    { kind: 'learn', title: 'One', body: 'a' },
    { kind: 'learn', title: 'Two', body: 'b' },
    { kind: 'score', title: 'Score' },
    { kind: 'learn', title: 'Three', body: 'c' },
  ];
  const drawings = [
    { n: 0, strokes: [{ k: 'pen', c: 'ink', p: [[0.1, 0.1], [0.2, 0.2]] }] },
    { n: 1, strokes: [{ k: 'pen', c: 'ink', p: [[0.3, 0.3]] }] },
    { n: 3, strokes: [{ k: 'pen', c: 'ink', p: [[0.4, 0.4]] }] },
  ];
  const out = buildShare(built, [0, 1, 2, 3], drawings);
  assert.ok(!out.problem, 'a share with a score slide is accepted');
  assert.deepStrictEqual(out.slides.map((s) => s.kind), ['learn', 'learn', 'learn'], 'score slides are left out');
  assert.deepStrictEqual(out.drawings.map((d) => d.n), [0, 1, 2], 'drawings follow their slides to the new numbers');
  const skipped = buildShare(built, [0, 3], drawings);
  assert.deepStrictEqual(skipped.slides.map((s) => s.title), ['One', 'Three'], 'only the chosen slides are kept');
  assert.deepStrictEqual(skipped.drawings.map((d) => d.n), [0, 1], 'drawings of a left-out slide are dropped and the rest renumbered');
  assert.strictEqual(buildShare(built, [9], []).problem, 'Choose slides to share.', 'a slide number out of range is refused');
}
{
  // A row over the limit is refused in plain words: 150 slides of 3000 accented characters is about 900,000 bytes.
  const big = Array.from({ length: 150 }, (_, i) => ({ kind: 'learn', title: 'T' + i, body: 'é'.repeat(3000) }));
  const r = buildShare(big, undefined, []);
  assert.ok(r.problem && /too big to share/.test(r.problem), 'a shared row over the byte limit is refused');
  assert.ok(ROW_BYTES < 1048576, 'the limit is under the 1 MiB row size');
  // Drawings over the limit: 50 strokes of 2000 points is 100,000 points, about 4 MB as text.
  const pts = Array.from({ length: 2000 }, () => [0.123456789012345, 0.678901234567891]);
  const heavy = [{ n: 0, strokes: Array.from({ length: 50 }, () => ({ k: 'pen', c: 'ink', p: pts })) }];
  assert.ok(drawingsProblem(heavy) && /too big/.test(drawingsProblem(heavy)), 'drawings over the byte limit are refused for saving');
}
{
  // A multiple-choice topic: the score slide is dropped, the picture is kept, and the answer is not in the shared copy.
  const svg = '<svg viewBox="0 0 10 10"><rect width="5" height="5"/></svg>';
  const topic = { id: 'mc', title: 'MC', data: { questions: [{ q: 'Pick one?\nA. 1\nB. 2\nC. 3\nD. 4', answer: 'C. 3', svg }] } };
  const slides = buildTopic(topic, '', (id) => id);
  assert.ok(slides.some((s) => s.kind === 'score'), 'a multiple-choice topic ends with a score slide');
  const out = buildShare(slides, undefined, []);
  assert.ok(!out.problem, 'the score slide does not make the share fail: ' + out.problem);
  const q = out.slides.find((s) => s.choices);
  assert.strictEqual(q.svg, svg, 'the shared multiple-choice slide keeps its picture');
  assert.ok(!('correct' in q) && !('notes' in q), 'the shared multiple-choice slide has no correct answer or notes');
}
{
  // Every topic of the Sec 2 site file: its real presenter slides must pass the shared copy, and every picture in the first 20 questions stays.
  const fs = require('fs');
  const path = require('path');
  const file = path.join(__dirname, '..', '..', 'tuition-content', 'lesson-prep', 'sec2-science', 'site', 'topics.jsonl');
  if (!fs.existsSync(file)) {
    console.log('topics.jsonl not found at ' + file + ': the all-topics check was skipped');
  } else {
    const rows = fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
    const refused = [];
    let pics = 0;
    for (const r of rows) {
      const built = buildTopic({ id: r.topicId, title: r.title, data: r.data }, '', (id) => id);
      const out = buildShare(built, undefined, []);
      if (out.problem) refused.push(r.courseKey + '/' + r.topicId + ': ' + out.problem);
      const qs = Array.isArray(r.data && r.data.questions) ? r.data.questions : [];
      const mcqs = qs.map(mcqFrom).filter(Boolean).slice(0, 20);
      for (const m of mcqs) if (m.svg) {
        pics++;
        assert.ok(built.some((s) => s.kind === 'question' && s.question === m.question && s.svg === m.svg), 'picture kept on ' + r.topicId);
      }
    }
    assert.deepStrictEqual(refused.slice(0, 5), [], 'no topic is refused by the shared copy (' + refused.length + ' refused)');
    console.log('all ' + rows.length + ' topics pass the shared copy; ' + pics + ' multiple-choice pictures kept');
  }
}

// Arrowheads: a marker kept with the line it points with; a marker reference to nothing, or a url() of any other kind, is dropped.
{
  const arrow = '<svg viewBox="0 0 10 10"><defs><marker id="ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs><line x1="0" y1="5" x2="10" y2="5" stroke="black" marker-end="url(#ah)"/></svg>';
  const k = keepSvg(arrow);
  assert.ok(k && k.includes('marker-end="url(#ah)"') && k.includes('<marker id="ah"'), 'an arrowhead keeps its marker and reference');
  assert.ok(!keepSvg(arrow.replace('url(#ah)', 'url(#nope)')).includes('marker-end'), 'a reference to a marker that is not there is dropped');
  assert.ok(!keepSvg(arrow.replace('url(#ah)', 'url(http://x.example/a)')).includes('marker-end'), 'a url() of any other kind is dropped');
  const noMarker = keepSvg(arrow.replace('<marker id="ah"', '<g id="ah"').replace('</marker>', '</g>'));
  assert.ok(!noMarker.includes('id="ah"') && !noMarker.includes('marker-end'), 'an id is kept on a marker only');
}

// Every lesson picture in the Sec 2 site file: none refused, and the same elements and the same text after the allowlist.
{
  const file = path.join(__dirname, '..', '..', 'tuition-content', 'lesson-prep', 'sec2-science', 'site', 'topics.jsonl');
  if (!fs.existsSync(file)) {
    console.log('topics.jsonl not found at ' + file + ': the lesson-picture check was skipped');
  } else {
    const rows = fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
    const pics = [];
    const walk = (x) => {
      if (typeof x === 'string') { if (x.trim().startsWith('<svg')) pics.push(x); }
      else if (Array.isArray(x)) x.forEach(walk);
      else if (x && typeof x === 'object') Object.values(x).forEach(walk);
    };
    rows.forEach((r) => walk(r.data));
    const unescape = (t) => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
    const elements = (t) => (t.match(/<[A-Za-z][\w:-]*/g) || []).length;
    const textOf = (t) => unescape((t.match(/>([^<]*)/g) || []).map((x) => x.slice(1)).join('')).replace(/\s+/g, '');
    const bad = [];
    for (const p of pics) {
      const out = keepSvg(p);
      if (out === null) { bad.push('refused: ' + p.slice(0, 80)); continue; }
      const src = p.replace(/<style\b[\s\S]*?<\/style\s*>/g, '');
      if (elements(out) !== elements(src)) bad.push('elements ' + elements(src) + ' -> ' + elements(out) + ': ' + p.slice(0, 80));
      else if (textOf(out) !== textOf(src)) bad.push('text changed: ' + p.slice(0, 80));
    }
    assert.deepStrictEqual(bad.slice(0, 5), [], pics.length + ' lesson pictures, ' + bad.length + ' changed or refused');
    console.log('all ' + pics.length + ' lesson pictures keep their elements and text');
  }
}

// <style>: simple tag and class rules become attributes (a class rule over the element's own attribute); anything else is ignored.
{
  const pic = '<svg viewBox="0 0 100 50"><style>.big{font-size:20px;fill:url(http://x.example/a)} text{font-weight:bold} rect > g{fill:red} p{font-size:3px}</style><text class="big" font-size="8" fill="#000">Hi</text><text>Plain</text></svg>';
  const k = keepSvg(pic);
  assert.ok(k, 'a picture with a style block is kept');
  assert.ok(k.includes('font-size="20px"') && !k.includes('font-size="8"'), 'a class rule goes over the element\'s own font-size');
  assert.ok(k.includes('font-weight="bold"'), 'a tag rule sets the bold weight');
  assert.ok(!k.includes('url(') && !k.includes('<style') && !k.includes('fill="red"') && !k.includes('font-size="3px"'), 'url(), unsupported selectors and unknown rules are ignored');
}

// Gradients: stops and the fill that uses a gradient of this picture are kept; a fill url of a missing id is dropped.
{
  const grad = '<svg viewBox="0 0 10 10"><defs><linearGradient id="g1" x1="0" x2="1" y1="0" y2="0"><stop offset="0%" stop-color="red"/><stop offset="100%" stop-color="blue" stop-opacity="0.5"/></linearGradient></defs><rect width="10" height="10" fill="url(#g1)"/></svg>';
  const kg = keepSvg(grad);
  assert.ok(kg && kg.includes('fill="url(#g1)"') && kg.includes('<stop offset="0%"'), 'a gradient keeps its stops and the fill that uses it');
  assert.ok(!keepSvg(grad.replace('url(#g1)', 'url(#nope)')).includes('fill="url'), 'a fill url of a missing id is dropped');
}
console.log('style and gradient checks ok');

// The shared page: its own slide styles, no Notes button, the link row's Hide link, and no Dark mode button over the slides.
{
  const shared = read('tutor-app/SharedSlides.tsx');
  assert.ok(/home-room\.css\?inline/.test(shared), 'the shared page loads the slide styles');
  assert.ok(/readOnly \? null : <button type="button" aria-pressed=\{notes\} onClick=\{\(\) => setNotes/.test(read('tutor-app/Slides.tsx')), 'no Notes button on the read-only copy');
  assert.ok(read('tutor-app/Slides.tsx').includes('>Hide link</button>'), 'the link row says Hide link');
  assert.ok(read('tutor-app/main.tsx').includes('if (!location.hash.startsWith("#share/"))'), 'no Dark mode button on the shared page');
}
console.log('shared page checks ok');
