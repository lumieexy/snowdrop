// Checks for the SQL playground: node checks/sql.js
const assert = require('assert');
require('../app.js');
require('../tools/sql.js');
const Q = globalThis.TT.sql;
const one = (q, db = Q.fresh()) => Q.run(db, q).pop();
const err = (q, re, db = Q.fresh()) => assert.throws(() => Q.run(db, q), e => re.test(e.message), q);
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);

// ---- SELECT, WHERE, AND/OR precedence, LIKE
assert.equal(one('SELECT * FROM Student').rows.length, 7);
assert.deepEqual(one('select * from class').cols, ['ClassID', 'Tutor', 'Room']);
assert.deepEqual(one("SELECT Name FROM Student WHERE ClassID = 'C2'").rows, [['Chloe'], ['Daniel']]);
// AND binds tighter than OR: C1 students (1,2,7) plus StudentID 6
assert.deepEqual(one("SELECT StudentID FROM Student WHERE ClassID = 'C1' OR ClassID = 'C3' AND StudentID > 5").rows.map(r => r[0]), [1, 2, 6, 7]);
assert.deepEqual(one("SELECT StudentID FROM Student WHERE (ClassID = 'C1' OR ClassID = 'C3') AND StudentID > 5").rows.map(r => r[0]), [6, 7]);
assert.deepEqual(one("SELECT Name FROM Student WHERE Name LIKE 'a%'").rows, [['Aisha']]);              // LIKE ignores case
assert.deepEqual(one("SELECT Name FROM Student WHERE Name LIKE '_e%'").rows, [['Ben']]);
assert.deepEqual(one("SELECT Name FROM Student WHERE Name NOT LIKE '%a%' AND Name <> 'Ben'").rows, [['Chloe'], ['Hui Min']]);
assert.equal(one("SELECT * FROM Result WHERE Mark >= 80").rows.length, 6);                          // 85 91 88 82 80 90
assert.equal(one("SELECT * FROM Result WHERE Mark <= 59").rows.length, 3);                          // 59 55 45

// ---- ORDER BY
assert.deepEqual(one('SELECT Mark FROM Result ORDER BY Mark DESC').rows.slice(0, 3).map(r => r[0]), [91, 90, 88]);
assert.deepEqual(one('SELECT Name FROM Student ORDER BY ClassID DESC, Name').rows.map(r => r[0]), ['Farah', 'Gopal', 'Chloe', 'Daniel', 'Aisha', 'Ben', 'Hui Min']);
assert.deepEqual(one('SELECT Subject, Mark AS M FROM Result ORDER BY M ASC').rows[0], ['Maths', 45]);
assert.deepEqual(one('SELECT Name, StudentID FROM Student ORDER BY 2 DESC').rows[0], ['Hui Min', 7]);

// ---- JOIN and comma join give the same thing; ambiguous column is an error
const j1 = one("SELECT Name, Mark FROM Student JOIN Result ON Student.StudentID = Result.StudentID WHERE Subject = 'Computing' ORDER BY Mark DESC");
assert.deepEqual(j1.rows, [['Chloe', 91], ['Farah', 82], ['Aisha', 78], ['Hui Min', 70], ['Ben', 64], ['Daniel', 55]]);
const j2 = one("SELECT S.Name, R.Mark FROM Student S, Result R WHERE S.StudentID = R.StudentID AND R.Subject = 'Computing' ORDER BY R.Mark DESC");
assert.ok(Q.same(j1, j2, true));
err('SELECT StudentID FROM Student JOIN Result ON Student.StudentID = Result.StudentID', /more than one table.*Student\.StudentID/);
assert.equal(one('SELECT * FROM Student, Class').rows.length, 21);                                   // cross product 7 × 3
assert.equal(one('SELECT * FROM Student JOIN Class ON Student.ClassID = Class.ClassID').cols.length, 6);
assert.deepEqual(one("SELECT Tutor FROM Student JOIN Class ON Student.ClassID = Class.ClassID WHERE Name = 'Farah'").rows, [['Mdm Wong']]);
// three tables
assert.deepEqual(one("SELECT Tutor, Mark FROM Student JOIN Class ON Student.ClassID = Class.ClassID JOIN Result ON Result.StudentID = Student.StudentID WHERE Subject = 'Physics' AND Mark = 90").rows, [['Mr Tan', 90]]);

