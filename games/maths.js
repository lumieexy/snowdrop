// Maths games. Every puzzle is made fresh, so none runs out.
(T => {
  const { esc, rint, pick, shuffle } = T, S = 'Maths', gcd = (a, b) => b ? gcd(b, a % b) : a;
  const times = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const fr = (a, b) => `<span class="g-fr"><i>${a}</i><i>${b}</i></span>`;
  const near = (a, b) => Math.abs(a - b) < 1e-6;
  const M = G.maths = {};

  // ---- Escape room ----
  const sp = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
  M.escape = [[
    () => { const a = rint(6, 9), b = rint(12, 24), c = rint(11, 40); return [`${a} boxes hold ${b} pencils each. ${c} pencils are taken out. How many pencils are left?`, a * b - c, `${a} × ${b} = ${a * b}. ${a * b} − ${c} = ${a * b - c}.`]; },
    () => { const k = rint(4, 9), m = rint(13, 28), e = rint(5, 19); return [`${k * m} stickers are shared equally among ${k} children. Mei, one of them, then buys ${e} more. How many stickers does Mei have now?`, m + e, `${k * m} ÷ ${k} = ${m}. ${m} + ${e} = ${m + e}.`]; },
    () => { const w = rint(5, 14), l = w + rint(3, 12); return [`A rectangle has a perimeter of ${2 * (l + w)} cm. Its length is ${l} cm. What is its breadth in cm?`, w, `Half the perimeter is ${l + w} cm. ${l + w} − ${l} = ${w} cm.`]; },
    () => { const h = rint(1, 8), m = rint(1, 5) * 10, d = rint(75, 160), e = h * 60 + m + d; return [`A film starts at ${h}.${String(m).padStart(2, '0')} p.m. and ends at ${Math.floor(e / 60)}.${String(e % 60).padStart(2, '0')} p.m. How many minutes long is it?`, d, `Count the hours and minutes between the two times: ${Math.floor(d / 60)} h ${d % 60} min = ${d} minutes.`]; },
    () => { const x = rint(18, 45), k = rint(3, 5); return [`Ali has ${k} times as many marbles as Ben. They have ${x * (k + 1)} marbles altogether. How many marbles does Ben have?`, x, `Ben is 1 unit and Ali is ${k} units, so ${k + 1} units = ${x * (k + 1)}. 1 unit = ${x}.`]; },
    () => { const a = rint(23, 48), d = rint(7, 19), t = 2 * a + d; return [`A pen and a book cost $${t}. The book costs $${d} more than the pen. How much does the pen cost, in dollars?`, a, `$${t} − $${d} = $${2 * a}. That is two pens, so one pen is $${a}.`]; },
  ], [
    () => { const a = rint(2, 4), b = a + rint(1, 4), u = rint(12, 35); return [`Tom and Sue share $${u * (a + b)} in the ratio ${a} : ${b}. How much more does Sue get than Tom, in dollars?`, u * (b - a), `${a + b} units = $${u * (a + b)}, so 1 unit = $${u}. The difference is ${b - a} unit${b - a > 1 ? 's' : ''} = $${u * (b - a)}.`]; },
    () => { const p = rint(4, 18) * 20, d = pick([10, 15, 20, 25, 30, 35]); return [`A bag costs $${p}. It is sold at a ${d}% discount. What is the sale price in dollars?`, p * (100 - d) / 100, `Pay ${100 - d}% of $${p} = $${p * (100 - d) / 100}.`]; },
    () => { const a = pick([3, 4, 5]), c = pick([3, 4, 5]), b = rint(1, c - 1), u = rint(4, 12), t = a * c * u, r = t - t / a; return [`Ravi had $${t}. He spent 1/${a} of it on food and ${b}/${c} of the remainder on a book. How much money was left, in dollars?`, r - r * b / c, `Remainder: ${a - 1}/${a} of $${t} = $${r}. He kept ${c - b}/${c} of $${r} = $${r - r * b / c}.`]; },
    () => { const v = times(4, () => rint(30, 90)); v[3] += (4 - v.reduce((s, x) => s + x) % 4) % 4; const s = v.reduce((x, y) => x + y); return [`The average of four numbers is ${s / 4}. Three of them are ${v[0]}, ${v[1]} and ${v[2]}. What is the fourth number?`, v[3], `Total: 4 × ${s / 4} = ${s}. ${s} − ${v[0]} − ${v[1]} − ${v[2]} = ${v[3]}.`]; },
    () => { const b = rint(5, 14) * 2, h = rint(7, 19); return [`A triangle has an area of ${b * h / 2} cm² and a base of ${b} cm. What is its height in cm?`, h, `Area = ½ × base × height, so height = 2 × ${b * h / 2} ÷ ${b} = ${h} cm.`]; },
    () => { const x = rint(3, 9), y = rint(4, 11), n = x + y; return [`A farm has ${n} chickens and cows. They have ${2 * x + 4 * y} legs altogether. How many cows are there?`, y, `If all were chickens: ${2 * n} legs. Extra legs: ${2 * x + 4 * y - 2 * n}. Each cow adds 2, so ${y} cows.`]; },
  ], [
    () => { const x = rint(2, 12), c = rint(2, 5), a = c + rint(2, 5), b = rint(1, 15); return [`Solve ${a}x − ${b} = ${c}x + ${(a - c) * x - b < 0 ? `(${(a - c) * x - b})` : (a - c) * x - b}. What is x?`, x, `Bring the x terms together: ${a - c}x = ${(a - c) * x}. So x = ${x}.`]; },
    () => { const t = pick([[60, 40, 48], [90, 45, 60], [60, 30, 40], [120, 60, 80], [80, 48, 60]]), d = t[0] * t[1] / gcd(t[0], t[1]) * pick([1, 2]); return [`A car goes ${d} km at ${t[0]} km/h, then comes back the same way at ${t[1]} km/h. What is the average speed for the whole trip in km/h?`, t[2], `Total distance ${2 * d} km. Total time ${d / t[0]} + ${d / t[1]} = ${d / t[0] + d / t[1]} h. ${2 * d} ÷ ${d / t[0] + d / t[1]} = ${t[2]} km/h. It is not the middle of the two speeds.`]; },
    () => { const [a, b, c] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), k = pick([1, 2]); return [`A ladder ${c * k} m long leans on a wall. Its foot is ${a * k} m from the wall on level ground. How many metres up the wall does it reach?`, b * k, `Pythagoras: ${c * k}² − ${a * k}² = ${(b * k) ** 2}, and √${(b * k) ** 2} = ${b * k}.`]; },
    () => { const y = rint(4, 15), x = y + rint(2, 14); return [`2x + y = ${2 * x + y} and x − y = ${x - y}. What is x?`, x, `Add the two equations: 3x = ${3 * x}, so x = ${x}.`]; },
    () => { const a = rint(3, 8), b = rint(1, 9), n = rint(12, 30); return [`The nth term of a sequence is ${a}n + ${b}. Which term is equal to ${a * n + b}? Type its position.`, n, `${a}n + ${b} = ${a * n + b}, so ${a}n = ${a * n} and n = ${n}.`]; },
    () => { const p = pick([80, 120, 160, 200, 240]), g = pick([10, 15, 20, 25]); return [`After a ${g}% increase, a price is $${p * (100 + g) / 100}. What was the price before, in dollars?`, p, `${100 + g}% is $${p * (100 + g) / 100}, so 100% is $${p}. Do not take ${g}% off the new price.`]; },
  ]];
  G.add({
    id: 'escape', name: 'Escape room', subject: S, lv: [1, 2, 3], blurb: 'Solve word problems to find the code for the last door.', how: 'Each lock is a word problem. Open it to get one number of the code. Open four locks, then type the code. A wrong answer costs one of your five hearts.',
    play(c) {
      const locks = shuffle(M.escape[c.k]).slice(0, 4).map(f => f()), code = times(4, () => rint(1, 9)), open = [0, 0, 0, 0]; let hearts = 5, first = 4; c.maxLives = 5;
      const hud = () => c.hud({ Locks: `${open.filter(Boolean).length} of 4 open`, Hearts: hearts });
      const lost = () => c.end({ win: false, title: 'The door stays shut', score: open.filter(Boolean).length, max: 4 });
      const room = () => {
        hud(); const all = open.every(Boolean);
        c.stage(`<div class="g-room">${locks.map((_, i) => `<button type="button" data-l="${i}" ${open[i] ? 'disabled' : ''} class="${open[i] ? 'open' : ''}"><svg viewBox="0 0 40 44" aria-hidden="true"><path d="M10 20v-7a10 10 0 0120 0v${open[i] ? '2' : '7'}" fill="none" stroke="#94a3b8" stroke-width="5"/><rect x="4" y="20" width="32" height="22" rx="4" fill="${open[i] ? '#22c55e' : '#facc15'}" stroke="#14161f" stroke-width="2"/></svg><b>${open[i] ? code[i] : 'Lock ' + (i + 1)}</b></button>`).join('')}</div><div class="g-ask"></div>`);
        c.$$('[data-l]').forEach(b => b.onclick = () => lock(+b.dataset.l));
        if (all) c.number(c.$('.g-ask'), '<b>All four numbers found! Type the door code, lock 1 to lock 4.</b>', (v, i) => { if (v === +code.join('')) c.end({ win: true, title: 'You escaped!', score: first, max: 4, extra: '<p>Your score counts the locks you opened on the first try.</p>' }); else { G.sfx('bad'); i.value = ''; c.say('That is not the code. Read the four locks from left to right.', 'bad'); } });
        else c.$('.g-ask').innerHTML = '<p>Pick a lock to work on.</p>';
      };
      let tried = {};
      const lock = i => {
        const [q, a, why] = locks[i]; c.say('');
        c.number(c.$('.g-ask'), `<span class="g-qt">${G.txt(q)}</span>`, (v, inp) => {
          if (near(v, a)) { G.sfx('good'); open[i] = 1; return c.next(c.$('.g-ask'), `<b>Click! It opens. The number is ${code[i]}.</b> ${G.txt(why)}`, room, 'Back to the room'); }
          G.sfx('bad'); hearts--; if (!tried[i]) { tried[i] = 1; first--; } c.miss(q, a, why); hud(); if (hearts <= 0) return lost();
          c.say(`<b>Not that.</b> Read it again and try once more, or try another lock.`, 'bad'); inp.select();
        });
      };
      room();
    },
  });

  // ---- Fraction pizza shop ----
  M.pizza = [() => { // P3-P4: equivalent fractions, same and related denominators
    const n = pick([4, 6, 8, 10, 12]), ds = [2, 3, 4, 5, 6, 8, 10, 12].filter(d => n % d === 0 && d > 1), d = pick(ds), a = rint(1, d - 1);
    if (Math.random() < .5) return { n, k: a * n / d, text: fr(a, d), say: `${a}/${d}`, why: `${a}/${d} of ${n} slices: ${n} ÷ ${d} × ${a} = ${a * n / d} slices.` };
    const x = rint(1, n - 2), y = rint(1, n - x - 1); return { n, k: x + y, text: `${fr(x, n)} + ${fr(y, n)}`, say: `${x}/${n} + ${y}/${n}`, why: `The slices are the same size, so add the tops: ${x} + ${y} = ${x + y} slices.` };
  }, () => { // P5-P6
    const kind = rint(0, 2);
    if (kind === 0) { const n = pick([6, 8, 12]), d = pick([2, 3, 4, 6].filter(d => n % d === 0)), w = rint(1, 2), a = pick(times(d - 1, i => i + 1).filter(a => gcd(a, d) === 1)); return { n, k: w * n + a * n / d, text: `${w} ${fr(a, d)}`, say: `${w} ${a}/${d}`, why: `${w} whole pizza${w > 1 ? 's' : ''} is ${w * n} slices. ${a}/${d} of a pizza is ${a * n / d}. Total ${w * n + a * n / d} slices.` }; }
    if (kind === 1) { const n = 12, [a, b] = pick([[2, 3], [3, 4], [2, 6], [4, 6]]), p = rint(1, a - 1), q = rint(1, b - 1), k = p * n / a + q * n / b; return { n, k, text: `${fr(p, a)} + ${fr(q, b)}`, say: `${p}/${a} + ${q}/${b}`, why: `Change both to twelfths: ${p * n / a}/12 + ${q * n / b}/12 = ${k}/12.` }; }
    const [n, a, b, p, q] = pick([[12, 3, 4, 2, 3], [8, 2, 4, 1, 3], [12, 2, 3, 1, 2], [12, 2, 6, 1, 5], [10, 2, 5, 1, 4], [12, 3, 4, 1, 3], [6, 2, 3, 1, 2], [8, 2, 4, 1, 1]]), k = n * p * q / (a * b);
    return { n, k, text: `${fr(p, a)} of ${fr(q, b)}`, say: `${p}/${a} of ${q}/${b}`, why: `${q}/${b} of the pizza is ${n * q / b} slices. ${p}/${a} of ${n * q / b} is ${k} slices.` };
  }];
  G.add({
    id: 'pizza', name: 'Fraction pizza shop', subject: S, lv: [1, 2], blurb: 'Customers order in fractions. Serve the right slices.', how: 'Read the order, tap the slices to put them on the plate, then serve. The pizzas are already cut, so work out how many slices you need.',
    play(c) {
      const face = ['#f1c27d', '#8d5524', '#e0ac69', '#ffdbac'];
      c.rounds({ name: 'Customer', items: times(8, M.pizza[c.k]), show(o, done) {
        const P = Math.max(1, Math.ceil(o.k / o.n)) + (c.k === 1 && o.k > o.n ? 1 : 0), on = new Set();
        const slice = (p, i) => { const a = 2 * Math.PI * i / o.n - Math.PI / 2, b = a + 2 * Math.PI / o.n, m = (a + b) / 2, f = (r, t) => `${(60 + r * Math.cos(t)).toFixed(1)} ${(60 + r * Math.sin(t)).toFixed(1)}`; return `<g class="g-slice" data-s="${p * o.n + i}" role="button" tabindex="0" aria-pressed="false" aria-label="Pizza ${p + 1}, slice ${i + 1}"><path d="M60 60L${f(54, a)}A54 54 0 0 1 ${f(54, b)}Z" fill="#fde047" stroke="#92400e" stroke-width="3"/><circle cx="${f(36, m).split(' ')[0]}" cy="${f(36, m).split(' ')[1]}" r="${o.n > 8 ? 5 : 7}" fill="#dc2626"/></g>`; };
        c.stage(`<div class="g-order"><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="24" r="14" fill="${pick(face)}"/><path d="M8 60q0-20 22-20t22 20z" fill="${pick(['#2563eb', '#16a34a', '#db2777'])}"/><circle cx="25" cy="23" r="2"/><circle cx="35" cy="23" r="2"/><path d="M25 30q5 4 10 0" fill="none" stroke="#14161f" stroke-width="2"/></svg><p>“I would like <b>${o.text}</b> ${/^\d+ /.test(o.say) ? 'pizzas' : 'of a pizza'}, please.”</p></div><div class="g-pizzas">${times(P, p => `<svg viewBox="0 0 120 120">${times(o.n, i => slice(p, i)).join('')}</svg>`).join('')}</div><p class="note">Each pizza is cut into ${o.n} equal slices.</p><div class="row g-mid"><b id="gsl">0 slices</b><button type="button" class="pri lg" data-go>Serve</button></div>`);
        const go = c.$('[data-go]');
        c.$$('.g-slice').forEach(s => { const flip = () => { if (go.disabled) return; const k = s.dataset.s, was = on.has(k); was ? on.delete(k) : on.add(k); s.classList.toggle('on', !was); s.setAttribute('aria-pressed', !was); G.sfx('tap'); document.getElementById('gsl').textContent = `${on.size} slice${on.size === 1 ? '' : 's'}`; }; s.onclick = flip; s.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } }; });
        go.onclick = () => { go.disabled = true; done(on.size === o.k, { q: `Order: ${o.say} ${/^\d+ /.test(o.say) ? 'pizzas, each' : 'of a pizza'} cut into ${o.n} slices`, a: `${o.k} slice${o.k === 1 ? '' : 's'}`, why: o.why }); };
      } });
    },
  });

  // ---- Target number ----
  M.target = k => { // four numbers, all used once, whole numbers all the way
    const ops = k ? ['+', '−', '×', '÷'] : ['+', '−', '×'], big = [9, 12, 15][k], use = (a, o, b) => o === '+' ? a + b : o === '−' ? a - b : o === '×' ? a * b : b && a % b === 0 ? a / b : NaN;
    for (;;) {
      const n = times(4, () => rint(1, big)); let xs = n.map(v => ({ v, s: String(v) })), seen = new Set();
      while (xs.length > 1) { xs = shuffle(xs); const [a, b, ...r] = xs, o = pick(ops), v = use(a.v, o, b.v); if (!Number.isInteger(v) || v < 0 || (o === '×' && (a.v === 1 || b.v === 1)) || (o === '÷' && b.v === 1)) { xs = null; break; } seen.add(o); xs = [{ v, s: `(${a.s} ${o} ${b.s})` }, ...r]; }
      if (xs && seen.size > 1 && xs[0].v >= 5 && xs[0].v <= [60, 120, 200][k] && !n.includes(xs[0].v)) return { n, goal: xs[0].v, way: xs[0].s.slice(1, -1) };
    }
  };
  G.add({
    id: 'target', name: 'Target number', subject: S, lv: [1, 2, 3], blurb: 'Four numbers, one target. Can you make it?', how: 'Tap a number, a sign, then another number. They join into one. Use all four numbers to make the target.',
    play(c) {
      c.rounds({ name: 'Target', items: times(6, () => M.target(c.k)), show(p, done) {
        let xs, hist, a, op;
        const reset = () => { xs = p.n.slice(); hist = []; a = op = null; draw(); };
        const draw = () => {
          c.stage(`<p>Make</p><div class="g-goal">${p.goal}</div><div class="g-tiles big">${xs.map((v, i) => `<button type="button" data-n="${i}" aria-pressed="${a === i}">${v}</button>`).join('')}</div><div class="g-tiles">${['+', '−', '×', '÷'].map(o => `<button type="button" data-o="${o}" aria-pressed="${op === o}" ${a === null ? 'disabled' : ''}>${o}</button>`).join('')}</div><p class="note" aria-live="polite">${hist.join(' &nbsp; ')}</p><div class="row g-mid"><button type="button" data-r>Start over</button><button type="button" data-x>Show me</button></div>`);
          c.$('[data-r]').onclick = reset; c.$('[data-x]').onclick = () => done(false, { q: `Use ${p.n.join(', ')} to make ${p.goal}`, a: `${p.way} = ${p.goal}` });
          c.$$('[data-o]').forEach(b => b.onclick = () => { op = b.dataset.o; G.sfx('tap'); draw(); });
          c.$$('[data-n]').forEach(b => b.onclick = () => {
            const i = +b.dataset.n; G.sfx('tap'); if (a === null || !op || a === i) { a = a === i ? null : i; return draw(); }
            const x = xs[a], y = xs[i], v = op === '+' ? x + y : op === '−' ? x - y : op === '×' ? x * y : x / y;
            if (!Number.isInteger(v) || v < 0) { c.say(op === '÷' ? `${x} ÷ ${y} is not a whole number. Try another way.` : `${x} − ${y} is below zero. Try the other order.`, 'bad'); a = op = null; return draw(); }
            c.say(''); hist.push(`${x} ${op} ${y} = ${v}`); xs = [...xs.filter((_, j) => j !== a && j !== i), v]; a = op = null; draw();
            if (xs.length === 1) { if (v === p.goal) done(true, { why: hist.join(', ') }); else c.say(`That makes ${v}, not ${p.goal}. Tap Start over.`, 'bad'); }
          });
        };
        reset();
      } });
    },
  });

  // ---- Shop boss ----
  M.shop = [[
    () => { const p = rint(3, 15) * 20, d = pick([5, 10, 15, 20, 25, 40]); return [`This $${p} bag has ${d}% off. How much does the customer pay?`, p * (100 - d) / 100, `${100 - d}% of $${p} = $${p * (100 - d) / 100}.`]; },
    () => { const p = rint(1, 6) * 100; return [`A $${p} toy set does not include 9% GST yet. How much GST do you add?`, p * 9 / 100, `9% of $${p} = 9 × $${p / 100} = $${p * 9 / 100}.`]; },
    () => { const n = rint(3, 6), u = rint(12, 38) / 10, t = n * u, g = Math.ceil((t + 1) / 10) * 10; return [`${n} drinks cost $${u.toFixed(2)} each. The customer gives you $${g}. How much change?`, +(g - t).toFixed(2), `${n} × $${u.toFixed(2)} = $${t.toFixed(2)}. $${g} − $${t.toFixed(2)} = $${(g - t).toFixed(2)}.`]; },
    () => { const u = rint(3, 9), n = rint(4, 8), m = rint(9, 15); return [`${n} pens cost $${(n * u / 10 * 5).toFixed(2)}. A teacher wants ${m} pens at the same price each. How much is that?`, m * u / 2, `One pen: $${(n * u / 2).toFixed(2)} ÷ ${n} = $${(u / 2).toFixed(2)}. ${m} pens: $${(m * u / 2).toFixed(2)}.`]; },
    () => { const c = rint(4, 20) * 5, g = pick([20, 40, 60]); return [`You buy a lamp for $${c}. You want to sell it for ${g}% more. What price do you put on it?`, c * (100 + g) / 100, `${g}% of $${c} = $${c * g / 100}. $${c} + $${c * g / 100} = $${c * (100 + g) / 100}.`]; },
    () => { const p = rint(3, 10) * 20; return [`A jacket was $${p * 1.25}. Now it is $${p}. What percentage discount is that?`, 20, `The price fell by $${p * .25}. $${p * .25} ÷ $${p * 1.25} × 100% = 20%. Always divide by the old price.`, '%']; },
  ], [
    () => { const c = rint(2, 10) * 20, g = pick([15, 25, 35, 45]); return [`You bought a chair for $${c} and sold it for $${c * (100 + g) / 100}. What is your percentage profit on the cost price?`, g, `Profit $${c * g / 100}. $${c * g / 100} ÷ $${c} × 100% = ${g}%.`, '%']; },
    () => { const p = pick([100, 200, 300, 400]), d = pick([10, 20, 25, 30]); return [`After a ${d}% discount, a pair of headphones costs $${p * (100 - d) / 100}. What was the price before the discount?`, p, `${100 - d}% is $${p * (100 - d) / 100}, so 1% is $${p / 100} and 100% is $${p}.`]; },
    () => { const p = pick([100, 200, 300, 400, 500]); return [`A $${p} table goes up by 20%, then down by 20%. What is the price now?`, p * .96, `$${p} × 1.2 = $${p * 1.2}. $${p * 1.2} × 0.8 = $${p * .96}. The 20% off is taken from a bigger price, so you end lower.`]; },
    () => { const p = pick([100, 200, 300, 400]); return [`A $${p} watch has 10% off. Then 9% GST is added. How much does the customer pay?`, +(p * .9 * 1.09).toFixed(2), `$${p} × 0.9 = $${p * .9}. $${p * .9} × 1.09 = $${(p * .9 * 1.09).toFixed(2)}.`]; },
    () => { const P = pick([1000, 2000, 5000]), r = pick([2, 3, 4, 5]), n = pick([2, 3, 4]); return [`You put $${P} of profit in a bank at ${r}% simple interest a year. How much interest do you get after ${n} years?`, P * r * n / 100, `I = PRT ÷ 100 = ${P} × ${r} × ${n} ÷ 100 = $${P * r * n / 100}.`]; },
    () => { const u = rint(4, 9), n = u * 20, s = rint(6, 9); return [`You buy ${n} mugs for $${n * 4}. ${n / 20} break. You sell the rest at $${s} each. What is your profit?`, (n - n / 20) * s - n * 4, `Sold: ${n - n / 20} × $${s} = $${(n - n / 20) * s}. Profit: $${(n - n / 20) * s} − $${n * 4} = $${(n - n / 20) * s - n * 4}.`]; },
  ]];
  G.add({
    id: 'shop', name: 'Shop boss', subject: S, lv: [2, 3], blurb: 'Run the till: discounts, GST, change and profit.', how: 'Work out the right amount for each customer and type it in. Every right answer puts $50 in your till.',
    play(c) {
      const items = shuffle([...M.shop[c.k], ...shuffle(M.shop[c.k]).slice(0, 2)]).map(f => f());
      c.rounds({ name: 'Customer', items, show([q, a, why, unit], done) {
        c.stage(`<div class="g-till"><svg viewBox="0 0 120 70" aria-hidden="true"><rect x="14" y="26" width="92" height="40" rx="6" fill="#64748b"/><rect x="24" y="4" width="50" height="24" rx="4" fill="#1e293b"/><text x="49" y="21" text-anchor="middle" font-size="14" fill="#4ade80">$${c.score * 50}</text><g fill="#e2e8f0">${times(8, i => `<rect x="${24 + i % 4 * 14}" y="${34 + Math.floor(i / 4) * 13}" width="10" height="9" rx="2"/>`).join('')}</g><rect x="84" y="34" width="14" height="22" rx="2" fill="#22c55e"/></svg></div><div class="g-ask"></div>`);
        c.number(c.$('.g-ask'), `<span class="g-qt">${G.txt(q)}</span>`, v => { c.$('.g-ask button').disabled = true; done(near(v, a), { q, a: unit ? a + unit : '$' + (Number.isInteger(a) ? a : a.toFixed(2)), why }); }, unit || 'dollars');
      } });
    },
  });

  // ---- Angle cannon ----
  const R = Math.PI / 180, W = (x, y, r, d) => [x + r * Math.cos(d * R), y - r * Math.sin(d * R)];
  const ray = (x, y, r, d) => { const [u, v] = W(x, y, r, d); return `<path d="M${x} ${y}L${u.toFixed(1)} ${v.toFixed(1)}"/>`; };
  const mark = (x, y, a, b, t, r = 26, far = r + 18) => { const [p, q] = W(x, y, r, a), [u, v] = W(x, y, r, b), [m, n] = W(x, y, far, (a + b) / 2); return `<path d="M${p.toFixed(1)} ${q.toFixed(1)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 0 ${u.toFixed(1)} ${v.toFixed(1)}" stroke="${t === 'x' ? '#e4405f' : '#2f54eb'}"/><text x="${m.toFixed(1)}" y="${(n + 5).toFixed(1)}" text-anchor="middle" font-size="15" font-weight="800" stroke="none" fill="${t === 'x' ? '#c4001f' : '#14161f'}">${t}${t === 'x' ? '' : '°'}</text>`; };
  const tri = (A, B, la, lb, lc, extra = '') => { const C = 180 - A - B, b = 210, y = 170, x = 45, h = b / (1 / Math.tan(A * R) + 1 / Math.tan(B * R)), s = Math.min(1, 140 / h), w = b * s, x0 = 150 - w / 2, H = h * s, px = x0 + H / Math.tan(A * R); return `<path d="M${x0} ${y}H${x0 + w}L${px} ${y - H}Z"/>${extra ? `<path d="M${(x0 + px) / 2 - 7} ${y - H / 2 - 3}l12 7M${(x0 + w + px) / 2 - 5} ${y - H / 2 + 4}l12-7"/>` : ''}${mark(x0, y, 0, A, la, 20, 38)}${mark(x0 + w, y, 180 - B, 180, lb, 20, 38)}${mark(px, y - H, 180 + A, 360 - B, lc, 18, 40)}`; };
  M.cannon = {
    right3() { const a = rint(15, 35), b = rint(15, 35); return [90 - a - b, `${ray(110, 160, 130, 0)}${ray(110, 160, 130, 90)}${ray(110, 160, 130, a)}${ray(110, 160, 130, a + b)}${mark(110, 160, 0, a, a, 52, 76)}${mark(110, 160, a, a + b, b, 46, 70)}${mark(110, 160, a + b, 90, 'x', 40, 62)}<path d="M110 146h14v14"/>`, `The three angles make a right angle: 90° − ${a}° − ${b}° = ${90 - a - b}°.`]; },
    right() { const a = rint(18, 72); return [90 - a, `${ray(110, 160, 130, 0)}${ray(110, 160, 130, 90)}${ray(110, 160, 130, a)}${mark(110, 160, 0, a, a, 40, 62)}${mark(110, 160, a, 90, 'x', 40, 60)}<path d="M110 146h14v14"/>`, `The two angles make a right angle: 90° − ${a}° = ${90 - a}°.`]; },
    line() { const a = rint(35, 145); return [180 - a, `<path d="M20 150H280"/>${ray(150, 150, 120, 180 - a)}${mark(150, 150, 180 - a, 180, a)}${mark(150, 150, 0, 180 - a, 'x', 32, 50)}`, `Angles on a straight line add up to 180°. 180° − ${a}° = ${180 - a}°.`]; },
    line3() { const a = rint(35, 70), b = rint(40, 75), x = 180 - a - b; return [x, `<path d="M20 160H280"/>${ray(150, 160, 125, a)}${ray(150, 160, 125, a + b)}${mark(150, 160, 0, a, a, 34, 52)}${mark(150, 160, a, a + b, b, 26, 46)}${mark(150, 160, a + b, 180, 'x', 34, 52)}`, `Angles on a straight line add up to 180°. 180° − ${a}° − ${b}° = ${x}°.`]; },
    point() { const a = rint(80, 130), b = rint(85, 135), x = 360 - a - b; return [x, `${ray(150, 105, 95, 0)}${ray(150, 105, 95, a)}${ray(150, 105, 95, a + b)}${mark(150, 105, 0, a, a)}${mark(150, 105, a, a + b, b, 20, 42)}${mark(150, 105, a + b, 360, 'x', 32, 50)}`, `Angles at a point add up to 360°. 360° − ${a}° − ${b}° = ${x}°.`]; },
    opp() { const a = rint(35, 75); return [a, `${ray(150, 105, 125, 0)}${ray(150, 105, 125, 180)}${ray(150, 105, 95, a)}${ray(150, 105, 95, a + 180)}${mark(150, 105, 0, a, a, 34, 54)}${mark(150, 105, 180, 180 + a, 'x', 34, 54)}`, `Vertically opposite angles are equal, so x = ${a}°.`]; },
    tri() { const a = rint(40, 75), b = rint(40, 75); return [180 - a - b, tri(a, b, a, b, 'x'), `The angles in a triangle add up to 180°. 180° − ${a}° − ${b}° = ${180 - a - b}°.`]; },
    iso() { const b = rint(36, 70); return Math.random() < .5 ? [180 - 2 * b, tri(b, b, b, '', 'x', 1).replace('>°<', '><'), `Two sides are equal, so both base angles are ${b}°. 180° − ${b}° − ${b}° = ${180 - 2 * b}°.`] : [b, tri(b, b, 'x', '', 180 - 2 * b, 1).replace('>°<', '><'), `Two sides are equal, so the two base angles are equal. (180° − ${180 - 2 * b}°) ÷ 2 = ${b}°.`]; },
    ext() { const a = rint(40, 70), b = rint(40, 70); const y = 160, w = 150, x0 = 50, h = w / (1 / Math.tan(a * R) + 1 / Math.tan(b * R)), s = Math.min(1, 130 / h), W2 = w * s, H = h * s, px = x0 + H / Math.tan(a * R); return [a + (180 - a - b), `<path d="M${x0} ${y}H285M${x0} ${y}L${px} ${y - H}L${x0 + W2} ${y}"/>${mark(x0, y, 0, a, a, 20, 38)}${mark(px, y - H, 180 + a, 360 - b, 180 - a - b, 16, 40)}${mark(x0 + W2, y, 0, 180 - b, 'x', 22, 40)}`, `The outside angle equals the two far inside angles added: ${a}° + ${180 - a - b}° = ${180 - b}°.`]; },
    para() { const a = rint(48, 75), k = rint(0, 2), y1 = 60, y2 = 150, x1 = 150 + 45 / Math.tan(a * R), x2 = 150 - 45 / Math.tan(a * R), t = 70 / Math.tan(a * R); const base = `<path d="M20 ${y1}H280M20 ${y2}H280M${x1 + 30 / Math.tan(a * R)} ${y1 - 30}L${x2 - 30 / Math.tan(a * R)} ${y2 + 30}M60 ${y1 - 6}l8 6-8 6M60 ${y2 - 6}l8 6-8 6"/>`; return k === 0 ? [a, base + mark(x1, y1, 180, 180 + a, a, 24, 44) + mark(x2, y2, 0, a, 'x', 24, 44), `These are alternate angles between parallel lines, so they are equal: ${a}°.`] : k === 1 ? [a, base + mark(x1, y1, 0, a, a, 24, 44) + mark(x2, y2, 0, a, 'x', 24, 44), `These are corresponding angles on parallel lines, so they are equal: ${a}°.`] : [180 - a, base + mark(x1, y1, 180 + a, 360, 180 - a, 20, 40).replace(`>${180 - a}°`, '>x').replace('#2f54eb', '#e4405f').replace('fill="#14161f"', 'fill="#c4001f"') + mark(x2, y2, 0, a, a, 24, 44), `Interior angles between parallel lines add up to 180°. 180° − ${a}° = ${180 - a}°.`]; },
    poly() { const n = pick([5, 6, 8, 9, 10, 12]), e = 360 / n, inn = Math.random() < .5, p = times(n, i => W(150, 105, 82, 90 + e * i)); return [inn ? 180 - e : e, `<path d="M${p.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L')}Z"/><text x="150" y="100" text-anchor="middle" font-size="14" font-weight="700" stroke="none" fill="#14161f">regular, ${n} sides</text><text x="150" y="122" text-anchor="middle" font-size="14" font-weight="800" stroke="none" fill="#c4001f">x = one ${inn ? 'interior' : 'exterior'} angle</text>`, inn ? `Exterior angle: 360° ÷ ${n} = ${e}°. Interior angle: 180° − ${e}° = ${180 - e}°.` : `Exterior angles add up to 360°. 360° ÷ ${n} = ${e}°.`]; },
  };
  const SETS = [['right', 'right', 'right3', 'right', 'right3', 'right', 'right3', 'right3'], ['line3', 'point', 'opp', 'tri', 'iso', 'line', 'tri', 'iso'], ['para', 'para', 'poly', 'ext', 'poly', 'iso', 'para', 'ext']];
  G.add({
    id: 'cannon', name: 'Angle cannon', subject: S, lv: [1, 2, 3], blurb: 'Find the missing angle to hit the target.', how: 'Work out angle x and type it in. The cannon only hits if you are exactly right. The pictures are drawn to scale, so check that your answer looks sensible.',
    play(c) {
      c.rounds({ name: 'Shot', items: shuffle(SETS[c.k]).map(k => M.cannon[k]()), show([x, svg, why], done) {
        c.stage(`<div class="g-split"><svg class="g-angle" viewBox="0 0 300 200" role="img" aria-label="Angle picture"><rect width="300" height="200" rx="10" fill="#fff"/><g fill="none" stroke="#14161f" stroke-width="2.500" stroke-linecap="round">${svg}</g></svg><div><svg class="g-can" viewBox="0 0 300 110" aria-hidden="true"><path d="M0 100h300" stroke="currentColor" stroke-width="3"/><g class="tgt"><circle cx="262" cy="60" r="20" fill="#ef4444"/><circle cx="262" cy="60" r="13" fill="#fff"/><circle cx="262" cy="60" r="6" fill="#ef4444"/><path d="M262 80v20" stroke="#92400e" stroke-width="4"/></g><circle class="ball" cx="46" cy="72" r="8" fill="#1e293b" stroke="#94a3b8"/><g transform="rotate(-14 30 82)"><rect x="24" y="70" width="52" height="22" rx="6" fill="#475569"/></g><circle cx="32" cy="88" r="12" fill="#92400e"/></svg><div class="g-ask"></div></div></div>`);
        c.number(c.$('.g-ask'), '<b>What is angle x?</b>', v => { c.$('.g-ask button').disabled = true; const ok = near(v, x); c.$('.g-can').classList.add(ok ? 'hit' : 'short'); c.after(G.calm() ? 0 : 650, () => done(ok, { q: 'Find the missing angle x.', a: x + '°', why })); }, '°');
      } });
    },
  });

  // ---- Number line ninja ----
  const F = (a, b) => ({ v: a / b, t: fr(a, b), s: `${a}/${b}` }), D = v => ({ v, t: String(v).replace('-', '−'), s: String(v).replace('-', '−') });
  M.nline = [
    () => pick([() => [0, 20, 5, D(rint(1, 19))], () => [0, 100, 10, D(rint(3, 97))]])(),
    () => pick([() => [0, 1000, 100, D(rint(12, 98) * 10)], () => [0, 10000, 1000, D(rint(11, 98) * 100)], () => [0, 1, .5, F(...pick([[1, 4], [3, 4], [1, 3], [2, 3], [1, 5], [4, 5], [3, 8], [7, 10]]))], () => [0, 5, 1, D(rint(3, 47) / 10)]])(),
    () => pick([() => [0, 2, 1, F(...pick([[5, 4], [7, 5], [11, 8], [5, 3], [9, 5], [7, 6]]))], () => [0, 1, .5, D(rint(6, 94) / 100)], () => [0, 1, .5, F(...pick([[5, 6], [3, 8], [7, 8], [2, 9], [5, 12]]))], () => { const p = pick([5, 15, 35, 45, 65, 85, 95]); return [0, 1, .5, { v: p / 100, t: p + '%', s: p + '%' }]; }])(),
    () => pick([() => [-10, 10, 5, D(-rint(1, 9))], () => [-2, 2, 1, (f => ({ v: -f.v, t: '−' + f.t, s: '−' + f.s }))(F(...pick([[5, 4], [3, 5], [7, 4], [2, 3]])))], () => { const n = pick([2, 5, 7, 10, 14, 20, 30, 40, 50, 75, 90]); return [0, 10, 1, { v: Math.sqrt(n), t: `√${n}`, s: `√${n}` }]; }, () => [-5, 5, 1, D(-rint(6, 44) / 10)]])(),
  ];
  G.add({
    id: 'numberline', name: 'Number line ninja', subject: S, lv: [0, 1, 2, 3], blurb: 'Throw your star at the right spot on the line.', how: 'Look at the number, then tap where it belongs on the line. You must be close to hit it. Fractions, decimals, negative numbers and roots come in at higher levels.',
    play(c) {
      c.rounds({ name: 'Throw', items: times(10, M.nline[c.k]), show([lo, hi, step, n], done) {
        const X = v => 30 + (v - lo) / (hi - lo) * 540, lab = []; for (let v = lo; v <= hi + 1e-9; v += step) lab.push(+v.toFixed(2)); const few = lab.length > 7;
        c.stage(`<p>Where is</p><div class="g-goal">${n.t}</div><svg class="g-line" viewBox="0 0 600 120" role="img" aria-label="Number line from ${lo} to ${hi}. Tap a place."><rect width="600" height="120" fill="transparent"/><path d="M30 60H570" stroke="currentColor" stroke-width="4"/>${lab.map((v, i) => `<path d="M${X(v)} 46v28" stroke="currentColor" stroke-width="3"/>${!few || i === 0 || i === lab.length - 1 || v === 0 || i === (lab.length - 1) / 2 ? `<text x="${X(v)}" y="98" text-anchor="middle" font-size="17" font-weight="700" fill="currentColor">${String(v).replace('-', '−')}</text>` : ''}`).join('')}<g class="hits"></g></svg><p class="note">Tap the line.</p>`);
        const svg = c.$('.g-line'); let used = false;
        svg.onpointerdown = e => {
          if (used) return; const r = svg.getBoundingClientRect(), v = lo + ((e.clientX - r.left) / r.width * 600 - 30) / 540 * (hi - lo), off = Math.abs(v - n.v) / (hi - lo); if (v < lo - (hi - lo) * .05 || v > hi + (hi - lo) * .05) return; used = true;
          const ok = off <= .045; c.$('.hits').innerHTML = `<path d="M${X(n.v)} 14v44m-8-10l8 10 8-10" stroke="#16a34a" stroke-width="5" fill="none"/><path d="M${X(v)} 48l3.500 8 8.500-1-5 7 5 7-8.500-1-3.500 8-3.500-8-8.500 1 5-7-5-7 8.500 1z" fill="${ok ? '#16a34a' : '#ef4444'}"/>`;
          const dp = hi - lo <= 2 ? 2 : hi - lo <= 20 ? 1 : 0; done(ok, { q: `Where is ${n.s} on a line from ${lo} to ${hi}?`, a: `at the green arrow, ${n.s}${/[/√%]/.test(n.s) ? ' ≈ ' + String(+n.v.toFixed(2)).replace('-', '−') : ''}`, why: ok ? (off < .012 ? 'Bullseye!' : 'Close enough to hit.') : `You tapped near ${v.toFixed(dp).replace('-', '−')}.` });
        };
      } });
    },
  });

  // ---- Times table blaster ----
  M.blast = [
    () => { const k = rint(0, 2); if (k === 0) { const a = rint(3, 12), b = rint(2, 20 - a); return [`${a} + ${b}`, a + b]; } if (k === 1) { const a = rint(8, 20), b = rint(2, a - 1); return [`${a} − ${b}`, a - b]; } const a = pick([2, 3, 4, 5, 10]), b = rint(2, 10); return [`${a} × ${b}`, a * b]; },
    () => { const a = rint(3, 9), b = rint(3, 10); return Math.random() < .6 ? [`${a} × ${b}`, a * b] : [`${a * b} ÷ ${a}`, b]; },
    () => pick([() => { const a = rint(6, 12), b = rint(6, 12); return [`${a} × ${b}`, a * b]; }, () => { const a = rint(3, 12), b = pick([20, 30, 40, 50, 60]); return [`${a} × ${b}`, a * b]; }, () => { const a = rint(4, 12), b = rint(3, 12); return [`${a * b * 10} ÷ ${a}`, b * 10]; }, () => { const a = rint(2, 9), b = rint(2, 9); return [`0.${a} × ${b}`, +(a * b / 10).toFixed(1)]; }])(),
  ];
  G.add({
    id: 'blaster', name: 'Times table blaster', subject: S, lv: [0, 1, 2], blurb: 'Blast each falling rock before it lands.', how: 'A rock falls with a sum on it. Tap the right answer to blast it. The rocks get faster. You have three hearts.',
    play(c) {
      let hearts = 3, n = 0, y = 0, live = null; const MAX = 25;
      c.stage('<div class="g-sky"><div class="g-rock"></div><div class="g-ship"><svg viewBox="0 0 40 44" aria-hidden="true"><path d="M20 2l10 24v10H10V26z" fill="#e5e7eb"/><path d="M14 36h12l-6 8z" fill="#f97316"/><circle cx="20" cy="20" r="4" fill="#38bdf8"/></svg></div></div><div class="g-as four"></div>');
      const rock = c.$('.g-rock'), sky = c.$('.g-sky'); let H = sky.clientHeight;
      const hud = () => c.hud({ Rock: `${n} of ${MAX}`, Score: c.score, Hearts: hearts });
      const spawn = () => {
        if (hearts <= 0 || n >= MAX) return c.end({ win: hearts > 0, title: hearts > 0 ? 'The sky is clear!' : 'A rock got through', score: c.score, max: MAX });
        n++; const [q, a] = M.blast[c.k](); y = 0; H = sky.clientHeight; rock.className = 'g-rock'; rock.textContent = q; rock.style.left = rint(18, 82) + '%'; rock.style.transform = 'translate(-50%,0)';
        const wrong = new Set(); const d = a < 1 || !Number.isInteger(a) ? .1 : a >= 60 && a % 10 === 0 ? 10 : 1; for (let k = 0; wrong.size < 3 && k < 200; k++) { const w = +(a + pick([-10, -3, -2, -1, 1, 2, 3, 10, 5, -5]) * d).toFixed(1); if (w > 0 && w !== a) wrong.add(w); }
        live = { q, a, right: false }; const xs = shuffle([a, ...wrong]);
        c.$('.g-as').innerHTML = xs.map((x, i) => `<button type="button" data-i="${i}">${x}</button>`).join(''); const bs = c.$$('.g-as button');
        const tap = i => { if (!live || !bs[i] || bs[i].disabled) return; if (xs[i] === a) { live = null; c.score++; G.sfx('good'); rock.classList.add('boom'); c.say(`<b>${esc(q)} = ${a}</b>`, 'good'); hud(); c.after(420, spawn); } else { bs[i].disabled = true; bs[i].classList.add('wrong'); G.sfx('bad'); y += H * .18; } };
        bs.forEach((b, i) => b.onclick = () => tap(i)); c.key = e => { const i = '1234'.indexOf(e.key); if (i >= 0) tap(i); }; hud();
      };
      c.frame(dt => { if (!live || document.hidden) return; y += dt * H / ([11, 9, 11][c.k] - n * .16); rock.style.transform = `translate(-50%,${Math.min(y, H - 50)}px)`; if (y > H - 50) { const { q, a } = live; live = null; hearts--; G.sfx('bad'); c.miss(q, a); c.say(`<b>${esc(q)} = ${a}</b>`, 'bad'); rock.classList.add('land'); hud(); c.after(1500, spawn); } });
      spawn();
    },
  });

  // ---- Prime smash ----
  const prime = n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; }, sq = n => Number.isInteger(Math.sqrt(n)), cube = n => Math.round(Math.cbrt(n)) ** 3 === n;
  M.smash = [
    [() => { const m = rint(3, 9); return [`multiples of ${m}`, n => n % m === 0, 60, `Multiples of ${m} are in the ${m} times table.`]; }, () => { const m = pick([24, 30, 36, 40, 48]); return [`factors of ${m}`, n => m % n === 0, m, `A factor of ${m} divides ${m} with no remainder.`]; }, () => ['odd numbers bigger than 25', n => n % 2 === 1 && n > 25, 60, 'Odd numbers end in 1, 3, 5, 7 or 9.']],
    [() => { const [a, b] = pick([[24, 36], [30, 45], [40, 60], [36, 60]]); return [`common factors of ${a} and ${b}`, n => a % n === 0 && b % n === 0, 20, `It must divide both ${a} and ${b}.`]; }, () => { const [a, b, l] = pick([[2, 3, 6], [3, 4, 12], [4, 6, 12], [2, 5, 10]]); return [`common multiples of ${a} and ${b}`, n => n % l === 0, 72, `The lowest common multiple is ${l}, so look for multiples of ${l}.`]; }, () => { const m = pick([48, 60, 72, 96]); return [`factors of ${m}`, n => m % n === 0, m, `A factor of ${m} divides ${m} with no remainder.`]; }],
    [() => ['prime numbers', prime, 60, 'A prime number has exactly two factors, 1 and itself. 1 is not prime. Watch out for 51 = 3 × 17 and 57 = 3 × 19.'], () => ['perfect squares', sq, 150, 'Squares are 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121 and 144.'], () => ['perfect cubes', cube, 220, 'Cubes are 1, 8, 27, 64, 125 and 216.'], () => { const m = pick([84, 90, 126, 150]); return [`prime factors of ${m}`, n => m % n === 0 && prime(n), 20, `It must divide ${m} and also be prime.`]; }, () => ['composite numbers', n => n > 1 && !prime(n), 40, 'A composite number has more than two factors. 1 is neither prime nor composite.']],
  ];
  M.board = ([name, f, top, why]) => { const all = times(top, i => i + 1), yes = shuffle(all.filter(f)).slice(0, rint(4, 7)); const pool = all.filter(n => !f(n)); return { name, f, why, xs: shuffle([...yes, ...shuffle(pool).slice(0, 16 - yes.length)]) }; };
  G.add({
    id: 'smash', name: 'Number smash', subject: S, lv: [1, 2, 3], blurb: 'Smash only the numbers that fit the rule.', how: 'Read the rule, tap every number that fits, then press Check. Factors, multiples, primes, squares and cubes.',
    play(c) {
      c.rounds({ name: 'Board', items: times(7, i => M.board(M.smash[c.k][i % M.smash[c.k].length]())), show(b, done) {
        const on = new Set(); c.stage(`<p class="g-clue">Smash the <b>${b.name}</b></p><div class="g-nums">${b.xs.map((n, i) => `<button type="button" data-i="${i}" aria-pressed="false">${n}</button>`).join('')}</div><div class="row g-mid"><button type="button" class="pri lg" data-go>Check</button></div>`);
        c.$$('[data-i]').forEach((x, i) => x.onclick = () => { on.has(i) ? on.delete(i) : on.add(i); x.setAttribute('aria-pressed', on.has(i)); G.sfx('tap'); });
        c.$('[data-go]').onclick = e => { e.target.disabled = true; const ok = b.xs.every((n, i) => on.has(i) === b.f(n)); c.$$('[data-i]').forEach((x, i) => { x.disabled = true; if (b.f(b.xs[i])) x.classList.add('right'); else if (on.has(i)) x.classList.add('wrong'); }); done(ok, { q: `Which are ${b.name}? ${b.xs.join(', ')}`, a: b.xs.filter(b.f).sort((p, q) => p - q).join(', '), why: b.why }); };
      } });
    },
  });

  // ---- Line laser ----
  M.laser = k => { for (;;) { const m = k ? pick([-1.5, -.5, .5, 1.5, -2, .25, -.25, 2]) : pick([-3, -2, -1, 1, 2, 3]), b = rint(-4, 4), xs = times(17, i => i - 8).filter(x => Number.isInteger(m * x + b) && Math.abs(m * x + b) <= 7); if (xs.length < 3) continue; const p = shuffle(xs).slice(0, k ? 2 : 3).sort((a, z) => a - z); if (p.at(-1) - p[0] < 3) continue; return { m, b, p: p.map(x => [x, m * x + b]) }; } };
  G.add({
    id: 'laser', name: 'Line laser', subject: S, lv: [3, 4], blurb: 'Choose m and c so your line hits every target.', how: 'The laser follows y = mx + c. Use the targets to work out the gradient m and the y-intercept c, then fire. Each puzzle gives you two shots.',
    play(c) {
      const say = v => String(v).replace('-', '−'), eq = (m, b) => `y = ${m === 0 ? '' : (m === 1 ? '' : m === -1 ? '−' : say(m)) + 'x'}${b ? (m === 0 ? say(b) : ` ${b < 0 ? '−' : '+'} ${Math.abs(b)}`) : m === 0 ? '0' : ''}`;
      c.rounds({ name: 'Puzzle', items: times(6, () => M.laser(c.k)), show(z, done) {
        let m = 0, b = 0, shots = 2; const d = c.k ? .25 : 1, X = x => 160 + x * 19, Y = y => 160 - y * 19;
        c.stage(`<div class="g-split wide"><svg class="g-graph" viewBox="0 0 320 320" role="img" aria-label="Graph. Targets at ${z.p.map(p => `(${p})`).join(', ')}"><rect width="320" height="320" fill="#0f172a"/>${times(17, i => i - 8).map(i => `<path d="M${X(i)} 8V312M8 ${Y(i)}H312" stroke="${i ? '#334155' : '#e2e8f0'}" stroke-width="${i ? 1 : 2}"/>${i && i % 2 === 0 ? `<text x="${X(i)}" y="174" font-size="10" fill="#cbd5e1" text-anchor="middle">${say(i)}</text><text x="150" y="${Y(i) + 4}" font-size="10" fill="#cbd5e1" text-anchor="middle">${say(i)}</text>` : ''}`).join('')}<g class="beam"></g>${z.p.map(([x, y]) => `<circle cx="${X(x)}" cy="${Y(y)}" r="7" fill="#ef4444" stroke="#fff" stroke-width="2"/>`).join('')}</svg><div><p class="g-eq" aria-live="polite"></p>${['m', 'c'].map(k => `<div class="row g-step"><b>${k === 'm' ? 'Gradient m' : 'Intercept c'}</b><button type="button" data-k="${k}" data-d="-1" aria-label="${k} down">−</button><output data-v="${k}"></output><button type="button" data-k="${k}" data-d="1" aria-label="${k} up">+</button></div>`).join('')}<button type="button" class="pri lg" data-go>Fire</button><p class="note" id="gshots"></p></div></div>`);
        const draw = () => { c.$('.g-eq').textContent = eq(m, b); c.$('[data-v=m]').textContent = say(m); c.$('[data-v=c]').textContent = say(b); document.getElementById('gshots').textContent = `Shots left: ${shots}`; };
        c.$$('[data-k]').forEach(x => x.onclick = () => { const s = +x.dataset.d; if (x.dataset.k === 'm') m = Math.max(-4, Math.min(4, m + s * d)); else b = Math.max(-8, Math.min(8, b + s)); draw(); });
        c.$('[data-go]').onclick = e => { shots--; const hit = z.p.filter(([x, y]) => near(m * x + b, y)).length; c.$('.beam').innerHTML = `<path d="M${X(-9)} ${Y(-9 * m + b)}L${X(9)} ${Y(9 * m + b)}" stroke="#4ade80" stroke-width="4"/>`; draw(); if (hit === z.p.length || !shots) { e.target.disabled = true; const [p, q] = [z.p[0], z.p.at(-1)]; done(hit === z.p.length, { q: `Find the line through ${z.p.map(p => `(${p.map(say).join(', ')})`).join(' and ')}.`, a: eq(z.m, z.b), why: `Gradient = (${say(q[1])} − ${p[1] < 0 ? `(${say(p[1])})` : p[1]}) ÷ (${say(q[0])} − ${p[0] < 0 ? `(${say(p[0])})` : p[0]}) = ${say(z.m)}. Put one point into y = mx + c to get c = ${say(z.b)}.` }); } else { G.sfx('bad'); c.say(`That line hits ${hit} of ${z.p.length} targets. One more shot.`, 'bad'); } };
        draw();
      } });
    },
  });

  // ---- Function machine ----
  M.machine = [
    () => pick([() => { const a = rint(4, 30); return [n => n + a, `Add ${a}`]; }, () => { const a = rint(3, 9); return [n => n * a, `Multiply by ${a}`]; }, () => { const a = rint(2, 5), b = rint(1, 9); return [n => n * a + b, `Multiply by ${a}, then add ${b}`]; }])(),
    () => pick([() => { const a = rint(3, 9), b = rint(2, 12); return [n => n * a + b, `Multiply by ${a}, then add ${b}`]; }, () => { const a = rint(3, 8), b = rint(1, a); return [n => n * a - b, `Multiply by ${a}, then subtract ${b}`]; }, () => { const b = rint(1, 9); return [n => n * n + b, `Multiply the number by itself, then add ${b}`]; }, () => { const a = rint(2, 5), b = rint(2, 6); return [n => (n + b) * a, `Add ${b}, then multiply by ${a}`]; }])(),
    () => pick([() => { const a = -rint(2, 6), b = rint(5, 30); return [n => n * a + b, `Out = ${b} − ${-a}n`]; }, () => { const b = rint(1, 9); return [n => n * n - b, `Out = n² − ${b}`]; }, () => { const a = rint(2, 3), b = rint(1, 5); return [n => a * n * n + b, `Out = ${a}n² + ${b}`]; }, () => { const b = rint(1, 5); return [n => n * (n + b), `Out = n(n + ${b}), or n² + ${b}n`]; }])(),
  ];
  G.add({
    id: 'machine', name: 'Mystery machine', subject: S, lv: [1, 2, 3], blurb: 'Feed it numbers, crack the rule.', how: 'Put in up to four numbers and watch what comes out. Work out the secret rule, then predict the next one. Choose your test numbers well: 0, 1 and 10 tell you a lot.',
    play(c) {
      const say = v => String(v).replace('-', '−');
      c.rounds({ name: 'Machine', items: times(6, i => [...M.machine[c.k](), i]), show([f, rule], done) {
        const log = []; let q; do q = rint(11, 20); while (c.k === 0 && q > 15);
        c.stage(`<div class="g-mach"><span class="in"></span><svg viewBox="0 0 200 110" aria-hidden="true"><rect x="40" y="16" width="120" height="78" rx="12" fill="#8b5cf6"/><path d="M0 55h40M160 55h40" stroke="currentColor" stroke-width="12"/><text x="100" y="70" text-anchor="middle" font-size="44" font-weight="800" fill="#fff">?</text><circle cx="60" cy="32" r="5" fill="#4ade80"/><circle cx="76" cy="32" r="5" fill="#facc15"/></svg><span class="out"></span></div><table class="g-table"><tr><th>In</th></tr><tr><th>Out</th></tr></table><div class="test"></div><div class="guess"></div>`);
        const test = () => { if (log.length >= 4) { c.$('.test').innerHTML = '<p class="note">No tests left. Make your prediction.</p>'; return; } c.number(c.$('.test'), `Put in a whole number from 0 to 10 <small>(${4 - log.length} test${log.length === 3 ? '' : 's'} left)</small>`, (v, i) => { if (!Number.isInteger(v) || v < 0 || v > 10) { c.say('Choose a whole number from 0 to 10.', 'bad'); i.select(); return; } c.say(''); G.sfx('tap'); log.push(v); c.$('.in').textContent = v; c.$('.out').textContent = say(f(v)); c.$$('.g-table tr').forEach((r, k) => r.insertAdjacentHTML('beforeend', `<td>${say(k ? f(v) : v)}</td>`)); test(); }); c.$('.test button').textContent = 'Test'; };
        test(); c.number(c.$('.guess'), `<b>What comes out if ${q} goes in?</b>`, v => { c.$$('.g-stage button').forEach(b => b.disabled = true); done(v === f(q), { q: `The machine: ${log.length ? log.map(n => `${n} → ${say(f(n))}`).join(', ') : 'no tests used'}. What does ${q} give?`, a: say(f(q)), why: `The rule: ${rule}.` }); });
      } });
    },
  });

  // ---- Slope surfer ----
  M.slope = () => { const p = -rint(10, 26) / 10, q = rint(8, 26) / 10, s = pick([1, -1]) * 6 / (q - p) ** 2, a = rint(-6, 6) / 10; const F = x => s * (x ** 3 / 3 - (p + q) * x * x / 2 + p * q * x), mid = (F(p) + F(q)) / 2; return { p, q, s, f: x => F(x) - mid + a, d: x => s * (x - p) * (x - q), d2: x => s * (2 * x - p - q) }; };
  M.slopeAsk = [
    ['where the gradient is zero', (z, x) => Math.min(Math.abs(x - z.p), Math.abs(x - z.q)) < .28, 'The gradient is zero at the turning points, where the tangent is flat.'],
    ['where the gradient is positive', (z, x) => z.d(x) > .15, 'A positive gradient means the curve goes up from left to right.'],
    ['where the gradient is negative', (z, x) => z.d(x) < -.15, 'A negative gradient means the curve goes down from left to right.'],
    ['at the maximum turning point', (z, x) => Math.abs(x - (z.s > 0 ? z.p : z.q)) < .28, 'At a maximum, the gradient goes from positive, to zero, to negative.'],
    ['at the minimum turning point', (z, x) => Math.abs(x - (z.s > 0 ? z.q : z.p)) < .28, 'At a minimum, the gradient goes from negative, to zero, to positive.'],
  ];
  M.slopeJc = [
    ['at the point of inflexion', (z, x) => Math.abs(x - (z.p + z.q) / 2) < .3, 'The curve changes from bending one way to bending the other. Here d²y/dx² = 0 and changes sign.', 0],
    ['where d²y/dx² is negative', (z, x) => z.d2(x) < -.15, 'd²y/dx² < 0 where the curve bends downwards, like a hill. The gradient is decreasing there.', 0],
    ['where the gradient is negative but increasing', (z, x) => z.d(x) < -.05 && z.d2(x) > .05, 'The curve goes down, but gets less steep as x increases: dy/dx < 0 and d²y/dx² > 0.', 0],
    ['where y = f(x) has a maximum', (z, x) => Math.abs(x - (z.s > 0 ? z.p : z.q)) < .28, 'On the graph of f′, a maximum of f is where f′ crosses the axis from positive to negative.', 1],
    ['where y = f(x) has a minimum', (z, x) => Math.abs(x - (z.s > 0 ? z.q : z.p)) < .28, 'On the graph of f′, a minimum of f is where f′ crosses the axis from negative to positive.', 1],
    ['where y = f(x) is increasing', (z, x) => z.d(x) > .1, 'f is increasing wherever its derivative is above the x-axis.', 1],
    ['where y = f(x) is steepest between its turning points', (z, x) => Math.abs(x - (z.p + z.q) / 2) < .3, 'f is steepest where f′ is furthest from zero between the turning points: at the turning point of f′.', 1],
  ];
  G.add({
    id: 'slope', name: 'Slope surfer', subject: S, lv: [4, 5], blurb: 'Read the curve: gradients and turning points.', how: 'Tap a place on the curve that fits the question. Your surfboard shows the tangent there. JC level also gives you the graph of the derivative, so read which graph it is.',
    play(c) {
      const asks = c.k ? shuffle([...M.slopeJc, ...shuffle(M.slopeAsk).slice(0, 1)]) : shuffle([...M.slopeAsk, ...shuffle(M.slopeAsk).slice(0, 3)]);
      c.rounds({ name: 'Wave', items: asks, show([q, ok, why, der], done) {
        const z = M.slope(), g = der ? z.d : z.f, X = x => 200 + x * 44, k = der ? 95 / Math.abs(z.d((z.p + z.q) / 2)) : 34, Y = y => 140 - y * k, pts = times(161, i => i / 20 - 4).map(x => [X(x), Y(g(x))]).filter(p => p[1] > -20 && p[1] < 300);
        c.stage(`<p class="g-clue">${der ? 'This is the graph of the <b>derivative</b>, y = f′(x).' : 'This is the graph of y = f(x).'}<br>Tap the curve <b>${q}</b>.</p><svg class="g-graph wide" viewBox="0 0 400 280" role="img" aria-label="Curve"><rect width="400" height="280" fill="#e0f2fe"/><path d="M10 140H390M200 8V272" stroke="#64748b" stroke-width="2"/><text x="384" y="134" font-size="14" font-style="italic" fill="#14161f">x</text><text x="207" y="18" font-size="14" font-style="italic" fill="#14161f">y</text><path d="M${pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="#1d4ed8" stroke-width="5"/><g class="hits"></g></svg>`);
        const svg = c.$('.g-graph'); let used = false;
        svg.onpointerdown = e => { if (used) return; used = true; const r = svg.getBoundingClientRect(), ux = (e.clientX - r.left) / r.width * 400, uy = (e.clientY - r.top) / r.height * 280, near1 = pts.reduce((a, p) => { const d = Math.hypot(p[0] - ux, p[1] - uy); return d < a[0] ? [d, p] : a; }, [1e9])[1], x = (near1[0] - 200) / 44, m = der ? z.d2(x) * k / 44 : z.d(x) * k / 44, L = 44 / Math.hypot(1, m); c.$('.hits').innerHTML = `<path d="M${near1[0] - L} ${near1[1] + L * m}L${near1[0] + L} ${near1[1] - L * m}" stroke="#f59e0b" stroke-width="6" stroke-linecap="round"/><circle cx="${near1[0]}" cy="${near1[1]}" r="7" fill="#fff" stroke="#14161f" stroke-width="3"/>`; const good = ok(z, x); done(good, { q: `On a cubic curve${der ? "'s derivative graph" : ''}, find a point ${q}.`, why }); };
      } });
    },
  });
})(TT);
