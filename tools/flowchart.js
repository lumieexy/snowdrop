(TT => {
  // ---- Pure logic: a tiny, safe interpreter (tokenizer + recursive descent, no eval) ----
  TT.fcTokens = src => {
    const out = [], re = /\s*(?:(\d+\.?\d*|\.\d+)|("[^"]*"|'[^']*')|([A-Za-z_]\w*)|(<>|!=|<=|>=|==|[-+*/()<>=,]))/y;
    let s = String(src).replace(/\?\s*$/, '').replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/≠/g, '<>').replace(/×/g, '*').replace(/÷/g, '/').trim(), m; re.lastIndex = 0;
    while (re.lastIndex < s.length) {
      const at = re.lastIndex; m = re.exec(s);
      if (!m || m.index !== at) { const c = s.slice(at).trim()[0]; if (c === undefined) break; throw new Error(`I don't understand "${c}"`); }
      if (m[1]) out.push({ t: 'num', v: +m[1] }); else if (m[2]) out.push({ t: 'str', v: m[2].slice(1, -1) });
      else if (m[3]) { const u = m[3].toUpperCase(); out.push(['MOD', 'DIV', 'AND', 'OR', 'NOT', 'TRUE', 'FALSE'].includes(u) ? { t: 'op', v: u } : { t: 'id', v: m[3] }); }
      else out.push({ t: 'op', v: m[4] });
    }
    return out;
  };
  TT.fcEval = (src, vars = {}) => {
    const tk = TT.fcTokens(src); let i = 0;
    if (!tk.length) throw new Error('This box is empty');
    const peek = () => tk[i], is = v => tk[i] && tk[i].t === 'op' && tk[i].v === v, eat = v => { if (!is(v)) throw new Error(`Expected "${v}"`); i++; };
    const num = (x, op) => { if (typeof x !== 'number') throw new Error(`"${op}" needs numbers`); return x; };
    const or = () => { let a = and(); while (is('OR')) { i++; const b = and(); a = !!a || !!b; } return a; };
    const and = () => { let a = not(); while (is('AND')) { i++; const b = not(); a = !!a && !!b; } return a; };
    const not = () => { if (is('NOT')) { i++; return !not(); } return cmp(); };
    const cmp = () => {
      const a = add(), o = peek();
      if (o && o.t === 'op' && ['=', '==', '<>', '!=', '<', '>', '<=', '>='].includes(o.v)) {
        i++; const b = add();
        return { '=': a === b, '==': a === b, '<>': a !== b, '!=': a !== b, '<': a < b, '>': a > b, '<=': a <= b, '>=': a >= b }[o.v];
      }
      return a;
    };
    const add = () => { let a = mul(); while (is('+') || is('-')) { const o = tk[i++].v, b = mul(); a = o === '+' ? (typeof a === 'string' || typeof b === 'string' ? String(a) + String(b) : a + b) : num(a, '-') - num(b, '-'); } return a; };
    const mul = () => {
      let a = unary();
      while (is('*') || is('/') || is('MOD') || is('DIV')) {
        const o = tk[i++].v, b = num(unary(), o); num(a, o);
        if (o !== '*' && b === 0) throw new Error('Cannot divide by zero');
        a = o === '*' ? a * b : o === '/' ? a / b : o === 'MOD' ? a - b * Math.floor(a / b) : Math.floor(a / b);
      }
      return a;
    };
    const unary = () => { if (is('-')) { i++; return -num(unary(), '-'); } if (is('+')) { i++; return num(unary(), '+'); } return prim(); };
    const prim = () => {
      const t = tk[i++];
      if (!t) throw new Error('Something is missing at the end');
      if (t.t === 'num' || t.t === 'str') return t.v;
      if (t.t === 'op' && (t.v === 'TRUE' || t.v === 'FALSE')) return t.v === 'TRUE';
      if (t.t === 'id') { if (!Object.prototype.hasOwnProperty.call(vars, t.v)) throw new Error(`${t.v} has no value yet`); return vars[t.v]; }
      if (t.t === 'op' && t.v === '(') { const v = or(); eat(')'); return v; }
      throw new Error(`Unexpected "${t.v}"`);
    };
    const v = or();
    if (i < tk.length) throw new Error(`Unexpected "${tk[i].v}"`);
    return v;
  };
  // Runs one process box: statements like "total ← total + i", separated by ";" or new lines. Returns a description.
  TT.fcExec = (text, vars) => String(text).split(/[;\n]/).map(s => s.trim()).filter(Boolean).map(s => {
    const m = s.match(/^([A-Za-z_]\w*)\s*(←|<-|:=|=)\s*(.+)$/);
    if (!m) throw new Error(`"${s}" should look like: name ← value`);
    vars[m[1]] = TT.fcEval(m[3], vars);
    return `${m[1]} = ${TT.fcShow(vars[m[1]])}`;
  }).join(', ');
  TT.fcShow = v => typeof v === 'string' ? `"${v}"` : typeof v === 'number' ? String(+v.toPrecision(10)) : String(v).toUpperCase();
  // Splits "a, b" at top-level commas (not inside quotes or brackets).
  const parts = s => { const out = []; let d = 0, q = '', cur = ''; for (const c of s) { if (q) { if (c === q) q = ''; } else if (c === '"' || c === "'") q = c; else if (c === '(') d++; else if (c === ')') d--; else if (c === ',' && !d) { out.push(cur); cur = ''; continue; } cur += c; } out.push(cur); return out.map(x => x.trim()).filter(Boolean); };
  const inVal = s => { s = String(s).trim(); return /^[-+]?(\d+\.?\d*|\.\d+)$/.test(s) ? +s : s.replace(/^["']|["']$/g, ''); };
  // One step of a trace. st = {at, vars, inputs, outputs, steps, done, msg}; returns a new state.
  TT.fcStep = (chart, st) => {
    const n = chart.nodes[st.at]; st = { ...st, vars: { ...st.vars }, inputs: st.inputs.slice(), outputs: st.outputs.slice(), steps: st.steps + 1, from: st.at, edge: null };
    if (!n) throw new Error('An arrow points nowhere');
    const go = k => { st.edge = k; st.at = n[k]; };
    if (n.type === 'start') { st.msg = 'Start here and follow the arrows.'; go('next'); }
    else if (n.type === 'end') { st.msg = 'Stop: the algorithm has finished.'; st.done = true; st.edge = null; }
    else if (n.type === 'process') { st.msg = 'Process: ' + TT.fcExec(n.text, st.vars); go('next'); }
    else if (n.type === 'io') {
      const m = String(n.text).trim().match(/^(INPUT|READ|OUTPUT|PRINT|DISPLAY)\s+(.+)$/i);
      if (!m) throw new Error('Input/output boxes start with INPUT or OUTPUT');
      if (/^(INPUT|READ)$/i.test(m[1])) {
        const names = parts(m[2]);
        names.forEach(v => { if (!/^[A-Za-z_]\w*$/.test(v)) throw new Error(`"${v}" is not a variable name`); if (!st.inputs.length) throw new Error(`No input value left for ${v}`); st.vars[v] = inVal(st.inputs.shift()); });
        st.msg = 'Input: ' + names.map(v => `${v} = ${TT.fcShow(st.vars[v])}`).join(', ');
      } else {
        const vals = parts(m[2]).map(e => TT.fcEval(e, st.vars)), line = vals.map(v => typeof v === 'number' ? TT.fcShow(v) : String(v)).join(' ');
        st.outputs.push(line); st.msg = `Output: ${line}`;
      }
      go('next');
    } else {
      const v = TT.fcEval(n.text, st.vars);
      if (typeof v !== 'boolean') throw new Error('A decision must be a yes/no question, such as a > b');
      st.msg = `Decision: ${String(n.text).replace(/\?\s*$/, '').trim()} is ${v ? 'TRUE, so follow Yes' : 'FALSE, so follow No'}.`; go(v ? 'yes' : 'no');
    }
    return st;
  };
  TT.fcInit = (chart, inputs) => ({ at: chart.start, vars: {}, inputs: inputs.slice(), outputs: [], steps: 0, done: false, msg: 'Press Trace step to begin.' });
  TT.fcRun = (chart, inputs, max = 500) => {
    let st = TT.fcInit(chart, inputs);
    try { while (!st.done) { if (st.steps >= max) return { ...st, error: `Stopped after ${max} steps: is there an endless loop?` }; st = TT.fcStep(chart, st); } } catch (e) { return { ...st, error: e.message }; }
    return st;
  };

  // Presets: x, y are box centres in a 560-wide picture.
  const N = (type, text, x, y, o = {}) => ({ type, text, x, y, ...o });
  TT.FC_PRESETS = {
    larger: { name: 'Larger of two numbers', inputs: '7, 3', h: 450, start: 's', nodes: {
      s: N('start', 'START', 260, 40, { next: 'i' }), i: N('io', 'INPUT a, b', 260, 120, { next: 'd' }), d: N('decision', 'a > b ?', 260, 215, { yes: 'o1', no: 'o2' }),
      o1: N('io', 'OUTPUT a', 260, 320, { next: 'e' }), o2: N('io', 'OUTPUT b', 440, 320, { next: 'e' }), e: N('end', 'END', 260, 410) } },
    evenodd: { name: 'Even or odd', inputs: '6', h: 450, start: 's', nodes: {
      s: N('start', 'START', 260, 40, { next: 'i' }), i: N('io', 'INPUT n', 260, 120, { next: 'd' }), d: N('decision', 'n MOD 2 = 0 ?', 260, 215, { yes: 'o1', no: 'o2' }),
      o1: N('io', 'OUTPUT "Even"', 260, 320, { next: 'e' }), o2: N('io', 'OUTPUT "Odd"', 440, 320, { next: 'e' }), e: N('end', 'END', 260, 410) } },
    sum: { name: 'Sum 1 to n', inputs: '5', h: 500, start: 's', nodes: {
      s: N('start', 'START', 260, 36, { next: 'i' }), i: N('io', 'INPUT n', 260, 110, { next: 'p1' }), p1: N('process', 'total ← 0; i ← 1', 260, 185, { next: 'd' }),
      d: N('decision', 'i <= n ?', 260, 270, { yes: 'p2', no: 'o' }), p2: N('process', 'total ← total + i', 260, 365, { next: 'p3' }), p3: N('process', 'i ← i + 1', 260, 440, { next: 'd' }),
      o: N('io', 'OUTPUT total', 445, 365, { next: 'e' }), e: N('end', 'END', 445, 440) } }
  };
  // Loop charts used only by Hard challenges, laid out like "Sum 1 to n".
  const loop = (name, init, test, a, b, out) => ({ name, inputs: '', h: 500, start: 's', nodes: {
    s: N('start', 'START', 260, 36, { next: 'i' }), i: N('io', 'INPUT n', 260, 110, { next: 'p1' }), p1: N('process', init, 260, 185, { next: 'd' }),
    d: N('decision', test, 260, 270, { yes: 'p2', no: 'o' }), p2: N('process', a, 260, 365, { next: 'p3' }), p3: N('process', b, 260, 440, { next: 'd' }),
    o: N('io', out, 445, 365, { next: 'e' }), e: N('end', 'END', 445, 440) } });
  TT.FC_HARD = {
    digits: loop('Digit sum', 's ← 0', 'n > 0 ?', 's ← s + n MOD 10', 'n ← n DIV 10', 'OUTPUT s'),
    doubling: loop('Doubling count', 'p ← 1; c ← 0', 'p < n ?', 'p ← p * 2', 'c ← c + 1', 'OUTPUT c')
  };
  // Challenge for level 1 Easy, 2 Medium (the original), 3 Hard. Returns {kind, text, answer, explain, chart (a preset or FC_HARD key), ins}.
  TT.fcMakeQ = (level = 2, rng = Math.random) => {
    const int = (a, b) => a + Math.floor(rng() * (b - a + 1)), pick = a => a[Math.floor(rng() * a.length)];
    const run = (k, ins) => TT.fcRun(TT.FC_PRESETS[k] || TT.FC_HARD[k], ins.map(String)).outputs.join(' ');
    const Q = (kind, chart, ins, text, answer, explain = '') => ({ kind, chart, ins, text, answer: String(answer), explain });
    if (level === 1) {
      const k = pick(['larger', 'evenodd']), ins = k === 'larger' ? [int(1, 10), int(1, 10)] : [int(1, 20)];
      return Q('easy', k, ins, `Trace the "${TT.FC_PRESETS[k].name}" flowchart with input ${ins.join(', ')}. At the diamond, follow Yes if the question is true, No if it is false. What does it output?`, run(k, ins));
    }
    if (level === 3) {
      const kind = pick(['hdigits', 'hdouble', 'hreverse', 'hcount']);
      if (kind === 'hdigits') { const n = int(100, 99999); return Q(kind, 'digits', [n], `Trace the "Digit sum" flowchart with input ${n}. MOD 10 gives the last digit and DIV 10 removes it. What does it output?`, run('digits', [n]), `It adds the digits of ${n}: ${String(n).split('').join(' + ')} = ${run('digits', [n])}.`); }
      if (kind === 'hdouble') { const n = int(20, 1000); return Q(kind, 'doubling', [n], `Trace the "Doubling count" flowchart with input ${n}. What does it output?`, run('doubling', [n]), `p goes 1, 2, 4, 8, … and stops at the first power of 2 that is ${n} or more, ${2 ** +run('doubling', [n])}. c counts the doublings: ${run('doubling', [n])}.`); }
      const n = int(4, 20);
      if (kind === 'hreverse') return Q(kind, 'sum', [], `The "Sum 1 to n" flowchart output ${n * (n + 1) / 2}. What number was input?`, n, `1 + 2 + … + ${n} = ${n * (n + 1) / 2}, so the input was ${n}.`);
      return Q(kind, 'sum', [n], `The "Sum 1 to n" flowchart runs with input ${n}. How many times is the decision "i <= n ?" checked altogether?`, n + 1, `It is TRUE for i = 1 to ${n} (${n} times), then FALSE once when i = ${n + 1}: ${n + 1} checks.`);
    }
    const k = pick(Object.keys(TT.FC_PRESETS)), ins = k === 'larger' ? [int(1, 40), int(1, 40)] : k === 'evenodd' ? [int(1, 99)] : [int(3, 12)];
    return Q('trace', k, ins, `Trace the "${TT.FC_PRESETS[k].name}" flowchart in your head with input ${ins.join(', ')}. What does it output?`, run(k, ins));
  };
  TT.fcCheck = (q, input) => String(input).trim().replace(/^["']|["']$/g, '').toLowerCase() === q.answer.toLowerCase();

  TT.tools.flowchart = {
    name: 'Flowchart builder', subject: 'Computing', level: 'Sec 3–4',
    blurb: 'Build flowcharts from the standard symbols, edit the boxes and trace them step by step with a live variable table.',
    mount(el) {
      const clone = o => JSON.parse(JSON.stringify(o));
      let key = 'larger', ch = clone(TT.FC_PRESETS.larger), st, sel = 'd', auto = 0, err = '';
      const SZ = { start: [130, 42], end: [130, 42], process: [170, 46], io: [170, 46], decision: [176, 74] };
      const STY = { start: ['#e3f4ea', '#0b7a4b'], end: ['#e3f4ea', '#0b7a4b'], process: ['#e7ecfd', '#3653d4'], io: ['#fff4d6', '#c48700'], decision: ['#efe9fc', '#5f3dc4'] };
      el.innerHTML = `<style>
        .fc-svg{width:100%;display:block;border:1px solid var(--line);border-radius:18px;background:#fff;background-image:radial-gradient(#e3e7ef 1px,transparent 1px);background-size:18px 18px}
        .fc-svg text{font:700 13px Nunito,system-ui,sans-serif;fill:#16181f;pointer-events:none}.fc-svg .fc-yn{font-size:12px}
        .fc-node{cursor:pointer}.fc-node:focus{outline:none}.fc-node:focus-visible .fc-shape{stroke-dasharray:5 3}
        .fc-cur .fc-shape{stroke:#f2a900!important;stroke-width:4!important;animation:fc-glow 1.2s ease-in-out infinite}
        .fc-sel .fc-shape{stroke-width:3.5!important}
        @keyframes fc-glow{50%{filter:drop-shadow(0 0 8px rgba(242,169,0,.85))}}
        .fc-edge{fill:none;stroke:#16181f;stroke-width:1.8;opacity:.75}.fc-hot{stroke:#f2a900;stroke-width:3.5;opacity:1;stroke-dasharray:9 6;animation:fc-flow .6s linear infinite}
        @keyframes fc-flow{to{stroke-dashoffset:-15}}
        @media (prefers-reduced-motion:reduce){.fc-cur .fc-shape,.fc-hot,.fc-flash{animation:none!important}}
        .fc-vars{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}.fc-vars td,.fc-vars th{border-bottom:1px solid var(--line);padding:6px 8px;text-align:left}
        .fc-flash{animation:fc-fl 1s ease-out}@keyframes fc-fl{from{background:#ffe8a3}to{background:transparent}}
        .fc-out{background:#16181f;color:#d7f5e5;border-radius:12px;padding:10px 12px;min-height:3em;white-space:pre-wrap;margin:6px 0}
        .fc-msg{font-weight:800;font-size:18px;min-height:2.6em}.fc-err{color:var(--bad)}
        .fc-key{display:flex;flex-wrap:wrap;gap:10px;font-size:13px}.fc-key span{display:flex;align-items:center;gap:6px}
      </style>
      <div class="split">
        <div><svg id="fc-s" class="fc-svg" role="img" aria-label="Flowchart"></svg>
          <div class="fc-key" aria-label="Symbols">${[['start', 'Start / end (terminator)'], ['process', 'Process'], ['io', 'Input / output'], ['decision', 'Decision']].map(([t, l]) => `<span><svg viewBox="-24 -14 48 28" width="40" height="24" aria-hidden="true">${'SHAPE_' + t}</svg>${l}</span>`).join('')}</div></div>
        <div class="panel">
          <div class="chips" role="group" aria-label="Presets">${Object.entries(TT.FC_PRESETS).map(([k, p]) => `<button class="chip" data-p="${k}">${p.name}</button>`).join('')}</div>
          <label for="fc-in">Input values, in order (separated by commas)</label><input id="fc-in" autocomplete="off">
          <div class="row"><button class="pri" id="fc-step">Trace step ▶</button><button id="fc-run"></button><button id="fc-reset">Reset</button></div>
          <p class="fc-msg" id="fc-msg" aria-live="polite"></p>
          <table class="fc-vars" aria-label="Variables"><thead><tr><th>Variable</th><th>Value</th></tr></thead><tbody id="fc-v"></tbody></table>
          <label>Output</label><div class="fc-out mono" id="fc-o" aria-live="polite"></div>
          <div class="card"><b>Edit a box</b> <span class="note">Tap a box in the chart to choose it.</span>
            <label for="fc-t" id="fc-tl">Text</label><input id="fc-t" autocomplete="off" spellcheck="false">
            <p class="note">Process: <code>x ← x + 1</code> (use ; for two). Decision: <code>a &gt; b</code>, <code>n MOD 2 = 0</code>, AND, OR, NOT. Input/output: <code>INPUT a, b</code>, <code>OUTPUT "Hi", x</code>.</p></div>
          <div class="card"><b>Challenge</b><p id="fc-q">Press New challenge.</p><label for="fc-a">Predicted output</label><input id="fc-a" autocomplete="off">
            <div class="row"><button class="pri" id="fc-new">New challenge</button><button id="fc-chk">Check</button>${TT.levelSel('fc')}</div><p id="fc-r" aria-live="polite"></p></div>
        </div></div>`;
      const $ = id => el.querySelector('#' + id), svg = $('fc-s');
      const shape = (t, w, h) => {
        if (t === 'decision') return `M0 ${-h / 2} L${w / 2} 0 L0 ${h / 2} L${-w / 2} 0 Z`;
        if (t === 'io') return `M${-w / 2 + 12} ${-h / 2} H${w / 2 + 6} L${w / 2 - 12} ${h / 2} H${-w / 2 - 6} Z`;
        const r = t === 'process' ? 6 : h / 2; return `M${-w / 2 + r} ${-h / 2} H${w / 2 - r} A${r} ${r} 0 0 1 ${w / 2} ${-h / 2 + r} V${h / 2 - r} A${r} ${r} 0 0 1 ${w / 2 - r} ${h / 2} H${-w / 2 + r} A${r} ${r} 0 0 1 ${-w / 2} ${h / 2 - r} V${-h / 2 + r} A${r} ${r} 0 0 1 ${-w / 2 + r} ${-h / 2} Z`;
      };
      el.querySelectorAll('.fc-key svg').forEach((s, i) => { const t = ['start', 'process', 'io', 'decision'][i]; s.innerHTML = `<path d="${shape(t, t === 'decision' ? 40 : 38, t === 'decision' ? 24 : 20)}" fill="${STY[t][0]}" stroke="${STY[t][1]}" stroke-width="2"/>`; });
      // Orthogonal arrow from a box's exit to the top (or, for loops, the left side) of the target.
      const route = (a, kind, b) => {
        const [aw, ah] = SZ[a.type], [bw, bh] = SZ[b.type], right = kind === 'no';
        const ex = right ? a.x + aw / 2 : a.x, ey = right ? a.y : a.y + ah / 2, top = b.y - bh / 2;
        if (top > ey) return right ? `M${ex} ${ey} H${b.x} V${top}` : b.x === ex ? `M${ex} ${ey} V${top}` : `M${ex} ${ey} V${(ey + top) / 2} H${b.x} V${top}`;
        const gx = Math.min(a.x - aw / 2, b.x - bw / 2) - 34;
        return `M${ex} ${ey} V${ey + 18} H${gx} V${b.y} H${b.x - bw / 2 - (b.type === 'decision' ? 0 : 6)}`;
      };
      const draw = () => {
        const cur = err ? st.at : st.steps ? st.from : null; // the box that just ran, which the message describes
        let g = `<defs><marker id="fc-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#16181f"/></marker>
          <marker id="fc-arh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#f2a900"/></marker>
          <filter id="fc-sh" x="-20%" y="-30%" width="140%" height="170%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#16181f" flood-opacity=".16"/></filter>
          ${Object.entries(STY).map(([t, [a, b]]) => `<linearGradient id="fc-g${t}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="${a}"/></linearGradient>`).join('')}</defs>`;
        Object.entries(ch.nodes).forEach(([id, n]) => ['next', 'yes', 'no'].forEach(k => {
          if (!n[k] || !ch.nodes[n[k]]) return;
          const hot = st.from === id && st.edge === k, d = route(n, k, ch.nodes[n[k]]);
          g += `<path d="${d}" class="fc-edge${hot ? ' fc-hot' : ''}" marker-end="url(#fc-ar${hot ? 'h' : ''})"/>`;
          if (k !== 'next') { const [w, h] = SZ[n.type]; g += k === 'yes' ? `<text class="fc-yn" x="${n.x + 8}" y="${n.y + h / 2 + 16}">Yes</text>` : `<text class="fc-yn" x="${n.x + w / 2 + 8}" y="${n.y - 8}">No</text>`; }
        }));
        Object.entries(ch.nodes).forEach(([id, n]) => {
          const [w, h] = SZ[n.type];
          g += `<g class="fc-node${id === cur ? ' fc-cur' : ''}${id === sel ? ' fc-sel' : ''}" data-n="${id}" transform="translate(${n.x} ${n.y})" tabindex="0" role="button" aria-label="${n.type} box: ${TT.esc(n.text)}">
            <path class="fc-shape" d="${shape(n.type, w, h)}" fill="url(#fc-g${n.type})" stroke="${STY[n.type][1]}" stroke-width="2" filter="url(#fc-sh)"/><text text-anchor="middle" y="5">${TT.esc(n.text)}</text></g>`;
        });
        svg.setAttribute('viewBox', `0 0 560 ${ch.h}`);
        svg.innerHTML = g;
        const prev = draw.vars || {};
        $('fc-v').innerHTML = Object.keys(st.vars).length ? Object.entries(st.vars).map(([k, v]) => `<tr class="${prev[k] !== v ? 'fc-flash' : ''}"><td class="mono">${TT.esc(k)}</td><td class="mono">${TT.esc(TT.fcShow(v))}</td></tr>`).join('') : '<tr><td colspan="2" class="note">No variables yet</td></tr>';
        draw.vars = st.vars;
        $('fc-o').textContent = st.outputs.join('\n');
        $('fc-msg').className = 'fc-msg' + (err ? ' fc-err' : ''); $('fc-msg').textContent = err || st.msg;
        $('fc-run').textContent = auto ? '❚❚ Pause' : '▶ Run';
        $('fc-step').disabled = st.done || !!err;
        el.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === key));
        const n = ch.nodes[sel]; $('fc-tl').textContent = n ? `Text of the ${n.type === 'io' ? 'input/output' : n.type} box` : 'Text'; if (document.activeElement !== $('fc-t')) $('fc-t').value = n ? n.text : '';
      };
      const inputs = () => $('fc-in').value.split(',').map(s => s.trim()).filter(s => s !== '');
      const reset = () => { auto = 0; err = ''; draw.vars = {}; st = TT.fcInit(ch, inputs()); draw(); };
      const step = () => {
        if (st.done || err) return false;
        if (st.steps >= 500) { err = 'Stopped after 500 steps: is there an endless loop?'; auto = 0; draw(); return false; }
        try { st = TT.fcStep(ch, st); } catch (e) { err = e.message; auto = 0; }
        if (st.done) auto = 0;
        draw(); return !st.done && !err;
      };
      const load = k => { key = k; ch = clone(TT.FC_PRESETS[k] || TT.FC_HARD[k]); $('fc-in').value = ch.inputs; sel = Object.keys(ch.nodes).find(i => ch.nodes[i].type === 'decision'); reset(); };
      $('fc-step').onclick = step;
      $('fc-reset').onclick = reset;
      $('fc-run').onclick = () => {
        if (auto) { auto = 0; draw(); return; }
        if (st.done || err) reset();
        const tok = auto = Date.now(), tick = () => { if (!el.isConnected || auto !== tok) return; if (step()) setTimeout(tick, 850); };
        draw(); tick();
      };
      $('fc-in').oninput = reset;
      const pick = id => { if (!ch.nodes[id]) return; sel = id; draw(); $('fc-t').focus(); };
      svg.addEventListener('click', e => { const g = e.target.closest('[data-n]'); if (g) pick(g.dataset.n); });
      svg.addEventListener('keydown', e => { const g = e.target.closest('[data-n]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(g.dataset.n); } });
      $('fc-t').oninput = e => { if (ch.nodes[sel]) { ch.nodes[sel].text = e.target.value; key = ''; reset(); } };
      el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => load(b.dataset.p));

      let cq = null;
      $('fc-new').onclick = () => {
        cq = TT.fcMakeQ(TT.level('fc')); load(cq.chart);
        $('fc-in').value = cq.ins.join(', '); reset();
        $('fc-q').textContent = cq.text;
        $('fc-a').value = ''; $('fc-r').textContent = '';
      };
      $('fc-lvl').onchange = () => $('fc-new').onclick();
      $('fc-chk').onclick = () => {
        if (cq == null) return;
        const ok = TT.fcCheck(cq, $('fc-a').value);
        $('fc-r').className = ok ? 'ok' : 'bad'; $('fc-r').textContent = ok ? `Correct: ${/^h(reverse|count)$/.test(cq.kind) ? 'the answer is' : 'it outputs'} ${cq.answer}. ${cq.explain || 'Press Run to watch it.'}` : `Not yet. ${cq.kind === 'hreverse' ? 'Type a guess for n in the input box and Run it, or work backwards from the total.' : 'Press Trace step to follow it one box at a time and watch the variable table.'}`;
      };
      load('larger');
    }
  };
  // Printable worksheet questions (worksheet.js): the challenge above as plain text.
  TT.qmakers.flowchart = { make: lv => {
    const Q = TT.fcMakeQ(lv), C = TT.FC_PRESETS[Q.chart] || TT.FC_HARD[Q.chart], ids = [], go = id => { if (id && !ids.includes(id)) { ids.push(id); const n = C.nodes[id]; [n.next, n.yes, n.no].forEach(go); } };
    go(C.start);
    const no = id => ids.indexOf(id) + 1, steps = ids.map((id, i) => { const n = C.nodes[id];
      return `${i + 1}. ${n.text}` + (n.type === 'decision' ? `  Yes: go to ${no(n.yes)}. No: go to ${no(n.no)}.` : n.next && no(n.next) !== i + 2 ? `  Then go to ${no(n.next)}.` : ''); });
    return { q: Q.text.replace('At the diamond', 'At a question step') + '\n\n' + steps.join('\n'), a: Q.explain && Q.explain.length <= 200 ? Q.answer + ' — ' + Q.explain : Q.answer }; } };
})(globalThis.TT = globalThis.TT || {});
