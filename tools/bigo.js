(TT => {
  // ---- Pure logic. Counters copy the Python in algorithms.js exactly (same comparisons counted), but keep no snapshots so n can be in the thousands.
  const lg = n => Math.log2(Math.max(n, 1));
  const bigo = TT.bigo = {
    // Small seeded random number generator (mulberry32), so a run can be repeated exactly
    rng: seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; },
    // 1..n in the chosen order
    data: (n, order, rnd = Math.random) => {
      const a = Array.from({ length: n }, (_, i) => i + 1);
      if (order === 'reversed') return a.reverse();
      if (order === 'random') for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    },
    // Number of comparisons of list items (nested: times the inner line runs)
    count: (kind, input, target) => {
      const a = input.slice(), n = a.length; let c = 0;
      if (kind === 'linear') { for (let i = 0; i < n; i++) { c++; if (a[i] === target) return c; } return c; }
      if (kind === 'binary') {
        a.sort((x, y) => x - y); let low = 0, high = n - 1;
        while (low <= high) { const mid = (low + high) >> 1; c++; if (a[mid] === target) return c; if (a[mid] < target) low = mid + 1; else high = mid - 1; }
        return c;
      }
      if (kind === 'bubble') {
        for (let i = 0; i < n - 1; i++) { let sw = false; for (let j = 0; j < n - 1 - i; j++) { c++; if (a[j] > a[j + 1]) { const t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; sw = true; } } if (!sw) break; }
        return c;
      }
      if (kind === 'insertion') {
        for (let i = 1; i < n; i++) { const key = a[i]; let j = i - 1; while (j >= 0) { c++; if (a[j] <= key) break; a[j + 1] = a[j]; j--; } a[j + 1] = key; }
        return c;
      }
      if (kind === 'merge') {
        const ms = (lo, hi) => {
          if (hi - lo <= 1) return; const mid = lo + ((hi - lo) >> 1); ms(lo, mid); ms(mid, hi);
          const L = a.slice(lo, mid), R = a.slice(mid, hi), out = []; let i = 0, j = 0;
          while (i < L.length && j < R.length) { c++; out.push(L[i] <= R[j] ? L[i++] : R[j++]); }
          out.push(...L.slice(i), ...R.slice(j)); for (let k = 0; k < out.length; k++) a[lo + k] = out[k];
        };
        ms(0, n); return c;
      }
      if (kind === 'quick') {
        // Lomuto partition, last item as the pivot; an explicit stack instead of recursion so sorted input with large n cannot overflow
        const todo = [[0, n - 1]];
        while (todo.length) {
          const [lo, hi] = todo.pop(); if (lo >= hi) continue;
          const pv = a[hi]; let i = lo - 1;
          for (let j = lo; j < hi; j++) { c++; if (a[j] <= pv) { i++; const t = a[i]; a[i] = a[j]; a[j] = t; } }
          const t = a[i + 1]; a[i + 1] = a[hi]; a[hi] = t;
          todo.push([lo, i], [i + 2, hi]);
        }
        return c;
      }
      if (kind === 'nested') { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) c++; return c; }
      throw new Error('unknown algorithm ' + kind);
    },
    // Target for a search. 'first' = first item looked at (linear) or the middle item (binary); 'random' = any item; 'absent' = not in the list
    target: (kind, n, tgt, rnd = Math.random) => tgt === 'absent' ? n + 1 : tgt === 'random' ? 1 + Math.floor(rnd() * n) : kind === 'binary' ? ((n - 1) >> 1) + 1 : null,
    // Average count over runs (only random choices differ between runs)
    measure: (kind, n, order, tgt, seed = 1, runs = 3) => {
      const rnd = bigo.rng(seed), search = kind === 'linear' || kind === 'binary';
      const varies = order === 'random' || (search && tgt === 'random'), R = varies ? runs : 1; let sum = 0;
      for (let r = 0; r < R; r++) { const a = bigo.data(n, order, rnd); const t = search ? (tgt === 'first' && kind === 'linear' ? a[0] : bigo.target(kind, n, tgt, rnd)) : null; sum += bigo.count(kind, a, t); }
      return sum / R;
    },
    CURVES: [['1', 'O(1)', () => 1], ['logn', 'O(log n)', n => lg(n)], ['n', 'O(n)', n => n], ['nlogn', 'O(n log n)', n => n * lg(n)], ['n2', 'O(n²)', n => n * n]],
    // Which curve fits the points best? Each curve is scaled to the data (least squares on log scale)
    fit: pts => {
      const P = pts.filter(([n]) => n >= 2), ly = P.map(([, y]) => Math.log(Math.max(y, .5)));
      let best = null;
      bigo.CURVES.forEach(([id, name, f]) => {
        const lf = P.map(([n]) => Math.log(Math.max(f(n), 1e-9))), k = ly.reduce((s, y, i) => s + y - lf[i], 0) / P.length;
        const err = ly.reduce((s, y, i) => s + (y - lf[i] - k) ** 2, 0);
        if (!best || err < best.err - 1e-9) best = { id, name, err };
      });
      return best;
    }
  };

  // Challenge questions: level 1 Easy, 2 Medium (the original set), 3 Hard. Returns {text, ans, why}.
  bigo.makeQ = (level = 2, rnd = Math.random) => {
    const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pk = x => x[Math.floor(rnd() * x.length)];
    const t = ri(1, 6), N = pk([100, 200, 500, 1000]), k = pk([2, 3, 4, 10]);
    const Q = level === 1 ? [
      () => { const N = pk([10, 50, 100]); return { ans: t * 2, text: `An O(n) algorithm takes ${t} s when n = ${N}. About how many seconds when n = ${N * 2}?`, why: 'O(n): double n, double the time.' }; },
      () => { const n = ri(2, 6); return { ans: n * n, text: `for i in range(${n}): for j in range(${n}): count += 1. What is count at the end?`, why: `${n} × ${n}.` }; },
      () => { const n = ri(5, 50); return { ans: n, text: `Linear search on a list of ${n} items. The target is not in the list. How many comparisons?`, why: 'Every item is checked once.' }; },
      () => { const n = ri(3, 6); return { ans: n - 1, text: `Bubble sort (stopping when a pass makes no swaps) on an already sorted list of ${n} items. How many comparisons?`, why: 'One pass of n − 1 comparisons, no swaps, stop.' }; }
    ] : level === 3 ? [
      () => { const [a, b] = pk([[8, 16], [10, 20], [8, 24], [5, 10], [5, 15]]); return { ans: t * 2 ** (b - a) * b / a, text: `An O(n log n) algorithm takes ${t} ms when n = 2^${a}. About how many ms when n = 2^${b}?`, why: `Ratio = (2^${b} × ${b}) ÷ (2^${a} × ${a}) = ${2 ** (b - a) * b / a}.` }; },
      () => ({ ans: N * k, text: `An O(n²) algorithm takes ${t} s when n = ${N}. For what n does it take about ${t * k * k} s?`, why: `Time grew ×${k * k}, so n grew ×√${k * k} = ×${k}.` }),
      () => { const m = ri(3, 6), n = 2 ** m; return { ans: n * m / 2, text: `Merge sort on an already sorted list of ${n} items. How many comparisons (left[i] <= right[j]) does it make in total?`, why: `Each merge only compares until the left half runs out: ${m} levels × ${n / 2} = ${n * m / 2}.` }; },
      () => { const n = ri(6, 15); return { ans: n * (n - 1) / 2, text: `Quick sort with the LAST item as pivot on an already sorted list of ${n} items. How many comparisons?`, why: `Each partition removes only the pivot: (n − 1) + (n − 2) + … + 1 = ${n * (n - 1) / 2}.` }; },
      () => { const n = ri(6, 30), up = rnd() < .5; return { ans: up ? n * (n + 1) / 2 : n * (n - 1) / 2, text: `for i in range(${n}): for j in range(${up ? `i, ${n}` : 'i'}): count += 1. What is count at the end?`, why: up ? `${n} + ${n - 1} + … + 1 = n(n + 1)/2.` : `0 + 1 + … + ${n - 1} = n(n − 1)/2. Still O(n²).` }; },
      () => { const n = ri(6, 14); return { ans: n * (n - 1) / 2, text: `Insertion sort on a list of ${n} items in reverse order. How many comparisons (items[j] > key)?`, why: `Item i is compared with all i items before it: 1 + 2 + … + ${n - 1}.` }; }
    ] : [
      () => ({ ans: t * k * k, text: `An O(n²) algorithm takes ${t} s when n = ${N}. About how many seconds when n = ${N * k}?` }),
      () => ({ ans: t * k, text: `An O(n) algorithm takes ${t} s when n = ${N}. About how many seconds when n = ${N * k}?` }),
      () => { const n = pk([15, 100, 1000, 1024, 5000, 1000000]); return { ans: Math.floor(Math.log2(n)) + 1, text: `Binary search on a sorted list of ${n.toLocaleString('en-GB')} items. What is the greatest number of comparisons it can need?` }; },
      () => { const n = ri(5, 20); return { ans: n - 1, text: `Bubble sort (stopping when a pass makes no swaps) on an already sorted list of ${n} items. How many comparisons?` }; },
      () => { const n = ri(5, 12); return { ans: n * (n - 1) / 2, text: `Bubble sort on a list of ${n} items in reverse order. How many comparisons? (Hint: (n − 1) + (n − 2) + … + 1)` }; },
      () => { const n = ri(5, 30); return { ans: n * n, text: `for i in range(${n}): for j in range(${n}): count += 1. What is count at the end?` }; }
    ];
    return Q[ri(0, Q.length - 1)]();
  };
  bigo.num = v => parseFloat((String(v).replace(/,/g, '').match(/-?\d+(\.\d+)?/) || [])[0]);
  bigo.check = (q, input) => bigo.num(input) === q.ans;

  const NAMES = { linear: 'Linear search', binary: 'Binary search', bubble: 'Bubble sort', insertion: 'Insertion sort', merge: 'Merge sort', quick: 'Quick sort', nested: 'Nested loops' };
  // Best / average / worst: [Big-O, when it happens, how to make it here ([order, target] or null)]
  const CASES = {
    linear: [['O(1)', 'the target is the first item', ['random', 'first']], ['O(n)', 'the target is anywhere (about n/2 checks)', ['random', 'random']], ['O(n)', 'the target is last or not there', ['random', 'absent']]],
    binary: [['O(1)', 'the target is the middle item', ['sorted', 'first']], ['O(log n)', 'the target is anywhere', ['sorted', 'random']], ['O(log n)', 'the target is not there', ['sorted', 'absent']]],
    bubble: [['O(n)', 'already sorted: one pass, no swaps, stop', ['sorted']], ['O(n²)', 'random order', ['random']], ['O(n²)', 'reversed order', ['reversed']]],
    insertion: [['O(n)', 'already sorted: each item checked once', ['sorted']], ['O(n²)', 'random order', ['random']], ['O(n²)', 'reversed order: every item shifts all the way', ['reversed']]],
    merge: [['O(n log n)', 'already sorted: fewest comparisons, but still log₂ n levels of n work', ['sorted']], ['O(n log n)', 'random order', ['random']], ['O(n log n)', 'no order is much worse than random', null]],
    quick: [['O(n log n)', 'each pivot splits the list near the middle', null], ['O(n log n)', 'random order', ['random']], ['O(n²)', 'sorted or reversed with the last item as pivot: one side is empty every time', ['sorted']]],
    nested: [['O(n²)', 'the inner loop always runs n times for each of the n outer turns', null], ['O(n²)', 'same every time', ['random']], ['O(n²)', 'same every time', null]]
  };
  const CODE = {
    linear: 'for i in range(n):\n    if items[i] == target:   # count this\n        return i',
    binary: 'while low <= high:\n    mid = (low + high) // 2\n    if items[mid] == target: # count this\n        return mid\n    ...halve the range',
    bubble: 'for i in range(n - 1):\n    for j in range(n - 1 - i):\n        if items[j] > items[j+1]:  # count\n            swap\n    if no swaps: break',
    insertion: 'for i in range(1, n):\n    key = items[i]\n    while j >= 0 and items[j] > key:  # count\n        shift items[j] right',
    merge: 'split in half, sort each half\nmerge: while both halves have items:\n    if left[i] <= right[j]:  # count\n        take from left\n    else: take from right',
    quick: 'pivot = items[high]           # last item\nfor j in range(low, high):\n    if items[j] <= pivot:     # count\n        move it to the left part\nsort the left part, then the right part',
    nested: 'for i in range(n):\n    for j in range(n):\n        count = count + 1     # count this'
  };
  bigo.CASES = CASES;
  const NS = [10, 50, 100, 500, 1000, 2000];
  const COL = ['#8a8f9e', 'var(--ok)', 'var(--blue)', '#a259d9', 'var(--red)'];
  const fmt = v => { const r = Math.round(v * 10) / 10; return Number.isInteger(r) ? r.toLocaleString('en-GB') : r.toLocaleString('en-GB', { maximumFractionDigits: 1 }); };

  TT.tools.bigo = {
    name: 'Big O lab', subject: 'Computing', level: 'JC1–2',
    blurb: 'Run searches and sorts on random, sorted or reversed lists, count the comparisons, and see which of O(1), O(log n), O(n), O(n log n) or O(n²) the counts follow.',
    mount(el) {
      const s = { k: 'bubble', N: 500, order: 'random', tgt: 'random', seed: 1 };
      el.classList.add('bgo-root');
      el.innerHTML = `<style>
        .bgo-root select{width:auto}.bgo-root [hidden]{display:none!important}
        .bgo-svg{width:100%;background:var(--soft);border-radius:14px;color:var(--ink)}
        .bgo-svg text{font:700 12px Nunito,sans-serif;fill:currentColor}
        .bgo-key{display:flex;gap:12px;flex-wrap:wrap;font-weight:700;font-size:14px;margin-top:6px}.bgo-key i{display:inline-block;width:14px;height:4px;margin-right:4px;vertical-align:3px}
        .bgo-code{margin:0;background:var(--soft);border-radius:10px;padding:8px 10px;font:14px/1.5 ui-monospace,Consolas,monospace;overflow-x:auto;white-space:pre}
        .bgo-t{border-collapse:collapse;width:100%;font-size:15px}.bgo-t td,.bgo-t th{border-bottom:1px solid var(--line);padding:6px;text-align:left;vertical-align:top}
        .bgo-t th,.bgo-t b{white-space:nowrap}.bgo-t .r{text-align:right;font-variant-numeric:tabular-nums}
      </style>
      <div class="seg" role="group" aria-label="Algorithm">${Object.entries(NAMES).map(([k, n]) => `<button data-k="${k}">${n}</button>`).join('')}</div>
      <div class="split" style="margin-top:12px">
        <div>
          <svg id="bgo-svg" class="bgo-svg" viewBox="0 0 480 300" role="img" aria-label="Operation counts against n"></svg>
          <div class="bgo-key" id="bgo-key"></div>
          <p id="bgo-fit" class="big" style="font-size:clamp(18px,2.4vw,24px)" aria-live="polite"></p>
          <ul class="facts" id="bgo-facts"></ul>
          <div class="scroll"><table class="bgo-t" id="bgo-tab"></table></div>
        </div>
        <div>
          <div class="row"><label for="bgo-n">Largest n</label><select id="bgo-n">${NS.map(n => `<option ${n === s.N ? 'selected' : ''}>${n}</option>`).join('')}</select><button id="bgo-new">New random data</button></div>
          <div class="seg" role="group" aria-label="Data" id="bgo-order" style="margin-top:8px">${[['random', 'Random'], ['sorted', 'Sorted'], ['reversed', 'Reversed']].map(([k, t]) => `<button data-o="${k}">${t}</button>`).join('')}</div>
          <div class="seg" role="group" aria-label="Target" id="bgo-tgt" style="margin-top:8px">${[['first', 'Best place'], ['random', 'Random item'], ['absent', 'Not in list']].map(([k, t]) => `<button data-t="${k}">${t}</button>`).join('')}</div>
          <p class="note" id="bgo-dnote"></p>
          <b>What is counted</b>
          <pre class="bgo-code" id="bgo-code"></pre>
          <b style="display:block;margin-top:12px">Best, average and worst case</b>
          <div class="scroll"><table class="bgo-t" id="bgo-cases"></table></div>
          <div class="card"><b>Challenge</b><p id="bgo-q"></p>
            <div class="row"><input id="bgo-a" aria-label="Your answer" class="mono" autocomplete="off" inputmode="decimal"><button class="pri" id="bgo-chk">Check</button><button id="bgo-cnew">New challenge</button>${TT.levelSel('bgo')}</div>
            <p id="bgo-r" aria-live="polite"></p></div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id);
      const search = () => s.k === 'linear' || s.k === 'binary';
      const update = () => {
        el.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === s.k));
        el.querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-pressed', b.dataset.o === s.order));
        el.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === s.tgt));
        $('bgo-tgt').hidden = !search();
        $('bgo-tgt').querySelector('[data-t=first]').textContent = s.k === 'binary' ? 'Middle item' : 'First item';
        $('bgo-dnote').textContent = s.k === 'binary' ? 'Binary search needs a sorted list, so the list is sorted first (that sorting is not counted).' : s.k === 'quick' ? 'Quick sort here always uses the LAST item as the pivot.' : s.k === 'nested' ? 'Nested loops do the same work whatever the data.' : 'The list holds 1 to n in the chosen order.';
        $('bgo-code').textContent = CODE[s.k];
        // Measure at 10 sizes
        const pts = []; for (let i = 1; i <= 10; i++) { const n = Math.max(1, Math.round(s.N * i / 10)); pts.push([n, bigo.measure(s.k, n, s.order, s.tgt, s.seed + i)]); }
        const [nL, yL] = pts[9], fit = bigo.fit(pts);
        // Plot: reference curves c·f(n) scaled to pass through the last measured point
        const X = n => 50 + n / nL * 410, ymax = Math.max(yL, ...pts.map(p => p[1])) * 1.1 || 1, Y = y => 270 - y / ymax * 240;
        let g = `<line x1="50" y1="270" x2="465" y2="270" style="stroke:currentColor"/><line x1="50" y1="25" x2="50" y2="270" style="stroke:currentColor"/>
          <text x="465" y="258" style="text-anchor:end;font-size:14px">n</text><text x="8" y="18">count</text><text x="46" y="274" style="text-anchor:end">0</text><text x="46" y="${Y(ymax / 1.1) + 4}" style="text-anchor:end">${fmt(ymax / 1.1)}</text><text x="${X(nL)}" y="286" style="text-anchor:middle">${nL}</text><text x="${X(nL / 2)}" y="286" style="text-anchor:middle">${Math.round(nL / 2)}</text>`;
        bigo.CURVES.forEach(([id, , f], j) => {
          const c = yL / f(nL), d = []; for (let i = 0; i <= 60; i++) { const n = Math.max(1, nL * i / 60); d.push(`${X(n).toFixed(1)} ${Y(c * f(n)).toFixed(1)}`); }
          g += `<path d="M${d.join('L')}" style="fill:none;stroke:${COL[j]};stroke-width:${id === fit.id ? 3 : 1.6};stroke-dasharray:${id === fit.id ? '0' : '5 4'};opacity:${id === fit.id ? 1 : .8}"/>`;
        });
        g += `<path d="M${pts.map(([n, y]) => `${X(n).toFixed(1)} ${Y(y).toFixed(1)}`).join('L')}" style="fill:none;stroke:#14161f;stroke-width:1.5"/>` + pts.map(([n, y]) => `<circle cx="${X(n)}" cy="${Y(y)}" r="5" style="fill:var(--sun);stroke:#14161f;stroke-width:1.5"/>`).join('');
        $('bgo-svg').innerHTML = g;
        $('bgo-key').innerHTML = '<span><i style="background:var(--sun);height:10px;width:10px;border-radius:50%;border:1.5px solid #14161f"></i>measured</span>' + bigo.CURVES.map(([id, name], j) => `<span><i style="background:${COL[j]}"></i>${name}</span>`).join('');
        $('bgo-fit').textContent = `These counts grow like ${fit.name}.`;
        const half = pts[4][1], r = half ? yL / half : 0, f = [];
        f.push(`At n = ${nL}: <b>${fmt(yL)}</b> ${s.k === 'nested' ? 'inner-loop steps' : 'comparisons'}${(s.order === 'random' || (search() && s.tgt === 'random')) ? ' (average of 3 runs)' : ''}.`);
        if (half) f.push(`Doubling n from ${pts[4][0]} to ${nL} multiplies the count by <b>${fmt(Math.round(r * 100) / 100)}</b>. (O(1): ×1, O(log n): a little over ×1, O(n): ×2, O(n log n): a bit over ×2, O(n²): ×4.)`);
        f.push('Each dashed curve is c × f(n), scaled to pass through the last point, so only the SHAPE is compared. Big O ignores the constant c.');
        $('bgo-facts').innerHTML = f.map(x => `<li>${x}</li>`).join('');
        $('bgo-tab').innerHTML = '<tr><th>n</th><th class="r">count</th><th class="r">n²</th><th class="r">n log₂ n</th><th class="r">log₂ n</th></tr>' + pts.map(([n, y]) => `<tr><td>${n}</td><td class="r"><b>${fmt(y)}</b></td><td class="r">${fmt(n * n)}</td><td class="r">${fmt(n * lg(n))}</td><td class="r">${fmt(lg(n))}</td></tr>`).join('');
        $('bgo-cases').innerHTML = '<tr><th>Case</th><th>Big O</th><th>When</th><th class="r">n = ' + nL + '</th></tr>' + CASES[s.k].map(([o, when, how], i) => `<tr><td>${['Best', 'Average', 'Worst'][i]}</td><td><b>${o}</b></td><td>${when}</td><td class="r">${how ? fmt(bigo.measure(s.k, nL, how[0], how[1] || 'random', s.seed + 99, 3)) : '—'}</td></tr>`).join('');
      };
      el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { s.k = b.dataset.k; if (s.k === 'binary' && s.order !== 'sorted') s.order = 'sorted'; update(); newQ(); });
      el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { s.order = b.dataset.o; update(); });
      el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { s.tgt = b.dataset.t; update(); });
      $('bgo-n').onchange = e => { s.N = +e.target.value; update(); };
      $('bgo-new').onclick = () => { s.seed = TT.rint(2, 1e6); update(); };

      let q;
      const newQ = () => { q = bigo.makeQ(TT.level('bgo')); $('bgo-q').textContent = q.text; $('bgo-a').value = ''; $('bgo-r').textContent = ''; };
      $('bgo-cnew').onclick = newQ;
      $('bgo-chk').onclick = () => {
        const g = bigo.num($('bgo-a').value), ok = bigo.check(q, $('bgo-a').value);
        $('bgo-r').textContent = isNaN(g) ? 'Type a number.' : (ok ? 'Correct, well done!' : `Not yet. The answer is ${q.ans.toLocaleString('en-GB')}.`) + (q.why ? ' ' + q.why : ''); $('bgo-r').className = ok ? 'ok' : 'bad';
      };
      update(); newQ();
    }
  };
  // Printable worksheet questions (worksheet.js): the challenge above as plain text.
  TT.qmakers.bigo = { make: lv => { const key = (a, w) => String(typeof a === 'number' && !Number.isInteger(a) ? +a.toPrecision(6) : a) + (w && w.length <= 200 ? ' — ' + w : ''); const Q = TT.bigo.makeQ(lv); return { q: Q.text, a: key(Q.ans, Q.why) }; } };
})(globalThis.TT = globalThis.TT || {});
