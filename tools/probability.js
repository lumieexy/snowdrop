(TT => {
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  TT.frac = (n, d) => { if (!n) return '0'; const g = gcd(n, d); return d / g === 1 ? String(n / g) : `${n / g}/${d / g}`; };
  TT.diceSumProbs = () => { const o = {}; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) o[a + b] = (o[a + b] || 0) + 1; return o; };
  // Two draws from a bag; c1 is the first colour, c2 the second.
  TT.treeProbs = (counts, replace) => {
    const ks = Object.keys(counts), n = ks.reduce((s, k) => s + counts[k], 0), out = [];
    for (const a of ks) for (const b of ks) {
      const num = counts[a] * (counts[b] - (!replace && a === b ? 1 : 0)), den = n * (replace ? n : n - 1);
      if (num > 0) { const g = gcd(num, den); out.push({ path: [a, b], num: num / g, den: den / g }); }
    }
    return out;
  };
  // Printable worksheet: the questions are already plain text; the key gives the simplest fraction and the working.
  TT.qmakers.probability = { make(lv) { const t = TT.probQ.make(lv); return { q: t.q, a: `${TT.frac(t.n, t.d)} — ${t.why.replace(/\.$/, '')}` }; } };
  TT.spinnerProbs = sectors => { const t = sectors.reduce((s, x) => s + x.size, 0); return sectors.map(x => x.size / t); };

  // Challenge questions: lvl 1 Easy, 2 Medium (the original set), 3 Hard. Answer is n/d; p holds the numbers for checks.
  const dicePairs = f => { let c = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (f(a, b)) c++; return c; };
  TT.probQ = {
    make(lvl) {
      if (lvl === 1) {
        const k = TT.rint(0, 2);
        if (k === 0) { const r = TT.rint(1, 6), b = TT.rint(1, 6), c = TT.pick([['red', r], ['blue', b]]);
          return { n: c[1], d: r + b, q: `A bag has ${r} red and ${b} blue balls. One ball is taken at random. What is P(${c[0]})?`, why: `${c[1]} ${c[0]} out of ${r + b} balls.` }; }
        if (k === 1) { const m = TT.rint(1, 6); return { n: 1, d: 6, q: `A fair dice is rolled. What is the probability of getting a ${m}?`, why: `only 1 of the 6 numbers is ${m}.` }; }
        const ev = Math.random() < .5; return { n: 3, d: 6, q: `A fair dice is rolled. What is the probability of an ${ev ? 'even' : 'odd'} number?`, why: `${ev ? '2, 4, 6' : '1, 3, 5'} are 3 of the 6 numbers.` };
      }
      if (lvl !== 3) {
        const k = TT.rint(0, 3);
        if (k === 0) {
          const r = TT.rint(1, 6), b = TT.rint(1, 6), g = TT.rint(1, 5), n = r + b + g, c = TT.pick([['red', r], ['blue', b], ['green', g]]);
          return { n: c[1], d: n, q: `A bag has ${r} red, ${b} blue and ${g} green balls. One ball is taken at random. What is P(${c[0]})?`, why: `${c[1]} ${c[0]} out of ${n} balls.` };
        }
        if (k === 1) { const s = TT.rint(2, 12), h = TT.diceSumProbs()[s];
          return { n: h, d: 36, q: `Two fair dice are thrown. What is the probability that the sum is ${s}?`, why: `${h} of the 36 cells in the possibility diagram have sum ${s}.` }; }
        if (k === 2) { const m = TT.rint(1, 5);
          return { n: 6 - m, d: 6, q: `A fair dice is rolled. What is the probability of a number greater than ${m}?`, why: `${6 - m} of the 6 numbers are greater than ${m}.` }; }
        const r = TT.rint(2, 5), b = TT.rint(1, 5), rep = Math.random() < .5, n = r + b;
        const t = rep ? { n: r * r, d: n * n } : { n: r * (r - 1), d: n * (n - 1) };
        t.q = `A bag has ${r} red and ${b} blue balls. Two are taken one after the other ${rep ? 'with' : 'without'} replacement. What is P(both red)?`;
        t.why = `${r}/${n} × ${rep ? r : r - 1}/${rep ? n : n - 1}.`;
        return t;
      }
      const kind = TT.pick(['mixed', 'atleast', 'dice', 'three', 'reverse']), r = TT.rint(2, 7), b = TT.rint(2, 7), n = r + b, p = { r, b };
      const bag = `A bag has ${r} red and ${b} blue balls. Two are taken at random without replacement.`;
      if (kind === 'mixed') return { kind, p, n: 2 * r * b, d: n * (n - 1), q: `${bag} Find the probability that they are different colours.`,
        why: `P(RB) + P(BR) = ${r}/${n} × ${b}/${n - 1} + ${b}/${n} × ${r}/${n - 1}.`, hint: 'Two branches give different colours: red then blue, and blue then red. Add them.' };
      if (kind === 'atleast') return { kind, p, n: n * (n - 1) - b * (b - 1), d: n * (n - 1), q: `${bag} Find the probability that at least one is red.`,
        why: `1 − P(both blue) = 1 − ${b}/${n} × ${b - 1}/${n - 1}.`, hint: '"At least one" = 1 − P(none). Find P(both blue) first.' };
      if (kind === 'three') { const m = r + 1; return { kind, p: { r: m, b }, n: m * (m - 1) * (m - 2), d: (m + b) * (m + b - 1) * (m + b - 2),
        q: `A bag has ${m} red and ${b} blue balls. Three are taken at random without replacement. Find the probability that all three are red.`,
        why: `${m}/${m + b} × ${m - 1}/${m + b - 1} × ${m - 2}/${m + b - 2}.`, hint: 'Multiply along the branches; each draw has one fewer ball, and one fewer red.' }; }
      if (kind === 'reverse') { const k = TT.rint(2, 6), x = TT.rint(1, 4), y = TT.rint(x + 1, 9), g = gcd(x, y); if (g > 1) return TT.probQ.make(3);
        // red = kx, total = ky, so blue = k(y − x)
        return { kind, p: { red: k * x, x, y }, n: k * (y - x), d: 1, label: 'Number of blue balls', q: `A bag has ${k * x} red balls and some blue balls. The probability of taking a red ball is ${x}/${y}. How many blue balls are there?`,
          why: `${k * x} red is ${x}/${y} of the bag, so the bag has ${k * y} balls and ${k * y} − ${k * x} = ${k * (y - x)} are blue.`, hint: 'Red ÷ total = the probability, so total = red ÷ probability. Then subtract the red balls.' }; }
      const ev = TT.pick([
        ['the product of the two numbers is even', (x, y) => x * y % 2 === 0],
        ['at least one dice shows a 6', (x, y) => x === 6 || y === 6],
        [`the sum is at least ${TT.rint(8, 11)}`, null],
        ['the two numbers differ by 2', (x, y) => Math.abs(x - y) === 2],
        [`the product is greater than ${TT.rint(10, 20)}`, null]]);
      const lim = +(ev[0].match(/\d+$/) || [])[0], f = ev[1] || (ev[0].includes('sum') ? (x, y) => x + y >= lim : (x, y) => x * y > lim), h = dicePairs(f);
      return { kind, p: { ev: ev[0] }, n: h, d: 36, q: `Two fair dice are thrown. Find the probability that ${ev[0]}.`, why: `${h} of the 36 cells in the possibility diagram work.`, hint: 'Draw the 6 × 6 possibility diagram and count the cells that work.' };
    },
    // A fraction must be exactly right; a decimal to 3 d.p. is fine.
    isRight(t, s) {
      s = String(s).trim(); const m = s.match(/^(\d+)\s*\/\s*(\d+)$/), v = m ? +m[1] / +m[2] : parseFloat(s), p = t.n / t.d;
      return m ? Math.abs(v - p) < 1e-12 : Math.abs(v - p) < 0.0005 + 1e-12;
    }
  };

  const PAL = ['#e4002b', '#2f54eb', '#0a8754', '#ffcc29', '#8a4fff', '#ff7a1a'], BALL = { red: '#e4002b', blue: '#2f54eb', green: '#0a8754', yellow: '#ffcc29' };
  const dec = x => +x.toFixed(3);
  const COND = [
    ['Doubles', (a, b) => a === b], ['Sum is even', (a, b) => (a + b) % 2 === 0], ['At least one 6', (a, b) => a === 6 || b === 6],
    ['Sum > 8', (a, b) => a + b > 8], ['Sum is prime', (a, b) => [2, 3, 5, 7, 11].includes(a + b)]
  ];

  TT.tools.probability = {
    name: 'Probability lab', subject: 'Maths', level: 'Sec 1–4', blurb: 'Flip coins, roll dice, spin and draw balls by the thousand; compare with theory, possibility diagrams and tree diagrams.',
    mount(el) {
      const S = { mode: 'coin', counts: [], last: '', ang: 0, sectors: [{ label: 'Red', size: 2 }, { label: 'Blue', size: 1 }, { label: 'Green', size: 1 }], bag: { red: 3, blue: 2, green: 0, yellow: 0 }, replace: false, cond: 'sum', sum: 7 };
      let target = null;
      el.innerHTML = `
      <style>.pr-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:var(--soft);color:var(--ink);margin-bottom:12px}
      .pr-svg text{font:700 13px Nunito,sans-serif;fill:currentColor;text-anchor:middle;dominant-baseline:central}.pr-svg .pr-l{text-anchor:start}
      .pr-svg .pr-ax{stroke:currentColor;stroke-width:2;fill:none}.pr-svg .pr-th{stroke:currentColor;stroke-width:3;stroke-dasharray:6 4}
      .pr-svg .pr-cell{fill:var(--bg);stroke:var(--line)}.pr-svg .pr-on{fill:var(--sun)}.pr-svg .pr-on+text{fill:#14161f}.pr-grid rect{cursor:pointer}
      .pr-sec{display:grid;grid-template-columns:1fr 6em 44px;gap:6px;align-items:end}.pr-sec label{margin:0}</style>
      <div class="split">
        <div><svg id="pr-pic" class="pr-svg" viewBox="0 0 400 160" role="img" aria-label="The experiment"></svg>
          <svg id="pr-chart" class="pr-svg" viewBox="0 0 400 230" role="img" aria-label="Bar chart: experimental relative frequency (bars) and theoretical probability (dashed lines)"></svg>
          <div id="pr-extra"></div></div>
        <div class="panel">
          <div class="seg" role="group" aria-label="Experiment">${[['coin', 'Coin'], ['dice', 'Dice'], ['two', 'Two dice'], ['spin', 'Spinner'], ['bag', 'Bag of balls']].map(([k, v]) => `<button data-m="${k}">${v}</button>`).join('')}</div>
          <div id="pr-ctl"></div>
          <div class="row">${[1, 10, 100, 1000].map(k => `<button class="pri" data-run="${k}">Run ${k}</button>`).join('')}<button id="pr-reset">Reset</button></div>
          <p class="big" id="pr-last" aria-live="polite"></p>
          <div class="scroll"><table id="pr-tab"></table></div>
          <p class="note" id="pr-note"></p>
          <div class="card">
            <b>Challenge</b>
            <p id="pr-cq">Press New challenge. Answer as a fraction (like 3/8) or a decimal.</p>
            <label for="pr-ans">Your answer</label><input id="pr-ans" autocomplete="off">
            <div class="row"><button class="pri" id="pr-new">New challenge</button>${TT.levelSel('pr')}<button id="pr-chk">Check</button></div>
            <p id="pr-cr" aria-live="polite"></p>
          </div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id);

      // Outcomes as [label, num, den, colour]; den is the same for every outcome.
      const outs = () => {
        if (S.mode === 'coin') return [['Heads', 1, 2, PAL[3]], ['Tails', 1, 2, PAL[1]]];
        if (S.mode === 'dice') return [1, 2, 3, 4, 5, 6].map(i => [String(i), 1, 6, PAL[1]]);
        if (S.mode === 'two') { const p = TT.diceSumProbs(); return Object.keys(p).map(s => [s, p[s], 36, PAL[1]]); }
        if (S.mode === 'spin') { const t = S.sectors.reduce((s, x) => s + x.size, 0); return S.sectors.map((x, i) => [x.label, x.size, t, PAL[i % PAL.length]]); }
        const n = Object.values(S.bag).reduce((a, b) => a + b, 0);
        return Object.keys(S.bag).filter(k => S.bag[k]).map(k => [k, S.bag[k], n, BALL[k]]);
      };
      const valid = () => outs().length && outs()[0][2] > 0;

      const controls = () => { if (!el.isConnected) return;
        el.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === S.mode));
        $('pr-ctl').innerHTML = S.mode === 'spin'
          ? S.sectors.map((x, i) => `<div class="pr-sec"><label>Sector ${i + 1} name<input data-sl="${i}" value="${TT.esc(x.label)}" maxlength="12"></label><label>Size<input data-sz="${i}" type="number" min="1" max="99" step="1" value="${x.size}"></label><button data-del="${i}" aria-label="Remove sector ${i + 1}" ${S.sectors.length < 3 ? 'disabled' : ''}>×</button></div>`).join('') + `<div class="row"><button id="pr-add" ${S.sectors.length >= 6 ? 'disabled' : ''}>+ Add sector</button></div><p class="note">Size is the share of the circle: a sector of size 2 is twice as big as size 1.</p>`
          : S.mode === 'bag' ? Object.keys(S.bag).map(k => `<div class="stepper"><span style="color:${BALL[k]}">● ${k}</span><button data-c="${k}" data-d="-1" aria-label="Fewer ${k}">−</button><b>${S.bag[k]}</b><button data-c="${k}" data-d="1" aria-label="More ${k}">+</button></div>`).join('') + `<label><input type="checkbox" id="pr-rep" ${S.replace ? 'checked' : ''}> Put the first ball back (with replacement)</label>`
            : '';
        if ($('pr-rep')) $('pr-rep').onchange = e => { S.replace = e.target.checked; draw(); };
        if ($('pr-add')) $('pr-add').onclick = () => { S.sectors.push({ label: 'New', size: 1 }); reset(); controls(); };
        reset();
      };
      const reset = () => { S.counts = outs().map(() => 0); S.last = ''; draw(); };

      const one = o => {
        if (S.mode === 'two') { const a = TT.rint(1, 6), b = TT.rint(1, 6); S.last = `${a} + ${b} = ${a + b}`; return a + b - 2; }
        let r = Math.random() * o[0][2], i = 0;
        while (i < o.length - 1 && r >= o[i][1]) r -= o[i++][1];
        if (S.mode === 'spin') S.ang = (o.slice(0, i).reduce((s, x) => s + x[1], 0) + r) / o[0][2] * 360;
        S.last = S.mode === 'dice' ? 'Rolled ' + o[i][0] : S.mode === 'bag' ? 'Drew a ' + o[i][0] + ' ball' : o[i][0];
        return i;
      };
      const run = k => { if (!valid()) return; const o = outs(); for (let j = 0; j < k; j++) S.counts[one(o)]++; draw(); };

      const draw = () => {
        const o = outs(), N = S.counts.reduce((a, b) => a + b, 0);
        if (!valid()) { $('pr-chart').innerHTML = '<text x="200" y="115">Put at least one ball in the bag.</text>'; $('pr-pic').innerHTML = ''; $('pr-tab').innerHTML = ''; $('pr-extra').innerHTML = ''; $('pr-last').textContent = ''; return; }
        // picture
        let pic = '';
        if (S.mode === 'spin') {
          let a0 = 0; const R = 70, pt = a => `${200 + R * Math.sin(a * Math.PI / 180)} ${80 - R * Math.cos(a * Math.PI / 180)}`;
          o.forEach(([l, w, t, c]) => { const a1 = a0 + w / t * 360, m = (a0 + a1) / 2; pic += (w === t ? `<circle cx="200" cy="80" r="${R}" fill="${c}"/>` : `<path d="M200 80L${pt(a0)}A${R} ${R} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${pt(a1)}Z" fill="${c}" stroke="#fff" stroke-width="2"/>`) + `<text x="${200 + 46 * Math.sin(m * Math.PI / 180)}" y="${80 - 46 * Math.cos(m * Math.PI / 180)}" style="fill:#fff">${TT.esc(l.slice(0, 8))}</text>`; a0 = a1; });
          pic += `<g transform="rotate(${S.ang} 200 80)"><path d="M200 80L196 30L200 18L204 30Z" fill="#14161f" stroke="#fff"/></g><circle cx="200" cy="80" r="6" fill="#14161f"/>`;
        } else if (S.mode === 'bag') {
          let i = 0; pic = '<path class="pr-ax" d="M120 30Q110 150 200 150Q290 150 280 30"/>';
          Object.keys(S.bag).forEach(k => { for (let j = 0; j < S.bag[k]; j++, i++) pic += `<circle cx="${150 + (i % 6) * 20}" cy="${135 - Math.floor(i / 6) * 20}" r="9" fill="${BALL[k]}" stroke="#14161f"/>`; });
        } else {
          const face = S.mode === 'coin' ? '<circle cx="200" cy="80" r="50" fill="#ffcc29" stroke="#14161f" stroke-width="3"/>' : '<rect x="150" y="30" width="100" height="100" rx="16" fill="#fff" stroke="#14161f" stroke-width="3"/>';
          pic = face + `<text x="200" y="80" style="fill:#14161f;font-size:${S.mode === 'coin' ? 40 : 30}px">${S.mode === 'coin' ? (S.last ? S.last[0] : '?') : (S.last.match(/\d+$/) || ['?'])[0]}</text>`;
        }
        $('pr-pic').innerHTML = pic;
        // chart: bars = experimental relative frequency, dashed = theoretical
        const k = o.length, W = 340 / k, Y = Math.max(...o.map(x => x[1] / x[2]), ...S.counts.map(c => N ? c / N : 0)) * 1.15, py = v => 200 - v / Y * 180;
        let ch = `<path class="pr-ax" d="M40 15V200H385"/><text x="20" y="${py(Y / 1.15)}">${dec(Y / 1.15)}</text><text x="20" y="200">0</text>`;
        o.forEach(([l, w, t, c], i) => {
          const x = 45 + i * W, f = N ? S.counts[i] / N : 0;
          ch += `<rect x="${x + W * .15}" y="${py(f)}" width="${W * .7}" height="${200 - py(f)}" fill="${c}" stroke="#14161f"/><path class="pr-th" d="M${x + 2} ${py(w / t)}H${x + W - 2}"/><text x="${x + W / 2}" y="215">${TT.esc(String(l).slice(0, 7))}</text>`;
        });
        $('pr-chart').innerHTML = ch;
        $('pr-last').textContent = S.last ? S.last : 'Press Run';
        $('pr-tab').innerHTML = `<tr><th>Outcome</th><th>Theory</th><th>Count</th><th>Experiment</th></tr>` + o.map(([l, w, t], i) => `<tr><td>${TT.esc(l)}</td><td>${TT.frac(w, t)} ≈ ${dec(w / t)}</td><td>${S.counts[i]}</td><td>${N ? `${S.counts[i]}/${N} ≈ ${dec(S.counts[i] / N)}` : '–'}</td></tr>`).join('');
        const gap = N ? Math.max(...o.map(([, w, t], i) => Math.abs(S.counts[i] / N - w / t))) : 0;
        $('pr-note').innerHTML = `Bars show the <b>experimental</b> probability (count ÷ trials); dashed lines show the <b>theoretical</b> probability (favourable outcomes ÷ total equally likely outcomes). ` +
          (N ? `After <b>${N}</b> trials the biggest gap is ${dec(gap)}. ` : '') + 'With few trials the bars jump about; with thousands they settle close to the dashed lines. This is the law of large numbers.';
        // extras
        let ex = '';
        if (S.mode === 'two') {
          const [cl, fn] = S.cond === 'sum' ? [`Sum = ${S.sum}`, (a, b) => a + b === S.sum] : COND[S.cond]; let g = '', hits = 0;
          for (let a = 1; a <= 6; a++) { g += `<text x="${30 + a * 40}" y="18">${a}</text><text x="18" y="${18 + a * 34}">${a}</text>`; for (let b = 1; b <= 6; b++) { const on = fn(a, b); hits += on; g += `<rect class="pr-cell${on ? ' pr-on' : ''}" data-s="${a + b}" x="${12 + a * 40}" y="${2 + b * 34}" width="36" height="30" rx="4"/><text x="${30 + a * 40}" y="${17 + b * 34}">${a + b}</text>`; } }
          ex = `<h3>Possibility diagram (sum of two dice)</h3><svg class="pr-svg pr-grid" viewBox="0 0 270 230" role="img" aria-label="Six by six grid of sums. Tap a cell to pick that sum.">${g}<text x="150" y="222">first dice →</text></svg>
            <div class="chips row"><button class="chip" data-cd="sum" aria-pressed="${S.cond === 'sum'}">Sum = ${S.sum}</button>${COND.map(([l], i) => `<button class="chip" data-cd="${i}" aria-pressed="${S.cond === i}">${l}</button>`).join('')}</div>
            <p class="big">P(${cl}) = ${hits}/36${TT.frac(hits, 36) !== hits + '/36' ? ' = ' + TT.frac(hits, 36) : ''}</p><p class="note">Tap any cell to choose that sum. There are 6 × 6 = 36 equally likely outcomes; count the yellow cells. Down the side is the second dice.</p>`;
        }
        if (S.mode === 'bag') {
          const ks = Object.keys(S.bag).filter(k => S.bag[k]), n = ks.reduce((s, k) => s + S.bag[k], 0), d2 = S.replace ? n : n - 1;
          if (!S.replace && n < 2) ex = '<p class="note">Put at least two balls in the bag to draw twice without replacement.</p>';
          else {
            const pr = TT.treeProbs(Object.fromEntries(ks.map(k => [k, S.bag[k]])), S.replace), leaves = pr.length, H = leaves * 30 + 20; let t = '', li = 0;
            ks.forEach(a => {
              const kids = pr.filter(p => p.path[0] === a), y1 = 10 + (li + kids.length / 2) * 30;
              t += `<path class="pr-ax" d="M15 ${H / 2}L120 ${y1}"/><text x="68" y="${(H / 2 + y1) / 2 - 10}" style="font-size:12px">${S.bag[a]}/${n}</text><circle cx="126" cy="${y1}" r="8" fill="${BALL[a]}" stroke="#14161f"/>`;
              kids.forEach(p => {
                const b = p.path[1], y2 = 25 + li * 30, m = S.bag[b] - (!S.replace && a === b ? 1 : 0);
                t += `<path class="pr-ax" d="M134 ${y1}L235 ${y2}"/><text x="185" y="${(y1 + y2) / 2 - 10}" style="font-size:12px">${m}/${d2}</text><circle cx="241" cy="${y2}" r="8" fill="${BALL[b]}" stroke="#14161f"/><text class="pr-l" x="256" y="${y2}">${S.bag[a]}/${n} × ${m}/${d2} = ${TT.frac(p.num, p.den)}</text>`;
                li++;
              });
            });
            const same = pr.filter(p => p.path[0] === p.path[1]), sn = same.reduce((s, p) => s + p.num * (n * d2 / p.den), 0);
            ex = `<h3>Tree diagram: two draws ${S.replace ? 'with' : 'without'} replacement</h3><svg class="pr-svg" viewBox="0 0 400 ${H}" role="img" aria-label="Tree diagram">${t}</svg>
              <p class="note">${S.replace ? `The first ball goes back, so the second draw is out of ${n} again.` : `The first ball is kept, so the second draw is out of ${n - 1}, and there is one fewer of the colour already drawn.`} Multiply along the branches; add the results for "or".</p>
              <p><b>P(both the same colour)</b> = ${same.map(p => TT.frac(p.num, p.den)).join(' + ') || '0'} = <b>${TT.frac(sn, n * d2)}</b></p>`;
          }
        }
        $('pr-extra').innerHTML = ex;
      };

      el.addEventListener('click', e => {
        const b = e.target.closest('button, rect[data-s]'); if (!b) return;
        if (b.dataset.m) { S.mode = b.dataset.m; controls(); }
        else if (b.dataset.run) run(+b.dataset.run);
        else if (b.dataset.c) { S.bag[b.dataset.c] = Math.max(0, Math.min(10, S.bag[b.dataset.c] + +b.dataset.d)); controls(); }
        else if (b.dataset.del) { S.sectors.splice(+b.dataset.del, 1); controls(); }
        else if (b.dataset.cd) { S.cond = b.dataset.cd === 'sum' ? 'sum' : +b.dataset.cd; draw(); }
        else if (b.dataset.s) { S.cond = 'sum'; S.sum = +b.dataset.s; draw(); }
      });
      el.addEventListener('input', e => {
        const t = e.target;
        if (t.dataset.sl) { S.sectors[+t.dataset.sl].label = t.value.trim() || '?'; draw(); }
        if (t.dataset.sz) { const v = Math.round(+t.value); if (v >= 1 && v <= 99) { S.sectors[+t.dataset.sz].size = v; reset(); } }
      });
      $('pr-reset').onclick = reset;

      $('pr-new').onclick = () => {
        target = TT.probQ.make(TT.level('pr'));
        $('pr-cq').textContent = target.q; $('pr-ans').value = ''; $('pr-cr').textContent = '';
      };
      $('pr-chk').onclick = () => {
        if (!target) return;
        const ok = TT.probQ.isRight(target, $('pr-ans').value);
        $('pr-cr').textContent = ok ? `Correct! ${target.label || 'P'} = ${TT.frac(target.n, target.d)} because ${target.why}` : 'Not yet. ' + (target.hint || 'P = favourable outcomes ÷ total equally likely outcomes. For two draws, multiply along the branches.');
        $('pr-cr').className = ok ? 'ok' : 'bad';
      };
      controls();
      run(10);
    }
  };
})(globalThis.TT = globalThis.TT || {});
