// Self-check for the pure logic: node test.js
const assert = require('assert');
assert.deepStrictEqual(['', 'abc', 'aaaaaaaaaaaaaa', 'password1234!A', 'sunflower', 'Snowy7drops!', 'purple otter sings'].map(p => require('./tutor-app/pwLevel.ts').pwLevel(p, 8)), [0, 1, 1, 1, 2, 3, 3]); // sign-up flower
assert.match(require('./tutor-app/pwLevel.ts').pwWhy('abc', 8), /3 of 8/);
['app', 'langkit', 'clock', 'equation', 'balance', 'atom', 'circuit', 'graph', 'board', 'quiz', 'icons'].forEach(f => require('./' + f + '.js'));
const T = globalThis.TT;

assert.equal(T.timeWords(3, 0), "three o'clock");
assert.equal(T.timeWords(3, 15), 'quarter past three');
assert.equal(T.timeWords(3, 30), 'half past three');
assert.equal(T.timeWords(3, 45), 'quarter to four');
assert.equal(T.timeWords(5, 35), 'twenty-five to six');
assert.equal(T.timeWords(12, 50), 'ten to one');
assert.equal(T.timeWords(0, 7), 'seven minutes past twelve');
assert.equal(T.time12(13, 5), '1:05 pm');
assert.equal(T.time24(0, 5), '0005');

const s = e => T.solveLinear(e).answer;
assert.equal(s('3x + 5 = 20'), 'x = 5');
assert.equal(s('2(x − 3) = x + 4'), 'x = 10');
assert.equal(s('5y - 7 = 2y + 8'), 'y = 5');
assert.equal(s('x/4 + 1 = 3'), 'x = 8');
assert.equal(s('0.5x + 2 = 1.5x - 6'), 'x = 8');
assert.equal(s('3x = 7'), 'x = 7/3 (about 2.333)');
assert.equal(s('-2x + 4 = -6'), 'x = 5');
assert.match(s('x + 1 = x + 2'), /no solution/);
assert.match(s('2(x+1) = 2x + 2'), /Every value/);
assert.ok(T.solveLinear('x^2 = 4').error);
assert.ok(T.solveLinear('3x + = 2').error);
assert.ok(T.solveLinear('x*x = 4').error);

const b = e => T.balance(e).coef.join(',');
assert.equal(b('H2 + O2 -> H2O'), '2,1,2');
assert.equal(b('Fe + O2 → Fe2O3'), '4,3,2');
assert.equal(b('C3H8 + O2 = CO2 + H2O'), '1,5,3,4');
assert.equal(b('Ca(OH)2 + HCl -> CaCl2 + H2O'), '1,2,1,2');
assert.equal(b('2H2 + O2 -> H2O'), '2,1,2');
assert.equal(T.balance('Fe + O2 -> Fe2O3').text, '4Fe + 3O2 → 2Fe2O3');
assert.ok(T.balance('H2 + O2').error);
assert.ok(T.balance('h2 + o2 -> h2o').error);

assert.deepEqual(T.shells(20), [2, 8, 8, 2]);
assert.deepEqual(T.shells(11), [2, 8, 1]);
assert.equal(T.atomInfo(11, 12, 10).charge, 1);
assert.equal(T.atomInfo(6, 6, 6).A, 12);

let c = T.circuit('series', 6, 4, 8, true); assert.equal(c.I, 0.5); assert.equal(c.b[0].V, 2);
c = T.circuit('parallel', 6, 3, 6, true); assert.equal(c.I, 3); assert.equal(c.R, 2);
assert.equal(T.circuit('one', 6, 3, 0, false).I, 0);

assert.equal(T.points(20, 20), 1000); assert.equal(T.points(0, 20), 500);

