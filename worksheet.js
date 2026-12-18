// Printable worksheets for toolbox tools: any tool with TT.qmakers[id] prints N questions of a level with an answer key.
(TT => {
  const LV = ['Easy', 'Medium', 'Hard'];
  const FOOT = '<p class="wsfoot">Snowdrop Learning · snowdrop-learning.netlify.app</p>';
  // Only plain drawings go on the sheet: anything that could run code or load from elsewhere drops the picture.
  const safeSvg = s => typeof s === 'string' && /^<svg[\s>]/i.test(s.trim()) &&
    !/<script|foreignObject|<iframe|<image|@import|javascript:|\son[a-z]+\s*=|href\s*=\s*["']?\s*(?!#)|url\(\s*["']?\s*(?!#)/i.test(s) ? s.trim() : '';
  const str = v => v == null ? '' : String(v);
  const txt = s => `<span class="wst">${TT.esc(s)}</span>`; // pre-wrap in site.css keeps \n line breaks and code indents
  // Small seeded random (mulberry32), so a seed gives the same sheet every time.
  const seeded = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  const sheet = (title, items, apart) => {
    const qs = items.map((it, i) => `<div class="wsq"><div class="qh"><b>${i + 1}.</b><div>${txt(it.q)}` +
      (it.svg ? `<div class="fig">${it.svg}</div>` : '') +
      (it.choices ? `<ol class="wsch" type="A">${it.choices.map(c => `<li>${txt(c)}</li>`).join('')}</ol>` : '') +
      `<div class="wsans">${it.choices ? '<i></i>' : '<i></i><i></i>'}</div></div></div></div>`).join('');
    const key = items.map(it => { const k = it.choices ? it.choices.indexOf(it.a) : -1; return `<li>${k >= 0 ? 'ABCDEFGH'[k] + '. ' : ''}${txt(it.a)}</li>`; }).join('');
    return `<h1>${TT.esc(title)}</h1><table class="who"><tr><td>Name</td><td></td><td>Date</td><td></td><td>Score</td><td class="wsof">/ ${items.length}</td></tr></table>` +
      qs + FOOT + `<h2${apart ? ' class="wsbreak"' : ''}>Answers — ${TT.esc(title)}</h2><ol class="wskey">${key}</ol>` + FOOT;
  };

  // Pure builder (the checks call it): up to n different questions, 50 tries per slot, broken or null results skipped.
  const build = (id, level, n, seed, apart = true) => {
    const qm = TT.qmakers[id], name = (TT.tools && TT.tools[id] && TT.tools[id].name) || id;
    const title = `${name} — ${LV[level - 1] || 'Medium'} practice`, items = [], seen = new Set();
    const rnd = Math.random;
    if (seed != null) Math.random = seeded(seed >>> 0);
    try {
      for (let i = 0; i < n && qm; i++) for (let t = 0; t < 50; t++) {
        let r = null;
        try { r = qm.make(level); } catch { } // a broken question kind just loses its turn
        if (!r || !str(r.q).trim() || !str(r.a).trim()) continue;
        const it = { q: str(r.q), a: str(r.a), choices: Array.isArray(r.choices) ? r.choices.map(str) : null, svg: safeSvg(r.svg) };
        const key = it.q + '\u0000' + it.svg; // same question with shuffled options is still a repeat
        if (seen.has(key)) continue;
        seen.add(key); items.push(it); break;
      }
    } finally { Math.random = rnd; }
    return { title, items, html: sheet(title, items, apart) };
  };

  TT.worksheet = { build, safeSvg, sheet };
  if (typeof document === 'undefined') return;

  // The small "Print worksheet" panel: level, how many, answers apart, Print.
  TT.worksheet.open = id => {
    if (!TT.qmakers[id]) return;
    document.getElementById('wsdlg')?.remove();
    const d = document.createElement('dialog'), lv = TT.store.get('lvl', 2);
    d.id = 'wsdlg'; d.className = 'wsdlg';
    d.innerHTML = `<form method="dialog"><h2>Print worksheet</h2>
      <label>Level <select name="lv">${LV.map((l, i) => `<option value="${i + 1}"${i + 1 === lv ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
      <label>Number of questions <select name="n">${[5, 10, 15, 20].map(k => `<option${k === 10 ? ' selected' : ''}>${k}</option>`).join('')}</select></label>
      <label class="wschk"><input type="checkbox" name="sep" checked> Answers on a separate page</label>
      <p class="wsrow"><button value="cancel">Cancel</button><button value="print" class="btn">Print</button></p></form>`;
    document.body.append(d);
    d.addEventListener('close', () => {
      const f = d.querySelector('form'), go = d.returnValue === 'print';
      d.remove();
      if (!go) return;
      const w = build(id, +f.lv.value, +f.n.value, undefined, f.sep.checked);
      if (!w.items.length) { alert('This tool has no printable questions at that level. Try another level.'); return; }
      TT.worksheet.printHtml(w.html);
    });
    d.showModal();
  };
  TT.worksheet.printHtml = html => {
      let p = document.getElementById('wsdoc');
      if (!p) { p = document.createElement('div'); p.id = 'wsdoc'; p.className = 'sheet'; document.body.append(p); }
      p.innerHTML = html;
      document.body.classList.add('wsprint');
      const done = () => { document.body.classList.remove('wsprint'); removeEventListener('afterprint', done); };
      addEventListener('afterprint', done);
      try { print(); } catch { done(); }
  };
})(globalThis.TT = globalThis.TT || {});
