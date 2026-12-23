// Remount check: in a lesson, Expert mode mounts a tool again. The old Draw bar in the question summary must go,
// so exactly one Draw bar is visible. This runs in Microsoft Edge, so it is not part of node test.js. Run it by hand:
//   NODE_PATH=<folder with playwright-core> node checks/ink-remount.js
const fs = require('fs');
const path = require('path');
const http = require('http');

if (require.main === module) {
  const { chromium } = require('playwright-core');
  const inkSrc = fs.readFileSync(path.join(__dirname, '..', 'ink.js'), 'utf8');
  // Both tools sit in one question card, as a remount does in a lesson.
  const page = `<!doctype html><html><head><meta charset="utf-8"></head><body>
<div class="has-lq"><details class="lq-card" open><summary>Questions</summary></details><div id="tool-a"></div><div id="tool-b"></div></div>
<script>globalThis.TT = globalThis.TT || {};</script>
<script>${inkSrc}</script>
<script>TT.ink(document.getElementById('tool-a')); TT.ink(document.getElementById('tool-b'));</script>
</body></html>`;
  const srv = http.createServer((q, r) => { r.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); r.end(page); });
  srv.listen(0, '127.0.0.1', async () => {
    const b = await chromium.launch({ channel: 'msedge', headless: true });
    const p = await b.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://127.0.0.1:' + srv.address().port + '/');
    const visible = await p.evaluate(() => [...document.querySelectorAll('[data-ink="draw"]')].filter(e => e.getClientRects().length).length);
    await b.close();
    srv.close();
    console.log('visible Draw bars: ' + visible + (errs.length ? ' page errors: ' + errs.join('; ') : ''));
    if (visible !== 1 || errs.length) { console.error('ink remount check FAILED'); process.exit(1); }
    console.log('ink remount check ok');
  });
}