// ---- Aggregates and GROUP BY (worked by hand from the data)
const g = one('SELECT Subject, COUNT(*), SUM(Mark), AVG(Mark), MIN(Mark), MAX(Mark) FROM Result GROUP BY Subject ORDER BY Subject');
assert.deepEqual(g.rows.map(r => r.slice(0, 3)), [['Computing', 6, 440], ['Maths', 5, 351], ['Physics', 4, 303]]);
near(g.rows[0][3], 440 / 6); near(g.rows[1][3], 70.2); near(g.rows[2][3], 75.75);
assert.deepEqual(g.rows.map(r => [r[4], r[5]]), [[55, 91], [45, 88], [62, 90]]);
assert.deepEqual(one('SELECT COUNT(*) FROM Result').rows, [[15]]);
assert.deepEqual(one("SELECT COUNT(*), SUM(Mark), AVG(Mark) FROM Result WHERE Mark > 100").rows, [[0, null, null]]);   // empty: one row
assert.deepEqual(one('SELECT ClassID, COUNT(*) FROM Student GROUP BY ClassID ORDER BY COUNT(*) DESC, ClassID').rows, [['C1', 3], ['C2', 2], ['C3', 2]]);
assert.deepEqual(one('SELECT StudentID, SUM(Mark) FROM Result GROUP BY StudentID HAVING SUM(Mark) > 150 ORDER BY StudentID').rows, [[1, 163], [2, 194], [3, 179], [5, 236], [7, 160]]);
assert.deepEqual(one('SELECT COUNT(DISTINCT Subject) FROM Result').rows, [[3]]);
assert.deepEqual(one('SELECT DISTINCT Subject FROM Result ORDER BY Subject').rows, [['Computing'], ['Maths'], ['Physics']]);
err('SELECT Name, COUNT(*) FROM Student GROUP BY ClassID', /Name is not in GROUP BY/);
err('SELECT Name, COUNT(*) FROM Student', /add GROUP BY Name/);
err('SELECT * FROM Result WHERE AVG(Mark) > 60', /cannot go in WHERE/);
err('SELECT SUM(Name) FROM Student', /needs numbers/);
// COUNT(col) skips NULL, COUNT(*) does not
const dbn = Q.fresh(); Q.run(dbn, "INSERT INTO Result (StudentID, Subject) VALUES (6, 'Physics')");
assert.deepEqual(one('SELECT COUNT(*), COUNT(Mark) FROM Result', dbn).rows, [[16, 15]]);
assert.deepEqual(one('SELECT StudentID FROM Result WHERE Mark IS NULL', dbn).rows, [[6]]);

// ---- INSERT / UPDATE / DELETE and integrity
const db = Q.fresh();
assert.equal(Q.run(db, "INSERT INTO Student VALUES (8, 'Ivan', 'C2')")[0].msg, '1 row inserted into Student.');
assert.equal(db.Student.length, 8); assert.equal(Q.BASE.Student.length, 7);                         // base copy untouched
err("INSERT INTO Student VALUES (8, 'Jo', 'C1')", /already has a row with StudentID = 8/, db);
err("INSERT INTO Result VALUES (9, 'Maths', 60)", /no Student with StudentID = 9/, db);
err("INSERT INTO Student VALUES (9, 'Jo')", /3 column\(s\) but 2 value/, db);
err("INSERT INTO Result VALUES (1, 'Maths', 'high')", /whole number/, db);
err("INSERT INTO Result VALUES (1, 'Art', 70), (1, 'Art', 71)", /already has a row/, db);
assert.equal(db.Result.length, 15);                                                                 // failed statement changed nothing
assert.equal(Q.run(db, "UPDATE Result SET Mark = Mark + 5 WHERE Subject = 'Maths'")[0].msg, '5 rows updated in Result.');
assert.deepEqual(one("SELECT SUM(Mark) FROM Result WHERE Subject = 'Maths'", db).rows, [[376]]);
err('DELETE FROM Student WHERE StudentID = 3', /Result rows with StudentID = 3/, db);
err('UPDATE Student SET StudentID = 30 WHERE StudentID = 3', /Result rows/, db);
assert.match(Q.run(db, 'DELETE FROM Result WHERE Mark < 60')[0].msg, /^2 rows deleted/);           // Computing 55 and Maths 45+5 = 50
assert.match(Q.run(db, 'DELETE FROM Result')[0].msg, /every row/);
assert.equal(db.Result.length, 0);
assert.equal(Q.run(db, 'DELETE FROM Student WHERE StudentID = 3')[0].msg, '1 row deleted from Student.'); // now allowed

