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
  const SUBJ = { All: () => true, Classroom: s => s === 'All subjects', Labs: (s, k) => /^(chemlab|physlab|biolab|circuit)$/.test(k), Maths: s => s === 'Maths', Science: s => /Physics|Chemistry|Science|Biology/.test(s), Physics: s => s === 'Physics', Chemistry: s => s === 'Chemistry', Biology: s => s === 'Biology', Computing: s => s === 'Computing' };
  const LEVEL = { All: () => true, Primary: l => /^P|All/.test(l), Secondary: l => /Sec|All/.test(l), JC: l => /JC|All/.test(l) };
  const pinned = ['lessons', 'paper', 'quiz'];
  let fs = 'All', fl = 'All', fq = '';
  const cards = () => {
    if (!$('grid')) return;
    const rank = k => pinned.includes(k) ? pinned.indexOf(k) : 99, ks = Object.keys(T.tools).sort((a, b) => rank(a) - rank(b) || T.tools[a].name.localeCompare(T.tools[b].name));
    const shown = ks.filter(k => { const t = T.tools[k]; return SUBJ[fs](t.subject, k) && LEVEL[fl](t.level) && (!fq || `${t.name} ${t.subject} ${t.level} ${t.blurb}`.toLowerCase().includes(fq)); });
    $('grid').innerHTML = shown.map(k => { const t = T.tools[k]; return `<a class="toolcard" href="#t/${k}"><span class="ic"><svg viewBox="0 0 36 36" aria-hidden="true">${icon(k, t)}</svg></span><b>${T.esc(t.name)}</b><span class="meta">${T.esc(t.subject)} · ${T.esc(t.level)}</span><span>${T.esc(t.blurb)}</span></a>`; }).join('');
    $('flt').innerHTML = Object.keys(SUBJ).map(s => `<button aria-pressed="${s === fs}" data-s="${s}">${s}</button>`).join('') + '<span class="gap"></span>' + Object.keys(LEVEL).map(s => `<button aria-pressed="${s === fl}" data-l="${s}">${s === 'All' ? 'All levels' : s}</button>`).join('');
    $('count').textContent = `${shown.length} of ${ks.length} tools`;
  };
  $('tsearch')?.addEventListener('input', e => { fq = e.target.value.trim().toLowerCase(); cards(); });
  $('flt')?.addEventListener('click', e => { const d = e.target.dataset; if (d.s) fs = d.s; if (d.l) fl = d.l; cards(); });
  cards();

  const base = document.title.split(' | ').pop(); // tool pages have "<tool> – … | Snowdrop Learning" as their title
  const route = () => {
    const m = location.hash.match(/^#t\/([\w-]+)/), t = m && T.tools[m[1]];
    $('home').hidden = !!t; $('view').hidden = !t;
    if (!t) { document.title = base; if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView(); return; }
    vws.hidden = !(T.worksheet && T.qmakers && T.qmakers[m[1]]);
    $('vt').textContent = t.name; $('vm').textContent = `${t.subject} · ${t.level}`; document.title = t.name + ' · ' + base;
    // A fresh host per opening, so a closed tool's el.isConnected turns false and its timers stop.
    // A tool coming back from the mini player or pop-out keeps its state instead.
    if (parked && parked.id === m[1]) { $('vb').replaceChildren(parked.node); parked = null; }
    else { const host = document.createElement('div'); $('vb').replaceChildren(host); t.mount(host); T.motion?.(host); }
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
    try { away = how === 'pop' ? await T.popout(node, T.tools[id].name, onBack) : T.float(node, T.tools[id].name, onBack); }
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
