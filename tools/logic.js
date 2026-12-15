(TT => {
  TT.GATES = ['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR'];
  TT.gate = (t, a, b) => +({ AND: a && b, OR: a || b, NOT: !a, NAND: !(a && b), NOR: !(a || b), XOR: a !== b }[t]);
  // Fixed circuits: gates in order (each reads inputs A/B/C or earlier gate ids); the last gate is the output Q.
  TT.CIRCUITS = [
    { name: 'NOT A AND B', ins: 'AB', g: [{ t: 'NOT', in: ['A'], y: 70 }, { t: 'AND', in: ['g0', 'B'], y: 110 }] },
    { name: '(A AND B) OR C', ins: 'ABC', g: [{ t: 'AND', in: ['A', 'B'], y: 90 }, { t: 'OR', in: ['g0', 'C'], y: 150 }] },
    { name: '(A OR B) AND NOT C', ins: 'ABC', g: [{ t: 'OR', in: ['A', 'B'], y: 90 }, { t: 'NOT', in: ['C'], y: 230 }, { t: 'AND', in: ['g0', 'g1'], y: 160 }] },
    { name: 'XOR from 4 gates', ins: 'AB', g: [{ t: 'OR', in: ['A', 'B'], y: 60 }, { t: 'AND', in: ['A', 'B'], y: 180 }, { t: 'NOT', in: ['g1'], y: 180 }, { t: 'AND', in: ['g0', 'g2'], y: 120 }] },
    { name: 'NAND then OR', ins: 'ABC', g: [{ t: 'AND', in: ['A', 'B'], y: 90 }, { t: 'NOT', in: ['g0'], y: 90 }, { t: 'AND', in: ['B', 'C'], y: 210 }, { t: 'OR', in: ['g1', 'g2'], y: 150 }] },
    { name: '(A XOR B) AND C', ins: 'ABC', g: [{ t: 'XOR', in: ['A', 'B'], y: 90 }, { t: 'AND', in: ['g0', 'C'], y: 160 }] },
    { name: '(A NOR B) OR (B NAND C)', ins: 'ABC', g: [{ t: 'NOR', in: ['A', 'B'], y: 90 }, { t: 'NAND', in: ['B', 'C'], y: 210 }, { t: 'OR', in: ['g0', 'g1'], y: 150 }] },
    { name: 'Majority vote', ins: 'ABC', g: [{ t: 'AND', in: ['A', 'B'], y: 60 }, { t: 'AND', in: ['B', 'C'], y: 150 }, { t: 'AND', in: ['A', 'C'], y: 240 }, { t: 'OR', in: ['g0', 'g1'], y: 105 }, { t: 'OR', in: ['g3', 'g2'], y: 170 }] }
  ];
  // Evaluate: returns {g: [each gate's output], q}
  TT.evalCircuit = (c, v) => { const g = []; const val = s => s[0] === 'g' ? g[+s.slice(1)] : v[s]; c.g.forEach((x, i) => { g[i] = TT.gate(x.t, val(x.in[0]), val(x.in[1] ?? x.in[0])); }); return { g, q: g[g.length - 1] }; };
  TT.truthTable = c => { const n = c.ins.length, rows = []; for (let k = 0; k < 2 ** n; k++) { const v = {}; [...c.ins].forEach((L, i) => { v[L] = (k >> (n - 1 - i)) & 1; }); rows.push({ v, q: TT.evalCircuit(c, v).q }); } return rows; };
  TT.circuitExpr = c => { const e = s => { if (s[0] !== 'g') return s; const x = c.g[+s.slice(1)], w = t => (t[0] === 'g' && c.g[+t.slice(1)].t !== 'NOT') ? `(${e(t)})` : e(t); return x.t === 'NOT' ? `NOT ${w(x.in[0])}` : `${w(x.in[0])} ${x.t} ${w(x.in[1])}`; }; return e('g' + (c.g.length - 1)); };
  // Challenge for level 1 Easy (one gate), 2 Medium (the original pool), 3 Hard. type 'q' answers 0/1 with buttons, 'num' is typed.
  const one = t => ({ ins: t === 'NOT' ? 'A' : 'AB', g: [{ t, in: t === 'NOT' ? ['A', 'A'] : ['A', 'B'] }] });
  const vals = (c, v) => [...c.ins].map(L => `${L} = ${v[L]}`).join(', ');
  TT.logicMakeQ = (level = 2, rng = Math.random) => {
    const pick = a => a[Math.floor(rng() * a.length)], bit = () => rng() < 0.5 ? 1 : 0, Q = (kind, text, type, answer, explain) => ({ kind, text, type, answer: String(answer), explain });
    const rand = c => { const v = {}; [...c.ins].forEach(L => { v[L] = bit(); }); return v; };
    if (level === 1) {
      const t = pick(TT.GATES), c = one(t), v = rand(c);
      return Q('egate', `${WHY[t]} If ${vals(c, v)}, what is ${t === 'NOT' ? 'NOT A' : `A ${t} B`}?`, 'q', TT.evalCircuit(c, v).q, WHY[t]);
    }
    if (level === 2) {
      const c = pick([...TT.CIRCUITS, ...TT.GATES.map(one)]), v = rand(c);
      return Q('eval', `Q = ${TT.circuitExpr(c)}. If ${vals(c, v)}, what is Q?`, 'q', TT.evalCircuit(c, v).q, 'Work out the part in brackets first, then the outer gate.');
    }
    // Hard: a fresh 3-input circuit (A ? B) ? (B|C ? C|A), sometimes with a NOT on the output
    const two = ['AND', 'OR', 'NAND', 'NOR', 'XOR'], c = { ins: 'ABC', g: [{ t: pick(two), in: ['A', 'B'] }, { t: pick(two), in: pick([['B', 'C'], ['C', 'A']]) }, { t: pick(two), in: ['g0', 'g1'] }] };
    if (rng() < 0.3) c.g.push({ t: 'NOT', in: ['g2', 'g2'] });
    const expr = TT.circuitExpr(c), rows = TT.truthTable(c), kind = pick(['heval', 'hfind', 'hrows']);
    const show = (v, r = TT.evalCircuit(c, v)) => `${vals(c, v)}: the gates give ${r.g.slice(0, -1).join(', ')}, so Q = ${r.q}.`;
    if (kind === 'hrows') return Q(kind, `Q = ${expr}. In how many of the 8 rows of its truth table is Q = 1?`, 'num', rows.filter(r => r.q).length, `Q column for ABC = 000 to 111: ${rows.map(r => r.q).join(' ')}.`);
    if (kind === 'hfind') {
      // fix A and B, then ask for the C that gives a target Q; only asked when exactly one C works
      const AB = [[0, 0], [0, 1], [1, 0], [1, 1]], s0 = Math.floor(rng() * 4);
      for (const [a, b] of AB.map((_, i) => AB[(s0 + i) % 4])) {
        const q0 = TT.evalCircuit(c, { A: a, B: b, C: 0 }).q, q1 = TT.evalCircuit(c, { A: a, B: b, C: 1 }).q;
        if (q0 !== q1) { const tq = bit(), C = q0 === tq ? 0 : 1; return Q(kind, `Q = ${expr}. A = ${a} and B = ${b}. What must C be for Q = ${tq}?`, 'q', C, `With C = 0, Q = ${q0}; with C = 1, Q = ${q1}. So C = ${C}.`); }
      }
    }
    const v = rand(c);
    return Q('heval', `Q = ${expr}. If ${vals(c, v)}, what is Q?`, 'q', TT.evalCircuit(c, v).q, show(v));
  };
  TT.logicCheck = (q, input) => String(input).trim() === q.answer;
  // Gate depth = how far right it is drawn.
  const depth = (c, i) => Math.max(0, ...c.g[i].in.filter(s => s[0] === 'g').map(s => depth(c, +s.slice(1)) + 1));

  const WHY = {
    AND: 'AND gives 1 only when BOTH inputs are 1.', OR: 'OR gives 1 when AT LEAST ONE input is 1.', NOT: 'NOT flips the input: 1 becomes 0 and 0 becomes 1.',
    NAND: 'NAND is NOT AND: it gives 0 only when both inputs are 1.', NOR: 'NOR is NOT OR: it gives 1 only when both inputs are 0.', XOR: 'XOR (exclusive OR) gives 1 when the inputs are DIFFERENT.'
  };
  // ANSI gate symbol with inputs at (x, y±12) (NOT: (x, y)) and output at (x+64, y).
  const sym = (t, x, y, on) => {
    const base = t.replace(/^N(?=AND|OR)/, ''), bub = t === 'NOT' || t.startsWith('N');
    const body = base === 'AND' ? 'M0 -22 H28 A22 22 0 0 1 28 22 H0 Z' : base === 'OR' || base === 'XOR' ? 'M0 -22 Q30 -22 52 0 Q30 22 0 22 Q12 0 0 -22 Z' : 'M4 -20 L46 0 L4 20 Z';
    return `<g transform="translate(${x},${y})" class="lg-g${on ? ' lg-on' : ''}"><path d="${body}"/>${base === 'XOR' ? '<path d="M-7 -22 Q5 0 -7 22" fill="none"/>' : ''}${bub ? `<circle cx="${base === 'AND' ? 55 : base === 'NOT' ? 51 : 57}" r="5"/>` : ''}<line x1="${bub ? (base === 'AND' ? 60 : base === 'NOT' ? 56 : 62) : base === 'AND' ? 50 : 52}" x2="64" y1="0" y2="0"/><text x="${base === 'NOT' ? 18 : 22}" y="4" class="lg-t">${t}</text></g>`;
  };
  const wire = (x1, y1, x2, y2, on, mx, k) => `<path data-k="w${k}" d="M${x1} ${y1} H${mx} V${y2} H${x2}" class="lg-w${on ? ' lg-on' : ''}"/>${on ? `<path d="M${x1} ${y1} H${mx} V${y2} H${x2}" data-k="f${k}" class="tt-flow"/>` : ''}`;

  TT.tools.logic = {
    name: 'Logic gates', subject: 'Computing', level: 'Sec 3–4', blurb: 'Click inputs on AND, OR, NOT, NAND, NOR and XOR gates, then build small circuits and get their truth tables.',
    mount(el) {
      const s = { mode: 'gate', t: 'AND', v: { A: 1, B: 0, C: 1 }, c: 1 };
      el.classList.add('lg-root');
      el.innerHTML = `<style>
        .lg-root [hidden]{display:none!important}
        .lg-svg{width:100%;background:var(--soft);border-radius:14px;touch-action:manipulation}
        .lg-g path,.lg-g circle{fill:var(--bg);stroke:var(--ink);stroke-width:2.5}.lg-g line{stroke:var(--ink);stroke-width:3}
        .lg-g.lg-on line{stroke:var(--ok)}
        .lg-t{font:700 10px Nunito,sans-serif;fill:var(--ink);text-anchor:middle}
        .lg-w{fill:none;stroke:var(--ink);stroke-width:3;opacity:.45}.lg-w.lg-on{stroke:var(--ok);opacity:1}
        .lg-in{cursor:pointer}.lg-in rect{fill:var(--bg);stroke:var(--ink);stroke-width:2.5}.lg-in.lg-on rect{fill:var(--ok)}.lg-in text,.lg-out text{font:700 20px Fredoka,sans-serif;fill:var(--ink);text-anchor:middle}
        .lg-in.lg-on text{fill:#fff}.lg-out circle{fill:var(--bg);stroke:var(--ink);stroke-width:3}.lg-out.lg-on circle{fill:var(--sun)}.lg-out.lg-on text{fill:#14161f}
        .lg-tt td,.lg-tt th{text-align:center}.lg-tt tr.lg-cur{background:var(--soft);outline:2px solid var(--blue)}
      </style>
      <div class="seg" role="group" aria-label="Mode"><button data-m="gate">One gate</button><button data-m="circ">Build a circuit</button></div>
      <div class="split" style="margin-top:12px">
        <div>
          <div class="seg" id="lg-gates" role="group" aria-label="Gate">${TT.GATES.map(t => `<button data-t="${t}">${t}</button>`).join('')}</div>
          <div class="row" id="lg-circs" hidden><label for="lg-sel">Circuit</label><select id="lg-sel">${TT.CIRCUITS.map((c, i) => `<option value="${i}">${c.name}</option>`).join('')}</select></div>
          <svg id="lg-svg" class="lg-svg" viewBox="0 0 560 300" role="img" aria-label="Logic diagram. Click an input to switch it between 0 and 1."></svg>
          <p class="note">Click an input box to switch it between 0 and 1. Green wires carry 1 (on), grey wires carry 0 (off).</p>
          <p class="big" id="lg-expr"></p>
          <p id="lg-why"></p>
        </div>
        <div>
          <b>Truth table</b>
          <div class="scroll"><table class="lg-tt" id="lg-tt"></table></div>
          <div class="card"><b>Challenge</b><p id="lg-q"></p>
            <div class="row"><span id="lg-qb"><button id="lg-a0">Q = 0</button> <button id="lg-a1">Q = 1</button></span><span id="lg-nb" hidden><input id="lg-in" aria-label="Your answer" inputmode="numeric" autocomplete="off" style="width:5em"> <button id="lg-chk">Check</button></span><button class="pri" id="lg-new">New challenge</button>${TT.levelSel('lg')}</div>
            <p id="lg-r" aria-live="polite"></p></div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id);
      const inBox = (L, x, y) => `<g class="lg-in${s.v[L] ? ' lg-on' : ''}" data-l="${L}" role="button" tabindex="0" aria-label="Input ${L} is ${s.v[L]}"><rect x="${x - 22}" y="${y - 20}" width="56" height="40" rx="8"/><text x="${x + 6}" y="${y + 7}">${L}=${s.v[L]}</text></g>`;
      const outBox = (x, y, q) => `<g class="lg-out${q ? ' lg-on' : ''}"><circle cx="${x + 26}" cy="${y}" r="24"/><text x="${x + 26}" y="${y + 7}">Q=${q}</text></g>`;
      const circ = () => s.mode === 'gate' ? { ins: s.t === 'NOT' ? 'A' : 'AB', g: [{ t: s.t, in: s.t === 'NOT' ? ['A', 'A'] : ['A', 'B'], y: 150 }] } : TT.CIRCUITS[s.c];
      const draw = () => {
        const c = circ(), r = TT.evalCircuit(c, s.v), d = c.g.map((_, i) => depth(c, i)), maxD = Math.max(...d);
        const X = i => maxD ? 120 + d[i] * 280 / maxD : 240, inY = {}, n = c.ins.length;
        [...c.ins].forEach((L, i) => { inY[L] = n === 1 ? 150 : 50 + i * (200 / (n - 1)); });
        const val = src => src[0] === 'g' ? r.g[+src.slice(1)] : s.v[src];
        let w = '', g = '', k = 0;
        c.g.forEach((x, i) => {
          const pins = x.t === 'NOT' ? [x.y] : [x.y - 12, x.y + 12];
          pins.forEach((py, j) => {
            const src = x.in[j], sx = src[0] === 'g' ? X(+src.slice(1)) + 64 : 74, sy = src[0] === 'g' ? c.g[+src.slice(1)].y : inY[src];
            w += wire(sx, sy, X(i) + (x.t.includes('OR') ? 6 : 0), py, val(src), X(i) - 14 - (k % 3) * 8, k++);
          });
          g += sym(x.t, X(i), x.y, r.g[i]);
        });
        const last = c.g.length - 1, ox = X(last) + 64, oy = c.g[last].y;
        w += wire(ox, oy, 500, oy, r.q, 490, 'q');
        $('lg-svg').innerHTML = w + g + [...c.ins].map(L => inBox(L, 30, inY[L])).join('') + outBox(500, oy, r.q);
        $('lg-expr').textContent = 'Q = ' + TT.circuitExpr(c);
        const rows = TT.truthTable(c), cur = rows.findIndex(row => [...c.ins].every(L => row.v[L] === s.v[L]));
        $('lg-tt').innerHTML = `<tr>${[...c.ins].map(L => `<th>${L}</th>`).join('')}${c.g.length > 1 ? c.g.slice(0, -1).map(x => `<th class="note">${x.t}</th>`).join('') : ''}<th>Q</th></tr>` +
          rows.map((row, i) => { const e = TT.evalCircuit(c, row.v); return `<tr class="${i === cur ? 'lg-cur' : ''}">${[...c.ins].map(L => `<td>${row.v[L]}</td>`).join('')}${e.g.slice(0, -1).map(v => `<td class="note">${v}</td>`).join('')}<td><b>${row.q}</b></td></tr>`; }).join('');
        const ones = rows.filter(x => x.q).length;
        $('lg-why').textContent = s.mode === 'gate' ? `${WHY[s.t]} Right now ${c.ins === 'A' ? `A = ${s.v.A}` : `A = ${s.v.A} and B = ${s.v.B}`}, so Q = ${r.q}.`
          : `With ${c.ins.length} inputs there are 2${"¹²³"[c.ins.length - 1]} = ${rows.length} rows. Work left to right: find each gate's output, then use it as the next gate's input (the small grey columns). Q is 1 in ${ones} of the ${rows.length} rows.${s.c === 3 ? ' Compare Q with the XOR truth table: they are the same, so these 4 gates make an XOR gate.' : s.c === 7 ? ' Q is 1 when at least two of the three inputs are 1.' : ''}`;
        el.querySelectorAll('.seg button[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === s.mode));
        el.querySelectorAll('#lg-gates button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === s.t));
        $('lg-gates').hidden = s.mode !== 'gate'; $('lg-circs').hidden = s.mode === 'gate';
      };
      const flip = t => { const g = t.closest('.lg-in'); if (g) { s.v[g.dataset.l] ^= 1; draw(); } };
      $('lg-svg').onclick = e => flip(e.target);
      $('lg-svg').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(e.target); } };
      el.querySelectorAll('.seg button[data-m]').forEach(b => b.onclick = () => { s.mode = b.dataset.m; draw(); });
      el.querySelectorAll('#lg-gates button').forEach(b => b.onclick = () => { s.t = b.dataset.t; draw(); });
      $('lg-sel').onchange = e => { s.c = +e.target.value; draw(); };
      let ch;
      const newQ = () => {
        ch = TT.logicMakeQ(TT.level('lg'));
        $('lg-q').textContent = ch.text; $('lg-r').textContent = ''; $('lg-in').value = '';
        $('lg-qb').hidden = ch.type !== 'q'; $('lg-nb').hidden = ch.type === 'q';
      };
      const ans = a => { const ok = TT.logicCheck(ch, a); $('lg-r').textContent = ok ? `Correct, well done! ${ch.kind === 'eval' ? '' : ch.explain}` : `Not yet: the answer is ${ch.answer}. ${ch.explain}`; $('lg-r').className = ok ? 'ok' : 'bad'; };
      $('lg-a0').onclick = () => ans(0); $('lg-a1').onclick = () => ans(1); $('lg-new').onclick = newQ; $('lg-lvl').onchange = newQ;
      $('lg-chk').onclick = () => ans($('lg-in').value); $('lg-in').onkeydown = e => { if (e.key === 'Enter') ans($('lg-in').value); };
      draw(); newQ();
    }
  };
  // Printable worksheet questions (worksheet.js): the challenge above as plain text.
  TT.qmakers.logic = { make: lv => { const key = (a, w) => String(typeof a === 'number' && !Number.isInteger(a) ? +a.toPrecision(6) : a) + (w && w.length <= 200 ? ' — ' + w : ''); const Q = TT.logicMakeQ(lv); return { q: Q.text, a: key(Q.answer, Q.explain) }; } };
})(globalThis.TT = globalThis.TT || {});
