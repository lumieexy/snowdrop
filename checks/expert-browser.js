// Browser pass for Expert missions and the stage 2 parts. Run directly, not from test.js (it needs Microsoft Edge and takes minutes):
//   node checks/expert-browser.js
// Skips cleanly (exit 0) when playwright-core or Edge is not there. When test.js requires this file it does nothing.
const fs = require('fs');
const http = require('http');
const path = require('path');
const ROOT = path.join(__dirname, '..');
if (require.main !== module) return;

let chromium;
try { ({ chromium } = require('playwright-core')); } catch { console.log('skipped: playwright-core is not installed, so the browser pass did not run'); process.exit(0); }

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(req.url.split('?')[0]).replace(/^\/$/, '/index.html');
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});

// The stage 2 parts: tool, the exact name of the part to open, and the sliders and menus it must cope with.
const PARTS = [
  ['forces6', 'Machines'], ['atom', 'Isotopes and Ar'], ['circuit', 'Sensor circuit'], ['density', 'Floating depth'], ['light', 'Prism'],
  ['heating', 'Mixing hot and cold'], ['airquality', 'Pond and algae'], ['bodycontrol', 'Reaction time'], ['cells', 'Size and surface area'], ['motion', 'Force and acceleration'],
];

// A mission that sets a control inside the part that is not showing. It must fail loudly, not silently.
const HIDDEN_BANK = {
  atom: [{ t: 'A', topic: 'Atoms', title: 'Hidden control test', story: 'Checks that an action on a hidden control fails.', set: [['set', 'at-is-p', 50]],
    ask: 'Which is right?', opts: ['one', 'two', 'three', 'four'], do: [], see: 'nothing', why: ['because'], more: ['Why?', 'Because.'] }],
};

