(TT => {
  // ---- Pure logic: trace a recursive function exactly as the Python below runs it.
  // Each step: {line, msg, frames: [{label, note, ret}] (bottom of the stack first), calls, depth, maxDepth, bases, pegs, moves, kind: 'call' | 'base' | 'return' | ''}
  const CODE = {
    factorial: `def factorial(n):
    if n == 0:                  # base case
        return 1
    return n * factorial(n - 1)`,
    fib: `def fib(n):
    if n <= 1:                  # base case
        return n
    return fib(n - 1) + fib(n - 2)`,
    total: `def total(items):
    if len(items) == 0:         # base case
        return 0
    return items[0] + total(items[1:])`,
    bsearch: `def bsearch(items, target, low, high):
    if low > high:              # base case: not found
        return -1
    mid = (low + high) // 2
    if items[mid] == target:    # base case: found
        return mid
    elif items[mid] < target:
        return bsearch(items, target, mid + 1, high)
    else:
        return bsearch(items, target, low, mid - 1)`,
    hanoi: `def hanoi(n, source, target, spare):
    if n == 1:                  # base case
        print("Move disc 1 from", source, "to", target)
        return
    hanoi(n - 1, source, spare, target)
    print("Move disc", n, "from", source, "to", target)
    hanoi(n - 1, spare, target, source)`
  };
  const trace = (kind, arg) => {
    const st = [], frames = []; let calls = 0, maxDepth = 0, bases = 0;
    const pegs = { A: [], B: [], C: [] }, moves = [];
    const add = (line, msg, k = '') => st.push({ line, msg, kind: k, frames: frames.map(f => ({ ...f })), calls, depth: frames.length, maxDepth, bases, pegs: { A: pegs.A.slice(), B: pegs.B.slice(), C: pegs.C.slice() }, moves: moves.slice() });
    const enter = (label, msg) => { frames.push({ label, note: '', ret: null }); calls++; maxDepth = Math.max(maxDepth, frames.length); add(1, `Call ${label}. ${msg || 'A new frame goes on top of the call stack.'}`, 'call'); };
    const top = () => frames[frames.length - 1];
    const leave = (v, line, msg, k = 'return') => { top().ret = v; add(line, msg, k); frames.pop(); return v; };

    if (kind === 'factorial') {
      const f = n => {
        enter(`factorial(${n})`);
        if (n === 0) { bases++; add(2, 'n == 0: this is the BASE CASE. No more calls.', 'base'); return leave(1, 3, 'return 1. This frame is removed from the stack.', 'base'); }
        add(2, `n == 0? No, n = ${n}.`);
        top().note = `${n} × factorial(${n - 1})`; add(4, `It needs factorial(${n - 1}) first, so factorial(${n}) waits.`);
        const r = f(n - 1);
        top().note = `${n} × ${r}`;
        return leave(n * r, 4, `Back in factorial(${n}): factorial(${n - 1}) returned ${r}, so return ${n} × ${r} = ${n * r}.`);
      };
      f(arg);
    } else if (kind === 'fib') {
      const f = n => {
        enter(`fib(${n})`);
        if (n <= 1) { bases++; add(2, `n = ${n} ≤ 1: BASE CASE.`, 'base'); return leave(n, 3, `return ${n}`, 'base'); }
        add(2, `n <= 1? No, n = ${n}.`);
        top().note = `fib(${n - 1}) + fib(${n - 2})`; add(4, `First work out fib(${n - 1}).`);
        const a = f(n - 1);
        top().note = `${a} + fib(${n - 2})`; add(4, `fib(${n - 1}) = ${a}. Now work out fib(${n - 2}).`);
        const b = f(n - 2);
        top().note = `${a} + ${b}`;
        return leave(a + b, 4, `Back in fib(${n}): return ${a} + ${b} = ${a + b}.`);
      };
      f(arg);
    } else if (kind === 'total') {
      const f = items => {
        const L = `total([${items.join(', ')}])`; enter(L);
        if (!items.length) { bases++; add(2, 'The list is empty: BASE CASE.', 'base'); return leave(0, 3, 'return 0', 'base'); }
        add(2, `len(items) == 0? No, it has ${items.length} item${items.length > 1 ? 's' : ''}.`);
        top().note = `${items[0]} + total(rest)`; add(4, `Add the first item, ${items[0]}, to the total of the rest.`);
        const r = f(items.slice(1));
        top().note = `${items[0]} + ${r}`;
        return leave(items[0] + r, 4, `Back in ${L}: return ${items[0]} + ${r} = ${items[0] + r}.`);
      };
      f(arg);
    } else if (kind === 'bsearch') {
      const { items, target } = arg;
      const f = (lo, hi) => {
        enter(`bsearch(low=${lo}, high=${hi})`, `Search positions ${lo} to ${hi} for ${target}.`);
        if (lo > hi) { bases++; add(2, `low (${lo}) > high (${hi}): nothing left. BASE CASE.`, 'base'); return leave(-1, 3, `return -1: ${target} is not in the list.`, 'base'); }
        add(2, `low (${lo}) > high (${hi})? No.`);
        const mid = (lo + hi) >> 1; top().note = `mid = ${mid}, items[mid] = ${items[mid]}`; add(4, `mid = (${lo} + ${hi}) // 2 = ${mid}`);
        if (items[mid] === target) { bases++; add(5, `items[${mid}] = ${items[mid]} == ${target}: found it. BASE CASE.`, 'base'); return leave(mid, 6, `return ${mid}`, 'base'); }
        add(5, `items[${mid}] = ${items[mid]} == ${target}? No.`);
        let r;
        if (items[mid] < target) { add(7, `${items[mid]} < ${target}, so search the RIGHT half.`); top().note += ', go right'; add(8, `Call bsearch(..., ${mid + 1}, ${hi}) and pass its answer straight back.`); r = f(mid + 1, hi); return leave(r, 8, `Pass ${r} back down the stack.`); }
        add(7, `${items[mid]} < ${target}? No, so search the LEFT half.`); top().note += ', go left';
        add(10, `Call bsearch(..., ${lo}, ${mid - 1}) and pass its answer straight back.`); r = f(lo, mid - 1); return leave(r, 10, `Pass ${r} back down the stack.`);
      };
      f(0, items.length - 1);
    } else {
      for (let d = arg; d >= 1; d--) pegs.A.push(d);
      const mv = (d, a, b) => { pegs[b].push(pegs[a].pop()); moves.push(`${d}:${a}→${b}`); };
      const f = (n, s, t, sp) => {
        enter(`hanoi(${n}, ${s}, ${t}, ${sp})`, `Move ${n} disc${n > 1 ? 's' : ''} from ${s} to ${t}, using ${sp} as spare.`);
        if (n === 1) { bases++; add(2, 'n == 1: BASE CASE. Just move the one disc.', 'base'); mv(1, s, t); add(3, `Move disc 1 from ${s} to ${t}. (Move ${moves.length})`, 'base'); return leave(null, 4, 'return', 'base'); }
        add(2, `n == 1? No, n = ${n}.`);
        top().note = `first ${n - 1} to ${sp}`; add(5, `First move the top ${n - 1} disc${n > 2 ? 's' : ''} out of the way, onto ${sp}.`);
        f(n - 1, s, sp, t);
        mv(n, s, t); top().note = `next ${n - 1} to ${t}`; add(6, `Move disc ${n} from ${s} to ${t}. (Move ${moves.length})`);
        add(7, `Now move the ${n - 1} disc${n > 2 ? 's' : ''} from ${sp} onto ${t}, on top of disc ${n}.`);
        f(n - 1, sp, t, s);
        return leave(null, 7, `hanoi(${n}, ${s}, ${t}, ${sp}) is finished.`);
      };
      f(arg, 'A', 'C', 'B');
    }
    add(0, `Done. ${calls} call${calls === 1 ? '' : 's'} in total; the stack was at most ${maxDepth} frame${maxDepth === 1 ? '' : 's'} deep.`);
    return st;
  };
  const fibN = n => { let a = 0, b = 1; for (let i = 0; i < n; i++) [a, b] = [b, a + b]; return a; };
  TT.rec = {
    CODE, trace, fibN,
    result: (kind, arg) => { const s = trace(kind, arg).filter(z => z.depth === 1 && z.kind !== 'call').pop(); return s.frames[0].ret; },
    // Formulas for the number of calls
    callsFact: n => n + 1, callsFib: n => 2 * fibN(n + 1) - 1, callsHanoi: n => 2 ** n - 1, movesHanoi: n => 2 ** n - 1
  };

  const NAMES = { factorial: 'Factorial', fib: 'Fibonacci', total: 'Sum of a list', bsearch: 'Binary search', hanoi: 'Towers of Hanoi' };
  const RANGE = { factorial: [0, 10, 4], fib: [0, 7, 4], hanoi: [1, 5, 3] };
  const LIST = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91];
  // Challenge for one kind. level 1 Easy, 2 Medium (the original set), 3 Hard. Answer is a string of numbers joined by commas.
  TT.rec.makeQ = (k, level = 2, rng = Math.random) => {
    const ri = (a, b) => a + Math.floor(rng() * (b - a + 1)), pk = a => a[Math.floor(rng() * a.length)];
    const Q = (text, a, explain) => ({ kind: k, text, answer: String(a), explain });
    const R = TT.rec.result, last = (kk, a) => trace(kk, a).pop();
    if (level === 1) {
      if (k === 'factorial') { const n = ri(1, 3); return Q(`What does factorial(${n}) return?`, R('factorial', n), `${n}! = ${R('factorial', n)}.`); }
      if (k === 'fib') { const n = ri(2, 4); return Q(`What does fib(${n}) return? (fib(0) = 0, fib(1) = 1)`, fibN(n), `0, 1, 1, 2, 3 … so fib(${n}) = ${fibN(n)}.`); }
      if (k === 'total') { const L = Array.from({ length: ri(2, 3) }, () => ri(1, 9)); return Q(`What does total([${L.join(', ')}]) return?`, L.reduce((a, b) => a + b, 0), `It adds every item: ${L.join(' + ')} = ${L.reduce((a, b) => a + b, 0)}.`); }
      if (k === 'bsearch') { const t = pk([16, 5, 56]); return Q(`bsearch for ${t} in [${LIST.join(', ')}], starting with low = 0, high = 9. How many calls are made in total?`, last('bsearch', { items: LIST, target: t }).calls, 'The first mid is (0 + 9) // 2 = 4, items[4] = 16.'); }
      const n = ri(1, 3); return Q(`How many moves does Towers of Hanoi need for ${n} disc${n > 1 ? 's' : ''}?`, 2 ** n - 1, `2^${n} − 1 = ${2 ** n - 1}.`);
    }
    if (level === 3) {
      const h = ri(0, 2);
      if (k === 'factorial') {
        if (h === 0) { const n = ri(6, 10), v = R('factorial', n); return Q(`factorial(n) returned ${v}. What is n?`, n, `Divide by 2, 3, 4 … until you reach 1: ${v} = ${n}!.`); }
        if (h === 1) { const n = ri(5, 12); return Q(`When factorial(${n}) reaches its base case, how many factorial frames are on the call stack (not counting the main program)?`, n + 1, `factorial(${n}) down to factorial(0): ${n + 1} frames, all waiting.`); }
        const n = ri(5, 12); return Q(`How many multiplications does factorial(${n}) do in total?`, n, `One multiplication in every call except the base case: ${n + 1} − 1 = ${n}.`);
      }
      if (k === 'fib') {
        if (h === 0) { const n = ri(7, 10); return Q(`How many calls does fib(${n}) make in total, including the first?`, TT.rec.callsFib(n), `calls(n) = calls(n − 1) + calls(n − 2) + 1, which gives 2 × fib(${n + 1}) − 1 = ${TT.rec.callsFib(n)}.`); }
        if (h === 1) { const n = ri(5, 10); return Q(`During fib(${n}), how many times is the base case reached (calls with n ≤ 1)?`, fibN(n + 1), `The base cases are the leaves of the call tree: fib(${n + 1}) = ${fibN(n + 1)} of them.`); }
        const n = ri(5, 12); return Q(`What is the deepest the call stack gets during fib(${n}), in fib frames (not counting the main program)?`, n, `fib(${n}) → fib(${n - 1}) → … → fib(1): ${n} frames. The fib(n − 2) branches are never deeper.`);
      }
      if (k === 'total') {
        const L = Array.from({ length: ri(4, 7) }, () => ri(-20, 40));
        if (h === 0) return Q(`What does total([${L.join(', ')}]) return?`, L.reduce((a, b) => a + b, 0), `${L.join(' + ')} = ${L.reduce((a, b) => a + b, 0)}.`);
        if (h === 1) { const c = ri(4, 12); return Q(`A call total(items) made ${c} calls in all, including the one with the empty list. How many items were in the list?`, c - 1, `One call per item plus one for the empty list: ${c} − 1 = ${c - 1}.`); }
        return Q(`How many additions does total([${L.join(', ')}]) do? (Count the + in "items[0] + total(items[1:])".)`, L.length, `One addition in each non-empty call: ${L.length}.`);
      }
      if (k === 'bsearch') {
        const t = pk(LIST.concat([1, 13, 40, 60, 95])), mids = []; let lo = 0, hi = LIST.length - 1, at = -1;
        while (lo <= hi) { const m = (lo + hi) >> 1; mids.push(m); if (LIST[m] === t) { at = m; break; } if (LIST[m] < t) lo = m + 1; else hi = m - 1; }
        if (h === 0) return Q(`bsearch for ${t} in [${LIST.join(', ')}] with low = 0, high = 9. What does it return?`, at, at < 0 ? `mid goes ${mids.join(', ')} and then low > high, so it returns −1.` : `mid goes ${mids.join(', ')}: found at index ${at}.`);
        if (h === 1) return Q(`bsearch for ${t} in [${LIST.join(', ')}] with low = 0, high = 9. List the value of mid in each call, in order, separated by commas.`, mids.join(','), `mid = ${mids.join(', then ')}.`);
        return Q(`bsearch for ${t} in [${LIST.join(', ')}] with low = 0, high = 9. How many calls are made in total?`, last('bsearch', { items: LIST, target: t }).calls, `mid goes ${mids.join(', ')}${at < 0 ? ', then one more call where low > high' : ''}.`);
      }
      if (h === 0) { const n = ri(4, 10); return Q(`In hanoi(${n}, "A", "C", "B"), how many times is disc 1 (the smallest) moved?`, 2 ** (n - 1), `Disc 1 moves on every odd-numbered move: half of 2^${n}, so 2^${n - 1} = ${2 ** (n - 1)}.`); }
      if (h === 1) { const n = 4, m = ri(1, 15), d = Math.log2(m & -m) + 1; return Q(`Solving Towers of Hanoi with ${n} discs, which disc (1 = smallest) is moved on move number ${m}?`, d, `Move m moves disc (number of times 2 divides m) + 1. ${m} → disc ${d}.`); }
      const n = ri(5, 10); return Q(`A Towers of Hanoi puzzle took ${2 ** n - 1} moves to solve. How many discs did it have?`, n, `2^n − 1 = ${2 ** n - 1}, so 2^n = ${2 ** n} and n = ${n}.`);
    }
    if (k === 'factorial') { const n = ri(3, 6), v = pk([['v', R('factorial', n)], ['c', n + 1]]); return Q(v[0] === 'v' ? `What does factorial(${n}) return?` : `How many calls are made in total by factorial(${n}), including the first?`, v[1]); }
    if (k === 'fib') { const n = ri(3, 6), v = pk([['v', fibN(n)], ['c', TT.rec.callsFib(n)]]); return Q(v[0] === 'v' ? `What does fib(${n}) return? (fib(0) = 0, fib(1) = 1)` : `How many calls does fib(${n}) make in total? Draw the call tree.`, v[1]); }
    if (k === 'total') { const L = Array.from({ length: ri(3, 5) }, () => ri(1, 9)); return Q(`How many calls does total([${L.join(', ')}]) make, including the one with the empty list?`, L.length + 1); }
    if (k === 'bsearch') { const t = pk(LIST.concat([40, 1, 95])); return Q(`bsearch for ${t} in [${LIST.join(', ')}], starting with low = 0, high = 9. How many calls are made in total?`, last('bsearch', { items: LIST, target: t }).calls); }
    const n = ri(3, 7); return Q(`How many moves does Towers of Hanoi need for ${n} discs?`, 2 ** n - 1);
  };
  TT.rec.check = (q, input) => (String(input).replace(/−/g, '-').match(/-?\d+/g) || []).join(',') === q.answer;
  const ABOUT = {
    factorial: 'n! = n × (n − 1)!, and 0! = 1. Each call waits on the stack until the call above it returns. n + 1 calls in all.',
    fib: 'fib(n) = fib(n − 1) + fib(n − 2). Two calls each time, and the same values are worked out again and again: the number of calls grows exponentially.',
    total: 'The sum of a list = the first item + the sum of the rest. Each call works on a shorter list, so it must reach the empty list.',
    bsearch: 'Each call searches half of the part before. There are two base cases: found it, or nothing left to search.',
    hanoi: 'To move n discs: move n − 1 out of the way, move the biggest, then move the n − 1 back on top. 2ⁿ − 1 moves.'
  };

  TT.tools.recursion = {
    name: 'Recursion tracer', subject: 'Computing', level: 'JC1–2',
    blurb: 'Step through factorial, Fibonacci, sum of a list, binary search and Towers of Hanoi: watch frames go on and off the call stack, find the base case and count the calls.',
    mount(el) {
      const s = { k: 'factorial', n: 4, list: [3, 1, 4, 1, 5], t: 23, st: [], i: 0, play: null };
      el.classList.add('rc-root');
      el.innerHTML = `<style>
        .rc-root select{width:auto}.rc-root [hidden]{display:none!important}
        .rc-code{margin:0;background:var(--soft);border-radius:10px;padding:8px 0;font:14px/1.55 ui-monospace,Consolas,monospace;overflow-x:auto}
        .rc-code div{padding:0 10px;white-space:pre}.rc-code span{display:inline-block;width:2em;opacity:.55;user-select:none}
        .rc-code .rc-now{background:var(--sun);color:#14161f}
        .rc-svg{width:100%;background:var(--soft);border-radius:14px;color:var(--ink)}
        .rc-svg text{font:700 14px Nunito,sans-serif;fill:currentColor;dominant-baseline:middle}
        .rc-svg rect{stroke:currentColor;stroke-width:1.5;fill:var(--bg)}
        .rc-svg .top{fill:var(--sun)}.rc-svg .top~text{fill:#14161f}.rc-svg .base{fill:#9be3b5}.rc-svg .ret{fill:#cfe3ff}
        .rc-svg .sm{font-size:12px;opacity:.75}
      </style>
      <div class="seg" role="group" aria-label="Function">${Object.entries(NAMES).map(([k, n]) => `<button data-k="${k}">${n}</button>`).join('')}</div>
      <div class="split" style="margin-top:12px">
        <div>
          <svg id="rc-svg" class="rc-svg" viewBox="0 0 480 320" role="img" aria-label="The call stack"></svg>
          <p id="rc-msg" class="big" style="font-size:clamp(18px,2.4vw,24px)" aria-live="polite"></p>
          <div class="row"><button class="pri" id="rc-play">▶ Play</button><button id="rc-step">Step ▸</button><button id="rc-back">◂ Back</button><button id="rc-reset">Reset</button>
            <label>Speed <input type="range" id="rc-speed" min="1" max="10" value="4"></label></div>
          <ul class="facts" id="rc-facts"></ul>
          <p class="note" id="rc-about"></p>
        </div>
        <div>
          <div class="row" id="rc-in"></div>
          <p id="rc-err" class="bad" aria-live="polite"></p>
          <b id="rc-name"></b> <span class="note">(Python, current line highlighted)</span>
          <pre class="rc-code" id="rc-code"></pre>
          <p class="note">Stack: <b>yellow</b> = running now, <b>green</b> = base case, <b>blue</b> = returning a value. Main program at the bottom.</p>
          <div class="card"><b>Challenge</b><p id="rc-q"></p>
            <div class="row"><input id="rc-a" aria-label="Your answer" class="mono" autocomplete="off"><button class="pri" id="rc-chk">Check</button><button id="rc-cnew">New challenge</button>${TT.levelSel('rc')}</div>
            <p id="rc-r" aria-live="polite"></p></div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id), esc = TT.esc;
      const arg = () => s.k === 'total' ? s.list : s.k === 'bsearch' ? { items: LIST, target: s.t } : s.n;
      const inputs = () => {
        if (RANGE[s.k]) { const [a, b] = RANGE[s.k]; if (s.n < a || s.n > b) s.n = RANGE[s.k][2]; $('rc-in').innerHTML = `<label for="rc-n">${s.k === 'hanoi' ? 'Discs n' : 'n'}</label><select id="rc-n">${Array.from({ length: b - a + 1 }, (_, i) => a + i).map(v => `<option ${v === s.n ? 'selected' : ''}>${v}</option>`).join('')}</select><span class="note">(${s.k === 'fib' ? 'up to 7: fib(7) already makes 41 calls' : s.k === 'hanoi' ? 'up to 5: 31 moves' : 'up to 10'})</span>`; $('rc-n').onchange = e => { s.n = +e.target.value; build(); }; }
        else if (s.k === 'total') { $('rc-in').innerHTML = `<label for="rc-l">List</label><input id="rc-l" class="mono" style="width:12em" value="${s.list.join(', ')}" autocomplete="off"><button id="rc-go">Use list</button>`; $('rc-go').onclick = useList; $('rc-l').onkeydown = e => { if (e.key === 'Enter') useList(); }; }
        else { $('rc-in').innerHTML = `<label for="rc-t">Target</label><select id="rc-t">${LIST.concat([40]).sort((x, y) => x - y).map(v => `<option ${v === s.t ? 'selected' : ''}>${v}</option>`).join('')}</select><span class="note">in [${LIST.join(', ')}] (40 is not there)</span>`; $('rc-t').onchange = e => { s.t = +e.target.value; build(); }; }
      };
      const useList = () => {
        const v = ($('rc-l').value.match(/-?\d+/g) || []).map(Number).filter(x => Math.abs(x) < 1000);
        if (!v.length) { $('rc-err').textContent = 'Type some whole numbers below 1000, e.g. 3, 1, 4. (An empty list is the base case, so it would be just 1 call.)'; return; }
        $('rc-err').textContent = v.length > 8 ? 'Only the first 8 numbers are used.' : '';
        s.list = v.slice(0, 8); $('rc-l').value = s.list.join(', '); build();
      };
      const build = () => {
        stop(); s.st = trace(s.k, arg()); s.i = 0;
        $('rc-code').innerHTML = CODE[s.k].split('\n').map((l, i) => `<div data-l="${i + 1}"><span>${i + 1}</span>${esc(l)}</div>`).join('');
        $('rc-name').textContent = NAMES[s.k]; draw();
      };
      const kind = k => { s.k = k; $('rc-err').textContent = ''; el.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); $('rc-about').textContent = ABOUT[k]; inputs(); build(); newQ(); };
      const draw = () => {
        const z = s.st[s.i], F = z.frames, maxD = s.st.reduce((m, q) => Math.max(m, q.maxDepth), 1);
        const hanoi = s.k === 'hanoi', W = hanoi ? 270 : 440, x0 = 20, bh = Math.min(34, 262 / (maxD + 1)), y0 = 300;
        let g = `<rect x="${x0}" y="${y0 - bh}" width="${W}" height="${bh - 3}" rx="6" style="opacity:.6"/><text x="${x0 + 10}" y="${y0 - bh / 2}" class="sm">main program</text>`;
        F.forEach((f, j) => {
          const y = y0 - (j + 2) * bh, last = j === F.length - 1, c = last ? (z.kind === 'base' ? 'base' : f.ret !== null || (z.kind === 'return') ? 'ret' : 'top') : '';
          const txt = f.label + (f.ret !== null ? `  returns ${f.ret}` : f.note ? (hanoi || s.k === 'bsearch' ? `: ${f.note}` : `  = ${f.note}`) : '');
          g += `<rect x="${x0}" y="${y}" width="${W}" height="${bh - 3}" rx="6" class="${c}"/><text x="${x0 + 10}" y="${y + bh / 2 - 1}" style="font-size:${bh < 24 || txt.length > (hanoi ? 34 : 52) ? 11 : 14}px">${esc(txt)}</text>`;
        });
        g += `<text x="${x0}" y="14" class="sm">Call stack (${F.length} frame${F.length === 1 ? '' : 's'} above main)</text>`;
        if (hanoi) {
          const P = ['A', 'B', 'C'], n = s.n;
          P.forEach((p, j) => {
            const cx = 320 + j * 55;
            g += `<rect x="${cx - 2}" y="${300 - 20 - n * 18 - 20}" width="4" height="${n * 18 + 20}" style="fill:currentColor;stroke:none"/><text x="${cx}" y="312" style="text-anchor:middle">${p}</text>`;
            z.pegs[p].forEach((d, h) => { const w = 12 + d * 8; g += `<rect x="${cx - w / 2}" y="${300 - 20 - (h + 1) * 18}" width="${w}" height="16" rx="5" style="fill:hsl(${d * 60},70%,65%);stroke:#14161f"/>`; });
          });
          g += `<rect x="300" y="280" width="170" height="4" style="fill:currentColor;stroke:none"/><text x="385" y="40" style="text-anchor:middle" class="sm">Moves: ${z.moves.length} of ${2 ** n - 1}</text>`;
        }
        $('rc-svg').innerHTML = g;
        $('rc-msg').textContent = z.msg;
        el.querySelectorAll('#rc-code div').forEach(d => d.classList.toggle('rc-now', +d.dataset.l === z.line));
        const last = s.st[s.st.length - 1];
        const f = [`Step <b>${s.i + 1} of ${s.st.length}</b>`, `Calls so far: <b>${z.calls}</b> of ${last.calls}`, `Stack depth now: <b>${z.depth}</b> (deepest: ${last.maxDepth})`, `Base cases reached: <b>${z.bases}</b>`];
        if (s.k === 'fib') f.push(`Total calls for fib(n) = 2 × fib(n + 1) − 1 = 2 × ${fibN(s.n + 1)} − 1 = <b>${2 * fibN(s.n + 1) - 1}</b>`);
        if (s.k === 'hanoi') f.push(`Total moves = 2ⁿ − 1 = 2<sup>${s.n}</sup> − 1 = <b>${2 ** s.n - 1}</b>`);
        if (s.k === 'factorial') f.push(`${s.n}! = <b>${TT.rec.result('factorial', s.n)}</b>, using n + 1 = ${s.n + 1} calls`);
        $('rc-facts').innerHTML = f.map(x => `<li>${x}</li>`).join('') + '<li>No base case (or one it never reaches) means the stack keeps growing until a <b>stack overflow</b> error.</li>';
        $('rc-play').textContent = s.play ? '❚❚ Pause' : '▶ Play';
      };
      const stop = () => { clearInterval(s.play); s.play = null; };
      const step = d => { s.i = Math.max(0, Math.min(s.st.length - 1, s.i + d)); draw(); };
      $('rc-step').onclick = () => { stop(); step(1); };
      $('rc-back').onclick = () => { stop(); step(-1); };
      $('rc-reset').onclick = () => { stop(); s.i = 0; draw(); };
      const go = () => { stop(); if (s.i >= s.st.length - 1) s.i = 0; s.play = setInterval(() => { if (!el.isConnected) return stop(); if (s.i >= s.st.length - 1) { stop(); draw(); return; } step(1); }, 1600 / +$('rc-speed').value); draw(); };
      $('rc-play').onclick = () => s.play ? (stop(), draw()) : go();
      $('rc-speed').oninput = () => { if (s.play) go(); };
      el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => kind(b.dataset.k));

      let cq;
      const newQ = () => {
        cq = TT.rec.makeQ(s.k, TT.level('rc'));
        $('rc-q').textContent = cq.text; $('rc-a').value = ''; $('rc-r').textContent = '';
      };
      $('rc-cnew').onclick = newQ;
      $('rc-chk').onclick = () => {
        const ok = TT.rec.check(cq, $('rc-a').value);
        $('rc-r').textContent = (ok ? 'Correct, well done!' : `Not yet. The answer is ${cq.answer}.`) + (cq.explain ? ' ' + cq.explain : ''); $('rc-r').className = ok ? 'ok' : 'bad';
      };
      kind('factorial');
    }
  };
  // Printable worksheet questions (worksheet.js): the challenge above as plain text.
  TT.qmakers.recursion = { make: lv => { const key = (a, w) => String(typeof a === 'number' && !Number.isInteger(a) ? +a.toPrecision(6) : a) + (w && w.length <= 200 ? ' — ' + w : ''); const k = TT.pick(Object.keys(TT.rec.CODE)), Q = TT.rec.makeQ(k, lv); return { q: Q.text + '\n\n' + TT.rec.CODE[k], a: key(Q.answer, Q.explain) }; } };
})(globalThis.TT = globalThis.TT || {});
