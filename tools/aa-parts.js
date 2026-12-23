// Loads first (the file name sorts first): some tools build their part HTML when they load, and it uses TT.slide.
// Part tabs: a tool's top-level choice between its old view and its new parts.
// TT.parts(el, spec): spec[0] is the existing content (it is moved into its own section, shown first);
// each other entry {key, label, html, mount} becomes a hidden section, built and mounted the first time it is shown.
(TT => {
  // A labelled slider. Its readout (id + "-o") is set by the part with TT.setOut; the readout is data-num, so Hide numbers covers it.
  TT.slide = (id, label, lo, hi, step, v) => `<div class="tt-sl"><label for="${id}">${label}</label><input type="range" id="${id}" min="${lo}" max="${hi}" step="${step}" value="${v}"><output id="${id}-o" data-num></output></div>`;
  TT.setOut = (root, id, text) => { const o = root.querySelector('#' + id + '-o'); if (o) o.textContent = text; };
  // Arrow from (x1,y1) to (x2,y2): a line with a head at the end.
  TT.arrow = (x1, y1, x2, y2, c) => {
    const a = Math.atan2(y2 - y1, x2 - x1), hd = 9;
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="4"/><polygon points="${x2},${y2} ${(x2 - hd * Math.cos(a - 0.45)).toFixed(1)},${(y2 - hd * Math.sin(a - 0.45)).toFixed(1)} ${(x2 - hd * Math.cos(a + 0.45)).toFixed(1)},${(y2 - hd * Math.sin(a + 0.45)).toFixed(1)}" fill="${c}"/>`;
  };

  TT.parts = (el, spec) => {
    // Stub elements (the old tests mount tools without a DOM) have no document: nothing to build there.
    if (!el.ownerDocument?.createElement) return null;
    const doc = el.ownerDocument;
    const bar = doc.createElement('div');
    bar.className = 'seg tt-parts'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Part');
    bar.innerHTML = spec.map((p, i) => `<button type="button" data-part="${p.key}" aria-pressed="${i === 0}">${TT.esc(p.label)}</button>`).join('');
    const old = doc.createElement('div');
    old.dataset.part = spec[0].key;
    while (el.firstChild) old.appendChild(el.firstChild);
    el.append(bar, old);
    const secs = { [spec[0].key]: old };
    for (const p of spec.slice(1)) {
      const s = doc.createElement('div');
      s.dataset.part = p.key; s.hidden = true; s.innerHTML = p.html;
      el.appendChild(s); secs[p.key] = s;
    }
    const show = key => {
      const p = spec.find(x => x.key === key);
      if (!p) return;
      for (const [k, s] of Object.entries(secs)) s.hidden = k !== key;
      bar.querySelectorAll('[data-part]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.part === key)));
      if (p.mount && !p.mounted) { p.mounted = true; p.mount(secs[key]); }
    };
    bar.onclick = ev => { const b = ev.target.closest('[data-part]'); if (b && bar.contains(b)) show(b.dataset.part); };
    return { show, bar, sections: secs };
  };
})(globalThis.TT = globalThis.TT || {});
