(TT => {
  // ---- Pure logic. A table is {size, fn: 'mod' | 'chars', mode: 'probe' | 'chain', slots, keys}.
  // Probing: a slot is null (never used), DEL (deleted marker) or the key. Chaining: each slot is a list of keys.
  // Each operation returns {st, steps: [text], visits: [slot indexes in order], at: final index or -1, out}
  const hash = TT.hash = {
    DEL: { del: true },
    isDel: v => !!(v && v.del),
    // Python's % is never negative for a positive size, so use the same rule
    pmod: (a, m) => ((a % m) + m) % m,
    codes: key => [...String(key)].map(c => c.codePointAt(0)),
    h: (key, size, fn) => fn === 'mod' ? hash.pmod(key, size) : hash.pmod(hash.codes(key).reduce((s, c) => s + c, 0), size),
    working: (key, size, fn) => {
      if (fn === 'mod') return `h(${key}) = ${key} mod ${size} = ${hash.h(key, size, fn)}`;
      const c = hash.codes(key), sum = c.reduce((s, x) => s + x, 0);
      return `h("${key}") = (${c.join(' + ')}) mod ${size} = ${sum} mod ${size} = ${hash.h(key, size, fn)}`;
    },
    make: (size, fn, mode) => ({ size, fn, mode, slots: Array.from({ length: size }, () => mode === 'chain' ? [] : null), keys: [] }),
    count: st => st.keys.length,
    load: st => st.keys.length / st.size,
    insert: (st0, key) => {
      const st = { ...st0, slots: st0.slots.map(x => Array.isArray(x) ? x.slice() : x), keys: st0.keys.slice() }, m = st.size, h0 = hash.h(key, m, st.fn);
      const steps = [hash.working(key, m, st.fn) + '.'], visits = [];
      if (st.mode === 'chain') {
        visits.push(h0); const ch = st.slots[h0];
        if (ch.includes(key)) { steps.push(`${key} is already in the chain at slot ${h0}. Not added again.`); return { st: st0, steps, visits, at: h0, out: false }; }
        steps.push(ch.length ? `Slot ${h0} already holds ${ch.join(', ')}: a collision. Add ${key} to the end of its chain.` : `Slot ${h0} is empty: start a chain there.`);
        ch.push(key); st.keys.push(key);
        return { st, steps, visits, at: h0, out: true };
      }
      let firstDel = -1;
      for (let i = 0; i < m; i++) {
        const idx = (h0 + i) % m, v = st.slots[idx]; visits.push(idx);
        if (v === null) {
          const at = firstDel >= 0 ? firstDel : idx;
          steps.push(firstDel >= 0 ? `Slot ${idx} is empty, so ${key} is not in the table. Put it in slot ${firstDel}, the first deleted slot passed.` : `Slot ${idx} is empty: put ${key} there.${i ? ` It took ${i + 1} probes.` : ''}`);
          st.slots[at] = key; st.keys.push(key); return { st, steps, visits, at, out: true };
        }
        if (hash.isDel(v)) { if (firstDel < 0) firstDel = idx; steps.push(`Slot ${idx} has a deleted marker: it could be reused, but keep looking in case ${key} is further on.`); }
        else if (v === key) { steps.push(`Slot ${idx} already holds ${key}. Not added again.`); return { st: st0, steps, visits, at: idx, out: false }; }
        else steps.push(`Slot ${idx} holds ${v}: collision. Linear probing tries the next slot, (${idx} + 1) mod ${m} = ${(idx + 1) % m}.`);
      }
      if (firstDel >= 0) { st.slots[firstDel] = key; st.keys.push(key); steps.push(`Every slot was checked. Put ${key} in slot ${firstDel}, the first deleted slot.`); return { st, steps, visits, at: firstDel, out: true }; }
      steps.push(`All ${m} slots are full. ${key} cannot be added: the table must be made bigger (rehashing).`);
      return { st: st0, steps, visits, at: -1, out: false };
    },
    search: (st, key) => {
      const m = st.size, h0 = hash.h(key, m, st.fn), steps = [hash.working(key, m, st.fn) + '.'], visits = [];
      if (st.mode === 'chain') {
        visits.push(h0); const ch = st.slots[h0];
        for (let j = 0; j < ch.length; j++) {
          if (ch[j] === key) { steps.push(`Walk the chain at slot ${h0}: ${ch.slice(0, j + 1).join(' → ')}. Found after ${j + 1} comparison${j ? 's' : ''}.`); return { st, steps, visits, at: h0, out: j + 1, pos: j }; }
        }
        steps.push(ch.length ? `Walk the chain at slot ${h0}: ${ch.join(' → ')}. ${key} is not there (${ch.length} comparison${ch.length > 1 ? 's' : ''}).` : `Slot ${h0} is empty, so ${key} is not in the table.`);
        return { st, steps, visits, at: -1, out: 0 };
      }
      for (let i = 0; i < m; i++) {
        const idx = (h0 + i) % m, v = st.slots[idx]; visits.push(idx);
        if (v === null) { steps.push(`Slot ${idx} is empty, so ${key} is not in the table. Stop.`); return { st, steps, visits, at: -1, out: 0 }; }
        if (hash.isDel(v)) steps.push(`Slot ${idx} has a deleted marker. Do NOT stop here: ${key} may have been placed further on. Try slot ${(idx + 1) % m}.`);
        else if (v === key) { steps.push(`Slot ${idx} holds ${key}: found after ${i + 1} probe${i ? 's' : ''}.`); return { st, steps, visits, at: idx, out: i + 1 }; }
        else steps.push(`Slot ${idx} holds ${v}, not ${key}. Try slot ${(idx + 1) % m}.`);
      }
      steps.push(`Checked all ${m} slots: ${key} is not in the table.`);
      return { st, steps, visits, at: -1, out: 0 };
    },
    remove: (st0, key) => {
      const r = hash.search(st0, key);
      if (r.at < 0) { r.steps.push('Nothing to delete.'); return { ...r, st: st0, out: false }; }
      const st = { ...st0, slots: st0.slots.map(x => Array.isArray(x) ? x.slice() : x), keys: st0.keys.filter(k => k !== key) };
      if (st.mode === 'chain') { st.slots[r.at].splice(r.pos, 1); r.steps.push(`Remove ${key} from the chain. Nothing else moves.`); }
      else { st.slots[r.at] = hash.DEL; r.steps.push(`Replace ${key} with a deleted marker, not an empty slot. An empty slot would stop later searches too early.`); }
      return { ...r, st, out: true };
    },
    build: (size, fn, mode, keys) => keys.reduce((s, k) => hash.insert(s, k).st, hash.make(size, fn, mode)),
    // Challenge question for level 1 Easy, 2 Medium (the original two kinds), 3 Hard. Answer is a whole number as a string.
    makeQ: (level = 2, rng = Math.random) => {
      const int = (a, b) => a + Math.floor(rng() * (b - a + 1)), pick = a => a[Math.floor(rng() * a.length)];
      const AZ = 'A = 65, B = 66, …, Z = 90.', q = (kind, text, ans, explain) => ({ kind, text, answer: String(ans), explain });
      if (level === 1) {
        if (rng() < 0.5) { const m = pick([5, 7, 10]), k = int(10, 99); return q('emod', `h(key) = key mod ${m}. Which slot does ${k} go to?`, hash.h(k, m, 'mod'), hash.working(k, m, 'mod')); }
        const a = int(10, 89), b = a + 10 * int(1, 9 - Math.floor(a / 10)), r = hash.insert(hash.build(10, 'mod', 'probe', [a]), b);
        return q('eprobe', `Table size 10, h(key) = key mod 10, linear probing. Insert ${a}, then ${b}. Which slot does ${b} end up in?`, r.at, r.steps.join(' '));
      }
      if (level === 3) {
        const kind = pick(['hdel', 'hchain', 'hana', 'hclust']);
        if (kind === 'hdel') {
          // n keys all hash to the same slot, so they sit side by side; delete one, then search
          const m = pick([7, 11, 13]), b = int(0, m - 1), n = int(3, 4), keys = [];
          while (keys.length < n) { const k = b + m * int(1, 8); if (!keys.includes(k)) keys.push(k); }
          const d = keys[int(0, n - 2)], miss = rng() < 0.5;
          let t = hash.remove(hash.build(m, 'mod', 'probe', keys), d).st;
          let x = keys[n - 1]; if (miss) { x = b + m * 9; }
          const r = hash.search(t, x);
          return q(kind, `Table size ${m}, h(key) = key mod ${m}, linear probing. Insert ${keys.join(', ')} in that order, then delete ${d}. Now search for ${x}. How many slots are probed (looked at) before the search ${miss ? 'gives up' : 'finds it'}?`, r.visits.length, r.steps.join(' '));
        }
        if (kind === 'hchain') {
          const m = pick([5, 7]), n = int(7, 9), keys = [];
          while (keys.length < n) { const k = int(10, 99); if (!keys.includes(k)) keys.push(k); }
          const t = hash.build(m, 'mod', 'chain', keys), long = t.slots.reduce((a, c) => c.length > a.length ? c : a), x = long[long.length - 1], r = hash.search(t, x);
          return q(kind, `Table size ${m}, h(key) = key mod ${m}, chaining (new keys go on the end of a chain). Insert ${keys.join(', ')} in that order. How many key comparisons does a search for ${x} make?`, r.out, r.steps.join(' '));
        }
        if (kind === 'hana') {
          const set = pick([['CAT', 'ACT'], ['TAB', 'BAT'], ['NOW', 'OWN', 'WON'], ['EAT', 'TEA', 'ATE'], ['POT', 'TOP', 'OPT'], ['ARM', 'RAM', 'MAR']]), m = pick([11, 13]);
          const ws = rng() < 0.5 ? set : set.slice().reverse(), r = hash.insert(hash.build(m, 'chars', 'probe', ws.slice(0, -1)), ws[ws.length - 1]);
          return q(kind, `h(key) = (sum of the character codes) mod ${m}, linear probing, table size ${m}. ${AZ} Insert ${ws.map(w => `"${w}"`).join(', ')} in that order into an empty table. Which slot does "${ws[ws.length - 1]}" end up in?`, r.at, `They are anagrams, so every one has the same hash. ${r.steps.join(' ')}`);
        }
        const m = 7, keys = [];
        while (keys.length < 5) { const k = int(10, 60); if (!keys.includes(k)) keys.push(k); }
        let t = hash.make(m, 'mod', 'probe'), tot = 0; const per = [];
        keys.forEach(k => { const r = hash.insert(t, k); t = r.st; tot += r.visits.length; per.push(`${k}: ${r.visits.length}`); });
        return q('hclust', `Table size 7, h(key) = key mod 7, linear probing. Insert ${keys.join(', ')} in that order into an empty table. Counting every slot looked at, how many probes do the five inserts take altogether?`, tot, `Probes per key: ${per.join(', ')}. Total ${tot}.`);
      }
      if (rng() < 0.35) {
        const w = pick(['BAT', 'TAB', 'SUN', 'KEY', 'MAP', 'LOG', 'PIE', 'HEN', 'OWL', 'ZIP']), m = pick([7, 11, 13]);
        return q('chars', `h(key) = (sum of the character codes) mod ${m}. ${AZ} Which slot does "${w}" go to?`, hash.h(w, m, 'chars'), hash.working(w, m, 'chars'));
      }
      const m = pick([7, 11, 13]), base = int(0, m - 1), keys = [];
      while (keys.length < 4) { const k = base + m * int(1, 6) + (keys.length === 1 ? 1 : 0); if (!keys.includes(k)) keys.push(k); }
      const last = hash.insert(hash.build(m, 'mod', 'probe', keys.slice(0, 3)), keys[3]);
      return q('probe', `Table size ${m}, h(key) = key mod ${m}, linear probing. Insert ${keys.join(', ')} in that order. Which slot does ${keys[3]} end up in?`, last.at, last.steps.join(' '));
    },
    check: (q, input) => (String(input).match(/-?\d+/) || [''])[0] === q.answer
  };

  const EXAMPLES = { mod: [12, 25, 32, 47, 19, 52], chars: ['CAT', 'DOG', 'ACT', 'COW', 'EMU'] };
  const SIZES = [5, 7, 10, 11, 13, 17];

  TT.tools.hashing = {
    name: 'Hash tables', subject: 'Computing', level: 'JC1–2',
    blurb: 'Insert, search and delete keys in a hash table: key mod size or the sum of character codes, collisions by linear probing or chaining, with the load factor.',
    mount(el) {
      const s = { size: 10, fn: 'mod', mode: 'probe', st: null, last: null };
      el.classList.add('hs-root');
      el.innerHTML = `<style>
        .hs-root select{width:auto}
        .hs-svg{width:100%;background:var(--soft);border-radius:14px;color:var(--ink)}
        .hs-svg text{font:700 14px Nunito,sans-serif;fill:currentColor;text-anchor:middle;dominant-baseline:middle}
        .hs-svg rect{fill:var(--bg);stroke:currentColor;stroke-width:1.5}.hs-svg .sm{font-size:12px;opacity:.7}
        .hs-svg .used{fill:#cfe3ff}.hs-svg .visit{fill:var(--sun)}.hs-svg .ok{fill:#9be3b5}.hs-svg .bad{fill:#ffb3b3}.hs-svg .del{fill:var(--soft);stroke-dasharray:4 3}
        .hs-svg .used~text,.hs-svg .visit~text{fill:#14161f}
        .hs-svg circle{fill:var(--red)}.hs-svg .num{fill:#fff;font-size:11px}
        .hs-in{width:8em}
      </style>
      <div class="split">
        <div>
          <svg id="hs-svg" class="hs-svg" role="img" aria-label="The hash table"></svg>
          <ul class="facts" id="hs-facts"></ul>
        </div>
        <div>
          <div class="seg" role="group" aria-label="Hash function">${[['mod', 'key mod size'], ['chars', 'Sum of character codes mod size']].map(([k, t]) => `<button data-f="${k}">${t}</button>`).join('')}</div>
          <div class="seg" role="group" aria-label="Collisions" style="margin-top:8px">${[['probe', 'Linear probing'], ['chain', 'Chaining']].map(([k, t]) => `<button data-c="${k}">${t}</button>`).join('')}</div>
          <div class="row" style="margin-top:8px"><label for="hs-sz">Table size</label><select id="hs-sz">${SIZES.map(n => `<option>${n}</option>`).join('')}</select><button id="hs-clear">Empty it</button><button id="hs-ex">Example</button></div>
          <div class="row"><label for="hs-k">Key</label><input id="hs-k" class="hs-in mono" autocomplete="off" maxlength="10"><button class="pri" id="hs-ins">Insert</button><button id="hs-find">Search</button><button id="hs-del">Delete</button></div>
          <p id="hs-err" class="bad" aria-live="polite"></p>
          <b id="hs-what"></b>
          <ol class="steps" id="hs-steps" aria-live="polite"></ol>
          <div class="card"><b>Challenge</b><p id="hs-q"></p>
            <div class="row"><input id="hs-a" aria-label="Your answer" class="mono" autocomplete="off" inputmode="numeric"><button class="pri" id="hs-chk">Check</button><button id="hs-cnew">New challenge</button>${TT.levelSel('hs')}</div>
            <p id="hs-r" aria-live="polite"></p></div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id), esc = TT.esc;
      const reset = keys => { s.st = hash.build(s.size, s.fn, s.mode, keys); s.last = null; };
      const draw = () => {
        el.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === s.fn));
        el.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === s.mode));
        $('hs-sz').value = s.size;
        const st = s.st, L = s.last, m = st.size, rh = Math.min(32, Math.max(24, 420 / m)), H = m * rh + 16;
        const svg = $('hs-svg'); svg.setAttribute('viewBox', `0 0 480 ${H}`);
        let g = '';
        for (let i = 0; i < m; i++) {
          const y = 8 + i * rh, v = st.slots[i], vi = L ? L.visits.indexOf(i) : -1, fin = L && L.at === i;
          const cls = fin ? (L.kind === 'del' || (L.kind === 'ins' && !L.out) ? 'bad' : 'ok') : vi >= 0 ? 'visit' : '';
          g += `<text x="24" y="${y + rh / 2}" class="sm">${i}</text>`;
          if (st.mode === 'chain') {
            g += `<rect x="44" y="${y + 2}" width="40" height="${rh - 4}" rx="4" class="${cls || (v.length ? 'used' : '')}"/><text x="64" y="${y + rh / 2}" class="sm">${v.length ? '•' : '/'}</text>`;
            v.slice(0, 4).forEach((k, j) => {
              const x = 104 + j * 84, hit = fin && L.pos === j;
              g += `<line x1="${x - 20}" y1="${y + rh / 2}" x2="${x}" y2="${y + rh / 2}" style="stroke:currentColor;stroke-width:1.5"/><rect x="${x}" y="${y + 3}" width="64" height="${rh - 6}" rx="4" class="${hit ? (L.kind === 'del' ? 'bad' : 'ok') : vi >= 0 && L.kind !== 'ins' ? 'visit' : 'used'}"/><text x="${x + 32}" y="${y + rh / 2}">${esc(k)}</text>`;
            });
            if (v.length > 4) g += `<text x="470" y="${y + rh / 2}" class="sm" style="text-anchor:end">+${v.length - 4}</text>`;
          } else {
            const del = hash.isDel(v);
            g += `<rect x="44" y="${y + 2}" width="200" height="${rh - 4}" rx="4" class="${cls || (del ? 'del' : v !== null ? 'used' : '')}"/><text x="144" y="${y + rh / 2}" class="${v === null || del ? 'sm' : ''}">${del ? 'deleted' : v === null ? '' : esc(v)}</text>`;
            if (v !== null && !del) g += `<text x="280" y="${y + rh / 2}" class="sm" style="text-anchor:start">h = ${hash.h(v, m, st.fn)}${hash.h(v, m, st.fn) !== i ? ' (moved)' : ''}</text>`;
          }
          if (vi >= 0 && st.mode === 'probe') g += `<circle cx="${262}" cy="${y + rh / 2}" r="9"/><text x="262" y="${y + rh / 2 + 1}" class="num">${vi + 1}</text>`;
        }
        svg.innerHTML = g;
        const n = hash.count(st), a = n / m;
        $('hs-facts').innerHTML = [
          `Load factor α = number of keys ÷ table size = ${n} ÷ ${m} = <b>${(Math.round(a * 100) / 100).toFixed(2)}</b>`,
          st.mode === 'probe' ? `Linear probing: α can never go above 1. Keep it below about 0.7 or clusters form and probes get long.${a >= 0.7 ? ' <b>It is high now.</b>' : ''}` : 'Chaining: α can go above 1, since a slot can hold many keys. Average chain length = α.',
          s.fn === 'mod' ? 'A prime table size spreads keys better: with size 10, keys ending in the same digit always collide.' : 'Anagrams (CAT, ACT) always collide: the sum ignores the order of the letters.',
          L && st.mode === 'probe' ? 'Red circles: the order the slots were probed.' : ''
        ].filter(Boolean).map(x => `<li>${x}</li>`).join('');
        $('hs-what').textContent = L ? `${{ ins: 'Insert', find: 'Search', del: 'Delete' }[L.kind]} ${L.key}` : 'Type a key, then Insert, Search or Delete.';
        $('hs-steps').innerHTML = L ? L.steps.map(t => `<li>${esc(t)}</li>`).join('') : '';
      };
      const key = () => {
        const raw = $('hs-k').value.trim();
        if (!raw) { $('hs-err').textContent = 'Type a key first.'; return null; }
        if (s.fn === 'mod') {
          if (!/^-?\d{1,9}$/.test(raw)) { $('hs-err').textContent = 'key mod size needs a whole number (up to 9 digits). For words, use "Sum of character codes".'; return null; }
          $('hs-err').textContent = ''; return +raw;
        }
        $('hs-err').textContent = ''; return raw;
      };
      const act = kind => {
        const k = key(); if (k === null) return;
        const r = kind === 'ins' ? hash.insert(s.st, k) : kind === 'find' ? hash.search(s.st, k) : hash.remove(s.st, k);
        s.st = r.st; s.last = { ...r, kind, key: k, at: kind === 'find' && !r.out ? -1 : r.at };
        if (kind === 'ins') $('hs-k').value = '';
        draw();
      };
      $('hs-ins').onclick = () => act('ins'); $('hs-find').onclick = () => act('find'); $('hs-del').onclick = () => act('del');
      $('hs-k').onkeydown = e => { if (e.key === 'Enter') act('ins'); };
      el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { s.fn = b.dataset.f; s.size = s.fn === 'mod' ? 10 : 11; reset(EXAMPLES[s.fn]); $('hs-err').textContent = ''; draw(); });
      el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { s.mode = b.dataset.c; const keys = s.st.keys; reset(keys); $('hs-err').textContent = s.st.keys.length < keys.length ? `Only ${s.st.keys.length} keys fit in ${s.size} slots with linear probing.` : ''; draw(); });
      $('hs-sz').onchange = e => { s.size = +e.target.value; const keys = s.st.keys; reset(keys); $('hs-err').textContent = s.st.keys.length < keys.length ? `Only ${s.st.keys.length} keys fit in ${s.size} slots.` : ''; draw(); };
      $('hs-clear').onclick = () => { reset([]); draw(); };
      $('hs-ex').onclick = () => { reset(EXAMPLES[s.fn]); draw(); };

      let cq;
      const newQ = () => {
        cq = hash.makeQ(TT.level('hs'));
        $('hs-q').textContent = cq.text;
        $('hs-a').value = ''; $('hs-r').textContent = '';
      };
      $('hs-cnew').onclick = newQ; $('hs-lvl').onchange = newQ;
      $('hs-chk').onclick = () => {
        const ok = hash.check(cq, $('hs-a').value);
        $('hs-r').textContent = ok ? `Correct, well done! ${cq.explain}` : `Not yet. The answer is ${cq.answer}. ${cq.explain}`; $('hs-r').className = ok ? 'ok' : 'bad';
      };
      // Open on the last example key being inserted, so the probing steps show at once
      s.last = { ...hash.insert(hash.build(10, 'mod', 'probe', EXAMPLES.mod.slice(0, -1)), 52), kind: 'ins', key: 52 }; s.st = s.last.st;
      draw(); newQ();
    }
  };
  // Printable worksheet questions (worksheet.js): the challenge above as plain text.
  TT.qmakers.hashing = { make: lv => { const key = (a, w) => String(typeof a === 'number' && !Number.isInteger(a) ? +a.toPrecision(6) : a) + (w && w.length <= 200 ? ' — ' + w : ''); const Q = TT.hash.makeQ(lv); return { q: Q.text, a: key(Q.answer, Q.explain) }; } };
})(globalThis.TT = globalThis.TT || {});
