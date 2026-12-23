// Checks for drawing on teacher slides (tutor-app/slideDraw.ts, the presenter in tutor-app/Slides.tsx) and the
// drawing on tools (ink.js), which share the same tool and colour lists.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { visibleStrokes, undoEntry, clearEntries, toFraction, paintStrokes, COLOURS, LIGHTS, TOOLS } = require('../tutor-app/slideDraw.ts');

const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const one = { k: 'pen', c: '#16181f', p: [[0.1, 0.1], [0.2, 0.2]] };
const two = { k: 'pen', c: '#1d4ed8', p: [[0.5, 0.5]] };

// Clear hides what came before it; a stroke drawn after it shows.
const afterClear = [one, { clear: true }, two];
assert.deepStrictEqual(visibleStrokes(afterClear), [two]);
assert.deepStrictEqual(visibleStrokes([one, two]), [one, two]);
assert.deepStrictEqual(visibleStrokes([]), []);
// Undo takes back the last entry: after a stroke it removes that stroke; after a Clear it brings the strokes back.
assert.deepStrictEqual(visibleStrokes(undoEntry(afterClear)), []);
assert.deepStrictEqual(visibleStrokes(undoEntry([one, { clear: true }])), [one]);
assert.deepStrictEqual(undoEntry([]), []);
// Clear is one step; clearing twice or on an empty slide adds nothing.
const cleared = clearEntries([one, two]);
assert.strictEqual(cleared.length, 3);
assert.ok('clear' in cleared[2]);
assert.strictEqual(clearEntries(cleared), cleared);
assert.strictEqual(clearEntries([]).length, 0);

// Positions are fractions of the slide box, so a drawn point stays put when the box changes size.
const box = { left: 100, top: 50, width: 800, height: 450 };
assert.deepStrictEqual(toFraction(500, 275, box), [0.5, 0.5]);
assert.deepStrictEqual(toFraction(100, 50, box), [0, 0]);
const [fx, fy] = toFraction(800, 450, { left: 0, top: 0, width: 1600, height: 900 });
assert.deepStrictEqual([fx, fy], [0.5, 0.5], 'same spot at double size');

// Painting with a recording context.
function record(strokes) {
  const calls = [];
  const ctx = new Proxy({}, {
    get: (t, k) => (k in t ? t[k] : (...a) => { calls.push([k, ...a]); }),
    set: (t, k, v) => { t[k] = v; calls.push(['set', k, v]); return true; },
  });
  paintStrokes(ctx, strokes, 400, 200, 1);
  return calls;
}
const pts = c => c.filter(x => x[0] === 'moveTo' || x[0] === 'lineTo');
// A stroke is drawn at fraction * size; the highlighter is 40% opaque.
let calls = record([{ k: 'hl', c: '#facc15', p: [[0.25, 0.5], [0.5, 0.5]] }]);
assert.deepStrictEqual(pts(calls)[0], ['moveTo', 100, 100]);
assert.deepStrictEqual(pts(calls)[1], ['lineTo', 200, 100]);
assert.ok(calls.some(c => c[0] === 'set' && c[1] === 'globalAlpha' && c[2] === 0.4), 'highlighter is 40% opaque');
// A straight line keeps only its start and end: one move, one line.
calls = record([{ k: 'line', c: '#16181f', p: [[0.1, 0.1], [0.9, 0.5], [0.9, 0.5]] }]);
assert.strictEqual(pts(calls).length, 2, 'a straight line is one move and one line');
// An arrow adds a two-line head at its end.
calls = record([{ k: 'arrow', c: '#16181f', p: [[0.1, 0.5], [0.9, 0.5]] }]);
assert.strictEqual(pts(calls).length, 5, 'an arrow is a line plus a two-line head');
// Dotted pen and dotted line use a dash.
calls = record([{ k: 'dots', c: '#16181f', p: [[0.1, 0.1], [0.2, 0.2]] }, { k: 'dline', c: '#16181f', p: [[0.1, 0.1], [0.2, 0.2]] }]);
assert.ok(calls.some(c => c[0] === 'setLineDash' && c[1].length === 2), 'dotted strokes use a dash');

// The colour and tool lists match in slideDraw.ts and ink.js (ink.js cannot import the TypeScript file).
const INK = read('ink.js');
const hexOf = list => list.map(([c]) => c);
// Black is 'ink' in ink.js (the page's text colour, so it works in dark theme).
assert.ok(INK.includes("['ink', 'Black']"), 'ink.js: Black is the text colour');
for (const c of [...hexOf(COLOURS), ...hexOf(LIGHTS)].filter(c => c !== '#16181f' && c !== 'ink')) assert.ok(INK.includes(`'${c}'`), `ink.js has colour ${c}`);
assert.strictEqual(COLOURS.length, 10, '10 pen colours');
assert.strictEqual(LIGHTS.length, 6, '6 highlighter colours');
assert.deepStrictEqual(TOOLS.map(([k]) => k), ['pen', 'dots', 'line', 'dline', 'arrow', 'hl'], 'tool order');
for (const k of TOOLS.map(([k]) => k)) assert.ok(INK.includes(`['${k}',`), `ink.js has tool ${k}`);

