// Checks for the spreadsheet challenge levels: node checks/spreadsheet.js
const assert = require('assert');
require('../app.js');
require('../tools/spreadsheet.js');
const T = globalThis.TT;
const lcg = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32;

for (const lv of [1, 2, 3]) {
  const r = lcg(lv * 13), kinds = new Set();
  for (let i = 0; i < 300; i++) {
    const q = T.ssMakeQ(lv, r), s = q.html + ' ' + q.answer + ' ' + q.explain;
    assert.ok(!/NaN|undefined|Infinity|#REF|#VALUE|#DIV|#NAME/.test(s), s);
    assert.ok(T.ssCheck(q, q.answer), s);
    assert.ok(!T.ssCheck(q, q.type === 'value' && !isNaN(q.answer) ? String(+q.answer + 1) : q.answer + '1'), s);
    kinds.add(q.label);
  }
  if (lv === 3) assert.ok(kinds.size >= 4, [...kinds].join(' | '));
}
// Hard answers worked by hand
assert.equal(T.ssShift('=AVERAGE($B3:D3)-C$1', -2, 2), '=AVERAGE($B1:F1)-E$1');            // E5 → G3
assert.equal(T.ssShift('=$A3*B$1+C3', 3, -1), '=$A6*A$1+B6');                               // E5 → D8
assert.equal(T.ssShift(T.ssShift('=IF(C5>$F$1,"High",C5)', 3, 1), -3, -1), '=IF(C5>$F$1,"High",C5)'); // reverse puts it back
const v = T.ssCompute({ B4: '12', C4: '50', B9: '1.5', D4: T.ssShift('=B2*$B$9+C2', 2, 0) });
assert.equal(v.D4, 68);                                                                       // 12 × 1.5 + 50
assert.equal(T.ssCompute({ C5: '64', B9: '65', D5: '=IF(C5>=$B$9,"Pass","Retest")' }).D5, 'Retest');
const get = c => ({ B2: 4, B3: 'absent', B4: 7, B5: '', B6: 9 })[c];
assert.equal(T.ssShow(T.ssEval('=AVERAGE(B2:B6)', get)), '6.67'); assert.equal(T.ssEval('=COUNT(B2:B6)', get), 3);   // text and blank skipped
// The checker: value answers allow 2 d.p. and either case; formulas ignore spaces and case
assert.ok(T.ssCheck({ type: 'value', answer: '6.67' }, '6.667') && !T.ssCheck({ type: 'value', answer: '6.67' }, '6.7'));
assert.ok(T.ssCheck({ type: 'value', answer: 'Pass' }, ' "pass" ') && !T.ssCheck({ type: 'value', answer: 'Pass' }, 'Retest'));
assert.ok(T.ssCheck({ type: 'formula', answer: '=$A6*A$1+B6' }, '$a6 * a$1 + b6'));
console.log('spreadsheet checks passed');
