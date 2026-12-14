(TT => {
  // Pure logic. Names are tracked by index, so two pupils with the same name are still two pupils.
  TT.pk = {
    // One name per line (commas also split); blanks dropped; each name at most 40 characters; at most 200 names.
    parse: text => String(text).split(/[\n,]/).map(s => s.trim().slice(0, 40)).filter(Boolean).slice(0, 200),
    // state = { names, picked: [indices in pick order], noRepeat }. Returns { index, name, state, newRound }.
    // With noRepeat, once everyone has had a turn a new round starts (picked list cleared first).
    pickNext(state, rng = Math.random) {
      const n = state.names.length;
      if (!n) return { index: -1, name: null, state, newRound: false };
      let picked = state.picked.filter(i => i < n), newRound = false;
      if (state.noRepeat && new Set(picked).size >= n) { picked = []; newRound = true; }
      const used = new Set(picked), pool = state.noRepeat ? state.names.map((_, i) => i).filter(i => !used.has(i)) : state.names.map((_, i) => i);
      const index = pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))];
      return { index, name: state.names[index], state: { ...state, picked: [...picked, index] }, newRound };
    },
    // How many are still waiting this round.
    remaining: state => state.names.length - new Set(state.picked.filter(i => i < state.names.length)).size
  };
  const P = TT.pk;
  const SAMPLE = ['Aisyah', 'Wei Ling', 'Arjun', 'Hui Min', 'Darren', 'Nur Iman', 'Ethan', 'Kai Xuan', 'Priya', 'Ryan', 'Siti Nurhaliza', 'Jun Hao',
    'Chloe', 'Haziq', 'Mei Xin', 'Rahul', 'Zara', 'Jayden', 'Shu Ting', 'Farhan', 'Natalie', 'Ivan', 'Divya', 'Marcus'];

  TT.tools.picker = {
    name: 'Name picker', subject: 'All subjects', level: 'All levels',
    blurb: 'Paste a class list and spin a slot-machine reel to pick a name fairly, with no repeats until everyone has had a turn.',
    mount(el) {
      const still = !!(globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
      const ROW = 64, MID = 120;
      let st = { names: SAMPLE.slice(), picked: [], noRepeat: true }, spinning = false, reelY = 0, cur = '';
      el.innerHTML = `
      <style>
        .pk-pic{width:100%;max-width:520px;display:block;margin:0 auto}
        .pk-name{font:600 30px Fredoka,system-ui,sans-serif;fill:#8a91a6}
        .pk-name.pk-on{fill:var(--ink);font-size:36px}
        .pk-win .pk-frame{transition:stroke-width .3s}
        .pk-land .pk-frame{animation:pk-pop .7s ease-out}
        @keyframes pk-pop{0%{stroke-width:4}40%{stroke-width:9}100%{stroke-width:4}}
        .pk-list{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 0;padding:0;list-style:none}
        .pk-list li{background:#eef1ff;color:#2a3aa0;border:1px solid #cfd6ff;border-radius:999px;padding:4px 12px;font-size:14px;animation:pk-in .35s ease-out}
        .pk-list li:first-child{background:var(--blue);color:#fff;border-color:var(--blue)}
        @keyframes pk-in{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
        .pk-ta{width:100%;min-height:180px;font-size:15px!important}
        @media (prefers-reduced-motion: reduce){.pk-land .pk-frame,.pk-list li{animation:none}}
      </style>
      <div class="split">
        <div>
          <svg class="pk-pic" id="pk-svg" viewBox="0 0 400 240" role="img" aria-label="Name reel">
            <defs>
              <linearGradient id="pk-g-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5f7cf0"/><stop offset="1" stop-color="#5f3dc4"/></linearGradient>
              <linearGradient id="pk-g-fade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/>
                <stop offset=".7" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient>
              <clipPath id="pk-clip"><rect x="30" y="20" width="340" height="200" rx="16"/></clipPath>
              <filter id="pk-f-sh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#16181f" flood-opacity=".22"/></filter>
            </defs>
            <rect x="14" y="6" width="372" height="228" rx="26" fill="url(#pk-g-body)" filter="url(#pk-f-sh)"/>
            <rect x="30" y="20" width="340" height="200" rx="16" fill="#fff"/>
            <g clip-path="url(#pk-clip)"><g id="pk-reel"></g></g>
            <rect x="30" y="20" width="340" height="200" rx="16" fill="url(#pk-g-fade)" pointer-events="none"/>
            <g class="pk-win" id="pk-win">
              <rect class="pk-frame" x="40" y="${MID - ROW / 2}" width="320" height="${ROW}" rx="12" fill="none" stroke="#f2a900" stroke-width="4"/>
              <path d="M30 ${MID - 12} l14 12 l-14 12z M370 ${MID - 12} l-14 12 l14 12z" fill="#f2a900"/>
            </g>
          </svg>
          <p class="big" id="pk-out" aria-live="polite" style="text-align:center"></p>
        </div>
        <div class="panel">
          <div class="row"><button class="pri" id="pk-go">Spin</button><button id="pk-rs">Reset picks</button></div>
          <div class="row"><label><input type="checkbox" id="pk-nr" checked> No repeats until everyone has been picked</label></div>
          <ul class="facts" id="pk-f"></ul>
          <b>Picked so far</b> <small>(newest first)</small>
          <ol class="pk-list" id="pk-list"></ol>
          <div class="tt-teacher"><label for="pk-ta" style="margin-top:12px">Names, one per line</label>
          <textarea class="pk-ta" id="pk-ta">${SAMPLE.map(TT.esc).join('\n')}</textarea>
          <p class="note">The list is not saved: it clears when you close this tool.</p></div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id);
      const reel = $('pk-reel');
      // The reel: a strip of names; reelY is how far it has scrolled (px). Row i sits at y = MID + i*ROW - reelY.
      let strip = [];
      const paint = () => {
        const first = Math.max(0, Math.floor((reelY - MID) / ROW) - 1);
        let h = '';
        for (let i = first; i < Math.min(strip.length, first + 6); i++) {
          const y = MID + i * ROW - reelY, on = Math.abs(y - MID) < ROW / 2;
          h += `<text class="pk-name${on ? ' pk-on' : ''}" x="200" y="${(y + 11).toFixed(1)}" text-anchor="middle">${TT.esc(strip[i].length > 22 ? strip[i].slice(0, 21) + '…' : strip[i])}</text>`;
        }
        reel.innerHTML = h;
      };
      const facts = () => {
        const left = P.remaining(st), n = st.names.length;
        $('pk-f').innerHTML = n ? `<li><b>${n}</b> names in the list</li>` + (st.noRepeat ? `<li><b>${left}</b> still to be picked this round</li><li>Chance for each of them now: <b>1/${left || n}</b></li>` : `<li>Every pick, each name has the same chance: <b>1/${n}</b></li>`) : '<li>Type some names first.</li>';
        $('pk-list').innerHTML = st.picked.slice().reverse().map(i => `<li>${TT.esc(st.names[i])}</li>`).join('');
      };
      const show = (name, newRound) => {
        cur = name; spinning = false; $('pk-go').disabled = false;
        $('pk-out').textContent = name + (newRound ? ' (new round)' : '');
        const w = $('pk-win'); w.classList.remove('pk-land'); w.getBoundingClientRect(); w.classList.add('pk-land');
        facts();
      };
      const spin = () => {
        if (spinning) return;
        const r = P.pickNext(st, Math.random);
        if (r.index < 0) { $('pk-out').textContent = 'Add some names first.'; return; }
        st = r.state;
        const filler = Array.from({ length: 28 }, () => TT.pick(st.names));
        strip = [cur || TT.pick(st.names), ...filler, r.name, TT.pick(st.names), TT.pick(st.names)];
        const target = (strip.length - 3) * ROW;
        if (still) { reelY = target; paint(); show(r.name, r.newRound); return; }
        spinning = true; $('pk-go').disabled = true; $('pk-out').textContent = '…';
        const t0 = performance.now(), dur = 2600;
        reelY = 0;
        const step = now => {
          if (!el.isConnected) return;
          const t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - t, 4);
          reelY = target * e; paint();
          if (t < 1) requestAnimationFrame(step); else show(r.name, r.newRound);
        };
        requestAnimationFrame(step);
      };
      $('pk-go').onclick = spin;
      $('pk-rs').onclick = () => { st = { ...st, picked: [] }; $('pk-out').textContent = ''; facts(); };
      $('pk-nr').onchange = e => { st = { ...st, noRepeat: e.target.checked }; facts(); };
      $('pk-ta').oninput = () => { st = { ...st, names: P.parse($('pk-ta').value), picked: [] }; facts(); };
      strip = [st.names[0], st.names[1], st.names[2]]; cur = st.names[1]; reelY = ROW; paint(); facts();
    }
  };
})(globalThis.TT = globalThis.TT || {});
