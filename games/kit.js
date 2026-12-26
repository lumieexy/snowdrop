// Games page: the list of games, the menus and the parts they share. Each game file calls G.add({...}).
const G = {};
(T => {
  const { esc, rint, pick, shuffle } = T;
  G.LV = ['P1–P2', 'P3–P4', 'P5–P6', 'Sec 1–2', 'Sec 3–4', 'JC'];
  G.list = [];
  G.add = g => G.list.push(g);
  // Lesson text to HTML: escapes first, then bold, small numbers and new lines.
  const txt = G.txt = s => T.fmt(String(s)).replace(/\n/g, '<br>');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  G.calm = () => calm.matches;

  // ---- Sounds, made in the browser ----
  let ac, mute = T.store.get('gmute', false);
  const tone = (f, t, d, type = 'triangle', v = .12) => {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(v, ac.currentTime + t); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + t + d);
    o.connect(g).connect(ac.destination); o.start(ac.currentTime + t); o.stop(ac.currentTime + t + d);
  };
  const SOUND = { good: [[660, 0, .12], [990, .09, .18]], bad: [[200, 0, .22, 'sawtooth', .06]], tap: [[440, 0, .05]], win: [[523, 0, .15], [659, .13, .15], [784, .26, .15], [1047, .39, .35]], lose: [[330, 0, .2], [262, .18, .35]] };
  G.sfx = n => { if (mute) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); for (const x of SOUND[n]) tone(...x); } catch { /* no sound is fine */ } };

  // ---- Lesson questions ----
  const ask = async (name, args) => {
    const r = await fetch('/api/fn', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ calls: [{ name, args }] }) });
    const one = r.ok ? (await r.json()).results[0] : {};
    if (!('value' in one)) throw new Error('Query failed');
    return one.value;
  };
  let courses; const topicsOf = {};
  const getCourses = async () => courses || (courses = await ask('games:courses', {}));
  const getTopics = async k => topicsOf[k] || (topicsOf[k] = await ask('games:topics', { courseKey: k }));
  G.pack = (set, count, more = {}) => ask('games:pack', { courseKey: set.course, ...(set.topic ? { topicId: set.topic } : {}), ...(set.diff ? { diff: set.diff } : {}), count, seed: Math.random(), ...more });

  // A small friendly creature. The same seed always draws the same one.
  G.creature = (seed, mood = 'ok') => {
    let h = 7; for (const c of String(seed)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const n = (k, m) => (h >>> k) % m, hue = n(0, 360), c = `hsl(${hue} 62% 58%)`, d = `hsl(${hue} 55% 38%)`, l = `hsl(${(hue + 50) % 360} 85% 82%)`;
    const body = ['M20 92C8 50 28 18 60 18s52 32 40 74c-4 14-76 14-80 0z', 'M18 88V54a42 42 0 0184 0v34l-14 12-14-10-14 10-14-10-14 10z', 'M60 16c30 0 46 20 44 44s-16 42-44 42-42-18-44-42S30 16 60 16z', 'M24 98c-10-30-4-70 36-76 40 6 46 46 36 76z'][n(3, 4)];
    const top = [`<path d="M36 28L24 6l22 12zM84 28L96 6 74 18z" fill="${d}"/>`, `<path d="M60 20V6" stroke="${d}" stroke-width="5"/><circle cx="60" cy="6" r="6" fill="${l}"/>`, `<circle cx="32" cy="24" r="12" fill="${d}"/><circle cx="88" cy="24" r="12" fill="${d}"/>`, `<path d="M44 20l6-14 10 12 10-12 6 14z" fill="${d}"/>`][n(6, 4)];
    const eye = (x, r) => mood === 'out' ? `<path d="M${x - 6} 48l12 12m0-12l-12 12" stroke="#14161f" stroke-width="4" stroke-linecap="round"/>` : `<circle cx="${x}" cy="54" r="${r}" fill="#fff"/><circle cx="${x + 2}" cy="55" r="${r / 2}" fill="#14161f"/>`;
    const eyes = n(9, 3) === 0 ? eye(60, 15) : n(9, 3) === 1 ? eye(44, 11) + eye(76, 11) : eye(38, 8) + eye(60, 10) + eye(82, 8);
    const mouth = mood === 'out' ? '<path d="M46 84q14-10 28 0" fill="none" stroke="#14161f" stroke-width="4" stroke-linecap="round"/>' : ['<path d="M42 76q18 16 36 0z" fill="#14161f"/><path d="M50 78l4 6 4-5zM62 79l4 5 4-6z" fill="#fff"/>', '<path d="M46 78q14 12 28 0" fill="none" stroke="#14161f" stroke-width="4" stroke-linecap="round"/>', '<ellipse cx="60" cy="80" rx="10" ry="7" fill="#14161f"/>'][n(12, 3)];
    return `<svg viewBox="0 0 120 112" class="g-creature" aria-hidden="true">${top}<path d="${body}" fill="${c}"/><ellipse cx="60" cy="88" rx="24" ry="9" fill="${l}" opacity=".55"/>${eyes}${mouth}</svg>`;
  };

  // ---- Everything a game gets while it runs ----
  let run = null;
  const context = (g, el, opt) => {
    const stops = new Set(), miss = [];
    const ctx = {
      g, el, ...opt, on: true, score: 0,
      stop() { ctx.on = false; for (const f of stops) f(); stops.clear(); },
      after(ms, f) { const t = setTimeout(() => { stops.delete(off); if (ctx.on) f(); }, ms), off = () => clearTimeout(t); stops.add(off); return off; },
      every(ms, f) { const t = setInterval(() => ctx.on && f(), ms), off = () => { clearInterval(t); stops.delete(off); }; stops.add(off); return off; },
      frame(f) { let last = performance.now(), id, live = true; const go = t => { if (!live || !ctx.on) return; const dt = Math.min(.05, (t - last) / 1000); last = t; f(dt); id = requestAnimationFrame(go); }; id = requestAnimationFrame(go); const off = () => { live = false; cancelAnimationFrame(id); stops.delete(off); }; stops.add(off); return off; },
      listen(t, e, f) { t.addEventListener(e, f); stops.add(() => t.removeEventListener(e, f)); },
      $: s => el.querySelector(s), $$: s => [...el.querySelectorAll(s)],
      hud(o) { el.querySelector('.g-hud').innerHTML = Object.entries(o).map(([k, v]) => `<span><small>${esc(k)}</small> <b>${k === 'Hearts' ? '♥'.repeat(Math.max(0, v)) + '<i>' + '♥'.repeat(Math.max(0, (ctx.maxLives || 3) - v)) + '</i>' : esc(v)}</b></span>`).join(''); },
      stage(html) { const s = el.querySelector('.g-stage'); s.innerHTML = html; return s; },
      say(html, kind = '') { const s = el.querySelector('.g-say'); s.className = 'g-say ' + kind; s.innerHTML = html; },
      miss(q, a, why) { if (miss.length < 20 && !miss.some(m => m.q === q)) miss.push({ q, a, why }); },
      // One question with tap choices. now(right) fires at once for the animation; cb(right) when it is time to move on.
      ask(host, q, cb, { now, title } = {}) {
        host.innerHTML = `<div class="g-q" tabindex="-1">${title ? `<small>${esc(title)}</small>` : ''}<div class="g-qt">${txt(q.q)}</div>${q.svg ? `<img class="g-pic" alt="Picture for this question" src="data:image/svg+xml,${encodeURIComponent(q.svg.includes('xmlns=') ? q.svg : q.svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'))}">` : ''}
          <div class="g-as">${q.answers.map((a, i) => `<button type="button" data-i="${i}"><b>${'ABCDEF'[i]}</b><span>${txt(a)}</span></button>`).join('')}</div><div class="g-why" aria-live="polite"></div></div>`;
        const bs = [...host.querySelectorAll('.g-as button')]; let over = false;
        const choose = i => {
          if (over || !ctx.on || !bs[i]) return; over = true;
          const right = i === q.correct; G.sfx(right ? 'good' : 'bad');
          bs.forEach((b, j) => { b.disabled = true; if (j === q.correct) b.classList.add('right'); else if (j === i) b.classList.add('wrong'); });
          if (!right) ctx.miss(q.q, q.answers[q.correct], q.why);
          now?.(right, i);
          if (right) return ctx.after(800, () => cb(true, i));
          ctx.next(host.querySelector('.g-why'), `<b>Not quite.</b> The answer is ${'ABCDEF'[q.correct]}.${q.why ? ' ' + txt(q.why) : ''}`, () => cb(false, i));
        };
        bs.forEach((b, i) => b.onclick = () => choose(i));
        ctx.key = e => { const i = '1234'.indexOf(e.key) >= 0 ? '1234'.indexOf(e.key) : 'abcd'.indexOf(e.key.toLowerCase()); if (i >= 0) choose(i); };
      },
      // A message with a button to go on.
      next(host, html, cb, label = 'Next') { host.innerHTML = `<p>${html}</p><button type="button" class="pri g-next">${esc(label)}</button>`; const b = host.querySelector('.g-next'); b.onclick = () => { b.disabled = true; cb(); }; b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' }); },
      // Type a number and check it.
      number(host, label, cb, unit = '') {
        host.innerHTML = `<form class="g-num"><label>${label}<span class="row"><input inputmode="decimal" autocomplete="off" aria-label="Your answer">${unit ? `<b>${esc(unit)}</b>` : ''}<button class="pri">Check</button></span></label></form>`;
        const f = host.querySelector('form'), i = f.querySelector('input');
        f.onsubmit = e => { e.preventDefault(); const s = i.value.replace(/[\s,$°]/g, '').replace('−', '-'); if (s === '' || !Number.isFinite(+s)) { i.value = ''; i.placeholder = 'Type a number'; return; } cb(+s, i); };
        if (matchMedia('(pointer:fine)').matches) i.focus({ preventScroll: true });
      },
      // Rounds with hearts. show(item, done, host) draws one; done(right, {q, a, why}) marks it.
      rounds({ items, lives = 3, show, name = 'Round' }) {
        ctx.maxLives = lives; let i = -1, left = lives, streak = 0;
        const step = () => {
          i++;
          if (left <= 0 || i >= items.length) return ctx.end({ win: left > 0, title: left > 0 ? pick(['Well done!', 'You did it!', 'Great work!']) : 'Out of hearts', score: ctx.score, max: items.length });
          ctx.hud({ [name]: `${i + 1} of ${items.length}`, Score: ctx.score, Hearts: left }); ctx.say('');
          let once = false;
          show(items[i], (right, m = {}) => {
            if (once || !ctx.on) return; once = true; G.sfx(right ? 'good' : 'bad');
            let back = ''; if (right) { ctx.score++; streak++; if (streak % 4 === 0 && left < lives) { left++; back = ' You win a heart back!'; } } else { left--; streak = 0; if (m.q) ctx.miss(m.q, m.a, m.why); }
            ctx.hud({ [name]: `${i + 1} of ${items.length}`, Score: ctx.score, Hearts: left });
            const s = ctx.$('.g-say'); s.className = 'g-say ' + (right ? 'good' : 'bad');
            const msg = right ? `<b>${streak > 2 ? streak + ' in a row!' : 'Correct!'}${back}</b> ${m.why ? txt(m.why) : ''}` : `<b>Not quite.</b> ${m.a !== undefined ? 'Answer: ' + txt(m.a) + '. ' : ''}${m.why ? txt(m.why) : ''}`;
            ctx.next(s, msg, step);
          }, ctx.$('.g-stage'));
        };
        step();
      },
      end({ win, title, score, max, extra = '' }) {
        if (!ctx.on) return; ctx.stop(); ctx.key = null; G.sfx(win ? 'win' : 'lose');
        const stars = max ? (score >= max * .9 ? 3 : score >= max * .6 ? 2 : score > 0 ? 1 : 0) : win ? 3 : 1;
        const up = !g.any && stars > 1 ? g.lv[g.lv.indexOf(opt.lv) + 1] : undefined; G.done(g.id);
        const all = T.store.get('gstars', {}), was = T.own(all, g.id) || 0; if (stars > was) T.store.set('gstars', { ...all, [g.id]: stars });
        el.innerHTML = `<div class="g-end"><div class="g-stars" role="img" aria-label="${stars} of 3 stars">${[1, 2, 3].map(n => `<svg viewBox="0 0 24 24" class="${n <= stars ? 'on' : ''}" style="--n:${n}"><path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.1L12 18l-6.3 3.4L7 14.300l-5.200-5 7.100-.9z"/></svg>`).join('')}</div>
          <h2 tabindex="-1">${esc(title)}</h2>${max ? `<p class="g-score">Score: <b>${score}</b> out of ${max}</p>` : ''}${extra}
          ${up !== undefined ? `<p><b>${stars === 3 ? 'That was easy for you.' : 'Good going.'} Ready for something harder?</b></p>` : ''}<div class="row g-mid">${up !== undefined ? `<button type="button" class="pri lg" data-up>Try ${G.LV[up]}</button>` : ''}<button type="button" class="${up !== undefined ? '' : 'pri '}lg" data-again>Play again</button><button type="button" class="lg" data-set>Change settings</button><a class="btn lg" href="#">All games</a></div>
          ${miss.length ? `<section class="g-miss"><h3>Look at these again</h3>${miss.map(m => `<div><p>${txt(m.q)}</p>${m.a === undefined ? '' : `<p><b>Answer: ${txt(m.a)}</b></p>`}${m.why ? `<p>${txt(m.why)}</p>` : ''}</div>`).join('')}</section>` : ''}</div>`;
        el.querySelector('[data-again]').onclick = () => start(g, opt); el.querySelector('[data-set]').onclick = () => setup(g); if (up !== undefined) el.querySelector('[data-up]').onclick = () => { T.store.set('gset', { ...T.store.get('gset', {}), lv: up }); start(g, { ...opt, lv: up, k: g.lv.indexOf(up) }); };
        el.querySelector('h2').focus({ preventScroll: true }); scrollTo({ top: 0 });
      },
    };
    return ctx;
  };
  // Never runs out: fetches more, and brings back a question that was missed.
  const feeder = async set => {
    let q = await G.pack(set, 30); if (!q.length) throw new Error('none');
    if (!set.diff) { const by = d => q.filter(x => x.diff === d); q = [...by(0).slice(0, 2), ...by(1).slice(0, 5), ...by(2), ...by(1).slice(5), ...by(0).slice(2)]; } // gets harder
    let left = q.slice(); const again = [];
    return { get size() { return q.length; }, all: () => q.slice(), next() { if (!left.length) left = shuffle(q); if (again.length && again[0].in-- <= 0) return again.shift().q; return left.shift(); }, retry(x) { again.push({ q: x, in: 3 }); } };
  };

  // ---- Shared small games ----
  // Memory pairs. pairs: [[a, b], ...]
  G.pairs = (ctx, pairs, cls = '') => {
    const cards = shuffle(pairs.flatMap(([a, b], i) => [{ i, t: a, s: 0 }, { i, t: b, s: 1 }])); let open = [], found = 0, turns = 0;
    ctx.stage(`<p>Turn over two cards. Find the ones that match.</p><div class="g-cards ${cls}">${cards.map((c, n) => `<button type="button" data-n="${n}" aria-label="Card ${n + 1}, face down"><span>${txt(c.t)}</span></button>`).join('')}</div>`);
    const hud = () => ctx.hud({ Pairs: `${found} of ${pairs.length}`, Turns: turns }); hud();
    const bs = ctx.$$('.g-cards button'), face = (n, up) => { bs[n].classList.toggle('up', up); bs[n].setAttribute('aria-label', up ? cards[n].t : `Card ${n + 1}, face down`); };
    bs.forEach((b, n) => b.onclick = () => {
      if (open.length === 2 || open.includes(n) || b.classList.contains('done')) return;
      G.sfx('tap'); face(n, true); open.push(n); if (open.length < 2) return;
      turns++; const [x, y] = open, ok = cards[x].i === cards[y].i;
      if (ok) { found++; G.sfx('good'); for (const k of open) bs[k].classList.add('done'); open = []; ctx.say(`<b>${txt(pairs[cards[x].i][0])}</b> matches ${txt(pairs[cards[x].i][1])}`, 'good'); }
      else ctx.after(1100, () => { face(x, false); face(y, false); open = []; });
      hud();
      if (found === pairs.length) ctx.after(900, () => { const par = Math.ceil(pairs.length * 1.7), s = Math.max(1, pairs.length - Math.max(0, turns - par)); ctx.end({ win: true, title: `All found in ${turns} turns`, score: s, max: pairs.length }); });
    });
  };
  // Put it in the right group. bins: names; items: [text, bin index, why]
  G.sorter = (ctx, { items, bins, cls = '', ask = 'Where does this go?' }) => ctx.rounds({
    items, name: 'Item', show([t, b, why, own], done) {
      const names = own || bins;
      ctx.stage(`<p>${esc(ask)}</p><div class="g-belt ${cls}"><div class="g-item">${txt(t)}</div></div><div class="g-bins">${names.map((n, i) => `<button type="button" data-b="${i}">${txt(n)}</button>`).join('')}</div>`);
      ctx.$$('[data-b]').forEach(x => x.onclick = () => { ctx.$$('[data-b]').forEach(y => y.disabled = true); x.classList.add(+x.dataset.b === b ? 'right' : 'wrong'); ctx.$$('[data-b]')[b].classList.add('right'); done(+x.dataset.b === b, { q: `${ask} ${t}`, a: names[b], why }); });
    },
  });
  // Tap the tiles in order. want: right order; also: other right orders; extra: tiles that do not belong
  G.order = (ctx, { want, also = [], extra = [], clue, cls = '', join = ' ' }, done, why) => {
    let got = []; const tiles = shuffle([...want, ...extra]);
    ctx.stage(`<p class="g-clue">${txt(clue)}</p><div class="g-train ${cls}" aria-live="polite"></div><div class="g-tiles ${cls}">${tiles.map((t, i) => `<button type="button" data-i="${i}">${txt(t)}</button>`).join('')}</div><div class="row g-mid"><button type="button" data-undo>Undo</button><button type="button" class="pri" data-go disabled>Check</button></div>`);
    const draw = () => { ctx.$('.g-train').innerHTML = want.map((_, i) => `<span class="${got[i] === undefined ? '' : 'on'}">${got[i] === undefined ? i + 1 : txt(tiles[got[i]])}</span>`).join(''); ctx.$$('[data-i]').forEach((b, i) => b.disabled = got.includes(i)); ctx.$('[data-go]').disabled = got.length < want.length; };
    ctx.$$('[data-i]').forEach((b, i) => b.onclick = () => { if (got.length < want.length) { got.push(i); G.sfx('tap'); draw(); } });
    ctx.$('[data-undo]').onclick = () => { got.pop(); draw(); };
    ctx.$('[data-go]').onclick = () => { const mine = got.map(i => tiles[i]).join('|'), ok = [want, ...also].some(w => w.join('|') === mine); ctx.$$('button').forEach(b => b.disabled = true); done(ok, { q: clue, a: want.join(join), why }); };
    draw();
  };
  // Two players: names from the setup screen, or the computer as the second one.
  G.names = ctx => ctx.versus === 'friend' ? ['Player 1', 'Player 2'] : ['You', 'Computer'];

  // ---- Screens ----
  const root = () => document.getElementById('play');
  const span = g => g.lv.length === 6 ? 'P1 to JC' : G.LV[g.lv[0]].split('–')[0] + ' to ' + G.LV[g.lv.at(-1)].split('–').at(-1).replace(/^(\d)/, 'Sec $1');
  const meta = g => `${esc(g.subject)} · ${span(g)}${g.two ? ' · 1–2 players' : ''}`;
  const sj = g => g.any ? 'Other' : g.subject.split(', ')[0];
  const icon = g => `<span class="ic"><svg viewBox="0 0 36 36" aria-hidden="true">${T.icons[g.id]}</svg></span>`;
  // The same bar as a tool in the toolbox.
  const head = g => `<div class="toolhead"><h1>${esc(g.name)}</h1><span class="meta">${meta(g)}</span>${document.fullscreenEnabled ? '<button type="button" id="gfs"></button>' : ''}<button type="button" id="gsound">Sound: ${mute ? 'off' : 'on'}</button><a class="btn" href="#">All games</a></div>`;
  const full = () => { const b = document.getElementById('gfs'); if (b) b.textContent = document.fullscreenElement ? 'Exit classroom mode' : 'Classroom mode'; };
  const sound = () => { full(); const f = document.getElementById('gfs'); if (f) f.onclick = () => document.fullscreenElement ? document.exitFullscreen() : root().requestFullscreen().catch(() => { }); document.getElementById('gsound').onclick = e => { mute = !mute; T.store.set('gmute', mute); e.target.textContent = 'Sound: ' + (mute ? 'off' : 'on'); G.sfx('tap'); }; };
  const leave = () => { run?.stop(); run = null; };

  const start = async (g, opt) => {
    leave(); const r = root();
    r.innerHTML = head(g) + '<div class="g-game tt-host"><div class="g-hud"></div><div class="g-say" aria-live="polite"></div><div class="g-stage"><p>Getting the questions…</p></div></div>'; sound();
    const ctx = run = context(g, r.querySelector('.g-game'), opt);
    if (g.any) {
      try { ctx.qs = await feeder(opt.set); }
      catch { if (run === ctx && ctx.on) ctx.next(ctx.$('.g-stage'), 'The questions did not load. Check your internet, then try again.', () => start(g, opt), 'Try again'); return; }
      if (run !== ctx || !ctx.on) return;
    }
    scrollTo({ top: 0 }); g.play(ctx);
  };

  const options = (list, sel) => list.map(([v, t]) => `<option value="${esc(v)}"${v === sel ? ' selected' : ''}>${esc(t)}</option>`).join('');
  const setup = async g => {
    leave(); const r = root(), last = T.store.get('gset', {}), lvls = g.lv.map(i => G.LV[i]), ok = () => location.hash === '#' + g.id && r.querySelector('.g-setup');
    const levelNow = g.lv.includes(last.lv) ? last.lv : g.lv[0];
    r.innerHTML = head(g) + `<div class="g-setup tt-host"><div class="toolcard play" data-sj="${sj(g)}">${icon(g)}</div><div><p class="lead">${esc(g.blurb)}</p><p><b>How to play:</b> ${esc(g.how)}</p>
      ${g.any ? `<div class="g-pick"><label>Level<select id="gl" disabled><option>Loading…</option></select></label><label>Subject<select id="gc" disabled></select></label><label>Topic<select id="gt" disabled></select></label><label>Difficulty<select id="gd">${options([['', 'Gets harder as you play'], ['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard']], last.diff || '')}</select></label></div><p class="note" id="gn" aria-live="polite"></p>`
        : `<fieldset class="g-chips"><legend>Level</legend>${g.lv.map((i, k) => `<label><input type="radio" name="glv" value="${i}"${i === levelNow ? ' checked' : ''}><span>${lvls[k]}</span></label>`).join('')}</fieldset>`}
      ${g.two ? `<fieldset class="g-chips"><legend>Play against</legend><label><input type="radio" name="gv" value="computer"${last.versus !== 'friend' ? ' checked' : ''}><span>The computer</span></label><label><input type="radio" name="gv" value="friend"${last.versus === 'friend' ? ' checked' : ''}><span>A friend or teacher on this screen</span></label></fieldset>` : ''}
      <button type="button" class="pri lg" id="go"${g.any ? ' disabled' : ''}>Start</button></div></div>`; sound();
    const $ = i => document.getElementById(i), go = $('go');
    const versus = () => r.querySelector('[name=gv]:checked')?.value;
    go.onclick = () => {
      const o = { versus: versus() };
      if (g.any) { const c = $('gc'), t = $('gt'); o.set = { course: c.value, topic: t.value, diff: $('gd').value, name: c.selectedOptions[0].text, topicName: t.selectedOptions[0].text }; T.store.set('gset', { ...T.store.get('gset', {}), level: $('gl').value, course: c.value, topic: t.value, diff: $('gd').value, ...(g.two ? { versus: o.versus } : {}) }); }
      else { o.lv = +r.querySelector('[name=glv]:checked').value; o.k = g.lv.indexOf(o.lv); T.store.set('gset', { ...T.store.get('gset', {}), lv: o.lv, ...(g.two ? { versus: o.versus } : {}) }); }
      start(g, o);
    };
    if (!g.any) return;
    try {
      const cs = await getCourses(); if (!ok()) return;
      const levels = [...new Set(cs.map(c => c.level))].sort((a, b) => rank(a) - rank(b));
      const gl = $('gl'), gc = $('gc'), gt = $('gt');
      const band = [/^P[12]$/, /^P[34]$/, /^P[56]$/, /^Sec [12]$/, /^Sec [34]$/, /^JC/][T.store.get('gfl', '') || -1]; // the level picked on the menu
      gl.innerHTML = options(levels.map(l => [l, l]), levels.includes(last.level) && (!band || band.test(last.level)) ? last.level : (band && levels.find(l => band.test(l))) || 'P5');
      const fillTopics = async sel => {
        go.disabled = gt.disabled = true; const k = gc.value; $('gn').textContent = '';
        try { const ts = await getTopics(k); if (!ok() || gc.value !== k) return; const n = ts.reduce((s, t) => s + t.n, 0); gt.innerHTML = options([['', 'All topics'], ...ts.map(t => [t.id, t.title])], sel); gt.disabled = go.disabled = n === 0; $('gn').textContent = n ? '' : 'This one has no tap questions yet. Please pick another subject.'; }
        catch { if (ok()) $('gn').textContent = 'The topics did not load. Check your internet, then pick the subject again.'; }
      };
      const fillCourses = (sel, t) => { const xs = cs.filter(c => c.level === gl.value); gc.innerHTML = options(xs.map(c => [c.key, c.name]), xs.some(c => c.key === sel) ? sel : xs.find(c => /math/i.test(c.name))?.key); gc.disabled = false; return fillTopics(t); };
      gl.onchange = () => fillCourses(); gc.onchange = () => fillTopics(); gl.disabled = false; fillCourses(last.course, last.topic);
    } catch { if (ok()) { $('gn').innerHTML = 'The lesson list did not load. Check your internet. The subject games still work without it. <button type="button" id="gre">Try again</button>'; $('gre').onclick = () => setup(g); } }
  };
  const rank = l => { const m = l.match(/^(P|Sec|JC) ?(\d)/); return m ? { P: 0, Sec: 10, JC: 20 }[m[1]] + +m[2] + (/and/.test(l) ? .5 : 0) : 99; };

  const SUB = ['All', 'Any subject', 'English', 'Chinese', 'Maths', 'Science', 'Geography', 'Computing'];
  let fs = 'All', fl = T.store.get('gfl', '');
  // Three games a day, the same for everyone at that level. A day counts once one of them is finished.
  const day = () => Math.floor((Date.now() + 288e5) / 864e5), atLevel = () => G.list.filter(g => fl === '' || g.lv.includes(+fl));
  const todays = () => { let s = day() * 7919 + 13; const pool = atLevel(), out = []; while (out.length < 3) { s = (s * 1103515245 + 12345) % 2147483648; const g = pool[Math.floor(s / 2147483648 * pool.length)]; if (!out.includes(g) && !out.some(x => x.subject === g.subject)) out.push(g); } return out; };
  G.done = id => { const d = T.store.get('gday', { day: 0, streak: 0, ids: [] }), n = day(); T.store.set('gday', d.day === n ? { ...d, ids: [...new Set([...d.ids, id])] } : { day: n, streak: d.day === n - 1 ? d.streak + 1 : 1, ids: [id] }); };
  const RANK = [[0, 'Beginner'], [10, 'Explorer'], [30, 'Challenger'], [60, 'Expert'], [100, 'Champion'], [150, 'Legend']];
  const today = stars => {
    const d = T.store.get('gday', { day: 0, streak: 0, ids: [] }), done = d.day === day() ? d.ids : [], total = Object.values(stars).reduce((a, b) => a + b, 0), r = RANK.findLastIndex(x => total >= x[0]), next = RANK[r + 1];
    document.getElementById('gtoday').innerHTML = `<div class="g-me2"><b>${RANK[r][1]}</b><span>${total} star${total === 1 ? '' : 's'}${next ? `, ${next[0] - total} more to reach ${next[1]}` : ''}</span><progress max="${next ? next[0] - RANK[r][0] : 1}" value="${next ? total - RANK[r][0] : 1}" aria-label="Stars towards the next rank"></progress><span>${d.day >= day() - 1 && d.streak ? `${d.streak} day${d.streak === 1 ? '' : 's'} in a row` : 'Play one game to start a daily streak'}</span></div><h2>Today’s three games</h2><div class="g-three">${todays().map(g => `<a class="toolcard" data-sj="${sj(g)}" href="#${g.id}">${icon(g)}<span><b>${esc(g.name)}</b><span class="meta">${done.includes(g.id) ? 'Done today ✓' : esc(g.subject)}</span></span></a>`).join('')}<button type="button" id="gany">Surprise me</button></div>`;
    document.getElementById('gany').onclick = () => { location.hash = pick(atLevel()).id; };
  };
  // As in the toolbox: an icon plays for 4 seconds when its card comes on screen. Hover and focus also play it.
  const cardIO = new IntersectionObserver(es => es.forEach(e => { const c = e.target; clearTimeout(c._t); c.classList.toggle('play', e.isIntersecting); if (e.isIntersecting) c._t = setTimeout(() => c.classList.remove('play'), 4000); }), { threshold: .6 });
  const grid = () => {
    const word = document.getElementById('gs').value.trim().toLowerCase(), stars = T.store.get('gstars', {}); today(stars);
    const fits = (g, s, l) => (s === 'All' || g.subject.split(', ').includes(s)) && (l === '' || g.lv.includes(+l)) && word.split(/\s+/).every(w => `${g.name} ${g.blurb} ${g.how} ${g.subject}`.toLowerCase().includes(w));
    const xs = G.list.filter(g => fits(g, fs, fl)), chip = (v, label, on, n) => `<button type="button" data-v="${v}" aria-pressed="${on}"${n || on ? '' : ' disabled'}>${label} <small>${n}</small></button>`, at = document.activeElement?.closest?.('.filters'), was = at && document.activeElement.dataset.v;
    document.getElementById('glf').innerHTML = '<b>Level</b>' + [['', 'All levels'], ...G.LV.map((l, i) => [String(i), l])].map(([v, t]) => chip(v, t, v === fl, G.list.filter(g => fits(g, fs, v)).length)).join('');
    document.getElementById('gf').innerHTML = '<b>Subject</b>' + SUB.map(s => chip(s, s === 'All' ? 'All subjects' : s === 'Chinese' ? 'Chinese 华文' : s, s === fs, G.list.filter(g => fits(g, s, fl)).length)).join('');
    if (at) document.getElementById(at.id).querySelector(`[data-v="${was}"]`)?.focus();
    document.getElementById('gcount').textContent = xs.length === G.list.length ? `${xs.length} games` : `${xs.length} of ${G.list.length} games`;
    document.getElementById('gg').innerHTML = xs.map(g => { const n = T.own(stars, g.id) || 0; return `<a class="toolcard" data-sj="${sj(g)}" href="#${g.id}">${icon(g)}<b>${esc(g.name)}</b><span class="meta">${meta(g)}</span><span>${esc(g.blurb)}</span>${n ? `<em aria-label="Best: ${n} of 3 stars">${'★'.repeat(n)}${'☆'.repeat(3 - n)}</em>` : ''}</a>`; }).join('') || '<p class="note">No game matches. Try another word, level or subject.</p>';
    cardIO.disconnect(); for (const c of document.querySelectorAll('#hub .toolcard')) cardIO.observe(c);
  };
  const route = () => {
    leave(); const g = G.list.find(x => '#' + x.id === location.hash); document.getElementById('hub').hidden = !!g; root().hidden = !g;
    if (g) setup(g); else { if (document.fullscreenElement) document.exitFullscreen(); grid(); }
    document.title = (g ? g.name + ' | ' : '') + 'Games | Snowdrop Learning'; scrollTo({ top: 0 });
  };
  G.boot = () => {
    document.getElementById('gf').onclick = e => { const b = e.target.closest('button'); if (!b) return; fs = b.dataset.v; grid(); };
    document.getElementById('glf').onclick = e => { const b = e.target.closest('button'); if (!b) return; fl = b.dataset.v; T.store.set('gfl', fl); if (fl !== '') T.store.set('gset', { ...T.store.get('gset', {}), lv: +fl }); grid(); };
    document.getElementById('gs').oninput = grid;
    document.addEventListener('keydown', e => { if (run?.on && run.key && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) run.key(e); });
    document.addEventListener('fullscreenchange', full); addEventListener('hashchange', route); route();
    if (location.hostname === 'snowdrop-learning.netlify.app' && !sessionStorage.getItem('visit:games')) { sessionStorage.setItem('visit:games', '1'); navigator.sendBeacon('/api/hit', new Blob(['games'], { type: 'text/plain' })); }
  };
  G.run = () => run; // for the checks
})(TT);
