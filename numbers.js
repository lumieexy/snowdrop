// Hide numbers. TT.numbers(host) adds a Hide numbers button to a mounted tool (next to Draw when ink.js is there).
// Values marked data-num are covered by a solid box of the same size, so nothing moves. Tap a covered value to show only
// that one; tap it again to cover it. Show numbers shows them all. Covers are put back after every redraw, so values stay
// covered while the tool keeps updating. Nothing is saved. Plain JS, no dependencies, styles itself.
(TT => {
  const SVGNS = 'http://www.w3.org/2000/svg';
  const CSS = `
    .num-hid{color:transparent!important;background:var(--ink,#14161f);border-radius:4px;cursor:pointer}
    .num-bar{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}
    .num-btn{min-height:44px;min-width:44px;padding:6px 12px;font:700 14px Nunito,sans-serif;border-radius:10px;border:2px solid var(--line,#cdd3e0);background:var(--soft,#f2f4f9);color:var(--ink,#14161f);cursor:pointer}
    @media print{.num-bar{display:none!important}}
  `;
  let styled = false;
  const style = () => { if (styled) return; styled = true; const s = document.createElement('style'); s.id = 'num-css'; s.textContent = CSS; document.head.append(s); };

  TT.numbers = host => {
    // The button is always made, but stays hidden while nothing is marked, and appears when a tab marks values later.
    style();
    let all = false;              // true: every marked value is covered except the ones shown one by one
    const shown = new Set();       // indexes of values shown while the rest are covered
    const marks = () => [...host.querySelectorAll('[data-num]')];

    // Find the bar to sit in: the Draw bar from ink.js if it is there, otherwise a bar of its own.
    let bar = host.inkBar || host.querySelector('.ink-bar');
    if (!bar) { bar = document.createElement('div'); bar.className = 'num-bar'; host.prepend(bar); }
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'num-btn'; btn.dataset.numBtn = '1';
    const draw = bar.querySelector('[data-ink="draw"]');
    draw ? draw.after(btn) : bar.prepend(btn);
    btn.onclick = () => { all = !all; shown.clear(); run(); };

    // Cover what should be covered. Runs with the observer off, so its own changes do not trigger it again.
    const apply = () => {
      host.querySelectorAll('.num-cover').forEach(c => c.remove());
      const els = marks();
      els.forEach((el, i) => {
        const hide = all && !shown.has(i);
        el.dataset.numIdx = String(i);
        if (el instanceof SVGElement) {
          el.style.visibility = hide ? 'hidden' : '';
          if (hide && el.parentNode && el.getBBox) {
            try {
              const b = el.getBBox(), r = document.createElementNS(SVGNS, 'rect');
              r.setAttribute('x', b.x - 2); r.setAttribute('y', b.y - 1); r.setAttribute('width', b.width + 4); r.setAttribute('height', b.height + 2);
              r.setAttribute('class', 'num-cover'); r.dataset.numIdx = String(i); r.style.cursor = 'pointer';
              r.style.fill = 'var(--ink,#14161f)'; r.setAttribute('rx', '3');
              el.parentNode.append(r);
            } catch (_) { /* not rendered yet: the next redraw covers it */ }
          }
        } else {
          el.classList.toggle('num-hid', hide);
        }
        if (hide) el.setAttribute('aria-hidden', 'true'); else el.removeAttribute('aria-hidden');
      });
      btn.hidden = !els.length;
      if (bar.classList.contains('num-bar')) bar.hidden = !els.length;
      btn.textContent = all ? 'Show numbers' : 'Hide numbers';
      btn.setAttribute('aria-pressed', String(all));
    };

    // Tap a covered value to show only it (and tap again to cover it), while numbers are hidden.
    host.addEventListener('click', e => {
      if (!all) return;
      const t = e.target.closest?.('[data-num-idx]');
      if (!t || t.dataset.numBtn) return;
      const i = +t.dataset.numIdx;
      shown.has(i) ? shown.delete(i) : shown.add(i);
      run();
      e.stopPropagation();
    }, true);

    // A redraw replaces the marked values: cover them again straight away. The observer is off while we change the page.
    const opts = { childList: true, subtree: true, characterData: true };
    const mo = new MutationObserver(() => run());
    const run = () => { mo.disconnect(); apply(); mo.observe(host, opts); };
    run();
    return { get hidden() { return all; }, toggle: () => btn.click() };
  };
})(globalThis.TT = globalThis.TT || {});