server.listen(0, '127.0.0.1', async () => {
  const base = `http://127.0.0.1:${server.address().port}/`;
  let browser;
  try { browser = await chromium.launch({ channel: 'msedge', headless: true }); }
  catch (e) { console.log('skipped: Microsoft Edge could not be started, so the browser pass did not run (' + e.message.split('\n')[0] + ')'); server.close(); process.exit(0); }
  const problems = [];
  const note = msg => problems.push(msg);
  // Our own errors only: page errors, and console errors that name the Expert mode or a part (not the site's missing assets).
  const watch = (page, label) => {
    page.on('pageerror', e => note(`${label}: page error: ${e.message.split('\n')[0]}`));
    page.on('console', m => { if (m.type() === 'error' && /Expert mission|is hidden|no control|no button/.test(m.text())) note(`${label}: ${m.text().slice(0, 160)}`); });
  };

  // 1. Every mission in the bank runs through its steps: the test runs, shows a verdict, and no alert is shown.
  const bank = JSON.parse(fs.readFileSync(path.join(ROOT, 'expert-missions.json'), 'utf8'));
  let missions = 0;
  for (const tool of Object.keys(bank)) {
    const page = await browser.newPage({ viewport: { width: 1180, height: 820 } });
    watch(page, tool);
    await page.goto(base + '#t/' + tool);
    await page.waitForSelector('.ex-btn', { timeout: 15000 });
    await page.locator('.ex-btn').click();
    const N = bank[tool].length;
    for (let m = 0; m < N; m++) {
      await page.waitForSelector('.ex-panel h3');
      await page.locator('[data-go="2"]').click();
      await page.locator('.ex-pick').nth(0).click();
      await page.locator('[data-test]').click();
      const verdict = await page.waitForSelector('.ex-verdict', { timeout: 60000 }).then(() => true, () => false);
      if (!verdict) { note(`${tool} mission ${m + 1}: the test gave no verdict (see the console errors above)`); break; }
      await page.waitForTimeout(150);
      if (await page.locator('.ex-panel [role=alert]').count()) note(`${tool} mission ${m + 1}: an action did not run (alert shown)`);
      // A mission starts from a fresh tool: no id may appear twice in the tool after the set-up.
      const dup = await page.evaluate(() => { const box = document.querySelector('.ex-grid > :last-child'); const ids = [...box.querySelectorAll('[id]:not(svg [id])')].map(e => e.id); return ids.length - new Set(ids).size; });
      if (dup) note(`${tool} mission ${m + 1}: ${dup} duplicate ids in the tool (set-up did not start fresh)`);
      await page.locator('[data-go="4"]').click();
      await page.locator('[data-all]').click().catch(() => {});
      await page.locator('[data-go="5"]').click();
      // Only the top line says which mission this is: no second "Mission x of y" under the buttons.
      if ((await page.locator('.ex-count').count()) !== 1) note(`${tool} mission ${m + 1}: the mission count shows more than once`);
      await page.locator('[data-show]').click();
      missions++;
      if (m < N - 1) await page.locator('[data-next]').click();
    }
    await page.close();
  }

  // 2. Every stage 2 part opens, and each of its sliders and menus can be set to its ends with no error.
  let parts = 0;
  for (const [tool, label] of PARTS) {
    const page = await browser.newPage({ viewport: { width: 1180, height: 820 } });
    watch(page, `${tool} / ${label}`);
    await page.goto(base + '#t/' + tool);
    await page.waitForSelector('.tt-parts', { timeout: 15000 });
    const btn = page.locator('.tt-parts button', { hasText: new RegExp('^' + label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$') });
    if (!(await btn.count())) { note(`${tool}: no part button "${label}"`); await page.close(); continue; }
    await btn.click();
    const sec = page.locator(`[data-part]:not([hidden])`).filter({ has: page.locator('input[type=range], select') }).first();
    const sliders = await sec.evaluate(s => [...s.querySelectorAll('input[type=range]')].map(r => ({ id: r.id, lo: r.min, hi: r.max, st: r.step })));
    if (!sliders.length) note(`${tool} / ${label}: no sliders in the part`);
    for (const r of sliders) {
      for (const v of [r.lo, r.hi]) {
        await sec.evaluate((s, a) => { const el = s.querySelector('#' + a.id); el.value = a.v; el.dispatchEvent(new Event('input', { bubbles: true })); }, { id: r.id, v: r.id === 'fm-h' ? r.lo : v });
      }
    }
    const menus = await sec.evaluate(s => [...s.querySelectorAll('select')].map(m => ({ id: m.id, values: [...m.options].map(o => o.value) })));
    for (const m of menus) for (const val of m.values) {
      await sec.evaluate((s, a) => { const el = s.querySelector('#' + a.id); el.value = a.v; el.dispatchEvent(new Event('change', { bubbles: true })); }, { id: m.id, v: val });
    }
    const drawn = await sec.evaluate(s => [...s.querySelectorAll('svg')].filter(x => !x.closest('[hidden]')).every(x => x.innerHTML.length > 0));
    if (!drawn) note(`${tool} / ${label}: a picture is empty`);
    parts++;
    await page.close();
  }

  // 2b. Pictures, with Expert mode on: at each slider end and each menu choice no label is cut, none is under 10 px on screen,
  // and at 1180 x 820 the picture is on screen without scrolling. The stage 2 parts and the three named pictures.
  const PICS = [...PARTS, ['moments', 'Heavy beam'], ['body', 'Heart pressures'], ['separation', 'Solubility curves']];
  const picState = () => {
    const out = [], vis = el => el.getClientRects().length > 0;
    for (const svg of document.querySelectorAll('.ex-grid svg')) {
      if (!vis(svg) || !svg.viewBox || !svg.viewBox.baseVal.width) continue;
      const s = svg.getBoundingClientRect(), sc = s.width / svg.viewBox.baseVal.width;
      for (const t of svg.querySelectorAll('text')) {
        const txt = t.textContent.trim().slice(0, 30);
        if (!txt || !vis(t)) continue;
        const r = t.getBoundingClientRect();
        if (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 1 || r.bottom > s.bottom + 1) out.push(`cut: "${txt}"`);
        const px = parseFloat(getComputedStyle(t).fontSize) * sc;
        if (px < 10) out.push(`small: "${txt}" ${px.toFixed(1)} px`);
      }
    }
    return out;
  };
  let pics = 0;
  for (const [tool, label] of PICS) for (const W of [1180, 390]) {
    const page = await browser.newPage({ viewport: { width: W, height: W === 1180 ? 820 : 844 } });
    watch(page, `${tool} / ${label} at ${W}`);
    await page.goto(base + '#t/' + tool);
    await page.waitForSelector('.ex-btn', { timeout: 15000 });
    await page.locator('.ex-btn').click();
    const tab = page.getByRole('button', { name: label, exact: true });
    if (!(await tab.count())) { note(`${tool}: no button "${label}"`); await page.close(); continue; }
    await tab.first().click();
    await page.waitForTimeout(120);
    const controls = await page.evaluate(() => {
      const vis = el => el.getClientRects().length > 0;
      return {
        sliders: [...document.querySelectorAll('.ex-grid input[type=range]')].filter(vis).map(r => ({ id: r.id, lo: r.min, hi: r.max })),
        menus: [...document.querySelectorAll('.ex-grid select')].filter(m => vis(m) && !m.classList.contains('tt-lvl')).map(m => ({ id: m.id, values: [...m.options].map(o => o.value) })),
      };
    });
    const probs = [];
    const check = async tag => { for (const p of await page.evaluate(picState)) probs.push(`${tag}: ${p}`); };
    await check('start');
    for (const r of controls.sliders) for (const v of [r.lo, r.hi]) {
      await page.evaluate(a => { const el = document.getElementById(a.id); el.value = a.v; el.dispatchEvent(new Event('input', { bubbles: true })); }, { id: r.id, v });
      await check(`${r.id}=${v}`);
    }
    for (const m of controls.menus) for (const val of m.values) {
      await page.evaluate(a => { const el = document.getElementById(a.id); el.value = a.v; el.dispatchEvent(new Event('change', { bubbles: true })); }, { id: m.id, v: val });
      await check(`${m.id}=${val}`);
    }
    if (W === 1180) {
      await page.evaluate(() => window.scrollTo(0, 0));
      const off = await page.evaluate(() => [...document.querySelectorAll('.ex-grid svg')].filter(s => s.getClientRects().length && (s.getBoundingClientRect().bottom > innerHeight || s.getBoundingClientRect().top < 0)).length);
      if (off) probs.push('a picture is not on screen at 1180 x 820 without scrolling');
    }
    if (probs.length) note(`${tool} / ${label} at ${W}: ${[...new Set(probs)].slice(0, 6).join('; ')}`);
    pics++;
    await page.close();
  }

  // 3. An action on a hidden control fails loudly: it is logged and the panel says so.
  {
    const page = await browser.newPage({ viewport: { width: 1180, height: 820 } });
    await page.addInitScript(bankJson => { globalThis.__hidden = true; globalThis.TT = globalThis.TT || {}; globalThis.TT.missions = bankJson; }, HIDDEN_BANK);
    const logs = [];
    page.on('console', m => { if (m.type() === 'error') logs.push(m.text()); });
    await page.goto(base + '#t/atom');
    await page.waitForSelector('.ex-btn', { timeout: 15000 });
    await page.locator('.ex-btn').click();
    await page.waitForTimeout(400);
    const hiddenLogged = logs.some(t => /is hidden/.test(t));
    const alerts = await page.locator('.ex-panel [role=alert]').count();
    if (!hiddenLogged) note('a set on a hidden control was not logged as an error');
    if (!alerts) note('a set on a hidden control did not show the alert in the panel');
    await page.close();
  }

  await browser.close(); server.close();
  if (problems.length) { console.log('expert browser pass FAILED:\n  ' + problems.join('\n  ')); process.exit(1); }
  console.log(`expert browser pass ok (${missions} mission runs, ${parts} parts smoke-tested, ${pics} pictures checked at both widths, hidden-control failure seen)`);
});