// Every generator makes 4 distinct answers with the right one included, many times over.
for (const [k, g] of Object.entries(T.gens)) for (let i = 0; i < 300; i++) {
  const q = g.make();
  assert.equal(new Set(q.answers).size, q.answers.length, k + ': duplicate answers ' + q.answers);
  assert.equal(q.answers.length, 4, k + ': not 4 answers ' + JSON.stringify(q));
  assert.ok(q.correct >= 0 && !/NaN|undefined|Infinity/.test(q.q + q.answers), k + ' ' + JSON.stringify(q));
}
// ---- Interactive tools in tools/ and their own checks in checks/ ----
const fs = require('fs'), path = require('path');
// Args name the only files to check (e.g. node test.js content/p4-maths.js tools/fractions.js), so parallel writers don't trip on each other.
const only = process.argv.slice(2).filter(a => a.endsWith('.js')).map(a => path.basename(a));
const want = f => !only.length || only.includes(f);
for (const d of ['tools', 'checks']) { const p = path.join(__dirname, d); if (fs.existsSync(p)) for (const f of fs.readdirSync(p).filter(f => f.endsWith('.js')).sort()) {
  try { require(path.join(p, f)); } catch (e) { if (want(f)) throw e; console.log(`skipped ${d}/${f}: ${e.message.split('\n')[0]}`); } } }

// The shared speed setting must stay a number: a tool that overwrites TT.speed breaks every moving tool's speed.
if (typeof globalThis.TT?.speed !== 'number') throw new Error('TT.speed was overwritten by a tool (it must stay a number)');

