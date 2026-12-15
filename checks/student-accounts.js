// Checks the student sign-in limit and that removing a student removes their data: node checks/student-accounts.js
const assert = require('assert'), path = require('path');
let esbuild; try { esbuild = require('esbuild'); } catch { console.log('student accounts skipped (run npm install first)'); return; }
const out = esbuild.buildSync({ entryPoints: [path.join(__dirname, '../convex/students.ts')], bundle: true, platform: 'node', format: 'cjs', write: false }).outputFiles[0].text;
const m = { exports: {} }; new Function('module', 'exports', 'require', out)(m, m.exports, require);
const S = m.exports;
// A tiny stand-in for the Convex database: tables of rows, and index lookups as plain equality.
const fake = tables => {
  const all = () => Object.values(tables).flat();
  return { db: {
    get: async id => all().find(r => r._id === id) ?? null,
    patch: async (id, p) => { Object.assign(all().find(r => r._id === id), p); },
    insert: async (t, r) => { const _id = t + tables[t].length + 'n'; tables[t].push({ _id, ...r }); return _id; },
    delete: async id => { for (const t in tables) tables[t] = tables[t].filter(r => r._id !== id); },
    query: t => ({ withIndex: (_, f) => {
      const eqs = [], q = { eq: (k, v) => { eqs.push([k, v]); return q; } }; f(q);
      const rows = () => tables[t].filter(r => eqs.every(([k, v]) => r[k] === v));
      return { unique: async () => rows()[0] ?? null, first: async () => rows()[0] ?? null, collect: async () => rows() };
    } })
  } };
};
(async () => {
  const t = { students: [{ _id: 's1', username: 'amy', passwordHash: 'h' }], studentSessions: [] }, ctx = fake(t), real = Date.now;
  const go = u => S.startSignIn._handler(ctx, { username: u });
  assert.equal(await go('nobody'), null);
  for (let i = 0; i < 10; i++) assert.ok(await go('amy'), 'try ' + (i + 1));
  assert.equal(await go('amy'), null, '11th try is refused');
  Date.now = () => real() + 14 * 60_000; assert.equal(await go('amy'), null, 'still refused after 14 minutes');
  Date.now = () => real() + 16 * 60_000; assert.ok(await go('amy'), 'allowed after 15 minutes'); Date.now = real;
  await S.createSession._handler(ctx, { studentId: 's1', token: 'x' });
  assert.equal(t.students[0].tries, undefined, 'a good sign-in clears the count');

  const d = {
    users: [{ _id: 'u1', role: 'tutor' }],
    students: [{ _id: 's1', tutorId: 'u1' }, { _id: 's2', tutorId: 'u1' }],
    studentSessions: [{ _id: 'x1', studentId: 's1' }, { _id: 'x2', studentId: 's2' }],
    quizzes: [{ _id: 'q1', settings: {} }, { _id: 'q2', settings: { source: 'mistakes', studentId: 's1' } }],
    assignments: [{ _id: 'a1', studentId: 's1', quizId: 'q1' }, { _id: 'a2', studentId: 's1', quizId: 'q2' }, { _id: 'a3', studentId: 's2', quizId: 'q1' }],
    submissions: [{ _id: 'b1', assignmentId: 'a1' }, { _id: 'b3', assignmentId: 'a3' }]
  };
  const c = { ...fake(d), auth: { getUserIdentity: async () => ({ subject: 'sess' }) }, runQuery: async () => ({ userId: 'u1' }) };
  await S.deleteStudent._handler(c, { id: 's1' });
  const ids = k => d[k].map(r => r._id).join();
  assert.deepEqual(['students', 'studentSessions', 'quizzes', 'assignments', 'submissions'].map(ids), ['s2', 'x2', 'q1', 'a3', 'b3']); // only the other student's data is left
  console.log('student accounts ok');
})().catch(e => { console.error(e); process.exit(1); });
