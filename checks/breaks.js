// Checks for the seven breaks found by trying the site: tool-id lookup, picture limits, escaping, NaN text,
// uncaught errors, tiny half-lives. The browser side (routes, the XSS probe) is in checks/expert-browser.js.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

// 1. TT.own: ids from links must not reach inherited keys.
const ctx = { console, localStorage: { getItem: () => null, setItem: () => {} } };
vm.createContext(ctx);
vm.runInContext(read('app.js'), ctx);
const TT = ctx.TT;
assert.strictEqual(TT.own({ a: 1 }, 'a'), 1, 'own key found');
for (const k of ['constructor', 'toString', '__proto__', 'hasOwnProperty']) assert.strictEqual(TT.own({}, k), undefined, k);
assert.strictEqual(TT.own(null, 'a'), undefined, 'no object');
const siteSrc = read('site.js');
assert.ok(siteSrc.includes('t = m && T.own(T.tools, m[1])'), 'route uses own-property lookup');
assert.ok(siteSrc.includes('T.own(T.qmakers, m[1])'), 'worksheet button uses own-property lookup');
assert.ok(!/T\.tools\[m\[1\]\]/.test(siteSrc), 'no raw tool lookup from the hash left in site.js');

// 2. datagraph: picture count is capped and the user is told.
const dg = read('tools/datagraph.js');
assert.ok(dg.includes('Math.min(whole + (part > 1e-9 ? 1 : 0), 60)'), 'picture rows capped at 60');
assert.ok(dg.includes('Only 60 pictures are drawn for'), 'cap is explained on screen');

// 3. complex: grid lines stay about 46 however big the number; typed numbers clamped and shown clamped.
const cx = read('tools/complex.js');
assert.ok(cx.includes('10 * Math.max(1, Math.ceil(m / 200))'), 'grid step grows with the size of the numbers');
assert.ok(cx.includes('Math.max(-1e6, Math.min(1e6, x))'), 'typed numbers clamped to a million');
assert.ok(cx.includes('if (Math.abs(raw) > 1e6) i.value = String(Math.sign(raw) * 1e6)'), 'the box shows the clamped value');

// 4. stepbystep: the typed guess is escaped before it reaches the page.
const sb = read('tools/stepbystep.js');
assert.ok(sb.includes('Your guess: ${TT.esc(last.guess)}'), 'guess escaped');
assert.ok(!/Your guess: \$\{last\.guess\}/.test(sb), 'no raw guess left');

// 5. moles: a non-number in the yield or purity box gets a plain message, not NaN.
const mo = read('tools/moles.js');
assert.ok(mo.includes("if (![ac, pu].every(Number.isFinite)) throw new Error('Type a number in every box.');"), 'yield inputs must be numbers');

// 6. stdform: an unparsable A is caught and explained, not thrown out of the click handler.
const sf = read('tools/stdform.js');
assert.ok(sf.includes('try { plain = TT.sfFromStd(A, e); } catch {'), 'sfFromStd error caught at the checker');

// 7. halflife: a fraction too small to write shows a plain message, not 1/Infinity.
const hl = read('tools/halflife.js');
assert.ok(hl.includes("Number.isFinite(2 ** n) ? '1/' + n2(2 ** n) : 'too small to show'"), 'tiny fraction explained');

// 8. fractions: a huge whole or part count shows a plain note, not one shape per part.
const fr = read('tools/fractions.js');
assert.ok(fr.includes('if (wholes > 12 || d > 24) return'), 'fraction pictures capped');
assert.ok(fr.includes('Too many parts to draw'), 'cap is explained in words');
// 9. stats: the number-line ticks stop changing at huge values, so the loop is capped.
const stt = read('tools/stats.js');
assert.ok(stt.includes('Math.min(Math.round((b - a) / sp), 60)'), 'axis ticks capped');
assert.ok(stt.includes('k * step <= top + 1e-9 && k < 60'), 'y-axis ticks capped');
// 10. moles: an amount whose products overflow is refused with a plain message.
assert.ok(mo.includes("if (![a.n, a.mass, a.particles, a.gas].every(Number.isFinite)) throw new Error('Type a smaller number.');"), 'amount overflow refused');
assert.ok(mo.includes("if (![n, c.mol].every(Number.isFinite)) throw new Error('Type a smaller number.');"), 'concentration overflow refused');
// 11. App.tsx: no direct localStorage (blocked storage would throw); the guarded helpers are used.
const app = read('tutor-app/App.tsx');
assert.ok(!/localStorage\./.test(app), 'App.tsx uses no direct localStorage');
assert.ok(app.includes('storeGet(STUDENT_KEY)') && app.includes('storeSet(STUDENT_KEY, t)'), 'sign-in token uses the guarded helpers');
const rsSrc = read('tutor-app/roomState.ts');
assert.ok(rsSrc.includes('export function storeGet') && rsSrc.includes('export function storeSet') && rsSrc.includes('export function storeRemove'), 'guarded helpers exist');
// 12. stats stem-and-leaf: at most 60 stems are drawn, and the page says so.
assert.ok(stt.includes('const kLo = Math.floor(s[0] / 10), capped = Math.floor(s[s.length - 1] / 10) - kLo >= 60'), 'stems capped at 60');
assert.ok(stt.includes('Only the first 60 stems are drawn'), 'stem cap is explained in words');
assert.ok(stt.includes('for (let i = 0; i <= span; i++) { const k = lo + i;'), 'stem loop counts by index, so huge stems end');
// 13. stats cumulative frequency: a point that no class reaches is skipped, not read from pts[-1].
assert.ok(stt.includes('if (i < 1) return;'), 'cumulative frequency read guarded');
// 14. ink: a remount in a lesson replaces the old Draw bar in the question summary, so only one shows (browser check: checks/ink-remount.js).
assert.ok(read('ink.js').includes("sum.querySelector('.ink-slot')?.remove();"), 'ink slot replaced on remount');
// 15. expert Test it: when the do steps cannot find their control (another part of the tool was open), the mission is set up afresh and tried once more.
const em = read('tools/expert-mode.js');
assert.ok(em.includes('if (!await run(M().do, tok) && tok === token) { remount(); if (await run(M().set, tok)) await run(M().do, tok); }'), 'Test it retries after a fresh set-up');
assert.ok(!em.includes('await run(M().do, tok); busy = false; if (tok === token) go(3);'), 'old Test it line removed');
// 16. expert: the failure note tells a tutor what to do, and does not mention the console.
assert.ok(em.includes('This step did not work. Go to the end and tap Set it up again.'), 'plain failure note');
assert.ok(!/browser console/.test(em), 'no console wording in Expert mode');
console.log('breaks checks ok (16 fixes, 1 unit test of TT.own)');
