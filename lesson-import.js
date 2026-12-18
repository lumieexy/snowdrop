// Turns content/*.js into files for `npx convex import`. Writes local files only.
//   node lesson-import.js <output folder> <new course key> [<new course key> ...]
// courses.jsonl and topics.jsonl hold every course (import with --replace). questions-new.jsonl holds only the
// courses you name (import with --append): never replace the questions table, because homework points at question ids.
const fs = require('fs'), path = require('path');
const [dir, ...fresh] = process.argv.slice(2);
if (!dir) { console.error('usage: node lesson-import.js <output folder> <new course key> ...'); process.exit(1); }
const courses = []; globalThis.TT = { course: c => courses.push(c) };
for (const f of fs.readdirSync(path.join(__dirname, 'content')).filter(f => f.endsWith('.js')).sort()) require(path.join(__dirname, 'content', f));
const unknown = fresh.filter(k => !courses.some(c => c.key === k));
if (unknown.length) { console.error('no such course: ' + unknown.join(', ')); process.exit(1); }
fs.mkdirSync(dir, { recursive: true });
const out = (name, rows) => { fs.writeFileSync(path.join(dir, name), rows.map(r => JSON.stringify(r) + '\n').join('')); console.log(`${name}: ${rows.length} rows`); };
out('courses.jsonl', courses.map(c => ({ key: c.key, level: c.level, subject: c.subject, group: c.group || '', syllabus: c.syllabus || '', source: c.source || '', note: c.note || '', topicCount: c.topics.length })));
out('topics.jsonl', courses.flatMap(c => c.topics.map((t, i) => ({ courseKey: c.key, topicId: t.id, order: i, title: t.title, data: t }))));
out('questions-new.jsonl', courses.filter(c => fresh.includes(c.key)).flatMap(c => c.topics.flatMap(t => t.questions.map(q => ({ courseKey: c.key, topicId: t.id, source: 'lesson', diff: q.diff, data: q })))));
