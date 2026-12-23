(TT => {
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const lcm = (a, b) => a / gcd(a, b) * b;
  TT.gcd = gcd;
  // Decimals are scaled to whole numbers first: 1.5 : 2 -> 15 : 20 -> 3 : 4.
  TT.simplifyRatio = parts => {
    let k = 1;
    while (k < 1e6 && parts.some(p => Math.abs(p * k - Math.round(p * k)) > 1e-9)) k *= 10;
    const ints = parts.map(p => Math.round(p * k)), g = ints.reduce(gcd);
    return ints.map(x => x / g);
  };
  TT.shareRatio = (total, parts) => { const s = parts.reduce((a, b) => a + b, 0); return parts.map(p => total * p / s); };
  TT.ratioSpeed = (d, t) => d / t;
  TT.distanceFrom = (s, t) => s * t;
  TT.timeFrom = (d, s) => d / s;
  TT.unitRate = (amount, units) => amount / units;
  // Unit method for before-after. keep: 'total' (A gives to B), 'A' or 'B' (that quantity is unchanged).
  // amount is the known change in A (keep 'total' or 'B') or in B (keep 'A').
  TT.beforeAfter = (before, after, keep, amount) => {
    const i = keep === 'A' ? 0 : 1, sb = keep === 'total' ? before[0] + before[1] : before[i], sa = keep === 'total' ? after[0] + after[1] : after[i];
    const L = lcm(sb, sa), bU = before.map(x => x * L / sb), aU = after.map(x => x * L / sa), ch = keep === 'A' ? 1 : 0;
    const u = Math.abs(amount) / Math.abs(aU[ch] - bU[ch]);
    return { bU, aU, u, ch, before: bU.map(x => x * u), after: aU.map(x => x * u) };
  };

  const C = ['#2f54eb', '#e4002b', '#0a8754'], NM = ['A', 'B', 'C'];
  const n = x => { const r = Math.round(x * 100) / 100; return (Math.abs(r - x) > 1e-9 ? '≈ ' : '') + r; };
  const money = x => { const r = Math.round(x * 100) / 100; return (Math.abs(r - x) > 1e-9 ? '≈ ' : '') + '$' + r.toFixed(2); };
  const BA = [
    { q: 'Ali and Ben had money in the ratio 3 : 5. Ali gave Ben $10. Now the ratio is 1 : 3. How much did each have at first?', nm: ['Ali', 'Ben'], b: [3, 5], a: [1, 3], keep: 'total', amt: 10, why: 'Money only moves from Ali to Ben, so the <b>total</b> stays the same.', pre: '$' },
    { q: 'The ratio of boys to girls is 4 : 3. After 12 more girls join, the ratio is 2 : 3. How many boys and girls were there at first?', nm: ['Boys', 'Girls'], b: [4, 3], a: [2, 3], keep: 'A', amt: 12, why: 'Only girls join, so the number of <b>boys</b> stays the same.', pre: '' },
    { q: 'Amy and Bala had money in the ratio 5 : 2. After Amy spent $30, they had the same amount. How much did each have at first?', nm: ['Amy', 'Bala'], b: [5, 2], a: [1, 1], keep: 'B', amt: 30, why: 'Only Amy spends, so <b>Bala\'s</b> amount stays the same.', pre: '$' },
    { q: 'Peter and Sam had stickers in the ratio 7 : 3. Peter gave Sam 24 stickers and then they had the same number. How many did each have at first?', nm: ['Peter', 'Sam'], b: [7, 3], a: [1, 1], keep: 'total', amt: 24, why: 'Stickers only move from Peter to Sam, so the <b>total</b> stays the same.', pre: '' }
  ];
  const RATES = [
    { a: 12.6, q: 3, au: '$', qu: 'kg', t: 'Rice costs $12.60 for 3 kg.' },
    { a: 45, q: 9, au: 'L', qu: 'min', t: 'A tap fills 45 L in 9 minutes.' },
    { a: 260, q: 5, au: 'words', qu: 'min', t: 'Mei types 260 words in 5 minutes.' },
    { a: 54, q: 4, au: 'km', qu: 'L', t: 'A car travels 54 km on 4 L of petrol.' }
  ];

  // A challenge at lv 1 Easy, 2 Medium (today's), 3 Hard: {t, v, why}.
  TT.ratioQ = (lv = 2) => {
    if (lv === 3) { const i = TT.rint(0, TT.ratioHard.length - 1); return { ...TT.ratioHard[i](), kind: i }; }
    if (lv === 1) {
      if (Math.random() < .5) { const [a, b] = TT.pick([[1, 2], [1, 3], [2, 3], [1, 4]]), u = TT.rint(2, 10), total = (a + b) * u; return { t: `$${total} is shared between Ken and Lin in the ratio ${a} : ${b}. How many dollars does Lin get?`, v: b * u, why: `${a + b} units = $${total}, 1 unit = $${u}, Lin gets ${b} × $${u} = $${b * u}.` }; }
      const s = TT.pick([20, 30, 40, 50, 60]), t = TT.rint(1, 3); return { t: `A van travels at ${s} km/h for ${t} h. How far does it go, in km?`, v: s * t, why: `${s} × ${t} = ${s * t}.` };
    }
    if (Math.random() < .5) {
      const [a, b] = TT.pick([[2, 3], [3, 5], [4, 7], [5, 3], [7, 2], [3, 4]]), u = TT.rint(3, 25), total = (a + b) * u, v = Math.max(a, b) * u;
      return { t: `$${total} is shared between Ken and Lin in the ratio ${a} : ${b}. How many dollars does the person with the larger share get?`, v, why: `${a + b} units = $${total}, 1 unit = $${u}, larger share = ${Math.max(a, b)} × $${u} = $${v}.` };
    }
    const s = TT.pick([40, 45, 48, 60, 72, 80, 90]), t = TT.pick([0.5, 1.5, 2, 2.5, 3, 4]), d = s * t, k = TT.rint(0, 2);
    const Q = [[`A van travels ${d} km in ${t} h. What is its speed in km/h?`, s, `${d} ÷ ${t} = ${s}`],
      [`A bus travels at ${s} km/h for ${t} h. How far does it go, in km?`, d, `${s} × ${t} = ${d}`],
      [`A car travels ${d} km at ${s} km/h. How many hours does it take?`, t, `${d} ÷ ${s} = ${t}`]][k];
    return { t: Q[0], v: Q[1], why: Q[2] + '.' };
  };
  // Hard kinds from explicit numbers.
  TT.ratioHardQ = {
    // Total stays the same: A:B goes from a:b to c:d after A gives g to B.
    transfer: (a, b, c, d, m) => {
      const P = (a + b) * (c + d) / gcd(a + b, c + d), f1 = P / (a + b), f2 = P / (c + d), A0 = a * f1 * m, A1 = c * f2 * m;
      return { t: `The ratio of Ken's stickers to Lin's is ${a} : ${b}. After Ken gives Lin ${A0 - A1} stickers, the ratio becomes ${c} : ${d}. How many stickers did Ken have at first?`, v: A0,
        why: `The total does not change, so give both ratios ${P} parts: ${a} : ${b} = ${a * f1} : ${b * f1} and ${c} : ${d} = ${c * f2} : ${d * f2}. Ken lost ${a * f1 - c * f2} part${a * f1 - c * f2 === 1 ? '' : 's'} = ${A0 - A1} stickers, so 1 part = ${m} and Ken had ${a * f1} × ${m} = ${A0}.` };
    },
    three: (a, b, b2, c, u) => { const L = b * b2 / gcd(b, b2), A = a * L / b, B = L, C = c * L / b2, sum = A + B + C; return { t: `A : B = ${a} : ${b} and B : C = ${b2} : ${c}. The three numbers add up to ${sum * u}. Find C.`, v: C * u, why: `Make B the same: A : B : C = ${A} : ${B} : ${C}. ${sum} units = ${sum * u}, so C = ${C} × ${u} = ${C * u}.` }; },
    avg: (s1, t1, s2, t2) => { const d = s1 * t1 + s2 * t2, v = d / (t1 + t2); return { t: `A car travels at ${s1} km/h for ${t1} h, then at ${s2} km/h for ${t2} h. What is its average speed for the whole journey, in km/h?`, v, why: `Total distance ${s1 * t1} + ${s2 * t2} = ${d} km, total time ${t1 + t2} h, so ${d} ÷ ${t1 + t2} = ${v} km/h (not the average of the two speeds).` }; },
    meet: (s1, s2, t) => ({ t: `Two towns are ${(s1 + s2) * t} km apart. A car leaves each town at the same time and they drive towards each other at ${s1} km/h and ${s2} km/h. After how many hours do they meet?`, v: t, why: `They close the gap at ${s1} + ${s2} = ${s1 + s2} km/h, so ${(s1 + s2) * t} ÷ ${s1 + s2} = ${t} h.` }),
    convert: k => ({ t: `A train travels at ${18 * k} km/h. What is its speed in m/s?`, v: 5 * k, why: `${18 * k} km/h = ${18 * k} × 1000 m ÷ 3600 s = ${5 * k} m/s.` })
  };
  TT.ratioHard = [
    () => { for (;;) { const [a, b] = TT.pick([[2, 3], [3, 2], [5, 3], [3, 1], [4, 3], [7, 5]]), [c, d] = TT.pick([[1, 2], [1, 1], [2, 3], [1, 3], [3, 4]]); if (c / (c + d) < a / (a + b)) return TT.ratioHardQ.transfer(a, b, c, d, TT.rint(1, 6)); } },
    () => { const [a, b] = TT.pick([[2, 3], [3, 4], [1, 2], [5, 2]]), [b2, c] = TT.pick([[4, 5], [2, 3], [3, 1], [6, 5]]); return TT.ratioHardQ.three(a, b, b2, c, TT.rint(2, 12)); },
    () => { for (;;) { const s1 = TT.rint(4, 10) * 10, s2 = TT.rint(4, 10) * 10, t1 = TT.pick([1, 2, 3, 0.5, 1.5]), t2 = TT.pick([1, 2, 3, 0.5, 1.5]), v = (s1 * t1 + s2 * t2) / (t1 + t2); if (s1 !== s2 && Number.isInteger(v * 10)) return TT.ratioHardQ.avg(s1, t1, s2, t2); } },
    () => TT.ratioHardQ.meet(TT.rint(4, 9) * 10, TT.rint(5, 11) * 10, TT.pick([0.5, 1, 1.5, 2, 2.5, 3])),
    () => TT.ratioHardQ.convert(TT.rint(2, 8))
  ];
  // Printable worksheet: the challenges are already plain written questions.
  TT.qmakers.ratio = { make(lv) { const q = TT.ratioQ(lv), t = q.t, u = (t.match(/in (km\/h|km|m\/s)\?$/) || [])[1];
    const v = /dollars/.test(t) ? '$' + q.v : q.v + (u ? ' ' + u : /many hours/.test(t) ? ' h' : /many stickers/.test(t) ? ' stickers' : '');
    return { q: t, a: `${v} — ${q.why.replace(/\.$/, '')}` }; } };
  TT.ratioCheck = (q, raw) => { const v = parseFloat(String(raw).replace(/[$,\s]/g, '')), ok = Math.abs(v - q.v) < 1e-6; return { ok, msg: ok ? 'Correct, well done! ' + q.why : q.kind != null ? 'Not yet. ' + q.why : 'Not yet. Hint: find 1 unit (or use speed = distance ÷ time) first.' }; };

  TT.tools.ratio = {
    name: 'Ratio, rate and speed', subject: 'Maths', level: 'P5–Sec 2', blurb: 'Unit blocks for ratio, sharing and before-after, plus proportion, rate and a moving car for speed.',
    mount(el) {
      const S = { mode: 'ratio', a: 12, b: 18, c: 6, three: false, total: 120, sr: '2 : 3 : 5', ba: 0, pk: 'direct', n1: 3, c1: 4.5, n2: 7, w1: 4, d1: 6, w2: 3, d: 120, t: 2, e: 2, playing: false, rp: 0, ra: 12.6, rq: 3, rn: 5 };
      let target = null;
      const MODES = { ratio: 'Ratio', share: 'Share', ba: 'Before–after', prop: 'Proportion', speed: 'Speed', rate: 'Rate' };
      el.innerHTML = `
      <style>.ra-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:var(--soft);color:var(--ink);touch-action:manipulation}
      .ra-svg text{font:700 13px Nunito,sans-serif;fill:currentColor}.ra-svg .ra-in{fill:#fff;text-anchor:middle;font-size:11px}.ra-svg .ra-mid{text-anchor:middle}
      .ra-svg .ra-ax{stroke:currentColor;stroke-width:2;fill:none}.ra-svg .ra-grp{fill:none;stroke:currentColor;stroke-width:2.5}.ra-svg .ra-faint{stroke:currentColor;opacity:.3;stroke-dasharray:4 4;fill:none;stroke-width:2}
      .ra-q{font-weight:700}</style>
      <div class="split">
        <div><svg id="ra-svg" class="ra-svg" viewBox="0 0 400 200" role="img" aria-label="Ratio diagram"></svg><div id="ra-ex" aria-live="polite"></div></div>
        <div class="panel">
          <div class="seg" role="group" aria-label="Topic">${Object.entries(MODES).map(([k, v]) => `<button data-m="${k}">${v}</button>`).join('')}</div>
          <div id="ra-ctl"></div>
          <div class="card">
            <b>Challenge</b>
            <p id="ra-cq">Press New challenge for a sharing or speed question.</p>
            <label for="ra-ans">Your answer</label><input id="ra-ans" inputmode="decimal" autocomplete="off">
            <div class="row"><button class="pri" id="ra-new">New challenge</button>${TT.levelSel('ra')}<button id="ra-chk">Check</button></div>
            <p id="ra-cr" aria-live="polite"></p>
          </div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id), svg = $('ra-svg');
      const st = (k, label) => `<div class="stepper"><span>${label}</span><button data-s="${k}" data-d="-1" aria-label="Less ${label}">−</button><b id="ra-v${k}"></b><button data-s="${k}" data-d="1" aria-label="More ${label}">+</button></div>`;
      const num = (k, label, step = 'any') => `<label for="ra-i${k}">${label}</label><input id="ra-i${k}" data-k="${k}" type="number" min="0" step="${step}" value="${S[k]}">`;
      const sl = (k, label, min, max, step) => `<label for="ra-i${k}">${label} <b id="ra-o${k}"></b></label><input id="ra-i${k}" data-k="${k}" type="range" min="${min}" max="${max}" step="${step}" value="${S[k]}">`;
      const blocks = (x, y, cnt, w, col, lab) => { let s = ''; for (let i = 0; i < cnt; i++) s += `<rect x="${x + i * w}" y="${y}" width="${w - 2}" height="28" rx="4" fill="${col}"/>` + (lab != null ? `<text x="${x + i * w + (w - 2) / 2}" y="${y + 19}" class="ra-in">${lab}</text>` : ''); return s; };

      const controls = () => { if (!el.isConnected) return;
        el.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === S.mode));
        $('ra-ctl').innerHTML = {
          ratio: `${st('a', 'A')}${st('b', 'B')}<div id="ra-cw">${st('c', 'C')}</div><label><input type="checkbox" id="ra-three" ${S.three ? 'checked' : ''}> Three quantities</label>`,
          share: `${num('total', 'Amount to share ($)')}<label for="ra-isr">Ratio (whole numbers, e.g. 2 : 3 : 5)</label><input id="ra-isr" data-k="sr" data-t="1" value="${TT.esc(S.sr)}">`,
          ba: `<div class="chips row">${BA.map((p, i) => `<button class="chip" data-ba="${i}" aria-pressed="${i === S.ba}">Problem ${i + 1}</button>`).join('')}</div>`,
          prop: `<div class="seg" role="group" aria-label="Kind">${['direct', 'inverse'].map(k => `<button data-pk="${k}" aria-pressed="${k === S.pk}">${k === 'direct' ? 'Direct' : 'Inverse'}</button>`).join('')}</div>` +
            (S.pk === 'direct' ? `${num('n1', 'Number of pens', 1)}${num('c1', 'They cost ($)')}${num('n2', 'Find the cost of this many pens', 1)}` : `${num('w1', 'Workers', 1)}${num('d1', 'They take (days)')}${num('w2', 'How long for this many workers?', 1)}`),
          speed: `${sl('d', 'Distance (km)', 10, 300, 10)}${sl('t', 'Time taken (h)', 0.5, 6, 0.5)}${sl('e', 'Time so far (h)', 0, S.t, 0.1)}<div class="row"><button class="pri" id="ra-play">▶ Drive</button></div>`,
          rate: `<div class="chips row">${RATES.map((r, i) => `<button class="chip" data-rp="${i}" aria-pressed="${i === S.rp}">${r.au === '$' ? '$ per kg' : r.au + ' per ' + r.qu}</button>`).join('')}</div>${num('ra', 'Amount')}${num('rq', 'Number of units', 1)}${st('rn', 'Find for')}`
        }[S.mode];
        if (S.mode === 'ratio') $('ra-three').onchange = e => { S.three = e.target.checked; draw(); };
        if (S.mode === 'speed') $('ra-play').onclick = play;
        draw();
      };

      const draw = () => {
        const set = (k, v) => { const o = $('ra-v' + k) || $('ra-o' + k); if (o) o.textContent = v; };
        let pic = '', ex = '', H = 200;
        if (S.mode === 'ratio') {
          $('ra-cw').hidden = !S.three;
          const parts = S.three ? [S.a, S.b, S.c] : [S.a, S.b], g = parts.reduce(gcd), simp = parts.map(p => p / g), w = Math.min(22, 330 / Math.max(...parts));
          parts.forEach((p, i) => {
            const y = 20 + i * 56;
            pic += `<text x="10" y="${y + 19}">${NM[i]}</text>` + blocks(30, y, p, w, C[i]);
            for (let j = 0; j < p / g; j++) pic += `<rect class="ra-grp" x="${30 + j * g * w - 2}" y="${y - 3}" width="${g * w + 1}" height="34" rx="6"/>`;
          });
          H = 30 + parts.length * 56;
          ['a', 'b', 'c'].forEach(k => set(k, S[k]));
          ex = `<p class="big">${parts.join(' : ')} = ${simp.join(' : ')}</p><ol class="steps">` +
            (g === 1 ? `<li>The HCF of ${parts.join(', ')} is 1, so the ratio is already in its simplest form.</li>` :
              `<li>Find the highest common factor (HCF) of ${parts.join(', ')}: it is <b>${g}</b>.</li><li>Divide every part by ${g}: ${parts.map(p => `${p} ÷ ${g} = ${p / g}`).join(', ')}.</li><li>Each outlined group holds ${g} blocks, so the groups are in the ratio ${simp.join(' : ')}.</li>`) +
            `</ol><p><b>Equivalent ratios</b> (multiply every part by the same number): ${[1, 2, 3, 4, 5].map(k => simp.map(x => x * k).join(' : ')).join(' = ')}</p>`;
        }
        if (S.mode === 'share') {
          const parts = String(S.sr).split(/[^0-9.]+/).filter(Boolean).map(Number), ok = parts.length >= 2 && parts.length <= 3 && parts.every(p => Number.isInteger(p) && p > 0 && p <= 20) && S.total > 0;
          if (!ok) ex = '<p class="bad">Type 2 or 3 whole numbers from 1 to 20, like 2 : 3, and an amount above 0.</p>';
          else {
            const U = parts.reduce((a, b) => a + b, 0), u = S.total / U, sh = TT.shareRatio(S.total, parts), w = Math.min(40, 300 / Math.max(...parts));
            parts.forEach((p, i) => { const y = 20 + i * 50; pic += `<text x="10" y="${y + 19}">${NM[i]}</text>` + blocks(30, y, p, w, C[i], w >= 30 ? n(u) : null) + `<text x="${36 + p * w}" y="${y + 19}">${money(sh[i])}</text>`; });
            H = 30 + parts.length * 50;
            ex = `<ol class="steps"><li>Total units: ${parts.join(' + ')} = <b>${U} units</b></li><li>${U} units = $${n(S.total)}, so 1 unit = $${n(S.total)} ÷ ${U} = <b>${money(u)}</b></li>${parts.map((p, i) => `<li>${NM[i]} gets ${p} × ${money(u)} = <b>${money(sh[i])}</b></li>`).join('')}</ol><p class="note">Check: the shares add up to ${money(sh.reduce((a, b) => a + b, 0))}.</p>`;
          }
        }
        if (S.mode === 'ba') {
          el.querySelectorAll('[data-ba]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.ba === S.ba));
          const P = BA[S.ba], r = TT.beforeAfter(P.b, P.a, P.keep, P.amt), w = Math.min(36, 320 / Math.max(r.bU[0] + r.bU[1], r.aU[0] + r.aU[1])), v = x => P.pre + n(x);
          [['Before', r.bU], ['After', r.aU]].forEach(([t, U], k) => {
            const y = 26 + k * 100; pic += `<text x="10" y="${y - 8}">${t}</text>`;
            U.forEach((cnt, i) => { pic += `<text x="10" y="${y + 19 + i * 36}">${P.nm[i]}</text>` + blocks(60, y + i * 36, cnt, w, C[i], w >= 30 ? v(r.u) : null); });
          });
          H = 220;
          const same = P.keep === 'total' ? 'total' : P.nm[P.keep === 'A' ? 0 : 1], who = P.nm[r.ch], d = Math.abs(r.aU[r.ch] - r.bU[r.ch]);
          ex = `<p class="ra-q">${P.q}</p><ol class="steps"><li>${P.why}</li>` +
            `<li>Make the ${same} the same number of units: before ${P.b.join(' : ')} = <b>${r.bU.join(' : ')}</b>, after ${P.a.join(' : ')} = <b>${r.aU.join(' : ')}</b>.</li>` +
            `<li>${who} changes from ${r.bU[r.ch]} units to ${r.aU[r.ch]} units, a change of ${d} units. ${d} units = ${v(P.amt)}, so 1 unit = ${v(P.amt)} ÷ ${d} = <b>${v(r.u)}</b>.</li>` +
            `<li>At first: ${P.nm[0]} = ${r.bU[0]} × ${v(r.u)} = <b>${v(r.before[0])}</b>, ${P.nm[1]} = ${r.bU[1]} × ${v(r.u)} = <b>${v(r.before[1])}</b>.</li>` +
            `<li>Check after: ${v(r.after[0])} : ${v(r.after[1])} = ${TT.simplifyRatio(r.after).join(' : ')} ✓</li></ol>`;
        }
        if (S.mode === 'prop') {
          const dir = S.pk === 'direct', [x1, y1, x2] = dir ? [S.n1, S.c1, S.n2] : [S.w1, S.d1, S.w2];
          if (!(x1 > 0 && y1 > 0 && x2 > 0)) ex = '<p class="bad">Use numbers above 0.</p>';
          else {
            const k = dir ? y1 / x1 : x1 * y1, y2 = dir ? k * x2 : k / x2, X = Math.max(x1, x2) * 1.3, Y = dir ? k * X * 1.1 : Math.max(y1, y2) * 1.6;
            const px = x => 50 + x / X * 330, py = y => 180 - Math.min(y, Y) / Y * 160;
            let path = dir ? 'M50 180' : ''; for (let i = 1; i <= 120; i++) { const x = X * i / 120, y = dir ? k * x : k / x; if (y <= Y) path += (path ? 'L' : 'M') + px(x) + ' ' + py(y); }
            pic = `<path class="ra-ax" d="M50 20V180H385"/><text x="200" y="198" class="ra-mid">${dir ? 'number of pens' : 'number of workers'}</text><text x="6" y="14">${dir ? 'cost ($)' : 'days'}</text>` +
              `<path d="${path}" fill="none" stroke="${C[0]}" stroke-width="3"/>` +
              [[x1, y1, C[1]], [x2, y2, C[2]]].map(([x, y, c]) => `<circle cx="${px(x)}" cy="${py(y)}" r="6" fill="${c}"/><text x="${px(x) + 8}" y="${py(y) - 8}">(${n(x)}, ${n(y)})</text>`).join('');
            ex = dir ? `<p class="big">${n(x2)} pens cost ${money(y2)}</p><div class="scroll"><table><tr><th>Pens</th><th>Cost</th></tr><tr><td>${n(x1)}</td><td>${money(y1)}</td></tr><tr><td>1</td><td>${money(y1)} ÷ ${n(x1)} = ${money(k)}</td></tr><tr><td>${n(x2)}</td><td>${n(x2)} × ${money(k)} = <b>${money(y2)}</b></td></tr></table></div><p class="note">Direct proportion: twice as many pens cost twice as much, so cost ÷ pens is always ${money(k)}. The graph is a straight line through 0.</p>`
              : `<p class="big">${n(x2)} workers take ${n(y2)} days</p><div class="scroll"><table><tr><th>Workers</th><th>Days</th></tr><tr><td>${n(x1)}</td><td>${n(y1)}</td></tr><tr><td>1</td><td>${n(x1)} × ${n(y1)} = ${n(k)}</td></tr><tr><td>${n(x2)}</td><td>${n(k)} ÷ ${n(x2)} = <b>${n(y2)}</b></td></tr></table></div><p class="note">Inverse proportion: twice as many workers take half as long, so workers × days is always ${n(k)} worker-days. The graph is a curve that never touches the axes.</p>`;
          }
        }
        if (S.mode === 'speed') {
          const sp = TT.ratioSpeed(S.d, S.t), e = Math.min(S.e, S.t), s = TT.distanceFrom(sp, e), p = e / S.t;
          set('d', S.d + ' km'); set('t', S.t + ' h'); set('e', n(e) + ' h');
          const cx = 20 + 340 * p, gx = x => 50 + x / S.t * 330, gy = y => 240 - y / S.d * 140;
          pic = `<rect x="0" y="30" width="400" height="36" fill="#555"/><path d="M0 48H400" stroke="#fff" stroke-dasharray="14 10" stroke-width="2"/>` +
            `<text x="20" y="22" class="ra-mid">0 km</text><text x="380" y="22" class="ra-mid">${S.d} km</text>` +
            `<g transform="translate(${cx},34)"><rect x="0" y="4" width="40" height="16" rx="5" fill="${C[1]}"/><rect x="8" y="-4" width="22" height="10" rx="3" fill="${C[1]}"/><circle cx="9" cy="22" r="5" fill="#111"/><circle cx="31" cy="22" r="5" fill="#111"/></g>` +
            `<path class="ra-ax" d="M50 95V240H385"/><text x="215" y="258" class="ra-mid">time (h)</text><text x="6" y="90">distance (km)</text>` +
            `<text x="${gx(S.t)}" y="254" class="ra-mid">${S.t}</text><text x="46" y="${gy(S.d) + 4}" text-anchor="end">${S.d}</text>` +
            `<path class="ra-faint" d="M${gx(0)} ${gy(0)}L${gx(S.t)} ${gy(S.d)}"/><path d="M${gx(0)} ${gy(0)}L${gx(e)} ${gy(s)}" stroke="${C[0]}" stroke-width="4"/><circle cx="${gx(e)}" cy="${gy(s)}" r="6" fill="${C[1]}"/>`;
          H = 262;
          ex = `<p class="big">Speed = ${n(sp)} km/h</p><ol class="steps"><li>Speed = distance ÷ time = ${S.d} km ÷ ${S.t} h = <b>${n(sp)} km/h</b></li>` +
            `<li>After ${n(e)} h: distance = speed × time = ${n(sp)} × ${n(e)} = <b>${n(s)} km</b></li>` +
            `<li>In m/s: ${n(sp)} km/h = ${n(sp)} × 1000 m ÷ 3600 s = <b>${n(sp / 3.6)} m/s</b></li></ol><p class="note">The distance-time graph is a straight line because the speed is steady. A steeper line means a faster car.</p>`;
          $('ra-play').textContent = S.playing ? '⏸ Pause' : '▶ Drive';
        }
        if (S.mode === 'rate') {
          el.querySelectorAll('[data-rp]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.rp === S.rp));
          const R = RATES[S.rp], u = R.au, f = x => u === '$' ? money(x) : n(x) + ' ' + u;
          set('rn', S.rn);
          if (!(S.ra > 0 && S.rq > 0)) ex = '<p class="bad">Use numbers above 0.</p>';
          else {
            const r = TT.unitRate(S.ra, S.rq), q = Math.min(Math.round(S.rq), 20), w = Math.min(60, 360 / Math.max(q, 1));
            pic = `<text x="20" y="30">${f(S.ra)} for ${n(S.rq)} ${R.qu}</text>` + blocks(20, 45, q, w, C[0], w >= 40 ? f(r) : null) + `<text x="20" y="100">1 ${R.qu} → ${f(r)}</text>` + blocks(20, 112, 1, w, C[2], w >= 40 ? f(r) : null);
            H = 160;
            ex = `<p>${R.t} <small>(change the numbers to make your own)</small></p><ol class="steps"><li>Rate = ${f(S.ra)} ÷ ${n(S.rq)} ${R.qu} = <b>${f(r)} per ${R.qu}</b></li><li>For ${S.rn} ${R.qu}: ${S.rn} × ${f(r)} = <b>${f(r * S.rn)}</b></li></ol><p class="note">A rate tells you how much for <b>one</b> unit. Find the rate first, then multiply.</p>`;
          }
        }
        svg.setAttribute('viewBox', `0 0 400 ${H}`);
        svg.innerHTML = pic;
        $('ra-ex').innerHTML = ex.replace(/=\s*(<b>)?≈ /g, '≈ $1'); // "= ≈ 16.67" reads as "≈ 16.67"
      };

      let last = 0;
      const step = now => {
        if (!el.isConnected || S.mode !== 'speed' || !S.playing) { S.playing = false; return; }
        S.e = Math.min(S.t, S.e + (now - last) / 4000 * S.t); last = now;
        const inp = $('ra-ie'); if (inp) inp.value = S.e;
        if (S.e >= S.t) S.playing = false;
        draw();
        if (S.playing) requestAnimationFrame(step);
      };
      const play = () => {
        S.playing = !S.playing;
        if (S.playing) { if (S.e >= S.t) S.e = 0; last = performance.now(); requestAnimationFrame(step); }
        draw();
      };

      el.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.m) { S.mode = b.dataset.m; S.playing = false; controls(); }
        else if (b.dataset.s) { const k = b.dataset.s; S[k] = Math.max(1, Math.min(20, S[k] + +b.dataset.d)); draw(); }
        else if (b.dataset.ba) { S.ba = +b.dataset.ba; draw(); }
        else if (b.dataset.pk) { S.pk = b.dataset.pk; controls(); }
        else if (b.dataset.rp) { const R = RATES[+b.dataset.rp]; S.rp = +b.dataset.rp; S.ra = R.a; S.rq = R.q; controls(); }
      });
      el.addEventListener('input', e => {
        const k = e.target.dataset.k; if (!k) return;
        S[k] = e.target.dataset.t ? e.target.value : +e.target.value;
        if (k === 't') { const r = $('ra-ie'); r.max = S.t; S.e = Math.min(S.e, S.t); r.value = S.e; }
        if (k === 'e') S.playing = false;
        draw();
      });

      $('ra-new').onclick = () => {
        target = TT.ratioQ(TT.level('ra'));
        $('ra-cq').textContent = target.t;
        $('ra-ans').value = ''; $('ra-cr').textContent = '';
      };
      $('ra-chk').onclick = () => {
        if (!target) return;
        const res = TT.ratioCheck(target, $('ra-ans').value);
        $('ra-cr').textContent = res.msg; $('ra-cr').className = res.ok ? 'ok' : 'bad';
      };
      controls();
    }
  };
})(globalThis.TT = globalThis.TT || {});
