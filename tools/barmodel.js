(TT => {
  // A model is rows of segments plus braces. Segment kinds: '' (part), 'unit', 'gone' (taken away), 'diff' (the gap in a comparison).
  const un = n => n + (n === 1 ? ' unit' : ' units');
  const U = (n, v, t = '1 u') => Array.from({ length: n }, () => ({ v, t, k: 'unit' }));
  TT.bm = {
    // A challenge at lv 1 Easy, 2 Medium (today's), 3 Hard for two names: {t, ans, hint}.
    makeQ(lv = 2, A = 'Amir', B = 'Bala') {
      const r = TT.rint, H = TT.bm.hardQ;
      if (lv === 3) {
        const i = r(0, 3), n = r(2, 5), a = r(2, 5);
        const q = [() => H.giveAway(A, B, n, r(8, 45)), () => H.transfer(A, B, r(30, 250), r(6, 29)), () => H.remainder(A, B, a, TT.pick([2, 3, 4, 5].filter(x => x !== a)), r(4, 25) * TT.pick([1, 2, 5])), () => { for (;;) { const a = r(3, 12), n = r(2, 4), y = r(2, 15), gap = (n - 1) * (a + y); if (gap >= 20 && gap <= 45) return H.ages(A, B, a, n, y); } }][i]();
        return { ...q, kind: i };
      }
      const k = TT.pick(['units', 'cmp', 'pw']);
      if (lv === 1) {
        if (k === 'units') { const u = r(3, 12); return { t: `${A} has 2 times as many stamps as ${B}. They have ${3 * u} stamps altogether. How many stamps does ${B} have?`, ans: u, hint: `3 units = ${3 * u}, so 1 unit = ${u}.` }; }
        if (k === 'cmp') { const b = r(10, 40), d = r(3, 20); return { t: `${A} has ${b} cards. ${B} has ${b + d} cards. How many more cards does ${B} have than ${A}?`, ans: d, hint: `Bigger − smaller: ${b + d} − ${b}.` }; }
        const w = r(20, 99), p = r(5, w - 5); return { t: `A baker made ${w} buns. ${p} were sold. How many buns were not sold?`, ans: w - p, hint: `Whole − part = other part.` };
      }
      if (k === 'units') { const n = r(2, 5), u = r(6, 40); return { t: `${A} has ${n} times as many stamps as ${B}. They have ${(n + 1) * u} stamps altogether. How many stamps does ${A} have?`, ans: n * u, hint: `${n + 1} units = ${(n + 1) * u}, so 1 unit = ${u}.` }; }
      if (k === 'cmp') { const b = r(40, 300), d = r(12, 99); return { t: `${A} has ${b} cards. ${B} has ${d} more cards than ${A}. How many cards do they have altogether?`, ans: 2 * b + d, hint: `${B} has ${b} + ${d} = ${b + d}.` }; }
      const w = r(150, 900), p = r(40, w - 40); return { t: `A baker made ${w} buns. ${p} were sold. How many buns were not sold?`, ans: w - p, hint: `Whole − part = other part.` };
    },
    // Hard kinds (P6 before-after, transfer, remainder, age) from explicit numbers. un(1) = '1 unit', un(3) = '3 units'.
    hardQ: {
      giveAway: (A, B, n = 3, u = 20) => ({ t: `${A} had ${n} times as many marbles as ${B}. After ${A} gave away ${(n - 1) * u} marbles, they had the same number. How many marbles did ${A} have at first?`, ans: n * u, hint: `${A} gave away ${n} − 1 = ${un(n - 1)} = ${(n - 1) * u}, so 1 unit = ${u} and ${A} had ${n} × ${u} = ${n * u}.` }),
      transfer: (A, B, h = 90, g = 15) => ({ t: `${A} and ${B} have ${2 * h} stickers altogether. After ${A} gives ${B} ${g} stickers, they have the same number. How many stickers did ${A} have at first?`, ans: h + g, hint: `In the end each has ${2 * h} ÷ 2 = ${h}. Before giving, ${A} had ${h} + ${g} = ${h + g}.` }),
      remainder: (A, B, a = 3, b = 4, k = 15) => ({ t: `${A} spent 1/${a} of some money on a bag and 1/${b} of the remainder on a book. ${A} had $${(a - 1) * (b - 1) * k} left. How much money did ${A} have at first?`, ans: a * b * k, hint: `Cut the bar into ${a} × ${b} = ${a * b} units. Bag: ${un(b)}; book: ${un(a - 1)}; left: ${un((a - 1) * (b - 1))} = $${(a - 1) * (b - 1) * k}, so 1 unit = $${k} and the total is ${a * b} × ${k} = $${a * b * k}.` }),
      ages: (A, B, a = 5, n = 3, y = 10) => { const f = n * (a + y) - y; return { t: `${A} is ${a} years old and ${A}'s father is ${f}. In how many years' time will the father be ${n} times as old as ${A}?`, ans: y, hint: `The age gap stays ${f - a}. Then the gap is ${n} − 1 = ${un(n - 1)}, so 1 unit = ${(f - a) / (n - 1)}: ${A} will be ${a + y}, in ${y} years.` }; }
    },
    check: (q, raw) => String(raw).trim() !== '' && +raw === q.ans,
    // n units of A and m units of B make total: 1 unit = total ÷ (n + m).
    units(n, m, total) { const u = total / (n + m); return Number.isInteger(u) ? { u, a: n * u, b: m * u } : null; },
    // Number sentences for the free builder.
    sentence(type, s) {
      if (type === 'pw') return [`${s.parts.join(' + ')} = ${s.parts.reduce((a, b) => a + b, 0)}`];
      if (type === 'cmp') { const [a, b] = [Math.max(s.a, s.b), Math.min(s.a, s.b)]; return [`${a} − ${b} = ${a - b} (difference)`, `${s.a} + ${s.b} = ${s.a + s.b} (altogether)`]; }
      if (type === 'units') return [`${s.n} units + ${s.m} unit${s.m > 1 ? 's' : ''} = ${s.n + s.m} units`, `1 unit = ${s.u}`, `${s.n + s.m} units = ${s.n + s.m} × ${s.u} = ${(s.n + s.m) * s.u}`];
      return [s.c < 0 ? `${s.b} − ${-s.c} = ${s.b + s.c}` : `${s.b} + ${s.c} = ${s.b + s.c}`];
    },
    // Worked Singapore-style problems. Each step reveals the first n drawing items and explains them.
    examples: [
      { t: 'Part-whole', q: 'Mei Ling had 245 stickers. She gave away 87 of them. How many stickers did she have left?', ans: 158,
        rows: [{ name: 'Stickers', segs: [{ v: 87, t: '87 given' }, { v: 158, t: '?' }] }],
        braces: [{ r: 0, a: 0, b: 245, t: '245' }],
        steps: [[1, 'Draw one bar for all the stickers she had.'], [2, 'The whole bar is 245.'], [2, 'Cut off the part she gave away, 87. The other part is what is left.', '245 − 87 = 158'], [2, 'She had 158 stickers left.', '245 − 87 = 158']] },
      { t: 'Comparison', q: 'Ahmad has 128 marbles. Ben has 45 more marbles than Ahmad. How many marbles do they have altogether?', ans: 301,
        rows: [{ name: 'Ahmad', segs: [{ v: 128, t: '128' }] }, { name: 'Ben', segs: [{ v: 128, t: '128' }, { v: 45, t: '45', k: 'diff' }] }],
        braces: [{ r: 1, a: 0, b: 173, t: '?', below: true }],
        steps: [[1, 'Draw Ahmad\'s bar: 128.'], [2, 'Ben has 45 MORE, so his bar is as long as Ahmad\'s plus an extra 45.', '128 + 45 = 173'], [3, 'Ben has 173. Now add both bars.', '128 + 173 = 301'], [3, 'They have 301 marbles altogether.', '128 + 173 = 301']] },
      { t: 'Units', q: 'Siti has 3 times as many beads as Kumar. They have 96 beads altogether. How many beads does Siti have?', ans: 72,
        rows: [{ name: 'Siti', segs: U(3, 24) }, { name: 'Kumar', segs: U(1, 24) }],
        braces: [{ r: 0, a: 0, b: 72, t: '?' }],
        steps: [[1, 'Kumar is the smaller one, so give him 1 unit. Siti has 3 times as many: 3 units.'], [2, 'Draw both bars with equal-sized units.', '3 units + 1 unit = 4 units'], [2, 'The total is 96, so 4 units = 96.', '1 unit = 96 ÷ 4 = 24'], [3, 'Siti has 3 units.', '3 × 24 = 72'], [3, 'Siti has 72 beads.', '3 units = 72']] },
      { t: 'Before-after', q: 'Ali and Ben had the same amount of money. Ali spent $24 and Ben spent $60. Then Ali had 4 times as much money as Ben. How much did each boy have at first?', ans: 72,
        rows: [{ name: 'Ali', segs: [...U(4, 12), { v: 24, t: '$24', k: 'gone' }] }, { name: 'Ben', segs: [...U(1, 12), { v: 60, t: '$60', k: 'gone' }] }],
        braces: [{ r: 0, a: 12, b: 48, t: '3 u = $36', below: true }],
        steps: [[2, 'At first the bars are the same length. Ali spent $24 and Ben spent $60 (the dashed parts). What is left: Ali 4 units, Ben 1 unit.'], [3, 'Ben spent $36 more than Ali, so the extra 3 units of Ali\'s must be that $36.', '60 − 24 = 36'], [3, 'So 3 units = $36.', '1 unit = 36 ÷ 3 = $12'], [3, 'Ben at first = 1 unit + $60.', '12 + 60 = $72'], [3, 'Each boy had $72 at first. Check Ali: 4 × 12 + 24 = 72.', '4 × 12 + 24 = 72']] }
    ]
  };
  // Word problems (the old barword tool, now a mode here). Each one is a worked drawing in the same shape as the examples.
  // lv: 'p12' (P1–P2), 'p34' (P3–P4), 'p5' (P5), 'p6' (P6). Each level has two problem types, picked at random.
  TT.bm.wordQ = (lv, rnd = Math.random) => {
    const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pk = xs => xs[ri(0, xs.length - 1)];
    const bar = (name, segs) => ({ name, segs }), U = (n, u) => Array.from({ length: n }, () => ({ v: u, t: '', k: 'unit' }));
    const W = (q, ans, rows, braces, steps) => ({ t: 'Word problem', q, ans, hint: steps[steps.length - 1][2] || steps[steps.length - 1][1], rows, braces, steps, word: true, lv, kind: 'word' });
    // Share a total in a ratio: one row per person, a row for the whole, and a brace on the whole.
    const ratio = (names, parts, u, q) => {
      const sum = parts.reduce((x, y) => x + y, 0), T = sum * u, R = names.length + 1;
      const rows = names.map((nm, i) => bar(nm, U(parts[i], u))).concat([bar('Together', U(sum, u))]);
      const steps = names.map((nm, i) => [i + 1, `Draw ${nm}’s bar: ${parts[i]} unit${parts[i] > 1 ? 's' : ''}.`, `${parts[i]} unit${parts[i] > 1 ? 's' : ''}`]);
      steps.push([R, `Put the bars together: the whole is ${T}.`], [R + 1, `There are ${sum} equal units, so 1 unit = ${T} ÷ ${sum} = ${u}.`, `${T} ÷ ${sum} = ${u}`],
        [R + 1, `${names[0]} gets ${parts[0]} unit${parts[0] > 1 ? 's' : ''} = ${parts[0]} × ${u} = ${parts[0] * u}.`, `${parts[0]} × ${u} = ${parts[0] * u}`]);
      return W(q, parts[0] * u, rows, [{ r: R - 1, a: 0, b: T, t: `${T}` }], steps);
    };
    const [A, B] = pk([['Ali', 'Ben'], ['Mei', 'Lin'], ['Siti', 'Kumar'], ['Ahmad', 'Devi']]);
    if (lv === 'p12') {
      if (rnd() < 0.5) {
        const a = ri(3, 15), b = ri(2, 12), T = a + b;
        return W(`${A} has ${a} stamps and ${B} has ${b} stamps. How many stamps do they have altogether?`, T,
          [bar('Stamps', [{ v: a, t: `${A} ${a}` }, { v: b, t: `${B} ${b}` }])], [{ r: 0, a: 0, b: T, t: '?' }],
          [[1, `Draw one bar. ${A}’s stamps come first, then ${B}’s.`], [2, 'The brace covers all the stamps.', `${a} + ${b} = ${T}`], [2, `They have ${T} stamps altogether.`, `${a} + ${b} = ${T}`]]);
      }
      const T = ri(12, 30), g = ri(3, T - 3);
      return W(`There are ${T} buns in a tray. ${g} buns are sold. How many buns are left?`, T - g,
        [bar('Buns', [{ v: T - g, t: '?' }, { v: g, t: `${g} sold`, k: 'gone' }])], [{ r: 0, a: 0, b: T, t: `${T}` }],
        [[1, 'Draw one bar for all the buns.'], [1, `Cut off the ${g} that were sold (dashed). The rest is what is left.`, `${T} − ${g} = ${T - g}`], [2, `${T - g} buns are left.`, `${T} − ${g} = ${T - g}`]]);
    }
    if (lv === 'p34') {
      if (rnd() < 0.5) {
        const s0 = ri(4, 20), d = ri(2, 15), T = 2 * s0 + d;
        return W(`${A} and ${B} have ${T} marbles altogether. ${A} has ${d} more marbles than ${B}. How many marbles does ${B} have?`, s0,
          [bar(B, [{ v: s0, t: '?' }]), bar(A, [{ v: s0, t: '?' }, { v: d, t: `${d} more`, k: 'diff' }]), bar('Together', [{ v: T, t: `${T}` }])],
          [{ r: 2, a: 0, b: T, t: `${T} altogether` }],
          [[1, `Draw ${B}’s bar. Its length is the unknown.`], [2, `Draw ${A}’s bar: the same length, plus the extra ${d} (dashed).`], [3, 'Put the two bars together: this is the total.'],
            [4, `Take away the extra ${d}. What is left is 2 equal bars.`, `${T} − ${d} = ${T - d}`], [4, `Each bar is ${T - d} ÷ 2 = ${s0}, so ${B} has ${s0}.`, `(${T} − ${d}) ÷ 2 = ${s0}`]]);
      }
      const u = ri(3, 12), k = ri(2, 4), T = (k + 1) * u;
      return W(`${A} has ${k} times as many stickers as ${B}. They have ${T} stickers altogether. How many stickers does ${A} have?`, k * u,
        [bar(B, [{ v: u, t: '1 unit', k: 'unit' }]), bar(A, U(k, u)), bar('Together', U(k + 1, u))], [{ r: 2, a: 0, b: T, t: `${T} altogether` }],
        [[1, `Draw ${B}’s bar as 1 unit.`], [2, `${A} has ${k} times as many, so draw ${k} units.`, `${k} units`], [3, 'Put both together: all the bars make the total.'],
          [4, `There are ${k + 1} units altogether = ${T}, so 1 unit = ${T} ÷ ${k + 1} = ${u}.`, `${T} ÷ ${k + 1} = ${u}`], [4, `${A} has ${k} units = ${k} × ${u} = ${k * u}.`, `${k} × ${u} = ${k * u}`]]);
    }
    if (lv === 'p5') {
      // Parts are different and cannot be simplified (no 2 : 2, no 2 : 4 that is really 1 : 2).
      const gcd = (x, y) => (y ? gcd(y, x % y) : x);
      let a, b; do { a = ri(1, 4); b = ri(1, 5); } while (a === b || gcd(a, b) !== 1);
      const u = ri(2, 9), T = (a + b) * u;
      return ratio([A, B], [a, b], u, `${A} and ${B} share ${T} stickers in the ratio ${a} : ${b}. How many stickers does ${A} get?`);
    }
    if (lv === 'p6') {
      if (rnd() < 0.5) {
        const u = ri(4, 15), T = 5 * u, t = ri(u, 2 * u), l = 3 * u - t;
        return W(`A tank had some water. On Monday, 2/5 of it was used. On Tuesday, ${t} litres more were used, and ${l} litres were left. How much water was in the tank at first?`, T,
          [bar('At first', [{ v: 2 * u, t: '2/5 used', k: 'gone' }, { v: 3 * u, t: '?' }]), bar('Left', [{ v: t, t: `${t} used`, k: 'gone' }, { v: l, t: `${l} left` }])],
          [{ r: 0, a: 0, b: 5 * u, t: `${T} at first`, at: 3 }], // the answer brace shows only at the last step
          [[1, 'Draw the water at first as one bar, cut into 5 equal units.'], [1, 'Monday: 2 units (2/5) are used, so 3 units are left.', `2/5 of ${T} = ${2 * u}`],
            [2, `Tuesday: ${t} litres were used and ${l} were left. Together these are the 3 units left after Monday.`, `${t} + ${l} = ${3 * u}`],
            [2, `3 units = ${3 * u}, so 1 unit = ${3 * u} ÷ 3 = ${u}.`, `${3 * u} ÷ 3 = ${u}`], [3, `At first there were 5 units = 5 × ${u} = ${T} litres.`, `5 × ${u} = ${T}`]]);
      }
      const [X, Y, Z] = pk([['Ali', 'Ben', 'Chloe'], ['Mei', 'Lin', 'Hui'], ['Siti', 'Kumar', 'Devi']]);
      const gcd = (x, y) => (y ? gcd(y, x % y) : x);
      let a, b, c; do { a = ri(1, 4); b = ri(2, 5); c = ri(1, 6); } while (new Set([a, b, c]).size < 3 || gcd(gcd(a, b), c) !== 1);
      const u = ri(2, 8), T = (a + b + c) * u;
      return ratio([X, Y, Z], [a, b, c], u, `${X}, ${Y} and ${Z} share ${T} marbles in the ratio ${a} : ${b} : ${c}. How many marbles does ${X} get?`);
    }
    return null;
  };
  // Printable worksheet: the same word problems; the unit comes from the question ("How many stamps", "How much money").
  TT.qmakers.barmodel = {
    make(lv) {
      const [A, B] = TT.shuffle(['Amir', 'Bala', 'Chloe', 'Devi', 'Wei Jie', 'Nurul']), q = TT.bm.makeQ(lv, A, B);
      const m = q.t.match(/how many (?:more )?([a-z']+)/i), w = m && m[1].replace(/'$/, '').replace(q.ans === 1 ? /s$/ : /$^/, '');
      const a = /How much money/.test(q.t) ? '$' + q.ans : `${q.ans}${w ? ' ' + w : ''}`;
      return { q: q.t, a: `${a} — ${q.hint}` };
    }
  };
  const COL = ['#ffcc29', '#7d96ff', '#4fd19a'];
  const X0 = 120, BW = 600, RH = 110, BH = 46;
  // SVG for rows and braces. M is the value that fills the full width; n limits how many items show.
  const render = (rows, braces, M, n = 99, handles = false) => {
    const s = BW / M, items = [...rows.map((r, i) => ['r', r, i]), ...braces.filter(b => (b.at || 0) <= n).map(b => ['b', b])].slice(0, n);
    let h = `<defs><pattern id="bm-h" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line y2="8" stroke="#8a8f9c" stroke-width="3"/></pattern></defs>`;
    items.forEach(([t, o, ri]) => {
      if (t === 'r') {
        const y = 50 + ri * RH; let x = X0;
        h += `<text x="${X0 - 10}" y="${y + BH / 2}" class="nm">${TT.esc(o.name)}</text>`;
        o.segs.forEach((g, gi) => {
          const w = g.v * s, f = g.k === 'gone' ? 'url(#bm-h)' : g.k === 'diff' ? '#fff' : COL[ri % 3];
          if (g.k === 'gone') h += `<rect x="${x}" y="${y}" width="${w}" height="${BH}" fill="#fff"/>`;
          h += `<rect x="${x}" y="${y}" width="${w}" height="${BH}" fill="${f}" stroke="#14161f" stroke-width="2.5" ${g.k === 'gone' || g.k === 'diff' ? 'stroke-dasharray="7 5"' : ''}/>`;
          if (g.t && w > 18) h += `<text x="${x + w / 2}" y="${y + BH / 2}" class="sg">${TT.esc(g.t)}</text>`;
          x += w;
          if (handles && !g.fixed) h += `<rect x="${x - 7}" y="${y - 6}" width="14" height="${BH + 12}" rx="5" fill="#fff" stroke="#14161f" stroke-width="2.5" style="cursor:ew-resize"/>`;
        });
      } else {
        const y = 50 + o.r * RH + (o.below ? BH + 10 : -10), d = o.below ? 1 : -1, x1 = X0 + o.a * s, x2 = X0 + o.b * s;
        h += `<path d="M${x1} ${y}v${d * 8}H${x2}v${-d * 8}M${(x1 + x2) / 2} ${y + d * 8}v${d * 6}" fill="none" stroke="currentColor" stroke-width="2.5"/><text x="${(x1 + x2) / 2}" y="${y + d * 26}" class="br">${TT.esc(o.t)}</text>`;
      }
    });
    return h;
  };

  TT.tools.barmodel = {
    name: 'Bar model builder', subject: 'Maths', level: 'P2–P6', blurb: 'Draw part-whole, comparison, before-after and unit bar models, and watch word problems build step by step.',
    mount(el) {
      const st = { type: 'pw', parts: [120, 80], labels: ['Boys', 'Girls'], a: 150, b: 90, names: ['Ali', 'Ben'], n: 3, m: 1, u: 24, bv: 72, c: -24 };
      let ex = null, step = 0, M = 300, drag = null, q = null;
      el.innerHTML = `
      <style>
        .bm-svg{width:100%;display:block;color:var(--ink);background:var(--soft);border:2px solid var(--line);border-radius:16px;touch-action:none;user-select:none}
        .bm-svg text{font:800 16px Nunito,sans-serif;dominant-baseline:central;text-anchor:middle}
        .bm-svg .sg{fill:#14161f}.bm-svg .nm{text-anchor:end;fill:currentColor}.bm-svg .br{fill:currentColor;font-size:18px}
        .bm-ed{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}
        .bm-ed label{margin:0;font-size:14px}
      </style>
      <div class="chips" id="bm-t">
        ${[['pw', 'Part-whole'], ['cmp', 'Comparison'], ['ba', 'Before-after'], ['units', 'Units']].map(([k, v]) => `<button class="chip" data-t="${k}">Build: ${v}</button>`).join('')}
        ${TT.bm.examples.map((e, i) => `<button class="chip" data-e="${i}">Example: ${e.t}</button>`).join('')}
        ${[['p12', 'P1–P2'], ['p34', 'P3–P4'], ['p5', 'P5'], ['p6', 'P6']].map(([k, v]) => `<button class="chip" data-w="${k}">Word problem: ${v}</button>`).join('')}
      </div>
      <p class="words" id="bm-q"></p>
      <svg id="bm-s" class="bm-svg" viewBox="0 0 760 260" role="img" aria-label="Bar model. Drag the white handles to change bar lengths."></svg>
      <div class="split" style="margin-top:12px">
        <div>
          <div id="bm-ed" class="bm-ed"></div>
          <div id="bm-nav" class="row"></div>
          <p id="bm-x"></p>
        </div>
        <div class="panel">
          <b>Number sentence</b>
          <ul class="facts mono big" id="bm-ns" style="font-size:22px" aria-live="polite"></ul>
          <div class="card">
            <b>Challenge</b>
            <p id="bm-cq">Press New challenge. Draw the model, then answer.</p>
            <div class="row"><label for="bm-ans" style="margin:0">Answer</label><input id="bm-ans" type="number" inputmode="numeric"><button id="bm-chk">Check</button><button class="pri" id="bm-new">New challenge</button>${TT.levelSel('bm')}</div>
            <p id="bm-r" aria-live="polite"></p>
          </div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id), svg = $('bm-s');
      // Free-builder model from the state.
      const model = () => {
        const t = st.type, N = st.names;
        if (t === 'pw') { const tot = st.parts.reduce((a, b) => a + b, 0); return { rows: [{ name: 'Whole', segs: st.parts.map((v, i) => ({ v, t: `${st.labels[i] || ''} ${v}`.trim() })) }], braces: [{ r: 0, a: 0, b: tot, t: String(tot) }] }; }
        if (t === 'cmp') {
          const big = st.a >= st.b ? 0 : 1, lo = Math.min(st.a, st.b), hi = Math.max(st.a, st.b);
          const rows = [{ name: N[0], segs: [{ v: st.a, t: String(st.a) }] }, { name: N[1], segs: [{ v: st.b, t: String(st.b) }] }];
          if (hi > lo) rows[1 - big].segs.push({ v: hi - lo, t: `${hi - lo} more`, k: 'diff', fixed: true });
          return { rows, braces: [{ r: 1, a: 0, b: hi, t: `${st.a + st.b} altogether`, below: true }] };
        }
        if (t === 'units') return { rows: [{ name: N[0], segs: U(st.n, st.u, String(st.u)).map(g => ({ ...g, fixed: true })) }, { name: N[1], segs: U(st.m, st.u, String(st.u)).map(g => ({ ...g, fixed: true })) }], braces: [{ r: 0, a: 0, b: st.n * st.u, t: `${st.n} units = ${st.n * st.u}` }] };
        const after = st.bv + st.c;
        return { rows: [{ name: 'Before', segs: [{ v: st.bv, t: String(st.bv) }] }, { name: 'After', segs: st.c < 0 ? [{ v: after, t: String(after), fixed: true }, { v: -st.c, t: `−${-st.c}`, k: 'gone' }] : [{ v: st.bv, t: String(st.bv), fixed: true }, { v: st.c, t: `+${st.c}`, k: 'diff' }] }], braces: [{ r: 1, a: 0, b: Math.max(after, 0), t: `${after} after`, below: true }] };
      };
      const total = m => Math.max(...m.rows.map(r => r.segs.reduce((a, g) => a + g.v, 0)));
      const fitM = m => { const t = total(m); M = Math.max(10, Math.ceil(t * 1.35 / 10) * 10); };
      const editor = () => {
        const t = st.type, n = (k, v, lab, i) => `<span><label for="bm-${k}${i ?? ''}">${lab}</label><input id="bm-${k}${i ?? ''}" data-k="${k}" ${i != null ? `data-i="${i}"` : ''} type="${typeof v === 'number' ? 'number' : 'text'}" value="${TT.esc(v)}"></span>`;
        $('bm-ed').innerHTML = ex ? '' : t === 'pw' ? st.parts.map((v, i) => n('parts', v, `Part ${i + 1}`, i) + n('labels', st.labels[i] || '', `Label ${i + 1}`, i)).join('') + `<button id="bm-add">${st.parts.length < 3 ? 'Add a part' : 'Remove a part'}</button>`
          : t === 'cmp' ? [0, 1].map(i => n('names', st.names[i], `Name ${i + 1}`, i)).join('') + n('a', st.a, st.names[0]) + n('b', st.b, st.names[1])
          : t === 'units' ? [0, 1].map(i => n('names', st.names[i], `Name ${i + 1}`, i)).join('') + n('n', st.n, `${st.names[0]}: units`) + n('m', st.m, `${st.names[1]}: units`) + n('u', st.u, '1 unit =')
          : n('bv', st.bv, 'Before') + n('c', st.c, 'Change (− for spent)');
        $('bm-ed').querySelectorAll('input').forEach(x => x.oninput = () => {
          const k = x.dataset.k, i = x.dataset.i, v = x.type === 'number' ? Math.round(+x.value) : x.value.slice(0, 16);
          if (x.type === 'number' && (!Number.isFinite(v) || x.value === '')) return;
          const lim = { n: [1, 10], m: [1, 10], u: [1, 999], c: [-st.bv, 999] }[k] || [x.type === 'number' ? 1 : 0, 9999];
          const vv = x.type === 'number' ? Math.max(lim[0], Math.min(lim[1], v)) : v;
          if (i != null) st[k][+i] = vv; else st[k] = vv;
          if (k === 'names') { const f = $('bm-ed').querySelector(`[for="bm-${st.type === 'units' ? 'nm'[+i] : 'ab'[+i]}"]`); if (f) f.textContent = st.type === 'units' ? `${v}: units` : v; }
          fitM(model()); draw(false);
        });
        const add = $('bm-add'); if (add) add.onclick = () => { if (st.parts.length < 3) { st.parts.push(50); st.labels.push(''); } else { st.parts.pop(); st.labels.pop(); } fitM(model()); editor(); draw(); };
      };
      const draw = (full = true) => {
        el.querySelectorAll('#bm-t button').forEach(b => b.setAttribute('aria-pressed', ex ? (ex.word ? b.dataset.w === ex.lv : b.dataset.e === String(TT.bm.examples.indexOf(ex))) : b.dataset.t === st.type));
        let sent, text;
        if (ex) {
          const [n, tx, sn] = ex.steps[step], m = { rows: ex.rows, braces: ex.braces };
          svg.innerHTML = render(m.rows, m.braces, Math.ceil(total(m) * 1.1), n);
          svg.setAttribute('viewBox', '0 0 760 ' + Math.max(260, 50 + m.rows.length * RH + 40)); // every row fits, not only the first two
          $('bm-q').textContent = ex.q; text = `Step ${step + 1} of ${ex.steps.length}: ${tx}`; sent = ex.steps.slice(0, step + 1).map(s => s[2]).filter(Boolean);
          sent = [...new Set(sent)];
          $('bm-nav').innerHTML = `<button id="bm-pv" ${step ? '' : 'disabled'}>Back</button><button class="pri" id="bm-nx" ${step < ex.steps.length - 1 ? '' : 'disabled'}>Next step</button>${ex.word ? '<button id="bm-wn" type="button">New problem</button>' : ''}`;
          $('bm-pv').onclick = () => { step--; draw(); }; $('bm-nx').onclick = () => { step++; draw(); };
          if (ex.word) {
            q = ex; $('bm-cq').textContent = 'Word problem: draw the bars step by step, then type the answer.';
            $('bm-wn').onclick = () => { ex = TT.bm.wordQ(ex.lv); q = ex; step = 0; $('bm-ans').value = ''; $('bm-r').textContent = ''; draw(); };
          }
        } else {
          const m = model();
          svg.innerHTML = render(m.rows, m.braces, M, 99, true);
          svg.setAttribute('viewBox', '0 0 760 ' + Math.max(260, 50 + m.rows.length * RH + 40));
          $('bm-q').textContent = '';
          sent = TT.bm.sentence(st.type, { parts: st.parts, a: st.a, b: st.type === 'ba' ? st.bv : st.b, n: st.n, m: st.m, u: st.u, bv: st.bv, c: st.c });
          text = { pw: 'Part + part = whole. If you know the whole and one part, subtract to find the other part.', cmp: 'Line the bars up on the left. The dashed piece is the difference: how many more one has than the other.',
            units: 'All units are the same size. Find 1 unit first, then multiply.', ba: 'Draw the "before" bar, then show what was taken away (dashed) or added to get the "after" bar.' }[st.type];
          if (full) $('bm-nav').innerHTML = '';
        }
        $('bm-x').textContent = text;
        $('bm-ns').innerHTML = sent.map(s => `<li>${TT.esc(s)}</li>`).join('');
      };
      el.querySelectorAll('#bm-t button').forEach(b => b.onclick = () => {
        if (b.dataset.e != null) { ex = TT.bm.examples[+b.dataset.e]; step = 0; }
        else if (b.dataset.w) { ex = TT.bm.wordQ(b.dataset.w); step = 0; $('bm-ans').value = ''; $('bm-r').textContent = ''; }
        else { ex = null; st.type = b.dataset.t; fitM(model()); }
        editor(); draw();
      });
      // Drag the white handle at the end of a segment to change its length.
      const pt = e => { const r = svg.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * 760, y: (e.clientY - r.top) / r.height * 260 }; };
      svg.addEventListener('pointerdown', e => {
        if (ex) return;
        const p = pt(e), m = model(), s = BW / M; let best = null;
        m.rows.forEach((r, ri) => { let x = X0; r.segs.forEach((g, gi) => { const x0 = x; x += g.v * s; const y = 50 + ri * RH; if (!g.fixed && g.k !== 'gone' && g.k !== 'diff' && Math.abs(p.x - x) < 22 && p.y > y - 14 && p.y < y + BH + 14 && (!best || Math.abs(p.x - x) < best.d)) best = { ri, gi, x0, d: Math.abs(p.x - x) }; }); });
        if (!best) return;
        drag = best; svg.setPointerCapture(e.pointerId);
      });
      svg.addEventListener('pointermove', e => {
        if (!drag) return;
        const v = Math.max(1, Math.round((pt(e).x - drag.x0) / (BW / M))), t = st.type;
        if (t === 'pw') st.parts[drag.gi] = v;
        else if (t === 'cmp') st[drag.ri ? 'b' : 'a'] = v;
        else if (t === 'ba') { if (drag.ri === 0) st.bv = Math.max(v, -st.c); }
        draw(false);
      });
      svg.addEventListener('pointerup', () => { if (drag) { drag = null; fitM(model()); editor(); draw(false); } });
      $('bm-new').onclick = () => {
        const [A, B] = TT.shuffle(['Amir', 'Bala', 'Chloe', 'Devi', 'Wei Jie', 'Nurul']);
        q = TT.bm.makeQ(TT.level('bm'), A, B);
        $('bm-cq').textContent = q.t; $('bm-ans').value = ''; $('bm-r').textContent = '';
      };
      $('bm-chk').onclick = () => {
        if (!q || $('bm-ans').value === '') return;
        const ok = TT.bm.check(q, $('bm-ans').value);
        $('bm-r').textContent = ok ? `Correct! The answer is ${q.ans}.` + (q.kind != null ? ' ' + q.hint : '') : `Not yet. ${q.hint}`; $('bm-r').className = ok ? 'ok' : 'bad';
      };
      fitM(model()); editor(); draw();
    }
  };
})(globalThis.TT = globalThis.TT || {});
