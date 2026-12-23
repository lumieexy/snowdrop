(TT => {
  // ---- Pure logic (tested in checks/graphs-geometry-tools.js) ----
  // All of it works on decimal digit strings, never on floats, so 0.1, 1.005 and 9.995 round the way a pupil expects.
  // A number is { neg, dig, p }: the value is 0.dig shifted so that the first p digits are the whole-number part.
  TT.sfParse = input => {
    const s = String(input).replace(/[\s,]/g, '').replace(/−/g, '-').replace(/[x×*·]10\^?/i, 'e').replace(/⁻/g, '-').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c));
    const m = /^([+-]?)(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/i.exec(s);
    if (!m || !(m[2] || m[3]) || (m[4] && Math.abs(parseInt(m[4], 10)) > 60)) return null; // a huge power would build a huge string
    let dig = (m[2] || '') + (m[3] || ''), p = (m[2] || '').length + (m[4] ? parseInt(m[4], 10) : 0);
    if (p > dig.length) dig += '0'.repeat(p - dig.length);
    if (p < 1) { dig = '0'.repeat(1 - p) + dig; p = 1; }
    while (p > 1 && dig[0] === '0') { dig = dig.slice(1); p--; }
    while (dig.length > p && dig.endsWith('0')) dig = dig.slice(0, -1);
    const zero = !/[1-9]/.test(dig);
    return { neg: m[1] === '-' && !zero, dig, p, zero };
  };
  // Plain decimal text, e.g. '-0.00045' or '3200000'.
  TT.sfPlain = n => (n.neg ? '-' : '') + n.dig.slice(0, n.p) + (n.dig.length > n.p ? '.' + n.dig.slice(n.p) : '');
  // Group whole-number digits in threes with thin spaces for reading: 3200000 → '3 200 000'.
  TT.sfGroup = t => t.replace(/^(-?)(\d+)/, (_, s, w) => s + w.replace(/\B(?=(\d{3})+(?!\d))/g, ' '));
  // Standard form A × 10ⁿ with 1 ≤ A < 10.
  TT.sfStd = input => {
    const n = typeof input === 'object' ? input : TT.sfParse(input);
    if (!n) throw new Error('That is not a number');
    if (n.zero) throw new Error('0 cannot be written in standard form');
    const f = n.dig.search(/[1-9]/), rest = n.dig.slice(f + 1).replace(/0+$/, '');
    const A = (n.neg ? '-' : '') + n.dig[f] + (rest ? '.' + rest : ''), e = n.p - 1 - f;
    return { A, n: e, moves: Math.abs(e), dir: e > 0 ? 'left' : e < 0 ? 'right' : 'none', text: `${A.replace('-', '−')} × 10${TT.sfSup(e)}` };
  };
  TT.sfSup = e => String(e).replace(/-/g, '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  // A × 10ⁿ back to an ordinary number (string).
  TT.sfFromStd = (A, e) => { const n = TT.sfParse(`${A}e${e}`); if (!n) throw new Error('That is not a number'); return TT.sfPlain(n); };
  // Round to `places` significant figures ('sf') or decimal places ('dp'), half away from zero as taught in school.
  // Returns the answer, the plain text of the input, and where (in that text) the last kept digit and the deciding digit are.
  TT.sfRound = (input, places, mode = 'sf') => {
    const n = typeof input === 'object' ? input : TT.sfParse(input);
    if (!n) throw new Error('That is not a number');
    if (!(Number.isInteger(places) && places >= (mode === 'sf' ? 1 : 0))) throw new Error('Choose ' + (mode === 'sf' ? '1 or more significant figures' : '0 or more decimal places'));
    const plain = TT.sfPlain(n), off = n.neg ? 1 : 0, at = i => off + (i < n.p ? i : i + 1); // digit index → index in `plain`
    const first = n.zero ? n.p - 1 : n.dig.search(/[1-9]/), K = mode === 'sf' ? first + places : n.p + places;
    const dig = n.dig.padEnd(K + 1, '0'), decide = +dig[K];
    let R = BigInt(dig.slice(0, K) || '0') + (decide >= 5 ? 1n : 0n), scale = K - n.p;
    // 9.96 → 10 (2 s.f.): the carry adds a digit in front, so one trailing digit is no longer significant.
    if (mode === 'sf' && !n.zero && R.toString().replace(/^0+/, '').length > places && scale > 0) { R /= 10n; scale--; }
    let out;
    if (scale <= 0 || (mode === 'sf' && n.zero)) out = R === 0n ? '0' : R.toString() + '0'.repeat(-scale);
    else { const t = R.toString().padStart(scale + 1, '0'); out = t.slice(0, -scale) + '.' + t.slice(-scale); }
    const neg = n.neg && /[1-9]/.test(out);
    return { result: (neg ? '-' : '') + out, plain, keep: K >= 1 ? at(K - 1) : -1, decide: K < n.dig.length ? at(K) : -1, decideDigit: decide, up: decide >= 5, first: at(first) };
  };

  // ---- Challenges for the to / from / round modes. lvl 1 Easy, 2 Medium (the original sets), 3 Hard.
  // { t: 'std' | 'num' | 'round', q, a, why }: 'std' wants standard form, 'num' an ordinary number, 'round' keeps the digits shown.
  const pretty = t => TT.sfGroup(t).replace('-', '−');
  const eqNum = (u, a) => { const x = TT.sfParse(u), y = TT.sfParse(a); return !!x && !!y && TT.sfPlain(x) === TT.sfPlain(y); };
  const stdOf = (digits, e) => TT.sfStd(TT.sfParse(`${digits}e${e}`));   // exact: digits × 10^e
  const X = (A, e) => `${A} × 10${TT.sfSup(e)}`;
  const roundQ = (x, k, m) => { const R = TT.sfRound(x, k, m);
    return { t: 'round', q: `Round ${pretty(x)} to ${k} ${m === 'sf' ? 'significant figure' : 'decimal place'}${k === 1 ? '' : 's'}.`, a: R.result, why: `${pretty(x)} ≈ ${pretty(R.result)}: the deciding digit is ${R.decideDigit}, so round ${R.up ? 'up' : 'down'}.` }; };
  TT.sfQ = {
    make(mode, lvl) {
      const H = lvl === 3, E = lvl === 1;
      if (mode === 'to') {
        if (E) { const A = String(TT.rint(2, 9)), e = TT.pick([-3, -2, -1, 2, 3, 4]), plain = TT.sfFromStd(A, e);
          return { t: 'std', q: `Write ${pretty(plain)} in standard form (type e.g. 4 × 10^3 or 4e3).`, a: `${A}e${e}`, why: `${pretty(plain)} = ${X(A, e)}: count how many places the decimal point moves.` }; }
        if (!H) { const A = (TT.rint(11, 99) / 10).toString(), e = TT.pick([-6, -5, -4, -3, 3, 4, 5, 6, 7]), plain = TT.sfFromStd(A, e);
          return { t: 'std', q: `Write ${pretty(plain)} in standard form (type e.g. 4.5 × 10^-3 or 4.5e-3).`, a: `${A}e${e}`, why: `${pretty(plain)} = ${A} × 10${TT.sfSup(e)}.` }; }
        const kind = TT.pick(['long', 'times', 'divide', 'fix']), tip = ' Give the answer in standard form (e.g. 4.5 × 10^-3).';
        if (kind === 'long') { const d = TT.rint(1001, 9999), A = TT.sfPlain(TT.sfParse(`${d}e-3`)), e = TT.pick([-9, -8, -7, 8, 9, 10, 11]), plain = TT.sfFromStd(A, e);
          return { t: 'std', kind, q: `Write ${pretty(plain)} in standard form (type e.g. 4.5 × 10^-3).`, a: `${A}e${e}`, why: `${pretty(plain)} = ${X(A, e)}.` }; }
        if (kind === 'times') { const a = TT.rint(11, 99), b = TT.rint(11, 99), m = TT.rint(-8, 9), n = TT.rint(-8, 9), r = stdOf(a * b, m + n - 2);
          return { t: 'std', kind, p: { a, b, m, n }, q: `Work out (${X(a / 10, m)}) × (${X(b / 10, n)}).` + tip, a: `${r.A}e${r.n}`,
            why: `${a / 10} × ${b / 10} = ${a * b / 100} and 10${TT.sfSup(m)} × 10${TT.sfSup(n)} = 10${TT.sfSup(m + n)}, so the answer is ${r.text}.` }; }
        if (kind === 'divide') { const c = TT.rint(11, 99), b = TT.rint(11, 49), m = TT.rint(-6, 9), n = TT.rint(-6, 9), top = stdOf(c * b, m + n - 2), r = stdOf(c, m - 1);
          return { t: 'std', kind, p: { c, b, m, n }, q: `Work out (${top.text}) ÷ (${X(b / 10, n)}).` + tip, a: `${r.A}e${r.n}`,
            why: `Divide the numbers and subtract the powers: the answer is ${r.text}.` }; }
        const d = TT.rint(11, 999), sh = TT.pick([-2, -1, 1, 2]), e = TT.rint(-6, 6), A0 = TT.sfPlain(TT.sfParse(`${d}e${sh - (d > 99 ? 2 : 1)}`)), r = TT.sfStd(TT.sfParse(`${A0}e${e}`));
        if (r.n === e) return TT.sfQ.make(mode, lvl);
        return { t: 'std', kind, p: { A0, e }, q: `${X(A0, e)} is not in standard form. Write it in standard form.` + tip, a: `${r.A}e${r.n}`, why: `${A0} = ${X(r.A, r.n - e)}, so the whole number is ${r.text}.` };
      }
      if (mode === 'from') {
        let A, e;
        if (E) { A = String(TT.rint(2, 9)); e = TT.pick([1, 2, 3]); }
        else if (!H) { A = (TT.rint(11, 99) / 10).toString(); e = TT.pick([-5, -4, -3, -2, 2, 3, 4, 5, 6]); }
        else if (Math.random() < .6) { A = TT.sfPlain(TT.sfParse(`${TT.rint(1001, 9999)}e-3`)); e = TT.pick([-8, -7, -6, 6, 7, 8, 9]); }
        else { const d = TT.rint(11, 999); A = TT.sfPlain(TT.sfParse(`${d}e${TT.pick([-3, -4])}`)); e = TT.pick([-5, -4, 4, 5, 6]); }   // A < 1: not standard form, still a number
        const plain = TT.sfFromStd(A, e);
        return { t: 'num', q: `Write ${X(A, e)} as an ordinary number.`, a: plain, why: `${X(A, e)} = ${pretty(plain)}.` };
      }
      if (E) return Math.random() < .5 ? roundQ(String(TT.rint(101, 999) / 100), 1, 'dp') : roundQ(String(TT.rint(11, 999)), 1, 'sf');
      if (!H) {
        const mode2 = TT.pick(['sf', 'dp']), k = TT.rint(1, 4), x = TT.pick([String(TT.rint(1001, 99999) / 1000), '0.00' + TT.rint(1001, 9999), String(TT.rint(10001, 999999)), String(TT.rint(1001, 99999) / 100)]);
        return roundQ(x, k, mode2 === 'dp' && (/^\d+$/.test(x) || x.startsWith('0.00')) ? 'sf' : mode2);
      }
      const kind = TT.pick(['carry', 'big', 'tiny', 'tostd']);
      if (kind === 'carry') { const k = TT.rint(2, 3), x = TT.pick(['9.99', '19.99', '0.0999', '99.9', '0.9999']) + TT.rint(5, 9); return { ...roundQ(x, k, 'sf'), kind }; }
      if (kind === 'big') return { ...roundQ(String(TT.rint(1000001, 99999999)), TT.rint(2, 4), 'sf'), kind };
      if (kind === 'tiny') return { ...roundQ('0.000' + TT.rint(10001, 99999), TT.rint(2, 3), 'sf'), kind };
      const x = String(TT.rint(100001, 9999999)), k = TT.pick([2, 3]), R = TT.sfRound(x, k, 'sf'), s = TT.sfStd(R.result);
      const A = TT.sfRound(s.A, k - 1, 'dp').result;   // keep k significant figures in A (e.g. 4.50)
      return { t: 'stdk', kind, k, q: `Write ${pretty(x)} in standard form, correct to ${k} significant figures.`, a: `${A}e${s.n}`, why: `${pretty(x)} ≈ ${pretty(R.result)} (${k} s.f.) = ${X(A, s.n)}.` };
    },
    isRight(ch, u) {
      u = String(u);
      if (ch.t === 'num') return eqNum(u, ch.a);
      if (ch.t === 'round') return !!TT.sfParse(u) && TT.sfPlain(TT.sfParse(u)) === TT.sfPlain(TT.sfParse(ch.a)) && u.replace(/[\s,]/g, '').replace(/^-?/, '').length >= ch.a.replace(/^-?/, '').length;
      const x = TT.sfParse(u); if (!x || x.zero) return false;
      const s = TT.sfStd(x), A = Math.abs(+s.A), m = /^\s*-?([\d.]+)\s*(?:[e×x*·]|$)/i.exec(u.replace(/−/g, '-'));
      const ok = A >= 1 && A < 10 && /[e×x*]/i.test(u) && eqNum(u, ch.a) && !!m && +m[1] >= 1 && +m[1] < 10;
      return ok && (ch.t !== 'stdk' || m[1].replace('.', '').length >= ch.k);   // s.f. answers keep their trailing zeros
    }
  };

  TT.tools.stdform = {
    name: 'Standard form & sig figs', subject: 'Maths', level: 'Sec 1–3',
    blurb: 'Convert numbers to and from standard form, round to significant figures or decimal places, and zoom from an atom to the Earth.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const SCALE = [ // size in metres, as a standard-form string
        ['Hydrogen atom', '1e-10', 'atom', 'about 0.1 nanometres across'],
        ['Virus', '1e-7', 'virus', 'a flu virus is about 100 nm'],
        ['Red blood cell', '8e-6', 'cell', 'about 8 micrometres'],
        ['Grain of sand', '5e-4', 'sand', 'about half a millimetre'],
        ['Ant', '5e-3', 'ant', 'about 5 mm long'],
        ['Student', '1.6', 'person', 'about 1.6 m tall'],
        ['HDB block', '5e1', 'hdb', 'about 50 m tall'],
        ['Singapore', '5e4', 'sg', 'about 50 km east to west'],
        ['Earth', '1.27e7', 'earth', '12 700 km across'],
        ['Sun', '1.39e9', 'sun', '1 390 000 km across']
      ];
      el.innerHTML = `<style>
        .sf-num{font:700 clamp(26px,4.4vw,44px)/1.2 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.02em;word-break:break-all}
        .sf-num span{display:inline-block;transition:color .3s,background .3s;border-radius:6px;padding:0 1px}
        .sf-keep{color:#3653d4}.sf-dec{background:#f2a900;color:#16181f}.sf-gone{color:#b7bccb}.sf-lead{color:#9aa0b4;text-decoration:underline dotted}
        .sf-res{font:700 clamp(22px,3.4vw,34px)/1.2 Nunito,sans-serif;color:#0b7a4b}
        .sf-svg{width:100%;display:block;border:1px solid var(--line);border-radius:18px;background:linear-gradient(#fff,#f3f5fb);box-shadow:0 6px 24px rgba(22,24,31,.08);touch-action:none}
        .sf-tk{font:700 12px Nunito,sans-serif;fill:#6b7186;text-anchor:middle}.sf-nm{font:800 13px Nunito,sans-serif;text-anchor:middle;fill:#16181f}
        .sf-mv{display:flex;gap:2px;font:700 24px 'JetBrains Mono',monospace;margin:6px 0}.sf-mv span{min-width:.7em;text-align:center}
        .sf-body .chip{min-height:44px}.sf-pt{color:#d6336c;transition:transform .5s cubic-bezier(.2,.8,.2,1)}
      </style>
      <div class="seg" role="group" aria-label="Mode">${[['to', 'To standard form'], ['from', 'From standard form'], ['round', 'Rounding'], ['zoom', 'Powers of ten']].map(([k, t]) => `<button data-m="${k}">${t}</button>`).join('')}</div>
      <div id="sf-body" class="sf-body" style="margin-top:12px"></div>`;
      const $ = id => el.querySelector('#' + id), body = $('sf-body');
      let run = 0;
      const pretty = t => TT.sfGroup(t).replace('-', '−');
      const challenge = (label = 'Your answer') => `<div class="card"><b>Challenge</b><p id="sf-q"></p><label for="sf-a">${label}</label><input id="sf-a" autocomplete="off">
        <div class="row"><button class="pri" id="sf-new">New challenge</button>${TT.levelSel('sf')}<button id="sf-chk">Check</button></div><p id="sf-r" aria-live="polite"></p></div>`;
      const wire = m => {
        let ch = null;
        $('sf-new').onclick = () => { ch = TT.sfQ.make(m, TT.level('sf')); $('sf-q').textContent = ch.q; $('sf-a').value = ''; $('sf-r').textContent = ''; };
        $('sf-chk').onclick = () => { if (!ch) return; const ok = TT.sfQ.isRight(ch, $('sf-a').value); $('sf-r').className = ok ? 'ok' : 'bad'; $('sf-r').textContent = (ok ? 'Correct! ' : 'Not yet. ') + ch.why; };
        $('sf-new').click();
      };
      // Animated decimal point: digits stay still while the point hops one place at a time.
      const hop = (box, dig, from, to) => {
        const tok = ++run, step = from < to ? 1 : -1; let p = from;
        const show = () => { box.innerHTML = dig.split('').map((d, i) => (i === p ? '<span class="sf-pt">.</span>' : '') + `<span>${d}</span>`).join('') + (p >= dig.length ? '<span class="sf-pt">.</span>' : ''); };
        show(); if (still) { p = to; show(); return; }
        const tick = () => { if (!el.isConnected || tok !== run || p === to) return; p += step; show(); setTimeout(tick, 380); };
        setTimeout(tick, 500);
      };

      const toStd = () => {
        body.innerHTML = `<div class="split"><div class="panel"><label for="sf-in">Type any number (try 0.000 0456 or 384 400 000)</label><input id="sf-in" value="384400000" autocomplete="off" inputmode="decimal">
          <div class="chips">${['384400000', '0.0000456', '602000000000000000000000', '0.000000000167', '7.5'].map(v => `<button class="chip" data-v="${v}">${TT.sfGroup(v)}</button>`).join('')}</div>
          <p class="sf-res" id="sf-o" aria-live="polite"></p><p class="note">Move the decimal point until exactly one non-zero digit is in front of it:</p><div class="sf-mv" id="sf-mv" aria-hidden="true"></div><ol class="steps" id="sf-st"></ol></div>
          <div class="panel">${challenge()}</div></div>`;
        const go = () => {
          const n = TT.sfParse($('sf-in').value);
          if (!n || n.zero) { $('sf-o').textContent = n ? '0 cannot be written in standard form.' : 'Type a number, e.g. 0.0072'; $('sf-st').innerHTML = $('sf-mv').innerHTML = ''; return; }
          const s = TT.sfStd(n), f = n.dig.search(/[1-9]/);
          $('sf-o').textContent = `${pretty(TT.sfPlain(n))} = ${s.text}`;
          const big = s.n >= 0;
          $('sf-st').innerHTML = `<li>A must be at least 1 and less than 10, so A = ${s.A.replace('-', '−')}.</li>
            <li>The decimal point moves ${s.moves} place${s.moves === 1 ? '' : 's'} ${s.dir === 'none' ? '(it is already in place)' : 'to the ' + s.dir}.</li>
            <li>${s.n === 0 ? 'No move, so the power is 10⁰ = 1.' : big ? `The number is 10 or more, so the power is positive: 10${TT.sfSup(s.n)}.` : `The number is less than 1, so the power is negative: 10${TT.sfSup(s.n)}.`}</li>`;
          hop($('sf-mv'), n.dig, n.p, f + 1);
        };
        $('sf-in').oninput = go;
        body.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { $('sf-in').value = TT.sfGroup(b.dataset.v); go(); });
        go();
        wire('to');
      };

      const fromStd = () => {
        body.innerHTML = `<div class="split"><div class="panel"><div class="row"><label for="sf-A">A</label><input id="sf-A" value="3.2" inputmode="decimal" style="width:6em" autocomplete="off"><b>× 10^</b><label for="sf-e" class="note">power</label><input id="sf-e" type="number" value="-4" style="width:5em"></div>
          <p class="sf-res" id="sf-o" aria-live="polite"></p><div class="sf-mv" id="sf-mv" aria-hidden="true"></div><ol class="steps" id="sf-st"></ol></div><div class="panel">${challenge()}</div></div>`;
        const go = () => {
          const A = $('sf-A').value, e = parseInt($('sf-e').value, 10), a = TT.sfParse(A);
          if (!a || a.zero || !Number.isInteger(e) || Math.abs(e) > 30) { $('sf-o').textContent = 'Type A (1 ≤ A < 10) and a whole-number power up to 30.'; $('sf-st').innerHTML = ''; return; }
          let plain;
          try { plain = TT.sfFromStd(A, e); } catch { $('sf-o').textContent = 'Type A (1 ≤ A < 10) and a whole-number power up to 30.'; $('sf-st').innerHTML = ''; return; }
          const Av = Math.abs(+TT.sfPlain(a)), n = TT.sfParse(plain);
          $('sf-o').textContent = `${A} × 10${TT.sfSup(e)} = ${pretty(plain)}`;
          $('sf-st').innerHTML = `${Av < 1 || Av >= 10 ? '<li class="bad">Careful: in standard form A must be at least 1 and less than 10.</li>' : ''}
            <li>${e === 0 ? '10⁰ = 1, so nothing moves.' : `Multiplying by 10${TT.sfSup(e)} moves the decimal point ${Math.abs(e)} place${Math.abs(e) === 1 ? '' : 's'} to the ${e > 0 ? 'right (a bigger number)' : 'left (a smaller number)'}.`}</li>
            <li>Fill any empty places with zeros.</li>`;
          const f = n.dig.search(/[1-9]/); hop($('sf-mv'), n.dig, f + 1, n.p);
        };
        $('sf-A').oninput = $('sf-e').oninput = go; go();
        wire('from');
      };

      const rounding = () => {
        const st = { mode: 'sf', k: 3 };
        body.innerHTML = `<div class="split"><div class="panel"><label for="sf-in">Number to round</label><input id="sf-in" value="0.0045678" inputmode="decimal" autocomplete="off">
          <div class="chips">${['0.0045678', '3.14159', '86 452', '9.996', '0.0995', '-2.45'].map(v => `<button class="chip" data-v="${v}">${v}</button>`).join('')}</div>
          <div class="seg" role="group" aria-label="Round to"><button data-r="sf">Significant figures</button><button data-r="dp">Decimal places</button></div>
          <div class="stepper"><span id="sf-kl">How many</span><button id="sf-km" aria-label="Fewer">−</button><b id="sf-k"></b><button id="sf-kp" aria-label="More">+</button></div>
          <div class="sf-num" id="sf-n" aria-hidden="true"></div>
          <p class="note"><span class="sf-keep">■</span> kept digits · <span style="background:#f2a900;padding:0 4px;border-radius:4px">deciding digit</span> · <span class="sf-lead">leading zeros</span> do not count as significant</p>
          <p class="sf-res" id="sf-o" aria-live="polite"></p><ol class="steps" id="sf-st"></ol></div>
          <div class="panel">${challenge()}</div></div>`;
        const go = () => {
          el.querySelectorAll('[data-r]').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === st.mode));
          $('sf-k').textContent = st.k; $('sf-kl').textContent = st.mode === 'sf' ? 'Sig figs' : 'Decimal places';
          const n = TT.sfParse($('sf-in').value);
          if (!n) { $('sf-o').textContent = 'Type a number, e.g. 0.0072'; $('sf-n').innerHTML = $('sf-st').innerHTML = ''; return; }
          const R = TT.sfRound(n, st.k, st.mode), p = R.plain, intEnd = (p.includes('.') ? p.indexOf('.') : p.length) - 1;
          $('sf-n').innerHTML = p.split('').map((c, i) => `<span class="${i === R.decide ? 'sf-dec' : c === '.' || c === '-' ? '' : st.mode === 'sf' && i < R.first ? 'sf-lead' : i <= R.keep ? 'sf-keep' : 'sf-gone'}">${c}</span>`).join('');
          const unit = st.mode === 'sf' ? `${st.k} significant figure${st.k === 1 ? '' : 's'}` : `${st.k} decimal place${st.k === 1 ? '' : 's'}`;
          $('sf-o').textContent = `${pretty(p)} ≈ ${pretty(R.result)} (${st.mode === 'sf' ? st.k + ' s.f.' : st.k + ' d.p.'})`;
          $('sf-st').innerHTML = `<li>${st.mode === 'sf' ? 'Start counting at the first non-zero digit' + (R.first > (n.neg ? 1 : 0) ? ' (zeros before it are only place holders)' : '') : 'Count places after the decimal point'}: keep ${unit}.</li>
            <li>The deciding digit is the next one: <b>${R.decideDigit}</b>${R.decide < 0 ? ' (an empty place counts as 0)' : ''}. ${R.up ? `It is 5 or more, so round the last kept digit up (a 9 becomes 0 and carries 1).` : 'It is less than 5, so the kept digits stay the same.'}</li>
            <li>${st.mode === 'sf' && R.keep < intEnd ? 'Dropped digits before the decimal point become zeros so the number keeps its size; ' : ''}${st.mode === 'sf' && /\.\d*0$/.test(R.result) ? 'the trailing zero stays because it is significant.' : 'digits after the cut are dropped.'}</li>`;
        };
        $('sf-in').oninput = go;
        body.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { $('sf-in').value = b.dataset.v; go(); });
        el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { st.mode = b.dataset.r; go(); });
        $('sf-km').onclick = () => { st.k = Math.max(st.mode === 'sf' ? 1 : 0, st.k - 1); go(); };
        $('sf-kp').onclick = () => { st.k = Math.min(8, st.k + 1); go(); };
        go();
        wire('round');
      };

      const zoom = () => {
        const W = 560, H = 380;
        body.innerHTML = `<svg id="sf-z" class="sf-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="A powers-of-ten scale from an atom to the Sun"></svg>
          <div class="chips" style="margin-top:10px">${SCALE.map((s, i) => `<button class="chip" data-z="${i}">${s[0]}</button>`).join('')}</div>
          <p class="sf-res" id="sf-o" aria-live="polite"></p><p class="note" id="sf-zn"></p>`;
        const svg = $('sf-z'), PX = 70; // px per power of ten on the ruler
        const icon = (kind, r) => ({ // r = drawn radius in px
          atom: `<circle r="${r * .25}" fill="url(#sfz-v)"/><ellipse rx="${r}" ry="${r * .38}" fill="none" stroke="#3653d4" stroke-width="2"/><ellipse rx="${r}" ry="${r * .38}" fill="none" stroke="#5f3dc4" stroke-width="2" transform="rotate(60)"/><ellipse rx="${r}" ry="${r * .38}" fill="none" stroke="#1098ad" stroke-width="2" transform="rotate(-60)"/><circle cx="${r}" r="${r * .09 + 2}" fill="#d6336c"/>`,
          virus: `${Array.from({ length: 12 }, (_, i) => `<line x2="${r}" stroke="#0b7a4b" stroke-width="3" transform="rotate(${i * 30})"/><circle cx="${r}" r="${r * .1 + 1}" fill="#0b7a4b" transform="rotate(${i * 30})"/>`).join('')}<circle r="${r * .72}" fill="url(#sfz-g)"/>`,
          cell: `<ellipse rx="${r}" ry="${r * .9}" fill="url(#sfz-r)"/><ellipse rx="${r * .45}" ry="${r * .38}" fill="#a61e4d" opacity=".35"/>`,
          sand: `<path d="M${-r} ${r * .2} Q${-r * .6} ${-r} ${r * .2} ${-r * .8} Q${r} ${-r * .4} ${r * .8} ${r * .5} Q${r * .2} ${r} ${-r * .5} ${r * .8}Z" fill="url(#sfz-s)"/>`,
          ant: `<ellipse cx="${-r * .6}" rx="${r * .38}" ry="${r * .3}" fill="#343a40"/><ellipse rx="${r * .22}" ry="${r * .2}" fill="#343a40"/><circle cx="${r * .5}" r="${r * .26}" fill="#343a40"/>${[-1, 1].map(s => `<path d="M${-r * .1} 0 l${-r * .4} ${s * r * .55} M${r * .05} 0 l0 ${s * r * .6} M${r * .15} 0 l${r * .4} ${s * r * .55}" stroke="#343a40" stroke-width="${Math.max(1.5, r * .06)}" fill="none"/>`).join('')}`,
          person: `<circle cy="${-r * .72}" r="${r * .2}" fill="#5f3dc4"/><path d="M${-r * .3} ${-r * .45} h${r * .6} l${r * .08} ${r * .75} h${-r * .2} l-.0 ${r * .92} h${-r * .2} l0 ${-r * .6} l0 ${r * .6} h${-r * .2} v${-r * .92} h${-r * .2}Z" fill="#5f3dc4"/>`,
          hdb: `<rect x="${-r * .45}" y="${-r}" width="${r * .9}" height="${r * 2}" rx="3" fill="url(#sfz-h)"/>${Array.from({ length: 8 }, (_, j) => `<rect x="${-r * .35}" y="${-r * .88 + j * r * .23}" width="${r * .7}" height="${r * .1}" fill="#fff" opacity=".75"/>`).join('')}`,
          sg: `<path d="M${-r} ${r * .1} C${-r * .8} ${-r * .5} ${-r * .1} ${-r * .55} ${r * .3} ${-r * .4} C${r * .8} ${-r * .3} ${r} ${-r * .05} ${r * .9} ${r * .2} C${r * .5} ${r * .5} ${-r * .3} ${r * .45} ${-r} ${r * .1}Z" fill="url(#sfz-g)" stroke="#0b7a4b" stroke-width="2"/>`,
          earth: `<circle r="${r}" fill="url(#sfz-e)"/><path d="M${-r * .5} ${-r * .5} q${r * .4} ${-r * .1} ${r * .5} ${r * .3} t${r * .2} ${r * .5} q${-r * .4} ${r * .2} ${-r * .6} ${-r * .1}Z M${r * .2} ${r * .2} q${r * .4} 0 ${r * .5} ${r * .3} q${-r * .2} ${r * .3} ${-r * .5} ${r * .1}Z" fill="#2b8a3e" opacity=".85"/>`,
          sun: `<circle r="${r}" fill="url(#sfz-u)"/>`
        })[kind];
        const defs = `<defs><radialGradient id="sfz-v" cx="35%" cy="35%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#d6336c"/></radialGradient>
          <radialGradient id="sfz-g" cx="35%" cy="35%"><stop offset="0" stop-color="#b2f2bb"/><stop offset="1" stop-color="#0b7a4b"/></radialGradient>
          <radialGradient id="sfz-r" cx="40%" cy="35%"><stop offset="0" stop-color="#ffa8a8"/><stop offset="1" stop-color="#c92a2a"/></radialGradient>
          <radialGradient id="sfz-s" cx="35%" cy="35%"><stop offset="0" stop-color="#ffe8a1"/><stop offset="1" stop-color="#c9971c"/></radialGradient>
          <linearGradient id="sfz-h" x2="1"><stop offset="0" stop-color="#748ffc"/><stop offset="1" stop-color="#3653d4"/></linearGradient>
          <radialGradient id="sfz-e" cx="35%" cy="30%"><stop offset="0" stop-color="#a5d8ff"/><stop offset="1" stop-color="#1864ab"/></radialGradient>
          <radialGradient id="sfz-u" cx="40%" cy="40%"><stop offset="0" stop-color="#fff3bf"/><stop offset=".6" stop-color="#f2a900"/><stop offset="1" stop-color="#e8590c"/></radialGradient>
          <filter id="sfz-sh"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-opacity=".2"/></filter></defs>`;
        const sizes = SCALE.map(s => Math.log10(+s[1]));
        let cam = sizes[5], sel = 5;
        const render = () => {
          const X = lg => W / 2 + (lg - cam) * PX, base = 300;
          let ruler = `<rect x="0" y="${base}" width="${W}" height="${H - base}" fill="#eef1f8"/><line x1="0" y1="${base}" x2="${W}" y2="${base}" stroke="#9aa0b4" stroke-width="2"/>`;
          for (let e = -11; e <= 10; e++) { const x = X(e); if (x < -40 || x > W + 40) continue;
            ruler += `<line x1="${x}" y1="${base}" x2="${x}" y2="${base + 12}" stroke="#6b7186" stroke-width="2"/><text x="${x}" y="${base + 32}" class="sf-tk">10${TT.sfSup(e)} m</text>`;
            for (let k = 2; k < 10; k++) { const xm = X(e + Math.log10(k)); ruler += `<line x1="${xm}" y1="${base}" x2="${xm}" y2="${base + 5}" stroke="#b7bccb"/>`; } }
          // Every object along the ruler, drawn at a size that shrinks with its distance from the camera's power of ten.
          const items = SCALE.map((s, i) => { const x = X(sizes[i]); if (x < -60 || x > W + 60) return '';
            const near = Math.max(0, 1 - Math.abs(sizes[i] - cam) / 2.2), r = 14 + near * 70;
            return `<g transform="translate(${x.toFixed(1)} ${base - 26 - r})" opacity="${(0.35 + near * 0.65).toFixed(2)}" filter="url(#sfz-sh)">${icon(s[2], r)}</g><line x1="${x.toFixed(1)}" y1="${base - 18}" x2="${x.toFixed(1)}" y2="${base}" stroke="${i === sel ? '#d6336c' : '#c9cede'}" stroke-width="2"/>`; }).join('');
          svg.innerHTML = defs + ruler + items + `<path d="M${W / 2} ${base + 40} l-8 10 h16Z" fill="#d6336c"/><text x="${W / 2}" y="${base + 68}" class="sf-nm">${SCALE[sel][0]}</text>`;
        };
        const go = i => {
          sel = i; const s = SCALE[i], std = TT.sfStd(s[1]), plain = TT.sfPlain(TT.sfParse(s[1]));
          el.querySelectorAll('[data-z]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.z === i));
          $('sf-o').textContent = `${s[0]}: ${std.text} m`;
          const prev = sel === 0 ? null : SCALE[i - 1];
          $('sf-zn').textContent = `${pretty(plain)} m, ${s[3]}.` + (prev ? ` That is about ${TT.sfGroup(String(Math.round(+s[1] / +prev[1])))} times the ${prev[0].toLowerCase()}.` : '') + ' Each step on the ruler is 10 times bigger than the one before.';
          const tok = ++run, from = cam, to = sizes[i], t0 = performance.now(), dur = still ? 0 : 900 + 160 * Math.abs(to - from);
          const tick = now => { if (!el.isConnected || tok !== run) return; const t = dur ? Math.min(1, (now - t0) / dur) : 1, e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
            cam = from + (to - from) * e; render(); if (t < 1) requestAnimationFrame(tick); };
          requestAnimationFrame(tick);
        };
        el.querySelectorAll('[data-z]').forEach(b => b.onclick = () => go(+b.dataset.z));
        render(); go(5);
      };

      const MODES = { to: toStd, from: fromStd, round: rounding, zoom };
      el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { run++; el.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', x === b)); MODES[b.dataset.m](); });
      el.querySelector('[data-m="to"]').click();
    }
  };
  // Printable worksheet: any of the three challenge modes; "type e.g." hints dropped, answers in written form.
  TT.qmakers.stdform = {
    make(level) {
      const ch = TT.sfQ.make(TT.pick(['to', 'from', 'round']), level);
      const q = ch.q.replace(/ \((type )?e\.g\.[^)]*\)/g, '').replace('standard form. Give the answer in standard form.', 'standard form.');
      const a = /^std/.test(ch.t) ? ch.a.replace(/^(-?[\d.]+)e(-?\d+)$/, (_, A, e) => `${A} × 10${TT.sfSup(e)}`) : ch.a;
      return { q, a: a.replace('-', '−') + (ch.kind === 'times' || ch.kind === 'divide' || ch.kind === 'fix' ? ' — ' + ch.why : '') };
    }
  };
})(globalThis.TT = globalThis.TT || {});
