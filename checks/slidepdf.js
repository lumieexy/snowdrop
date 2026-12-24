// The slide PDF: the writer (page count, xref offsets, trailer), and that the page is drawn from the browser's own layout.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { makePdf, STAGE, PAGE, STROKE_REF_H } = require('../tutor-app/slidePdf.ts');

const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0xff, 0xd9]);
for (const n of [1, 3, 40]) {
  const pdf = makePdf(Array.from({ length: n }, () => ({ jpeg, w: PAGE.w, h: PAGE.h })));
  const txt = Buffer.from(pdf).toString('latin1');
  assert.ok(txt.startsWith('%PDF-1.4'), 'PDF header');
  assert.strictEqual((txt.match(/\/Type \/Page\b/g) || []).length, n, 'one page object per slide');
  assert.ok(txt.includes('/Count ' + n + ' '), 'page tree count');
  const sx = Number(/startxref\n(\d+)\n%%EOF\n$/.exec(txt)[1]);
  assert.ok(txt.slice(sx).startsWith('xref\n'), 'startxref points at the xref table');
  const head = /^xref\n0 (\d+)\n/.exec(txt.slice(sx));
  const size = Number(head[1]);
  assert.strictEqual(size, 2 + 3 * n + 1, 'xref covers every object');
  assert.ok(txt.includes('/Size ' + size + ' /Root 1 0 R'), 'trailer size and root');
  const xs = txt.slice(sx + head[0].length);
  assert.strictEqual(xs.slice(0, 20), '0000000000 65535 f \n', 'free entry 0');
  for (let k = 1; k < size; k++) {
    const line = xs.slice(k * 20, k * 20 + 20);
    assert.strictEqual(line.length, 20, 'each xref entry is 20 bytes');
    assert.ok(txt.startsWith(k + ' 0 obj', Number(line.slice(0, 10))), 'xref offset ' + k + ' points at its object');
  }
}

// The drawing reads the browser's layout. It sets no layout numbers of its own (sizes come from the stage and page constants).
const read = (f) => fs.readFileSync(path.join(__dirname, '..', 'tutor-app', f), 'utf8');
const draw = read('slidePdfDraw.ts');
const code = draw.split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n');
assert.ok(!/\b\d{2,}\b/.test(code.replace(/https?:\/\/\S+/g, '')), 'slidePdfDraw has no layout numbers of its own');
assert.ok(!/(?<![\w.])(?!0px)\d+(\.\d+)?px/.test(code), 'no pixel literals (0px resets letter-spacing)');
assert.ok(!/foreignObject/.test(code), 'no foreignObject (Safari blocks reading it)');
assert.ok(!/fetch\(|sendBeacon|useMutation|convex/.test(code), 'the PDF is made on the device and nothing is sent');
assert.ok(/document\.fonts\.ready/.test(code) && /requestAnimationFrame/.test(code), 'waits for fonts and one frame');
for (const sel of ['.sd-marks', '.sd-hidden', '.sd-open', '.sd-score', '.sd-status']) assert.ok(code.includes(sel), 'leaves out ' + sel);
assert.ok(/paintStrokes\(octx, st, STAGE\.w, STAGE\.h, STAGE\.h \/ STROKE_REF_H\)/.test(code), 'strokes use the presenter painter over the same stage');

// The slide the PDF draws is the presenter's own component: unrevealed, plain choices (no marks), a fixed stage.
const SL = read('Slides.tsx');
const mount = SL.slice(SL.indexOf('function mountFace'), SL.indexOf('type FsDoc'));
assert.ok(/revealed=\{false\}/.test(mount) && /<SlideFace/.test(mount), 'the PDF mounts the presenter slide, unrevealed');
assert.ok(!/onChoose|Choices/.test(mount), 'no answer marks in the PDF');
assert.ok(/flushSync\(/.test(mount) && /createRoot\(host\)/.test(mount), 'mounted into the fixed stage before it is measured');
assert.ok(SL.includes('deckPdf(slides, (n) => visibleStrokes(strokes.current.get(n) ?? []), mountFace)'), 'Download PDF uses mountFace');

console.log('slide pdf checks ok');
