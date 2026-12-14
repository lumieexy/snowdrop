(TT => {
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const r2 = x => Math.round(x * 100) / 100;
  // Money is in integer cents; GST in Singapore is 9% (from 1 Jan 2024).
  TT.pc = {
    GST: 9,
    fromCount(n) { const g = gcd(n, 100) || 100; return { frac: [n / g, 100 / g], dec: String(r2(n / 100)), pct: n + '%' }; },
    of: (p, q) => r2(p * q / 100),
    discount: (cents, p) => { const off = Math.round(cents * p / 100); return { off, after: cents - off }; },
    gst: cents => { const tax = Math.round(cents * TT.pc.GST / 100); return { tax, total: cents + tax }; },
    money: c => '$' + (c / 100).toFixed(2),
    // One challenge at lv 1 Easy, 2 Medium (today's), 3 Hard. q.fill = squares to pre-shade; q.key = an accepted answer.
    makeQ(lv = 2) {
      const r = TT.rint, P = TT.pick, H = TT.pc.hardQ;
      let q;
      if (lv === 1) {
        const k = P(['shade', 'read', 'of']);
        if (k === 'shade') { const t = r(1, 9) * 10; q = { k, ans: t, t: `Shade ${P([`${t}%`, `${t}/100`])} of the grid, then press Check.`, fill: 0 }; }
        if (k === 'read') { const t = r(1, 19) * 5; q = { k, ans: t, t: 'What percentage of the grid is shaded? (Type the number.)', fill: t }; }
        if (k === 'of') { const p = P([10, 50, 100]), base = P([20, 40, 60, 80, 100, 200]); q = { k, ans: TT.pc.of(p, base), t: `What is ${p}% of ${base}?` }; }
      } else if (lv === 3) { const i = r(0, 5); q = { ...H.make[i](), kind: i }; }
      else {
        const k = P(['shade', 'read', 'of', 'gst']);
        if (k === 'shade') { const t = r(1, 99); q = { k, ans: t, t: `Shade ${P([`${t}%`, `${t}/100`, `${r2(t / 100)}`])} of the grid, then press Check.`, fill: 0 }; }
        if (k === 'read') { const t = r(1, 99); q = { k, ans: t, t: 'What percentage of the grid is shaded? (Type the number.)', fill: t }; }
        if (k === 'of') { const p = P([10, 20, 25, 50, 75, 5, 15, 30, 40, 60]), base = P([20, 40, 60, 80, 120, 200, 240, 360, 500]); q = { k, ans: TT.pc.of(p, base), t: `What is ${p}% of ${base}?` }; }
        if (k === 'gst') { const c = r(2, 60) * 100; q = { k, ans: TT.pc.gst(c).total / 100, t: `A meal costs ${TT.pc.money(c)} before GST. GST is 9%. How much is the bill with GST, in dollars?` }; }
      }
      q.key = String(r2(q.ans));
      return q;
    },
    // Hard kinds from explicit numbers (money in whole dollars unless said).
    hardQ: {
      before: (orig, p) => ({ k: 'h', ans: orig, t: `After a ${p}% discount, a bag costs $${orig * (100 - p) / 100}. What was the price before the discount, in dollars?`, why: `$${orig * (100 - p) / 100} is ${100 - p}% of the price, so 1% is ${TT.pc.money(orig)} and 100% is $${orig}.` }),
      noGst: c => ({ k: 'h', ans: c, t: `A bill including 9% GST is ${TT.pc.money(c * 109)}. What was the price before GST, in dollars?`, why: `${TT.pc.money(c * 109)} is 109% of the price: ${TT.pc.money(c * 109)} ÷ 109 × 100 = $${c}.` }),
      change: (a, p, up) => { const M = TT.pc.money, b = up ? a * (100 + p) : a * (100 - p); return { k: 'h', ans: p, t: `A price went ${up ? 'up' : 'down'} from ${M(a * 100)} to ${M(b)}. What is the percentage ${up ? 'increase' : 'decrease'}?`, why: `The change is ${M(Math.abs(b - a * 100))} out of the old price $${a}: × 100% = ${p}%.` }; },
      both: (c, p) => { const d = TT.pc.discount(c * 100, p), g = TT.pc.gst(d.after); return { k: 'h', ans: g.total / 100, t: `A $${c} jacket has a ${p}% discount, then 9% GST is added to the discounted price. How much is paid, in dollars?`, why: `After discount ${TT.pc.money(d.after)}; GST ${TT.pc.money(g.tax)}; total ${TT.pc.money(g.total)}.` }; },
      whole: (p, n) => ({ k: 'h', ans: n, t: `${p}% of a number is ${p * n / 100}. What is the number?`, why: `1% is ${p * n / 100} ÷ ${p} = ${r2(n / 100)}, so 100% is ${n}.` }),
      rest: (x, p, q) => { const left = x * (100 - p) * (100 - q) / 10000; return { k: 'h', ans: left, t: `Sam had $${x}. He spent ${p}% of it on shoes and ${q}% of the remainder on a cap. How much money did he have left, in dollars?`, why: `After shoes: ${100 - p}% of $${x} = $${r2(x * (100 - p) / 100)}. After the cap: ${100 - q}% of that = $${r2(left)}.` }; }
    },
    // {ok, msg}; shaded is the number of squares shaded (for 'shade' questions).
    checkQ(q, raw, shaded) {
      const got = q.k === 'shade' ? shaded : parseFloat(String(raw).replace(/[$%,]/g, '')), ok = Math.abs(got - q.ans) < 1e-9;
      return { ok, msg: ok ? 'Correct!' + (q.why ? ' ' + q.why : '') : q.k === 'shade' ? `You shaded ${got}. You need ${q.ans}.` : q.k === 'gst' ? `Not yet. Find 9% of the price, then add it on (or multiply by 1.09).` : q.why ? `Not yet. The answer is ${q.key}. ${q.why}` : 'Not yet. Find 1% or 10% first, then scale up.' };
    }
  };
  const PK = TT.pick, R = TT.rint;
  TT.pc.hardQ.make = [
    () => TT.pc.hardQ.before(R(2, 15) * 20, PK([10, 20, 25, 30, 40, 15])),
    () => TT.pc.hardQ.noGst(R(5, 90)),
    () => TT.pc.hardQ.change(PK([20, 40, 50, 80, 120, 200]), PK([5, 10, 15, 20, 25, 30, 40, 50]), Math.random() < .5),
    () => TT.pc.hardQ.both(R(4, 30) * 10, PK([10, 15, 20, 25, 30])),
    () => { const p = PK([5, 15, 35, 45, 12, 8, 24]), g = 100 / gcd(p, 100); return TT.pc.hardQ.whole(p, R(2, 20) * g); },
    () => TT.pc.hardQ.rest(R(1, 5) * 400, PK([10, 20, 25, 40, 50]), PK([10, 20, 25, 40, 50]))
  ];
  // Printable: a 10 × 10 grid drawn from the question (blank to shade, or the first n squares shaded to read).
  const grid = n => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 204 204">${Array.from({ length: 100 }, (_, i) => `<rect x="${2 + i % 10 * 20}" y="${2 + Math.floor(i / 10) * 20}" width="20" height="20" fill="${i < n ? '#7dc4ff' : '#fff'}" stroke="#14161f"/>`).join('')}</svg>`;
  TT.qmakers.percent = {
    make(lv) {
      const q = TT.pc.makeQ(lv), t = q.t.replace(', then press Check.', '.').replace(' (Type the number.)', '');
      if (q.k === 'shade') return { q: t, a: `${q.ans} squares`, svg: grid(0) };
      if (q.k === 'read') return { q: t, a: q.ans + '%', svg: grid(q.ans) };
      return { q: t, a: /dollars\?$/.test(t) ? '$' + q.ans.toFixed(2) : /percentage/.test(t) ? q.ans + '%' : String(r2(q.ans)) };
    }
  };

  TT.tools.percent = {
    name: 'Percentage grid', subject: 'Maths', level: 'P5–P6', blurb: 'Shade a hundred grid to link fractions, decimals and percentages, then work out discounts and GST.',
    mount(el) {
      const on = Array(100).fill(false); for (let i = 0; i < 35; i++) on[i] = true;
      let paint = null, q = null;
      el.innerHTML = `
      <style>
        .pc-svg{width:100%;max-width:440px;display:block;margin:auto;touch-action:none;user-select:none;cursor:crosshair}
        .pc-row{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center}
        .pc-row div{border:2px solid var(--line);border-radius:12px;padding:6px}.pc-row b{display:block;font:600 30px Fredoka,sans-serif}
        .pc-in{display:grid;grid-template-columns:1fr 1fr;gap:8px}.pc-in label{margin:0;font-size:14px}
      </style>
      <div class="split">
        <div>
          <svg id="pc-s" class="pc-svg" viewBox="0 0 404 404" role="img" aria-label="Hundred grid. Tap or drag across squares to shade them."></svg>
          <div class="row"><button id="pc-clr">Clear</button><button id="pc-row">Shade 10 more</button><button id="pc-one">Shade 1 more</button></div>
        </div>
        <div class="panel">
          <div class="pc-row" aria-live="polite"><div>Fraction<b id="pc-f"></b></div><div>Decimal<b id="pc-d"></b></div><div>Percent<b id="pc-p"></b></div></div>
          <ul class="facts" id="pc-x"></ul>
          <div class="card">
            <b>Percentage of a quantity, discount and GST</b>
            <div class="pc-in">
              <span><label for="pc-q">Price ($)</label><input id="pc-q" inputmode="decimal" value="80"></span>
              <span><label for="pc-pp">Discount (%)</label><input id="pc-pp" type="number" min="0" max="100" value="25"></span>
            </div>
            <ol class="steps" id="pc-w"></ol>
          </div>
          <div class="card">
            <b>Challenge</b>
            <p id="pc-cq">Press New challenge.</p>
            <div class="row"><label for="pc-a" style="margin:0">Answer</label><input id="pc-a" inputmode="decimal"><button id="pc-chk">Check</button><button class="pri" id="pc-new">New challenge</button>${TT.levelSel('pc')}</div>
            <p id="pc-r" aria-live="polite"></p>
          </div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id), svg = $('pc-s');
      const n = () => on.filter(Boolean).length;
      const draw = () => {
        let h = '';
        for (let i = 0; i < 100; i++) h += `<rect x="${2 + (i % 10) * 40}" y="${2 + Math.floor(i / 10) * 40}" width="40" height="40" fill="${on[i] ? '#ffcc29' : '#fff'}" stroke="#14161f" stroke-width="${1.5}"/>`;
        h += `<rect x="2" y="2" width="400" height="400" fill="none" stroke="#14161f" stroke-width="4"/>`;
        svg.innerHTML = h;
        const k = n(), c = TT.pc.fromCount(k);
        $('pc-f').textContent = c.frac[0] && c.frac[1] !== 1 ? c.frac.join('/') : String(c.frac[0]);
        $('pc-d').textContent = c.dec; $('pc-p').textContent = c.pct;
        $('pc-x').innerHTML = [`${k} out of 100 squares are shaded: ${k}/100 = ${k}%. "Per cent" means "out of 100".`,
          c.frac[1] !== 100 && k ? `Simplify ${k}/100 by dividing top and bottom by ${100 / c.frac[1]}: ${c.frac.join('/')}.` : 'Each square is 1/100 = 0.01 = 1%.',
          `As a decimal, ${k} hundredths = ${c.dec}. Each full row is 10% = 0.1.`,
          `Unshaded: ${100 - k}%. Shaded + unshaded = 100%.`].map(s => `<li>${s}</li>`).join('');
      };
      const cell = e => { const r = svg.getBoundingClientRect(), x = Math.floor(((e.clientX - r.left) / r.width * 404 - 2) / 40), y = Math.floor(((e.clientY - r.top) / r.height * 404 - 2) / 40); return x >= 0 && x < 10 && y >= 0 && y < 10 ? y * 10 + x : -1; };
      svg.addEventListener('pointerdown', e => { const i = cell(e); if (i < 0) return; paint = !on[i]; on[i] = paint; svg.setPointerCapture(e.pointerId); draw(); });
      svg.addEventListener('pointermove', e => { if (paint == null) return; const i = cell(e); if (i >= 0 && on[i] !== paint) { on[i] = paint; draw(); } });
      svg.addEventListener('pointerup', () => paint = null);
      const fill = k => { on.fill(false); for (let i = 0; i < Math.min(100, k); i++) on[i] = true; draw(); };
      $('pc-clr').onclick = () => fill(0);
      $('pc-row').onclick = () => fill(n() + 10);
      $('pc-one').onclick = () => fill(n() + 1);
      const work = () => {
        const price = Math.round(parseFloat($('pc-q').value.replace(/[$,]/g, '')) * 100), p = Math.round(+$('pc-pp').value);
        if (!Number.isFinite(price) || price <= 0 || !(p >= 0 && p <= 100)) { $('pc-w').innerHTML = '<li>Type a price and a discount from 0 to 100%.</li>'; return; }
        const M = TT.pc.money, d = TT.pc.discount(price, p), g = TT.pc.gst(d.after);
        $('pc-w').innerHTML = [
          `${p}% of ${M(price)} = ${p}/100 × ${M(price)} = <b>${M(d.off)}</b> discount.`,
          `Price after discount = ${M(price)} − ${M(d.off)} = <b>${M(d.after)}</b>. (Or ${100 - p}% of ${M(price)}.)`,
          `GST is 9% of ${M(d.after)} = ${M(g.tax)}.`,
          `Price with GST = ${M(d.after)} + ${M(g.tax)} = <b>${M(g.total)}</b>. (Or 109% of ${M(d.after)}.)`
        ].map(s => `<li>${s}</li>`).join('');
      };
      $('pc-q').oninput = $('pc-pp').oninput = work;
      $('pc-new').onclick = () => {
        q = TT.pc.makeQ(TT.level('pc'));
        if (q.fill != null) fill(q.fill);
        $('pc-cq').textContent = q.t; $('pc-a').value = ''; $('pc-r').textContent = '';
      };
      $('pc-chk').onclick = () => {
        if (!q) return;
        const res = TT.pc.checkQ(q, $('pc-a').value, n());
        $('pc-r').textContent = res.msg; $('pc-r').className = res.ok ? 'ok' : 'bad';
      };
      draw(); work();
    }
  };
})(globalThis.TT = globalThis.TT || {});
