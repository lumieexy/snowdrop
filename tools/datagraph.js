(TT => {
  // Pie sector angles in degrees, unrounded.
  TT.pieAngles = v => { const t = v.reduce((a, b) => a + b, 0); return v.map(x => t ? x / t * 360 : 0); };
  // Total, largest and smallest category; the first one wins a tie.
  TT.dataSummary = rows => {
    let mi = 0, li = 0;
    rows.forEach((r, i) => { if (r.value > rows[mi].value) mi = i; if (r.value < rows[li].value) li = i; });
    return { total: rows.reduce((a, r) => a + r.value, 0), most: rows[mi]?.label, least: rows[li]?.label, max: rows[mi]?.value, min: rows[li]?.value };
  };
  const nice = m => { const r = m / 5 || 1, p = 10 ** Math.floor(Math.log10(r)); return [1, 2, 5, 10].find(k => k * p >= r - 1e-9) * p; };
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const fx = x => +x.toFixed(4);
  const frac = (a, b) => Number.isInteger(a) && Number.isInteger(b) && b ? `${a / gcd(a, b)}/${b / gcd(a, b)}` : `${fx(a)}/${fx(b)}`;
  const C = ['#2f54eb', '#e4002b', '#ffcc29', '#0a8754', '#9b51e0', '#f2994a', '#00a3bf', '#8a8f9c'];
  const KEYS = [1, 2, 4, 5, 10, 20, 50, 100];
  const PRE = {
    fruit: { name: 'Favourite fruit', title: 'Favourite fruit of 26 pupils', unit: 'pupils', mode: 'pic', key: 2, rows: [['Apple', 8], ['Banana', 5], ['Orange', 6], ['Grapes', 3], ['Mango', 4]] },
    books: { name: 'Books read', title: 'Books borrowed each month', unit: 'books', mode: 'bar', key: 10, rows: [['Jan', 120], ['Feb', 85], ['Mar', 140], ['Apr', 95], ['May', 60]] },
    temp: { name: 'Temperature', title: 'Temperature during the day', unit: '°C', mode: 'line', key: 5, rows: [['9 am', 26], ['10 am', 28], ['11 am', 30], ['12 pm', 32], ['1 pm', 33], ['2 pm', 31]] },
    travel: { name: 'Travel to school', title: 'How 40 pupils travel to school', unit: 'pupils', mode: 'pie', key: 2, rows: [['Bus', 14], ['MRT', 10], ['Car', 6], ['Walk', 10]] }
  };
  const icon = (cx, cy, d, f, id) => {
    const r = d / 2, face = `<circle cx="${cx}" cy="${cy}" r="${r - 1}" fill="#ffcc29" stroke="#14161f" stroke-width="1.5"/><circle cx="${cx - r * .35}" cy="${cy - r * .2}" r="${r * .12}" fill="#14161f"/><circle cx="${cx + r * .35}" cy="${cy - r * .2}" r="${r * .12}" fill="#14161f"/><path d="M${cx - r * .45} ${cy + r * .2} Q${cx} ${cy + r * .75} ${cx + r * .45} ${cy + r * .2}" fill="none" stroke="#14161f" stroke-width="1.5"/>`;
    return f >= 1 - 1e-9 ? face : `<clipPath id="dg-c${id}"><rect x="${cx - r}" y="${cy - r}" width="${d * f}" height="${d}"/></clipPath><g clip-path="url(#dg-c${id})">${face}</g>`;
  };

  // Challenge questions about the graph state st: lvl 1 Easy, 2 Medium (the original set), 3 Hard.
  // q.t text, q.a answer (number, or a string; frac questions keep q.n/q.d), q.h hint, q.tol tolerance.
  TT.dgQ = {
    make(lvl, st) {
      const R = st.rows, V = R.map(r => r.value), n = R.length, T = V.reduce((a, b) => a + b, 0), i = TT.rint(0, n - 1), nm = k => R[k].label || '?', u = st.unit || '';
      let j = TT.rint(0, n - 2); if (j >= i) j++;
      const mx = Math.max(...V), mn = Math.min(...V), [hi, lo] = V[i] > V[j] ? [i, j] : [j, i];
      const one = v => V.filter(x => x === v).length === 1;
      const value = { k: 'value', t: `What is the value for ${nm(i)}?` + (st.mode === 'pic' ? ` Each picture stands for ${st.key}.` : ''), a: V[i], h: st.mode === 'pic' ? 'Count whole and half pictures, then multiply by the key.' : 'Tap it and read across to the scale.' };
      const most = { k: 'most', t: 'Which category has the most?', a: nm(V.indexOf(mx)), h: 'Look for the tallest bar, longest row, highest point or biggest slice.' };
      if (lvl === 1) {
        const kinds = [value, value];
        if (one(mx)) kinds.push(most);
        if (one(mn)) kinds.push({ k: 'least', t: 'Which category has the least?', a: nm(V.indexOf(mn)), h: 'Look for the shortest bar, shortest row, lowest point or smallest slice.' });
        return TT.pick(kinds);
      }
      const parts = st.mode !== 'line'; // a line graph's readings (e.g. °C over a day) are not parts of a whole: no total, share or angle
      if (lvl !== 3) {
        const kinds = ['value', 'value']; if (parts) kinds.push('total');
        if (V[i] !== V[j]) kinds.push('diff');
        if (one(mx)) kinds.push('most');
        if (st.mode === 'pie' && T) kinds.push('pct', 'pct');
        return { value, most,
          total: { k: 'total', t: 'What is the total of all the categories?', a: T, h: 'Read every value, then add them all.' },
          diff: { k: 'diff', t: `How many more ${u} does ${nm(hi)} have than ${nm(lo)}?`, a: V[hi] - V[lo], h: 'Read both values, then subtract the smaller from the larger.' },
          pct: { k: 'pct', t: `What percentage of the whole is ${nm(i)}? (to 1 d.p. if needed)`, a: V[i] / T * 100, tol: .05, h: `Percentage = value ÷ total × 100%. The total is ${fx(T)}.` }
        }[TT.pick(kinds)];
      }
      const kinds = [{ k: 'avg', t: `What is the average (mean) value of the ${n} categories? (to 1 d.p. if needed)`, a: T / n, tol: .05, h: `Average = total ÷ number of categories. Read and add every value, then divide by ${n}.` }];
      if (T && parts) kinds.push({ k: 'angle', t: `If this data were drawn as a pie chart, what angle would ${nm(i)} take? (to 1 d.p. if needed)`, a: V[i] / T * 360, tol: .05, h: 'Angle = value ÷ total × 360°.' },
        { k: 'pct', t: `What percentage of the total is ${nm(i)}? (to 1 d.p. if needed)`, a: V[i] / T * 100, tol: .05, h: 'Percentage = value ÷ total × 100%. Read every value to find the total first.' });
      if (T && parts && Number.isInteger(V[i]) && Number.isInteger(T) && V[i]) { const g = gcd(V[i], T);
        kinds.push({ k: 'frac', t: `What fraction of the total is ${nm(i)}? Give it in its simplest form, like 3/8.`, a: `${V[i] / g}/${T / g}`, n: V[i] / g, d: T / g, h: 'Fraction = value ÷ total. Divide top and bottom by their HCF.' }); }
      if (parts && V[lo] > 0 && V[hi] !== V[lo]) kinds.push({ k: 'pctmore', t: `${nm(hi)} is what percentage more than ${nm(lo)}? (to 1 d.p. if needed)`, a: (V[hi] - V[lo]) / V[lo] * 100, tol: .05, h: `Percentage more = difference ÷ ${nm(lo)} × 100%. Compare with the smaller one, ${nm(lo)}.` });
      if (parts && n >= 3) { const o = [...Array(n).keys()].filter(x => x !== i && x !== j), z = TT.pick(o), need = V[i] + V[j] - V[z];
        if (need > 0) kinds.push({ k: 'combine', t: `How many more ${u} would ${nm(z)} need to have as many as ${nm(i)} and ${nm(j)} together?`, a: need, h: `Add ${nm(i)} and ${nm(j)}, then subtract ${nm(z)}.` }); }
      return TT.pick(kinds);
    },
    // Numbers within tol (a trailing % is fine); fractions by value; words ignore case.
    isRight(q, s) {
      const x = String(s).trim().replace(/%$/, '').trim();
      if (q.k === 'frac') { const m = x.match(/^(\d+)\s*\/\s*(\d+)$/); return !!m && +m[2] > 0 && +m[1] * q.d === +m[2] * q.n; }
      return typeof q.a === 'number' ? x !== '' && Number.isFinite(+x) && Math.abs(+x - q.a) <= (q.tol || 1e-9) : x.toLowerCase() === q.a.trim().toLowerCase();
    }
  };

  // Printable worksheet: a preset drawn as a small bar (or line) graph with a readable scale, and the same questions.
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const chart = st => {
    const V = st.rows.map(r => r.value), n = V.length, g = V.reduce((a, b) => gcd(a, b)), line = st.mode === 'line';
    const base = line ? Math.floor(Math.min(...V) / 10) * 10 : 0, mx = Math.max(...V);
    const lab = [1, 2, 5, 10, 20, 25, 50, 100].find(k => k % g === 0 && (mx - base) / k <= 8) || g;
    const top = Math.ceil(mx / lab) * lab, X0 = 36, X1 = 292, Y0 = 178, Y1 = 28, y = v => Y0 - (v - base) / (top - base || 1) * (Y0 - Y1), w = (X1 - X0) / n;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200" font-family="sans-serif" font-size="10"><text x="150" y="14" text-anchor="middle" font-size="12" font-weight="bold">${esc(st.title)} (${esc(st.unit)})</text>`;
    for (let v = base; v <= top + 1e-9; v += g) s += `<line x1="${X0}" x2="${X1}" y1="${y(v)}" y2="${y(v)}" stroke="#999" stroke-width="${(v - base) % lab ? .3 : .8}"/>` + ((v - base) % lab ? '' : `<text x="${X0 - 4}" y="${y(v) + 3}" text-anchor="end">${v}</text>`);
    const cx = k => X0 + w * (k + .5);
    s += line ? `<polyline points="${V.map((v, k) => `${cx(k)},${y(v)}`).join(' ')}" fill="none" stroke="${C[0]}" stroke-width="2"/>` + V.map((v, k) => `<circle cx="${cx(k)}" cy="${y(v)}" r="3" fill="${C[0]}"/>`).join('')
      : V.map((v, k) => `<rect x="${cx(k) - w * .3}" y="${y(v)}" width="${w * .6}" height="${Y0 - y(v)}" fill="${C[k % C.length]}" stroke="#14161f"/>`).join('');
    return s + st.rows.map((r, k) => `<text x="${cx(k)}" y="${Y0 + 13}" text-anchor="middle">${esc(r.label)}</text>`).join('') + `<path d="M${X0} ${Y1 - 6}V${Y0}H${X1}" fill="none" stroke="#14161f" stroke-width="1.5"/></svg>`;
  };
  TT.qmakers.datagraph = {
    make(lv) {
      const p = PRE[TT.pick(Object.keys(PRE))], st = { ...p, rows: p.rows.map(([label, value]) => ({ label, value })) }, q = TT.dgQ.make(lv, st);
      const unit = { pct: '%', angle: '°', pctmore: '%' }[q.k] || (typeof q.a === 'number' && /^(value|total|diff|combine|avg)$/.test(q.k) ? ' ' + st.unit : '');
      return { q: q.t.replace(/ Each picture stands for \d+\./, ''), a: (typeof q.a === 'number' ? String(q.tol ? +q.a.toFixed(1) : q.a) : q.a) + unit, svg: chart(st) };
    }
  };

  TT.tools.datagraph = {
    name: 'Data and graphs', subject: 'Maths', level: 'P1–P6', blurb: 'Type a small table and see it as a picture graph, bar graph, line graph or pie chart, then read it.',
    mount(el) {
      let st, sel = null, q = null;
      el.innerHTML = `
      <style>.dg-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:var(--soft);color:var(--ink);touch-action:manipulation}
      .dg-svg text{fill:currentColor;font:700 13px Nunito,sans-serif}.dg-svg .dg-t{font:600 17px Fredoka,sans-serif}.dg-svg .dg-g{stroke:var(--line);stroke-width:1.5}.dg-svg .dg-ax{stroke:currentColor;stroke-width:2}
      .dg-svg [data-i]{cursor:pointer}.dg-svg .dg-pl{fill:#fff;stroke:#14161f;stroke-width:3;paint-order:stroke;pointer-events:none}.dg-svg .dg-rd{stroke:var(--red);stroke-width:2;stroke-dasharray:6 5;pointer-events:none}
      .dg-tab td{padding:4px}.dg-tab input{min-height:40px!important;padding:4px 8px!important}.dg-sel{width:auto!important;flex:1 1 120px}</style>
      <div class="split">
        <div>
          <div class="seg" role="group" aria-label="Graph type">${[['pic', 'Picture graph'], ['bar', 'Bar graph'], ['line', 'Line graph'], ['pie', 'Pie chart']].map(([m, t]) => `<button data-m="${m}">${t}</button>`).join('')}</div>
          <svg id="dg-svg" class="dg-svg" viewBox="0 0 480 330" role="img" aria-label="Graph of the table. Tap a part to read it." style="margin-top:10px"></svg>
          <p class="words" id="dg-read" aria-live="polite"></p>
          <div class="stepper" id="dg-keyrow"><span>Each ☺ stands for</span><button id="dg-km" aria-label="Smaller key">−</button><b id="dg-k"></b><button id="dg-kp" aria-label="Bigger key">+</button></div>
          <p class="note" id="dg-note"></p>
        </div>
        <div class="panel">
          <div class="chips row">${Object.entries(PRE).map(([k, p]) => `<button class="chip" data-p="${k}">${p.name}</button>`).join('')}</div>
          <div class="row"><div class="grow"><label for="dg-title">Title</label><input id="dg-title"></div><div style="flex:0 1 110px"><label for="dg-unit">Unit</label><input id="dg-unit"></div></div>
          <div class="scroll"><table class="dg-tab"><thead><tr><th>Category</th><th>Value</th><th></th></tr></thead><tbody id="dg-body"></tbody></table></div>
          <button id="dg-add">+ Add row</button>
          <ul class="facts" id="dg-facts"></ul>
          <div class="row"><span><b>Compare</b></span><select id="dg-a" class="dg-sel" aria-label="First category"></select><span>and</span><select id="dg-b" class="dg-sel" aria-label="Second category"></select></div>
          <p id="dg-diff"></p>
          <div class="card">
            <b>Challenge</b>
            <p id="dg-q">Press New challenge for a question about the graph on the left.</p>
            <div class="row"><input id="dg-ans" aria-label="Your answer" placeholder="Your answer"><button id="dg-chk">Check</button></div>
            <button class="pri" id="dg-new">New challenge</button>${TT.levelSel('dg')}
            <p id="dg-r" aria-live="polite"></p>
          </div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id), svg = $('dg-svg');
      const table = () => {
        $('dg-title').value = st.title; $('dg-unit').value = st.unit;
        $('dg-body').innerHTML = st.rows.map((r, i) => `<tr><td><input data-i="${i}" data-f="label" value="${TT.esc(r.label)}" aria-label="Category ${i + 1}"></td><td><input type="number" min="0" step="any" inputmode="decimal" data-i="${i}" data-f="value" value="${r.value}" aria-label="Value ${i + 1}"></td><td><button data-del="${i}" aria-label="Remove row ${i + 1}"${st.rows.length <= 2 ? ' disabled' : ''}>✕</button></td></tr>`).join('');
        $('dg-add').disabled = st.rows.length >= 8;
      };
      const draw = () => {
        el.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === st.mode));
        $('dg-keyrow').hidden = st.mode !== 'pic'; $('dg-k').textContent = st.key;
        const R = st.rows, n = R.length, V = R.map(r => r.value), L = R.map(r => TT.esc(r.label || '?')), U = TT.esc(st.unit), T = V.reduce((a, b) => a + b, 0);
        let s = `<text x="240" y="24" text-anchor="middle" class="dg-t">${TT.esc(st.title)}</text>`, read = '', note = '';
        if (sel >= n) sel = null;
        if (st.mode === 'bar' || st.mode === 'line') {
          const mx = Math.max(...V, 0), step = nice(mx), top = Math.ceil(mx / step - 1e-9) * step || step, Y = v => 290 - v / top * 240, bw = 415 / n, X = i => 50 + bw * (i + .5);
          for (let k = 0; k * step <= top + 1e-9; k++) { const y = Y(k * step); s += `<line class="dg-g" x1="50" x2="465" y1="${y}" y2="${y}"/><text x="44" y="${y + 4}" text-anchor="end">${fx(k * step)}</text>`; }
          s += `<text x="12" y="165" transform="rotate(-90 12 165)" text-anchor="middle">${U}</text>`;
          if (st.mode === 'bar') R.forEach((r, i) => s += `<rect x="${X(i) - bw * .3}" y="${Y(V[i])}" width="${bw * .6}" height="${290 - Y(V[i])}" fill="${C[i % 8]}"${sel === i ? ' stroke="var(--ink)" stroke-width="3"' : ''}/>`);
          else s += `<polyline points="${V.map((v, i) => X(i) + ',' + Y(v)).join(' ')}" fill="none" stroke="var(--blue)" stroke-width="3"/>` + V.map((v, i) => `<circle cx="${X(i)}" cy="${Y(v)}" r="${sel === i ? 9 : 6}" fill="var(--blue)" stroke="var(--bg)" stroke-width="2"/>`).join('');
          s += `<line class="dg-ax" x1="50" y1="40" x2="50" y2="290"/><line class="dg-ax" x1="50" y1="290" x2="465" y2="290"/>`;
          R.forEach((r, i) => s += `<text x="${X(i)}" y="310" text-anchor="middle">${L[i]}</text><rect data-i="${i}" x="${X(i) - bw / 2}" y="34" width="${bw}" height="286" fill="transparent"/>`);
          if (sel != null) {
            s += `<line class="dg-rd" x1="50" x2="${X(sel)}" y1="${Y(V[sel])}" y2="${Y(V[sel])}"/>`;
            read = q ? 'Follow the dashed line across to the scale.' : `${L[sel]}: ${fx(V[sel])} ${U}. Read across from the ${st.mode === 'bar' ? 'top of the bar' : 'point'} to the scale.`;
          } else read = `Tap a ${st.mode === 'bar' ? 'bar' : 'point'} to read its value from the scale.`;
          if (st.mode === 'line') note = 'A line graph shows how something changes over time. The steeper the line, the faster the change.';
          else note = `Each line on the scale goes up by ${fx(step)}. A bar half way between two lines is ${fx(step / 2)} more than the lower one.`;
        } else if (st.mode === 'pic') {
          const key = st.key, rh = Math.min(46, 250 / n), mxI = Math.max(...V.map(v => v / key), 1), sz = Math.min(rh - 6, 360 / Math.ceil(mxI) - 2);
          s += `<line class="dg-ax" x1="96" x2="96" y1="38" y2="${40 + rh * n}"/>`;
          R.forEach((r, i) => {
            const cy = 40 + rh * (i + .5), whole = Math.floor(V[i] / key + 1e-9), part = V[i] / key - whole;
            s += `<g data-i="${i}"><rect x="0" y="${40 + rh * i}" width="480" height="${rh}" fill="${sel === i ? 'var(--sun)' : 'transparent'}" opacity=".4"/><text x="88" y="${cy + 4}" text-anchor="end">${L[i]}</text>`;
            const kmax = Math.min(whole + (part > 1e-9 ? 1 : 0), 60);
            if (kmax < whole + (part > 1e-9 ? 1 : 0)) note = `Only 60 pictures are drawn for ${L[i]}. Choose a bigger key to see them all.`;
            for (let k = 0; k < kmax; k++) s += icon(104 + k * (sz + 2) + sz / 2, cy, sz, k < whole ? 1 : part, i);
            s += '</g>';
            if (part > 1e-9 && Math.abs(part - .5) > 1e-9) note = `Some values are not a whole or half number of pictures with this key. Try a different key so every value can be drawn neatly.`;
          });
          s += icon(112, 312, 22, 1, 'k') + `<text x="130" y="317">Key: each picture = ${key} ${U}</text>`;
          if (!note) note = `Half a picture stands for ${fx(key / 2)}. Count the pictures, then multiply by ${key}.`;
          read = sel == null ? 'Tap a row to count its pictures.' : q ? `Count the pictures for ${L[sel]}, then multiply by ${key}.` : `${L[sel]}: ${fx(V[sel] / key)} pictures × ${key} = ${fx(V[sel])} ${U}`;
        } else {
          const A = TT.pieAngles(V), P = (a, r) => [170 + r * Math.cos(a * Math.PI / 180), 185 + r * Math.sin(a * Math.PI / 180)];
          let a0 = -90;
          if (!T) s += `<text x="170" y="185" text-anchor="middle">All values are 0.</text>`;
          A.forEach((a, i) => {
            if (!a) return;
            const a1 = a0 + a, [x0, y0] = P(a0, 120), [x1, y1] = P(a1, 120), [ox, oy] = P(a0 + a / 2, sel === i ? 8 : 0), dx = ox - 170, dy = oy - 185;
            s += a >= 359.999 ? `<circle data-i="${i}" cx="170" cy="185" r="120" fill="${C[i % 8]}"/>` : `<path data-i="${i}" transform="translate(${dx} ${dy})" d="M170 185 L${x0} ${y0} A120 120 0 ${a > 180 ? 1 : 0} 1 ${x1} ${y1}Z" fill="${C[i % 8]}" stroke="var(--bg)" stroke-width="2"/>`;
            if (a > 20) { const [tx, ty] = P(a0 + a / 2, 75); s += `<text x="${tx + dx}" y="${ty + dy + 4}" text-anchor="middle" class="dg-pl">${+(a / 3.6).toFixed(1)}%</text>`; }
            a0 = a1;
          });
          R.forEach((r, i) => s += `<g data-i="${i}"><rect x="316" y="${56 + i * 30}" width="20" height="20" rx="4" fill="${C[i % 8]}"/><text x="344" y="${71 + i * 30}">${L[i]}: ${fx(V[i])}</text></g>`);
          read = sel == null ? 'Tap a slice to see its fraction, percentage and angle.' : q ? `${L[sel]} is the highlighted slice.` : `${L[sel]}: ${fx(V[sel])} out of ${fx(T)} = ${frac(V[sel], T)} = ${fx(V[sel] / T * 100)}% → ${frac(V[sel], T)} × 360° = ${fx(A[sel])}°`;
          note = `The whole circle is ${fx(T)} ${U} and 360°. So 1 ${U.replace(/s$/, '') || 'unit'} gets 360° ÷ ${fx(T)} = ${fx(360 / (T || 1))}°.`;
        }
        svg.innerHTML = s; $('dg-read').textContent = ''; $('dg-read').innerHTML = read; $('dg-note').textContent = note;
        // Readouts give answers away, so hide them during a challenge.
        const D = TT.dataSummary(R), tie = v => R.map((r, i) => r.value === v ? L[i] : null).filter(Boolean).join(', ');
        $('dg-facts').hidden = $('dg-diff').hidden = !!q;
        $('dg-facts').innerHTML = `<li>Total = ${V.map(fx).join(' + ')} = <b>${fx(T)}</b> ${U}</li><li>Most: <b>${tie(D.max)}</b> (${fx(D.max)})</li><li>Least: <b>${tie(D.min)}</b> (${fx(D.min)})</li>`;
        ['dg-a', 'dg-b'].forEach((id, j) => { const e = $(id), v = e.selectedIndex; e.innerHTML = L.map((l, i) => `<option value="${i}">${l}</option>`).join(''); e.selectedIndex = v >= 0 && v < n ? v : Math.min(j, n - 1); });
        const a = +$('dg-a').value, b = +$('dg-b').value, [hi, lo] = V[a] >= V[b] ? [a, b] : [b, a];
        $('dg-diff').innerHTML = a === b ? 'Pick two different categories to find the difference.' : `Difference = ${L[hi]} − ${L[lo]} = ${fx(V[hi])} − ${fx(V[lo])} = <b>${fx(V[hi] - V[lo])}</b>. ${L[hi]} has ${fx(V[hi] - V[lo])} more ${U} than ${L[lo]}.`;
      };
      const load = k => { const p = PRE[k]; st = { mode: p.mode, key: p.key, title: p.title, unit: p.unit, rows: p.rows.map(([label, value]) => ({ label, value })) }; sel = q = null; $('dg-q').textContent = 'Press New challenge for a question about the graph on the left.'; $('dg-r').textContent = ''; table(); draw(); };
      el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => load(b.dataset.p));
      el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { st.mode = b.dataset.m; sel = null; draw(); });
      svg.addEventListener('click', e => { const g = e.target.closest('[data-i]'); if (!g) return; sel = +g.dataset.i === sel ? null : +g.dataset.i; draw(); });
      $('dg-body').addEventListener('input', e => { const t = e.target, r = st.rows[t.dataset.i]; if (!r) return; r[t.dataset.f] = t.dataset.f === 'value' ? Math.max(0, +t.value || 0) : t.value; draw(); });
      $('dg-body').addEventListener('click', e => { const i = e.target.closest('[data-del]')?.dataset.del; if (i == null) return; st.rows.splice(+i, 1); sel = null; table(); draw(); });
      $('dg-add').onclick = () => { st.rows.push({ label: 'New', value: 1 }); table(); draw(); };
      $('dg-title').oninput = e => { st.title = e.target.value; draw(); };
      $('dg-unit').oninput = e => { st.unit = e.target.value; draw(); };
      $('dg-a').onchange = $('dg-b').onchange = draw;
      const key = d => { st.key = KEYS[Math.max(0, Math.min(KEYS.length - 1, KEYS.indexOf(st.key) + d))]; draw(); };
      $('dg-km').onclick = () => key(-1); $('dg-kp').onclick = () => key(1);
      $('dg-new').onclick = () => {
        q = TT.dgQ.make(TT.level('dg'), st);
        sel = null; draw(); $('dg-q').textContent = q.t; $('dg-ans').value = ''; $('dg-r').textContent = '';
      };
      $('dg-chk').onclick = () => {
        if (!q) return;
        const ok = TT.dgQ.isRight(q, $('dg-ans').value);
        $('dg-r').textContent = ok ? `Correct! The answer is ${typeof q.a === 'number' ? fx(q.a) : q.a}.` : 'Not yet. ' + q.h;
        $('dg-r').className = ok ? 'ok' : 'bad';
        if (ok) { q = null; draw(); }
      };
      load('fruit');
    }
  };
})(globalThis.TT = globalThis.TT || {});
