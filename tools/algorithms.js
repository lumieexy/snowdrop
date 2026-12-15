(TT => {
  TT.ALGO_CODE = {
    linear: `def linear_search(items, target):
    for i in range(len(items)):
        if items[i] == target:
            return i
    return -1`,
    binary: `def binary_search(items, target):
    low = 0
    high = len(items) - 1
    while low <= high:
        mid = (low + high) // 2
        if items[mid] == target:
            return mid
        elif items[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
    bubble: `def bubble_sort(items):
    n = len(items)
    for i in range(n - 1):
        swapped = False
        for j in range(n - 1 - i):
            if items[j] > items[j + 1]:
                items[j], items[j + 1] = items[j + 1], items[j]
                swapped = True
        if not swapped:
            break
    return items`,
    insertion: `def insertion_sort(items):
    for i in range(1, len(items)):
        key = items[i]
        j = i - 1
        while j >= 0 and items[j] > key:
            items[j + 1] = items[j]
            j = j - 1
        items[j + 1] = key
    return items`,
    merge: `def merge_sort(items):
    if len(items) <= 1:
        return items
    mid = len(items) // 2
    left = merge_sort(items[:mid])
    right = merge_sort(items[mid:])
    result = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            result.append(left[i]); i += 1
        else:
            result.append(right[j]); j += 1
    result.extend(left[i:])
    result.extend(right[j:])
    return result`
  };
  // Trace an algorithm exactly as the Python above runs it. Each step: {line, a, hl, msg, c, s}
  // c = comparisons of list items so far; s = swaps (bubble), shifts (insertion) or writes (merge).
  TT.algoTrace = (kind, input, target) => {
    const a = input.slice(), st = []; let c = 0, s = 0;
    const add = (line, msg, hl = {}) => st.push({ line, a: a.slice(), hl, msg, c, s });
    if (kind === 'linear') {
      for (let i = 0; i < a.length; i++) {
        add(2, `i = ${i}: look at position ${i}.`, { cur: [i], done: [...Array(i).keys()] });
        c++; add(3, `Is items[${i}] (${a[i]}) equal to ${target}? ${a[i] === target ? 'Yes!' : 'No, move on.'}`, { cmp: [i], done: [...Array(i).keys()] });
        if (a[i] === target) { add(4, `Found ${target} at position ${i} after checking ${c} item${c > 1 ? 's' : ''}.`, { found: [i] }); return st; }
      }
      add(5, `Checked all ${a.length} items: ${target} is not in the list, so return -1.`, { done: [...a.keys()] });
    } else if (kind === 'binary') {
      let low = 0, high = a.length - 1;
      add(2, 'Binary search only works on a SORTED list. low = 0, the first position.', { low, high: null });
      add(3, `high = ${high}, the last position.`, { low, high });
      while (true) {
        add(4, low <= high ? `low (${low}) ≤ high (${high}), so there is still part of the list to search.` : `low (${low}) > high (${high}): nothing left to search.`, { low, high });
        if (low > high) break;
        const mid = (low + high) >> 1;
        add(5, `mid = (${low} + ${high}) // 2 = ${mid}`, { low, high, mid });
        c++; add(6, `Is items[${mid}] (${a[mid]}) equal to ${target}? ${a[mid] === target ? 'Yes!' : 'No.'}`, { low, high, mid, cmp: [mid] });
        if (a[mid] === target) { add(7, `Found ${target} at position ${mid} after checking only ${c} item${c > 1 ? 's' : ''}.`, { found: [mid] }); return st; }
        add(8, `Is ${a[mid]} < ${target}? ${a[mid] < target ? 'Yes, so the target must be in the RIGHT half.' : 'No, so the target must be in the LEFT half.'}`, { low, high, mid });
        if (a[mid] < target) { low = mid + 1; add(9, `low = ${mid} + 1 = ${low}. Half of the list is thrown away.`, { low, high }); }
        else { high = mid - 1; add(11, `high = ${mid} - 1 = ${high}. Half of the list is thrown away.`, { low, high }); }
      }
      add(12, `${target} is not in the list, so return -1. Only ${c} item${c === 1 ? ' was' : 's were'} checked.`, {});
    } else if (kind === 'bubble') {
      const n = a.length, done = [];
      add(2, `n = ${n}`);
      for (let i = 0; i < n - 1; i++) {
        let swapped = false;
        add(3, `Pass ${i + 1}: the biggest unsorted value will bubble to the end.`, { done: done.slice() });
        add(4, 'swapped = False', { done: done.slice() });
        for (let j = 0; j < n - 1 - i; j++) {
          add(5, `j = ${j}: compare positions ${j} and ${j + 1}.`, { cur: [j, j + 1], done: done.slice() });
          c++; add(6, `Is ${a[j]} > ${a[j + 1]}? ${a[j] > a[j + 1] ? 'Yes, they are in the wrong order.' : 'No, leave them.'}`, { cmp: [j, j + 1], done: done.slice() });
          if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; s++; swapped = true; add(7, `Swap them: now ${a[j]}, ${a[j + 1]}.`, { sw: [j, j + 1], done: done.slice() }); add(8, 'swapped = True', { done: done.slice() }); }
        }
        done.unshift(n - 1 - i);
        add(9, `End of pass ${i + 1}: ${a[n - 1 - i]} is now in its final place. ${swapped ? 'There were swaps, so do another pass.' : 'No swaps this pass, so the list is sorted.'}`, { done: done.slice() });
        if (!swapped) { add(10, 'break: stop early.', { done: [...a.keys()] }); break; }
      }
      add(11, `Sorted with ${c} comparisons and ${s} swaps.`, { done: [...a.keys()] });
    } else if (kind === 'insertion') {
      for (let i = 1; i < a.length; i++) {
        add(2, `i = ${i}: positions 0 to ${i - 1} are already sorted.`, { done: [...Array(i).keys()] });
        const key = a[i]; add(3, `key = ${key}. Take it out and find where it belongs on the left.`, { cur: [i], done: [...Array(i).keys()] });
        let j = i - 1; add(4, `j = ${j}`, { cur: [i] });
        while (true) {
          const more = j >= 0; if (more) c++;
          const go = more && a[j] > key;
          add(5, !more ? 'j < 0: reached the start of the list.' : `Is ${a[j]} > ${key}? ${go ? 'Yes, shift it right.' : `No, so ${key} goes after it.`}`, { cmp: more ? [j] : [], cur: [j + 1] });
          if (!go) break;
          a[j + 1] = a[j]; s++; add(6, `Shift ${a[j]} one place right.`, { sw: [j, j + 1] });
          j--; add(7, `j = ${j}`, {});
        }
        a[j + 1] = key; add(8, `Put ${key} at position ${j + 1}.`, { found: [j + 1], done: [...Array(i + 1).keys()] });
      }
      add(9, `Sorted with ${c} comparisons and ${s} shifts.`, { done: [...a.keys()] });
    } else {
      const ms = (lo, hi) => {
        const range = [lo, hi - 1];
        add(2, `Sort positions ${lo} to ${hi - 1}: is the length (${hi - lo}) ≤ 1?`, { range });
        if (hi - lo <= 1) { add(3, 'Yes: a list of one item is already sorted.', { range }); return; }
        const mid = lo + ((hi - lo) >> 1);
        add(4, `Split in half at position ${mid}.`, { range, mid });
        add(5, `Sort the left half (positions ${lo} to ${mid - 1}).`, { range: [lo, mid - 1] }); ms(lo, mid);
        add(6, `Sort the right half (positions ${mid} to ${hi - 1}).`, { range: [mid, hi - 1] }); ms(mid, hi);
        const L = a.slice(lo, mid), R = a.slice(mid, hi), out = []; let i = 0, j = 0;
        add(7, `Merge [${L}] and [${R}] into one sorted list.`, { range });
        add(8, 'i = j = 0: start at the front of each half.', { range });
        while (i < L.length && j < R.length) {
          add(9, 'Both halves still have items.', { range, cur: [lo + i, mid + j] });
          c++; add(10, `Is ${L[i]} ≤ ${R[j]}?`, { range, cmp: [lo + i, mid + j] });
          if (L[i] <= R[j]) { out.push(L[i++]); s++; add(11, `Yes: take ${out[out.length - 1]} from the left. Result: [${out}]`, { range }); }
          else { out.push(R[j++]); s++; add(13, `No: take ${out[out.length - 1]} from the right. Result: [${out}]`, { range }); }
        }
        out.push(...L.slice(i)); s += L.length - i; add(14, `Add what is left of the left half. Result: [${out}]`, { range });
        out.push(...R.slice(j)); s += R.length - j; add(15, `Add what is left of the right half. Result: [${out}]`, { range });
        a.splice(lo, out.length, ...out); add(16, `Positions ${lo} to ${hi - 1} are now sorted.`, { range, found: [...Array(hi - lo).keys()].map(k => k + lo) });
      };
      ms(0, a.length);
      add(16, `Sorted with ${c} comparisons and ${s} writes into result lists.`, { done: [...a.keys()] });
    }
    return st;
  };
  TT.algoCounts = (kind, a, t) => { const st = TT.algoTrace(kind, a, t), z = st[st.length - 1]; return { c: z.c, s: z.s, a: z.a }; };

  // Challenge questions. level 1 Easy, 2 Medium (the original questions), 3 Hard. ans = numbers joined by commas.
  TT.algoQ = (k, level = 2, rng = Math.random) => {
    const ri = (a, b) => a + Math.floor(rng() * (b - a + 1)), pk = x => x[Math.floor(rng() * x.length)];
    const rand = (n, max = 30) => { const v = [...Array(max).keys()].map(x => x + 1); for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; } return v.slice(0, n); };
    const srt = x => x.slice().sort((p, r) => p - r), L = x => `[${x.join(', ')}]`;
    const mids = (a, t) => TT.algoTrace('binary', a, t).filter(z => z.line === 6).map(z => z.a[z.hl.mid]);
    const pass1 = x => { const b = x.slice(); for (let j = 0; j < b.length - 1; j++) if (b[j] > b[j + 1]) [b[j], b[j + 1]] = [b[j + 1], b[j]]; return b; };
    const merge = (l, r) => { let i = 0, j = 0, c = 0; const o = []; while (i < l.length && j < r.length) { c++; o.push(l[i] <= r[j] ? l[i++] : r[j++]); } return { o: o.concat(l.slice(i), r.slice(j)), c }; };
    if (level === 1) {
      const a = rand(ri(4, 5), 12), t = pk(a), sorted = srt(a);
      if (k === 'linear') return { text: `Linear search for ${t} in ${L(a)}. How many comparisons are made?`, ans: String(a.indexOf(t) + 1), why: `It checks positions 0 to ${a.indexOf(t)} in turn.` };
      if (k === 'binary') return { text: `Binary search for ${t} in ${L(sorted)}. Which values are checked, in order? (e.g. 9, 4)`, ans: mids(sorted, t).join(',') };
      if (k === 'bubble') return { text: `Write the list ${L(a)} after the FIRST pass of bubble sort.`, ans: pass1(a).join(',') };
      if (k === 'insertion') return { text: `Insertion sort on ${L(a)}. Write the list after the first item has been inserted (i = 1).`, ans: srt(a.slice(0, 2)).concat(a.slice(2)).join(','), why: 'Only the first two items are put in order.' };
      const l = srt(rand(2, 12)), r = srt(rand(6, 12).filter(x => !l.includes(x)).slice(0, 2));
      return { text: `Merge the sorted halves ${L(l)} and ${L(r)} into one sorted list.`, ans: merge(l, r).o.join(','), why: 'Keep taking the smaller front item.' };
    }
    if (level === 3) {
      const n = ri(8, 10), a = rand(n), sorted = srt(a), t = pk(a), kind = ri(0, 2);
      if (k === 'linear') {
        if (kind === 0) { const miss = ri(31, 40); return { text: `Linear search for ${miss} in ${L(a)}. How many comparisons are made before it returns -1?`, ans: String(n), why: 'A missing target means every item is checked.' }; }
        if (kind === 1) { const b = a.slice(0, 6), d = b[ri(0, 2)]; b.splice(ri(4, 6), 0, d); return { text: `The list ${L(b)} holds ${d} twice. A linear search for ${d} runs. What index is returned, and how many comparisons are made? (e.g. 3, 4)`, ans: `${b.indexOf(d)},${b.indexOf(d) + 1}`, why: 'It returns at the FIRST match and stops.' }; }
        const t2 = pk(a.filter(x => x !== t)); return { text: `Two linear searches run on ${L(a)}: one for ${t}, then one for ${t2}. How many comparisons are made altogether?`, ans: String(a.indexOf(t) + a.indexOf(t2) + 2), why: `${a.indexOf(t) + 1} + ${a.indexOf(t2) + 1}.` };
      }
      if (k === 'binary') {
        if (kind === 0) { const gaps = []; for (let i = 1; i < n; i++) if (sorted[i] - sorted[i - 1] > 1) gaps.push(sorted[i] - 1); const miss = gaps.length ? pk(gaps) : sorted[n - 1] + 1; return { text: `Binary search for ${miss} in ${L(sorted)}. ${miss} is not in the list. Which values are checked, in order?`, ans: mids(sorted, miss).join(','), why: 'It stops when low > high and returns -1.' }; }
        if (kind === 1) { const st = TT.algoTrace('binary', sorted, t), z = st[st.length - 1]; return { text: `Binary search for ${t} in ${L(sorted)}. What index is returned, and how many comparisons are made? (e.g. 5, 3)`, ans: `${sorted.indexOf(t)},${z.c}`, why: `Values checked: ${mids(sorted, t).join(', ')}.` }; }
        const ms = mids(sorted, t); if (ms.length < 2) return TT.algoQ(k, 3, rng);
        const st = TT.algoTrace('binary', sorted, t), z = st.filter(y => y.line === 9 || y.line === 11)[0];
        return { text: `Binary search for ${t} in ${L(sorted)}, positions 0 to ${n - 1}. After the first comparison, what are low and high? (e.g. 0, 3)`, ans: `${z.hl.low},${z.hl.high}`, why: `First mid = ${(n - 1) >> 1}, holding ${sorted[(n - 1) >> 1]}.` };
      }
      if (k === 'bubble') {
        const b = a.slice(0, ri(6, 7)), st = TT.algoTrace('bubble', b), z = st[st.length - 1];
        if (kind === 0) return { text: `Write the list ${L(b)} after the SECOND pass of bubble sort.`, ans: pass1(pass1(b)).join(','), why: `After pass 1: ${pass1(b).join(', ')}.` };
        if (kind === 1) return { text: `Bubble sort (with the early stop) on ${L(b)}. How many passes does it make, counting the last pass with no swaps?`, ans: String(st.filter(y => y.line === 9).length), why: 'It stops after a pass with no swaps, or after n - 1 passes.' };
        return { text: `Bubble sort on ${L(b)}. How many swaps are made in total?`, ans: String(z.s), why: 'Each swap fixes one pair that is out of order, so count the out-of-order pairs.' };
      }
      if (k === 'insertion') {
        const b = a.slice(0, ri(6, 7)), z = TT.algoCounts('insertion', b);
        if (kind === 0) return { text: `Insertion sort on ${L(b)}. Write the list after the first 3 items have been inserted (i = 1, 2 and 3).`, ans: srt(b.slice(0, 4)).concat(b.slice(4)).join(',') };
        if (kind === 1) return { text: `Insertion sort on ${L(b)}. How many shifts (line 6) are made in total?`, ans: String(z.s), why: 'Each shift moves one bigger item past a smaller one: count the out-of-order pairs.' };
        return { text: `Insertion sort on ${L(b)}. How many comparisons (line 5, items[j] > key) are made in total?`, ans: String(z.c) };
      }
      const b = a.slice(0, 8), h1 = srt(b.slice(0, 4)), h2 = srt(b.slice(4));
      if (kind === 0) return { text: `Merge sort on ${L(b)}. How many comparisons (line 10) does it make in total?`, ans: String(TT.algoCounts('merge', b).c) };
      if (kind === 1) return { text: `Merge sort on ${L(b)}. The very last merge joins two sorted halves. Write the left half, then the right half, as they are just before that merge.`, ans: h1.concat(h2).join(','), why: 'The left half is the first 4 items sorted; the right half is the last 4 sorted.' };
      return { text: `Merge the sorted halves ${L(h1)} and ${L(h2)}. How many comparisons are made?`, ans: String(merge(h1, h2).c), why: 'One comparison per item taken until one half runs out.' };
    }
    const a = rand(ri(5, 7)), sorted = srt(a), t = pk(a);
    if (k === 'linear') return { text: `Linear search for ${t} in ${L(a)}. How many comparisons are made?`, ans: String(a.indexOf(t) + 1) };
    if (k === 'binary') return { text: `Binary search for ${t} in ${L(sorted)}. Which values are checked, in order? (e.g. 9, 4, 6)`, ans: mids(sorted, t).join(',') };
    if (k === 'bubble') return { text: `Write the list ${L(a)} after the FIRST pass of bubble sort.`, ans: pass1(a).join(',') };
    if (k === 'insertion') return { text: `Insertion sort on ${L(a)}. Write the list after the first 2 items have been inserted (i = 1 and i = 2).`, ans: srt(a.slice(0, 3)).concat(a.slice(3)).join(',') };
    return { text: `Merge sort on ${L(a)}. How many comparisons (line 10) does it make in total? Work it out on paper by splitting and merging.`, ans: String(TT.algoCounts('merge', a).c) };
  };
  TT.algoCheck = (q, input) => (String(input).match(/-?\d+/g) || []).join(',') === q.ans;

  const NAMES = { linear: 'Linear search', binary: 'Binary search', bubble: 'Bubble sort', insertion: 'Insertion sort', merge: 'Merge sort' };
  const ABOUT = {
    linear: 'Checks items one by one from the start. Works on any list. Worst case: checks every item (n comparisons).',
    binary: 'Looks at the middle item and throws away the half that cannot hold the target. The list MUST be sorted. 1000 items need at most 10 checks.',
    bubble: 'Compares neighbours and swaps them if they are in the wrong order. After each pass the biggest unsorted value is at the end. Stops early if a pass makes no swaps.',
    insertion: 'Builds a sorted part on the left. Each new item is taken out and slotted into the right place by shifting bigger items to the right.',
    merge: 'Splits the list in half again and again until each part has one item, then merges the sorted parts back together. Fast on big lists.'
  };
  const SECOND = { bubble: 'Swaps', insertion: 'Shifts', merge: 'Writes' };

  TT.tools.algorithms = {
    name: 'Algorithms', subject: 'Computing', level: 'Sec 3–4', blurb: 'Watch searching and sorting algorithms step by step, with the Python line that is running.',
    mount(el) {
      const s = { k: 'bubble', data: [5, 1, 4, 2, 8, 7, 3, 6], target: 7, i: 0, st: [], play: null };
      el.classList.add('al-root');
      el.innerHTML = `<style>
        .al-root [hidden]{display:none!important}.al-root select{width:auto}
        .al-code{margin:0;background:var(--soft);border-radius:10px;padding:8px 0;font:14px/1.55 ui-monospace,Consolas,monospace;overflow-x:auto}
        .al-code div{padding:0 10px;white-space:pre}.al-code span{display:inline-block;width:2em;opacity:.55;user-select:none}
        .al-code .al-now{background:var(--sun);color:#14161f}
        .al-svg{width:100%;background:var(--soft);border-radius:14px}
        .al-svg rect{fill:var(--blue);opacity:.55}.al-svg .al-cmp{fill:var(--sun);opacity:1}.al-svg .al-sw{fill:var(--red);opacity:1}.al-svg .al-done{fill:var(--ok);opacity:.9}
        .al-svg .al-cur{fill:var(--blue);opacity:1}.al-svg .al-found{fill:var(--ok);opacity:1}.al-svg .al-out{opacity:.15}
        .al-svg text{font:700 15px Nunito,sans-serif;fill:var(--ink);text-anchor:middle}
      </style>
      <div class="seg" role="group" aria-label="Algorithm">${Object.entries(NAMES).map(([k, n]) => `<button data-k="${k}">${n}</button>`).join('')}</div>
      <div class="split" style="margin-top:12px">
        <div>
          <svg id="al-svg" class="al-svg" viewBox="0 0 480 260" role="img" aria-label="Bar chart of the list"></svg>
          <p id="al-msg" class="big" style="font-size:clamp(18px,2.4vw,24px)" aria-live="polite"></p>
          <div class="row"><button class="pri" id="al-play">▶ Play</button><button id="al-step">Step ▸</button><button id="al-back">◂ Back</button><button id="al-reset">Reset</button>
            <label>Speed <input type="range" id="al-speed" min="1" max="10" value="4"></label></div>
          <div class="row"><button id="al-new">New random list</button><label for="al-n">Items</label><select id="al-n">${[5, 6, 7, 8, 10, 12].map(n => `<option ${n === 8 ? 'selected' : ''}>${n}</option>`).join('')}</select>
            <span id="al-tw"><label for="al-t">Target</label> <select id="al-t"></select></span></div>
          <ul class="facts"><li>Step <b id="al-i"></b></li><li>Comparisons: <b id="al-c"></b></li><li id="al-s2"></li></ul>
          <p class="note" id="al-about"></p>
        </div>
        <div>
          <b id="al-name"></b> <span class="note">(Python, current line highlighted)</span>
          <pre class="al-code" id="al-code"></pre>
          <p class="note">Bars: <b>yellow</b> = being compared, <b>red</b> = just moved, <b>green</b> = sorted or found, faded = ruled out.</p>
          <div class="card"><b>Challenge</b><p id="al-q"></p>
            <div class="row"><input id="al-a" aria-label="Your answer" class="mono"><button class="pri" id="al-chk">Check</button><button id="al-cnew">New challenge</button>${TT.levelSel('al')}</div>
            <p id="al-r" aria-live="polite"></p></div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id);
      const list = () => s.k === 'binary' ? s.data.slice().sort((x, y) => x - y) : s.data;
      const rebuild = () => {
        stop(); const L = list();
        $('al-t').innerHTML = [...new Set(L)].sort((x, y) => x - y).concat([Math.max(...L) + 1]).map(v => `<option ${v === s.target ? 'selected' : ''}>${v}</option>`).join('');
        if (!L.includes(s.target) && s.target !== Math.max(...L) + 1) s.target = L[L.length - 2];
        $('al-t').value = s.target;
        s.st = TT.algoTrace(s.k, L, s.target); s.i = 0;
        $('al-code').innerHTML = TT.ALGO_CODE[s.k].split('\n').map((l, i) => `<div data-l="${i + 1}"><span>${i + 1}</span>${TT.esc(l)}</div>`).join('');
        $('al-name').textContent = NAMES[s.k]; $('al-about').textContent = ABOUT[s.k];
        $('al-tw').hidden = !/linear|binary/.test(s.k);
        el.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === s.k));
        draw(); newQ();
      };
      const draw = () => {
        const z = s.st[s.i], a = z.a, n = a.length, max = Math.max(...a), w = 460 / n, h = z.hl;
        const has = (k, i) => (h[k] || []).includes(i);
        const out = i => (h.low != null && (i < h.low || (h.high != null && i > h.high))) || (h.range && (i < h.range[0] || i > h.range[1]));
        const seen = {};
        $('al-svg').innerHTML = a.map((v, i) => {
          const k = v + '-' + (seen[v] = (seen[v] || 0) + 1); // same bar before and after a swap, so it slides
          const bh = 190 * v / max, cls = has('found', i) ? 'al-found' : has('sw', i) ? 'al-sw' : has('cmp', i) ? 'al-cmp' : has('done', i) ? 'al-done' : has('cur', i) ? 'al-cur' : out(i) ? 'al-out' : '';
          const tag = [h.low === i && 'low', h.mid === i && 'mid', h.high === i && 'high'].filter(Boolean).join('/');
          return `<rect data-k="${k}" x="${10 + i * w + 3}" y="${225 - bh}" width="${w - 6}" height="${bh}" rx="4" class="${cls}"/><text data-k="${k}" x="${10 + i * w + w / 2}" y="${220 - bh}">${v}</text><text x="${10 + i * w + w / 2}" y="243" style="font-size:12px;opacity:.6">${i}</text>${tag ? `<text x="${10 + i * w + w / 2}" y="258" style="font-size:12px;fill:var(--red)">${tag}</text>` : ''}`;
        }).join('');
        $('al-msg').textContent = z.msg;
        el.querySelectorAll('#al-code div').forEach(d => d.classList.toggle('al-now', +d.dataset.l === z.line));
        $('al-i').textContent = `${s.i + 1} of ${s.st.length}`; $('al-c').textContent = z.c;
        $('al-s2').innerHTML = SECOND[s.k] ? `${SECOND[s.k]}: <b>${z.s}</b>` : `Items in list: <b>${n}</b>`;
        $('al-play').textContent = s.play ? '❚❚ Pause' : '▶ Play';
      };
      const stop = () => { clearInterval(s.play); s.play = null; };
      const step = d => { s.i = Math.max(0, Math.min(s.st.length - 1, s.i + d)); draw(); };
      $('al-step').onclick = () => { stop(); step(1); };
      $('al-back').onclick = () => { stop(); step(-1); };
      $('al-reset').onclick = () => { stop(); s.i = 0; draw(); };
      const go = () => { stop(); if (s.i >= s.st.length - 1) s.i = 0; s.play = setInterval(() => { if (!el.isConnected) return stop(); if (s.i >= s.st.length - 1) { stop(); draw(); return; } step(1); }, 1600 / +$('al-speed').value); draw(); };
      $('al-play').onclick = () => s.play ? (stop(), draw()) : go();
      $('al-speed').oninput = () => { if (s.play) go(); };
      const rand = n => { const v = TT.shuffle([...Array(30).keys()].map(x => x + 1)).slice(0, n); return v; };
      $('al-new').onclick = () => { s.data = rand(+$('al-n').value); s.target = TT.pick(s.data); rebuild(); };
      $('al-n').onchange = $('al-new').onclick;
      $('al-t').onchange = e => { s.target = +e.target.value; rebuild(); };
      el.querySelectorAll('.seg button').forEach(b => b.onclick = () => { s.k = b.dataset.k; rebuild(); });

      let q;
      const newQ = () => { q = TT.algoQ(s.k, TT.level('al')); $('al-q').textContent = q.text; $('al-a').value = ''; $('al-r').textContent = ''; };
      $('al-cnew').onclick = newQ;
      $('al-chk').onclick = () => {
        const ok = TT.algoCheck(q, $('al-a').value);
        $('al-r').textContent = ok ? 'Correct, well done!' + (q.why ? ' ' + q.why : '') : `Not yet. The answer is ${q.ans.replace(/,/g, ', ')}.` + (q.why ? ' ' + q.why : ''); $('al-r').className = ok ? 'ok' : 'bad';
      };
      rebuild();
    }
  };
  // Printable worksheet questions (worksheet.js): the challenge above as plain text.
  TT.qmakers.algorithms = { make: lv => { const key = (a, w) => String(typeof a === 'number' && !Number.isInteger(a) ? +a.toPrecision(6) : a) + (w && w.length <= 200 ? ' — ' + w : ''); const Q = TT.algoQ(TT.pick(Object.keys(TT.ALGO_CODE)), lv); return { q: Q.text, a: key(Q.ans, Q.why) }; } };
})(globalThis.TT = globalThis.TT || {});
