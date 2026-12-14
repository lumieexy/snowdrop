(TT => {
  // Pure logic. Spinner convention: the pointer is at the top; the wheel turns clockwise by `angle` degrees;
  // sector i covers [i·s, (i+1)·s) measured clockwise from the top of the unturned wheel (s = 360/n).
  const mod = (a, m) => ((a % m) + m) % m;
  TT.dc = {
    sectorAt: (angle, n) => Math.min(n - 1, Math.floor(mod(-angle, 360) / (360 / n))),
    // A final angle, `turns` full turns past `cur`, that stops inside sector i. j in [-0.5, 0.5] moves it off-centre.
    spinTarget(cur, i, n, turns = 5, j = 0) {
      const s = 360 / n, m = mod(-(i + .5 + .8 * j) * s, 360);
      return cur - mod(cur, 360) + 360 * turns + m;
    },
    // Pip positions on a 3×3 grid [column, row] for a die face 1–6.
    pips: v => ({ 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[v] || []).map(k => [k % 3, Math.floor(k / 3)]),
    // Probability of each total when k dice are rolled: { 2: 1/36, ... } for k = 2.
    sumProbs(k) {
      let d = { 0: 1 };
      for (let r = 0; r < k; r++) { const e = {}; for (const [s, p] of Object.entries(d)) for (let f = 1; f <= 6; f++) e[+s + f] = (e[+s + f] || 0) + p / 6; d = e; }
      return d;
    },
    tally: (counts, key) => ({ ...counts, [key]: (counts[key] || 0) + 1 }),
    total: counts => Object.values(counts).reduce((a, b) => a + b, 0),
    relFreq(counts) { const t = TT.dc.total(counts), o = {}; for (const k in counts) o[k] = t ? counts[k] / t : 0; return o; },
    // Spinner labels → theoretical probability of each distinct label (repeats add up).
    labelProbs(labels) { const o = {}; labels.forEach(l => o[l] = (o[l] || 0) + 1 / labels.length); return o; }
  };
  const D = TT.dc;
  const NAMED = { red: '#e03131', blue: '#3653d4', green: '#0b7a4b', yellow: '#f2a900', orange: '#f76707', purple: '#5f3dc4', pink: '#d6336c', violet: '#5f3dc4' };
  const PAL = ['#3653d4', '#d6336c', '#0b7a4b', '#f2a900', '#5f3dc4', '#1971c2', '#f76707', '#2b8a3e', '#b8235a', '#845ef7', '#0c8599', '#e8590c'];
  const f1 = v => +v.toFixed(1), f2 = v => v.toFixed(2);

  TT.tools.dice = {
    name: 'Dice, spinner & coin', subject: 'All subjects', level: 'All levels',
    blurb: 'Roll dice, spin a spinner you design or flip a coin; a live tally and bar chart compare relative frequency with probability.',
    mount(el) {
      const still = !!(globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
      const st = { mode: 'dice', k: 2, faces: [3, 5], labels: ['Red', 'Blue', 'Red', 'Green', 'Red', 'Yellow'], ang: 0, coin: 'H', busy: false };
      const tl = { dice: {}, spin: {}, coin: {} };
      el.innerHTML = `
      <style>
        .dc-pic{width:100%;display:block;max-width:520px;margin:0 auto}
        .dc-lab{font:600 15px system-ui,sans-serif;fill:#fff;paint-order:stroke;stroke:rgba(0,0,0,.25);stroke-width:2px}
        .dc-ax{font:12px system-ui,sans-serif;fill:var(--muted)}
        .dc-big{font:700 30px Fredoka,system-ui,sans-serif;fill:var(--ink)}
        .dc-in{width:100%}
      </style>
      <div class="seg" id="dc-m"><button data-m="dice">Dice</button><button data-m="spin">Spinner</button><button data-m="coin">Coin</button></div>
      <div class="split" style="margin-top:12px">
        <div>
          <svg class="dc-pic" id="dc-stage" viewBox="0 0 400 280" role="img" aria-label="Dice">
            <defs>
              <linearGradient id="dc-g-die" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e3e7f1"/></linearGradient>
              <radialGradient id="dc-g-pip" cx=".35" cy=".35" r=".8"><stop offset="0" stop-color="#4a5068"/><stop offset="1" stop-color="#16181f"/></radialGradient>
              <radialGradient id="dc-g-gold" cx=".38" cy=".32" r=".85"><stop offset="0" stop-color="#ffe9a3"/><stop offset=".55" stop-color="#f2c14e"/><stop offset="1" stop-color="#b8860b"/></radialGradient>
              <radialGradient id="dc-g-silver" cx=".38" cy=".32" r=".85"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#c9ced8"/><stop offset="1" stop-color="#868d9c"/></radialGradient>
              <radialGradient id="dc-g-shine" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
              <linearGradient id="dc-g-rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a5068"/><stop offset="1" stop-color="#16181f"/></linearGradient>
              <filter id="dc-f-sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#16181f" flood-opacity=".22"/></filter>
            </defs>
            <g id="dc-g"></g>
          </svg>
          <p class="big" id="dc-out" aria-live="polite" style="text-align:center;margin:4px 0"></p>
          <svg class="dc-pic" id="dc-chart" viewBox="0 0 400 210" role="img" aria-label="Tally bar chart"></svg>
        </div>
        <div class="panel">
          <div id="dc-c-dice">
            <div class="stepper"><label for="dc-k">Number of dice</label><button id="dc-kd" aria-label="Fewer dice">−</button><input id="dc-k" type="number" min="1" max="6" value="2"><button id="dc-ku" aria-label="More dice">+</button></div>
          </div>
          <div id="dc-c-spin">
            <label for="dc-lb">Sections, separated by commas (2 to 12)</label>
            <input class="dc-in" id="dc-lb" value="Red, Blue, Red, Green, Red, Yellow">
            <p class="note">Repeat a label to make it more likely.</p>
          </div>
          <div class="row"><button class="pri" id="dc-go">Roll</button><button id="dc-10">Do it 10 times</button><button id="dc-100">100 times</button><button id="dc-rs">Clear tally</button></div>
          <ul class="facts" id="dc-f"></ul>
          <p class="note">Dashed lines show the theoretical probability. The more trials you do, the closer the bars usually get to them.</p>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id);
      const g = $('dc-g');

      // ---------- drawing ----------
      const die = (cx, cy, s, v, rot = 0) => `<g transform="translate(${f1(cx)} ${f1(cy)}) rotate(${f1(rot)})" filter="url(#dc-f-sh)">
        <rect x="${-s / 2}" y="${-s / 2}" width="${s}" height="${s}" rx="${s * .18}" fill="url(#dc-g-die)" stroke="#c3c8d6" stroke-width="1.5"/>
        ${D.pips(v).map(([c, r]) => `<circle cx="${f1((c - 1) * s * .28)}" cy="${f1((r - 1) * s * .28)}" r="${f1(s * .085)}" fill="url(#dc-g-pip)"/>`).join('')}</g>`;
      const diceScene = (faces, wob = []) => {
        const n = faces.length, cols = n <= 3 ? n : 3, rows = Math.ceil(n / cols), s = n === 1 ? 130 : n <= 3 ? 100 : 86;
        return faces.map((v, i) => {
          const c = i % cols, r = Math.floor(i / cols), inRow = r === rows - 1 ? n - r * cols : cols;
          const w = wob[i] || [0, 0, 0];
          return die(200 + (c - (inRow - 1) / 2) * (s + 26) + w[0], 140 + (r - (rows - 1) / 2) * (s + 24) + w[1], s, v, w[2]);
        }).join('');
      };
      const colourOf = (() => { const m = {}; return (lab, i) => m[lab] || (m[lab] = NAMED[lab.toLowerCase()] || PAL[Object.keys(m).length % PAL.length]) || PAL[i]; })();
      const wheel = () => {
        const n = st.labels.length, s = 360 / n, R = 118, cx = 200, cy = 150, P = a => `${f1(cx + R * Math.sin(a * Math.PI / 180))} ${f1(cy - R * Math.cos(a * Math.PI / 180))}`;
        const secs = st.labels.map((l, i) => {
          const a0 = i * s, a1 = (i + 1) * s, mid = (a0 + a1) / 2, lr = R * .64;
          return `<path d="M${cx} ${cy}L${P(a0)}A${R} ${R} 0 ${s > 180 ? 1 : 0} 1 ${P(a1)}Z" fill="${colourOf(l, i)}" stroke="#fff" stroke-width="2.5"/>
            <text class="dc-lab" transform="translate(${f1(cx + lr * Math.sin(mid * Math.PI / 180))} ${f1(cy - lr * Math.cos(mid * Math.PI / 180))}) rotate(${f1(mid > 90 && mid < 270 ? mid + 180 : mid)})" text-anchor="middle" dy="5">${TT.esc(l.length > 10 ? l.slice(0, 9) + '…' : l)}</text>`;
        }).join('');
        return `<circle cx="${cx}" cy="${cy + 6}" r="${R + 10}" fill="#16181f" opacity=".12"/>
          <circle cx="${cx}" cy="${cy}" r="${R + 9}" fill="url(#dc-g-rim)"/>
          <g id="dc-wheel" transform="rotate(${f1(st.ang)} ${cx} ${cy})">${secs}</g>
          <circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#dc-g-shine)" pointer-events="none"/>
          <circle cx="${cx}" cy="${cy}" r="16" fill="url(#dc-g-silver)" stroke="#6b7283" stroke-width="1.5"/>
          <path d="M${cx - 15} 14 L${cx + 15} 14 L${cx} 46 Z" fill="#16181f" stroke="#fff" stroke-width="2.5" stroke-linejoin="round" filter="url(#dc-f-sh)"/>`;
      };
      const coin = (face, sy = 1, lift = 0) => {
        const cx = 200, cy = 150 - lift, r = 74, gold = face === 'H';
        return `<ellipse cx="${cx}" cy="250" rx="${f1(70 - lift * .25)}" ry="${f1(10 - lift * .03)}" fill="#16181f" opacity="${f2(.18 - lift * .0007)}"/>
          <g transform="translate(${cx} ${f1(cy)}) scale(1 ${Math.max(.04, Math.abs(sy)).toFixed(3)})" filter="url(#dc-f-sh)">
            <circle r="${r}" fill="url(#dc-g-${gold ? 'gold' : 'silver'})" stroke="${gold ? '#9a6d00' : '#6b7283'}" stroke-width="3"/>
            <circle r="${r - 11}" fill="none" stroke="${gold ? '#b8860b' : '#868d9c'}" stroke-width="2" stroke-dasharray="3 4"/>
            <text y="18" text-anchor="middle" style="font:700 56px Fredoka,system-ui,sans-serif" fill="${gold ? '#7a5200' : '#4a5068'}">${face}</text>
            <text y="46" text-anchor="middle" style="font:600 11px system-ui,sans-serif;letter-spacing:.2em" fill="${gold ? '#7a5200' : '#4a5068'}">${gold ? 'HEADS' : 'TAILS'}</text>
          </g>`;
      };

      // ---------- chart and readouts ----------
      const keys = () => st.mode === 'dice' ? Array.from({ length: 5 * st.k + 1 }, (_, i) => String(st.k + i)) : st.mode === 'coin' ? ['H', 'T'] : [...new Set(st.labels)];
      const theory = () => st.mode === 'dice' ? D.sumProbs(st.k) : st.mode === 'coin' ? { H: .5, T: .5 } : D.labelProbs(st.labels);
      const chart = () => {
        const ks = keys(), c = tl[st.mode], th = theory(), rf = D.relFreq(c), N = D.total(c);
        const top = Math.max(.25, ...ks.map(k => Math.max(rf[k] || 0, th[k] || 0))) * 1.1, x0 = 34, W = 356, H = 150, y0 = 170, bw = W / ks.length;
        let h = `<line x1="${x0}" y1="${y0}" x2="${x0 + W}" y2="${y0}" stroke="#8a91a6" stroke-width="1.5"/>`;
        [0, .25, .5, .75, 1].filter(v => v <= top).forEach(v => { const y = f1(y0 - v / top * H); h += `<line x1="${x0}" y1="${y}" x2="${x0 + W}" y2="${y}" stroke="#e4e7f0"/><text class="dc-ax" x="${x0 - 6}" y="${y + 4}" text-anchor="end">${v}</text>`; });
        ks.forEach((k, i) => {
          const v = rf[k] || 0, bh = v / top * H, x = x0 + i * bw + bw * .14, w = bw * .72, col = st.mode === 'spin' ? colourOf(k, i) : st.mode === 'coin' ? (k === 'H' ? '#d4a017' : '#868d9c') : '#3653d4';
          h += `<rect class="dc-bar" x="${f1(x)}" y="${f1(y0 - bh)}" width="${f1(w)}" height="${f1(bh)}" rx="${Math.min(5, w / 4).toFixed(1)}" fill="${col}"/>`;
          if (th[k]) { const ty = f1(y0 - th[k] / top * H); h += `<line x1="${f1(x - 2)}" y1="${ty}" x2="${f1(x + w + 2)}" y2="${ty}" stroke="#16181f" stroke-width="2" stroke-dasharray="4 3"/>`; }
          if (ks.length <= 12 || i % 2 === 0) h += `<text class="dc-ax" x="${f1(x + w / 2)}" y="${y0 + 16}" text-anchor="middle">${TT.esc(k.length > 7 ? k.slice(0, 6) + '…' : k)}</text>`;
          if (ks.length <= 12 && c[k]) h += `<text class="dc-ax" x="${f1(x + w / 2)}" y="${f1(y0 - bh - 5)}" text-anchor="middle" style="fill:var(--ink);font-weight:600">${c[k]}</text>`;
        });
        h += `<text class="dc-ax" x="${x0}" y="202">Relative frequency after ${N} trial${N === 1 ? '' : 's'}</text>`;
        $('dc-chart').innerHTML = h;
        const rows = ks.filter(k => th[k]).map(k => `<li><b>${TT.esc(k)}</b>: ${c[k] || 0}/${N} = <b>${f2(rf[k] || 0)}</b> <small>(probability ${f2(th[k])})</small></li>`);
        const best = ks.reduce((a, k) => (th[k] || 0) > (th[a] || 0) ? k : a, ks[0]);
        $('dc-f').innerHTML = `<li><b>${N}</b> trials so far</li>` + (rows.length <= 8 ? rows.join('') :
          `<li>Most likely total: <b>${best}</b>, probability ${f2(th[best])}. Its relative frequency so far: <b>${f2(rf[best] || 0)}</b></li><li>Totals near the middle are likelier: more ways to make them.</li>`);
      };

      const stage = (wob) => {
        g.innerHTML = st.mode === 'dice' ? diceScene(st.faces, wob) : st.mode === 'spin' ? wheel() : coin(st.coin);
        $('dc-stage').setAttribute('aria-label', st.mode === 'dice' ? `Dice showing ${st.faces.join(', ')}` : st.mode === 'spin' ? 'Spinner' : `Coin showing ${st.coin === 'H' ? 'heads' : 'tails'}`);
      };
      const result = () => {
        $('dc-out').textContent = st.mode === 'dice' ? (st.k > 1 ? `${st.faces.join(' + ')} = ${st.faces.reduce((a, b) => a + b, 0)}` : `You rolled ${st.faces[0]}`)
          : st.mode === 'spin' ? `Landed on ${st.labels[D.sectorAt(st.ang, st.labels.length)]}` : st.coin === 'H' ? 'Heads' : 'Tails';
      };
      const anim = (dur, frame, done) => {
        if (still) { done(); return; }
        st.busy = true; $('dc-go').disabled = true;
        const t0 = performance.now();
        const step = now => {
          if (!el.isConnected) return;
          const t = Math.min(1, (now - t0) / dur);
          frame(t);
          if (t < 1) requestAnimationFrame(step); else { st.busy = false; $('dc-go').disabled = false; done(); }
        };
        requestAnimationFrame(step);
      };

      // One trial: decide the outcome first, then animate to it.
      const once = () => {
        if (st.mode === 'dice') { st.faces = Array.from({ length: st.k }, () => TT.rint(1, 6)); tl.dice = D.tally(tl.dice, String(st.faces.reduce((a, b) => a + b, 0))); }
        else if (st.mode === 'spin') { const n = st.labels.length, i = TT.rint(0, n - 1); st.from = st.ang; st.ang = D.spinTarget(st.ang, i, n, 5, Math.random() - .5); tl.spin = D.tally(tl.spin, st.labels[i]); }
        else { st.prev = st.coin; st.coin = Math.random() < .5 ? 'H' : 'T'; tl.coin = D.tally(tl.coin, st.coin); }
      };
      const go = () => {
        if (st.busy) return;
        once();
        const fin = () => { stage(); result(); chart(); };
        $('dc-out').textContent = '…';
        if (st.mode === 'dice') {
          const fin2 = st.faces.slice(), spin = fin2.map(() => (Math.random() - .5) * 120);
          let last = -1;
          anim(950, t => {
            const fr = Math.floor(t * 14);
            if (fr === last && t < 1) return; last = fr;
            const show = t < .85 ? fin2.map(() => TT.rint(1, 6)) : fin2, e = 1 - t;
            g.innerHTML = diceScene(show, fin2.map((_, i) => [Math.sin(t * 9 + i) * 14 * e, -Math.abs(Math.sin(t * Math.PI * 3)) * 26 * e, spin[i] * e]));
          }, fin);
        } else if (st.mode === 'spin') {
          const from = st.from, to = st.ang, w = $('dc-wheel');
          anim(3800, t => { const a = from + (to - from) * (1 - Math.pow(1 - t, 3)); w && w.setAttribute('transform', `rotate(${f1(a)} 200 150)`); }, fin);
        } else {
          const half = 8 + (st.coin !== st.prev ? 1 : 0), start = st.prev;
          anim(1300, t => {
            const e = 1 - Math.pow(1 - t, 2), ph = Math.PI * half * e, c = Math.cos(ph);
            g.innerHTML = coin(c >= 0 ? start : (start === 'H' ? 'T' : 'H'), c, Math.sin(Math.PI * t) * 95);
          }, fin);
        }
      };
      const many = n => { if (st.busy) return; for (let i = 0; i < n; i++) once(); if (st.mode === 'spin') st.ang %= 360; stage(); result(); chart(); };

      const setMode = m => {
        st.mode = m;
        el.querySelectorAll('#dc-m button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
        $('dc-c-dice').hidden = m !== 'dice'; $('dc-c-spin').hidden = m !== 'spin';
        $('dc-go').textContent = { dice: 'Roll', spin: 'Spin', coin: 'Flip' }[m];
        stage(); result(); chart();
      };
      const setK = v => { st.k = Math.max(1, Math.min(6, Math.round(v) || 1)); $('dc-k').value = st.k; st.faces = Array.from({ length: st.k }, (_, i) => st.faces[i] || TT.rint(1, 6)); tl.dice = {}; stage(); result(); chart(); };
      el.querySelectorAll('#dc-m button').forEach(b => b.onclick = () => !st.busy && setMode(b.dataset.m));
      $('dc-kd').onclick = () => !st.busy && setK(st.k - 1);
      $('dc-ku').onclick = () => !st.busy && setK(st.k + 1);
      $('dc-k').onchange = () => !st.busy && setK(+$('dc-k').value);
      $('dc-lb').oninput = () => {
        if (st.busy) return;
        const ls = $('dc-lb').value.split(',').map(s => s.trim().slice(0, 16)).filter(Boolean).slice(0, 12);
        if (ls.length < 2) return;
        st.labels = ls; tl.spin = {}; stage(); result(); chart();
      };
      $('dc-go').onclick = go;
      $('dc-10').onclick = () => many(10);
      $('dc-100').onclick = () => many(100);
      $('dc-rs').onclick = () => { if (!st.busy) { tl[st.mode] = {}; chart(); } };
      // Open with a few trials already in the tally, so the chart has something to show.
      ['coin', 'spin', 'dice'].forEach(m => { st.mode = m; for (let i = 0; i < 12; i++) once(); });
      st.ang %= 360;
      setMode('dice');
    }
  };
})(globalThis.TT = globalThis.TT || {});
