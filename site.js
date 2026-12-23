// Shared page script for the public site (index.html) and the tutor's room (tutor.html): toolbox grid and router.
{
  const T = TT, $ = id => document.getElementById(id);
  const IC = {
    clock: '<circle cx="18" cy="18" r="14" fill="#fff" stroke="#14161f" stroke-width="3"/><path d="M18 18V9M18 18l6 4" stroke="#14161f" stroke-width="3" stroke-linecap="round"/>',
    equation: '<text x="18" y="24" text-anchor="middle" font-family="Fredoka" font-size="17" font-weight="600" fill="#14161f">x=?</text>',
    graph: '<path d="M6 30V6M6 30h24" stroke="#14161f" stroke-width="3" fill="none"/><path d="M8 27C16 26 20 10 30 8" stroke="#e4002b" stroke-width="3" fill="none"/>',
    circuit: '<rect x="6" y="9" width="24" height="18" fill="none" stroke="#14161f" stroke-width="3"/><circle cx="30" cy="18" r="5" fill="#fff" stroke="#14161f" stroke-width="2.5"/><path d="M15 5v8M20 7v4" stroke="#14161f" stroke-width="3"/>',
    atom: '<g fill="none" stroke="#14161f" stroke-width="2.4"><ellipse cx="18" cy="18" rx="14" ry="6"/><ellipse cx="18" cy="18" rx="14" ry="6" transform="rotate(60 18 18)"/><ellipse cx="18" cy="18" rx="14" ry="6" transform="rotate(-60 18 18)"/></g><circle cx="18" cy="18" r="3.5" fill="#e4002b"/>',
    balance: '<path d="M18 6v24M8 30h20M6 12h24M6 12l-3 9h6zM30 12l-3 9h6z" stroke="#14161f" stroke-width="2.6" fill="none" stroke-linejoin="round"/>',
    board: '<rect x="4" y="6" width="28" height="20" rx="2" fill="#fff" stroke="#14161f" stroke-width="3"/><path d="M9 20l6-7 5 5 6-8" stroke="#2f54eb" stroke-width="2.6" fill="none"/><path d="M12 30h12" stroke="#14161f" stroke-width="3"/>',
    lessons: '<path d="M5 7c5-2 9-2 13 1 4-3 8-3 13-1v22c-5-2-9-2-13 1-4-3-8-3-13-1z" fill="#fff" stroke="#14161f" stroke-width="2.6" stroke-linejoin="round"/><path d="M18 8v22" stroke="#14161f" stroke-width="2.6"/>',
    paper: '<path d="M8 4h14l6 6v22H8z" fill="#fff" stroke="#14161f" stroke-width="2.6" stroke-linejoin="round"/><path d="M12 15h12M12 20h12M12 25h8" stroke="#14161f" stroke-width="2.4"/>',
    quiz: '<rect x="4" y="4" width="13" height="13" rx="3" fill="#e4002b"/><rect x="19" y="4" width="13" height="13" rx="3" fill="#2f54eb"/><rect x="4" y="19" width="13" height="13" rx="3" fill="#e8a400"/><rect x="19" y="19" width="13" height="13" rx="3" fill="#0a8754"/>'
  };
  const icon = (k, t) => (T.icons && T.icons[k]) || IC[k] || `<text x="18" y="25" text-anchor="middle" font-family="Fredoka" font-size="20" font-weight="600" fill="#14161f">${T.esc(t.name[0])}</text>`;
  const is = x => s => s === x;
  // Explicit tool lists for the two Maths courses, taken from the E and A Maths course plans (plus quadratic and simeq,
  // which those plans leave out). Tools in both lists show under both.
  const EMATHS = new Set(['algtiles', 'angles', 'arcsectors', 'areagrid', 'barmodel', 'bearings', 'circles', 'datagraph', 'equation', 'factors', 'graph', 'inequal', 'mathrules', 'matrices', 'measure', 'money', 'nets', 'numberline', 'percent', 'piechart', 'probability', 'quadratic', 'ratio', 'shapes', 'simeq', 'stats', 'stdform', 'transform', 'trig', 'venn']);
  const AMATHS = new Set(['algtiles', 'angles', 'binexp', 'calculus', 'circles', 'equation', 'graph', 'inequal', 'linearlaw', 'logs', 'mathrules', 'polydiv', 'quadratic', 'rformula', 'simeq', 'surds', 'transform', 'trig']);
  // [label, test, sub-choices]. Sub-choices only show once their subject is chosen.
  const SUBJ = {
    All: ['All subjects', () => true], English: ['English', is('English')], Chinese: ['Chinese 华文', is('Chinese')], Maths: ['Maths', is('Maths'), { 'E Maths': (_, k) => EMATHS.has(k), 'A Maths': (_, k) => AMATHS.has(k) }],
    Science: ['Science', s => /Physics|Chemistry|Science|Biology/.test(s), { Physics: is('Physics'), Chemistry: is('Chemistry'), Biology: is('Biology'), Labs: (s, k) => /^(chemlab|physlab|biolab|circuit)$/.test(k) }],
    Geography: ['Geography', s => /Geography/.test(s)], Computing: ['Computing', is('Computing')], Study: ['Study skills', is('Study skills')], Classroom: ['Classroom', is('All subjects')]
  };
  const YEARS = { Primary: [1, 6, 'P'], Secondary: [7, 10, 'Sec '], JC: [11, 12, 'JC'] };
  const pinned = ['lessons', 'paper', 'quiz'];
  // s subject, u sub-subject, l stage, y exact year, g G1/G2/G3. The last choice is remembered.
  let F = { s: 'All', u: '', l: 'All', y: 0, g: 0, ...TT.store.get('flt', {}) }, fq = '';
  if (!SUBJ[F.s]) F.s = 'All'; if (!SUBJ[F.s][2]?.[F.u]) F.u = ''; if (!YEARS[F.l]) F.l = 'All', F.y = F.g = 0;
  const fits = (k, f) => {
    const t = T.tools[k], [a, b] = T.levelSpan(t.level), Y = YEARS[f.l], [lo, hi] = f.y ? [f.y, f.y] : Y || [1, 12];
    return SUBJ[f.s][1](t.subject, k) && (!f.u || SUBJ[f.s][2][f.u](t.subject, k)) && a <= hi && b >= lo && (f.l !== 'Secondary' || !f.g || T.streamsOf(k).includes(f.g)) &&
      fq.split(/\s+/).every(w => `${t.name} ${t.subject} ${t.level} ${t.blurb} ${t.words || ''}`.toLowerCase().includes(w));
  };
  // Each icon plays for 4 seconds when its card comes on screen, then rests. Hover and focus still play it (icons.css).
  const cardIO = new IntersectionObserver(es => es.forEach(e => { const c = e.target; clearTimeout(c._t); c.classList.toggle('play', e.isIntersecting); if (e.isIntersecting) c._t = setTimeout(() => c.classList.remove('play'), 4000); }), { threshold: .6 });
  // Subject for the card colour (site.css data-sj rules).
  const sj = s => /English/.test(s) ? 'English' : /Chinese/.test(s) ? 'Chinese' : /Maths/.test(s) ? 'Maths' : /Physics|Chemistry|Biology|Science/.test(s) ? 'Science' : /Geography/.test(s) ? 'Geography' : /Computing/.test(s) ? 'Computing' : 'Other';
  const cards = () => {
    if (!$('grid')) return;
    const rank = k => pinned.includes(k) ? pinned.indexOf(k) : 99, ks = Object.keys(T.tools).sort((a, b) => rank(a) - rank(b) || T.tools[a].name.localeCompare(T.tools[b].name));
    const shown = ks.filter(k => fits(k, F)), n = f => ks.filter(k => fits(k, { ...F, ...f })).length;
    $('grid').innerHTML = shown.map(k => { const t = T.tools[k]; return `<a class="toolcard" data-sj="${sj(t.subject)}" href="#t/${k}"><span class="ic"><svg viewBox="0 0 36 36" aria-hidden="true">${icon(k, t)}</svg></span><b>${T.esc(t.name)}</b><span class="meta">${T.esc(t.subject)} · ${T.esc(t.level)}</span><span>${T.esc(t.blurb)}</span></a>`; }).join('') || '<p class="note">No tools match. Try another level or subject, or clear the filters.</p>';
    cardIO.disconnect(); $('grid').querySelectorAll('.toolcard').forEach(c => cardIO.observe(c));
    const chip = (k, v, label, f) => { const c = n(f), on = F[k] === v; return `<button aria-pressed="${on}" data-k="${k}" data-v="${v}"${c || on ? '' : ' disabled'}>${label} <small>${c}</small></button>`; };
    const group = (label, html, sub) => `<div class="filters${sub ? ' sub' : ''}" role="group" aria-label="${label}"><b>${label}</b>${html}</div>`;
    const Y = YEARS[F.l], subs = SUBJ[F.s][2], at = document.activeElement?.closest?.('#flt') && document.activeElement.dataset;
    $('flt').innerHTML = group('Level', ['All', ...Object.keys(YEARS)].map(l => chip('l', l, l === 'All' ? 'All levels' : l, { l, y: 0, g: 0 })).join('')) +
      (Y ? group('Year', chip('y', 0, 'Any', { y: 0 }) + Array.from({ length: Y[1] - Y[0] + 1 }, (_, i) => chip('y', Y[0] + i, Y[2] + (i + 1), { y: Y[0] + i })).join(''), 1) : '') +
      (F.l === 'Secondary' ? group('Course', chip('g', 0, 'Any', { g: 0 }) + [1, 2, 3].map(g => chip('g', g, 'G' + g, { g })).join(''), 1) : '') +
      group('Subject', Object.keys(SUBJ).map(s => chip('s', s, SUBJ[s][0], { s, u: '' })).join('')) +
      (subs ? group('Type', chip('u', '', F.s === 'Maths' ? 'All maths' : 'All science', { u: '' }) + Object.keys(subs).map(u => chip('u', u, u, { u })).join(''), 1) : '') +
      (F.s !== 'All' || F.l !== 'All' || fq ? '<button class="fclear" data-clear>Clear filters</button>' : '');
    if (at?.k) [...$('flt').querySelectorAll('button')].find(b => b.dataset.k === at.k && b.dataset.v === at.v)?.focus({ preventScroll: true });
    $('count').textContent = `${shown.length} of ${ks.length} tools`;
  };
  // Light or dark, the teacher's choice. Remembered on this device; with no choice the page follows the device.
  const tb = $('themeBtn'), now = () => document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const paintTheme = () => { if (tb) tb.textContent = now() === 'dark' ? 'Light mode' : 'Dark mode'; };
  tb?.addEventListener('click', () => { const next = now() === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = next; try { localStorage.setItem('snow-theme', next); } catch (e) { } paintTheme(); });
  paintTheme();
  $('tsearch')?.addEventListener('input', e => { fq = e.target.value.trim().toLowerCase(); cards(); });
  $('flt')?.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const { k, v } = b.dataset;
    if (!k) { F = { s: 'All', u: '', l: 'All', y: 0, g: 0 }; fq = $('tsearch').value = ''; }
    else { F[k] = k === 'y' || k === 'g' ? +v : v; if (k === 'l') F.y = F.g = 0; if (k === 's') F.u = ''; }
    T.store.set('flt', F);
    // The language tools open at the level picked here.
    const band = F.l === 'Primary' && F.y ? Math.ceil(F.y / 2) - 1 : F.l === 'Secondary' && F.g ? 2 + F.g : -1;
    if (band >= 0) T.store.set('band', band);
    cards();
  });
  cards();

  const base = document.title.split(' | ').pop(); // tool pages have "<tool> – … | Snowdrop Learning" as their title
  const route = () => {
    const m = location.hash.match(/^#t\/([\w-]+)/), t = m && T.own(T.tools, m[1]);
    $('home').hidden = !!t; $('view').hidden = !t;
    if (!t) { document.title = base; if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView(); return; }
    vws.hidden = !(T.worksheet && T.own(T.qmakers, m[1])); vmy.hidden = !T.myset || pinned.includes(m[1]);
    $('vt').textContent = t.name; $('vm').textContent = `${t.subject} · ${t.level}`; document.title = t.name + ' · ' + base;
    // A fresh host per opening, so a closed tool's el.isConnected turns false and its timers stop.
    // A tool coming back from the mini player or pop-out keeps its state instead.
    if (parked && parked.id === m[1]) { $('vb').replaceChildren(parked.node); parked = null; }
    else { const host = document.createElement('div'); $('vb').replaceChildren(host); t.mount(host); T.expertMode?.(host, m[1]); T.expertCard?.(host, m[1]); T.motion?.(host); T.ink?.(host); T.numbers?.(host); }
    $('vb').classList.toggle('tt-present', inClass()); teach();
    if (!/^#t\/[\w-]+\/.+\/./.test(location.hash)) scrollTo(0, 0);
  };
  // Teacher-only parts (class tt-teacher) hide while presenting; "Hide my panel" toggles them by hand.
  // Tools that change screens (quiz, worksheets) add teacher parts later, so keep checking.
  new MutationObserver(() => teach()).observe($('vb'), { childList: true, subtree: true });
  const teach = () => {
    const has = !!$('vb').querySelector('.tt-teacher');
    $('vteach').hidden = !has;
    $('vteach').textContent = $('vb').classList.contains('tt-present') ? 'Show my panel' : 'Hide my panel';
  };
  $('vteach').onclick = () => { $('vb').classList.toggle('tt-present'); teach(); };
  // Classroom mode: full screen with the teacher panel hidden. Older iPad Safari needs the webkit names;
  // where full screen is not allowed at all, the tool page fills the window instead.
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  const inClass = () => fsEl() === $('view') || $('view').classList.contains('tt-fakefs');
  const setClass = () => { $('vb').classList.toggle('tt-present', inClass()); $('vfs').textContent = inClass() ? 'Exit classroom mode' : 'Classroom mode'; teach(); };
  document.addEventListener('fullscreenchange', setClass);
  document.addEventListener('webkitfullscreenchange', setClass);

  // The bar on top of the mini player and the pop-out window. Tools inside start with their teacher panel hidden.
  const bar = (doc, title, wrap, back, close) => {
    const b = doc.createElement('div'); b.className = 'tt-bar';
    const has = !!wrap.querySelector('.tt-teacher');
    b.innerHTML = `<b>${T.esc(title)}</b><span>${has ? '<button type="button" data-a="t">Show my panel</button>' : ''}<button type="button" data-a="b">Back to page</button><button type="button" data-a="x" aria-label="Close">✕</button></span>`;
    b.onclick = e => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 't') e.target.textContent = wrap.classList.toggle('tt-present') ? 'Show my panel' : 'Hide my panel';
      else if (a === 'b') back(); else if (a === 'x') close();
    };
    return b;
  };
  // In-page mini player, like a video mini player: drag it by its bar, resize it from the corner.
  T.float = (node, title, onBack) => {
    document.querySelector('.tt-mini')?.remove();
    const box = document.createElement('div'), wrap = document.createElement('div');
    box.className = 'tt-mini'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', title + ' mini player');
    wrap.className = 'tt-host tt-present'; wrap.append(node);
    const close = () => { box.remove(); onBack(null); }; // the tool leaves the page, so its timers stop
    const back = () => { box.remove(); onBack(node); };
    const b = bar(document, title, wrap, back, close);
    b.onpointerdown = e => {
      if (e.target.closest('button')) return;
      const r = box.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
      try { b.setPointerCapture(e.pointerId); } catch { }
      b.onpointermove = m => Object.assign(box.style, { left: Math.max(0, Math.min(innerWidth - 160, m.clientX - dx)) + 'px', top: Math.max(0, Math.min(innerHeight - 48, m.clientY - dy)) + 'px', right: 'auto', bottom: 'auto' });
      b.onpointerup = () => { b.onpointermove = null; };
    };
    const grip = document.createElement('div'); grip.className = 'tt-grip'; grip.setAttribute('aria-hidden', 'true');
    grip.onpointerdown = e => {
      const r = box.getBoundingClientRect(); try { grip.setPointerCapture(e.pointerId); } catch { }
      Object.assign(box.style, { left: r.left + 'px', top: r.top + 'px', right: 'auto', bottom: 'auto' });
      grip.onpointermove = m => Object.assign(box.style, { width: Math.max(280, m.clientX - r.left) + 'px', height: Math.max(200, m.clientY - r.top) + 'px' });
      grip.onpointerup = () => { grip.onpointermove = null; };
    };
    box.append(b, wrap, grip); document.body.append(box);
    return { back };
  };
  // A separate always-on-top window you can drag anywhere, even onto a projector screen (Chrome and Edge on a computer).
  T.canPop = 'documentPictureInPicture' in window;
  T.popout = async (node, title, onBack) => {
    const pw = await documentPictureInPicture.requestWindow({ width: 820, height: 600 });
    for (const ss of document.styleSheets) {
      try { const st = pw.document.createElement('style'); st.textContent = [...ss.cssRules].map(r => r.cssText).join('\n'); pw.document.head.append(st); }
      catch { if (ss.href) { const l = pw.document.createElement('link'); l.rel = 'stylesheet'; l.href = ss.href; pw.document.head.append(l); } }
    }
    pw.document.title = title; pw.document.body.className = 'tt-pip';
    const wrap = pw.document.createElement('div'); wrap.className = 'tt-host tt-present'; wrap.append(node);
    let backing = false;
    const back = () => { backing = true; pw.close(); };
    pw.document.body.append(bar(pw.document, title, wrap, back, () => pw.close()), wrap);
    pw.addEventListener('pagehide', () => { if (!backing) node.remove(); onBack(backing ? node : null); });
    return { back };
  };

  // Mini player and pop-out: move the running tool out of the page, keep a "bring it back" note in its place.
  let parked = null, away = null;
  const curId = () => (location.hash.match(/^#t\/([\w-]+)/) || [])[1];
  const sendAway = async how => {
    const id = curId(), node = $('vb').firstElementChild;
    if (!id || !node || node.classList.contains('tt-away')) return;
    away?.back();
    // n is the tool coming back, or null when the mini player or window was closed (the tool then reopens fresh).
    const onBack = n => { away = null; parked = n ? { id, node: n } : null; if (curId() === id) route(); else if (n) location.hash = '#t/' + id; };
    try { away = how === 'pop' ? await T.popout(node, T.own(T.tools, id).name, onBack) : T.float(node, T.own(T.tools, id).name, onBack); }
    catch { return; } // the browser refused the pop-out window
    const note = document.createElement('div');
    note.className = 'tt-away note';
    note.innerHTML = `This tool is in the ${how === 'pop' ? 'pop-out window' : 'mini player'}. <button type="button">Bring it back here</button>`;
    note.querySelector('button').onclick = () => away?.back();
    $('vb').replaceChildren(note); teach();
  };
  $('vmini').onclick = () => sendAway('mini');
  $('vpop').hidden = !T.canPop;
  $('vpop').onclick = () => sendAway('pop');
  // Print worksheet: only for tools that can make printable questions (worksheet.js).
  const vws = document.createElement('button'); vws.id = 'vws'; vws.hidden = true; vws.textContent = 'Print worksheet';
  $('vmini').after(vws); vws.onclick = () => T.worksheet.open(curId());
  const vmy = document.createElement('button'); vmy.id = 'vmy'; vmy.textContent = 'My questions';
  vws.after(vmy); vmy.onclick = () => T.myset.open(curId());

  addEventListener('hashchange', route); route();
  $('vfs').onclick = () => {
    const v = $('view'), fake = () => { v.classList.add('tt-fakefs'); setClass(); };
    if (v.classList.contains('tt-fakefs')) { v.classList.remove('tt-fakefs'); setClass(); return; }
    if (fsEl()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    const req = v.requestFullscreen || v.webkitRequestFullscreen;
    if (!req) return fake();
    try { Promise.resolve(req.call(v)).catch(fake); } catch { fake(); }
  };
}
