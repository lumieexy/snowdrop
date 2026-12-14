(TT => {
  // Seeded random numbers (mulberry32): the same seed always gives the same field, so a class can share one.
  TT.qdRng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  // n plants in a w × h metre field, spread evenly at random or in clumps (patchy).
  TT.qdField = (seed, n, w, h, patchy = false) => {
    const R = TT.qdRng(seed), out = [];
    if (!patchy) { for (let i = 0; i < n; i++) out.push({ x: R() * w, y: R() * h }); return out; }
    const cs = [...Array(6)].map(() => ({ x: 2 + R() * (w - 4), y: 2 + R() * (h - 4) }));
    while (out.length < n) {
      const c = cs[Math.floor(R() * cs.length)], r = Math.sqrt(-2 * Math.log(1 - R())) * 1.8, a = R() * 2 * Math.PI, x = c.x + r * Math.cos(a), y = c.y + r * Math.sin(a);
      if (x >= 0 && x < w && y >= 0 && y < h) out.push({ x, y });
    }
    return out;
  };
  // A plant on the top or left edge counts; one on the bottom or right edge does not (the usual fieldwork rule, so no plant is counted twice).
  TT.qdCount = (plants, qx, qy, size) => plants.filter(p => p.x >= qx && p.x < qx + size && p.y >= qy && p.y < qy + size).length;
  TT.qdMean = counts => counts.length ? counts.reduce((a, b) => a + b, 0) / counts.length : null;
  // Estimated population = mean number per quadrat × (area of field ÷ area of one quadrat).
  TT.qdEstimate = (counts, fieldArea, quadArea) => counts.length && quadArea > 0 ? TT.qdMean(counts) * fieldArea / quadArea : null;

  // Challenge questions: {text, ans, label, tol?, why}. Level 2 (Medium) is the original question set, unchanged.
  TT.qdCheck = (v, q) => Math.abs(v - q.ans) <= (q.tol ?? Math.max(0.5, q.ans * 0.005));
  TT.qdMakeQ = (lv = 2, rng = Math.random) => {
    const pick = a => a[Math.floor(rng() * a.length)], rint = (a, b) => a + Math.floor(rng() * (b - a + 1)), sum = a => a.reduce((x, y) => x + y, 0);
    const P = 'Estimated population';
    if (lv === 1) {
      const area = pick([50, 100, 200]), counts = [...Array(4)].map(() => rint(1, 6));
      counts[3] += (4 - sum(counts) % 4) % 4; // whole-number mean
      const m = sum(counts) / 4;
      return { text: `4 quadrats, each 1 m², were placed in a field of ${area} m². The counts were ${counts.join(', ')}. The mean is ${m} plants per m². Estimate the population (mean × field area).`, ans: m * area, label: P, why: `${m} × ${area} = ${m * area}.` };
    }
    if (lv === 3) {
      const kind = rint(0, 3), k = rint(4, 6), counts = [...Array(k)].map(() => rint(0, 12)), t = sum(counts);
      if (kind === 0) { // quadrat side in cm, field as length × width
        const cm = pick([50, 25]), q = (cm / 100) ** 2, L = pick([20, 30, 40, 50]), Wd = pick([10, 15, 25]), ans = t / k * L * Wd / q;
        return { text: `${k} square quadrats, each ${cm} cm × ${cm} cm, were placed at random in a field ${L} m long and ${Wd} m wide. The counts were ${counts.join(', ')}. Estimate the population.`, ans, label: P, why: `Quadrat area = ${cm / 100} × ${cm / 100} = ${q} m²; field area = ${L * Wd} m². Mean = ${t} ÷ ${k} = ${+(t / k).toFixed(3)}, so estimate = ${+(t / k).toFixed(3)} × ${L * Wd} ÷ ${q} ≈ ${+ans.toFixed(1)}.` };
      }
      if (kind === 1) { // reverse: find the missing count
        const q = pick([1, 4]), area = pick([200, 400, 600, 800]), i = rint(0, k - 1), shown = counts.map((c, j) => j === i ? '?' : c), est = t / k * area / q;
        return { text: `${k} quadrats, each ${q} m², were used in a field of ${area} m², and the estimated population was ${Number.isInteger(+est.toFixed(6)) ? "" : "about "}${Math.round(est)}. The counts were ${shown.join(', ')}. What was the missing count?`, ans: counts[i], tol: 0.01, label: 'Missing count', why: `Mean ≈ ${Math.round(est)} × ${q} ÷ ${area} ≈ ${+(t / k).toFixed(3)}, so the total of the counts ≈ ${+(t / k).toFixed(3)} × ${k} = ${t} (counts are whole numbers). Missing count = ${t} − ${t - counts[i]} = ${counts[i]}.` };
      }
      if (kind === 2) { // density per m² with a cm quadrat
        const cm = pick([50, 25]), q = (cm / 100) ** 2, d = t / k / q;
        return { text: `${k} quadrats, each ${cm} cm × ${cm} cm, gave counts of ${counts.join(', ')}. What is the mean population density, in plants per m²? (2 d.p. if needed)`, ans: d, tol: 0.006, label: 'Plants per m²', why: `Quadrat area = ${q} m². Density = mean ÷ quadrat area = ${+(t / k).toFixed(3)} ÷ ${q} ≈ ${+d.toFixed(2)} per m².` };
      }
      // compare two areas: how many more plants in field A than field B
      const q = 1, a1 = pick([300, 500]), a2 = pick([200, 400]), c2 = [...Array(k)].map(() => rint(0, 12)), t2 = sum(c2), e1 = t / k * a1, e2 = t2 / k * a2, ans = Math.abs(e1 - e2);
      return { text: `Two fields were sampled with ${k} quadrats of ${q} m² each. Field A (${a1} m²): ${counts.join(', ')}. Field B (${a2} m²): ${c2.join(', ')}. By how many plants do the two estimated populations differ? (Give a positive number.)`, ans, label: 'Difference', why: `A: ${+(t / k).toFixed(3)} × ${a1} ≈ ${+e1.toFixed(1)}. B: ${+(t2 / k).toFixed(3)} × ${a2} ≈ ${+e2.toFixed(1)}. Difference ≈ ${+ans.toFixed(1)}.` };
    }
    const q = pick([0.25, 1, 4]), area = pick([100, 200, 400, 500, 1000]), k = rint(4, 6), counts = [...Array(k)].map(() => rint(0, 9));
    return { text: `${k} quadrats, each ${q} m², were placed at random in a field of ${area} m². The counts were ${counts.join(', ')}. Estimate the population.`, ans: TT.qdEstimate(counts, area, q), label: P, why: 'Find the mean count, then multiply by field area ÷ quadrat area.' };
  };

  const W = 25, H = 15, PX = 20; // field in metres; 20 px per metre

  TT.tools.quadrat = {
    name: 'Quadrat sampling', subject: 'Biology', level: 'Sec 1–4',
    blurb: 'Throw quadrats onto a field of daisies, count the plants inside, estimate the population and compare it with the true number to see why more quadrats give a better estimate.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const s = { seed: 2026, n: 450, patchy: false, q: 2, quads: [], queue: 0, busy: false, ans: null };
      let plants = [], R = null, gen = 0; // gen: a throw still in the air is dropped when the field changes
      el.classList.add('qd-root');
      el.innerHTML = `<style>
        .qd-svg{width:100%;height:auto;display:block;background:#fff;border:1px solid var(--line);border-radius:16px;touch-action:manipulation}
        .qd-t{font:800 12px Nunito,system-ui,sans-serif;fill:#1f2633}
        .qd-tag{font:800 11px Nunito,system-ui,sans-serif;fill:#fff;text-anchor:middle}
        .qd-counts{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
        .qd-counts span{min-width:2.2em;text-align:center;padding:2px 8px;border-radius:8px;background:var(--soft);border:1px solid var(--line);font-weight:800}
      </style>
      <div class="split">
        <div>
          <svg id="qd-svg" class="qd-svg" viewBox="0 0 520 352" role="img" aria-label="A 25 m by 15 m field of daisies with quadrats thrown onto it">
            <defs>
              <linearGradient id="qd-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bfe3a0"/><stop offset=".5" stop-color="#a5d685"/><stop offset="1" stop-color="#8cc56d"/></linearGradient>
              <pattern id="qd-blades" width="18" height="16" patternUnits="userSpaceOnUse"><path d="M3 14 l1 -6 M8 15 l-1 -7 M13 13 l2 -6 M16 6 l-1 -5 M5 5 l1 -4" style="stroke:#6fae4f;stroke-width:1;stroke-linecap:round;opacity:.55"/></pattern>
              <symbol id="qd-d" viewBox="-6 -6 12 12">${[0, 45, 90, 135].map(a => `<ellipse rx="1.5" ry="5.2" transform="rotate(${a})" style="fill:#fff;stroke:#d5d9de;stroke-width:.4"/>`).join('')}<circle r="2" style="fill:#f6c026;stroke:#c9930f;stroke-width:.4"/></symbol>
              <filter id="qd-sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="1" dy="2" stdDeviation="1.6" flood-color="#1c3a12" flood-opacity=".35"/></filter>
            </defs>
            <rect x="10" y="10" width="${W * PX}" height="${H * PX}" rx="6" style="fill:url(#qd-g);stroke:#5d8f43;stroke-width:2"/>
            <rect x="10" y="10" width="${W * PX}" height="${H * PX}" rx="6" fill="url(#qd-blades)"/>
            <g id="qd-plants"></g><g id="qd-quads"></g><g id="qd-fly"></g>
            <text x="510" y="330" class="qd-t" text-anchor="end">field area = 25 m × 15 m = 375 m²</text>
            <text x="10" y="346" class="qd-t" id="qd-scale"></text>
          </svg>
          <div class="row" style="margin-top:8px"><button class="pri" id="qd-t1">Throw a quadrat</button><button id="qd-t10">Throw 10</button><button id="qd-clr">Clear quadrats</button></div>
          <div class="row"><span>Quadrat</span><div class="seg" id="qd-size" role="group" aria-label="Quadrat size">${[1, 2].map(q => `<button data-q="${q}">${q} m × ${q} m</button>`).join('')}</div></div>
          <div class="row"><span>Daisies are</span><div class="seg" id="qd-dist" role="group" aria-label="How the plants are spread">${[['0', 'spread evenly'], ['1', 'in patches']].map(([k, t]) => `<button data-p="${k}">${t}</button>`).join('')}</div><button id="qd-new">New field</button></div>
          <label for="qd-n">True number of daisies: <b id="qd-nv"></b> <small>(an ecologist would not know this)</small></label><input type="range" id="qd-n" min="100" max="900" step="50">
        </div>
        <div>
          <p class="big" id="qd-est" style="font-size:clamp(20px,2.6vw,28px)"></p>
          <div class="qd-counts" id="qd-counts" aria-label="Count in each quadrat"></div>
          <ol class="steps" id="qd-steps"></ol>
          <svg id="qd-gr" class="qd-svg" viewBox="0 0 400 200" role="img" aria-label="Graph of the estimate after each quadrat compared with the true number"></svg>
          <p id="qd-why"></p>
          <p class="note">Rules for fair sampling: place quadrats at random (not where the plants look interesting), use the same size every time, count a plant on the top or left edge but not one on the bottom or right edge, and use as many quadrats as time allows.</p>
        </div>
      </div>
      <div class="card"><b>Challenge</b><p id="qd-q"></p>
        <div class="row"><label for="qd-a" style="margin-top:0;flex:1"><span id="qd-al">Estimated population</span><input id="qd-a" inputmode="decimal" autocomplete="off"></label><button class="pri" id="qd-chk">Check</button></div>
        <div class="row"><button id="qd-nq">New challenge</button>${TT.levelSel('qd')}</div><p id="qd-r" aria-live="polite"></p></div>`;
      const $ = id => el.querySelector('#' + id), nice = x => +(+x).toFixed(2);

      const field = () => {
        plants = TT.qdField(s.seed, s.n, W, H, s.patchy); R = TT.qdRng(s.seed + 1); s.quads = []; s.queue = 0; gen++; s.busy = false; $('qd-fly').innerHTML = '';
        $('qd-plants').innerHTML = plants.map((p, i) => `<use href="#qd-d" data-i="${i}" x="${(10 + p.x * PX - 4.5).toFixed(1)}" y="${(10 + p.y * PX - 4.5).toFixed(1)}" width="9" height="9"/>`).join('');
        $('qd-nv').textContent = s.n; $('qd-n').value = s.n;
        el.querySelectorAll('#qd-size button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.q === s.q));
        el.querySelectorAll('#qd-dist button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === (s.patchy ? '1' : '0')));
        $('qd-scale').textContent = `Each ${s.q} m quadrat = ${s.q * s.q} m²: ${375 / (s.q * s.q)} of them would cover the field.`;
        draw();
      };
      const quadSvg = (x, y, q, c) => `<g filter="url(#qd-sh)"><rect x="${x}" y="${y}" width="${q * PX}" height="${q * PX}" style="fill:rgba(255,255,255,.12);stroke:#fff;stroke-width:4"/><rect x="${x}" y="${y}" width="${q * PX}" height="${q * PX}" style="fill:none;stroke:#e65100;stroke-width:2;stroke-dasharray:6 4"/></g>${c == null ? '' : `<rect x="${x + q * PX / 2 - 11}" y="${y - 17}" width="22" height="15" rx="5" fill="#e65100"/><text class="qd-tag" x="${x + q * PX / 2}" y="${y - 6}">${c}</text>`}`;
      const draw = () => {
        $('qd-quads').innerHTML = s.quads.map(d => quadSvg(10 + d.x * PX, 10 + d.y * PX, d.q, d.c)).join('');
        const inside = new Set(); s.quads.forEach(d => plants.forEach((p, i) => { if (p.x >= d.x && p.x < d.x + d.q && p.y >= d.y && p.y < d.y + d.q) inside.add(i); }));
        $('qd-plants').querySelectorAll('use').forEach(u => { const on = inside.has(+u.dataset.i); u.setAttribute('width', on ? 12 : 9); u.setAttribute('height', on ? 12 : 9); u.style.filter = on ? 'drop-shadow(0 0 2px #e65100)' : ''; });
        readout();
      };
      const readout = () => {
        const counts = s.quads.map(d => d.c), qa = s.q * s.q, est = TT.qdEstimate(counts, 375, qa);
        $('qd-counts').innerHTML = counts.length ? counts.map(c => `<span>${c}</span>`).join('') : '<span>no quadrats yet</span>';
        if (est == null) { $('qd-est').textContent = 'Throw a quadrat to start.'; $('qd-steps').innerHTML = ''; $('qd-why').textContent = ''; }
        else {
          const m = TT.qdMean(counts), err = Math.abs(est - s.n) / s.n * 100;
          $('qd-est').innerHTML = `Estimate ≈ <b>${Math.round(est)}</b> daisies <small>(true: ${s.n})</small>`;
          $('qd-steps').innerHTML = `<li>Mean per quadrat = ${counts.reduce((a, b) => a + b, 0)} ÷ ${counts.length} = ${nice(m)}</li><li>Field area ÷ quadrat area = 375 ÷ ${qa} = ${nice(375 / qa)}</li><li>Estimate = ${nice(m)} × ${nice(375 / qa)} = <b>${Math.round(est)}</b></li><li>Error = |${Math.round(est)} − ${s.n}| ÷ ${s.n} × 100 = <span class="${err <= 15 ? 'ok' : 'bad'}">${err.toFixed(0)}%</span></li>`;
          $('qd-why').textContent = counts.length < 5 ? `With only ${counts.length} quadrat${counts.length > 1 ? 's' : ''}, one lucky or unlucky throw changes the mean a lot. Throw more!`
            : s.patchy ? `The daisies grow in patches, so the counts vary a lot (from ${Math.min(...counts)} to ${Math.max(...counts)}). Many quadrats are needed before the mean settles down.`
              : `After ${counts.length} quadrats the high and low counts balance out, so the mean (and the estimate) settles close to the true number.`;
        }
        graph(counts, qa);
      };
      const graph = (counts, qa) => {
        const N = Math.max(10, counts.length), ests = counts.map((_, i) => TT.qdEstimate(counts.slice(0, i + 1), 375, qa)), top = Math.max(s.n * 2, ...ests, 10);
        const X = i => 40 + (i + 1) / N * 345, Y = v => 175 - v / top * 155;
        let g = `<line x1="40" y1="175" x2="390" y2="175" stroke="#8a94a6"/><line x1="40" y1="15" x2="40" y2="175" stroke="#8a94a6"/><text x="215" y="196" class="qd-t" text-anchor="middle" style="font-size:11px">number of quadrats</text><text x="34" y="${Y(0) + 4}" class="qd-t" text-anchor="end" style="font-size:10px">0</text><text x="34" y="${Y(top) + 8}" class="qd-t" text-anchor="end" style="font-size:10px">${Math.round(top)}</text>`;
        g += `<line x1="40" y1="${Y(s.n)}" x2="390" y2="${Y(s.n)}" style="stroke:#0a8754;stroke-width:2;stroke-dasharray:6 4"/><text x="388" y="${Y(s.n) - 5}" class="qd-t" text-anchor="end" style="fill:#0a8754;font-size:11px">true number ${s.n}</text>`;
        if (ests.length) g += `<polyline points="${ests.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')}" style="fill:none;stroke:#e65100;stroke-width:2.5;stroke-linejoin:round"/>${ests.map((v, i) => `<circle cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="3.5" fill="#e65100"/>`).join('')}<text x="${X(ests.length - 1).toFixed(1)}" y="${(Y(ests[ests.length - 1]) - 8).toFixed(1)}" class="qd-t" text-anchor="middle" style="fill:#e65100;font-size:11px">${Math.round(ests[ests.length - 1])}</text>`;
        $('qd-gr').innerHTML = g;
      };

      // ---- Throwing: the quadrat flies in an arc from the thrower, spinning, then lands ----
      const land = (x, y) => { s.quads.push({ x, y, q: s.q, c: TT.qdCount(plants, x, y, s.q) }); $('qd-fly').innerHTML = ''; draw(); };
      const next = () => {
        if (!el.isConnected || s.busy || s.queue <= 0) return;
        s.queue--; s.busy = true;
        const my = gen, x = R() * (W - s.q), y = R() * (H - s.q), tx = 10 + x * PX, ty = 10 + y * PX, sx = 260 - s.q * PX / 2, sy = 352, dur = s.queue > 0 ? 420 : 700, t0 = performance.now(), size = s.q * PX;
        if (still) { s.busy = false; land(x, y); next(); return; }
        const step = now => {
          if (!el.isConnected || my !== gen) return;
          const u = Math.min(1, (now - t0) / dur), e = 1 - (1 - u) ** 2, cx = sx + (tx - sx) * e, cy = sy + (ty - sy) * e - Math.sin(Math.PI * u) * 70, k = 1 + Math.sin(Math.PI * u) * 0.5, rot = (1 - u) * 540;
          $('qd-fly').innerHTML = `<rect x="${tx}" y="${ty}" width="${size}" height="${size}" style="fill:rgba(0,0,0,${(0.18 * u).toFixed(2)})"/><g transform="translate(${(cx + size / 2).toFixed(1)} ${(cy + size / 2).toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${k.toFixed(3)}) translate(${-size / 2} ${-size / 2})">${quadSvg(0, 0, s.q, null)}</g>`;
          if (u < 1) requestAnimationFrame(step); else { s.busy = false; land(x, y); next(); }
        };
        requestAnimationFrame(step);
      };
      const throwN = k => { s.queue += k; next(); };
      $('qd-t1').onclick = () => throwN(1); $('qd-t10').onclick = () => throwN(10);
      $('qd-clr').onclick = () => { s.queue = 0; s.quads = []; gen++; s.busy = false; $('qd-fly').innerHTML = ''; R = TT.qdRng(s.seed + 1); draw(); };
      $('qd-new').onclick = () => { s.seed = TT.rint(1, 1e6); field(); };
      $('qd-n').oninput = e => { s.n = +e.target.value; field(); };
      el.querySelectorAll('#qd-size button').forEach(b => b.onclick = () => { s.q = +b.dataset.q; field(); });
      el.querySelectorAll('#qd-dist button').forEach(b => b.onclick = () => { s.patchy = b.dataset.p === '1'; field(); });

      // ---- Challenge ----
      const newQ = () => {
        s.lv = TT.level('qd'); s.cq = TT.qdMakeQ(s.lv); s.ans = s.cq.ans;
        $('qd-q').textContent = s.cq.text; $('qd-al').textContent = s.cq.label;
        $('qd-a').value = ''; $('qd-r').textContent = '';
      };
      const check = () => {
        const v = parseFloat($('qd-a').value.replace(/[, ]/g, ''));
        if (Number.isNaN(v)) { $('qd-r').textContent = 'Type a number.'; $('qd-r').className = 'bad'; return; }
        const ok = TT.qdCheck(v, s.cq), a = +s.ans.toFixed(2);
        $('qd-r').textContent = s.lv === 2 ? (ok ? `Correct: about ${+s.ans.toFixed(1)}.` : `Not yet: the estimate is ${+s.ans.toFixed(1)}. ${s.cq.why}`) : `${ok ? 'Correct' : 'Not yet: the answer is ' + a}. ${s.cq.why}`;
        $('qd-r').className = ok ? 'ok' : 'bad';
      };
      $('qd-nq').onclick = newQ; $('qd-lvl').onchange = newQ; $('qd-chk').onclick = check; $('qd-a').onkeydown = e => { if (e.key === 'Enter') check(); };

      field();
      // Open in a working state: five quadrats already down.
      for (let i = 0; i < 5; i++) { const x = R() * (W - s.q), y = R() * (H - s.q); s.quads.push({ x, y, q: s.q, c: TT.qdCount(plants, x, y, s.q) }); }
      draw(); newQ();
    }
  };
  // Printable worksheet questions (worksheet.js): the challenge above as plain text.
  TT.qmakers.quadrat = { make: lv => { const key = (a, w) => String(typeof a === 'number' && !Number.isInteger(a) ? +a.toPrecision(6) : a) + (w && w.length <= 200 ? ' — ' + w : ''); const Q = TT.qdMakeQ(lv); return { q: Q.text, a: key(Q.ans, Q.why) }; } };
})(globalThis.TT = globalThis.TT || {});
