// Games that work with any subject: they use the lesson questions the player picks.
(T => {
  const { esc, rint, pick, shuffle } = T, any = { any: true, subject: 'Any subject', lv: [0, 1, 2, 3, 4, 5] };
  const add = g => G.add({ ...any, ...g });
  const seedOf = c => c.set.topic || c.set.course;

  add({
    id: 'boss', name: 'Boss battle', blurb: 'Right answers hit the monster. Wrong ones cost you a heart.', how: 'Answer to attack. Three right in a row makes a double hit. Beat the monster before your four hearts run out.',
    play(c) {
      const full = 10; let hp = full, hearts = 4, streak = 0, n = 0, right = 0; c.maxLives = 4;
      const art = m => G.creature(seedOf(c) + 'boss', m);
      c.stage(`<div class="g-arena"><div class="g-boss">${art()}</div><div class="g-hp" role="img"><i></i></div></div><div class="g-ask"></div>`);
      const show = () => { c.hud({ Monster: `${hp} of ${full}`, Hearts: hearts, Streak: streak }); c.$('.g-hp i').style.width = hp / full * 100 + '%'; c.$('.g-hp').setAttribute('aria-label', `Monster health ${hp} of ${full}`); };
      const turn = () => {
        if (hp <= 0 || hearts <= 0) return c.end({ win: hp <= 0, title: hp <= 0 ? 'You beat the monster!' : 'The monster got away', score: right, max: n });
        const q = c.qs.next(); n++;
        c.ask(c.$('.g-ask'), q, () => turn(), { now(ok) {
          const b = c.$('.g-boss'); b.classList.remove('hit', 'bite'); void b.offsetWidth;
          if (ok) { right++; streak++; const d = streak % 3 === 0 ? 2 : 1; hp = Math.max(0, hp - d); b.classList.add('hit'); c.say(d === 2 ? '<b>Double hit!</b>' : '<b>Hit!</b>', 'good'); if (!hp) b.innerHTML = art('out'); }
          else { hearts--; streak = 0; b.classList.add('bite'); c.say('The monster bites back.', 'bad'); c.qs.retry(q); }
          show();
        } });
      };
      show(); turn();
    },
  });

  add({
    id: 'tug', name: 'Tug of war', two: true, blurb: 'Two sides, one rope. Right answers pull it your way.', how: 'Both sides see the same question. The first right tap pulls the rope. A wrong tap means that side must wait for the next question.',
    play(c) {
      const need = 5, names = G.names(c), pc = c.versus !== 'friend'; let pos = 0, mine = 0, n = 0;
      const man = (x, col, f) => `<g transform="translate(${x} 0) scale(${f} 1)" stroke="${col}" stroke-width="7" stroke-linecap="round" fill="none"><circle cx="0" cy="34" r="10" fill="${col}" stroke="none"/><path d="M0 48l-12 26 14 28M-12 74l-14 26M-2 54l26 12"/></g>`;
      c.stage(`<svg class="g-rope" viewBox="0 0 600 120" role="img" aria-label="Rope"><path d="M300 20v90" stroke="currentColor" stroke-dasharray="5 6" opacity=".5"/><path d="M${300 - need * 28} 20v90M${300 + need * 28} 20v90" stroke="currentColor" stroke-width="3" opacity=".5"/><g class="g-pull"><path d="M90 66h420" stroke="#b45309" stroke-width="7"/><path d="M300 52v36" stroke="#facc15" stroke-width="9"/>${man(110, '#e4405f', 1)}${man(70, '#e4405f', 1)}${man(490, '#4f7cff', -1)}${man(530, '#4f7cff', -1)}</g></svg><div class="g-ask"></div>`);
      const show = () => { c.$('.g-pull').style.transform = `translateX(${pos * 28}px)`; c.hud({ [names[0]]: Math.max(0, -pos) + ' ahead', [names[1]]: Math.max(0, pos) + ' ahead', 'To win': need }); };
      const turn = () => {
        if (Math.abs(pos) >= need || n >= 25) { const w = pos < 0 ? 0 : pos > 0 ? 1 : -1; return c.end({ win: pc ? w === 0 : true, title: w < 0 ? 'It is a draw' : w === 0 && pc ? 'You win the rope!' : `${names[w]} wins!`, ...(pc ? { score: mine, max: n } : {}) }); }
        const q = c.qs.next(), out = [false, false]; n++; let over = false, stopPc = () => {};
        const host = c.$('.g-ask');
        const side = s => `<div class="g-side s${s}"><b>${names[s]}</b>${q.answers.map((a, i) => `<button type="button" data-s="${s}" data-i="${i}"><b>${'ABCD'[i]}</b><span>${G.txt(a)}</span></button>`).join('')}</div>`;
        host.innerHTML = `<div class="g-q"><div class="g-qt">${G.txt(q.q)}</div>${q.svg ? `<img class="g-pic" alt="Picture for this question" src="data:image/svg+xml,${encodeURIComponent(q.svg.includes('xmlns=') ? q.svg : q.svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'))}">` : ''}<div class="g-two${pc ? ' solo' : ''}">${side(0)}${pc ? '' : side(1)}</div><div class="g-why" aria-live="polite"></div></div>`;
        const finish = w => {
          over = true; stopPc(); c.$$('.g-side button').forEach(b => { b.disabled = true; if (+b.dataset.i === q.correct) b.classList.add('right'); });
          if (w >= 0) pos += w ? 1 : -1; show();
          const wrong = out[0] || (w === 1 && pc);
          if (wrong || w < 0) c.miss(q.q, q.answers[q.correct], q.why);
          c.next(c.$('.g-why'), `<b>${w < 0 ? 'No one pulls.' : `${names[w]} pull${w === 0 && pc ? '' : 's'}!`}</b> The answer is ${'ABCD'[q.correct]}.${wrong || w < 0 ? ' ' + G.txt(q.why || '') : ''}`, turn);
        };
        const tap = (s, i) => {
          if (over || out[s]) return;
          if (i === q.correct) { if (!s) mine++; G.sfx('good'); return finish(s); }
          G.sfx('bad'); out[s] = true; host.querySelector(`[data-s="${s}"][data-i="${i}"]`)?.classList.add('wrong'); c.$$(`[data-s="${s}"]`).forEach(b => b.disabled = true);
          if (out[0] && out[1]) finish(-1); else if (pc && s === 0) { stopPc(); stopPc = c.after(700, robot); }
        };
        const robot = () => { if (over) return; if (Math.random() < .62) finish(1); else { out[1] = true; if (out[0]) finish(-1); else c.say('The computer got it wrong. Take your time.', 'good'); } };
        c.say(''); c.$$('.g-side button').forEach(b => b.onclick = () => tap(+b.dataset.s, +b.dataset.i));
        // Reading time first, then it thinks for a while.
        if (pc) stopPc = c.after(9000 + Math.min(16000, q.q.length * 90) + rint(0, 6000), robot);
        c.key = e => { const i = '1234'.indexOf(e.key); if (i >= 0 && i < q.answers.length) tap(0, i); };
      };
      show(); turn();
    },
  });

  add({
    id: 'map', name: 'Treasure map', blurb: 'Every stop is a topic. Collect all the treasure.', how: 'Tap a stop and answer three questions, easier ones first. Get two right to open the chest. Your map is saved on this device.',
    async play(c) {
      const key = 'gmap:' + c.set.course, all = T.store.get(key, {});
      let stops;
      try { stops = await topicsFor(c); } catch { return c.next(c.$('.g-stage'), 'The map did not load. Check your internet.', () => { location.hash = ''; }, 'All games'); }
      if (!c.on) return;
      const map = () => {
        const got = stops.filter(s => all[s.id] > 1).length; c.key = null; c.hud({ Treasure: `${got} of ${stops.length}` }); c.say('');
        c.stage(`<p>${got === stops.length ? 'You found all the treasure! Play any stop again to practise.' : 'Pick a stop. You can go in any order.'}</p><ol class="g-map">${stops.map((s, i) => `<li><button type="button" data-i="${i}" class="${all[s.id] > 1 ? 'got' : all[s.id] ? 'tried' : ''}"><i>${all[s.id] > 1 ? chest(true) : chest(false)}</i><b>${i + 1}. ${esc(s.title)}</b><small>${all[s.id] ? `Best: ${all[s.id]} of 3` : 'Not opened'}</small></button></li>`).join('')}</ol>`);
        c.$$('[data-i]').forEach(b => b.onclick = () => stop(stops[+b.dataset.i]));
      };
      const stop = async s => {
        c.stage('<p>Walking there…</p>'); let qs;
        try { qs = await G.pack({ ...c.set, topic: s.id }, 12); } catch { return c.next(c.$('.g-stage'), 'The questions did not load. Check your internet.', map, 'Back to the map'); }
        if (!c.on) return;
        qs = pickRise(qs, 3); let i = 0, right = 0;
        const go = () => {
          if (i >= qs.length) {
            const before = all[s.id] || 0; if (right > before) { all[s.id] = right; T.store.set(key, all); }
            G.sfx(right > 1 ? 'win' : 'lose');
            if (right > 1 && before < 2 && stops.every(x => all[x.id] > 1)) return c.end({ win: true, title: 'You found all the treasure!' });
            return c.next(c.stage('<div></div>').firstChild, `<span class="g-chest">${chest(right > 1)}</span><b>${right > 1 ? 'The chest is open!' : 'The chest stays shut.'}</b> You got ${right} of ${qs.length}.${right > 1 ? '' : ' You need two. Try it again.'}`, map, 'Back to the map');
          }
          c.hud({ Stop: s.title, Question: `${i + 1} of ${qs.length}`, Right: right }); c.stage('<div class="g-ask"></div>');
          c.ask(c.$('.g-ask'), qs[i], ok => { if (ok) right++; i++; go(); }, { title: ['Easy', 'Medium', 'Hard'][qs[i].diff] });
        };
        go();
      };
      map();
    },
  });
  const chest = open => `<svg viewBox="0 0 48 40" aria-hidden="true">${open ? '<path d="M6 14L12 2h24l6 12z" fill="#92400e" stroke="#451a03" stroke-width="2"/><path d="M10 16h28l-3-7-5 3-6-5-6 5-5-3z" fill="#fde047"/>' : '<path d="M6 18q0-12 12-12h12q12 0 12 12z" fill="#b45309" stroke="#451a03" stroke-width="2"/>'}<rect x="6" y="18" width="36" height="18" rx="2" fill="#b45309" stroke="#451a03" stroke-width="2"/><rect x="20" y="16" width="8" height="10" rx="2" fill="#fde047" stroke="#451a03" stroke-width="2"/></svg>`;
  // n questions that rise in difficulty.
  const pickRise = (qs, n) => { const out = []; for (let d = 0; d < 3 && out.length < n; d++) { const q = qs.find(x => x.diff === d); if (q) out.push(q); } for (const q of qs) if (out.length < n && !out.includes(q)) out.push(q); return out.sort((a, b) => a.diff - b.diff); };
  const topicsFor = async c => {
    const r = await fetch('/api/fn', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ calls: [{ name: 'games:topics', args: { courseKey: c.set.course } }] }) });
    const v = (await r.json()).results[0].value; if (!v?.length) throw new Error('none'); return v;
  };

  add({
    id: 'ghost', name: 'Beat your ghost', blurb: 'Race against your own best run.', how: 'Answer ten questions as fast as you can. A wrong answer adds 8 seconds. Your best run comes back as a ghost to race. The clock stops while you read an explanation.',
    play(c) {
      const N = 10, key = 'gghost:' + [c.set.course, c.set.topic, c.set.diff].join(':'), old = T.store.get(key, null), marks = [];
      let t = 0, i = 0, right = 0, clock = true;
      c.stage(`<svg class="g-track" viewBox="0 0 600 110" role="img" aria-label="Race track"><path d="M20 48h560M20 100h560" stroke="currentColor" opacity=".35" stroke-width="3"/><path d="M570 14v90" stroke="currentColor" stroke-width="5" stroke-dasharray="9 9"/><g class="g-me"><circle cx="0" cy="24" r="8" fill="#e8a400"/><path d="M0 32l-6 12 8 10M-6 44l-10 8M-2 34l12 5" stroke="#e8a400" stroke-width="5" fill="none" stroke-linecap="round"/></g>${old ? '<g class="g-gh"><path d="M-11 98V78a11 11 0 0122 0v20l-5-5-6 5-6-5z" fill="#8b93f8" opacity=".85"/></g>' : ''}</svg><div class="g-ask"></div>`);
      const at = n => 24 + n / N * 540, me = c.$('.g-me'), gh = c.$('.g-gh');
      const place = () => { me.style.transform = `translateX(${at(i)}px)`; if (gh) { let k = old.marks.findIndex(m => m > t); if (k < 0) gh.style.transform = `translateX(${at(N)}px)`; else { const a = k ? old.marks[k - 1] : 0; gh.style.transform = `translateX(${at(k + (t - a) / (old.marks[k] - a))}px)`; } } };
      const hud = () => c.hud({ Question: `${Math.min(N, i + 1)} of ${N}`, Time: t.toFixed(0) + ' s', 'Best time': old ? old.time.toFixed(0) + ' s' : 'none yet' });
      let shown = -1; c.frame(dt => { if (clock) t += dt; place(); if (Math.floor(t) !== shown) { shown = Math.floor(t); hud(); } });
      if (!old) c.say('No ghost yet. This run makes one.');
      const turn = () => {
        if (i >= N) { const best = !old || t < old.time; if (best) T.store.set(key, { time: t, marks }); return c.end({ win: true, title: !old ? 'Your ghost is ready' : best ? 'You beat your ghost!' : 'Your ghost won this time', score: right, max: N, extra: `<p>Your time: <b>${t.toFixed(1)} seconds</b>${old ? `. Best before: ${old.time.toFixed(1)} seconds` : '. Play again to race it.'}</p>` }); }
        clock = true;
        c.ask(c.$('.g-ask'), c.qs.next(), () => { i++; marks.push(t); turn(); }, { now(ok) { clock = false; if (ok) right++; else { t += 8; c.say('8 seconds added', 'bad'); } if (ok) c.say(''); hud(); } });
      };
      turn();
    },
  });

  add({
    id: 'tower', name: 'Tower builder', blurb: 'Every right answer adds a floor. How high can you go?', how: 'You have 12 questions. A right answer adds a floor. A wrong one knocks the top floor off. Reach 8 floors to win.',
    play(c) {
      let h = 0, n = 0, right = 0, top = 0; const col = ['#f97316', '#facc15', '#22c55e', '#38bdf8', '#a78bfa', '#f472b6'], off = [];
      c.stage('<div class="g-split"><div class="g-tower" role="img"></div><div class="g-ask"></div></div>');
      const draw = cls => { const t = c.$('.g-tower'); t.className = 'g-tower ' + (cls || ''); t.setAttribute('aria-label', `Tower with ${h} floors`); t.innerHTML = `<svg viewBox="0 0 160 330"><path d="M10 78h140" stroke="#e8a400" stroke-width="2" stroke-dasharray="6 5"/><text x="12" y="72" font-size="13" fill="currentColor">8 floors</text>${Array.from({ length: h }, (_, i) => `<g transform="translate(${off[i]} ${310 - (i + 1) * 29})" class="${i === h - 1 && cls === 'up' ? 'new' : ''}"><rect x="40" width="80" height="28" rx="3" fill="${col[i % 6]}" stroke="#14161f" stroke-width="2"/>${[50, 72, 94].map(x => `<rect x="${x}" y="8" width="14" height="12" fill="#fff" stroke="#14161f" stroke-width="1.500"/>`).join('')}</g>`).join('')}<path d="M4 311h152" stroke="currentColor" stroke-width="5"/></svg>`; c.hud({ Floors: h, Question: `${Math.min(12, n)} of 12` }); };
      const turn = () => {
        if (n >= 12 || h >= 10) return c.end({ win: h >= 8, title: h >= 8 ? `A tower of ${h} floors!` : `Your tower has ${h} floors`, score: right, max: n, extra: `<p>Highest point: ${top} floors.</p>` });
        n++; draw(); c.ask(c.$('.g-ask'), c.qs.next(), turn, { now(ok) { if (ok) { right++; off[h] = rint(-6, 6); h++; top = Math.max(top, h); draw('up'); c.say('<b>One floor up!</b>', 'good'); } else { h = Math.max(0, h - 1); draw('shake'); c.say('The top floor fell off.', 'bad'); } } });
      };
      turn();
    },
  });

  add({
    id: 'snakes', name: 'Snakes and ladders', two: true, blurb: 'The board game, with questions.', how: 'Answer right to roll the dice. Ladders take you up. On a snake, answer one more question to stay where you are. First to 36 wins.',
    play(c) {
      const up = { 3: 15, 9: 21, 17: 28 }, down = { 14: 4, 25: 11, 34: 19 }, pos = [1, 1], names = G.names(c), pc = c.versus !== 'friend'; let who = 0, n = 0, right = 0;
      const xy = k => { const r = Math.floor((k - 1) / 6), m = (k - 1) % 6; return [(r % 2 ? 5 - m : m) * 60 + 30, 330 - r * 60]; };
      const line = (a, b, s) => { const [x, y] = xy(a), [u, v] = xy(b); if (s) return `<path d="M${x} ${y}C${x + 50} ${y + 30} ${u - 50} ${v - 40} ${u} ${v}" fill="none" stroke="#16a34a" stroke-width="10" stroke-linecap="round" opacity=".85"/><circle cx="${x}" cy="${y}" r="9" fill="#15803d"/><circle cx="${x - 3}" cy="${y - 2}" r="2" fill="#fff"/><circle cx="${x + 3}" cy="${y - 2}" r="2" fill="#fff"/>`; const L = Math.hypot(u - x, v - y), dx = (v - y) / L * 8, dy = -(u - x) / L * 8, k = Math.floor(L / 18); return `<g stroke="#b45309" stroke-width="5" stroke-linecap="round"><path d="M${x + dx} ${y + dy}L${u + dx} ${v + dy}M${x - dx} ${y - dy}L${u - dx} ${v - dy}"/>${Array.from({ length: k }, (_, i) => { const p = x + (u - x) * (i + .5) / k, q = y + (v - y) * (i + .5) / k; return `<path d="M${p + dx} ${q + dy}L${p - dx} ${q - dy}"/>`; }).join('')}</g>`; };
      c.stage(`<div class="g-split wide"><svg class="g-snakes" viewBox="0 0 360 360" role="img" aria-label="Snakes and ladders board">${Array.from({ length: 36 }, (_, i) => { const [x, y] = xy(i + 1); return `<rect x="${x - 30}" y="${y - 30}" width="60" height="60" fill="${(Math.floor(i / 6) + i % 6) % 2 ? '#fef3c7' : '#fde68a'}"/><text x="${x - 25}" y="${y - 14}" font-size="13" font-weight="700" fill="#78350f">${i + 1}</text>`; }).join('')}${Object.entries(up).map(([a, b]) => line(+a, b)).join('')}${Object.entries(down).map(([a, b]) => line(+a, b, 1)).join('')}${[0, 1].map(s => `<g class="g-pawn p${s}"><circle r="12" fill="${s ? '#4f7cff' : '#e4405f'}" stroke="#fff" stroke-width="3"/><text y="5" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">${s ? (pc ? 'C' : '2') : (pc ? 'Y' : '1')}</text></g>`).join('')}</svg><div class="g-ask"></div></div>`);
      const show = () => { pos.forEach((p, s) => { const [x, y] = xy(p); c.$('.g-pawn.p' + s).style.transform = `translate(${x + (s ? 11 : -11)}px,${y + 8}px)`; }); c.hud({ [names[0]]: 'square ' + pos[0], [names[1]]: 'square ' + pos[1], Turn: names[who] }); };
      const ask = (cb, title) => c.ask(c.$('.g-ask'), c.qs.next(), ok => { if (!who) { n++; right += ok; } cb(ok); }, { title });
      const next = () => { if (pos[who] >= 36) return c.end({ win: !pc || who === 0, title: who === 0 && pc ? 'You reached 36 first!' : `${names[who]} reached 36 first!`, ...(pc && n ? { score: right, max: n } : {}) }); who = 1 - who; show(); turn(); };
      const roll = () => {
        const d = rint(1, 6), p = who; pos[p] = Math.min(36, pos[p] + d); show(); G.sfx('tap'); c.say(`<b>${names[p]} rolled ${d}.</b>`, 'good');
        c.after(900, () => {
          const at = pos[p];
          if (up[at]) { pos[p] = up[at]; c.say(`<b>A ladder!</b> Up to ${up[at]}.`, 'good'); show(); return c.after(900, next); }
          if (!down[at]) return next();
          const slide = () => { pos[p] = down[at]; c.say(`<b>A snake.</b> Down to ${down[at]}.`, 'bad'); show(); c.after(900, next); };
          if (pc && p) return Math.random() < .5 ? next() : slide();
          c.say('<b>A snake!</b> Answer to stay on this square.', 'bad'); ask(ok => ok ? next() : slide(), names[p] + ': escape the snake');
        });
      };
      const turn = () => {
        if (pc && who) { c.key = null; c.$('.g-ask').innerHTML = '<p>The computer is thinking…</p>'; return c.after(1100, () => { if (Math.random() < .65) roll(); else { c.say('The computer got it wrong. No roll.'); c.after(900, next); } }); }
        ask(ok => ok ? roll() : next(), names[who] + ': answer to roll');
      };
      show(); turn();
    },
  });

  add({
    id: 'four', name: 'Four in a row', two: true, blurb: 'Answer right to drop a disc. Line up four to win.', how: 'Take turns. A right answer lets you choose a column. A wrong one means you miss that turn. Four in a line, any direction, wins.',
    play(c) {
      const b = Array.from({ length: 7 }, () => []), names = G.names(c), pc = c.versus !== 'friend'; let who = 0, n = 0, right = 0, ready = false;
      c.stage(`<div class="g-split wide"><div class="g-four">${Array.from({ length: 7 }, (_, x) => `<button type="button" data-x="${x}" aria-label="Column ${x + 1}" disabled>${'<i></i>'.repeat(6)}</button>`).join('')}</div><div class="g-ask"></div></div>`);
      const cols = c.$$('.g-four button');
      const draw = () => { cols.forEach((el, x) => { [...el.children].forEach((d, k) => { const v = b[x][5 - k]; d.className = v === undefined ? '' : 'd' + v; }); el.disabled = !ready || b[x].length > 5; el.setAttribute('aria-label', `Column ${x + 1}, ${b[x].length} discs`); }); c.hud({ Turn: names[who], [names[0]]: 'red', [names[1]]: 'yellow' }); };
      const line = s => { for (let x = 0; x < 7; x++) for (let y = 0; y < 6; y++) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) if ([0, 1, 2, 3].every(k => b[x + dx * k]?.[y + dy * k] === s)) return [0, 1, 2, 3].map(k => [x + dx * k, y + dy * k]); };
      const drop = x => {
        ready = false; b[x].push(who); G.sfx('tap'); draw(); const w = line(who);
        if (w) { for (const [x, y] of w) cols[x].children[5 - y].classList.add('win'); return c.after(1300, () => c.end({ win: !pc || !who, title: pc && !who ? 'Four in a row. You win!' : `${names[who]} wins!`, ...(pc && n ? { score: right, max: n } : {}) })); }
        if (b.every(k => k.length > 5)) return c.after(900, () => c.end({ win: true, title: 'The board is full. A draw!' }));
        pass();
      };
      const pass = () => { who = 1 - who; draw(); turn(); };
      const free = () => b.map((k, x) => k.length < 6 ? x : -1).filter(x => x >= 0);
      const wins = s => free().find(x => { b[x].push(s); const w = line(s); b[x].pop(); return w; });
      const turn = () => {
        if (pc && who) { c.key = null; c.$('.g-ask').innerHTML = '<p>The computer is thinking…</p>'; return c.after(1200, () => { if (Math.random() < .3) { c.say('The computer got it wrong and misses a turn.', 'good'); return pass(); } drop(wins(1) ?? wins(0) ?? pick(free().filter(x => x > 1 && x < 5).length ? free().filter(x => x > 1 && x < 5) : free())); }); }
        c.ask(c.$('.g-ask'), c.qs.next(), ok => { if (!who) { n++; right += ok; } if (!ok) return pass(); ready = true; c.key = null; draw(); c.$('.g-ask').innerHTML = `<p class="g-clue"><b>${names[who]}: tap a column to drop your disc.</b></p>`; cols.find(x => !x.disabled).focus({ preventScroll: true }); }, { title: names[who] });
      };
      cols.forEach((el, x) => el.onclick = () => ready && drop(x)); draw(); turn();
    },
  });

  add({
    id: 'bet', name: 'Bet your points', blurb: 'How sure are you? Bet before you see the choices.', how: 'Start with 100 points. Read the question, then choose how sure you are. Right wins that many points, wrong loses them. At the end you see what you only thought you knew.',
    play(c) {
      const B = [['Just guessing', 5], ['Fairly sure', 20], ['Very sure', 40]], log = B.map(() => [0, 0]); let pts = 100, n = 0, right = 0;
      const turn = () => {
        c.hud({ Points: pts, Question: `${Math.min(10, n + 1)} of 10` });
        if (n >= 10) {
          const sure = log[2], tell = sure[0] && sure[1] / sure[0] < .7 ? `You were very sure ${sure[0]} times, but only ${sure[1]} were right. Look at those again below.` : log[0][0] && log[0][1] / log[0][0] > .6 ? 'You know more than you think. Trust yourself a little more.' : 'You are a good judge of what you know.';
          return c.end({ win: pts > 100, title: `You finish with ${pts} points`, score: right, max: 10, extra: `<table class="g-table"><tr><th>You said</th><th>Times</th><th>Right</th></tr>${B.map(([t], i) => `<tr><td>${t}</td><td>${log[i][0]}</td><td>${log[i][1]}</td></tr>`).join('')}</table><p><b>${tell}</b></p>` });
        }
        const q = c.qs.next(); c.key = null; c.say('');
        c.stage(`<div class="g-q"><div class="g-qt">${G.txt(q.q)}</div>${q.svg ? `<img class="g-pic" alt="Picture for this question" src="data:image/svg+xml,${encodeURIComponent(q.svg.includes('xmlns=') ? q.svg : q.svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'))}">` : ''}<p><b>How sure are you?</b></p><div class="g-bins">${B.map(([t, p], i) => `<button type="button" data-b="${i}">${t}<small>${p} points</small></button>`).join('')}</div></div>`);
        c.$$('[data-b]').forEach(b => b.onclick = () => { const i = +b.dataset.b, p = B[i][1]; c.stage('<div class="g-ask"></div>'); c.ask(c.$('.g-ask'), q, () => { n++; turn(); }, { title: `${B[i][0]}: ${p} points`, now(ok) { log[i][0]++; if (ok) { log[i][1]++; right++; } pts = Math.max(0, pts + (ok ? p : -p)); c.hud({ Points: pts, Question: `${n + 1} of 10` }); c.say(ok ? `<b>+${p} points</b>` : `<b>−${p} points</b>`, ok ? 'good' : 'bad'); } }); });
      };
      turn();
    },
  });

  const SCENES = {
    'A rocket in space': '<rect width="400" height="300" fill="#1e1b4b"/><g fill="#fff"><circle cx="40" cy="50" r="3"/><circle cx="110" cy="120" r="2"/><circle cx="330" cy="40" r="3"/><circle cx="360" cy="190" r="2"/><circle cx="70" cy="230" r="3"/></g><circle cx="320" cy="90" r="40" fill="#f59e0b"/><ellipse cx="320" cy="90" rx="64" ry="12" fill="none" stroke="#fde68a" stroke-width="6"/><path d="M200 40c40 40 40 110 25 160h-50c-15-50-15-120 25-160z" fill="#e5e7eb"/><circle cx="200" cy="110" r="17" fill="#38bdf8" stroke="#64748b" stroke-width="5"/><path d="M172 160l-32 50 40-10zM228 160l32 50-40-10z" fill="#ef4444"/><path d="M182 200h36l-18 70z" fill="#fbbf24"/>',
    'A fish in the sea': '<rect width="400" height="300" fill="#0ea5e9"/><rect y="250" width="400" height="50" fill="#fcd34d"/><path d="M60 250q-20-50 0-90 20 45 0 90M95 250q20-40 0-75-15 40 0 75M340 250q-24-60 0-110 22 60 0 110" fill="#16a34a"/><path d="M120 140q70-80 150 0l50-40v90l-50-40q-80 75-150-10z" fill="#f97316"/><path d="M190 105q14 45 0 90M225 108q12 40 0 84" stroke="#fff" stroke-width="11" fill="none"/><circle cx="155" cy="140" r="11" fill="#fff"/><circle cx="153" cy="140" r="5"/><g fill="none" stroke="#e0f2fe" stroke-width="4"><circle cx="100" cy="90" r="9"/><circle cx="82" cy="55" r="13"/><circle cx="110" cy="25" r="7"/></g>',
    'A castle on a hill': '<rect width="400" height="300" fill="#bae6fd"/><path d="M0 300V230q200-90 400 0v70z" fill="#65a30d"/><g fill="#94a3b8"><path d="M130 110h140v110H130z"/><path d="M100 80h50v145h-50zM250 80h50v145h-50z"/></g><path d="M95 80l30-50 30 50zM245 80l30-50 30 50z" fill="#dc2626"/><path d="M180 220v-40a20 20 0 0140 0v40z" fill="#78350f"/><path d="M130 110v-14h20v14h20v-14h20v14h20v-14h20v14h20v-14h20v14z" fill="#94a3b8"/><path d="M118 110h14v24h-14zM268 110h14v24h-14z" fill="#1e293b"/><circle cx="350" cy="50" r="26" fill="#fde047"/>',
    'A volcano': '<rect width="400" height="300" fill="#fed7aa"/><path d="M60 290L160 110h80l100 180z" fill="#57534e"/><path d="M160 110h80l14 26-22 40-14-28-18 60-20-58-18 24-16-38z" fill="#ef4444"/><path d="M170 108q-10-50 10-70 6 26 20 6 14-16 6-30 34 22 24 94z" fill="#f97316"/><g fill="#78716c" opacity=".8"><circle cx="130" cy="50" r="24"/><circle cx="100" cy="36" r="19"/><circle cx="270" cy="44" r="26"/><circle cx="302" cy="28" r="19"/></g><rect y="280" width="400" height="20" fill="#4d7c0f"/>',
    'A snowman': '<rect width="400" height="300" fill="#7dd3fc"/><rect y="240" width="400" height="60" fill="#fff"/><circle cx="200" cy="215" r="56" fill="#fff" stroke="#cbd5e1" stroke-width="3"/><circle cx="200" cy="125" r="40" fill="#fff" stroke="#cbd5e1" stroke-width="3"/><path d="M165 92h70v-9h-14V46h-42v37h-14z" fill="#1e293b"/><circle cx="187" cy="118" r="5"/><circle cx="213" cy="118" r="5"/><path d="M200 127l34 7-34 5z" fill="#f97316"/><path d="M162 158q38 22 76 0" stroke="#dc2626" stroke-width="13" fill="none"/><path d="M146 200l-50-34M254 200l50-34" stroke="#78350f" stroke-width="7"/><g fill="#1e293b"><circle cx="200" cy="198" r="5"/><circle cx="200" cy="222" r="5"/></g><g fill="#fff"><circle cx="60" cy="60" r="6"/><circle cx="330" cy="80" r="6"/><circle cx="100" cy="130" r="5"/><circle cx="350" cy="170" r="5"/></g>',
    'A train': '<rect width="400" height="300" fill="#bfdbfe"/><rect y="230" width="400" height="70" fill="#84cc16"/><path d="M0 238h400" stroke="#57534e" stroke-width="9"/><rect x="40" y="130" width="110" height="80" fill="#2563eb"/><rect x="55" y="145" width="34" height="32" fill="#e0f2fe"/><rect x="102" y="145" width="34" height="32" fill="#e0f2fe"/><rect x="170" y="100" width="70" height="110" fill="#dc2626"/><rect x="183" y="116" width="44" height="36" fill="#e0f2fe"/><rect x="240" y="146" width="100" height="64" fill="#dc2626"/><path d="M300 146V96h26v50z" fill="#1e293b"/><g fill="#1e293b"><circle cx="68" cy="218" r="17"/><circle cx="122" cy="218" r="17"/><circle cx="200" cy="216" r="21"/><circle cx="262" cy="218" r="17"/><circle cx="312" cy="218" r="17"/></g><g fill="#fff"><circle cx="320" cy="72" r="17"/><circle cx="290" cy="46" r="22"/><circle cx="250" cy="28" r="17"/></g>',
  };
  add({
    id: 'mystery', name: 'Mystery picture', blurb: 'Uncover the picture and guess what it is.', how: 'Each right answer takes one cover off. Guess the picture whenever you like, but you only get one guess. The fewer covers you take off, the better.',
    play(c) {
      const names = Object.keys(SCENES), name = pick(names), left = shuffle(Array.from({ length: 12 }, (_, i) => i)); let right = 0, n = 0;
      c.stage(`<div class="g-split wide"><div><div class="g-myst"><svg viewBox="0 0 400 300" role="img" aria-label="Hidden picture">${SCENES[name]}${left.slice().sort((a, b) => a - b).map(i => `<rect data-c="${i}" x="${i % 4 * 100}" y="${Math.floor(i / 4) * 100}" width="100.5" height="100.5" fill="${(i + Math.floor(i / 4)) % 2 ? '#475569' : '#334155'}"/>`).join('')}</svg></div><p><b>What is it?</b></p><div class="g-bins small">${shuffle(names).map(x => `<button type="button" data-g="${esc(x)}">${esc(x)}</button>`).join('')}</div></div><div class="g-ask"></div></div>`);
      const hud = () => c.hud({ Uncovered: `${12 - left.length} of 12`, Answers: `${right} right of ${n}` });
      const finish = g => { const ok = g === name, open = 12 - left.length; c.end({ win: ok, title: ok ? `Yes, it is ${name.replace('A ', 'a ')}!` : `It was ${name.replace('A ', 'a ')}`, ...(n ? { score: right, max: n } : { score: 0, max: 1 }), extra: `<div class="g-myst"><svg viewBox="0 0 400 300" role="img" aria-label="${esc(name)}">${SCENES[name]}</svg></div><p>You guessed with ${open} of 12 covers off.</p>` }); };
      c.$$('[data-g]').forEach(b => { b.disabled = true; b.onclick = () => finish(b.dataset.g); });
      const turn = () => { hud(); if (!left.length) { c.key = null; c.$('.g-ask').innerHTML = '<p class="g-clue"><b>All the covers are off. Make your guess.</b></p>'; return; } c.ask(c.$('.g-ask'), c.qs.next(), turn, { now(ok) { n++; if (ok) { right++; c.$(`[data-c="${left.pop()}"]`).classList.add('off'); c.$$('[data-g]').forEach(b => b.disabled = false); } hud(); } }); };
      turn();
    },
  });

  add({
    id: 'collector', name: 'Monster collector', blurb: 'Master a topic to hatch its creature. Collect them all.', how: 'Pick one topic. Get 8 out of 10 to hatch its egg. Every topic has its own creature, saved on this device.',
    async play(c) {
      let ts; try { ts = await topicsFor(c); } catch { return c.next(c.$('.g-stage'), 'The topics did not load. Check your internet.', () => { location.hash = ''; }, 'All games'); }
      if (!c.on) return;
      const key = 'gmon:' + c.set.course, have = T.store.get(key, []);
      const egg = i => `<svg viewBox="0 0 60 70" class="g-egg" aria-hidden="true"><path d="M30 4c16 0 24 24 24 38a24 24 0 01-48 0C6 28 14 4 30 4z" fill="hsl(${i * 47 % 360} 60% 82%)" stroke="#57534e" stroke-width="2"/><circle cx="22" cy="30" r="4" fill="hsl(${i * 47 % 360} 60% 60%)"/><circle cx="38" cy="42" r="5" fill="hsl(${i * 47 % 360} 60% 60%)"/></svg>`;
      const album = () => { c.key = null; c.say(''); c.hud({ Collected: `${have.length} of ${ts.length}` }); c.stage(`<p>Tap an egg to try to hatch it.</p><div class="g-album">${ts.map((t, i) => `<button type="button" data-i="${i}">${have.includes(t.id) ? G.creature(c.set.course + t.id) : egg(i)}<span>${esc(t.title)}</span></button>`).join('')}</div>`); c.$$('[data-i]').forEach(b => b.onclick = () => hatch(ts[+b.dataset.i], +b.dataset.i)); };
      const hatch = async (t, k) => {
        c.stage('<p>Warming the egg…</p>'); let qs; try { qs = await G.pack({ ...c.set, topic: t.id }, 10); } catch { return c.next(c.$('.g-stage'), 'The questions did not load. Check your internet.', album, 'Back'); }
        if (!c.on) return; let i = 0, right = 0; const need = Math.ceil(qs.length * .8);
        c.stage(`<div class="g-nest">${egg(k)}</div><div class="g-ask"></div>`);
        const go = () => {
          c.hud({ Topic: t.title, Question: `${Math.min(qs.length, i + 1)} of ${qs.length}`, Right: `${right}, need ${need}` });
          if (i < qs.length) return c.ask(c.$('.g-ask'), qs[i], ok => { i++; right += ok; go(); }, { now(ok) { if (ok) { const e = c.$('.g-egg'); e.classList.remove('wob'); void e.getBoundingClientRect(); e.classList.add('wob'); } } });
          G.done('collector'); const ok = right >= need; if (ok && !have.includes(t.id)) { have.push(t.id); T.store.set(key, have); } G.sfx(ok ? 'win' : 'lose'); c.say('');
          const stars = T.store.get('gstars', {}), s = have.length === ts.length ? 3 : have.length >= ts.length / 2 ? 2 : have.length ? 1 : 0; if (s > (stars.collector || 0)) T.store.set('gstars', { ...stars, collector: s });
          c.next(c.stage('<div></div>').firstChild, `<span class="g-hatch">${ok ? G.creature(c.set.course + t.id) : egg(k)}</span><b>${ok ? 'It hatched!' : 'Not yet.'}</b> You got ${right} of ${qs.length}.${ok ? '' : ` You need ${need}.`}`, album, 'Back to my collection');
        };
        go();
      };
      if (c.set.topic) { const i = ts.findIndex(t => t.id === c.set.topic); if (i >= 0) return hatch(ts[i], i); } album();
    },
  });
})(TT);
