(TT => {
  // Numbers from comma, space or newline separated text; anything else is dropped.
  TT.parseNums = s => String(s).split(/[\s,;]+/).filter(Boolean).map(Number).filter(Number.isFinite);
  const sum = a => a.reduce((x, y) => x + y, 0);
  const med = s => { const n = s.length, m = n >> 1; return n % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  // Median of each half; for odd n the median itself is left out of both halves.
  TT.quartiles = d => {
    const s = [...d].sort((a, b) => a - b), n = s.length, m = n >> 1;
    if (n < 2) return { q1: s[0], median: s[0], q3: s[0] };
    return { q1: med(s.slice(0, m)), median: med(s), q3: med(s.slice(n - m)) };
  };
  // Population variance and standard deviation (divide by n), as in O-Level.
  TT.stats = d => {
    const n = d.length; if (!n) return null;
    const s = [...d].sort((a, b) => a - b), S = sum(s), mean = S / n, q = TT.quartiles(s), f = new Map();
    s.forEach(x => f.set(x, (f.get(x) || 0) + 1));
    const mf = Math.max(...f.values());
    const modes = f.size > 1 && [...f.values()].every(c => c === mf) ? [] : [...f].filter(([, c]) => c === mf).map(([x]) => x);
    const variance = sum(s.map(x => (x - mean) ** 2)) / n;
    return { n, sum: S, mean, median: q.median, modes, range: s[n - 1] - s[0], min: s[0], max: s[n - 1], q1: q.q1, q3: q.q3, iqr: q.q3 - q.q1, variance, sd: Math.sqrt(variance) };
  };
  TT.stemLeaf = d => {
    const s = [...d].sort((a, b) => a - b); if (!s.length) return [];
    const out = [];
    // Counted by index: at huge values k + 1 equals k, so a loop on k would never end.
    const lo = Math.floor(s[0] / 10), span = Math.min(Math.floor(s[s.length - 1] / 10) - lo, 59);
    for (let i = 0; i <= span; i++) { const k = lo + i; out.push({ stem: k, leaves: s.filter(x => Math.floor(x / 10) === k).map(x => x - k * 10) }); }
    return out;
  };
  // Classes lo ≤ x < hi of equal width, starting at or below `start` so every value is covered.
  TT.histogram = (d, start, w) => {
    if (!d.length || !(w > 0)) return [];
    const mn = Math.min(...d), mx = Math.max(...d), out = [];
    if (start > mn) start -= Math.ceil((start - mn) / w) * w;
    for (let k = 0; k < 1000; k++) {
      const lo = +(start + k * w).toFixed(9), hi = +(start + (k + 1) * w).toFixed(9);
      if (lo > mx) break;
      out.push({ lo, hi, f: d.filter(x => x >= lo && x < hi).length });
    }
    return out;
  };
  TT.cumFreq = c => { let t = 0; return c.map(x => t += x.f); };

  const nice = m => { const r = m / 6 || 1, p = 10 ** Math.floor(Math.log10(r)); return [1, 2, 5, 10].find(k => k * p >= r - 1e-12) * p; };
  const fx = x => +x.toFixed(3);
  const eq = x => (Math.abs(x - fx(x)) > 1e-9 ? '≈ ' : '= ') + fx(x);
  const ord = k => k + (k % 100 >= 11 && k % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][k % 10] || 'th');
  const WS = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000];
  const PRE = {
    scores: ['Test scores', '62 75 48 81 90 67 73 55 88 72 64 79 93 58 70 76 84 66 71 45 82 69 77 61 86 74 52 95 68 80'],
    heights: ['Heights (cm)', '152 158 147 163 155 160 149 171 156 162 153 166 150 159 164 157 145 168 154 161'],
    goals: ['Goals per match', '0 2 1 3 1 0 2 2 4 1 3 2 1 5 0 2'],
    small: ['Small set', '3 7 8 5 12 14 21 13 18']
  };
  const VIEWS = [['dot', 'Dot plot'], ['stem', 'Stem-and-leaf'], ['hist', 'Histogram'], ['box', 'Box plot'], ['cf', 'Cumulative frequency']];

  // Challenge questions. lvl 1 Easy, 2 Medium (the original set), 3 Hard. Each has text, exact answer a, tolerance tol, hint, done.
  const HINT = { mean: 'Add all the values, then divide by how many there are.', median: 'Sort the values first, then find the middle one.', mode: 'Which value appears most often?', range: 'Largest value minus smallest value.', IQR: 'Sort, split into a lower and upper half, find the median of each half, then subtract Q1 from Q3.' };
  const KN = k => k === 'IQR' ? 'interquartile range' : k;
  const basic = (d, k, extra) => { const R = TT.stats(d), a = k === 'mode' ? R.modes[0] : k === 'IQR' ? R.iqr : R[k];
    return { d, k, a, tol: k === 'mean' ? 0.0051 : 1e-9, text: `Data: ${d.join(', ')}. Find the ${KN(k)}${extra || ''}.`, hint: HINT[k], done: `${k === 'IQR' ? 'IQR' : k[0].toUpperCase() + k.slice(1)} = ${fx(a)}.` }; };
  const sf3 = x => +x.toPrecision(3), half3 = x => 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(x))) - 2) + 1e-9;
  TT.statsQ = {
    make(lvl) {
      for (;;) {
        if (lvl === 1) {
          const d = Array.from({ length: TT.pick([3, 5]) }, () => TT.rint(1, 10)), R = TT.stats(d), k = TT.pick(['mean', 'median', 'mode', 'range']);
          if (k === 'mode' && R.modes.length !== 1) continue;
          if (k === 'mean' && R.sum % d.length) continue;   // Easy means are whole numbers
          const q = basic(d, k); if (k === 'median') q.text = `Data: ${d.join(', ')}. Put them in order, then find the median (the middle one).`;
          return q;
        }
        if (lvl !== 3) {
          const d = Array.from({ length: TT.rint(5, 9) }, () => TT.rint(1, 20)), R = TT.stats(d), k = TT.pick(['mean', 'median', 'mode', 'range', 'IQR']);
          if (k === 'mode' && R.modes.length !== 1) continue;
          return basic(d, k, k === 'mean' ? ' (to 2 d.p. if needed)' : '');
        }
        const kind = TT.pick(['missing', 'added', 'sd', 'freq', 'iqr']);
        if (kind === 'missing') {   // mean known, one value missing
          const n = TT.rint(5, 8), d = Array.from({ length: n }, () => TT.rint(3, 40)), R = TT.stats(d);
          if (R.sum % n) continue;
          const shown = d.slice(0, -1);
          return { kind, d, a: d[n - 1], tol: 1e-9, p: { n, m: R.mean, shown }, text: `The mean of ${n} numbers is ${R.mean}. ${n - 1} of them are ${shown.join(', ')}. Find the missing number.`,
            hint: `Total = mean × count = ${R.mean} × ${n} = ${R.sum}. Subtract the numbers you know.`, done: `${R.sum} − ${shown.reduce((s, x) => s + x, 0)} = ${d[n - 1]}.` };
        }
        if (kind === 'added') {   // a new value changes the mean
          const n = TT.rint(4, 9), m = TT.rint(10, 60), m2 = m + TT.pick([-3, -2, -1, 1, 2, 3, 4]), x = (n + 1) * m2 - n * m;
          if (x <= 0) continue;
          const names = TT.pick([['pupils', 'mass of', 'kg'], ['players', 'score of', 'points'], ['plants', 'height of', 'cm']]);
          return { kind, d: null, a: x, tol: 1e-9, p: { n, m, m2 }, text: `The mean ${names[1]} ${n} ${names[0]} is ${m} ${names[2]}. One more joins and the mean becomes ${m2} ${names[2]}. Find the ${names[1].split(' ')[0]} of the new one, in ${names[2]}.`,
            hint: `Old total = ${n} × ${m}; new total = ${n + 1} × ${m2}. The difference is the new value.`, done: `${(n + 1) * m2} − ${n * m} = ${x} ${names[2]}.` };
        }
        if (kind === 'sd') {
          const d = Array.from({ length: TT.rint(6, 9) }, () => TT.rint(2, 30)), R = TT.stats(d);
          if (!R.sd) continue;
          return { kind, d, a: R.sd, tol: half3(R.sd), text: `Data: ${d.join(', ')}. Find the standard deviation, correct to 3 significant figures.`,
            hint: 'σ = √(Σx²/n − x̄²). Use your calculator in statistics mode (σx), then round to 3 s.f.', done: `σ ≈ ${sf3(R.sd)}.` };
        }
        if (kind === 'freq') {   // mean from a frequency table
          const xs = TT.pick([[0, 1, 2, 3, 4], [1, 2, 3, 4, 5], [10, 20, 30, 40, 50]]), fs = xs.map(() => TT.rint(1, 12));
          const d = xs.flatMap((x, i) => Array(fs[i]).fill(x)), R = TT.stats(d);
          return { kind, d, a: R.mean, tol: 0.0051, p: { xs, fs }, text: `Frequency table — value: ${xs.join(', ')}; frequency: ${fs.join(', ')}. Find the mean, correct to 2 decimal places.`,
            hint: 'Mean = Σfx ÷ Σf. Multiply each value by its frequency and add, then divide by the total frequency.', done: `Σfx ÷ Σf = ${R.sum} ÷ ${d.length} ≈ ${R.mean.toFixed(2)}.` };
        }
        const d = Array.from({ length: TT.rint(10, 15) }, () => TT.rint(10, 99));
        return basic(d, 'IQR');
      }
    },
    // Accepts the exact answer, or one rounded as the question asks.
    isRight: (q, s) => { s = String(s).trim(); return s !== '' && Number.isFinite(+s) && Math.abs(+s - q.a) <= q.tol; }
  };

  TT.tools.stats = {
    name: 'Statistics lab', subject: 'Maths', level: 'Sec 1–4', blurb: 'Type data and see a dot plot, stem-and-leaf, histogram, box plot or cumulative frequency curve, with every statistic worked out.',
    mount(el) {
      let view = 'box', w = 10, wAuto = true, q = null;
      el.innerHTML = `
      <style>.st-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:var(--soft);color:var(--ink);margin-top:10px}
      .st-svg text{fill:currentColor;font:700 13px Nunito,sans-serif}.st-svg .st-m{font:700 17px ui-monospace,Consolas,monospace}.st-svg .st-ax{stroke:currentColor;stroke-width:2}.st-svg .st-g{stroke:var(--line);stroke-width:1.5}
      .st-svg .st-dot{fill:var(--blue)}.st-svg .st-bar{fill:var(--blue);fill-opacity:.55;stroke:var(--ink);stroke-width:1.5}.st-svg .st-box{fill:#ffcc29;fill-opacity:.6;stroke:var(--ink);stroke-width:2.5}
      .st-svg .st-med{stroke:var(--red);stroke-width:4}.st-svg .st-rd{stroke:var(--red);stroke-width:2;stroke-dasharray:6 5;fill:none}.st-svg .st-rt{fill:var(--red)}
      .st-data{min-height:110px;font-family:ui-monospace,Consolas,monospace}</style>
      <div class="split">
        <div>
          <div class="seg" role="group" aria-label="Chart">${VIEWS.map(([v, t]) => `<button data-v="${v}">${t}</button>`).join('')}</div>
          <svg id="st-svg" class="st-svg" viewBox="0 0 520 310" role="img"></svg>
          <div class="stepper" id="st-wrow"><span>Class width</span><button id="st-wm" aria-label="Narrower classes">−</button><b id="st-w"></b><button id="st-wp" aria-label="Wider classes">+</button></div>
          <div id="st-extra"></div>
        </div>
        <div class="panel">
          <label for="st-data">Data <small>(numbers separated by spaces or commas)</small></label>
          <textarea id="st-data" class="st-data"></textarea>
          <div class="chips row">${Object.entries(PRE).map(([k, p]) => `<button class="chip" data-p="${k}">${p[0]}</button>`).join('')}</div>
          <ol class="steps" id="st-steps"></ol>
          <div class="card">
            <b>Challenge</b>
            <p id="st-q">Press New challenge for a small data set to work on.</p>
            <div class="row"><input id="st-ans" aria-label="Your answer" placeholder="Your answer" inputmode="decimal"><button id="st-chk">Check</button></div>
            <div class="row"><button class="pri" id="st-new">New challenge</button>${TT.levelSel('st')}<button id="st-load" hidden>Show it in the lab</button></div>
            <p id="st-r" aria-live="polite"></p>
          </div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id), svg = $('st-svg');
      const msg = t => `<text x="260" y="155" text-anchor="middle">${t}</text>`;
      // Number line from lo to hi across x = 50..490, axis at y = 270.
      const axis = (lo, hi) => {
        if (hi === lo) { lo -= 1; hi += 1; }
        const sp = nice(hi - lo), a = Math.floor(lo / sp) * sp, b = Math.ceil(hi / sp) * sp, X = x => 50 + (x - a) / (b - a) * 440;
        let t = `<line class="st-ax" x1="50" x2="490" y1="270" y2="270"/>`;
        const ticks = Math.min(Math.round((b - a) / sp), 60); // capped: at huge values the steps stop changing
        for (let k = 0; k <= ticks; k++) { const x = X(a + k * sp); t += `<line class="st-ax" x1="${x}" x2="${x}" y1="270" y2="277"/><text x="${x}" y="294" text-anchor="middle">${fx(a + k * sp)}</text>`; }
        return { X, t };
      };
      const classes = s => TT.histogram(s, +(Math.floor(s[0] / w) * w).toFixed(9), w);
      const ftable = (C, F) => `<div class="scroll"><table><tr><th>Class</th><th>Frequency</th><th>Cumulative frequency</th></tr>${C.map((c, i) => `<tr><td>${fx(c.lo)} ≤ x &lt; ${fx(c.hi)}</td><td>${c.f}</td><td>${F[i]}</td></tr>`).join('')}</table></div>`;
      const yAxis = (top, step, Y) => { let t = ''; for (let k = 0; k * step <= top + 1e-9 && k < 60; k++) t += `<line class="st-g" x1="50" x2="490" y1="${Y(k * step)}" y2="${Y(k * step)}"/><text x="44" y="${Y(k * step) + 4}" text-anchor="end">${fx(k * step)}</text>`; return t + `<line class="st-ax" x1="50" x2="50" y1="30" y2="270"/>`; };
      const draw = {
        dot(s) {
          const { X, t } = axis(s[0], s[s.length - 1]), c = new Map(); s.forEach(x => c.set(x, (c.get(x) || 0) + 1));
          const xs = [...c.keys()], gap = Math.min(...xs.slice(1).map((x, i) => X(x) - X(xs[i])), 99);
          const r = Math.max(2, Math.min(8, 230 / Math.max(...c.values()) / 2.2, gap / 2.2));
          let o = t; c.forEach((k, x) => { for (let j = 0; j < k; j++) o += `<circle cx="${X(x)}" cy="${263 - r - j * r * 2.2}" r="${r}" class="st-dot"/>`; });
          return [o, 'Each dot is one value. Tall stacks show the values that appear most often (the mode).'];
        },
        stem(s) {
          if (!s.every(x => Number.isInteger(x) && x >= 0)) return [msg('Stem-and-leaf needs whole numbers that are 0 or more.'), ''];
          // At most 60 stems are drawn: a huge value would otherwise make a stem for every ten in between.
          const kLo = Math.floor(s[0] / 10), capped = Math.floor(s[s.length - 1] / 10) - kLo >= 60, shown = capped ? s.filter(x => Math.floor(x / 10) < kLo + 60) : s;
          const L = TT.stemLeaf(shown), h = Math.min(28, 240 / L.length), most = Math.max(...L.map(r => r.leaves.length)), fs = Math.min(17, 380 / most / 1.3);
          let o = `<line class="st-ax" x1="92" x2="92" y1="26" y2="${32 + h * L.length}"/>`;
          L.forEach((r, i) => o += `<text x="80" y="${48 + i * h}" text-anchor="end" class="st-m">${r.stem}</text><text x="104" y="${48 + i * h}" class="st-m" style="font-size:${fs}px">${r.leaves.join(' ')}</text>`);
          const e = L.find(r => r.leaves.length);
          return [o + `<text x="104" y="300">Key: ${e.stem} | ${e.leaves[0]} means ${e.stem * 10 + e.leaves[0]}</text>`, 'The stem is the tens, the leaf is the ones. Leaves are in order, so you can count along to find the median.' + (capped ? ' Only the first 60 stems are drawn, because the numbers are too far apart for the rest to fit. The statistics above use every number.' : '')];
        },
        hist(s) {
          const C = classes(s), F = TT.cumFreq(C), mf = Math.max(...C.map(c => c.f)), step = Math.max(1, nice(mf)), top = Math.ceil(mf / step) * step, Y = f => 270 - f / top * 240;
          const x0 = C[0].lo, x1 = C[C.length - 1].hi, X = x => 50 + (x - x0) / (x1 - x0) * 440, every = Math.ceil(C.length / 12);
          let o = yAxis(top, step, Y) + `<line class="st-ax" x1="50" x2="490" y1="270" y2="270"/>`;
          C.forEach((c, i) => { o += `<rect class="st-bar" x="${X(c.lo)}" y="${Y(c.f)}" width="${X(c.hi) - X(c.lo)}" height="${270 - Y(c.f)}"/>`; if (c.f) o += `<text x="${(X(c.lo) + X(c.hi)) / 2}" y="${Y(c.f) - 5}" text-anchor="middle">${c.f}</text>`; });
          [...C.map(c => c.lo), x1].forEach((b, i) => { if (i % every === 0 || i === C.length) o += `<text x="${X(b)}" y="294" text-anchor="middle">${fx(b)}</text>`; });
          return [o + `<text x="16" y="150" transform="rotate(-90 16 150)" text-anchor="middle">Frequency</text>`, `Each bar is a class of width ${w}. Its height is how many values fall in it (the lower boundary is included, the upper is not). ` + ftable(C, F)];
        },
        box(s, R) {
          const { X, t } = axis(R.min, R.max), P = [['Min', R.min], ['Q1', R.q1], ['Median', R.median], ['Q3', R.q3], ['Max', R.max]];
          let o = t + `<line class="st-ax" x1="${X(R.min)}" x2="${X(R.q1)}" y1="160" y2="160"/><line class="st-ax" x1="${X(R.q3)}" x2="${X(R.max)}" y1="160" y2="160"/>`
            + `<line class="st-ax" x1="${X(R.min)}" x2="${X(R.min)}" y1="140" y2="180"/><line class="st-ax" x1="${X(R.max)}" x2="${X(R.max)}" y1="140" y2="180"/>`
            + `<rect class="st-box" x="${X(R.q1)}" y="125" width="${X(R.q3) - X(R.q1)}" height="70"/><line class="st-med" x1="${X(R.median)}" x2="${X(R.median)}" y1="125" y2="195"/>`;
          P.forEach(([n, v], i) => { const y = i % 2 ? 216 : 96; o += `<text x="${X(v)}" y="${y}" text-anchor="middle">${n}</text><text x="${X(v)}" y="${y + 16}" text-anchor="middle">${fx(v)}</text>`; });
          return [o, `The box holds the middle half of the data, from Q1 = ${fx(R.q1)} to Q3 = ${fx(R.q3)}. Its length is the interquartile range, ${fx(R.iqr)}. The whiskers reach the smallest and largest values.`];
        },
        cf(s) {
          const C = classes(s), F = TT.cumFreq(C), n = s.length, step = Math.max(1, nice(n)), top = Math.ceil(n / step) * step, Y = f => 270 - f / top * 240;
          const x0 = C[0].lo, x1 = C[C.length - 1].hi, X = x => 50 + (x - x0) / (x1 - x0) * 440, every = Math.ceil(C.length / 12);
          const pts = [[x0, 0], ...C.map((c, i) => [c.hi, F[i]])];
          let o = yAxis(top, step, Y) + `<line class="st-ax" x1="50" x2="490" y1="270" y2="270"/>`, est = [];
          pts.forEach(([b], i) => { if (i % every === 0 || i === C.length) o += `<text x="${X(b)}" y="294" text-anchor="middle">${fx(b)}</text>`; });
          o += `<polyline points="${pts.map(([x, f]) => X(x) + ',' + Y(f)).join(' ')}" fill="none" stroke="var(--blue)" stroke-width="3"/>` + pts.map(([x, f]) => `<circle cx="${X(x)}" cy="${Y(f)}" r="4" class="st-dot"/>`).join('');
          [[n / 4, 'Q1'], [n / 2, 'Median'], [3 * n / 4, 'Q3']].forEach(([f, nm]) => {
            const i = pts.findIndex(p => p[1] >= f);
            if (i < 1) return; // no class reaches this count, so there is nothing to read across
            const [ax, ay] = pts[i - 1], [bx, by] = pts[i], x = ax + (f - ay) / (by - ay) * (bx - ax);
            est.push(`${nm}: read across from ${fx(f)} → about ${+x.toFixed(1)}`);
            o += `<polyline class="st-rd" points="50,${Y(f)} ${X(x)},${Y(f)} ${X(x)},270"/><text class="st-rt" x="${X(x) - 4}" y="${Y(f) - 6}" text-anchor="end">${nm} ≈ ${+x.toFixed(1)}</text>`;
          });
          return [o + `<text x="16" y="150" transform="rotate(-90 16 150)" text-anchor="middle">Cumulative frequency</text>`, `Plot each cumulative frequency at the class's upper boundary and join the points. With n = ${n}: ${est.join('; ')}. These are estimates from grouped data, so they can differ a little from the exact values in the working. ` + ftable(C, F)];
        }
      };
      const render = () => {
        el.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === view));
        $('st-wrow').hidden = view !== 'hist' && view !== 'cf';
        let d = TT.parseNums($('st-data').value); const capped = d.length > 500; d = d.slice(0, 500);
        if (!d.length) { svg.innerHTML = msg('Type some numbers to begin.'); $('st-extra').textContent = ''; $('st-steps').innerHTML = ''; return; }
        const R = TT.stats(d), s = [...d].sort((a, b) => a - b), n = R.n, m = n >> 1;
        if (wAuto) w = WS.find(x => R.range / x <= 10) || 1000;
        $('st-w').textContent = w;
        const [pic, txt] = draw[view](s, R);
        svg.innerHTML = pic; svg.setAttribute('aria-label', VIEWS.find(v => v[0] === view)[1] + ' of the data');
        $('st-extra').innerHTML = `<p class="note">${txt}</p>` + (capped ? '<p class="bad">Only the first 500 numbers are used.</p>' : '');
        const mf = R.modes.length ? s.filter(x => x === R.modes[0]).length : 0, S2 = sum(s.map(x => x * x));
        const lower = s.slice(0, m), upper = s.slice(n - m);
        $('st-steps').innerHTML = [
          [`Sort the data (n = ${n})`, s.join(', ')],
          ['Mean', `x̄ = Σx ÷ n = ${fx(R.sum)} ÷ ${n} ${eq(R.mean)}`],
          ['Median: the middle value', n % 2 ? `position (n + 1) ÷ 2 = ${(n + 1) / 2} → the ${ord((n + 1) / 2)} value = ${fx(R.median)}` : `position (n + 1) ÷ 2 = ${(n + 1) / 2} → halfway between the ${ord(m)} and ${ord(m + 1)} values = (${fx(s[m - 1])} + ${fx(s[m])}) ÷ 2 = ${fx(R.median)}`],
          ['Mode: the most common value', R.modes.length ? `${R.modes.map(fx).join(' and ')} (appears ${mf} time${mf > 1 ? 's' : ''})` : 'no mode: every value appears equally often'],
          ['Range = largest − smallest', `${fx(R.max)} − ${fx(R.min)} = ${fx(R.range)}`],
          [`Quartiles: median of each half${n % 2 ? ' (leave out the median itself)' : ''}`, n < 2 ? 'need at least 2 values' : `lower half ${lower.join(', ')} → Q1 = ${fx(R.q1)}\nupper half ${upper.join(', ')} → Q3 = ${fx(R.q3)}`],
          ['Interquartile range = Q3 − Q1', `${fx(R.q3)} − ${fx(R.q1)} = ${fx(R.iqr)}`],
          ['Standard deviation (σ, divide by n; σx on the calculator)', `Σx = ${fx(R.sum)},  Σx² = ${fx(S2)}\nσ = √(Σx²/n − x̄²) = √(${fx(S2)} ÷ ${n} − ${fx(R.mean)}²) ≈ ${+R.sd.toPrecision(3)} (3 s.f.)`]
        ].map(([h, c]) => `<li>${h}<code style="white-space:pre-wrap">${c}</code></li>`).join('');
      };
      const setData = t => { $('st-data').value = t; wAuto = true; render(); };
      el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => setData(PRE[b.dataset.p][1]));
      el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { view = b.dataset.v; render(); });
      $('st-data').oninput = () => { wAuto = true; render(); };
      const wStep = k => { const i = WS.indexOf(w); w = WS[Math.max(0, Math.min(WS.length - 1, (i < 0 ? 5 : i) + k))]; wAuto = false; render(); };
      $('st-wm').onclick = () => wStep(-1); $('st-wp').onclick = () => wStep(1);
      $('st-new').onclick = () => {
        q = TT.statsQ.make(TT.level('st'));
        $('st-q').textContent = q.text;
        $('st-ans').value = ''; $('st-r').textContent = ''; $('st-load').hidden = true;
      };
      $('st-chk').onclick = () => {
        if (!q) return;
        const ok = TT.statsQ.isRight(q, $('st-ans').value);
        $('st-r').textContent = ok ? `Correct! ${q.done}` : 'Not yet. ' + q.hint;
        $('st-r').className = ok ? 'ok' : 'bad'; $('st-load').hidden = !q.d;
      };
      $('st-load').onclick = () => { if (q) setData(q.d.join(' ')); };
      setData(PRE.scores[1]);
    }
  };
  // Printable worksheet: the challenge questions; rounded answers as the question asks.
  TT.qmakers.stats = {
    make(level) {
      const q = TT.statsQ.make(level), n = q.tol < 1e-6 ? q.a : q.kind === 'sd' ? +q.a.toPrecision(3) : +q.a.toFixed(2);
      return { q: q.text, a: String(n) + (q.kind && q.kind !== 'sd' ? ' — ' + q.done : '') };
    }
  };
})(globalThis.TT = globalThis.TT || {});
