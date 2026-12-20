// Checks for homework drawings: lesson questions keep their svg when it is a real drawing, and the student's
// homework query sends it along with the question, but never the working or an answer before it is due to show.
// The Convex modules are bundled with esbuild (already a dependency) and run against a small fake database.
const assert = require('assert');
const path = require('path');
const esbuild = require('esbuild');

function load(file) {
  const r = esbuild.buildSync({ entryPoints: [path.join(__dirname, '..', 'convex', file)], bundle: true, platform: 'node', format: 'cjs', write: false, logLevel: 'silent' });
  const m = { exports: {} };
  new Function('module', 'exports', 'require', r.outputFiles[0].text)(m, m.exports, require);
  return m.exports;
}
const { lessonToSetQuestion } = load('topicSets.ts');
const { myAssignments } = load('assignments.ts');

const SVG = '<svg viewBox="0 0 10 10"><rect width="5" height="5"/></svg>';
const lesson = (data) => ({ q: 'x', data: { q: 'Use the graph above.', answer: '4', marks: 2, steps: [['Read the graph', 1]], ...data }, courseKey: 'p3-maths', topicId: 'bar-graphs', diff: 'easy' });

// A lesson question with a drawing keeps it; without one there is no svg field; a non-drawing string is left out.
const withSvg = lessonToSetQuestion(lesson({ svg: SVG }));
assert.strictEqual(withSvg.svg, SVG);
assert.strictEqual(withSvg.q, 'Use the graph above.');
assert.ok(!('svg' in lessonToSetQuestion(lesson({}))), 'no svg field without a drawing');
assert.ok(!('svg' in lessonToSetQuestion(lesson({ svg: 'not a drawing' }))), 'a string that is not an svg is left out');

// A fake database with just the tables the student query reads.
function fakeCtx(tables) {
  const rows = (t) => tables[t] || [];
  const find = (t, id) => rows(t).find((r) => r._id === id) || null;
  const db = {
    query(t) {
      const conds = [];
      const run = () => rows(t).filter((r) => conds.every(([f, v]) => r[f] === v));
      const q = { withIndex(_name, fn) { const b = { eq(f, v) { conds.push([f, v]); return b; } }; fn(b); return q; }, unique() { return run()[0] ?? null; }, collect() { return run(); } };
      return q;
    },
    get(id) { for (const t of Object.keys(tables)) { const r = find(t, id); if (r) return r; } return null; },
  };
  return { db };
}
const base = () => ({
  studentSessions: [{ _id: 'sess1', token: 'tok', studentId: 'stu1', expiresAt: Date.now() + 60000 }],
  students: [{ _id: 'stu1', tutorId: 'tut1', displayName: 'Ann', username: 'ann' }],
  assignments: [{ _id: 'asg1', quizId: 'quiz1', studentId: 'stu1', reveal: 'instant' }],
  quizzes: [{ _id: 'quiz1', title: 'Homework', kind: 'homework', questions: [
    { q: 'Use the graph above.', answer: '4', marks: 2, working: 'Read the bar', svg: SVG },
    { q: 'Plain question', answer: 'yes', marks: 1, working: 'Think' },
    { q: 'Old drawing text', answer: 'no', marks: 1, working: 'x', svg: 'nope' },
  ] }],
  submissions: [],
});
const student = (tables) => myAssignments._handler(fakeCtx(tables), { token: 'tok' });

(async () => {
  // Before the set is handed in: the drawing is sent, the answer and working are not, and nothing extra is.
  const todo = await student(base());
  const qs = todo[0].questions;
  assert.strictEqual(qs[0].svg, SVG, 'drawing is sent to the student');
  assert.ok(!('svg' in qs[1]), 'no svg field when the question has none');
  assert.ok(!('svg' in qs[2]), 'an svg that is not a drawing is not sent');
  for (const x of qs) {
    assert.strictEqual(x.correct, null, 'no answer before hand-in');
    assert.ok(!('working' in x), 'working is never sent to students');
    assert.ok(!('answer' in x), 'the stored answer field is not sent');
  }
  // After a reveal, the correct answer may show, but working is still not sent.
  const tables = base();
  tables.submissions.push({ _id: 'sub1', assignmentId: 'asg1', answers: ['4', 'no', ''], score: 2, total: 4, reviewed: false, submittedAt: 1 });
  const done = (await student(tables))[0];
  assert.strictEqual(done.questions[0].correct, '4');
  assert.ok(done.questions.every((x) => !('working' in x)), 'working stays hidden after hand-in too');
  // Old sets (no svg at all) still open normally.
  const old = base();
  old.quizzes[0].questions = old.quizzes[0].questions.map(({ svg, ...rest }) => rest);
  const oldOut = await student(old);
  assert.strictEqual(oldOut[0].questions.length, 3);
  assert.ok(oldOut[0].questions.every((x) => !('svg' in x)));
  console.log('convex svg ok');
})().catch((e) => { console.error(e); process.exit(1); });
