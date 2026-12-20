(TT => {
  // Climate graphs: rainfall as bars (mm, left axis) and temperature as a line (°C, right axis), months J to D (example data).
  // Axes scale to the data, so the bars and line are always readable.
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const M = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  const PRESETS = [
    { name: 'Equatorial', rain: [240, 180, 190, 170, 170, 160, 160, 170, 170, 200, 260, 290], temp: [26, 26, 27, 27, 28, 28, 27, 27, 27, 27, 26, 26],
      reasons: ['rain falls in every month, and every month is over 150 mm', 'every month is above 25 °C'] },
    { name: 'Monsoon', rain: [5, 5, 10, 25, 90, 420, 560, 480, 260, 80, 20, 5], temp: [24, 26, 28, 30, 31, 29, 28, 28, 28, 28, 26, 24],
      reasons: ['June to September bring over 250 mm a month', 'the other months are all under 100 mm'] },
    { name: 'Hot desert', rain: [2, 2, 3, 2, 1, 0, 0, 0, 0, 1, 2, 2], temp: [14, 16, 20, 25, 30, 33, 34, 34, 31, 27, 20, 15],
      reasons: ['rain is under 5 mm in every month', 'May to September are 30 °C or more'] },
    { name: 'Cool temperate', rain: [55, 40, 42, 44, 50, 45, 45, 50, 49, 68, 59, 55], temp: [5, 5, 7, 10, 13, 16, 18, 18, 15, 12, 8, 6],
      reasons: ['four seasons: winter months are about 5 °C and summer months about 18 °C', 'rain falls in every month, all under 70 mm'] }
  ];
  const sum = a => a.reduce((x, y) => x + y, 0);
  const mean = t => Math.round(sum(t) / 12 * 10) / 10;
  const range = t => Math.max(...t) - Math.min(...t);
  const wettest = r => { const mx = Math.max(...r), i = r.indexOf(mx); return r.indexOf(mx, i + 1) === -1 ? i : null; };   // null on a tie
  const pk = (a, rng) => a[Math.floor(rng() * a.length)];
  const shuffle = (a, rng) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // Axes in whole steps: rain in 50, 100 or 200 mm; temperature in 5, 10 or 20 °C. Each axis has four to six intervals.
  const rAxis = r => { for (const s of [50, 100, 200]) { let max = Math.ceil(Math.max(...r, 1) / s) * s; if (max < s * 4) max = s * 4; if (max / s <= 6) return { max, s }; } return { max: 1000, s: 200 }; };
  const tAxis = t => {
    const mn = Math.min(0, Math.floor(Math.min(...t) / 5) * 5), mx = Math.max(...t);
    for (const s of [5, 10, 20]) { const lo = Math.floor(mn / s) * s, hi = Math.ceil(mx / s) * s; if ((hi - lo) / s >= 4 && (hi - lo) / s <= 6) return { lo, hi, s }; }
    return { lo: Math.floor(mn / 20) * 20, hi: Math.ceil(mx / 20) * 20, s: 20 };
  };
  // Graph at the current data. k: how many months are drawn (for the animation; 12 when finished). Each month has a dot on the line.
  // Half a bar is left free at both ends, so the December bar never crosses the right axis.
  const svg = (rain, temp, k = 12) => {
    const R = rAxis(rain), T = tAxis(temp);
    const yR = v => 260 - v / R.max * 240, yT = v => 260 - (v - T.lo) / (T.hi - T.lo) * 240;
    const x = i => 92 + i * 30.545;
    let bars = '', dots = '', labels = '', pts = [];
    for (let i = 0; i < 12; i++) {
      if (i < k) {
        bars += `<rect x="${(x(i) - 11).toFixed(1)}" y="${yR(rain[i]).toFixed(1)}" width="22" height="${(260 - yR(rain[i])).toFixed(1)}" fill="#2f6fe0" stroke="#14161f"/>`;
        pts.push(`${x(i).toFixed(1)},${yT(temp[i]).toFixed(1)}`);
        dots += `<circle cx="${x(i).toFixed(1)}" cy="${yT(temp[i]).toFixed(1)}" r="4" fill="#e4002b" stroke="#fff"/>`;
      }
      labels += `<text x="${x(i).toFixed(1)}" y="282" text-anchor="middle" font-size="14" fill="#14161f">${M[i]}</text>`;
    }
    const axisL = [], axisR = [];
    for (let v = 0; v <= R.max; v += R.s) axisL.push(`<text x="62" y="${yR(v) + 4}" text-anchor="end" font-size="14" fill="#14161f">${v}</text>`);
    for (let v = T.lo; v <= T.hi; v += T.s) axisR.push(`<text x="478" y="${yT(v) + 4}" font-size="14" fill="#14161f">${v}</text>`);
    const zero = T.lo < 0 ? `<line x1="70" y1="${yT(0)}" x2="450" y2="${yT(0)}" stroke="#14161f" stroke-dasharray="4 3"/>` : '';
    // shortcut: on a phone the 520-unit graph scrolls sideways so its 14-unit labels stay readable; wide screens keep it fitted.
    return `<style>@media (max-width:640px){.cg-svg{min-width:520px}}</style><div style="overflow-x:auto"><svg class="cg-svg" viewBox="0 0 520 320" role="img" aria-label="Climate graph, rainfall bars and temperature line (example data)" style="width:100%;height:auto;display:block;border:2px solid var(--line);border-radius:16px;background:#fbfaf6">`
      + `<line x1="70" y1="20" x2="70" y2="260" stroke="#14161f"/><line x1="450" y1="20" x2="450" y2="260" stroke="#14161f"/><line x1="70" y1="260" x2="450" y2="260" stroke="#14161f"/>`
      + zero + bars + (pts.length > 1 ? `<polyline points="${pts.join(' ')}" fill="none" stroke="#e4002b" stroke-width="3"/>` : '') + dots
      + labels + axisL.join('') + axisR.join('')
      + `<text x="8" y="14" font-size="14" fill="#14161f">mm</text><text x="446" y="14" font-size="14" text-anchor="end" fill="#14161f">°C</text>`
      + `<text x="260" y="308" text-anchor="middle" font-size="14" fill="#14161f">Bars: rain (mm). Line: temperature (°C). Example data.</text></svg></div>`;
  };
  const table = (rain, temp) => `<div style="overflow-x:auto"><table class="cg-table" style="border-collapse:collapse;font-size:13px;margin:8px 0"><tr><th style="text-align:left;padding:2px 6px">Month</th>${M.map(m => `<th style="padding:2px 6px">${m}</th>`).join('')}</tr>`
    + `<tr><th style="text-align:left;padding:2px 6px">Rain (mm)</th>${rain.map(v => `<td style="padding:2px 6px;text-align:center">${v}</td>`).join('')}</tr>`
    + `<tr><th style="text-align:left;padding:2px 6px">Temp (°C)</th>${temp.map(v => `<td style="padding:2px 6px;text-align:center">${v}</td>`).join('')}</tr></table></div>`;
  const sumsText = (rain, temp) => {
    const w = wettest(rain);
    return `Total rainfall: ${sum(rain)} mm · Mean temperature: ${mean(temp).toFixed(1)} °C · Annual temperature range: ${range(temp)} °C · Wettest month: ${w === null ? 'no single wettest month' : MONTHS[w]}`;
  };
  // Numeric options: distinct, not negative for rain. The answer is always included.
  const numOpts = (ans, cands, rng, minRain = false) => {
    const extra = [...new Set(cands.map(c => Math.round(c * 10) / 10))].filter(c => c !== ans && (!minRain || c >= 0));
    return shuffle([ans, ...shuffle(extra, rng).slice(0, 3)], rng);
  };
  // Questions. Easy: a month's value or the wettest month. Medium: totals, means, ranges and counts, with a table. Hard: an unnamed graph, matched to the climate by two reasons.
  const makeQ = (lv, rng = Math.random) => {
    const p = pk(PRESETS, rng);
    if (lv === 1) {
      if (rng() < 0.5) {
        const w = wettest(p.rain);
        if (w === null) return makeQ(lv, rng);
        const ans = MONTHS[w], opts = shuffle([ans, ...shuffle(MONTHS.filter(x => x !== ans), rng).slice(0, 3)], rng);
        return { q: `Which month is the wettest on this graph? (${p.name} example data)`, opts, ans, svg: svg(p.rain, p.temp), why: `${ans} has the tallest bar: ${Math.max(...p.rain)} mm.` };
      }
      const i = Math.floor(rng() * 12), ans = String(p.temp[i]) + ' °C';
      const opts = numOpts(p.temp[i], [p.temp[i] - 2, p.temp[i] - 1, p.temp[i] + 1, p.temp[i] + 2, p.temp[i] + 3], rng).map(v => v + ' °C');
      return { q: `What is the temperature in ${MONTHS[i]}? Read the line against the right axis.`, opts, ans, svg: svg(p.rain, p.temp), why: `${MONTHS[i]}: ${p.temp[i]} °C.` };
    }
    if (lv === 2) {
      const k = Math.floor(rng() * 4);
      if (k === 0) {
        const ans = sum(p.rain), opts = numOpts(ans, [ans - 40, ans - 20, ans + 20, ans + 40, ans + 60], rng, true);
        return { q: `What is the total rainfall for the year? Use the table. (${p.name} example data)`, opts: opts.map(v => v + ' mm'), ans: ans + ' mm', table: table(p.rain, p.temp), why: `Add the 12 months: ${sum(p.rain)} mm.` };
      }
      if (k === 1) {
        const ans = mean(p.temp), opts = numOpts(ans, [ans - 1, ans - 0.5, ans + 0.5, ans + 1, ans + 2], rng);
        return { q: `What is the mean annual temperature, to 1 decimal place? Use the table.`, opts: opts.map(v => v.toFixed(1) + ' °C'), ans: ans.toFixed(1) + ' °C', table: table(p.rain, p.temp), why: `Add the 12 temperatures and divide by 12: ${ans.toFixed(1)} °C.` };
      }
      if (k === 2) {
        const ans = range(p.temp), opts = numOpts(ans, [ans - 3, ans - 2, ans - 1, ans + 1, ans + 2], rng, true);
        return { q: `What is the annual temperature range? (highest minus lowest monthly temperature) Use the table.`, opts: opts.map(v => v + ' °C'), ans: ans + ' °C', table: table(p.rain, p.temp), why: `Highest ${Math.max(...p.temp)} °C minus lowest ${Math.min(...p.temp)} °C = ${ans} °C.` };
      }
      const ans = p.rain.filter(v => v < 60).length, opts = numOpts(ans, [ans - 2, ans - 1, ans + 1, ans + 2, ans + 3].filter(v => v >= 0 && v <= 12), rng, true);
      return { q: 'How many months have less than 60 mm of rain? Use the table.', opts: opts.map(String), ans: String(ans), table: table(p.rain, p.temp), why: `${ans} months are under 60 mm.` };
    }
    // Hard: which climate matches the unnamed graph? Each option gives the climate and two reasons from the graph.
    const ans = p.name, opts = PRESETS.map(x => `${x.name}: ${x.reasons[0]}, and ${x.reasons[1]}`);
    const correct = `${p.name}: ${p.reasons[0]}, and ${p.reasons[1]}`;
    return { q: 'This graph is for one of the three climates. Which option describes it, using two reasons from the graph?', opts: shuffle(opts, rng), ans: correct, svg: svg(p.rain, p.temp), why: `The graph shows ${p.name}: ${p.reasons[0]}; ${p.reasons[1]}.` };
  };
  TT.cg = { PRESETS, MONTHS, M, svg, sum, mean, range, wettest, rAxis, tAxis, table, sumsText, makeQ, ok: (Q, a) => a === Q.ans };
  TT.tools.climategraph = {
    name: 'Climate graphs', subject: 'Geography', level: 'Sec 1–4', blurb: 'Read rainfall and temperature graphs, then build your own climate.',
    mount(el) {
      let rain = PRESETS[0].rain.slice(), temp = PRESETS[0].temp.slice(), preset = '0';
      el.innerHTML = `<div class="split"><div><div class="seg" role="group" aria-label="Climate">${PRESETS.map((p, i) => `<button data-p="${i}" aria-pressed="${i === 0}">${p.name}</button>`).join('')}<button data-p="build" aria-pressed="false">Build my own</button></div>
          <div id="cg-box"></div>${TT.geoControls('cg')}
          <div id="cg-edit" hidden><p class="note">Enter a value for each month: rain 0 to 1000 mm, temperature −30 to 45 °C.</p><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:6px">${MONTHS.map((m, i) => `<label style="margin:0">${m.slice(0, 3)} rain <input type="number" min="0" max="1000" step="1" value="${rain[i]}" data-k="r${i}"></label><label style="margin:0">${m.slice(0, 3)} °C <input type="number" min="-30" max="45" step="0.5" value="${temp[i]}" data-k="t${i}"></label>`).join('')}</div></div>
          <p><button id="cg-sb" aria-expanded="false">Show the sums</button></p><p id="cg-sums" hidden></p></div>
        <div class="panel"><div class="card" style="min-width:0"><b>Challenge</b><div id="cg-qsvg"></div><div id="cg-qtable"></div><p id="cg-q">Press New question.</p><div class="row" id="cg-o"></div><div class="row"><button class="pri" id="cg-new">New question</button>${TT.levelSel('cg')}</div><p id="cg-r" aria-live="polite"></p></div></div></div>`;
      const $ = id => el.querySelector('#' + id);
      const draw = t => { const k = Math.min(12, Math.round(t * 12)); $('cg-box').innerHTML = svg(rain, temp, k); };
      const player = TT.geoPlayer(el, 'cg', 12, draw);
      const sums = () => { $('cg-sums').textContent = sumsText(rain, temp); };
      const setPreset = key => {
        preset = key;
        if (key !== 'build') { rain = PRESETS[+key].rain.slice(); temp = PRESETS[+key].temp.slice(); }
        el.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.p === key)));
        $('cg-edit').hidden = key !== 'build';
        el.querySelectorAll('[data-k]').forEach(inp => { const i = +inp.dataset.k.slice(1); inp.value = inp.dataset.k[0] === 'r' ? rain[i] : temp[i]; });
        sums(); player.reset();
      };
      el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => setPreset(b.dataset.p));
      el.querySelectorAll('[data-k]').forEach(inp => inp.oninput = () => {
        const i = +inp.dataset.k.slice(1), v = parseFloat(inp.value);
        if (Number.isNaN(v)) return;
        if (inp.dataset.k[0] === 'r') rain[i] = Math.min(1000, Math.max(0, v)); else temp[i] = Math.min(45, Math.max(-30, v));
        sums(); draw(1);
      });
      $('cg-sb').onclick = () => { const open = $('cg-sums').hidden; $('cg-sums').hidden = !open; $('cg-sb').textContent = open ? 'Hide the sums' : 'Show the sums'; $('cg-sb').setAttribute('aria-expanded', String(open)); };
      sums(); player.reset();
      $('cg-new').onclick = () => {
        const Q = makeQ(TT.level('cg'));
        // A new question closes the sums.
        $('cg-sums').hidden = true; $('cg-sb').textContent = 'Show the sums'; $('cg-sb').setAttribute('aria-expanded', 'false');
        $('cg-q').textContent = Q.q; $('cg-r').textContent = ''; $('cg-r').className = '';
        $('cg-qsvg').innerHTML = Q.svg || ''; $('cg-qtable').innerHTML = Q.table || '';
        $('cg-o').innerHTML = TT.shuffle(Q.opts).map(x => `<button data-o="${TT.esc(String(x))}">${TT.esc(String(x))}</button>`).join('');
        $('cg-o').querySelectorAll('button').forEach(b => b.onclick = () => { const ok = TT.cg.ok(Q, b.dataset.o); $('cg-r').textContent = (ok ? 'Correct! ' : `No: ${Q.ans}. `) + Q.why; $('cg-r').className = ok ? 'ok' : 'bad'; });
      };
      $('cg-lvl').onchange = () => $('cg-new').click();
    }
  };
})(globalThis.TT = globalThis.TT || {});
