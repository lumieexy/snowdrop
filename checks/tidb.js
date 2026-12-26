// node checks/tidb.js --tidb [lessons.json]: the same on the real TiDB, in its own database with pretend people, removed at the end.
// The server on SQLite: sign-in, who may do what, one homework from start to finish, and the copy from a Convex export.
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path');
module.exports = (async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tidb-')), out = path.join(dir, 'check.cjs');
  try {
    require('esbuild').buildSync({ entryPoints: [path.join(__dirname, '..', 'server', 'check.ts')], outfile: out, bundle: true, platform: 'node', format: 'cjs', logLevel: 'error', logOverride: { 'empty-import-meta': 'silent' }, loader: { '.wasm': 'binary' } });
    const S = require(out), real = process.argv.includes('--tidb');
    const stores = [], uri = real && new URL(await S.hidden(path.join(__dirname, '..', 'dist-api', 'address.txt'))), NAME = 'snowdrop_try_';
    const at = db => { const u = new URL(uri); u.pathname = '/' + db; u.search = ''; const s = S.tidbStore(u.href); stores.push(s); return s; };
    const root = real && at('sys'); let made = 0;
    const fresh = async () => { if (!real) return S.sqliteStore(false); const db = NAME + ++made; await root.sql(`DROP DATABASE IF EXISTS ${db}`); await root.sql(`CREATE DATABASE ${db}`); return at(db); };
    const quiet = console.error; if (!process.env.SHOW) console.error = () => {};
    const site = store => {
      const raw = async (body, headers = {}, at = '/api/fn') => S.handle(new Request('https://site.test' + at, { method: 'POST', headers: { 'Content-Type': 'application/json', host: 'site.test', ...headers }, body }), store);
      const browser = () => { let cookie = ''; const b = async (name, args = {}, had) => {
        const r = await raw(JSON.stringify({ calls: [{ name, args, had }] }), cookie ? { cookie } : {});
        const set = r.headers.get('set-cookie'); if (set) { assert(/HttpOnly; Secure; SameSite=Lax/.test(set)); cookie = set.split(';')[0]; }
        const j = await r.json(); b.signedIn = j.signedIn; return j.results[0]; };
        b.cookie = c => c === undefined ? cookie : (cookie = c); return b; };
      return { raw, browser };
    };
    const store = await fresh(); await S.importTables(store.sql, {}); const { raw, browser } = site(store), PW = 'green-Teapot-71';
    const ok = async p => { const r = await p; assert('value' in r, JSON.stringify(r)); return r.value; };
    const no = async (p, says) => { const r = await p; assert(says !== undefined ? 'says' in r && String(r.says).includes(says) : r.failed, JSON.stringify(r)); };

    // ---- accounts
    const ann = browser(), bob = browser(), out1 = browser();
    const up = (b, username, password = PW, accountName = username.split('@')[0] + '_t') => ok(b('auth:signUpWithUsernamePassword', { username, password, accountName }));
    assert.equal((await up(ann, 'Ann@x.test')).status, 'complete');
    assert(ann.signedIn); assert.deepEqual(await ok(ann('users:me')), { role: 'tutor', name: 'Ann_t' });
    assert.equal((await up(out1, 'ann@X.test')).status, 'error', 'same email in other capitals');
    assert.equal((await up(out1, 'c@x.test', 'short')).status, 'error');
    assert.equal((await up(out1, 'c@x.test', PW, 'ANN_T')).error, 'NAME_TAKEN'); assert.equal((await up(out1, 'c@x.test', PW, 'a b')).error, 'NAME_FORMAT');
    assert.equal(await ok(out1('users:me')), null); assert.equal(out1.signedIn, false);
    await up(bob, 'bob@x.test');
    const enter = (b, username, password) => ok(b('auth:signInWithUsernamePassword', { username, password }));
    const ann2 = browser(); assert.equal((await enter(ann2, 'ANN@x.test', PW)).status, 'complete'); assert(ann2.signedIn);
    const old = ann2.cookie(); await ok(ann2('auth:signOut')); ann2.cookie(old);
    await ann2('users:me'); assert.equal(ann2.signedIn, false, 'a copied cookie stops working after sign-out');
    // Wrong tries sent together all count, then the right password waits too.
    const guess = await Promise.all(Array.from({ length: 8 }, () => enter(browser(), 'bob@x.test', 'wrong-Teapot-1')));
    assert(guess.every(g => g.status === 'error')); assert.equal((await enter(browser(), 'bob@x.test', PW)).status, 'error');
    // Passwords and tokens are never saved as they are.
    const logins = JSON.stringify([await store.sql('SELECT * FROM logins'), await store.sql('SELECT * FROM tutorSessions')]);
    assert(!logins.includes(PW) && !logins.includes(ann.cookie().split('=')[1]) && logins.includes('$argon2id$'));

    // ---- what the website may not do
    const users = await store.sql('SELECT _id FROM users ORDER BY _creationTime'), annId = String(users[0]._id);
    for (const [n, a] of [['users:setRole', { userId: annId, role: 'owner' }], ['auth:createSession', { userId: annId, token: 'x' }], ['contentSync:setTopicCount', { courseKey: 'k' }], ['visits:hit', { page: 'home' }],
      ['students:insertStudent', { username: 'abc', displayName: 'a', passwordHash: 'x' }], ['auth:sessionKey', {}], ['toString:call', {}], ['users:constructor', {}], ['users', {}]]) await no(ann(n, a));
    await no(ann('users:listAccounts'), 'Not allowed');
    await no(ann('lessons:setDisplayName', { name: 'Ann', role: 'owner' })); // an extra field
    await no(ann('students:deleteStudent', { id: annId })); // an id from another table
    await no(ann('students:deleteStudent', { id: 'made-up' })); await no(ann('quiz:lessonQuiz', { count: '5', seed: 1 }));
    assert.equal((await raw('{"calls":[]}', { origin: 'https://evil.test' })).status, 403);
    assert.equal((await raw('{"calls":[]}', { origin: 'https://site.test' })).status, 200);
    assert.equal((await raw('{"calls":[]}', { 'Content-Type': 'text/plain' })).status, 415);
    assert.equal((await raw('nope')).status, 400); assert.equal((await raw(JSON.stringify({ calls: [], x: 'y'.repeat(1.6e6) }))).status, 413);

    // ---- a homework from start to finish
    await ok(ann('studentAuth:createStudent', { username: 'mei_1', displayName: 'Mei', password: 'student-pass-1' }));
    await no(bob('studentAuth:createStudent', { username: 'mei_1', displayName: 'Mei', password: 'student-pass-1' }), 'taken');
    await no(out1('studentAuth:createStudent', { username: 'zed_1', displayName: 'Z', password: 'student-pass-1' }), 'Not allowed');
    const mei = (await ok(ann('students:listMyStudents')))[0]; assert.equal(mei.username, 'mei_1'); assert(!('passwordHash' in mei));
    const q = n => ({ diff: 'easy', data: { q: `What is ${n} + 1?`, answer: String(n + 1), diff: 'easy', marks: 1, steps: [] } });
    const ids = []; for (const n of [1, 2]) ids.push(await ok(ann('lessons:addQuestion', q(n))));
    const setId = await ok(ann('assignments:createSet', { title: 'Adding', kind: 'homework', questionIds: ids }));
    await no(bob('assignments:assign', { quizId: setId, studentIds: [mei.id], reveal: 'instant' }), '');
    await ok(ann('assignments:assign', { quizId: setId, studentIds: [mei.id], reveal: 'instant' }));
    const kid = browser(), token = await ok(kid('studentAuth:studentSignIn', { username: 'Mei_1', password: 'student-pass-1' }));
    await no(kid('studentAuth:studentSignIn', { username: 'mei_1', password: 'wrong-pass-1' }), 'Wrong username');
    assert.equal(kid.signedIn, false); await no(kid('students:listMyStudents'), 'Not allowed');
    const todo = await ok(kid('assignments:myAssignments', { token })); assert.equal(todo.length, 1); assert.equal(todo[0].status, 'todo');
    assert(!JSON.stringify(todo).includes('"answer"'), 'no answers before handing in');
    const hand = () => kid('assignments:submit', { token, assignmentId: todo[0].id ?? todo[0].assignmentId, answers: ['2', '9'] });
    const both = await Promise.all([hand(), hand()]); // pressed twice
    assert.equal(both.filter(r => 'value' in r).length, 1); assert(both.some(r => /already handed/.test(r.says)));
    const done = (await ok(kid('assignments:myAssignments', { token })))[0]; assert.equal(done.score, 1); assert.equal(done.total, 2);
    const res = await ok(ann('assignments:results', { quizId: setId })); assert(JSON.stringify(res).includes('Mei'));
    await no(bob('assignments:results', { quizId: setId }), '');
    // The same answer is not sent twice.
    const first = await ann('students:listMyStudents'); assert.deepEqual(await ann('students:listMyStudents', {}, first.tag), { same: true });
    await no(bob('lessons:setDisplayName', { name: 'ann_T ' }), 'taken'); await ok(bob('lessons:setDisplayName', { name: 'Bob_T' }));
    for (const name of ['\u0410nn_t', 'Ann_t\u200b', '', 'a b c']) await no(bob('lessons:setDisplayName', { name }), 'Usernames use');
    // A tutor's reset signs the student out.
    await ok(ann('studentAuth:resetStudentPassword', { studentId: mei.id, password: 'student-pass-2' })); assert.equal(await ok(kid('students:studentMe', { token })), null);
    await no(bob('students:deleteStudent', { id: mei.id }), ''); await ok(ann('students:deleteStudent', { id: mei.id }));
    for (const t of ['students', 'studentSessions', 'assignments', 'submissions']) assert.equal((await store.sql(`SELECT * FROM ${t}`)).length, 0, t);

    // ---- page visits, counted together
    await Promise.all(Array.from({ length: 6 }, () => raw('home', { 'Content-Type': 'text/plain' }, '/api/hit')));
    assert.equal((await raw('Bad page!', {}, '/api/hit')).status, 400);
    await store.write('main', sql => S.makeDb(sql).patch(annId, { role: 'owner' }));
    assert.equal((await ok(ann('visits:summary', { days: 7 }))).total, 6);
    assert.deepEqual((await ok(ann('users:listAccounts'))).map(u => u.username).sort(), ['Ann@x.test', 'bob@x.test']);
    // ---- changing and resetting passwords (ann is the owner now)
    { const P2 = 'blue-Kettle-82', P3 = 'pink-Saucer-93', bobId = (await ok(ann('users:listAccounts'))).find(u => u.username === 'bob@x.test').id;
      await store.sql('DELETE FROM tutorSessions WHERE userId = ?', [bobId]);
      const reset = (b, userId, password = P2) => b('auth:resetTutorPassword', { userId, password });
      await no(reset(browser(), bobId), 'Not allowed'); await no(reset(ann, annId), 'Not allowed'); await no(reset(ann, bobId, 'password123'), ''); await no(reset(ann, bobId, 'short'), 'characters');
      await ok(reset(ann, bobId)); // also ends the wait after wrong tries
      const b1 = browser(), b2 = browser(); assert.equal((await enter(b1, 'bob@x.test', P2)).status, 'complete'); await enter(b2, 'bob@x.test', P2);
      assert.equal((await enter(browser(), 'bob@x.test', PW)).status, 'error');
      await no(reset(b1, annId), 'Not allowed');
      const change = (b, current, password) => b('auth:changeMyPassword', { current, password });
      await no(change(browser(), P2, P3), 'not right'); await no(change(b1, PW, P3), 'not right'); await no(change(b1, P2, 'short'), 'characters');
      await ok(change(b1, P2, P3)); assert.equal((await ok(b1('users:me'))).role, 'tutor', 'this device stays signed in');
      await b2('users:me'); assert.equal(b2.signedIn, false, 'other devices are signed out');
      assert.equal((await enter(b2, 'bob@x.test', P2)).status, 'error'); assert.equal((await enter(b2, 'bob@x.test', P3)).status, 'complete');
      await ok(reset(ann, bobId)); await b1('users:me'); await b2('users:me'); assert(!b1.signedIn && !b2.signedIn, 'a reset signs out everywhere');
      await enter(b1, 'bob@x.test', P2); const g = await Promise.all(Array.from({ length: 8 }, () => change(b1, 'wrong-Teapot-1', P3))); assert(g.every(x => x.says)); await no(change(b1, P2, P3), 'not right');
      for (const n of ['setPassword', 'startChange', 'checkReset']) await no(ann('auth:' + n, { userId: bobId, passwordHash: 'x' })); }
    // A change that fails halfway leaves nothing behind.
    await assert.rejects(store.write('main', async sql => { await S.makeDb(sql).insert('users', { role: 'tutor' }); throw new Error('stop'); }));
    assert.equal((await store.sql('SELECT * FROM users')).length, 2);

    // ---- the copy from a Convex export (ids as Convex makes them)
    const ex = path.join(dir, 'export'), put = (p, rows) => { fs.mkdirSync(path.join(ex, p), { recursive: true }); fs.writeFileSync(path.join(ex, p, 'documents.jsonl'), rows.map(r => JSON.stringify(r) + '\n').join('')); };
    const uid = 'jd7abc0000000000000000000000001', sid = 'k17abc0000000000000000000000002', scrypt = (() => { const c = require('crypto'), s = 'ab12'; return `${s}:${c.scryptSync('student-pass-1', s, 32).toString('hex')}`; })();
    put('users', [{ _id: uid, _creationTime: 1700000000000.25, role: 'owner', displayName: 'Çelik  ' }]);
    put('students', [{ _id: sid, _creationTime: 1700000000001.5, tutorId: uid, username: '0123', displayName: '小明 🌱', passwordHash: scrypt }]);
    put('_components/authUsername/usernames', [{ _id: 'n1', _creationTime: 1, userId: uid, username: 'Own@x.test', usernameNormalized: 'x' }]);
    put('_components/authPassword/passwords', [{ _id: 'p1', _creationTime: 1, userId: uid, passwordHashPHC: await S.hashPassword(PW) }]);
    const three = await fresh();
    const lines = []; await S.importTables(three.sql, S.readExport(ex), l => lines.push(l)); assert(lines.includes('students: 1 rows, all the same'));
    await assert.rejects(S.importTables(three.sql, S.readExport(ex)), /already has rows/); // never on top of data
    const live = site(three).browser(); assert.equal((await enter(live, 'own@x.test', PW)).status, 'complete');
    assert.deepEqual((await ok(live('students:listMyStudents')))[0], { id: sid, username: '0123', displayName: '小明 🌱' });
    await ok(live('studentAuth:studentSignIn', { username: '0123', password: 'student-pass-1' }));
    await no(live('students:deleteStudent', { id: uid })); await ok(live('students:deleteStudent', { id: sid }));
    // ---- games and Quiz battle leave out homework that is still open
    {
      const five = await fresh(), row = (n, x) => ({ _id: String(n).padStart(32, 'k'), _creationTime: n, ...x }), text = n => `What is ${n} + 1?`;
      await S.importTables(five.sql, {
        courses: [row(1, { key: 'c', level: 'P1', subject: 'Maths', group: 'Maths', syllabus: '', source: '', note: '', topicCount: 1 })],
        topics: [row(2, { courseKey: 'c', topicId: 't', order: 1, title: 'Adding', data: {} })],
        questions: [1, 2, 3, 4, 5].map(n => row(10 + n, { courseKey: 'c', topicId: 't', source: 'lesson', diff: 'easy', data: { q: text(n), answer: String(n + 1), diff: 'easy', marks: 1, steps: [] } })),
      });
      const w = site(five), tia = w.browser(), kids = [w.browser(), w.browser()], anyone = w.browser(), sid = [], tok = [];
      const shown = async () => { const n = (await ok(anyone('games:topics', { courseKey: 'c' })))[0]?.n ?? 0;
        const a = (await ok(anyone('games:pack', { courseKey: 'c', topicId: 't', count: 30, seed: 0.3 }))).map(x => x.q).sort(), z = (await ok(anyone('quiz:lessonQuiz', { courseKey: 'c', count: 20, seed: 0.3 }))).qs.map(x => x.q).sort();
        assert.deepEqual(a, z); assert.equal(n, a.length); return a; };
      const five5 = [1, 2, 3, 4, 5].map(text); assert.deepEqual(await shown(), five5);
      assert.equal((await ok(tia('auth:signUpWithUsernamePassword', { username: 'tia@x.test', password: PW, accountName: 'tia_t' }))).status, 'complete');
      for (const i of [0, 1]) { await ok(tia('studentAuth:createStudent', { username: 'kid_' + i, displayName: 'K' + i, password: 'student-pass-1' })); tok.push(await ok(kids[i]('studentAuth:studentSignIn', { username: 'kid_' + i, password: 'student-pass-1' }))); }
      for (const s of await ok(tia('students:listMyStudents'))) sid.push(s.id);
      const qid = await ok(tia('lessons:addQuestion', { diff: 'easy', data: { q: text(2), answer: '3', diff: 'easy', marks: 1, steps: [] } }));
      const quizId = await ok(tia('assignments:createSet', { title: 'H', kind: 'homework', questionIds: [qid] }));
      assert.deepEqual(await shown(), five5, 'a set nobody has been given hides nothing');
      await ok(tia('assignments:assign', { quizId, studentIds: sid, reveal: 'after_review' }));
      const less = five5.filter(q => q !== text(2)); assert.deepEqual(await shown(), less);
      for (const i of [0, 1]) { const [a] = await ok(kids[i]('assignments:myAssignments', { token: tok[i] })); await ok(kids[i]('assignments:submit', { token: tok[i], assignmentId: a.assignmentId, answers: ['3'] })); assert.deepEqual(await shown(), i ? five5 : less, 'back only when the last student has handed in'); }
    }

    // ---- the copy kept on the owner's PC, and the owner's way back in
    { const keep = path.join(dir, 'copies'), PW2 = 'grey-Ladle-64';
      await assert.rejects(S.backup(three, keep), /no owner or no lessons/); assert.deepEqual(fs.existsSync(keep) ? fs.readdirSync(keep) : [], []);
      await three.write('main', sql => S.makeDb(sql).insert('topics', { courseKey: 'k', topicId: 't', order: 1, title: '小 🌱', data: { a: [1, 0.5, null], b: '' } }));
      fs.mkdirSync(keep); for (let i = 10; i < 26; i++) fs.writeFileSync(path.join(keep, `snowdrop-2020-01-${i}T000000.json.gz`), 'old'); fs.writeFileSync(path.join(keep, 'mine.txt'), 'x');
      const made = await S.backup(three, keep); assert.equal(made.rows.users, 1); assert.equal(made.rows.tutorSessions, 0); assert.equal(made.removed, 3);
      const left = fs.readdirSync(keep); assert.equal(left.length, 15); assert(left.includes('mine.txt') && left.includes(made.name) && !left.some(f => f.endsWith('.tmp')));
      const four = await fresh(); await S.importTables(four.sql, S.openBackup(path.join(keep, made.name)));
      const b4 = site(four).browser(); assert.equal((await enter(b4, 'own@x.test', PW)).status, 'complete', 'a restored copy lets people in');
      await assert.rejects(S.newOwnerPassword(four, 'short')); assert.equal(await S.newOwnerPassword(four, PW2), 'Own@x.test');
      await b4('users:me'); assert(!b4.signedIn); assert.equal((await enter(b4, 'own@x.test', PW)).status, 'error'); assert.equal((await enter(b4, 'own@x.test', PW2)).status, 'complete');
      await four.write('main', sql => S.makeDb(sql).insert('users', { role: 'owner' })); await assert.rejects(S.newOwnerPassword(four, PW), /2 owners/); }
    // A tutor without a password in the export stops the copy.
    put('_components/authPassword/passwords', []); assert.throws(() => S.readExport(ex), /1 accounts but 0 passwords/);
    if (real) {
      const file = process.argv[process.argv.indexOf('--tidb') + 1];
      if (file) { const big = await fresh(); let t = Date.now(); await S.importTables(big.sql, JSON.parse(fs.readFileSync(file, 'utf8')), console.log); console.log(`all lessons copied and compared in ${Math.round((Date.now() - t) / 1000)} s`); }
      const times = []; for (let i = 0; i < 5; i++) { const t = Date.now(); await ok(ann('students:listMyStudents')); times.push(Date.now() - t); } console.log('one question takes', times.join(', '), 'ms from this PC');
    }
    console.error = quiet; console.log('tidb: ok' + (real ? ' (real TiDB)' : ''));
    if (real) { for (let i = 1; i <= made; i++) await root.sql(`DROP DATABASE IF EXISTS ${NAME}${i}`); for (const s of stores) await s.end(); }
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
})().catch(e => { console.log(e?.code ?? '', e?.stack ?? e); process.exit(1); });