// ---- Friendly errors
err('', /Type a query/);
err('SELEC * FROM Student', /must start with SELECT/);
err('SELECT * FROM Students', /no table called Students/);
err('SELECT Nme FROM Student', /no column called Nme/);
err("SELECT * FROM Student WHERE Name = 'Ben", /never closed/);
err('SELECT * FROM Student WHERE StudentID == 1', /single =/);
err('SELECT Name ClassID, FROM Student', /didn't expect|Expected/);
err('SELECT Name FROM Student WHERE', /stops too early/);
err('SELECT * FROM Student LEFT JOIN Class ON Student.ClassID = Class.ClassID', /Only INNER JOIN/);
err('SELECT * FROM Student JOIN Class', /needs ON/);
err('SELECT * FROM Student ORDER BY 5', /only 3 column/);
assert.equal(Q.run(Q.fresh(), 'SELECT * FROM Class; SELECT * FROM Student;').length, 2);
// ---- Challenge levels: every task's model answer runs and passes the tool's own checker
{
  const lcg = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32;
  for (const lv of [1, 2, 3]) {
    const r = lcg(lv * 17); let prev = null;
    for (let i = 0; i < 300; i++) {
      const t = Q.makeQ(lv, r, prev); assert.ok(Q.POOLS[lv].includes(t)); assert.notEqual(t, prev); prev = t;
      assert.ok(!/NaN|undefined|Infinity/.test(t.join(' ')), t[0]);
      assert.ok(Q.checkTask(t, t[1]).ok, t[0]);
      assert.equal(Q.checkTask(t, 'SELECT StudentID FROM Student WHERE StudentID = 99').ok, false, t[0]);
    }
  }
  assert.equal(Q.POOLS[2].length, 8);                                                  // Medium is the original list
  const H = Q.POOLS[3], rowsOf = t => one(t[1]).rows;
  // Hard answers worked by hand from the base tables
  assert.deepStrictEqual(rowsOf(H[0]).map(r => r[3]), [91, 90, 88, 85, 82]);          // marks over 80, sorted
  const tut = Object.fromEntries(rowsOf(H[1]));
  assert.ok(Math.abs(tut['Mr Tan'] - 517 / 7) < 1e-9 && tut['Ms Lim'] === 74 && tut['Mdm Wong'] === 70.25); // (78+85+64+59+71+70+90)/7; (91+88+55+62)/4; (82+74+80+45)/4
  assert.ok(!rowsOf(H[2]).some(r => r[0] === 'Gopal'));                                // Gopal has only Maths
  assert.deepStrictEqual(rowsOf(H[4]), [['Ben']]);                                     // Ben: 64 and 59, listed once
  assert.deepStrictEqual(rowsOf(H[5]), [['C1', 3], ['C2', 2]]);                        // C3 has one Computing result
  // A right answer written another way is accepted; a sorted task in the wrong order is not
  assert.ok(Q.checkTask(H[4], "SELECT DISTINCT Student.Name FROM Result, Student, Class WHERE Result.StudentID = Student.StudentID AND Student.ClassID = Class.ClassID AND Mark < 65 AND Class.ClassID = 'C1'").ok);
  assert.equal(Q.checkTask(H[3], 'SELECT Subject, MAX(Mark), MIN(Mark) FROM Result GROUP BY Subject ORDER BY MAX(Mark)').ok, false);
}
console.log('sql ok');

// Printable worksheet questions (TT.qmakers): plain text, clean, safe pictures.
{
  const QM = globalThis.TT.qmakers["sql"], tag = /<\/?[a-z][^>]*>/i, bad = /NaN|undefined|Infinity/;
  for (const lv of [1, 2, 3]) {
    let n = 0;
    for (let i = 0; i < 200; i++) {
      const p = QM.make(lv); if (!p) continue; n++;
      const s = JSON.stringify(p);
      assert.ok(typeof p.q === 'string' && p.q.trim() && typeof p.a === 'string' && p.a.trim(), s);
      assert.ok(!bad.test(p.q + p.a + (p.choices || []).join()) && !tag.test(p.q) && !tag.test(p.a), s);
      if (p.choices) assert.ok(p.choices.includes(p.a), s);
      if (p.svg) assert.ok(p.svg.startsWith('<svg') && /viewBox=/.test(p.svg) && !/<script|foreignObject|\son[a-z]+\s*=|href="#/i.test(p.svg), s);
    }
    assert.ok(n >= 160, 'sql level ' + lv + ': ' + n + ' printable');
  }
}
console.log('sql worksheet checks passed');
