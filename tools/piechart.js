(TT => {
  // ---- Pure logic (tested in checks/graphs-geometry-tools.js) ----
  // Round a list so it still adds to `total` (largest remainder method).
  const keepTotal = (v, total) => {
    const f = v.map(Math.floor); let left = Math.round(total - f.reduce((a, b) => a + b, 0));
    v.map((x, i) => [x - f[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).forEach(([, i]) => { if (left-- > 0) f[i]++; });
    return f;
  };
  // Each value's exact angle (value ÷ total × 360°) and percentage, plus whole-degree angles that add to exactly 360
  // and 1-d.p. percentages that add to exactly 100. Values must be numbers ≥ 0 with a total above 0.
  TT.pieSlices = values => {
    if (!values.length || values.some(v => !(v >= 0) || !isFinite(v))) throw new Error('Every value must be a number, 0 or more');
    const total = values.reduce((a, b) => a + b, 0);
    if (!(total > 0)) throw new Error('The values add up to 0, so there is nothing to share out');
    const deg = keepTotal(values.map(v => v / total * 360), 360), tenths = keepTotal(values.map(v => v / total * 1000), 1000);
    return { total, slices: values.map((v, i) => ({ value: v, angle: v / total * 360, pct: v / total * 100, deg: deg[i], pct1: tenths[i] / 10 })) };
  };

  TT.tools.piechart = {
    name: 'Pie chart maker', subject: 'Maths', level: 'P6–Sec 2',
    blurb: 'Type categories and values and watch the pie build: each angle is value ÷ total × 360°.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const COL = ['#3653d4', '#0b7a4b', '#f2a900', '#d6336c', '#5f3dc4', '#1098ad', '#e8590c', '#868e96'];
      const EX = {
        travel: ['How 40 students in 2E travel to school', [['MRT', 14], ['Bus', 12], ['Walk', 6], ['Car', 5], ['Bicycle', 3]]],
        cca: ['CCAs chosen by 120 Sec 1 students', [['Sports', 48], ['Uniformed groups', 30], ['Performing arts', 24], ['Clubs', 18]]],
        spend: ['How Wei Ling spends $60 a week', [['Food', 30], ['Transport', 12], ['Savings', 10], ['Phone', 8]]]
      };
      const W = 360, R = 140, C = W / 2;
      el.innerHTML = `<style>
        .pc-svg{width:100%;max-width:460px;display:block;margin:auto;overflow:visible}
        .pc-sl{transition:transform .25s ease;cursor:pointer;stroke:#fff;stroke-width:2.5;stroke-linejoin:round}
        .pc-sl:hover,.pc-sl.on{transform:var(--pop)}
        @media (prefers-reduced-motion:reduce){.pc-sl{transition:none}}
        .pc-lab{font:800 14px Nunito,sans-serif;fill:#fff;text-anchor:middle;pointer-events:none;paint-order:stroke;stroke:rgba(0,0,0,.25);stroke-width:2px}
        .pc-rows{display:grid;gap:6px;margin:8px 0}.pc-row{display:grid;grid-template-columns:18px minmax(0,1fr) 5.5em 44px;gap:6px;align-items:center}
        .pc-row i{width:16px;height:16px;border-radius:5px}.pc-row input{min-width:0;min-height:44px}.pc-row button{padding:0}
        .pc-key td,.pc-key th{padding:5px 8px;border-bottom:1px solid var(--line);text-align:right}.pc-key td:first-child,.pc-key th:first-child{text-align:left}
        .pc-key{border-collapse:collapse;width:100%;font-size:15px}.pc-key tr.on{background:var(--soft)}
        .pc-chips .chip{min-height:44px}.pc-title{font:700 20px Nunito,sans-serif;text-align:center;margin:4px 0 10px}
      </style>
      <div class="chips pc-chips" role="group" aria-label="Examples">${Object.entries(EX).map(([k, v]) => `<button class="chip" data-ex="${k}">${v[0]}</button>`).join('')}</div>
      <div class="split" style="margin-top:12px">
        <div><div class="pc-title" id="pc-t"></div>
          <svg id="pc-s" class="pc-svg" viewBox="-30 -30 ${W + 60} ${W + 60}" role="img" aria-label="Pie chart">
            <defs><filter id="pc-sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#16181f" flood-opacity=".18"/></filter>
            <radialGradient id="pc-gl" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
            <g id="pc-g" filter="url(#pc-sh)"></g><circle cx="${C}" cy="${C}" r="${R}" fill="url(#pc-gl)" pointer-events="none"/><g id="pc-l"></g></svg>
          <p class="note" id="pc-how" aria-live="polite">Tap a slice to see how its angle is worked out.</p></div>
        <div class="panel">
          <label for="pc-title">Title</label><input id="pc-title" autocomplete="off">
          <div class="pc-rows" id="pc-rows"></div>
          <div class="row"><button id="pc-add">Add category</button><button class="pri" id="pc-draw">Draw again</button></div>
          <p id="pc-err" class="bad" aria-live="polite"></p>
          <div class="scroll"><table class="pc-key"><thead><tr><th>Category</th><th>Value</th><th>Angle</th><th>%</th></tr></thead><tbody id="pc-key"></tbody></table></div>
          <div class="card"><b>Challenge</b><p id="pc-q"></p>
            <label for="pc-a">Your answer</label><input id="pc-a" inputmode="decimal" autocomplete="off">
            <div class="row"><button class="pri" id="pc-new">New question</button><button id="pc-chk">Check</button></div><p id="pc-r" aria-live="polite"></p></div>
        </div></div>`;
      const $ = id => el.querySelector('#' + id);
      let rows = [], title = '', pie = null, sel = -1, run = 0;
      const pt = (deg, r) => [C + r * Math.sin(deg * Math.PI / 180), C - r * Math.cos(deg * Math.PI / 180)];
      const wedge = (a0, a1) => {
        if (a1 - a0 >= 359.999) return `M${C} ${C - R}A${R} ${R} 0 1 1 ${C - 0.01} ${C - R}Z`;
        const [x0, y0] = pt(a0, R), [x1, y1] = pt(a1, R);
        return `M${C} ${C}L${x0.toFixed(2)} ${y0.toFixed(2)}A${R} ${R} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}Z`;
      };
      const paint = sweep => { // sweep: how many degrees of the pie are drawn so far
        if (!pie) { $('pc-g').innerHTML = $('pc-l').innerHTML = ''; return; }
        let a = 0, g = '', l = '';
        pie.slices.forEach((s, i) => {
          const a0 = a, a1 = a + s.angle; a = a1;
          if (!s.value || a0 >= sweep) return;
          const mid = (a0 + a1) / 2, pop = pt(mid, 10), shown = Math.min(a1, sweep);
          g += `<path class="pc-sl${i === sel ? ' on' : ''}" data-i="${i}" d="${wedge(a0, shown)}" fill="${COL[i % COL.length]}" style="--pop:translate(${(pop[0] - C).toFixed(1)}px,${(pop[1] - C).toFixed(1)}px)"/>`;
          if (sweep >= a1 && s.angle >= 14) { const [x, y] = pt(mid, R * 0.64); l += `<text class="pc-lab" x="${x.toFixed(1)}" y="${(y - 2).toFixed(1)}">${s.deg}°</text><text class="pc-lab" x="${x.toFixed(1)}" y="${(y + 14).toFixed(1)}" style="font-size:11px;font-weight:700">${s.pct1}%</text>`; }
        });
        $('pc-g').innerHTML = g; $('pc-l').innerHTML = l;
        $('pc-g').querySelectorAll('[data-i]').forEach(p => p.onclick = () => pick(+p.dataset.i));
      };
      const pick = i => {
        sel = i; const s = pie.slices[i], name = TT.esc(rows[i][0] || 'Category ' + (i + 1));
        $('pc-how').innerHTML = `<b style="color:${COL[i % COL.length]}">${name}</b>: ${s.value} ÷ ${pie.total} × 360° = <b>${+s.angle.toFixed(2)}°</b>${Number.isInteger(+s.angle.toFixed(6)) ? '' : ` ≈ ${Math.round(s.angle)}°`}, and ${s.value} ÷ ${pie.total} × 100% = <b>${+s.pct.toFixed(2)}%</b>.` +
          (s.deg !== Math.round(s.angle) || s.pct1 !== +s.pct.toFixed(1) ? ` <span class="note">The chart shows ${s.deg}° and ${s.pct1}%: one slice is nudged so the rounded angles still add up to exactly 360° and the percentages to 100%.</span>` : '');
        paint(360); key();
      };
      const key = () => {
        $('pc-key').innerHTML = pie ? pie.slices.map((s, i) => `<tr class="${i === sel ? 'on' : ''}"><td><span style="display:inline-block;width:12px;height:12px;border-radius:4px;background:${COL[i % COL.length]};margin-right:6px"></span>${TT.esc(rows[i][0] || '—')}</td><td>${s.value}</td><td>${s.deg}°</td><td>${s.pct1}%</td></tr>`).join('') +
          `<tr><th>Total</th><th>${pie.total}</th><th>360°</th><th>100%</th></tr>` : '';
      };
      const sweepIn = () => {
        const tok = ++run, t0 = performance.now(), dur = still ? 0 : 1100;
        const go = now => {
          if (!el.isConnected || tok !== run) return;
          const t = dur ? Math.min(1, (now - t0) / dur) : 1, e = 1 - Math.pow(1 - t, 3);
          paint(360 * e); if (t < 1) requestAnimationFrame(go);
        };
        requestAnimationFrame(go);
      };
      const compute = animate => {
        const vals = rows.map(r => r[1] === '' ? NaN : +r[1]);
        try { pie = TT.pieSlices(vals); $('pc-err').textContent = ''; }
        catch (e) { pie = null; $('pc-err').textContent = e.message + '.'; }
        sel = -1; $('pc-how').textContent = 'Tap a slice to see how its angle is worked out.';
        $('pc-t').textContent = title; key();
        if (animate) sweepIn(); else { run++; paint(360); }
      };
      const editor = () => {
        $('pc-rows').innerHTML = rows.map((r, i) => `<div class="pc-row"><i style="background:${COL[i % COL.length]}"></i>
          <input data-n="${i}" value="${TT.esc(r[0])}" aria-label="Category ${i + 1} name"><input data-v="${i}" value="${TT.esc(r[1])}" inputmode="decimal" aria-label="Category ${i + 1} value">
          <button data-x="${i}" aria-label="Remove category ${i + 1}" ${rows.length <= 2 ? 'disabled' : ''}>×</button></div>`).join('');
        $('pc-rows').querySelectorAll('[data-n]').forEach(x => x.oninput = () => { rows[+x.dataset.n][0] = x.value; compute(false); });
        $('pc-rows').querySelectorAll('[data-v]').forEach(x => x.oninput = () => { rows[+x.dataset.v][1] = x.value.trim(); compute(false); });
        $('pc-rows').querySelectorAll('[data-x]').forEach(x => x.onclick = () => { rows.splice(+x.dataset.x, 1); editor(); compute(true); });
        $('pc-add').disabled = rows.length >= COL.length;
      };
      const load = k => { title = EX[k][0]; rows = EX[k][1].map(([n, v]) => [n, String(v)]); $('pc-title').value = title; editor(); compute(true); question(); };
      el.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => load(b.dataset.ex));
      $('pc-title').oninput = e => { title = e.target.value; $('pc-t').textContent = title; };
      $('pc-add').onclick = () => { rows.push(['New', '5']); editor(); compute(true); };
      $('pc-draw').onclick = () => compute(true);

      let ch = null;
      const question = () => {
        $('pc-r').textContent = ''; $('pc-a').value = '';
        if (!pie) { ch = null; $('pc-q').textContent = 'Fix the values first.'; return; }
        const idx = pie.slices.map((s, i) => i).filter(i => pie.slices[i].value > 0), i = TT.pick(idx), s = pie.slices[i], n = rows[i][0] || 'that category', T = pie.total;
        const kinds = [
          [`What angle does "${n}" get in the pie chart? (to the nearest degree)`, s.angle, `${s.value} ÷ ${T} × 360° = ${+s.angle.toFixed(2)}°`, 0.5, s.deg],
          [`What percentage is "${n}"? (to 1 decimal place)`, s.pct, `${s.value} ÷ ${T} × 100% = ${+s.pct.toFixed(2)}%`, 0.05, s.pct1],
          [`The "${n}" slice has an angle of ${+s.angle.toFixed(2)}° and the total is ${T}. How many is that?`, s.value, `${+s.angle.toFixed(2)}° ÷ 360° × ${T} = ${s.value}`, 0.001, s.value]
        ];
        const two = idx.length > 1 ? TT.shuffle(idx).slice(0, 2) : null;
        if (two) { const [p, q] = two.sort((x, y) => pie.slices[y].value - pie.slices[x].value), d = pie.slices[p].value - pie.slices[q].value; kinds.push([`How many more is "${rows[p][0]}" than "${rows[q][0]}"?`, d, `${pie.slices[p].value} − ${pie.slices[q].value} = ${d}`, 0.001, d]); }
        ch = TT.pick(kinds); $('pc-q').textContent = ch[0];
      };
      $('pc-new').onclick = question;
      $('pc-chk').onclick = () => {
        if (!ch) return;
        const v = parseFloat($('pc-a').value), ok = Math.abs(v - ch[1]) <= ch[3] + 1e-9 || Math.abs(v - ch[4]) < 1e-9; // exact ± half a unit, or the chart's shown value
        $('pc-r').className = ok ? 'ok' : 'bad'; $('pc-r').textContent = (ok ? 'Correct! ' : 'Not yet. ') + ch[2] + '.';
      };
      load('travel');
    }
  };
})(globalThis.TT = globalThis.TT || {});
