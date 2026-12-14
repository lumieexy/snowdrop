(TT => {
  // ---- Pure logic: a small spreadsheet engine (tokenizer + recursive descent, no eval) ----
  const ERR = code => { const e = new Error(code); e.cell = code; return e; };
  TT.ssCol = s => [...s.toUpperCase()].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1; // A -> 0
  TT.ssColName = n => { let s = ''; n++; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
  const parseRef = r => { const m = String(r).match(/^\$?([A-Z]+)\$?(\d+)$/i); return m ? { c: TT.ssCol(m[1]), r: +m[2] } : null; };
  // All cells in a rectangular range, row by row: ssRange('A1', 'B2') -> ['A1', 'B1', 'A2', 'B2']
  TT.ssRange = (a, b) => {
    const p = parseRef(a), q = parseRef(b), out = [];
    for (let r = Math.min(p.r, q.r); r <= Math.max(p.r, q.r); r++) for (let c = Math.min(p.c, q.c); c <= Math.max(p.c, q.c); c++) out.push(TT.ssColName(c) + r);
    return out;
  };
  const tokens = src => {
    const out = [], re = /\s*(?:(\d+\.?\d*|\.\d+)|("[^"]*")|(\$?[A-Z]{1,2}\$?\d+)(?![A-Z0-9(])|([A-Z][A-Z0-9.]*)(?=\s*\()|(TRUE|FALSE)(?![A-Z0-9])|(<>|<=|>=|[-+*/^&=<>(),:%]))/iy;
    const s = String(src).trim(); re.lastIndex = 0;
    while (re.lastIndex < s.length) {
      const m = re.exec(s);
      if (!m) { if (!s.slice(re.lastIndex).trim()) break; throw ERR('#NAME?'); }
      if (m[1]) out.push({ t: 'num', v: +m[1] }); else if (m[2]) out.push({ t: 'str', v: m[2].slice(1, -1) });
      else if (m[3]) out.push({ t: 'ref', v: m[3].replace(/\$/g, '').toUpperCase() }); else if (m[4]) out.push({ t: 'fn', v: m[4].toUpperCase() });
      else if (m[5]) out.push({ t: 'bool', v: m[5].toUpperCase() === 'TRUE' }); else out.push({ t: 'op', v: m[6] });
    }
    return out;
  };
  const toNum = v => { if (v === '' || v == null) return 0; if (typeof v === 'number') return v; if (typeof v === 'boolean') return +v; if (/^\s*-?(\d+\.?\d*|\.\d+)\s*$/.test(v)) return +v; throw ERR('#VALUE!'); };
  const FN = {
    SUM: a => a.nums.reduce((x, y) => x + y, 0),
    AVERAGE: a => { if (!a.nums.length) throw ERR('#DIV/0!'); return a.nums.reduce((x, y) => x + y, 0) / a.nums.length; },
    MAX: a => a.nums.length ? Math.max(...a.nums) : 0,
    MIN: a => a.nums.length ? Math.min(...a.nums) : 0,
    COUNT: a => a.nums.length
  };
  // Evaluates a formula ("=B2*C2" or "B2*C2"). get(ref) returns a cell's value ('' when blank) or throws an error.
  TT.ssEval = (formula, get) => {
    const tk = tokens(String(formula).replace(/^\s*=/, '')); let i = 0;
    if (!tk.length) throw ERR('#VALUE!');
    const is = v => tk[i] && tk[i].t === 'op' && tk[i].v === v, eat = v => { if (!is(v)) throw ERR('#NAME?'); i++; };
    const cmp = () => {
      let a = cat();
      while (tk[i] && tk[i].t === 'op' && ['=', '<>', '<', '>', '<=', '>='].includes(tk[i].v)) {
        const o = tk[i++].v, b = cat(), A = typeof a === 'string' ? a.toLowerCase() : a, B = typeof b === 'string' ? b.toLowerCase() : b;
        a = { '=': A === B, '<>': A !== B, '<': A < B, '>': A > B, '<=': A <= B, '>=': A >= B }[o];
      }
      return a;
    };
    const cat = () => { let a = add(); while (is('&')) { i++; const b = add(); a = show(a) + show(b); } return a; };
    const add = () => { let a = mul(); while (is('+') || is('-')) { const o = tk[i++].v, b = mul(); a = o === '+' ? toNum(a) + toNum(b) : toNum(a) - toNum(b); } return a; };
    const mul = () => { let a = pow(); while (is('*') || is('/')) { const o = tk[i++].v, b = toNum(pow()); if (o === '/' && b === 0) throw ERR('#DIV/0!'); a = o === '*' ? toNum(a) * b : toNum(a) / b; } return a; };
    const pow = () => { let a = unary(); while (is('^')) { i++; a = toNum(a) ** toNum(unary()); } return a; };
    const unary = () => { if (is('-')) { i++; return -toNum(unary()); } if (is('+')) { i++; return toNum(unary()); } const v = prim(); if (is('%')) { i++; return toNum(v) / 100; } return v; };
    const range = () => { const a = tk[i++].v; eat(':'); const b = tk[i++]; if (!b || b.t !== 'ref') throw ERR('#REF!'); return TT.ssRange(a, b.v); };
    const prim = () => {
      const t = tk[i];
      if (!t) throw ERR('#VALUE!');
      if (t.t === 'num' || t.t === 'str' || t.t === 'bool') { i++; return t.v; }
      if (t.t === 'ref') { if (tk[i + 1] && tk[i + 1].v === ':') throw ERR('#VALUE!'); i++; return get(t.v); }
      if (t.t === 'op' && t.v === '(') { i++; const v = cmp(); eat(')'); return v; }
      if (t.t === 'fn') {
        i++; eat('(');
        if (t.v === 'IF') { const c = cmp(); let a = true, b = false; if (is(',')) { i++; a = cmp(); } if (is(',')) { i++; b = cmp(); } eat(')'); return c ? a : b; }
        if (!FN[t.v]) throw ERR('#NAME?');
        const nums = [];
        if (!is(')')) do {
          if (tk[i] && tk[i].t === 'ref' && tk[i + 1] && tk[i + 1].v === ':') range().forEach(r => { const v = get(r); if (typeof v === 'number') nums.push(v); });
          else if (tk[i] && tk[i].t === 'ref' && tk[i + 1] && (tk[i + 1].v === ',' || tk[i + 1].v === ')')) { const v = get(tk[i++].v); if (typeof v === 'number') nums.push(v); } // like a range: text and blanks are skipped
          else { const v = cmp(); if (typeof v === 'number') nums.push(v); else if (t.v !== 'COUNT') nums.push(toNum(v)); }
        } while (is(',') && ++i);
        eat(')');
        return FN[t.v]({ nums });
      }
      throw ERR('#NAME?');
    };
    const v = cmp();
    if (i < tk.length) throw ERR('#NAME?');
    return v;
  };
  const show = v => typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : typeof v === 'number' ? String(+v.toPrecision(12)) : String(v);
  // Works out every cell. cells = {A1: '12', B1: '=A1*2', ...}. Values: number, string, boolean, '' or {err: '#DIV/0!'}.
  TT.ssCompute = cells => {
    const val = {}, busy = new Set();
    const get = ref => {
      if (ref in val) { if (val[ref] && val[ref].err) throw ERR(val[ref].err); return val[ref]; }
      if (busy.has(ref)) throw ERR('#CIRC!');
      const raw = cells[ref] == null ? '' : String(cells[ref]);
      if (!raw.startsWith('=')) return (val[ref] = raw.trim() === '' ? '' : /^\s*-?(\d+\.?\d*|\.\d+)\s*$/.test(raw) ? +raw : raw);
      busy.add(ref);
      try { val[ref] = TT.ssEval(raw, get); } catch (e) { val[ref] = { err: e.cell || '#VALUE!' }; }
      busy.delete(ref);
      if (val[ref] && val[ref].err) throw ERR(val[ref].err);
      return val[ref];
    };
    Object.keys(cells).forEach(r => { try { get(r); } catch (e) { /* stored in val */ } });
    return val;
  };
  // Copying a formula dr rows down and dc columns right: relative parts move, $-anchored parts stay.
  TT.ssShift = (formula, dr, dc) => String(formula).split(/("[^"]*")/).map((part, k) => k % 2 ? part : part.replace(/(^|[^A-Za-z0-9$])(\$?)([A-Z]{1,2})(\$?)(\d+)(?![A-Za-z0-9(])/gi, (m, pre, d1, col, d2, row) => {
    const c = d1 ? TT.ssCol(col) : TT.ssCol(col) + dc, r = d2 ? +row : +row + dr;
    return pre + (c < 0 || r < 1 ? '#REF!' : d1 + TT.ssColName(c) + d2 + r);
  })).join('');
  // Cells a formula reads (ranges expanded), for highlighting.
  TT.ssRefs = formula => {
    const out = [];
    String(formula).split(/("[^"]*")/).forEach((part, k) => { if (k % 2) return; part.replace(/(?:^|[^A-Za-z0-9$])\$?([A-Z]{1,2})\$?(\d+)(?:\s*:\s*\$?([A-Z]{1,2})\$?(\d+))?(?![A-Za-z0-9(])/gi, (m, c1, r1, c2, r2) => { out.push(...(c2 ? TT.ssRange(c1 + r1, c2 + r2) : [(c1 + r1).toUpperCase()])); return m; }); });
    return [...new Set(out)];
  };
  TT.ssShow = v => v && v.err ? v.err : typeof v === 'number' ? String(Number.isInteger(v) ? v : +v.toFixed(2)) : show(v);

  const PRESETS = {
    shop: { name: 'Shop bill', sel: 'D2', to: 6, note: 'Select D2 and press Fill down: B2*C2 becomes B3*C3, B4*C4 … because the references are relative. Then fill E2: $B$9 stays fixed.', cells: {
      A1: 'Item', B1: 'Price ($)', C1: 'Qty', D1: 'Cost ($)', E1: 'After discount', F1: 'Big buy?',
      A2: 'Pen', B2: '1.5', C2: '4', D2: '=B2*C2', E2: '=D2*(1-$B$9)', F2: '=IF(D2>5,"Yes","No")',
      A3: 'Ruler', B3: '0.8', C3: '2', A4: 'File', B4: '2.2', C4: '3', A5: 'Eraser', B5: '0.5', C5: '6', A6: 'Glue', B6: '1.9', C6: '1',
      A7: 'Total', C7: '=SUM(C2:C6)', D7: '=SUM(D2:D6)', E7: '=SUM(E2:E6)', A8: 'Dearest', B8: '=MAX(B2:B6)', C8: 'Items', D8: '=COUNT(B2:B6)', A9: 'Discount', B9: '0.1' } },
    nodollar: { name: 'Forgot the $', sel: 'E2', to: 6, note: 'E2 uses B9 without $. Fill it down and watch B9 slide to B10, B11 … which are empty, so the discount disappears. Fix: =D2*(1-$B$9).', cells: {
      A1: 'Item', B1: 'Price ($)', C1: 'Qty', D1: 'Cost ($)', E1: 'After discount',
      A2: 'Pen', B2: '1.5', C2: '4', D2: '=B2*C2', E2: '=D2*(1-B9)', A3: 'Ruler', B3: '0.8', C3: '2', D3: '=B3*C3', A4: 'File', B4: '2.2', C4: '3', D4: '=B4*C4',
      A5: 'Eraser', B5: '0.5', C5: '6', D5: '=B5*C5', A6: 'Glue', B6: '1.9', C6: '1', D6: '=B6*C6', A7: 'Total', D7: '=SUM(D2:D6)', E7: '=SUM(E2:E6)', A9: 'Discount', B9: '0.1' } },
    marks: { name: 'Test marks', sel: 'D2', to: 6, note: 'Fill D2 and E2 down. AVERAGE(B2:C2) moves with each row; the pass mark $B$9 does not.', cells: {
      A1: 'Name', B1: 'Test 1', C1: 'Test 2', D1: 'Average', E1: 'Result',
      A2: 'Aisha', B2: '72', C2: '85', D2: '=AVERAGE(B2:C2)', E2: '=IF(D2>=$B$9,"Pass","Retest")', A3: 'Ben', B3: '45', C3: '58', A4: 'Chen', B4: '90', C4: '94',
      A5: 'Devi', B5: '38', C5: '51', A6: 'Ethan', B6: '66', C6: '49', A7: 'Highest', B7: '=MAX(B2:B6)', C7: '=MAX(C2:C6)', A8: 'Lowest', B8: '=MIN(B2:B6)', C8: '=MIN(C2:C6)', A9: 'Pass mark', B9: '50' } }
  };
  // Challenge: level 1 Easy, 2 Medium (the original copy-a-formula question), 3 Hard. q.type 'formula' or 'value'; q.html is escaped.
  TT.ssMakeQ = (level = 2, rng = Math.random) => {
    const ri = (a, b) => a + Math.floor(rng() * (b - a + 1)), pk = a => a[Math.floor(rng() * a.length)], E = TT.esc, code = f => `<code>${E(f)}</code>`;
    const at = (ref, dr, dc) => { const p = parseRef(ref); return TT.ssColName(p.c + dc) + (p.r + dr); };
    const mv = (d, p, n, w) => `${Math.abs(d)} ${w}${Math.abs(d) === 1 ? '' : 's'} ${d < 0 ? n : p}`;
    const copyQ = (f, from, dr, dc, more = '') => { const dest = at(from, dr, dc), a = TT.ssShift(f, dr, dc); return { type: 'formula', label: 'Formula in the new cell', html: `Cell ${from} contains ${code(f)}. It is copied to ${dest}. What formula appears in ${dest}?${more}`, answer: a, explain: `${mv(dr, 'down', 'up', 'row')} and ${mv(dc, 'right', 'left', 'column')}: parts with a $ stay, the rest move. ${from} → ${dest} gives ${a}.` }; };
    if (level === 1) return copyQ(pk(['=B2*C2', '=A2+B2', '=SUM(A2:C2)', '=B2-C2', '=B2*$B$9']), 'D2', ri(1, 3), 0);
    if (level === 3) {
      const k = ri(0, 4);
      if (k === 0) { // mixed references, moved up/down and left/right
        const f = pk(['=$A3*B$1+C3', '=SUM(B$2:B4)/$F$1', '=IF($B3>=C$1,B3*2,"-")', '=AVERAGE($B3:D3)-C$1', '=$C$1*(B3+$A3)']);
        let dr, dc; do { dr = ri(-2, 3); dc = ri(-1, 2); } while (!dr || !dc);
        return copyQ(f, 'E5', dr, dc);
      }
      if (k === 1) { // reverse: work back from the copy
        const f = pk(['=$B5*D$1', '=C5+$A$2*B5', '=MAX($B5:D5)-E$1', '=IF(C5>$F$1,"High",C5)']), dr = ri(1, 4), dc = ri(1, 2), dest = at('D5', dr, dc), shown = TT.ssShift(f, dr, dc);
        return { type: 'formula', label: 'Formula in D5', html: `A formula in D5 was copied to ${dest}. ${dest} now contains ${code(shown)}. What formula is in D5?`, answer: f, explain: `Move every relative part back ${dr} row${dr === 1 ? '' : 's'} and ${dc} column${dc === 1 ? '' : 's'}: ${f}.` };
      }
      if (k === 2 || k === 3) { // copy, then work out the value
        const B = [0, 0, ri(2, 12), ri(2, 12), ri(2, 12), ri(2, 12)], C = [0, 0, ri(30, 95), ri(30, 95), ri(30, 95), ri(30, 95)], r = ri(3, 5);
        const cells = { B9: String(k === 2 ? pk([2, 3, 5, 1.5]) : pk([50, 60, 65])) };
        for (let i = 2; i <= 5; i++) { cells['B' + i] = String(B[i]); cells['C' + i] = String(C[i]); }
        const f = k === 2 ? '=B2*$B$9+C2' : '=IF(C2>=$B$9,"Pass","Retest")', g = TT.ssShift(f, r - 2, 0); cells['D' + r] = g;
        const v = TT.ssCompute(cells)['D' + r], list = n => [2, 3, 4, 5].map(i => `${n}${i} = ${(n === 'B' ? B : C)[i]}`).join(', ');
        return { type: 'value', label: `Value shown in D${r}`, html: `${list('B')}; ${list('C')}; B9 = ${cells.B9}. D2 contains ${code(f)} and is copied down to D${r}. What value does D${r} show?`, answer: TT.ssShow(v), explain: `D${r} contains ${g} = ${TT.ssShow(v)}.` };
      }
      // AVERAGE and COUNT skip text and blank cells
      const n = [ri(1, 20), ri(1, 20), ri(1, 20)], fn = pk(['AVERAGE', 'COUNT', 'SUM']), cells = { B2: String(n[0]), B3: 'absent', B4: String(n[1]), B5: '', B6: String(n[2]) }, v = TT.ssEval(`=${fn}(B2:B6)`, r => cells[r] === '' ? '' : isNaN(cells[r]) ? cells[r] : +cells[r]);
      return { type: 'value', label: 'Value shown', html: `B2 = ${n[0]}, B3 = "absent" (text), B4 = ${n[1]}, B5 is empty, B6 = ${n[2]}. What does ${code(`=${fn}(B2:B6)`)} show? (Give 2 decimal places if needed.)`, answer: TT.ssShow(v), explain: `${fn} only uses the 3 numbers ${n.join(', ')}; text and blank cells are skipped. Result: ${TT.ssShow(v)}.` };
    }
    return copyQ(pk(['=B2*$C$1', '=SUM($A2:A2)', '=A$1+B2', '=$B3*C$2', '=IF(B2>$E$1,"Y","N")', '=B2/$B$9', '=AVERAGE(A2:C2)']), 'D2', ri(1, 4), ri(0, 2));
  };
  TT.ssCheck = (q, input) => {
    if (q.type === 'value') { const a = String(input).trim().replace(/^"|"$/g, ''), x = parseFloat(a), y = parseFloat(q.answer); return isNaN(y) ? a.toUpperCase() === q.answer.toUpperCase() : /^-?[\d.]+$/.test(a) && Math.abs(x - y) < 0.006; }
    const norm = s => String(s).replace(/\s+/g, '').toUpperCase().replace(/^(?!=)/, '='); return norm(input) === norm(q.answer);
  };
  const HUES = ['#3653d4', '#d6336c', '#0b7a4b', '#5f3dc4', '#c48700'];

  TT.tools.spreadsheet = {
    name: 'Spreadsheet formulas', subject: 'Computing', level: 'Sec 3–4',
    blurb: 'Type formulas with SUM, AVERAGE, MAX, MIN, COUNT and IF, then fill them down to see relative and absolute ($A$1) references change.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches, COLS = 6, ROWS = 9;
      let key = 'shop', cells, sel, to, showF = false, busy = false, copied = [];
      el.innerHTML = `<style>
        .ss-wrap{position:relative;overflow:auto;border:1px solid var(--line);border-radius:16px;background:#fff;box-shadow:0 6px 18px rgba(22,24,31,.08)}
        .ss-grid{border-collapse:separate;border-spacing:0;width:100%;font-variant-numeric:tabular-nums;font-size:15px}
        .ss-grid th{background:#f2f4f8;color:#4b5163;font-weight:800;padding:6px;border-bottom:1px solid #d5d9e3;border-right:1px solid #d5d9e3;min-width:28px}
        .ss-grid td{border-bottom:1px solid #e3e7ef;border-right:1px solid #e3e7ef;padding:0;min-width:84px;height:44px;position:relative}
        .ss-grid td button{all:unset;box-sizing:border-box;display:block;width:100%;height:44px;padding:4px 8px;cursor:cell;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .ss-grid td.ss-num button{text-align:right}.ss-grid td.ss-f button{color:#3653d4}.ss-grid td.ss-e button{color:#c4001f;font-weight:800}
        .ss-grid td.ss-sel{outline:3px solid #0b7a4b;outline-offset:-3px;z-index:1}.ss-grid td button:focus-visible{outline:3px solid #f2a900;outline-offset:-3px}
        .ss-grid td.ss-ref{box-shadow:inset 0 0 0 2px var(--ss-h);background:color-mix(in srgb,var(--ss-h) 9%,#fff)}
        .ss-grid tr:first-child td{font-weight:800;background:#fafbfd}
        .ss-flash{animation:ss-fl 1.1s ease-out}@keyframes ss-fl{from{background:#fff1a8}to{background:transparent}}
        .ss-ghost{position:absolute;pointer-events:none;background:#3653d4;color:#fff;border-radius:8px;padding:4px 8px;font:700 13px ui-monospace,Consolas,monospace;box-shadow:0 6px 16px rgba(54,83,212,.35);white-space:nowrap;z-index:3}
        .ss-bar{display:flex;gap:8px;align-items:end;flex-wrap:wrap}.ss-bar>div{flex:1;min-width:12em}
        .ss-pre{font:700 16px ui-monospace,Consolas,monospace;padding:8px 10px;border-radius:10px;background:var(--soft);min-height:1.6em;word-break:break-all}
        .ss-abs{color:#d6336c}.ss-rel{color:#3653d4}
        .ss-copies{list-style:none;padding:0;margin:6px 0;font:600 14px ui-monospace,Consolas,monospace;display:grid;gap:4px}
        @media (prefers-reduced-motion:reduce){.ss-flash{animation:none}}
      </style>
      <div class="chips" role="group" aria-label="Examples">${Object.entries(PRESETS).map(([k, p]) => `<button class="chip" data-p="${k}">${p.name}</button>`).join('')}</div>
      <div class="split">
        <div><div class="ss-bar"><div><label for="ss-in" id="ss-inl">Cell</label><input id="ss-in" autocomplete="off" spellcheck="false" class="mono"></div><button id="ss-ok" class="pri">Enter</button></div>
          <div class="ss-pre" id="ss-pre" aria-label="Formula with references coloured"></div>
          <div class="ss-wrap scroll" id="ss-wrap"><table class="ss-grid" id="ss-g"></table></div>
          <div class="row"><button id="ss-sf"></button></div></div>
        <div class="panel">
          <p class="big" id="ss-big" aria-live="polite"></p><p id="ss-why"></p>
          <div class="card"><b>Fill down</b><p class="note" id="ss-note"></p>
            <div class="stepper"><span>To row</span><button id="ss-tm" aria-label="Fill to an earlier row">−</button><b id="ss-tv"></b><button id="ss-tp" aria-label="Fill to a later row">+</button></div>
            <div class="row"><button class="pri" id="ss-fill">Fill down ▼</button></div>
            <ul class="ss-copies" id="ss-c" aria-live="polite"></ul>
            <p class="note"><span class="ss-rel">Blue</span>: relative reference, changes as it is copied. <span class="ss-abs">Pink $</span>: absolute part, stays fixed. $A1 fixes the column, A$1 the row.</p></div>
          <div class="card"><b>Challenge</b><p id="ss-q">Press New challenge.</p><label for="ss-a" id="ss-al">Formula in the new cell</label><input id="ss-a" autocomplete="off" spellcheck="false" class="mono">
            <div class="row"><button class="pri" id="ss-new">New challenge</button>${TT.levelSel('ss')}<button id="ss-chk">Check</button></div><p id="ss-r" aria-live="polite"></p></div>
        </div></div>`;
      const $ = id => el.querySelector('#' + id), wrap = $('ss-wrap');
      const rc = ref => { const m = ref.match(/^([A-Z]+)(\d+)$/); return [TT.ssCol(m[1]), +m[2]]; };
      // Formula as HTML with each reference coloured: $ parts pink, relative parts blue.
      const paintF = (f, hue = true) => {
        let k = 0; const seen = {};
        return String(f).split(/("[^"]*")/).map((part, j) => j % 2 ? TT.esc(part) : TT.esc(part).replace(/(\$?)([A-Z]{1,2})(\$?)(\d+)(?![A-Za-z0-9(])/gi, (m, a, c, b, r) => {
          const id = (c + r).toUpperCase(), h = seen[id] ??= HUES[k++ % HUES.length];
          return `<span style="${hue ? `border-bottom:3px solid ${h}` : ''}">${a ? `<b class="ss-abs">$</b>` : ''}<span class="${a ? 'ss-abs' : 'ss-rel'}">${c}</span>${b ? `<b class="ss-abs">$</b>` : ''}<span class="${b ? 'ss-abs' : 'ss-rel'}">${r}</span></span>`;
        })).join('');
      };
      const render = () => {
        const val = TT.ssCompute(cells), raw = cells[sel] || '', refs = raw.startsWith('=') ? TT.ssRefs(raw) : [], hue = {};
        // Colour by the reference as written (ranges share their first cell's colour).
        let k = 0; String(raw).replace(/(\$?)([A-Z]{1,2})(\$?)(\d+)(?:\s*:\s*\$?([A-Z]{1,2})\$?(\d+))?/gi, (m, a, c, b, r, c2, r2) => { const h = HUES[k++ % HUES.length]; (c2 ? TT.ssRange(c + r, c2 + r2) : [(c + r).toUpperCase()]).forEach(x => hue[x] ??= h); return m; });
        let h = `<tr><th></th>${Array.from({ length: COLS }, (_, c) => `<th scope="col">${TT.ssColName(c)}</th>`).join('')}</tr>`;
        for (let r = 1; r <= ROWS; r++) {
          h += `<tr><th scope="row">${r}</th>`;
          for (let c = 0; c < COLS; c++) {
            const id = TT.ssColName(c) + r, v = val[id] ?? '', f = (cells[id] || '').startsWith('='), err = v && v.err;
            const txt = showF && f ? cells[id] : TT.ssShow(v);
            h += `<td data-c="${id}" class="${id === sel ? 'ss-sel ' : ''}${typeof v === 'number' ? 'ss-num ' : ''}${f ? 'ss-f ' : ''}${err ? 'ss-e ' : ''}${refs.includes(id) ? 'ss-ref' : ''}" ${refs.includes(id) ? `style="--ss-h:${hue[id] || HUES[0]}"` : ''}><button aria-label="${id}: ${TT.esc(txt || 'empty')}">${TT.esc(txt)}</button></td>`;
          }
          h += '</tr>';
        }
        $('ss-g').innerHTML = h;
        $('ss-inl').textContent = `Cell ${sel} (type a value, or a formula starting with =)`;
        if (document.activeElement !== $('ss-in')) $('ss-in').value = raw;
        $('ss-pre').innerHTML = raw.startsWith('=') ? paintF(raw) : '<span class="note">This cell holds a value, not a formula.</span>';
        const v = val[sel] ?? '';
        $('ss-big').textContent = `${sel} = ${TT.ssShow(v) || '(empty)'}`;
        $('ss-why').innerHTML = !raw.startsWith('=') ? 'A plain value. Select a blue cell to see its formula.' : v && v.err ? ({ '#DIV/0!': 'Error: dividing by zero (or AVERAGE of no numbers).', '#CIRC!': 'Error: a circular reference: the formula depends on its own cell.', '#NAME?': 'Error: a function name or symbol is not recognised.', '#REF!': 'Error: the reference points off the sheet.' }[v.err] || 'Error: a value is the wrong type, such as text used in a sum.')
          : `The coloured cells are the ones this formula reads${refs.length ? ': ' + refs.join(', ') : ''}.`;
        el.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === key));
        $('ss-sf').textContent = showF ? 'Show values' : 'Show formulas';
        const [, r0] = rc(sel); to = Math.max(r0 + 1, Math.min(ROWS, to));
        $('ss-tv').textContent = to; $('ss-fill').disabled = busy || !raw.startsWith('=') || r0 >= ROWS;
        $('ss-note').textContent = raw.startsWith('=') ? `Copy ${sel} down to rows ${r0 + 1}–${to}.` : 'Select a cell with a formula first.';
        $('ss-c').innerHTML = copied.map(([id, f]) => `<li>${id}: ${paintF(f, false)}</li>`).join('');
      };
      const load = k => { key = k; const p = PRESETS[k]; cells = { ...p.cells }; sel = p.sel; to = p.to; copied = []; render(); $('ss-why').textContent = p.note; };
      $('ss-g').onclick = e => { const td = e.target.closest('[data-c]'); if (!td || busy) return; sel = td.dataset.c; copied = []; render(); };
      $('ss-g').ondblclick = () => $('ss-in').focus();
      const enter = () => { if (busy) return; const v = $('ss-in').value; if (v.trim()) cells[sel] = v.trim(); else delete cells[sel]; key = ''; render(); };
      $('ss-ok').onclick = enter;
      $('ss-in').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); enter(); $('ss-in').blur(); } };
      $('ss-sf').onclick = () => { showF = !showF; render(); };
      $('ss-tm').onclick = () => { to--; render(); }; $('ss-tp').onclick = () => { to++; render(); };
      el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { if (!busy) load(b.dataset.p); });
      $('ss-fill').onclick = () => {
        const raw = cells[sel]; if (!raw || !raw.startsWith('=')) return;
        const [c, r0] = rc(sel), jobs = [];
        for (let r = r0 + 1; r <= to; r++) jobs.push([TT.ssColName(c) + r, TT.ssShift(raw, r - r0, 0)]);
        copied = [];
        const apply = ([id, f]) => { cells[id] = f; copied.push([id, f]); render(); el.querySelector(`[data-c="${id}"]`)?.classList.add('ss-flash'); };
        if (still || !wrap.animate) { jobs.forEach(apply); return; }
        busy = true; render();
        const W = wrap.getBoundingClientRect(), pos = id => { const b = el.querySelector(`[data-c="${id}"]`).getBoundingClientRect(); return [b.left - W.left + wrap.scrollLeft + 4, b.top - W.top + wrap.scrollTop + 8]; };
        const [sx, sy] = pos(sel);
        let n = 0;
        jobs.forEach(([id, f], j) => {
          const g = document.createElement('div'), [tx, ty] = pos(id);
          g.className = 'ss-ghost'; g.innerHTML = paintF(f, false).replace(/class="ss-(abs|rel)"/g, ''); g.style.left = sx + 'px'; g.style.top = sy + 'px'; g.style.opacity = '0';
          wrap.appendChild(g);
          const a = g.animate([{ transform: 'translate(0,0) scale(.9)', opacity: 0 }, { transform: 'translate(0,0) scale(1)', opacity: 1, offset: 0.15 }, { transform: `translate(${tx - sx}px,${ty - sy}px) scale(1)`, opacity: 1, offset: 0.85 }, { transform: `translate(${tx - sx}px,${ty - sy}px) scale(.95)`, opacity: 0 }], { duration: 900, delay: j * 320, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'both' });
          a.onfinish = () => { g.remove(); if (!el.isConnected) return; if (++n === jobs.length) busy = false; apply([id, f]); };
        });
      };

      let cq = null;
      $('ss-new').onclick = () => {
        cq = TT.ssMakeQ(TT.level('ss'));
        $('ss-q').innerHTML = cq.html; $('ss-al').textContent = cq.label;
        $('ss-a').value = ''; $('ss-r').textContent = '';
      };
      $('ss-chk').onclick = () => {
        if (!cq) return;
        const ok = TT.ssCheck(cq, $('ss-a').value);
        $('ss-r').className = ok ? 'ok' : 'bad'; $('ss-r').innerHTML = (ok ? `Correct: <code>${TT.esc(cq.answer)}</code>. ` : `Not yet. Answer: <code>${TT.esc(cq.answer)}</code>. `) + TT.esc(cq.explain);
      };
      load('shop');
    }
  };
  // Printable worksheet questions (worksheet.js): the challenge above as plain text.
  TT.qmakers.spreadsheet = { make: lv => { const key = (a, w) => String(typeof a === 'number' && !Number.isInteger(a) ? +a.toPrecision(6) : a) + (w && w.length <= 200 ? ' — ' + w : ''); const Q = TT.ssMakeQ(lv), q = Q.html.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]*>/g, '').replace(/&(lt|gt|quot|#39|amp);/g, (_, e) => ({ lt: '<', gt: '>', quot: '"', '#39': "'", amp: '&' }[e]));
    return { q, a: key(Q.answer, Q.explain) }; } };
})(globalThis.TT = globalThis.TT || {});