// ---- Lesson content: every file in content/ must follow content/FORMAT.md ----
const TOOL_IDS = 'mapskills climategraph plates windrain greenhouse tectonics tourismcycle calculator spelling wordorder grammar editing synthesis vocab compo summary oral pinyin hanzi radicals liangci duanju cihui tingxie zuowen kouyu planner alscore datastruct recursion bigo hashing sql network crypto volrev slopefield binomial regression efield induction binding titration organic transition chisquare hardyweinberg complex normaldist ecell quantum vectors3d series graphtransform circular shm energetics equilibrium vsepr celldivision dnaprotein handrules mathrules chemrules biorules chemlab physlab biolab clock timestables numberline placevalue bonds fractions barmodel money measure percent ratio angles areagrid shapes datagraph probability stats equation graph trig transform calculus circuit motion energy light waves magnets density heatflow particles atom periodic balance ph moles rates foodweb lifecycles diagrams watercycle cells genetics enzymes photosynthesis code binary logic algorithms board quiz flashcards timer picker groups dice scoreboard exitticket columns factors algtiles inequal simeq quadratic nets bearings piechart stdform body plants microscope quadrat heating separation bonding electrolysis moments spectrum halflife flowchart pixels spreadsheet spotmistake stepbystep hintladder surds logs polydiv binexp rformula linearlaw venn matrices circles arcsectors phonics comprehension cloze fairtest zhcomp ptable formulas validation netsafety insidepc electrostatics airquality polymers infection bodycontrol emailreport adverts average forces6 reproduction adaptations arrangements projectile superposition naturalselection pcrgel fieldwork townbuilder'.split(' ');
const DIFFS = { easy: 4, medium: 4, hard: 3, real: 3 };
const cdir = path.join(__dirname, 'content'), problems = [];
const bad = (where, msg) => problems.push(where + ': ' + msg);
const txt = (v, where, name) => { if (typeof v !== 'string' || !v.trim()) bad(where, `"${name}" is empty`); else if (/<(?!svg)[a-z]/i.test(v)) bad(where, `"${name}" contains HTML`); };
const svgOk = (s, where) => { if (s == null) return; if (!/^<svg[\s>]/.test(s.trim()) || !/viewBox/.test(s) || /<script|on\w+=|href|<image|<foreignObject/i.test(s)) bad(where, 'svg is not a plain inline <svg> with a viewBox'); if (s.length > 4500) bad(where, `svg is ${s.length} bytes (limit 4500)`); };
for (const f of fs.readdirSync(cdir).filter(f => f.endsWith('.js') && want(f))) {
  T.courses = {}; try { require(path.join(cdir, f)); } catch (e) { bad(f, 'does not load: ' + e.message.split('\n')[0]); continue; }
  const cs = Object.values(T.courses); if (cs.length !== 1) { bad(f, 'must call TT.course exactly once'); continue; }
  const c = cs[0];
  if (/g1$/.test(c.key)) for (const t of c.topics) for (const k of t.tools || []) if (!T.streamsOf(k).includes(1)) bad(f, `${t.id}: the ${k} tool is not marked as G1`);
  if (c.key + '.js' !== f) bad(f, `key "${c.key}" does not match the file name`);
  ['level', 'subject', 'group', 'syllabus', 'source'].forEach(k => txt(c[k], f, k));
  if (!Array.isArray(c.topics) || !c.topics.length) { bad(f, 'no topics'); continue; }
  const ids = new Set();
  c.topics.forEach((t, ti) => {
    const w = `${f} topic ${ti + 1} (${t.id})`;
    if (!/^[a-z0-9-]+$/.test(t.id || '')) bad(w, 'bad id'); if (ids.has(t.id)) bad(w, 'duplicate id'); ids.add(t.id);
    ['title', 'strand', 'hook'].forEach(k => txt(t[k], w, k));
    if (!t.bigIdea?.length) bad(w, 'no bigIdea'); (t.bigIdea || []).forEach(s => txt(s, w, 'bigIdea'));
    if (!(t.learn?.length >= 2)) bad(w, 'needs 2+ learn cards'); (t.learn || []).forEach(l => { txt(l.h, w, 'learn.h'); txt(l.p, w, 'learn.p'); svgOk(l.svg, w + ' learn'); });
    if (!t.examples?.length) bad(w, 'no examples'); (t.examples || []).forEach(e => { txt(e.q, w, 'example.q'); txt(e.answer, w, 'example.answer'); if (!e.steps?.length) bad(w, 'example has no steps'); });
    if (!t.words?.length) bad(w, 'no words'); if (!t.remember?.length) bad(w, 'no remember');
    if (!t.tools?.length) bad(w, 'no tools'); (t.tools || []).forEach(x => TOOL_IDS.includes(x) || bad(w, `unknown tool "${x}"`));
    const tu = t.tutor || {}; ['goals', 'plan', 'notes', 'mistakes'].forEach(k => tu[k]?.length || bad(w, `tutor.${k} is empty`));
    (tu.plan || []).forEach(p => (Array.isArray(p) && typeof p[0] === 'number' && p[1]) || bad(w, 'tutor.plan rows must be [minutes, "activity"]'));
    const n = {};
    (t.questions || []).forEach((q, qi) => {
      const qw = `${w} question ${qi + 1}`;
      if (!(q.diff in DIFFS)) bad(qw, `diff "${q.diff}"`); n[q.diff] = (n[q.diff] || 0) + 1;
      txt(q.q, qw, 'q'); txt(String(q.answer ?? ''), qw, 'answer'); svgOk(q.svg, qw);
      if (!Number.isInteger(q.marks) || q.marks < 1) bad(qw, 'marks must be a whole number ≥ 1');
      if (!q.steps?.length) bad(qw, 'no steps');
      const sum = (q.steps || []).reduce((a, s) => a + (Array.isArray(s) && Number.isInteger(s[1]) ? s[1] : NaN), 0);
      if (sum !== q.marks) bad(qw, `step marks add to ${sum}, not ${q.marks}`);
      if (/diagram|picture|graph above|shown/i.test(q.q) && !q.svg && !/draw/i.test(q.q)) bad(qw, 'mentions a diagram but has no svg');
    });
    for (const [d, min] of Object.entries(DIFFS)) if ((n[d] || 0) < min) bad(w, `only ${n[d] || 0} ${d} questions (need ${min})`);
  });
}
// Every tool has a moving icon: icons.js gives it one, with at least one motion class (icons.css plays it).
TOOL_IDS.forEach(id => { const ic = T.icons?.[id]; if (!ic) problems.push(`tool ${id} has no icon in icons.js`); else if (!/class="[^"]*\bic-/.test(ic)) problems.push(`tool ${id} icon has no moving part (ic- class)`); });
const missing = TOOL_IDS.filter(id => !T.tools[id]);
if (missing.length) console.log('tools not built yet: ' + missing.join(' ') + (process.argv.includes('--strict') ? '' : ' (warning)'));
if (missing.length && process.argv.includes('--strict')) process.exit(1);
if (problems.length) { console.log(problems.length + ' content problems:\n' + problems.slice(0, 60).join('\n')); process.exit(1); }
console.log('all checks passed');
