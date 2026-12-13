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
    money: c => '$' + (c / 100).toFixed(2)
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
            <div class="row"><label for="pc-a" style="margin:0">Answer</label><input id="pc-a" inputmode="decimal"><button id="pc-chk">Check</button><button class="pri" id="pc-new">New challenge</button></div>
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
        const r = TT.rint, k = TT.pick(['shade', 'read', 'of', 'gst']);
        if (k === 'shade') { const t = r(1, 99); q = { k, ans: t, t: `Shade ${TT.pick([`${t}%`, `${t}/100`, `${r2(t / 100)}`])} of the grid, then press Check.` }; fill(0); }
        if (k === 'read') { const t = r(1, 99); fill(t); q = { k, ans: t, t: 'What percentage of the grid is shaded? (Type the number.)' }; }
        if (k === 'of') { const p = TT.pick([10, 20, 25, 50, 75, 5, 15, 30, 40, 60]), base = TT.pick([20, 40, 60, 80, 120, 200, 240, 360, 500]); q = { k, ans: TT.pc.of(p, base), t: `What is ${p}% of ${base}?` }; }
        if (k === 'gst') { const c = r(2, 60) * 100; q = { k, ans: TT.pc.gst(c).total / 100, t: `A meal costs ${TT.pc.money(c)} before GST. GST is 9%. How much is the bill with GST, in dollars?` }; }
        $('pc-cq').textContent = q.t; $('pc-a').value = ''; $('pc-r').textContent = '';
      };
      $('pc-chk').onclick = () => {
        if (!q) return;
        const got = q.k === 'shade' ? n() : parseFloat($('pc-a').value.replace(/[$%,]/g, '')), ok = Math.abs(got - q.ans) < 1e-9;
        $('pc-r').textContent = ok ? 'Correct!' : q.k === 'shade' ? `You shaded ${got}. You need ${q.ans}.` : q.k === 'gst' ? `Not yet. Find 9% of the price, then add it on (or multiply by 1.09).` : 'Not yet. Find 1% or 10% first, then scale up.';
        $('pc-r').className = ok ? 'ok' : 'bad';
      };
      draw(); work();
    }
  };
})(globalThis.TT = globalThis.TT || {});