// Wiring in Slides.tsx.
const S = read('tutor-app/Slides.tsx');
const ESC = S.split(/\r?\n/).find(l => l.includes('k === "Escape"') && l.includes('setDrawing(false)'));
assert.ok(ESC, 'Escape handler stops drawing');
assert.ok(ESC.indexOf('setMenu(null)') < ESC.indexOf('setDrawing(false)'), 'Escape closes a menu before it stops drawing');
assert.ok(ESC.indexOf('setDrawing(false)') < ESC.indexOf('onClose()'), 'Escape stops drawing before it closes the slides');
assert.ok(/const toolHere = s\.kind === "tool"/.test(S), 'tool slides are detected');
assert.ok(/const canDraw = !toolHere && !grid && !readOnly;/.test(S), 'no Draw button on tool slides or in the grid');
assert.ok(/touchAction: drawing && canDraw \? "none" : "auto"/.test(S), 'touch-action none only while drawing');
assert.ok(/if \(e\.pointerType === "pen"\) penUsed\.current = true;\s*else if \(penUsed\.current\) return;/.test(S), 'fingers do not draw once a pen was used');
assert.ok(/if \(!grid && !drawing/.test(S), 'swipe does not turn the slide while drawing');
assert.ok(/if \(!inKeep\(e\.nativeEvent\) && !drawing\) next\(\)/.test(S), 'a tap does not turn the slide while drawing');
assert.ok(/aria-label=\{tool === "hl" \? "Highlighter colour" : "Pen colour"\}/.test(S) || /aria-label=\{tool === "hl" \? "Highlighter colour"/.test(S), 'colour menu is labelled');
assert.ok(/const straight = cur\.stroke\.k === "line"/.test(S), 'lines and arrows stay straight');
const keyBlock = S.slice(S.indexOf('if (grid) return;'), S.indexOf('if (grid) return;') + 400);
assert.ok(!/drawing/.test(keyBlock), 'arrow keys are not blocked by drawing');

// Nothing about drawing is sent to the server or saved here.
const D = read('tutor-app/slideDraw.ts');
assert.ok(!/fetch\(|convex|localStorage|sessionStorage|XMLHttpRequest/.test(D), 'drawing is not saved or sent');

// Styles: the stage is the canvas container, and the menus are inside the drawing row.
const CSS = read('tutor-app/home-room.css');
assert.ok(/\.sd-stage\{position:relative\}/.test(CSS), 'stage is the canvas container');
assert.ok(/\.sd-drawbar\{position:relative/.test(CSS) && /\.sd-menu\{position:absolute/.test(CSS), 'drawing row and menus styled');

// ink.js: Escape closes a menu first, and the menus open inside the bar.
assert.ok(/e\.key === 'Escape' && Object\.values\(menus\)\.some/.test(INK), 'ink.js: Escape closes an open menu');
assert.ok(/\.ink-menu\{position:absolute/.test(INK), 'ink.js: menus are styled inside the bar');

console.log('slide drawing checks ok');

// Layout: a multiple-choice picture sits between the question and the answers; the button row wraps and keeps its words on one line.
{
  const SL = fs.readFileSync(path.join(__dirname, '..', 'tutor-app', 'Slides.tsx'), 'utf8');
  const CSS = fs.readFileSync(path.join(__dirname, '..', 'tutor-app', 'home-room.css'), 'utf8');
  assert.ok(SL.includes('{s.svg && s.choices ? <div className="sd-pic"'), 'the picture sits in the text column, after the question');
  assert.ok(SL.includes('s.svg && !s.choices ? <div className="sd-pic"'), 'a picture on other slides stays beside the text');
  assert.ok(CSS.includes('.sd-bar{display:flex;flex-wrap:wrap;'), 'the button row wraps');
  assert.ok(CSS.includes('.sd-bar button{flex:none;white-space:nowrap;'), 'no text breaks inside a button');
  assert.ok(CSS.includes('.sd-mcq-pic .sd-pic svg{height:38cqh;'), 'the landscape picture is 38% of the stage height');
  assert.ok(SL.includes('{s.choices && !thumb && !onChoose ? <div className="sd-keep sd-choices-wrap">'), 'the shared choices are plain boxes, not buttons');
  assert.ok(!SL.includes('(thumb || !onChoose)'), 'the shared choices are not the small numbered list');
  assert.ok(SL.includes('data-fixed={fixedLayout ? "true" : undefined}'), 'the stage is marked data-fixed when a slide has strokes or is being drawn on');
  assert.ok(SL.includes('const fixedLayout = drawing || visibleStrokes('), 'the fixed layout depends on strokes or drawing');
  assert.ok(CSS.includes('.sd-stage[data-fixed] .sd-slide:has(.sd-choice){width:min(100cqw,100cqh * 16 / 9);height:auto;aspect-ratio:16/9}'), 'the fixed layout is 16:9, sized from the width');
  assert.ok(CSS.includes('.sd-stage[data-fixed] .sd-choice{font-size:2.2cqw'), 'the fixed answers are sized from the width');
  console.log('presenter layout checks ok');
}
