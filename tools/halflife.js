(TT => {
  // ---- Pure logic ----
  TT.hlRemaining = (N0, t, T) => N0 * 0.5 ** (t / T);
  TT.hlCount = (t, T) => t / T; // number of half-lives elapsed
  // Seeded random numbers (mulberry32) so a run can be replayed exactly.
  TT.hlRng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  // Chance that one nucleus decays in a time step dt, for half-life T.
  TT.hlDecayP = (T, dt) => 1 - 0.5 ** (dt / T);
  // Counts of undecayed nuclei after each of `steps` steps (index 0 = start).
  TT.hlSimulate = (n, T, dt, steps, seed) => {
    const r = TT.hlRng(seed), p = TT.hlDecayP(T, dt), out = [n]; let left = n;
    for (let s = 0; s < steps; s++) { let d = 0; for (let i = 0; i < left; i++) if (r() < p) d++; left -= d; out.push(left); }
    return out;
  };
  // Which absorbers stop each radiation (O-level): alpha by paper, beta by a few mm of aluminium, gamma only reduced by thick lead.
  TT.hlStops = (type, absorber) => type === 'alpha' ? true : type === 'beta' ? absorber !== 'paper' : false;

  // ---- Challenge: lv 1 Easy (1–2 halvings, one step), 2 Medium (unchanged), 3 Hard (background, reverse, two samples).
  // Returns {q, ans, hint, k, p}; every answer is exact, so the checker wants it to 1e-6.
  TT.hlMakeQ = lv => {
    const P = TT.pick, R = TT.rint, unit = P(['days', 'hours', 'years', 'minutes']);
    if (lv === 1) {
      const N0 = P([100, 200, 400, 800]), T = P([2, 3, 5, 10]), n = R(1, 2);
      return R(0, 1) ? { k: 'left', p: { N0, n }, ans: N0 / 2 ** n, hint: `Halve ${N0} ${n === 1 ? 'once' : 'twice'}.`, q: `A sample contains ${N0} g of a radioactive substance. Its half-life is ${T} ${unit}. How many grams are left after ${T * n} ${unit}?` }
        : { k: 'count', p: { n }, ans: n, hint: `n = t ÷ T½ = ${T * n} ÷ ${T}.`, q: `A substance has a half-life of ${T} ${unit}. How many half-lives pass in ${T * n} ${unit}?` };
    }
    if (lv === 2) {
      const N0 = P([160, 320, 640, 800, 1200, 2000]), T = P([2, 3, 5, 8, 12, 15]), n = R(1, 4), k = R(0, 2);
      if (k === 0) return { k: 'm0', ans: N0 / 2 ** n, hint: 'Find n = t ÷ T½, then halve N₀ that many times.', q: `A sample has an activity of ${N0} counts/min. Its half-life is ${T} ${unit}. What is the activity after ${T * n} ${unit}?` };
      if (k === 1) return { k: 'm1', ans: T, hint: 'Count how many halvings take N₀ down to N, then T½ = t ÷ n.', q: `The activity of a sample falls from ${N0} to ${N0 / 2 ** n} counts/min in ${T * n} ${unit}. What is its half-life in ${unit}?` };
      return { k: 'm2', ans: T * n, hint: 'Count the halvings to reach that fraction, then multiply by T½.', q: `A substance has a half-life of ${T} ${unit}. How long until only 1/${2 ** n} of it is left (in ${unit})?` };
    }
    const k = P(['bg', 'bgT', 'pct', 'orig', 'two']), T = P([2, 3, 4, 5, 6, 8]), n = R(2, 5), B = P([20, 30, 40, 50]), C = P([640, 960, 1280, 1600]);
    if (k === 'bg') return { k, p: { C, B, n }, ans: C / 2 ** n + B, hint: `Take off the background first: ${C + B} − ${B} = ${C}. Halve that ${n} times, then add the background back.`, q: `A detector reads ${C + B} counts/min near a source, including a background count of ${B} counts/min. The source has a half-life of ${T} ${unit}. What will the detector read after ${T * n} ${unit}?` };
    if (k === 'bgT') return { k, p: { C, B, n, t: T * n }, ans: T, hint: `Corrected counts: ${C} falls to ${C / 2 ** n}. Count the halvings (n), then T½ = t ÷ n.`, q: `Including a background of ${B} counts/min, the reading from a source falls from ${C + B} to ${C / 2 ** n + B} counts/min in ${T * n} ${unit}. Find the half-life in ${unit}.` };
    if (k === 'pct') return { k, p: { n }, ans: 100 * (1 - 0.5 ** n), hint: `After ${n} half-lives the fraction left is 1/${2 ** n}, so the fraction decayed is 1 − 1/${2 ** n}.`, q: `A substance has a half-life of ${T} ${unit}. What percentage of it has decayed after ${T * n} ${unit}?` };
    if (k === 'orig') { const N = P([5, 10, 15, 25]); return { k, p: { N, n }, ans: N * 2 ** n, hint: `Work backwards: double ${N} once for each of the ${n} half-lives.`, q: `After ${T * n} ${unit}, ${N} g of a radioactive substance remains. Its half-life is ${T} ${unit}. What mass was there at the start?` }; }
    const [lo, hi] = P([[2, 4], [2, 6], [3, 6], [2, 8], [4, 8]]), t = hi * R(1, 2);
    return { k, p: { lo, hi, t }, ans: 2 ** (t / lo - t / hi), hint: `After ${t} ${unit}, A has halved ${t / lo} times and B ${t / hi} times, so B is 2^(${t / lo} − ${t / hi}) times greater.`, q: `Two samples start with the same activity. Sample A has a half-life of ${lo} ${unit}, sample B ${hi} ${unit}. After ${t} ${unit}, how many times greater is the activity of B than that of A?` };
  };
  TT.hlCheck = (ans, v) => Math.abs(parseFloat(v) - ans) < 1e-6;

  const n2 = x => +(+x).toFixed(2);
  TT.tools.halflife = {
    name: 'Radioactivity & half-life', subject: 'Physics', level: 'Sec 3–4',
    blurb: 'Watch a sample of nuclei decay at random, build the decay curve and read off the half-life, practise half-life sums and see what stops alpha, beta and gamma.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      el.innerHTML = `<style>
        .hl-svg{width:100%;display:block;border:1px solid var(--line);border-radius:18px;background:linear-gradient(#fdfdff,#f2f4f9)}
        .hl-svg text{font:700 12px Nunito,system-ui,sans-serif;fill:#16181f}.hl-svg .hl-dim{opacity:.62;font-weight:600}
        .hl-chain{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:8px 0}.hl-chain span{border-radius:10px;padding:4px 10px;background:var(--soft);font-weight:800}
        .hl-chain i{font-style:normal;opacity:.6;font-size:13px}
        .hl-tab td,.hl-tab th{padding:4px 8px;text-align:left;border-bottom:1px solid var(--line);vertical-align:top}
        @keyframes hl-pop{from{transform:scale(1);opacity:.9}to{transform:scale(3.2);opacity:0}}.hl-ring{animation:hl-pop .6s ease-out forwards;fill:none;stroke:#f2a900;stroke-width:1.5;transform-box:fill-box;transform-origin:center}
      </style>
      <div class="seg" role="group" aria-label="Topic">${[['decay', 'Random decay'], ['calc', 'Half-life sums'], ['pen', 'Alpha, beta, gamma']].map(([k, t]) => `<button data-k="${k}">${t}</button>`).join('')}</div><div id="hl-body"></div>`;
      const $ = id => el.querySelector('#' + id), body = $('hl-body');
      let run = 0;
      const loop = (tok, step) => { let last = 0; const go = now => { if (!el.isConnected || tok !== run) return; step(Math.min(0.05, (now - (last || now)) / 1000)); last = now; requestAnimationFrame(go); }; requestAnimationFrame(go); };
      const nucDefs = `<radialGradient id="hl-n" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#ffe9a3"/><stop offset=".6" stop-color="#f2a900"/><stop offset="1" stop-color="#c47f00"/></radialGradient>
        <radialGradient id="hl-d" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#eef0f5"/><stop offset="1" stop-color="#aeb4c3"/></radialGradient>
        <filter id="hl-sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#16181f" flood-opacity=".18"/></filter>`;

      const decay = tok => {
        const N = 400, SUB = 20; // 20 time steps per half-life
        let T = 4, seed = 7, r, dead, steps, counts, play = !still, acc = 0, speed = 1;
        body.innerHTML = `<div class="split"><svg id="hl-s" class="hl-svg" viewBox="0 0 660 300" role="img" aria-label="Grid of nuclei decaying and a graph of undecayed nuclei against time"></svg>
          <div class="panel"><label for="hl-T">Half-life T½ = <b id="hl-Tv"></b> min</label><input type="range" id="hl-T" min="1" max="8" step="1" value="${T}">
            <div class="row"><button class="pri" id="hl-p"></button><button id="hl-h">+1 half-life</button><button id="hl-r">New sample</button></div>
            <div class="seg" role="group" aria-label="Speed"><button data-v="1">Normal</button><button data-v="3">Fast</button></div>
            <p class="big" id="hl-big" aria-live="polite"></p><ul class="facts" id="hl-f"></ul></div></div>`;
        const reset = () => { r = TT.hlRng(seed); dead = new Array(N).fill(-1); steps = 0; counts = [N]; acc = 0; draw(); };
        const stepOnce = () => {
          if (steps >= 5 * SUB) { play = false; return; }
          const p = TT.hlDecayP(SUB, 1); steps++;
          for (let i = 0; i < N; i++) if (dead[i] < 0 && r() < p) dead[i] = steps;
          counts.push(dead.filter(d => d < 0).length);
        };
        const draw = () => {
          const left = counts[counts.length - 1], t = steps / SUB * T, gx = 310, gy = 30, gw = 320, gh = 220;
          let g = `<defs>${nucDefs}</defs><rect x="14" y="20" width="270" height="270" rx="14" fill="#fff" stroke="#d5d9e3"/>`;
          for (let i = 0; i < N; i++) {
            const cx = 29 + (i % 20) * 12.6, cy = 35 + Math.floor(i / 20) * 12.6, d = dead[i];
            g += `<circle cx="${cx}" cy="${cy}" r="5" fill="url(#hl-${d < 0 ? 'n' : 'd'})"/>`;
            if (!still && d === steps) g += `<circle cx="${cx}" cy="${cy}" r="5" class="hl-ring"/>`;
          }
          // Graph: N against t, with the exact curve dashed underneath.
          const X = tt => gx + tt / (5 * T) * gw, Y = n => gy + gh - n / N * gh;
          g += `<line x1="${gx}" y1="${gy}" x2="${gx}" y2="${gy + gh}" stroke="#16181f"/><line x1="${gx}" y1="${gy + gh}" x2="${gx + gw}" y2="${gy + gh}" stroke="#16181f"/>
            <text x="${gx - 6}" y="${gy + 4}" text-anchor="end">${N}</text><text x="${gx - 6}" y="${gy + gh + 4}" text-anchor="end">0</text><text x="${gx + 4}" y="${gy - 10}" class="hl-dim">undecayed nuclei N</text><text x="${gx + gw}" y="${gy + gh + 34}" text-anchor="end" class="hl-dim">time t / min</text>`;
          for (let k = 1; k <= 5; k++) g += `<line x1="${X(k * T)}" y1="${gy + gh}" x2="${X(k * T)}" y2="${gy + gh + 5}" stroke="#16181f"/><text x="${X(k * T)}" y="${gy + gh + 18}" text-anchor="middle">${k * T}</text>`;
          [1, 2].forEach(k => { const n = N / 2 ** k; g += `<path d="M${gx} ${Y(n)} H${X(k * T)} V${gy + gh}" fill="none" stroke="#0b7a4b" stroke-dasharray="4 4" opacity=".8"/><text x="${gx - 6}" y="${Y(n) + 4}" text-anchor="end">${n}</text>`; });
          g += `<text x="${X(T) + 4}" y="${gy + gh - 6}" style="fill:#0b7a4b">T½</text><text x="${X(2 * T) + 4}" y="${gy + gh - 6}" style="fill:#0b7a4b">2T½</text>`;
          let th = ''; for (let k = 0; k <= 100; k++) { const tt = k / 100 * 5 * T; th += (k ? 'L' : 'M') + X(tt).toFixed(1) + ' ' + Y(TT.hlRemaining(N, tt, T)).toFixed(1); }
          g += `<path d="${th}" fill="none" stroke="#5f3dc4" stroke-width="2" stroke-dasharray="6 5" opacity=".55"/>`;
          g += `<path d="${counts.map((n, k) => (k ? 'L' : 'M') + X(k / SUB * T).toFixed(1) + ' ' + Y(n).toFixed(1)).join('')}" fill="none" stroke="#3653d4" stroke-width="3" stroke-linejoin="round"/>
            <circle cx="${X(t)}" cy="${Y(left)}" r="5" fill="#3653d4" stroke="#fff" stroke-width="2"/>`;
          $('hl-s').innerHTML = g;
          $('hl-Tv').textContent = T; $('hl-p').textContent = play ? '❚❚ Pause' : '▶ Play';
          el.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === speed));
          const n = TT.hlCount(t, T), half = counts.findIndex(c => c <= N / 2);
          $('hl-big').textContent = `t = ${n2(t)} min: N = ${left}`;
          $('hl-f').innerHTML = [`${n2(n)} half-lives have passed (n = t ÷ T½ = ${n2(t)} ÷ ${T}).`,
            `Prediction: N = N₀ × (½)ⁿ = ${N} × (½)^${n2(n)} = ${n2(TT.hlRemaining(N, t, T))}. The real count is close but not exact, because decay is random.`,
            half > 0 ? `This sample fell to ${N / 2} or below after ${n2(half / SUB * T)} min. The half-life is ${T} min.` : `Watch for the moment N falls to ${N / 2}: that time is the half-life.`,
            'Each nucleus has the same chance of decaying in any minute. You cannot say which one will go next, only how many on average.',
            'Half-life: the time taken for half of the undecayed nuclei in a sample to decay.'].map(x => `<li>${x}</li>`).join('');
        };
        $('hl-T').oninput = e => { T = +e.target.value; reset(); };
        $('hl-p').onclick = () => { if (steps >= 5 * SUB) reset(); play = !play; draw(); };
        $('hl-h').onclick = () => { for (let k = 0; k < SUB; k++) stepOnce(); draw(); };
        $('hl-r').onclick = () => { seed++; reset(); };
        el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { speed = +b.dataset.v; draw(); });
        loop(tok, dt => { if (!play) return; acc += dt * speed * 8; let ch = false; while (acc >= 1) { acc--; stepOnce(); ch = true; } if (ch) draw(); });
        reset();
      };

      const calc = () => {
        const s = { N0: 800, T: 3, t: 9 };
        body.innerHTML = `<div class="split"><div class="panel">
            <label for="hl-cN">Starting amount N₀ (e.g. counts per minute, grams or nuclei)</label><input id="hl-cN" inputmode="decimal" value="${s.N0}">
            <label for="hl-cT">Half-life T½</label><input id="hl-cT" inputmode="decimal" value="${s.T}">
            <label for="hl-ct">Time passed t (same unit as T½)</label><input id="hl-ct" inputmode="decimal" value="${s.t}">
            <div class="hl-chain" id="hl-ch" aria-label="Halving chain"></div><ol class="steps" id="hl-w"></ol></div>
          <div class="panel"><div class="card"><b>Challenge</b><p id="hl-q">Press New challenge.</p><label for="hl-a">Answer</label><input id="hl-a" inputmode="decimal" autocomplete="off">
            <div class="row"><button class="pri" id="hl-new">New challenge</button>${TT.levelSel('hl')}<button id="hl-chk">Check</button></div><p id="hl-res" aria-live="polite"></p></div>
            <p class="note">Background radiation: if a question gives a background count, subtract it from every reading before halving, then add it back at the end if asked for the measured count.</p></div></div>`;
        const show = () => {
          const N0 = +$('hl-cN').value, T = +$('hl-cT').value, t = +$('hl-ct').value;
          if (!(N0 > 0 && T > 0 && t >= 0)) { $('hl-w').innerHTML = '<li>Type positive numbers.</li>'; $('hl-ch').innerHTML = ''; return; }
          const n = TT.hlCount(t, T), whole = Math.floor(n + 1e-9);
          $('hl-ch').innerHTML = Array.from({ length: Math.min(whole, 8) + 1 }, (_, k) => `${k ? '<i>→ ½ →</i>' : ''}<span>${n2(N0 / 2 ** k)}</span>`).join('') + (whole > 8 ? '<i>…</i>' : '');
          $('hl-w').innerHTML = [`Number of half-lives n = t ÷ T½ = ${t} ÷ ${T} = ${n2(n)}`, `Remaining = N₀ × (½)ⁿ = ${N0} × (½)^${n2(n)}`, `<b>= ${n2(TT.hlRemaining(N0, t, T))}</b>`,
            `Decayed = ${N0} − ${n2(TT.hlRemaining(N0, t, T))} = ${n2(N0 - TT.hlRemaining(N0, t, T))}`, `Fraction left = ${Number.isFinite(2 ** n) ? '1/' + n2(2 ** n) : 'too small to show'}`].map(x => `<li>${x}</li>`).join('');
        };
        ['hl-cN', 'hl-cT', 'hl-ct'].forEach(i => $(i).oninput = show);
        let ans = null, hint = '';
        $('hl-new').onclick = () => { const Q = TT.hlMakeQ(TT.level('hl')); ans = Q.ans; hint = Q.hint; $('hl-q').textContent = Q.q; $('hl-a').value = ''; $('hl-res').textContent = ''; };
        $('hl-chk').onclick = () => { if (ans == null) return; const ok = TT.hlCheck(ans, $('hl-a').value); $('hl-res').className = ok ? 'ok' : 'bad'; $('hl-res').textContent = ok ? `Correct: ${ans}.` : 'Not yet. ' + hint; };
        show();
      };

      const pen = tok => {
        const on = { paper: true, al: true, lead: true }, TYPES = ['alpha', 'beta', 'gamma'], ROWY = [80, 160, 240], AB = [['paper', 'Paper', 250, 6], ['al', 'Aluminium (few mm)', 380, 16], ['lead', 'Lead (several cm)', 510, 40]];
        const COL = { alpha: '#d6336c', beta: '#3653d4', gamma: '#5f3dc4' }, rng = TT.hlRng(11), hits = { alpha: 0, beta: 0, gamma: 0 };
        let ps = [], clock = 0;
        body.innerHTML = `<div class="split"><svg id="hl-s" class="hl-svg" viewBox="0 0 660 300" role="img" aria-label="Alpha, beta and gamma radiation passing into paper, aluminium and lead"></svg>
          <div class="panel"><div class="row" role="group" aria-label="Absorbers">${AB.map(([k, t]) => `<button data-a="${k}">${t.split(' (')[0]}</button>`).join('')}</div><p class="note">Tap an absorber to put it in or take it out.</p>
            <p id="hl-pw" aria-live="polite"></p>
            <div class="scroll"><table class="hl-tab"><tr><th></th><th>What it is</th><th>Ionising</th><th>Stopped by</th></tr>
              <tr><th style="color:#d6336c">α alpha</th><td>helium nucleus, 2 protons + 2 neutrons, charge +2</td><td>strongly</td><td>a sheet of paper or a few cm of air</td></tr>
              <tr><th style="color:#3653d4">β beta</th><td>fast electron from the nucleus, charge −1</td><td>moderately</td><td>a few mm of aluminium</td></tr>
              <tr><th style="color:#5f3dc4">γ gamma</th><td>electromagnetic wave, no charge, no mass</td><td>weakly</td><td>only reduced by several cm of lead or thick concrete</td></tr></table></div></div></div>`;
        // Where a particle stops (x), or Infinity if it reaches the detector; gamma has a chance of absorption in lead.
        const stopX = type => { for (const [k, , x, w] of AB) if (on[k]) { if (TT.hlStops(type, k)) return x + (type === 'alpha' ? 0 : w * 0.4); if (type === 'gamma' && k === 'lead' && rng() < 0.7) return x + rng() * w; } return Infinity; };
        const draw = () => {
          let g = `<defs>${nucDefs}<linearGradient id="hl-al" x1="0" x2="1"><stop offset="0" stop-color="#e9edf3"/><stop offset=".5" stop-color="#c5ccd8"/><stop offset="1" stop-color="#9ca5b5"/></linearGradient>
            <linearGradient id="hl-pb" x1="0" x2="1"><stop offset="0" stop-color="#6b7280"/><stop offset=".5" stop-color="#4b5160"/><stop offset="1" stop-color="#2f3440"/></linearGradient></defs>`;
          TYPES.forEach((ty, i) => {
            const y = ROWY[i];
            g += `<rect x="18" y="${y - 22}" width="62" height="44" rx="10" fill="#4b5160" filter="url(#hl-sh)"/><rect x="66" y="${y - 6}" width="18" height="12" rx="3" fill="#2f3440"/><text x="49" y="${y + 5}" text-anchor="middle" style="fill:#fff">${'αβγ'[i]}</text>
              <line x1="86" y1="${y}" x2="600" y2="${y}" stroke="${COL[ty]}" opacity=".12" stroke-width="10" stroke-linecap="round"/>
              <rect x="606" y="${y - 20}" width="40" height="40" rx="8" fill="#fff" stroke="#16181f" stroke-width="1.5"/><text x="626" y="${y + 5}" text-anchor="middle">${hits[ty]}</text>`;
          });
          g += `<text x="626" y="38" text-anchor="middle" class="hl-dim">detector</text>`;
          AB.forEach(([k, t, x, w]) => {
            const fill = k === 'paper' ? '#fff8e6' : k === 'al' ? 'url(#hl-al)' : 'url(#hl-pb)';
            g += `<g opacity="${on[k] ? 1 : 0.18}"><rect x="${x}" y="46" width="${w}" height="228" rx="3" fill="${fill}" stroke="rgba(22,24,31,.35)" filter="url(#hl-sh)"/><text x="${x + w / 2}" y="292" text-anchor="middle" class="hl-dim">${t.split(' (')[0]}</text></g>`;
          });
          if (still) TYPES.forEach((ty, i) => { const sx = stopX(ty), x2 = Math.min(600, sx); g += `<path d="M90 ${ROWY[i]} H${x2}" stroke="${COL[ty]}" stroke-width="3"/><circle cx="${x2}" cy="${ROWY[i]}" r="5" fill="${COL[ty]}"/>`; });
          ps.forEach(p => {
            const y = ROWY[TYPES.indexOf(p.type)], o = p.fade;
            if (p.type === 'alpha') g += `<g opacity="${o}"><circle cx="${p.x - 3}" cy="${y - 3}" r="4" fill="#d6336c"/><circle cx="${p.x + 3}" cy="${y - 3}" r="4" fill="#fff" stroke="#d6336c" stroke-width="1.5"/><circle cx="${p.x - 3}" cy="${y + 3}" r="4" fill="#fff" stroke="#d6336c" stroke-width="1.5"/><circle cx="${p.x + 3}" cy="${y + 3}" r="4" fill="#d6336c"/></g>`;
            else if (p.type === 'beta') g += `<circle cx="${p.x}" cy="${y}" r="3.5" fill="#3653d4" opacity="${o}"/>`;
            else { let d = ''; for (let k = -14; k <= 0; k += 1) d += (d ? 'L' : 'M') + (p.x + k) + ' ' + (y + 5 * Math.sin((p.x + k) * 0.9)).toFixed(1); g += `<path d="${d}" fill="none" stroke="#5f3dc4" stroke-width="2.2" opacity="${o}"/>`; }
          });
          $('hl-s').innerHTML = g;
          el.querySelectorAll('[data-a]').forEach(b => b.setAttribute('aria-pressed', on[b.dataset.a]));
          const first = TYPES.map(ty => { const a = AB.find(([k]) => on[k] && TT.hlStops(ty, k)); return a ? `stopped by the ${a[1].split(' (')[0].toLowerCase()}` : ty === 'gamma' && on.lead ? 'mostly absorbed by the lead, but some still get through' : 'reaches the detector'; });
          $('hl-pw').innerHTML = `<b style="color:#d6336c">α</b> ${first[0]}. <b style="color:#3653d4">β</b> ${first[1]}. <b style="color:#5f3dc4">γ</b> ${first[2]}.`;
        };
        el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { on[b.dataset.a] = !on[b.dataset.a]; ps = []; Object.keys(hits).forEach(k => hits[k] = 0); draw(); });
        if (!still) loop(tok, dt => {
          clock += dt;
          if (clock > 0.35) { clock = 0; TYPES.forEach(type => ps.push({ type, x: 88, stop: stopX(type), fade: 1, v: type === 'alpha' ? 120 : type === 'beta' ? 210 : 300 })); }
          ps.forEach(p => { if (p.x < p.stop && p.x < 604) p.x += p.v * dt; else { if (p.x >= 604 && p.fade === 1) hits[p.type]++; p.fade -= dt * 2.5; } });
          ps = ps.filter(p => p.fade > 0);
          draw();
        });
        draw();
      };

      const M = { decay, calc, pen }, tabs = el.querySelectorAll('.seg[aria-label=Topic] button');
      const show = k => { run++; tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); M[k](run); };
      tabs.forEach(b => b.onclick = () => show(b.dataset.k));
      show('decay');
    }
  };

  // Printable worksheet question (worksheet.js): unit by kind of question (time questions use the time unit in the question).
  const HL_UNIT = { left: ' g', orig: ' g', count: ' half-lives', m0: ' counts/min', bg: ' counts/min', pct: '%', two: ' times' };
  TT.qmakers.halflife = { make: lv => { const c = TT.hlMakeQ(lv), u = HL_UNIT[c.k] || ' ' + c.q.match(/(days|hours|years|minutes)/)[1]; return { q: c.q, a: `${n2(c.ans)}${u} — ${c.hint}` }; } };
})(globalThis.TT = globalThis.TT || {});
