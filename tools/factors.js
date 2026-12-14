(TT => {
  // ---- Pure logic
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const sup = e => String(e).split('').map(d => SUP[d]).join('');
  TT.fac = {
    gcd,
    // Prime factors in ascending order, repeats included. 1 → [], not a positive whole number → null.
    primeFactors(n) {
      if (!Number.isInteger(n) || n < 1) return null;
      const f = [];
      for (let p = 2; p * p <= n; p++) while (n % p === 0) { f.push(p); n /= p; }
      if (n > 1) f.push(n);
      return f;
    },
    isPrime: n => Number.isInteger(n) && n > 1 && TT.fac.primeFactors(n).length === 1,
    // [[prime, power], ...]
    index(n) {
      const m = new Map();
      (TT.fac.primeFactors(n) || []).forEach(p => m.set(p, (m.get(p) || 0) + 1));
      return [...m];
    },
    // Index notation, e.g. 360 → "2³ × 3² × 5".
    str(n) { const ix = TT.fac.index(n); return ix.length ? ix.map(([p, e]) => p + (e > 1 ? sup(e) : '')).join(' × ') : String(n); },
    hcf: (...ns) => ns.reduce((a, b) => gcd(a, b)),
    lcm: (...ns) => ns.reduce((a, b) => a / gcd(a, b) * b),
    // Factor pairs [a, b] with 1 < a ≤ b.
    pairs(n) { const out = []; for (let a = 2; a * a <= n; a++) if (n % a === 0) out.push([a, n / a]); return out; },
    // A factor tree {v, kids}. choose picks one pair; the default (the pair nearest √n) makes a bushy tree.
    tree(n, choose = ps => ps[ps.length - 1]) {
      const ps = TT.fac.pairs(n);
      if (!ps.length) return { v: n };
      const [a, b] = choose(ps);
      return { v: n, kids: [TT.fac.tree(a, choose), TT.fac.tree(b, choose)] };
    },
    leaves: t => t.kids ? t.kids.flatMap(TT.fac.leaves) : [t.v],
    // Prime factors of a and b sorted into the parts of a Venn diagram.
    venn(a, b) {
      const A = TT.fac.primeFactors(a), B = TT.fac.primeFactors(b).slice(), both = [], onlyA = [];
      A.forEach(p => { const i = B.indexOf(p); if (i >= 0) { both.push(p); B.splice(i, 1); } else onlyA.push(p); });
      return { onlyA, both, onlyB: B };
    },
    // Read "2^3 × 3^2 × 5", "2³×3²×5" or "2*2*2*3*3*5" → {value, primes: every base is prime, ix: merged [[p, e]]}; null if unreadable.
    parse(s) {
      const t = String(s).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => '^' + [...m].map(c => SUP.indexOf(c)).join('')).replace(/\s+/g, '').replace(/[×xX*·.]/g, '*');
      if (!/^\d+(\^\d+)?(\*\d+(\^\d+)?)*$/.test(t)) return null;
      const m = new Map();
      for (const term of t.split('*')) { const [p, e = '1'] = term.split('^'); m.set(+p, (m.get(+p) || 0) + +e); }
      const ix = [...m].sort((x, y) => x[0] - y[0]);
      return { value: ix.reduce((v, [p, e]) => v * p ** e, 1), primes: ix.every(([p]) => TT.fac.isPrime(p)), ix };
    }
  };
  const F = TT.fac;
  const prod = a => a.reduce((x, y) => x * y, 1);
  // ---- Challenge maker (pure): lv 1 Easy, 2 Medium (today's), 3 Hard.
  // q.kind: 'ix' (answer n in index notation) | 'hcf' | 'lcm' | 'num' (a number, with q.why). q.key = an accepted answer.
  const smooth = () => { let n = 1; while (n < 40) n = [2, 2, 2, 3, 3, 5, 7].filter(() => Math.random() < .5).reduce((x, y) => x * y, 1) * TT.pick([1, 2, 3, 4]); return Math.min(n, 9999); };
  F.makeQ = (lv = 2) => {
    const r = TT.rint;
    let q;
    if (lv === 3) { const i = r(0, F.hard.length - 1); q = { ...F.hard[i](), hk: i }; }
    else {
      const kind = TT.pick(['ix', 'hcf', 'lcm', 'hcf', 'lcm']);
      if (kind === 'ix') { let n; do n = lv === 1 ? TT.pick([2, 3, 5]) * TT.pick([2, 3, 4, 5, 6, 7, 9, 10]) : smooth(); while (lv === 1 && n > 60); q = { kind, n, t: `Write ${n} as a product of its prime factors in index notation.` }; }
      else {
        let g, a, b;
        do { g = lv === 1 ? TT.pick([2, 3, 5]) : TT.pick([2, 3, 4, 6, 8, 12]); a = g * r(2, lv === 1 ? 5 : 9); b = g * r(2, lv === 1 ? 5 : 9); } while (a === b);
        const ctx = lv !== 1 && Math.random() < .5;
        q = { kind, a, b, ans: kind === 'hcf' ? F.hcf(a, b) : F.lcm(a, b),
          t: kind === 'hcf' ? (ctx ? `${a} pens and ${b} pencils are shared equally into goodie bags with nothing left over. What is the largest number of bags?` : `Find the HCF of ${a} and ${b}.`)
            : (ctx ? `Two lights flash every ${a} s and every ${b} s. They flash together now. After how many seconds do they next flash together?` : `Find the LCM of ${a} and ${b}.`) };
      }
    }
    q.key = q.kind === 'ix' ? F.str(q.n).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => '^' + [...m].map(c => SUP.indexOf(c)).join('')) : String(q.ans);
    return q;
  };
  // Hard kinds (Sec 1–2) from explicit numbers.
  F.hardQ = {
    three: (kind, a, b, c) => ({ kind: 'num', ans: kind === 'hcf' ? F.hcf(a, b, c) : F.lcm(a, b, c), t: `Find the ${kind.toUpperCase()} of ${a}, ${b} and ${c}.`, why: `${a} = ${F.str(a)}, ${b} = ${F.str(b)}, ${c} = ${F.str(c)}. ${kind === 'hcf' ? 'Take the lowest power of each prime they all share' : 'Take the highest power of every prime'}: ${F.str(kind === 'hcf' ? F.hcf(a, b, c) : F.lcm(a, b, c))}` }),
    // Smallest k making n × k a perfect square (pw 2) or cube (pw 3).
    power: (n, pw) => { const k = F.index(n).reduce((v, [p, e]) => v * p ** ((pw - e % pw) % pw), 1); return { kind: 'num', ans: k, t: `${n} = ${F.str(n)}. Find the smallest whole number k such that ${n}k is a perfect ${pw === 2 ? 'square' : 'cube'}.`, why: `Every index must be a multiple of ${pw}. Multiply by ${F.str(k)} = ${k} to get ${F.str(n * k)}` }; },
    root: (m, pw) => ({ kind: 'num', ans: m, t: `Use prime factorisation to find the ${pw === 2 ? 'square' : 'cube'} root of ${m ** pw}.`, why: `${m ** pw} = ${F.str(m ** pw)}. Divide every index by ${pw}: ${F.str(m)} = ${m}` }),
    other: (g, x, y) => ({ kind: 'num', ans: g * y, t: `Two numbers have HCF ${g} and LCM ${g * x * y}. One of the numbers is ${g * x}. Find the other number.`, why: `HCF × LCM = product of the two numbers: ${g} × ${g * x * y} ÷ ${g * x} = ${g * y}` }),
    ix: n => ({ kind: 'ix', n, t: `Write ${n} as a product of its prime factors in index notation.` })
  };
  {
    const r = TT.rint, PK = TT.pick, H = F.hardQ, cop = [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 7], [4, 7], [5, 8], [2, 9]];
    F.hard = [
      () => { const g = PK([2, 3, 4, 6]), m = PK([[2, 3, 5], [3, 4, 5], [2, 5, 7], [4, 6, 9], [3, 5, 8], [6, 10, 15]]); return H.three(PK(['hcf', 'lcm']), g * m[0], g * m[1], g * m[2]); },
      () => { const pw = PK([2, 2, 3]); let n; do n = PK([2, 4, 8, 16, 3, 9, 27]) * PK([3, 5, 7, 9, 25, 1]) * PK([1, 5, 7, 11]); while (n < 20 || F.hardQ.power(n, pw).ans === 1 || n > 5000); return H.power(n, pw); },
      () => Math.random() < .6 ? H.root(PK([12, 14, 18, 21, 24, 28, 36, 42, 45, 48, 56, 63, 72, 84]), 2) : H.root(PK([6, 12, 14, 15, 18, 21]), 3),
      () => { const [x, y] = PK(cop), sw = Math.random() < .5; return H.other(PK([2, 3, 4, 6, 7, 12]), sw ? y : x, sw ? x : y); },
      () => H.ix(PK([2, 4, 8, 16]) * PK([9, 27, 3]) * PK([5, 7, 25, 11, 13]))
    ];
  }
  // Printable worksheet: the same questions; index answers keep their superscripts (2² × 3, not 2^2 × 3).
  TT.qmakers.factors = {
    make(lv) {
      const q = F.makeQ(lv);
      return { q: q.t, a: (q.kind === 'ix' ? F.str(q.n) : q.key + (/seconds/.test(q.t) ? ' s' : '')) + (q.why ? ` — ${q.why}` : '') };
    }
  };
  // {ok, msg} for a typed answer.
  F.checkQ = (q, rawIn) => {
    const raw = String(rawIn).trim();
    if (!raw) return { ok: false, msg: 'Type your answer first.' };
    if (q.kind === 'ix') {
      const p = F.parse(raw);
      if (!p) return { ok: false, msg: 'Write it like 2^3 × 3^2 × 5 (use ^ for the power).' };
      if (p.value !== q.n) return { ok: false, msg: `Those multiply to ${p.value}, not ${q.n}. Try a factor tree.` };
      if (!p.primes) return { ok: false, msg: `It equals ${q.n}, but ${p.ix.filter(([x]) => !F.isPrime(x)).map(x => x[0]).join(', ')} is not prime. Split it further.` };
      return { ok: true, msg: `Correct! ${q.n} = ${F.str(q.n)}.` };
    }
    const v = +raw.replace(/[^\d.]/g, '');
    if (q.kind === 'num') return v === q.ans ? { ok: true, msg: `Correct! ${q.why}.` } : { ok: false, msg: `Not yet. ${q.why}.` };
    if (v === q.ans) return { ok: true, msg: `Correct! The ${q.kind.toUpperCase()} of ${q.a} and ${q.b} is ${q.ans}.` };
    const other = q.kind === 'hcf' ? F.lcm(q.a, q.b) : F.hcf(q.a, q.b);
    return { ok: false, msg: v === other ? `That is the ${q.kind === 'hcf' ? 'LCM' : 'HCF'}. ${q.kind === 'hcf' ? 'HCF uses only the shared primes.' : 'LCM uses every prime in the Venn diagram.'}` : `Not yet. Put ${q.a} and ${q.b} into the HCF & LCM diagram to see why.` };
  };

  TT.tools.factors = {
    name: 'Factor trees, HCF & LCM', subject: 'Maths', level: 'P5–Sec 2',
    blurb: 'Grow a factor tree, write the prime factorisation in index notation, and find the HCF and LCM with a Venn diagram of prime factors.',
    mount(el) {
      const st = { mode: 'tree', n: 360, a: 84, b: 90, tree: null, order: [], k: 0, timer: null };
      let q = null;
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.innerHTML = `
      <style>
        .fa-box{background:#fff;border:1px solid var(--line);border-radius:16px;padding:10px;box-shadow:0 6px 18px rgba(22,24,31,.07)}
        .fa-box svg{width:100%;display:block}
        .fa-in{display:flex;flex-wrap:wrap;gap:10px;align-items:end;margin:12px 0}
        .fa-in label{display:block;font-size:14px;margin:0 0 2px}
        .fa-in input{width:120px!important;font-size:22px!important;text-align:center}
        .fa-n{opacity:0;transform:scale(.3);transform-box:fill-box;transform-origin:center;transition:opacity .35s,transform .5s cubic-bezier(.2,.9,.3,1.4)}
        .fa-n.on{opacity:1;transform:none}
        .fa-e{stroke-dasharray:100;stroke-dashoffset:100;transition:stroke-dashoffset .45s ease}.fa-e.on{stroke-dashoffset:0}
        .fa-chip{animation:fa-pop .5s cubic-bezier(.2,.9,.3,1.4) both;transform-box:fill-box;transform-origin:center}
        @keyframes fa-pop{from{opacity:0;transform:scale(.2)}to{opacity:1;transform:none}}
        .fa-res{font:600 clamp(20px,2.6vw,28px)/1.3 Fredoka,sans-serif;margin:8px 0;transition:opacity .4s}
        .fa-res sup{font-size:.62em}
        .fa-k{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;font-size:17px}.fa-k b{color:#3653d4}
        @media (prefers-reduced-motion:reduce){.fa-n,.fa-e{transition:none}.fa-chip{animation:none}}
      </style>
      <div class="seg" id="fa-m" role="group" aria-label="Mode"><button data-m="tree">Factor tree</button><button data-m="hl">HCF &amp; LCM</button></div>
      <div class="split" style="margin-top:12px">
        <div>
          <div class="fa-in" id="fa-in"></div>
          <div class="chips row" id="fa-ch"></div>
          <div class="fa-box" style="margin-top:10px"><div id="fa-pic" role="img" aria-label="Diagram"></div></div>
          <div class="row" id="fa-ctl" style="margin-top:12px"></div>
        </div>
        <div class="panel">
          <div class="fa-res" id="fa-res" aria-live="polite"></div>
          <ol class="steps" id="fa-s"></ol>
          <div class="card">
            <b>Challenge</b>
            <p id="fa-q">Press New question.</p>
            <div class="row"><label for="fa-ans" style="margin:0">Answer</label><input id="fa-ans" placeholder="e.g. 18 or 2^3 × 3^2" style="width:170px"><button id="fa-chk">Check</button><button class="pri" id="fa-new">New question</button>${TT.levelSel('fa')}</div>
            <p id="fa-r" aria-live="polite"></p>
          </div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id);
      const supH = s => TT.esc(s).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => `<sup>${[...m].map(c => SUP.indexOf(c)).join('')}</sup>`);
      const stop = () => { clearTimeout(st.timer); st.timer = null; };
      const DEFS = `<defs>
        <radialGradient id="fa-gp" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#2fbf7f"/><stop offset="1" stop-color="#0b7a4b"/></radialGradient>
        <linearGradient id="fa-gc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#e9edff"/></linearGradient>
        <radialGradient id="fa-va" cx=".4" cy=".4" r=".7"><stop offset="0" stop-color="#3653d4" stop-opacity=".16"/><stop offset="1" stop-color="#3653d4" stop-opacity=".06"/></radialGradient>
        <radialGradient id="fa-vb" cx=".6" cy=".4" r=".7"><stop offset="0" stop-color="#5f3dc4" stop-opacity=".16"/><stop offset="1" stop-color="#5f3dc4" stop-opacity=".06"/></radialGradient>
        <filter id="fa-sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="2.2" flood-color="#16181f" flood-opacity=".18"/></filter></defs>`;

      // ---- Factor tree
      const drawTree = () => {
        const t = st.tree, nodes = [], order = [];
        let leaf = 0;
        const lay = (n, d) => { n.d = d; if (n.kids) { n.kids.forEach(k => lay(k, d + 1)); n.x = (n.kids[0].x + n.kids[1].x) / 2; } else n.x = leaf++; nodes.push(n); };
        lay(t, 0);
        // Reveal order: root, then each split (both children together), breadth first.
        t.i = 0; const qu = [t]; let i = 0;
        while (qu.length) { const n = qu.shift(); if (n.kids) { i++; n.kids.forEach(k => { k.i = i; qu.push(k); }); order.push(n); } }
        st.order = order;
        const depth = Math.max(...nodes.map(n => n.d)), gx = 70, gy = 78, W = Math.max(420, leaf * gx + 40), Ht = depth * gy + 70;
        const off = (W - (leaf - 1) * gx) / 2, X = n => off + n.x * gx, Y = n => 35 + n.d * gy;
        let edges = '', dots = '';
        nodes.forEach(n => {
          if (n.kids) n.kids.forEach(k => edges += `<line class="fa-e" data-i="${k.i}" pathLength="100" x1="${X(n)}" y1="${Y(n) + 22}" x2="${X(k)}" y2="${Y(k) - 22}" stroke="#9aa6cf" stroke-width="2.5" stroke-linecap="round"/>`);
          const pr = !n.kids && n.v > 1, s = String(n.v), fs = s.length > 4 ? 13 : s.length > 3 ? 15 : 18;
          dots += `<g class="fa-n" data-i="${n.i}" filter="url(#fa-sh)">${pr ? `<circle cx="${X(n)}" cy="${Y(n)}" r="22" fill="url(#fa-gp)"/>` : `<rect x="${X(n) - 28}" y="${Y(n) - 20}" width="56" height="40" rx="12" fill="url(#fa-gc)" stroke="#3653d4" stroke-width="2"/>`}
            <text x="${X(n)}" y="${Y(n) + fs * .36}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${pr ? '#fff' : '#16181f'}" font-family="Fredoka,system-ui,sans-serif">${n.v}</text></g>`;
        });
        $('fa-pic').innerHTML = `<svg viewBox="0 0 ${W} ${Ht}" style="max-height:440px">${DEFS}${edges}${dots}</svg>`;
        showTree();
      };
      const showTree = () => { if (!el.isConnected) return;
        const k = st.k, done = k >= st.order.length, n = st.n, pf = F.primeFactors(n);
        el.querySelectorAll('#fa-pic [data-i]').forEach(e => e.classList.toggle('on', +e.dataset.i <= k));
        const steps = [];
        st.order.slice(0, k).forEach(nd => steps.push(`${nd.v} = ${nd.kids[0].v} × ${nd.kids[1].v}${nd.kids.filter(c => !c.kids).length ? ` — ${nd.kids.filter(c => !c.kids).map(c => c.v).join(' and ')} ${nd.kids.filter(c => !c.kids).length > 1 ? 'are' : 'is'} prime, so ${nd.kids.filter(c => !c.kids).length > 1 ? 'those branches stop' : 'that branch stops'}.` : '.'}`));
        if (n === 1) steps.push('1 is neither prime nor composite, so it has no prime factors.');
        else if (pf.length === 1) steps.push(`${n} is prime: its only factors are 1 and ${n}, so the tree is just ${n}.`);
        else if (done) steps.push(`Every branch ends in a prime (green). Multiply them: ${pf.join(' × ')} = ${n}.`, 'Group repeated primes with powers to write it in index notation.');
        else steps.push(`Split a number that is not prime into two factors. Keep going until every branch ends in a prime.`);
        if (st.note && done) steps.push(`Any factor tree for ${n} ends with the same primes: every whole number greater than 1 has exactly one prime factorisation.`);
        $('fa-s').innerHTML = steps.map(s => `<li>${TT.esc(s)}</li>`).join('');
        $('fa-res').innerHTML = done ? `${n} = ${pf.length > 1 ? pf.join(' × ') + ' = ' : ''}${supH(F.str(n))}` : `${n} = …`;
        $('fa-next').disabled = done;
      };
      const grow = () => { stop(); st.k = 0; showTree(); const go = () => { if (!el.isConnected) return stop(); if (st.k < st.order.length) { st.k++; showTree(); st.timer = setTimeout(go, still ? 300 : 750); } }; st.timer = setTimeout(go, still ? 0 : 450); };
      const newTree = choose => { st.note = !!choose; st.tree = F.tree(st.n, choose); drawTree(); grow(); };

      // ---- HCF & LCM Venn diagram
      const drawVenn = () => {
        const { a, b } = st, v = F.venn(a, b), H = F.hcf(a, b), L = F.lcm(a, b);
        const place = (ps, cx, cy, colr) => ps.map((p, i) => {
          const per = ps.length > 6 ? 3 : 2, row = Math.floor(i / per), col = i % per, nr = Math.ceil(ps.length / per), nc = Math.min(per, ps.length - row * per);
          const x = cx + (col - (nc - 1) / 2) * 44, y = cy + (row - (nr - 1) / 2) * 44, s = String(p), fs = s.length > 3 ? 12 : 17;
          return `<g class="fa-chip" style="animation-delay:${(i * .12 + .1).toFixed(2)}s" filter="url(#fa-sh)"><circle cx="${x}" cy="${y}" r="19" fill="${colr}"/><text x="${x}" y="${y + fs * .36}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="#fff" font-family="Fredoka,system-ui,sans-serif">${p}</text></g>`;
        }).join('');
        const svg = `<svg viewBox="0 0 560 330">${DEFS}
          <rect x="6" y="6" width="548" height="318" rx="16" fill="#fafbfd" stroke="#e3e6ee"/>
          <circle cx="210" cy="170" r="132" fill="url(#fa-va)" stroke="#3653d4" stroke-width="2.5"/>
          <circle cx="350" cy="170" r="132" fill="url(#fa-vb)" stroke="#5f3dc4" stroke-width="2.5"/>
          <text x="120" y="30" text-anchor="middle" font-size="18" font-weight="700" fill="#3653d4" font-family="Fredoka,system-ui,sans-serif">Factors of ${a}</text>
          <text x="440" y="30" text-anchor="middle" font-size="18" font-weight="700" fill="#5f3dc4" font-family="Fredoka,system-ui,sans-serif">Factors of ${b}</text>
          ${place(v.onlyA, 140, 170, '#3653d4')}${place(v.both, 280, 170, '#0b7a4b')}${place(v.onlyB, 420, 170, '#5f3dc4')}
          ${v.both.length ? '' : '<text x="280" y="176" text-anchor="middle" font-size="14" fill="#4b5163">none shared</text>'}
          <text x="280" y="318" text-anchor="middle" font-size="14" fill="#4b5163">Shared primes sit in the overlap</text></svg>`;
        $('fa-pic').innerHTML = svg;
        const ixA = F.index(a), ixB = F.index(b), ps = [...new Set([...ixA, ...ixB].map(x => x[0]))].sort((x, y) => x - y);
        const pw = (ix, p) => (ix.find(x => x[0] === p) || [p, 0])[1], term = (p, e) => p + (e > 1 ? '<sup>' + e + '</sup>' : '');
        const low = ps.filter(p => Math.min(pw(ixA, p), pw(ixB, p))).map(p => term(p, Math.min(pw(ixA, p), pw(ixB, p))));
        const high = ps.map(p => term(p, Math.max(pw(ixA, p), pw(ixB, p))));
        $('fa-res').innerHTML = `<div class="fa-k"><b>${a}</b><span>= ${supH(F.str(a))}</span><b>${b}</b><span>= ${supH(F.str(b))}</span><b style="color:#0b7a4b">HCF</b><span>= ${H}</span><b style="color:#d6336c">LCM</b><span>= ${L}</span></div>`;
        const steps = [
          `HCF: multiply the primes in the overlap only (the ones ${a} and ${b} share): ${v.both.length ? v.both.join(' × ') + ' = ' + H : 'there are none, so the HCF is 1'}.`,
          `LCM: multiply every prime in the diagram, each region once: ${[...v.onlyA, ...v.both, ...v.onlyB].join(' × ') || '1'} = ${L}.`,
          `Index method: HCF takes the lowest power of each shared prime (${low.join(' × ') || '1'}); LCM takes the highest power of every prime (${high.join(' × ')}).`,
          `Check: HCF × LCM = ${H} × ${L} = ${H * L}, and ${a} × ${b} = ${a * b}.`
        ];
        if (H === 1) steps.push(`${a} and ${b} have no common prime factor, so they are co-prime and the LCM is simply ${a} × ${b}.`);
        // Only whole numbers and fixed words go in here, so the <sup> markup is safe.
        $('fa-s').innerHTML = steps.map(s => `<li>${s}</li>`).join('');
      };

      const setup = () => {
        stop();
        el.querySelectorAll('#fa-m button').forEach(x => x.setAttribute('aria-pressed', x.dataset.m === st.mode));
        const inp = (id, v, lab) => `<span><label for="fa-${id}">${lab}</label><input id="fa-${id}" type="number" inputmode="numeric" min="1" max="99999" value="${v}"></span>`;
        if (st.mode === 'tree') {
          $('fa-in').innerHTML = inp('n', st.n, 'Number to factorise');
          $('fa-ch').innerHTML = [36, 72, 100, 360, 1001, 2310, 97, 1024].map(n => `<button class="chip" data-n="${n}">${n}</button>`).join('');
          $('fa-ctl').innerHTML = `<button class="pri" id="fa-grow">Grow the tree</button><button id="fa-next">Next branch</button><button id="fa-diff">A different tree</button>`;
          $('fa-grow').onclick = grow;
          $('fa-next').onclick = () => { stop(); if (st.k < st.order.length) { st.k++; showTree(); } };
          $('fa-diff').onclick = () => newTree(ps => TT.pick(ps));
          newTree();
        } else {
          $('fa-in').innerHTML = inp('a', st.a, 'First number') + inp('b', st.b, 'Second number');
          $('fa-ch').innerHTML = [[12, 18], [84, 90], [36, 48], [24, 35], [60, 72], [126, 300]].map(([a, b]) => `<button class="chip" data-a="${a}" data-b="${b}">${a} and ${b}</button>`).join('');
          $('fa-ctl').innerHTML = '<button id="fa-replay">Replay</button>';
          $('fa-replay').onclick = drawVenn;
          drawVenn();
        }
        $('fa-in').querySelectorAll('input').forEach(x => x.oninput = () => {
          const v = Math.round(+x.value), k = x.id.slice(3);
          if (x.value === '' || !(v >= 1 && v <= 99999)) { $('fa-res').textContent = 'Use whole numbers from 1 to 99 999.'; return; }
          st[k] = v; st.mode === 'tree' ? newTree() : drawVenn();
        });
        $('fa-ch').querySelectorAll('button').forEach(c => c.onclick = () => {
          if (c.dataset.n) { st.n = +c.dataset.n; $('fa-n').value = st.n; newTree(); }
          else { st.a = +c.dataset.a; st.b = +c.dataset.b; $('fa-a').value = st.a; $('fa-b').value = st.b; drawVenn(); }
        });
      };
      el.querySelectorAll('#fa-m button').forEach(x => x.onclick = () => { st.mode = x.dataset.m; setup(); });

      // ---- Challenge
      $('fa-new').onclick = () => {
        q = F.makeQ(TT.level('fa'));
        $('fa-q').textContent = q.t; $('fa-ans').value = ''; $('fa-r').textContent = '';
      };
      $('fa-chk').onclick = () => {
        if (!q) return;
        const res = F.checkQ(q, $('fa-ans').value);
        $('fa-r').className = res.ok ? 'ok' : 'bad'; $('fa-r').textContent = res.msg;
      };
      setup();
    }
  };
})(globalThis.TT = globalThis.TT || {});
