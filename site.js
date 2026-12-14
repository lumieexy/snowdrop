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
  const SUBJ = { All: () => true, Maths: s => s === 'Maths', Science: s => /Physics|Chemistry|Science|Biology/.test(s), Physics: s => s === 'Physics', Chemistry: s => s === 'Chemistry', Biology: s => s === 'Biology', Computing: s => s === 'Computing' };
  const LEVEL = { All: () => true, Primary: l => /^P|All/.test(l), Secondary: l => /Sec|All/.test(l) };
  const pinned = ['lessons', 'paper', 'quiz'];
  let fs = 'All', fl = 'All', fq = '';
  const cards = () => {
    if (!$('grid')) return;
    const rank = k => pinned.includes(k) ? pinned.indexOf(k) : 99, ks = Object.keys(T.tools).sort((a, b) => rank(a) - rank(b) || T.tools[a].name.localeCompare(T.tools[b].name));
    const shown = ks.filter(k => { const t = T.tools[k]; return (t.subject === 'All subjects' || SUBJ[fs](t.subject)) && LEVEL[fl](t.level) && (!fq || `${t.name} ${t.subject} ${t.level} ${t.blurb}`.toLowerCase().includes(fq)); });
    $('grid').innerHTML = shown.map(k => { const t = T.tools[k]; return `<a class="toolcard" href="#t/${k}"><span class="ic"><svg viewBox="0 0 36 36" aria-hidden="true">${icon(k, t)}</svg></span><b>${T.esc(t.name)}</b><span class="meta">${T.esc(t.subject)} · ${T.esc(t.level)}</span><span>${T.esc(t.blurb)}</span></a>`; }).join('');
    $('flt').innerHTML = Object.keys(SUBJ).map(s => `<button aria-pressed="${s === fs}" data-s="${s}">${s}</button>`).join('') + '<span class="gap"></span>' + Object.keys(LEVEL).map(s => `<button aria-pressed="${s === fl}" data-l="${s}">${s === 'All' ? 'All levels' : s}</button>`).join('');
    $('count').textContent = `${shown.length} of ${ks.length} tools`;
  };
  $('tsearch')?.addEventListener('input', e => { fq = e.target.value.trim().toLowerCase(); cards(); });
  $('flt')?.addEventListener('click', e => { const d = e.target.dataset; if (d.s) fs = d.s; if (d.l) fl = d.l; cards(); });
  cards();

  const base = document.title;
  const route = () => {
    const m = location.hash.match(/^#t\/([\w-]+)/), t = m && T.tools[m[1]];
    $('home').hidden = !!t; $('view').hidden = !t;
    if (!t) { document.title = base; if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView(); return; }
    $('vt').textContent = t.name; $('vm').textContent = `${t.subject} · ${t.level}`; document.title = t.name + ' · ' + base;
    // A fresh host per opening, so a closed tool's el.isConnected turns false and its timers stop.
    const host = document.createElement('div'); $('vb').replaceChildren(host); t.mount(host);
    if (!/^#t\/[\w-]+\/.+\/./.test(location.hash)) scrollTo(0, 0);
  };
  addEventListener('hashchange', route); route();
  $('vfs').onclick = () => document.fullscreenElement ? document.exitFullscreen() : $('view').requestFullscreen?.().catch(() => { });
}
