(TT => {
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const lcm = (a, b) => a / gcd(a, b) * b;
  TT.fr = {
    gcd, lcm,
    simplify: (n, d) => { const g = gcd(n, d) || 1, s = d < 0 ? -1 : 1; return [s * n / g, s * d / g]; },
    // -1, 0 or 1 by cross-multiplying (denominators positive).
    compare: (a, b, c, d) => Math.sign(a * d - c * b),
    add: (a, b, c, d) => TT.fr.simplify(a * d + c * b, b * d),
    sub: (a, b, c, d) => TT.fr.simplify(a * d - c * b, b * d),
    toMixed: (n, d) => ({ w: Math.trunc(n / d), n: Math.abs(n % d), d }),
    toImproper: (w, n, d) => [w * d + n, d],
    ofSet: (n, d, total) => total % d ? null : total / d * n,
    // "2 3/4", "3/4", "2", "−1/2" for a fraction in simplest form.
    str(n, d) {
      [n, d] = TT.fr.simplify(n, d);
      const sg = n < 0 ? '−' : '', m = TT.fr.toMixed(Math.abs(n), d);
      return sg + (m.n ? (m.w ? m.w + ' ' : '') + m.n + '/' + d : m.w);
    },
    // "3/4", "2 1/3", "5" → [n, d]; null if not a fraction.
    parse(s) {
      const m = String(s).trim().replace(/[−–]/g, '-').match(/^(-?)(?:(\d+)\s+)?(\d+)(?:\s*\/\s*(\d+))?$/);
      if (!m || m[4] === '0' || (m[2] && !m[4])) return null;
      const sg = m[1] ? -1 : 1, d = m[4] ? +m[4] : 1;
      return [sg * ((m[2] ? +m[2] * d : 0) + +m[3]), d];
    },
    // Working for a/b ± c/d with unlike denominators.
    steps(a, b, c, d, op) {
      const L = lcm(b, d), A = a * L / b, C = c * L / d, R = op === '+' ? A + C : A - C, s = [];
      if (b !== d) s.push(`Make the denominators the same. The lowest common multiple of ${b} and ${d} is ${L}.`, `${a}/${b} = ${A}/${L} and ${c}/${d} = ${C}/${L}`);
      else s.push(`The denominators are already the same (${b}), so just ${op === '+' ? 'add' : 'subtract'} the numerators.`);
      s.push(`${A}/${L} ${op === '+' ? '+' : '−'} ${C}/${L} = ${R}/${L}`);
      const [n, m] = TT.fr.simplify(R, L);
      if (m !== L) s.push(`Simplify: divide top and bottom by ${L / m} to get ${n}/${m}.`);
      if (Math.abs(n) > m) s.push(`Change to a mixed number: ${TT.fr.str(n, m)}.`);
      return s;
    },
    // One challenge for a mode at level 1 Easy, 2 Medium (today's question), 3 Hard. q.key is an answer the checker accepts.
    makeQ(m, lv = 2) {
      const F = TT.fr, r = TT.rint, P = TT.pick, D = () => P([2, 3, 4, 5, 6, 8, 10, 12]);
      let q;
      if (lv === 1) {
        if (m === 'cmp') { const b = P([3, 4, 5, 6, 8]), same = Math.random() < .5, d = same ? b : P([2, 3, 4, 5, 6, 8].filter(x => x !== b)), a = same ? r(1, b - 1) : 1; let c = same ? r(1, b - 1) : 1; if (same && c === a) c = a === 1 ? 2 : a - 1; q = { t: `Which is bigger, ${a}/${b} or ${c}/${d}? Type it.`, cmp: [a, b, c, d] }; }
        else if (m === 'eq') { const b = P([2, 3, 4, 5]), a = r(1, b - 1), k = r(2, 3); q = { t: `${a}/${b} = ?/${b * k}`, ans: [a * k, b * k], top: true }; }
        else if (m === 'add') { const b = r(3, 10), sub = Math.random() < .5, a = r(sub ? 2 : 1, b - 1), c = sub ? r(1, a - 1) : r(1, b - a); q = { t: `${a}/${b} ${sub ? '−' : '+'} ${c}/${b} = ? (simplest form)`, ans: sub ? F.sub(a, b, c, b) : F.add(a, b, c, b), simp: true }; }
        else if (m === 'mix') { const d = r(2, 5), w = r(1, 2), n = r(1, d - 1); q = Math.random() < .5 ? { t: `Write ${w * d + n}/${d} as a mixed number.`, ans: [w * d + n, d], mixed: true } : { t: `Write ${w} ${n}/${d} as an improper fraction.`, ans: [w * d + n, d], improper: true }; }
        else { const d = r(2, 4), t = d * r(2, 5); q = { t: `What is 1/${d} of ${t}?`, ans: [t / d, 1] }; }
      } else if (lv === 3) { const k = r(0, F.hard[m].length - 1); q = { ...F.hard[m][k](), kind: k }; }
      else {
        if (m === 'cmp') { const b = D(), d = D(), a = r(1, b - 1), c = r(1, d - 1); q = { t: `Which is bigger, ${a}/${b} or ${c}/${d}? Type it (or = if they are equal).`, cmp: [a, b, c, d] }; }
        else if (m === 'eq') { const b = D(), a = r(1, b - 1), k = r(2, 5); q = { t: `${a}/${b} = ?/${b * k}`, ans: [a * k, b * k], top: true }; }
        else if (m === 'add') { const b = D(), d = P([b, D()]), a = r(1, b - 1), c = r(1, d - 1), sub = F.compare(a, b, c, d) > 0 && Math.random() < .5; q = { t: `${a}/${b} ${sub ? '−' : '+'} ${c}/${d} = ? (simplest form)`, ans: sub ? F.sub(a, b, c, d) : F.add(a, b, c, d), simp: true }; }
        else if (m === 'mix') { const d = r(2, 9), w = r(1, 5), n = r(1, d - 1); q = Math.random() < .5 ? { t: `Write ${w * d + n}/${d} as a mixed number.`, ans: [w * d + n, d], mixed: true } : { t: `Write ${w} ${n}/${d} as an improper fraction.`, ans: [w * d + n, d], improper: true }; }
        else { const d = r(2, 6), n = r(1, d - 1), t = d * r(2, 8); q = { t: `What is ${n}/${d} of ${t}?`, ans: [n * t / d, 1] }; }
      }
      if (q.cmp) { const [a, b, c, d] = q.cmp, s = F.compare(a, b, c, d); q.key = s > 0 ? `${a}/${b}` : s < 0 ? `${c}/${d}` : '='; }
      else q.key = q.top ? String(q.ans[0]) : q.bot ? String(q.ans[1]) : q.improper ? q.ans[0] + '/' + q.ans[1] : F.str(...q.ans);
      return q;
    },
    // Hard kinds per mode, each built from explicit numbers so checks can feed fixed cases.
    hardQ: {
      near: (a, b, c, d) => ({ t: `Which is bigger, ${a}/${b} or ${c}/${d}? Type it (or = if they are equal).`, cmp: [a, b, c, d], why: `Common denominator ${lcm(b, d)}: ${a * lcm(b, d) / b}/${lcm(b, d)} and ${c * lcm(b, d) / d}/${lcm(b, d)}.` }),
      scale: (a, b, D) => { const [n, d] = TT.fr.simplify(a, b); return { t: `${a}/${b} = ?/${D}`, ans: [n * D / d, D], top: true, why: `Simplify first: ${a}/${b} = ${n}/${d}. Then ${D} ÷ ${d} = ${D / d}, so ${n} × ${D / d} = ${n * D / d}.` }; },
      bot: (n, N, D) => ({ t: `${n}/? = ${N}/${D}`, ans: [n, n * D / N], bot: true, why: `${N} ÷ ${n} = ${N / n}, so the bottom is ${D} ÷ ${N / n} = ${n * D / N}.` }),
      simplest: (a, b) => ({ t: `Write ${a}/${b} in its simplest form.`, ans: TT.fr.simplify(a, b), simp: true, why: `The highest common factor of ${a} and ${b} is ${TT.fr.gcd(a, b)}.` }),
      mixedAdd: (w1, a, b, w2, c, d, sub) => { const x = [w1 * b + a, b], y = [w2 * d + c, d]; return { t: `${w1} ${a}/${b} ${sub ? '−' : '+'} ${w2} ${c}/${d} = ? (simplest form)`, ans: sub ? TT.fr.sub(...x, ...y) : TT.fr.add(...x, ...y), simp: true, why: `As improper fractions: ${x[0]}/${b} ${sub ? '−' : '+'} ${y[0]}/${d}, over ${lcm(b, d)}.` }; },
      three: (a, b, c, d, e, f) => { const s = TT.fr.add(a, b, c, d), R = TT.fr.sub(...s, e, f); return { t: `${a}/${b} + ${c}/${d} − ${e}/${f} = ? (simplest form)`, ans: R, simp: true, why: `Common denominator ${lcm(lcm(b, d), f)}. ${a}/${b} + ${c}/${d} = ${TT.fr.str(...s)}, then take away ${e}/${f}.` }; },
      rest: (who, a, b, c, d) => { const R = TT.fr.simplify((b - a) * (d - c), b * d); return { t: `${who} spent ${a}/${b} of his money on food and ${c}/${d} of the remainder on a book. What fraction of his money was left?`, ans: R, simp: true, why: `Left after food: ${b - a}/${b}. Left after the book: ${d - c}/${d} of ${b - a}/${b} = ${TT.fr.str(...R)}.` }; },
      toMixed: (n, d) => ({ t: `Write ${n}/${d} as a mixed number in simplest form.`, ans: TT.fr.simplify(n, d), mixed: true, simp: true, why: `${n} ÷ ${d} = ${Math.floor(n / d)} remainder ${n % d}, then simplify the fraction part.` }),
      count: (w, n, d) => ({ t: `How many ${{ 3: 'thirds', 4: 'quarters', 5: 'fifths', 6: 'sixths', 8: 'eighths' }[d]} are there in ${w} ${n}/${d}?`, ans: [w * d + n, 1], why: `${w} × ${d} + ${n} = ${w * d + n}.` }),
      whole: (n, d, part) => ({ t: `${n}/${d} of a number is ${part}. What is the number?`, ans: [part * d / n, 1], why: `1/${d} is ${part} ÷ ${n} = ${part / n}, so the number is ${part / n} × ${d} = ${part * d / n}.` }),
      notRed: (n, d, red) => ({ t: `${n}/${d} of the sweets in a jar are red. There are ${red} red sweets. How many sweets are not red?`, ans: [red / n * (d - n), 1], why: `1/${d} is ${red} ÷ ${n} = ${red / n}. Not red is ${d - n}/${d}: ${d - n} × ${red / n} = ${red / n * (d - n)}.` }),
      before: (a, b, c, d, left) => { const f = (b - a) * (d - c), den = b * d; return { t: `Mei gave away ${a}/${b} of her stickers, then ${c}/${d} of the remainder. She had ${left} stickers left. How many did she have at first?`, ans: [left * den / f, 1], why: `Left: ${d - c}/${d} of ${b - a}/${b} = ${TT.fr.str(f, den)} of the stickers = ${left}. So at first: ${left} ÷ ${TT.fr.str(f, den)} = ${left * den / f}.` }; }
    },
    // {ok, msg} for a typed answer to a makeQ question.
    checkQ(q, raw) {
      const F = TT.fr, why = q.why ? ' ' + q.why : '';
      raw = String(raw).trim();
      if (q.cmp) {
        const [a, b, c, d] = q.cmp, s = F.compare(a, b, c, d), want = s > 0 ? `${a}/${b}` : s < 0 ? `${c}/${d}` : '=';
        const ok = raw.replace(/\s/g, '') === want || (s === 0 && raw === '=');
        return { ok, msg: ok ? `Correct! ${a}/${b} ${['<', '=', '>'][s + 1]} ${c}/${d}.` + why : `Not yet. Change both to ${lcm(b, d)}ths and compare the tops.` };
      }
      const p = q.top ? (/^\d+$/.test(raw) ? [+raw, q.ans[1]] : F.parse(raw)) : q.bot ? (/^\d+$/.test(raw) ? [q.ans[0], +raw] : F.parse(raw)) : F.parse(raw);
      if (!p) return { ok: false, msg: 'Type a fraction like 3/4, a mixed number like 1 1/2, or a whole number.' };
      const same = F.compare(p[0], p[1], q.ans[0], q.ans[1]) === 0 && p[1] !== 0, simp = F.gcd(p[0], p[1]) === 1;
      if (!same) return { ok: false, msg: `Not yet. The answer is ${q.top ? q.ans[0] + '/' + q.ans[1] : q.bot ? q.ans[1] : F.str(...q.ans)}.` + (why || ' Look at the working on the left.') };
      if (q.top && p[1] !== q.ans[1]) return { ok: false, msg: `Equal value, but the bottom must be ${q.ans[1]}.` };
      if (q.bot && p[0] !== q.ans[0]) return { ok: false, msg: `Equal value, but the top must be ${q.ans[0]}.` };
      if (q.simp && !simp) return { ok: false, msg: 'Right value! Now simplify it.' };
      if (q.mixed && !/\d+\s+\d+\/\d+|^\d+$/.test(raw)) return { ok: false, msg: 'Right value! Now write it as a mixed number, e.g. 2 1/3.' };
      if (q.improper && /\s/.test(raw)) return { ok: false, msg: 'Right value! Now write it as an improper fraction, e.g. 7/3.' };
      return { ok: true, msg: 'Correct!' + why };
    }
  };
  const F = TT.fr, H = F.hardQ, R = TT.rint, PK = TT.pick;
  // Random Hard question makers per mode; numbers chosen so every answer is a whole number or a proper fraction.
  F.hard = {
    cmp: [
      () => { const b = R(7, 13); let d = R(7, 13); if (d === b) d++; return H.near(b - R(1, 2), b, d - R(1, 2), d); },
      () => { const b = R(5, 12), k = R(2, 4), a = R(1, b - 1), c = a * k + PK([-1, 0, 1]); return Math.random() < .5 ? H.near(a, b, c, b * k) : H.near(c, b * k, a, b); },
      () => { const b = R(5, 11), d = R(5, 11), a = Math.ceil(b / 2), c = Math.ceil(d / 2); return b * c === a * d ? H.near(a, b, c + 1 < d ? c + 1 : c - 1, d) : H.near(a, b, c, d); }
    ],
    eq: [
      () => { const d = PK([3, 4, 5, 6, 7, 8]), n = R(1, d - 1), k = R(2, 5), D = d * PK([3, 5, 7].filter(x => x !== k)); return H.scale(n * k, d * k, D); },
      () => { const d = PK([3, 4, 5, 7, 9]), n = R(1, d - 1), k = R(3, 9); return H.bot(n, n * k, d * k); },
      () => { const d = PK([7, 9, 11, 13]), n = R(2, d - 1), k = PK([6, 8, 12, 14, 15]); return H.simplest(n * k, d * k); }
    ],
    add: [
      () => { const b = PK([3, 4, 5, 6]), d = PK([2, 3, 4, 8].filter(x => x !== b)); return H.mixedAdd(R(1, 4), R(1, b - 1), b, R(1, 3), R(1, d - 1), d, false); },
      () => { const b = PK([4, 5, 6, 8]), d = PK([3, 2, 7].filter(x => x !== b)), a = R(1, b - 1), c = R(1, d - 1), w1 = R(3, 6), w2 = R(1, w1 - 1); return H.mixedAdd(w1, a, b, w2, c, d, true); },
      () => { const f = PK([4, 6, 12]); return H.three(1, 2, PK([1, 2]), 3, R(1, f / 2), f); },
      () => { const b = PK([3, 4, 5]), d = PK([2, 3, 4, 5]); return H.rest(PK(['Ali', 'Ravi', 'Ben']), R(1, b - 1), b, R(1, d - 1), d); }
    ],
    mix: [
      () => { const d = PK([4, 6, 8, 10, 12]), w = R(3, 12), n = PK([...Array(d - 1).keys()].map(x => x + 1).filter(x => F.gcd(x, d) > 1)); return H.toMixed(w * d + n, d); },
      () => { const d = PK([3, 4, 5, 6, 8]); return H.count(R(4, 15), R(1, d - 1), d); }
    ],
    set: [
      () => { const d = R(3, 9), n = R(2, d - 1); return H.whole(n, d, n * R(3, 12)); },
      () => { const d = R(3, 8), n = R(1, d - 1); return H.notRed(n, d, n * R(2, 9)); },
      () => { const b = PK([3, 4, 5]), d = PK([2, 3, 4]), a = R(1, b - 1), c = R(1, d - 1), f = (b - a) * (d - c), den = b * d, g = F.gcd(f, den); return H.before(a, b, c, d, f / g * R(2, 6)); }
    ]
  };
  const MODES = { cmp: 'Compare', eq: 'Equivalent', add: 'Add & subtract', mix: 'Mixed ↔ improper', set: 'Fraction of a set' };
  TT.qmakers.fractions = {
    make(level) {
      const q = F.makeQ(PK(Object.keys(MODES)), level);
      return { q: q.t.replace(/ Type it.*$/, q.cmp ? ' (Write = if they are equal.)' : ''), a: q.top || q.bot ? q.ans.join('/') : q.key === '=' ? 'They are equal' : q.key };
    }
  };

  TT.tools.fractions = {
    name: 'Fraction lab', subject: 'Maths', level: 'P2–P6', blurb: 'Fraction bars and circles: compare, find equivalents, add and subtract, mixed numbers and fractions of a set.',
    mount(el) {
      const st = { mode: 'cmp', pie: false, a: 3, b: 4, c: 2, d: 3, k: 3, op: '+', t: 12 };
      let q = null;
      el.innerHTML = `
      <style>
        .fr-pics svg{width:100%;display:block;margin-bottom:8px}
        .fr-in{display:flex;flex-wrap:wrap;gap:10px;align-items:end}
        .fr-in label{margin:0;font-size:14px}
        .fr-in input,.fr-in select{width:76px!important;text-align:center;font-size:20px!important}
        .fr-in .op{font:600 28px Fredoka,sans-serif;padding-bottom:4px}
      </style>
      <div class="seg" id="fr-m">${Object.entries(MODES).map(([k, v]) => `<button data-m="${k}">${v}</button>`).join('')}</div>
      <div class="split" style="margin-top:12px">
        <div>
          <div class="fr-in" id="fr-in"></div>
          <div class="row"><label><input type="checkbox" id="fr-pie"> Show as circles</label></div>
          <div class="fr-pics" id="fr-p" role="img" aria-label="Fraction pictures"></div>
        </div>
        <div class="panel">
          <div class="big" id="fr-big" aria-live="polite"></div>
          <ol class="steps" id="fr-s"></ol>
          <div class="card">
            <b>Challenge</b>
            <p id="fr-q">Press New challenge.</p>
            <div class="row"><label for="fr-ans" style="margin:0">Answer</label><input id="fr-ans" placeholder="e.g. 3/4 or 1 1/2"><button id="fr-chk">Check</button><button class="pri" id="fr-new">New challenge</button>${TT.levelSel('fr')}</div>
            <p id="fr-r" aria-live="polite"></p>
          </div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id);
      const COL = ['#ffcc29', '#7d96ff', '#4fd19a'];
      // n/d as bars (one bar per whole) or circles; fixed colours on a white base so both themes read.
      const pic = (n, d, ci = 0, label = '') => {
        const wholes = Math.max(1, Math.ceil(n / d)), c = COL[ci];
        if (wholes > 12 || d > 24) return `<div><b>${label}</b><p>Too many parts to draw. Pictures show up to 12 wholes and 24 parts; the numbers still work.</p></div>`;
        let h = '';
        for (let w = 0; w < wholes; w++) {
          const sh = Math.min(d, n - w * d);
          if (st.pie) {
            const cx = 50 + w * 110;
            for (let i = 0; i < d; i++) {
              const a0 = i / d * 2 * Math.PI, a1 = (i + 1) / d * 2 * Math.PI, P = a => `${cx + 45 * Math.sin(a)} ${50 - 45 * Math.cos(a)}`;
              h += d === 1 ? `<circle cx="${cx}" cy="50" r="45" fill="${sh > 0 ? c : '#fff'}" stroke="#14161f" stroke-width="2"/>`
                : `<path d="M${cx} 50L${P(a0)}A45 45 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${P(a1)}Z" fill="${i < sh ? c : '#fff'}" stroke="#14161f" stroke-width="2"/>`;
            }
          } else for (let i = 0; i < d; i++) h += `<rect x="${4 + i * 392 / d}" y="${4 + w * 44}" width="${392 / d}" height="36" fill="${i < sh ? c : '#fff'}" stroke="#14161f" stroke-width="2"/>`;
        }
        const H = st.pie ? 100 : wholes * 44 + 4, Wd = st.pie ? wholes * 110 - 10 : 400;
        return `<div><b>${label}</b><svg viewBox="0 0 ${Wd} ${H}" style="max-width:${st.pie ? wholes * 140 + 'px' : '100%'}">${h}</svg></div>`;
      };
      const num = (id, v, lab, min = 0, max = 99) => `<span><label for="fr-${id}">${lab}</label><input id="fr-${id}" type="number" inputmode="numeric" min="${min}" max="${max}" value="${v}"></span>`;
      const fracIn = (n, d, ln) => `${num(n, st[n], ln + ' top', 0, 99)}<span class="op">/</span>${num(d, st[d], ln + ' bottom', 1, 24)}`;
      const inputs = () => {
        const m = st.mode;
        $('fr-in').innerHTML = m === 'cmp' ? fracIn('a', 'b', 'A') + '<span class="op">vs</span>' + fracIn('c', 'd', 'B')
          : m === 'eq' ? fracIn('a', 'b', 'Fraction') + '<span class="op">×</span>' + num('k', st.k, 'Multiply by', 1, 12)
          : m === 'add' ? fracIn('a', 'b', 'A') + `<span><label for="fr-op">Sign</label><select id="fr-op"><option${st.op === '+' ? ' selected' : ''}>+</option><option value="-"${st.op === '-' ? ' selected' : ''}>−</option></select></span>` + fracIn('c', 'd', 'B')
          : m === 'mix' ? fracIn('a', 'b', 'Improper')
          : fracIn('a', 'b', 'Fraction') + '<span class="op">of</span>' + num('t', st.t, 'How many', 1, 60);
        $('fr-in').querySelectorAll('input,select').forEach(x => x.oninput = () => {
          const k = x.id.slice(3), v = k === 'op' ? x.value : Math.round(+x.value);
          if (k === 'op' || (Number.isFinite(v) && x.value !== '')) st[k] = v;
          draw();
        });
      };
      const draw = () => {
        const a = Math.max(0, st.a), c = Math.max(0, st.c), k = Math.max(1, st.k), t = Math.max(1, st.t), b = Math.max(1, Math.min(24, st.b)), d = Math.max(1, Math.min(24, st.d)), m = st.mode;
        el.querySelectorAll('#fr-m button').forEach(x => x.setAttribute('aria-pressed', x.dataset.m === m));
        let pics = '', big = '', steps = [];
        if (a > 99 || c > 99) { $('fr-big').textContent = 'Use numbers up to 99.'; return; }
        if (m === 'cmp') {
          const r = F.compare(a, b, c, d), L = lcm(b, d), sym = ['<', '=', '>'][r + 1];
          pics = pic(a, b, 0, `${a}/${b}`) + pic(c, d, 1, `${c}/${d}`);
          big = `${a}/${b} ${sym} ${c}/${d}`;
          steps = [b === d ? `Same denominator, so compare the numerators: ${a} ${sym} ${c}.` : a === c && a ? `Same numerator: fewer, bigger pieces win. Sixths are bigger than eighths, so ${a}/${Math.min(b, d)} is bigger.` : `Give them a common denominator, ${L}: ${a}/${b} = ${a * L / b}/${L} and ${c}/${d} = ${c * L / d}/${L}.`,
            `Then compare ${a * L / b} and ${c * L / d}: so ${a}/${b} ${sym} ${c}/${d}.`, 'The bars are the same length (one whole), so you can see which shaded part is longer.'];
        } else if (m === 'eq') {
          const [sn, sd] = F.simplify(a, b);
          pics = pic(a, b, 0, `${a}/${b}`) + pic(a * k, b * k, 1, `${a * k}/${b * k}`) + (sd !== b ? pic(sn, sd, 2, `${sn}/${sd} (simplest form)`) : '');
          big = `${a}/${b} = ${a * k}/${b * k}`;
          steps = [`Multiply the top and the bottom by ${k}: ${a} × ${k} = ${a * k}, ${b} × ${k} = ${b * k}.`, `Each piece is cut into ${k}, so there are ${k} times as many pieces, but the shaded amount is the same.`,
            sd !== b ? `Simplest form: divide top and bottom by ${b / sd} to get ${sn}/${sd}.` : `${a}/${b} is already in simplest form: ${a} and ${b} have no common factor except 1.`];
        } else if (m === 'add') {
          const R = st.op === '+' ? F.add(a, b, c, d) : F.sub(a, b, c, d), L = lcm(b, d);
          pics = pic(a * L / b, L, 0, `${a}/${b} = ${a * L / b}/${L}`) + pic(c * L / d, L, 1, `${c}/${d} = ${c * L / d}/${L}`) + (R[0] >= 0 ? pic(R[0] * L / R[1], L, 2, 'Answer') : '');
          big = `${a}/${b} ${st.op === '+' ? '+' : '−'} ${c}/${d} = ${F.str(...R)}`;
          steps = R[0] < 0 ? ['The second fraction is bigger, so the answer is less than 0. At primary level, subtract the smaller fraction from the bigger one.'] : F.steps(a, b, c, d, st.op);
        } else if (m === 'mix') {
          const mx = F.toMixed(a, b);
          pics = pic(a, b, 0, `${a}/${b}`);
          big = `${a}/${b} = ${mx.w ? mx.w + (mx.n ? ' ' + mx.n + '/' + b : '') : mx.n + '/' + b}`;
          steps = a < b ? [`${a}/${b} is a proper fraction: the top is smaller than the bottom, so it is less than 1 whole.`]
            : [`${b} ${b === 1 ? 'piece makes' : 'pieces make'} 1 whole. ${a} ÷ ${b} = ${mx.w} remainder ${mx.n}.`, `So ${a}/${b} = ${mx.w} whole${mx.w > 1 ? 's' : ''}${mx.n ? ` and ${mx.n}/${b}` : ''}.`,
              `Back again: ${mx.w} × ${b} + ${mx.n} = ${a}, so ${mx.w}${mx.n ? ' ' + mx.n + '/' + b : ''} = ${a}/${b}.`];
        } else {
          const ans = F.ofSet(a, b, t);
          const per = t / b;
          let h = '';
          if (ans != null && t <= 60) for (let g = 0; g < b; g++) {
            const gx = (g % 6) * 66, gy = Math.floor(g / 6) * 70;
            h += `<rect x="${gx + 2}" y="${gy + 2}" width="62" height="66" rx="10" fill="${g < a ? '#fff3c4' : '#fff'}" stroke="#14161f" stroke-width="2"/>`;
            for (let i = 0; i < per; i++) h += `<circle cx="${gx + 12 + (i % 4) * 14}" cy="${gy + 14 + Math.floor(i / 4) * 14}" r="5.5" fill="${g < a ? '#e4002b' : '#8a8f9c'}"/>`;
          }
          pics = `<svg viewBox="0 0 400 ${Math.ceil(b / 6) * 70 + 4}">${h}</svg>`;
          big = ans == null ? `${t} cannot be split into ${b} equal groups` : `${a}/${b} of ${t} = ${ans}`;
          steps = ans == null ? [`Pick a number of things that ${b} divides exactly, e.g. ${b * 3}.`] : [`Split ${t} into ${b} equal groups: ${t} ÷ ${b} = ${per} in each group.`, `Take ${a} group${a === 1 ? '' : 's'}: ${a} × ${per} = ${ans}.`];
          if (ans != null && Math.ceil(per / 4) * 14 + 8 > 66) pics = `<p class="note">Too many to draw. ${t} ÷ ${b} = ${per} in each group.</p>`;
        }
        $('fr-p').innerHTML = pics; $('fr-big').textContent = big;
        $('fr-s').innerHTML = steps.map(s => `<li>${TT.esc(s)}</li>`).join('');
      };
      el.querySelectorAll('#fr-m button').forEach(x => x.onclick = () => {
        st.mode = x.dataset.m;
        Object.assign(st, { cmp: { a: 3, b: 4, c: 2, d: 3 }, eq: { a: 2, b: 3, k: 2 }, add: { a: 1, b: 2, c: 1, d: 3 }, mix: { a: 11, b: 4 }, set: { a: 2, b: 3, t: 12 } }[st.mode]);
        q = null; $('fr-q').textContent = 'Press New challenge.'; $('fr-r').textContent = '';
        inputs(); draw();
      });
      $('fr-pie').onchange = e => { st.pie = e.target.checked; draw(); };
      $('fr-new').onclick = () => {
        q = F.makeQ(st.mode, TT.level('fr'));
        $('fr-q').textContent = q.t; $('fr-ans').value = ''; $('fr-r').textContent = '';
      };
      $('fr-chk').onclick = () => {
        if (!q) return;
        const res = F.checkQ(q, $('fr-ans').value);
        $('fr-r').textContent = res.msg; $('fr-r').className = res.ok ? 'ok' : 'bad';
      };
      inputs(); draw();
    }
  };
})(globalThis.TT = globalThis.TT || {});
