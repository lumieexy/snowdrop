(TT => {
  // Pure logic. Balanced groups: sizes differ by at most 1, nobody left out, no empty groups.
  TT.grp = {
    // How many groups: opts.count (clamped to 1…n) or enough groups of opts.size that none is bigger than size.
    groupCount: (n, opts) => !n ? 0 : opts.count != null ? Math.max(1, Math.min(n, Math.floor(opts.count) || 1)) : Math.ceil(n / Math.max(1, Math.floor(opts.size) || 1)),
    // Sizes for n people in k groups, biggest first: 26 in 4 → [7, 7, 6, 6].
    sizes: (n, k) => Array.from({ length: k }, (_, i) => Math.floor(n / k) + (i < n % k ? 1 : 0)),
    makeGroups(names, opts, rng = Math.random) {
      const a = names.slice(), k = TT.grp.groupCount(a.length, opts);
      for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      let at = 0;
      return TT.grp.sizes(a.length, k).map(s => a.slice(at, at += s));
    }
  };
  const G = TT.grp;
  const SAMPLE = ['Aisyah', 'Wei Ling', 'Arjun', 'Hui Min', 'Darren', 'Nur Iman', 'Ethan', 'Kai Xuan', 'Priya', 'Ryan', 'Siti', 'Jun Hao',
    'Chloe', 'Haziq', 'Mei Xin', 'Rahul', 'Zara', 'Jayden', 'Shu Ting', 'Farhan', 'Natalie', 'Ivan', 'Divya', 'Marcus', 'Amirah', 'Brandon'];
  const COLS = [['#3653d4', '#eef1ff'], ['#0b7a4b', '#e6f6ee'], ['#d6336c', '#fdebf2'], ['#c98a00', '#fff6dc'], ['#5f3dc4', '#f1ecff'], ['#1971c2', '#e7f2fd'], ['#b8235a', '#fbe9f0'], ['#2b8a3e', '#ebf7ed']];

  TT.tools.groups = {
    name: 'Group maker', subject: 'All subjects', level: 'All levels',
    blurb: 'Paste a class list, choose a group size or a number of groups, and deal out random balanced groups.',
    mount(el) {
      const st = { by: 'size', size: 4, count: 6 };
      el.innerHTML = `
      <style>
        .gp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px}
        .gp-card{background:#fff;border:1px solid var(--line);border-radius:16px;overflow:hidden;box-shadow:0 6px 18px rgba(22,24,31,.08);animation:gp-card .45s cubic-bezier(.2,.9,.3,1.2) both;animation-delay:var(--d)}
        .gp-card header{display:flex;align-items:center;gap:10px;padding:10px 12px;color:#fff;font:600 17px Fredoka,system-ui,sans-serif}
        .gp-card header span{margin-left:auto;font:600 13px system-ui,sans-serif;background:rgba(255,255,255,.22);border-radius:999px;padding:2px 9px}
        .gp-card ul{list-style:none;margin:0;padding:8px 10px 12px;display:flex;flex-direction:column;gap:6px}
        .gp-card li{display:flex;align-items:center;gap:8px;padding:5px 8px;border-radius:10px;font-size:15px;animation:gp-name .4s ease-out both;animation-delay:var(--d)}
        .gp-av{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;color:#fff;font:700 12px system-ui,sans-serif;flex:none}
        @keyframes gp-card{from{opacity:0;transform:translateY(18px) scale(.92)}to{opacity:1;transform:none}}
        @keyframes gp-name{from{opacity:0;transform:translateX(-10px)}to{opacity:1;transform:none}}
        .gp-ta{width:100%;min-height:170px;font-size:15px!important}
        .gp-bar{width:100%;display:block;margin-top:8px}
        @media (prefers-reduced-motion: reduce){.gp-card,.gp-card li{animation:none}}
      </style>
      <div class="split">
        <div>
          <div class="gp-grid" id="gp-grid" aria-live="polite"></div>
        </div>
        <div class="panel">
          <div class="seg" id="gp-by"><button data-by="size">Group size</button><button data-by="count">Number of groups</button></div>
          <div class="stepper" style="margin-top:10px"><label for="gp-n" id="gp-lab">People per group</label><button id="gp-dn" aria-label="Fewer">−</button><input id="gp-n" type="number" inputmode="numeric" min="1" max="30"><button id="gp-up" aria-label="More">+</button></div>
          <div class="row"><button class="pri" id="gp-go">Reshuffle</button></div>
          <div class="card"><b>The division behind it</b><p id="gp-why"></p><svg class="gp-bar" id="gp-bar" viewBox="0 0 300 30" role="img" aria-label="Group sizes"></svg></div>
          <div class="tt-teacher"><label for="gp-ta" style="margin-top:12px">Names, one per line</label>
          <textarea class="gp-ta" id="gp-ta">${SAMPLE.map(TT.esc).join('\n')}</textarea>
          <p class="note">The list is not saved: it clears when you close this tool.</p></div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id);
      const names = () => $('gp-ta').value.split(/[\n,]/).map(s => s.trim().slice(0, 40)).filter(Boolean).slice(0, 200);
      const initials = s => s.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
      const opts = () => st.by === 'size' ? { size: st.size } : { count: st.count };
      const deal = () => {
        const ns = names(), gs = G.makeGroups(ns, opts());
        if (!ns.length) { $('gp-grid').innerHTML = '<p class="note">Type some names to make groups.</p>'; $('gp-why').textContent = ''; $('gp-bar').innerHTML = ''; return; }
        $('gp-grid').innerHTML = gs.map((g, i) => {
          const [c, bg] = COLS[i % COLS.length];
          return `<section class="gp-card" style="--d:${i * 60}ms"><header style="background:linear-gradient(135deg,${c},${c}cc)">Group ${i + 1}<span>${g.length}</span></header><ul>${g.map((n, j) =>
            `<li style="background:${bg};--d:${i * 60 + 120 + j * 45}ms"><span class="gp-av" style="background:${c}">${TT.esc(initials(n))}</span>${TT.esc(n)}</li>`).join('')}</ul></section>`;
        }).join('');
        const n = ns.length, k = gs.length, q = Math.floor(n / k), r = n % k;
        const split = r ? `${r} group${r > 1 ? 's' : ''} of ${q + 1} and ${k - r} of ${q}` : `${k} group${k > 1 ? 's' : ''} of ${q}`;
        const s = st.size, sr = n % s;
        $('gp-why').textContent = st.by === 'size'
          ? `${n} ÷ ${s} = ${Math.floor(n / s)} remainder ${sr}. ` + (sr ? `${Math.floor(n / s)} full groups would leave ${sr} out, so make ${k} groups and share everyone out evenly: ${split}.` : `So ${split}.`)
          : `${n} ÷ ${k} = ${q} remainder ${r}. ` + (r ? `The ${r} left over each join a different group: ${split}.` : `So ${split}.`);
        const w = 300 / n;
        $('gp-bar').innerHTML = gs.map((g, i) => { const x = gs.slice(0, i).reduce((a, b) => a + b.length, 0) * w; return `<rect x="${(x + 1).toFixed(1)}" y="3" width="${(g.length * w - 2).toFixed(1)}" height="24" rx="6" fill="${COLS[i % COLS.length][0]}"/><text x="${(x + g.length * w / 2).toFixed(1)}" y="20" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">${g.length}</text>`; }).join('');
      };
      const sync = () => {
        el.querySelectorAll('#gp-by button').forEach(b => b.setAttribute('aria-pressed', b.dataset.by === st.by));
        $('gp-lab').textContent = st.by === 'size' ? 'People per group' : 'Number of groups';
        $('gp-n').value = st[st.by];
      };
      const setN = v => { st[st.by] = Math.max(1, Math.min(30, Math.round(v) || 1)); sync(); deal(); };
      el.querySelectorAll('#gp-by button').forEach(b => b.onclick = () => { st.by = b.dataset.by; sync(); deal(); });
      $('gp-dn').onclick = () => setN(st[st.by] - 1);
      $('gp-up').onclick = () => setN(st[st.by] + 1);
      $('gp-n').onchange = () => setN(+$('gp-n').value);
      $('gp-go').onclick = deal;
      let t = 0;
      $('gp-ta').oninput = () => { clearTimeout(t); t = setTimeout(() => el.isConnected && deal(), 500); };
      sync(); deal();
    }
  };
})(globalThis.TT = globalThis.TT || {});
