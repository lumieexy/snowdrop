(TT => {
  // A model is rows of segments plus braces. Segment kinds: '' (part), 'unit', 'gone' (taken away), 'diff' (the gap in a comparison).
  const U = (n, v, t = '1 u') => Array.from({ length: n }, () => ({ v, t, k: 'unit' }));
  TT.bm = {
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
  const COL = ['#ffcc29', '#7d96ff', '#4fd19a'];
  const X0 = 120, BW = 600, RH = 110, BH = 46;
  // SVG for rows and braces. M is the value that fills the full width; n limits how many items show.
  const render = (rows, braces, M, n = 99, handles = false) => {
    const s = BW / M, items = [...rows.map((r, i) => ['r', r, i]), ...braces.map(b => ['b', b])].slice(0, n);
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
          <ul class="facts mono big" id="bm-n" style="font-size:22px" aria-live="polite"></ul>
          <div class="card">
            <b>Challenge</b>
            <p id="bm-cq">Press New challenge. Draw the model, then answer.</p>
            <div class="row"><label for="bm-a" style="margin:0">Answer</label><input id="bm-a" type="number" inputmode="numeric"><button id="bm-chk">Check</button><button class="pri" id="bm-new">New challenge</button></div>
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
          fitM(model()); draw(false);
        });
        const add = $('bm-add'); if (add) add.onclick = () => { if (st.parts.length < 3) { st.parts.push(50); st.labels.push(''); } else { st.parts.pop(); st.labels.pop(); } fitM(model()); editor(); draw(); };
      };
      const draw = (full = true) => {
        el.querySelectorAll('#bm-t button').forEach(b => b.setAttribute('aria-pressed', ex ? b.dataset.e === String(TT.bm.examples.indexOf(ex)) : b.dataset.t === st.type));
        let sent, text;
        if (ex) {
          const [n, tx, sn] = ex.steps[step], m = { rows: ex.rows, braces: ex.braces };
          svg.innerHTML = render(m.rows, m.braces, Math.ceil(total(m) * 1.1), n);
          $('bm-q').textContent = ex.q; text = `Step ${step + 1} of ${ex.steps.length}: ${tx}`; sent = ex.steps.slice(0, step + 1).map(s => s[2]).filter(Boolean);
          sent = [...new Set(sent)];
          $('bm-nav').innerHTML = `<button id="bm-pv" ${step ? '' : 'disabled'}>Back</button><button class="pri" id="bm-nx" ${step < ex.steps.length - 1 ? '' : 'disabled'}>Next step</button>`;
          $('bm-pv').onclick = () => { step--; draw(); }; $('bm-nx').onclick = () => { step++; draw(); };
        } else {
          const m = model();
          svg.innerHTML = render(m.rows, m.braces, M, 99, true);
          $('bm-q').textContent = '';
          sent = TT.bm.sentence(st.type, { parts: st.parts, a: st.a, b: st.b, n: st.n, m: st.m, u: st.u, bv: st.bv, c: st.c });
          text = { pw: 'Part + part = whole. If you know the whole and one part, subtract to find the other part.', cmp: 'Line the bars up on the left. The dashed piece is the difference: how many more one has than the other.',
            units: 'All units are the same size. Find 1 unit first, then multiply.', ba: 'Draw the "before" bar, then show what was taken away (dashed) or added to get the "after" bar.' }[st.type];
          if (full) $('bm-nav').innerHTML = '';
        }
        $('bm-x').textContent = text;
        $('bm-n').innerHTML = sent.map(s => `<li>${TT.esc(s)}</li>`).join('');
      };
      el.querySelectorAll('#bm-t button').forEach(b => b.onclick = () => {
        if (b.dataset.e != null) { ex = TT.bm.examples[+b.dataset.e]; step = 0; }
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
        const r = TT.rint, [A, B] = TT.shuffle(['Amir', 'Bala', 'Chloe', 'Devi', 'Wei Jie', 'Nurul']);
        const k = TT.pick(['units', 'cmp', 'pw']);
        if (k === 'units') { const n = r(2, 5), u = r(6, 40); q = { t: `${A} has ${n} times as many stamps as ${B}. They have ${(n + 1) * u} stamps altogether. How many stamps does ${A} have?`, ans: n * u, hint: `${n + 1} units = ${(n + 1) * u}, so 1 unit = ${u}.` }; }
        else if (k === 'cmp') { const b = r(40, 300), d = r(12, 99); q = { t: `${A} has ${b} cards. ${B} has ${d} more cards than ${A}. How many cards do they have altogether?`, ans: 2 * b + d, hint: `${B} has ${b} + ${d} = ${b + d}.` }; }
        else { const w = r(150, 900), p = r(40, w - 40); q = { t: `A baker made ${w} buns. ${p} were sold. How many buns were not sold?`, ans: w - p, hint: `Whole − part = other part.` }; }
        $('bm-cq').textContent = q.t; $('bm-a').value = ''; $('bm-r').textContent = '';
      };
      $('bm-chk').onclick = () => {
        if (!q || $('bm-a').value === '') return;
        const ok = +$('bm-a').value === q.ans;
        $('bm-r').textContent = ok ? `Correct! The answer is ${q.ans}.` : `Not yet. ${q.hint}`; $('bm-r').className = ok ? 'ok' : 'bad';
      };
      fitM(model()); editor(); draw();
    }
  };
})(globalThis.TT = globalThis.TT || {});
