(TT => {
  // Stages in order: [icon, name, note]. The last stage leads back to the first.
  TT.lcCycles = {
    butterfly: { name: 'Butterfly', kind: 4, stages: [['egg', 'Egg', 'Laid on the leaves the caterpillar will eat.'], ['larva', 'Caterpillar (larva)', 'Eats leaves and grows fast, moulting its skin several times.'], ['pupa', 'Pupa (chrysalis)', 'Does not eat or move much; its body is changing inside.'], ['butterfly', 'Adult butterfly', 'Has wings, mates and lays eggs.']] },
    mosquito: { name: 'Mosquito', kind: 4, stages: [['egg', 'Egg', 'Laid on the surface of still water.'], ['wriggler', 'Larva', 'Lives in water and breathes air through a tube at the surface.'], ['pupa', 'Pupa', 'Also lives in water; does not feed.'], ['mosquito', 'Adult mosquito', 'Flies; the female bites to get blood for her eggs.']] },
    beetle: { name: 'Beetle', kind: 4, stages: [['egg', 'Egg', 'Laid in soil, wood or on plants.'], ['grub', 'Larva (grub)', 'Feeds and grows.'], ['pupa', 'Pupa', 'Changes into the adult.'], ['beetle', 'Adult beetle', 'Has hard wing cases.']] },
    cockroach: { name: 'Cockroach', kind: 3, stages: [['eggcase', 'Egg (in an egg case)', 'Many eggs are protected inside one egg case.'], ['nymph', 'Nymph', 'Looks like a small adult without wings; moults as it grows.'], ['cockroach', 'Adult cockroach', 'Has wings and can reproduce.']] },
    frog: { name: 'Frog', kind: 4, stages: [['spawn', 'Eggs (frogspawn)', 'Laid in water, covered in jelly.'], ['tadpole', 'Tadpole', 'Lives in water, breathes with gills and swims with a tail.'], ['froglet', 'Young frog (froglet)', 'Has grown legs and lungs; the tail is shrinking.'], ['frog', 'Adult frog', 'Has no tail; lives on land and in water and breathes with lungs.']] },
    chicken: { name: 'Chicken', kind: 3, stages: [['hegg', 'Egg', 'The hen keeps it warm until it hatches, about 21 days.'], ['chick', 'Chick', 'Hatches covered in fluffy down and grows.'], ['hen', 'Adult chicken', 'Can lay eggs.']] },
    plant: { name: 'Flowering plant', kind: 0, stages: [['seed', 'Seed', 'Needs water, air and warmth to germinate.'], ['seedling', 'Germination (seedling)', 'The root grows down, then the shoot grows up.'], ['plant', 'Young plant', 'Makes food by photosynthesis and grows.'], ['flower', 'Adult plant with flowers', 'Flowers are pollinated so fruits can form.'], ['fruit', 'Fruit with seeds', 'The fruit protects the seeds and helps them disperse.']] },
  };
  // Order given as stage indices; returns which slots are right.
  TT.lcCheck = (id, order) => order.map((s, i) => s === i);
  TT.lcStages = id => TT.lcCycles[id].stages.length;


  // Challenge questions: makeQ(level 1–3, rng) → { q, opts, ans, why }. Medium is the original question.
  const pk = (a, rng) => a[Math.floor(rng() * a.length)];
  const chain = c => c.stages.map(s => s[1].toLowerCase()).join(' → ');
  // Content words of a stage name, plural s dropped: 'Caterpillar (larva)' → caterpillar, larva.
  const words = s => s.toLowerCase().match(/[a-z]+/g).filter(w => !['in', 'an', 'a', 'with'].includes(w)).map(w => w.replace(/s$/, ''));
  TT.lc = {
    easy: [
      rng => { const c = TT.lcCycles[pk(Object.keys(TT.lcCycles), rng)], i = Math.floor(rng() * c.stages.length), nx = c.stages[(i + 1) % c.stages.length][1];
        const w = c.stages.filter((s, j) => j !== (i + 1) % c.stages.length && j !== i).map(s => s[1]).slice(0, 2);
        return { q: `In the life cycle of a ${c.name.toLowerCase()}, which stage comes right after the ${c.stages[i][1].toLowerCase()}?`, opts: [nx, ...(w.length ? w : [c.stages[i][1]])], ans: nx, why: chain(c) }; },
      rng => { const k = pk(['frog', 'butterfly', 'chicken', 'cockroach'], rng), y = s => TT.lcCycles[s].stages[1][1];
        return { q: `What is the young of the ${TT.lcCycles[k].name.toLowerCase()} called?`, opts: ['frog', 'butterfly', 'chicken', 'cockroach'].map(y), ans: y(k), why: chain(TT.lcCycles[k]) }; }
    ],
    hard: [
      // Which animal has a pupa stage? Only one 4-stage insect among the choices; the frog is 4 stages but has no pupa.
      rng => { const k = pk(['butterfly', 'mosquito', 'beetle'], rng), o = [k, 'cockroach', 'chicken', 'frog'].map(x => TT.lcCycles[x].name);
        return { q: 'Which of these animals has a pupa stage in its life cycle?', opts: o, ans: o[0], why: `${chain(TT.lcCycles[k])}. The frog also has 4 stages, but none is a pupa; the cockroach and chicken have 3 stages` }; },
      // Missing stage. Wrong choices never share a first word with a stage of this cycle (so "Pupa (chrysalis)" is never a trap for the mosquito).
      rng => { const c = TT.lcCycles[pk(Object.keys(TT.lcCycles), rng)], i = Math.floor(rng() * c.stages.length), ans = c.stages[i][1];
        const mine = new Set(c.stages.flatMap(s => words(s[1]))), pool = [...new Set(Object.values(TT.lcCycles).flatMap(x => x.stages.map(s => s[1])))].filter(n => !words(n).some(w => mine.has(w)));
        const w = []; pool.map(n => [rng(), n]).sort((x, y) => x[0] - y[0]).forEach(([, n]) => { if (w.length < 3 && !w.some(y => words(y).some(v => words(n).includes(v)))) w.push(n); });
        return { q: `Fill in the missing stage in the life cycle of a ${c.name.toLowerCase()}: ${c.stages.map((s, j) => j === i ? '_____' : s[1].toLowerCase()).join(' → ')} (and back to the start).`, opts: [ans, ...w], ans, why: chain(c) }; },
      // Which stage matches a description?
      rng => { const k = pk(['butterfly', 'mosquito', 'cockroach', 'frog', 'plant'], rng), c = TT.lcCycles[k], i = Math.floor(rng() * c.stages.length);
        return { q: `${c.name}: which stage is this? "${c.stages[i][2]}"`, opts: c.stages.map(s => s[1]), ans: c.stages[i][1], why: chain(c) }; },
      // Apply it.
      rng => pk([
        { q: 'Clearing stagnant water stops mosquitoes from breeding. Which stages of the mosquito need the water?', opts: ['Egg, larva and pupa', 'Only the adult', 'Only the egg'], ans: 'Egg, larva and pupa', why: `${chain(TT.lcCycles.mosquito)}. Eggs are laid on still water and the larva and pupa live in it, so no water means no new adults` },
        { q: 'A young cockroach looks like a small adult. What is the main difference?', opts: ['The young (nymph) has no wings', 'The young lives in water', 'The young is a pupa'], ans: 'The young (nymph) has no wings', why: `${chain(TT.lcCycles.cockroach)}. The nymph moults as it grows and gets wings as an adult` },
        { q: 'A tadpole and an adult frog breathe in different ways. Which is correct?', opts: ['Tadpole: gills. Adult frog: lungs (and skin)', 'Tadpole: lungs. Adult frog: gills', 'Both use gills'], ans: 'Tadpole: gills. Adult frog: lungs (and skin)', why: `${chain(TT.lcCycles.frog)}. The tadpole lives in water; the froglet grows lungs before it moves onto land` },
        { q: 'Why does a caterpillar eat so much?', opts: ['It stores food to grow and to change during the pupa stage, when it does not eat', 'It needs food to lay eggs', 'It will become a tadpole'], ans: 'It stores food to grow and to change during the pupa stage, when it does not eat', why: chain(TT.lcCycles.butterfly) }
      ], rng)
    ],
    makeQ(lv, rng = Math.random, kind) {
      if (lv === 1) return pk(TT.lc.easy, rng)(rng);
      if (lv === 3) return TT.lc.hard[kind ?? Math.floor(rng() * TT.lc.hard.length)](rng);
      const c = TT.lcCycles[pk(['butterfly', 'mosquito', 'beetle', 'cockroach', 'frog', 'chicken'], rng)];
      return { q: `How many stages are there in the life cycle of a ${c.name.toLowerCase()}?`, opts: ['3 stages', '4 stages'], ans: c.kind + ' stages', why: chain(c) };
    },
    ok: (Q, a) => a === Q.ans
  };

  const I = {
    egg: '<g fill="#fff8d6" stroke="#14161f" stroke-width="2"><ellipse cx="28" cy="36" rx="7" ry="10"/><ellipse cx="44" cy="34" rx="7" ry="10"/><ellipse cx="58" cy="38" rx="7" ry="10"/></g>',
    hegg: '<ellipse cx="40" cy="32" rx="17" ry="22" fill="#f4e3c3" stroke="#14161f" stroke-width="2"/>',
    eggcase: '<rect x="18" y="24" width="44" height="18" rx="8" fill="#8a5a2b" stroke="#14161f" stroke-width="2"/><path d="M24 33 H56" stroke="#c49a6c" stroke-width="2" stroke-dasharray="3 3"/>',
    spawn: '<g fill="#d8eefc" stroke="#6aa8d8" stroke-width="1.5">' + [[22, 28], [36, 22], [50, 28], [30, 40], [44, 40], [58, 40], [38, 52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7"/><circle cx="${x}" cy="${y}" r="2.5" fill="#14161f"/>`).join('') + '</g>',
    larva: '<g fill="#7cc46a" stroke="#14161f" stroke-width="1.5">' + [14, 24, 34, 44, 54].map(x => `<circle cx="${x}" cy="36" r="7"/>`).join('') + '<circle cx="64" cy="33" r="8" fill="#4e9a3d"/></g>',
    wriggler: '<path d="M18 46 Q30 20 42 36 T66 24" fill="none" stroke="#14161f" stroke-width="5" stroke-linecap="round"/><path d="M16 50 l-6 4" stroke="#14161f" stroke-width="2"/><path d="M0 14 H80" stroke="#6aa8d8" stroke-width="2"/>',
    grub: '<path d="M54 22 A18 18 0 1 0 54 48" fill="none" stroke="#f1e4c8" stroke-width="13" stroke-linecap="round"/><path d="M54 22 A18 18 0 1 0 54 48" fill="none" stroke="#14161f" stroke-width="1" /><circle cx="56" cy="22" r="6" fill="#8a5a2b"/>',
    pupa: '<path d="M40 8 C56 20 54 48 40 58 C26 48 24 20 40 8 Z" fill="#a8b87a" stroke="#14161f" stroke-width="2"/><path d="M40 4 V10" stroke="#14161f" stroke-width="2"/>',
    butterfly: '<g stroke="#14161f" stroke-width="1.5"><path d="M40 30 C20 4 6 18 16 32 C6 46 24 54 40 34" fill="#ff9f40"/><path d="M40 30 C60 4 74 18 64 32 C74 46 56 54 40 34" fill="#ff9f40"/></g><rect x="38" y="18" width="4" height="30" rx="2" fill="#14161f"/>',
    mosquito: '<g stroke="#14161f" stroke-width="1.5" fill="none"><path d="M20 40 L60 30"/><path d="M30 38 l-8 14 M38 36 l-4 16 M46 34 l2 16"/><ellipse cx="42" cy="24" rx="14" ry="5" fill="#d8eefc" transform="rotate(-20 42 24)"/><path d="M60 30 l12 -2"/></g>',
    beetle: '<g stroke="#14161f" stroke-width="2"><path d="M22 22 l-8 -4 M22 36 h-10 M22 48 l-8 4 M58 22 l8 -4 M58 36 h10 M58 48 l8 4"/><ellipse cx="40" cy="36" rx="18" ry="22" fill="#2f6b3a"/><circle cx="40" cy="12" r="7" fill="#14161f"/><path d="M40 18 V58"/></g>',
    nymph: '<g stroke="#14161f" stroke-width="1.5"><path d="M30 30 l-10 -6 M30 38 l-12 4 M50 30 l10 -6 M50 38 l12 4 M36 16 l-6 -12 M44 16 l6 -12"/><ellipse cx="40" cy="34" rx="11" ry="16" fill="#c08a4e"/></g>',
    cockroach: '<g stroke="#14161f" stroke-width="1.5"><path d="M24 30 l-14 -8 M24 40 l-16 4 M26 50 l-12 8 M56 30 l14 -8 M56 40 l16 4 M54 50 l12 8 M34 10 l-10 -8 M46 10 l10 -8"/><ellipse cx="40" cy="36" rx="16" ry="24" fill="#7a4a22"/><path d="M40 16 V60"/></g>',
    tadpole: '<path d="M44 32 Q62 20 74 34 Q62 30 48 38" fill="#4a4a4a"/><circle cx="34" cy="34" r="12" fill="#4a4a4a"/><circle cx="29" cy="31" r="2" fill="#fff"/>',
    froglet: '<ellipse cx="38" cy="36" rx="16" ry="12" fill="#6bbf59" stroke="#14161f" stroke-width="1.5"/><path d="M54 38 Q66 40 72 34" stroke="#6bbf59" stroke-width="5" fill="none"/><path d="M26 46 l-8 8 M48 46 l6 8" stroke="#14161f" stroke-width="3"/><circle cx="30" cy="27" r="3" fill="#14161f"/>',
    frog: '<path d="M18 50 Q10 56 20 58 M62 50 Q70 56 60 58" stroke="#3f8f3a" stroke-width="6" fill="none"/><ellipse cx="40" cy="38" rx="22" ry="16" fill="#5bb04a" stroke="#14161f" stroke-width="1.5"/><circle cx="30" cy="24" r="6" fill="#5bb04a" stroke="#14161f"/><circle cx="50" cy="24" r="6" fill="#5bb04a" stroke="#14161f"/><circle cx="30" cy="24" r="2.5"/><circle cx="50" cy="24" r="2.5"/>',
    chick: '<circle cx="38" cy="40" r="15" fill="#ffd84a" stroke="#14161f" stroke-width="1.5"/><circle cx="50" cy="24" r="9" fill="#ffd84a" stroke="#14161f" stroke-width="1.5"/><path d="M58 24 l7 2 l-7 2z" fill="#f7901e"/><circle cx="52" cy="22" r="1.8"/>',
    hen: '<ellipse cx="36" cy="38" rx="22" ry="15" fill="#fff" stroke="#14161f" stroke-width="1.5"/><circle cx="56" cy="20" r="9" fill="#fff" stroke="#14161f" stroke-width="1.5"/><path d="M52 10 q4 -6 8 0" fill="#e4002b"/><path d="M64 20 l7 2 l-7 2z" fill="#f7901e"/><path d="M30 53 v7 M42 53 v7" stroke="#f7901e" stroke-width="3"/><path d="M14 34 l-8 -8 l2 14z" fill="#fff" stroke="#14161f"/>',
    seed: '<ellipse cx="40" cy="36" rx="16" ry="11" fill="#8a5a2b" stroke="#14161f" stroke-width="1.5"/><path d="M28 36 Q40 30 52 36" stroke="#c49a6c" fill="none"/>',
    seedling: '<path d="M0 44 H80" stroke="#8a5a2b" stroke-width="3"/><ellipse cx="40" cy="44" rx="9" ry="6" fill="#8a5a2b"/><path d="M40 48 Q38 56 42 60" stroke="#c49a6c" stroke-width="2" fill="none"/><path d="M40 40 V24" stroke="#4e9a3d" stroke-width="3"/><path d="M40 26 q-10 -8 -14 0 q8 4 14 0 q10 -8 14 0 q-8 4 -14 0" fill="#7cc46a"/>',
    plant: '<path d="M0 56 H80" stroke="#8a5a2b" stroke-width="3"/><path d="M40 56 V10" stroke="#4e9a3d" stroke-width="3"/>' + [[16, 1], [28, -1], [40, 1]].map(([y, d]) => `<ellipse cx="${40 + d * 11}" cy="${y}" rx="11" ry="5" fill="#7cc46a" transform="rotate(${d * -25} ${40 + d * 11} ${y})"/>`).join(''),
    flower: '<path d="M40 60 V22" stroke="#4e9a3d" stroke-width="3"/><ellipse cx="30" cy="44" rx="10" ry="4" fill="#7cc46a"/>' + [0, 72, 144, 216, 288].map(a => `<ellipse cx="40" cy="8" rx="6" ry="9" fill="#ff7ab0" transform="rotate(${a} 40 18)"/>`).join('') + '<circle cx="40" cy="18" r="5" fill="#ffcc29"/>',
    fruit: '<path d="M40 14 q2 -8 8 -10" stroke="#4e9a3d" stroke-width="3" fill="none"/><circle cx="40" cy="36" r="20" fill="#e4572e" stroke="#14161f" stroke-width="1.5"/><path d="M40 36 m-10 0 a10 6 0 1 0 20 0 a10 6 0 1 0 -20 0" fill="#ffe7c2"/><g fill="#14161f"><circle cx="34" cy="36" r="2"/><circle cx="40" cy="34" r="2"/><circle cx="46" cy="37" r="2"/></g>',
  };

  TT.tools.lifecycles = {
    name: 'Life cycles', subject: 'Science', level: 'P3–P4', blurb: 'Put the stages of butterfly, mosquito, frog, chicken, cockroach, beetle and plant life cycles in order.',
    mount(el) {
      let id = 'butterfly', slots = [], tray = [], sel = null, quiz = null;
      el.innerHTML = `<style>.lc-slots{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.lc-slot,.lc-card{width:128px;min-height:118px;border-radius:14px;border:2px dashed var(--line);padding:6px;text-align:center;font-weight:800;font-size:13px;line-height:1.2}
        .lc-card{border:2px solid var(--ink);background:var(--bg);cursor:grab;touch-action:none;user-select:none;display:block}.lc-card svg{width:100%;height:64px;display:block;background:#fff;border-radius:8px}
        .lc-slot.lc-ok{border:3px solid var(--ok)}.lc-slot.lc-no{border:3px solid var(--bad)}.lc-card.lc-sel{outline:4px solid var(--blue)}.lc-ar{font-size:24px;font-weight:800}.lc-tray{display:flex;flex-wrap:wrap;gap:8px;min-height:60px;margin-top:10px}</style>
      <div class="seg" role="group" aria-label="Living thing">${Object.entries(TT.lcCycles).map(([k, v]) => `<button data-o="${k}">${v.name}</button>`).join('')}</div>
      <p class="note">Drag each card into a box, or tap a card and then tap a box. The last stage leads back to the first.</p>
      <div class="lc-slots" id="lc-slots"></div><div class="lc-tray" id="lc-tray" aria-label="Cards to place"></div>
      <div class="row"><button class="pri" id="lc-chk">Check</button><button id="lc-mix">Shuffle and practise</button><button id="lc-show">Show the answer</button></div>
      <div class="split"><div class="panel"><p class="big" id="lc-big" aria-live="polite"></p><ul class="facts" id="lc-facts"></ul></div>
        <div class="panel"><div class="card"><b>Challenge</b><p id="lc-q">Press New question.</p><div class="row" id="lc-qo"></div><div class="row"><button class="pri" id="lc-new">New question</button>${TT.levelSel('lc')}</div><p id="lc-r" aria-live="polite"></p></div></div></div>`;
      const $ = id => el.querySelector('#' + id), C = () => TT.lcCycles[id];
      const card = i => { const [ic, nm] = C().stages[i]; return `<div class="lc-card${sel === i ? ' lc-sel' : ''}" data-c="${i}" tabindex="0" role="button" aria-label="${nm}"><svg viewBox="0 0 80 64" aria-hidden="true">${I[ic]}</svg>${nm}</div>`; };
      const info = (big, list) => { $('lc-big').textContent = big; $('lc-facts').innerHTML = list.map(s => `<li>${s}</li>`).join(''); };
      const kindText = () => C().kind === 4 ? (['butterfly', 'mosquito', 'beetle'].includes(id) ? 'a 4-stage life cycle: egg, larva, pupa, adult. The young look very different from the adult.' : 'a life cycle with 4 stages.')
        : C().kind === 3 ? (id === 'cockroach' ? 'a 3-stage life cycle: egg, nymph, adult. The nymph looks like a small adult without wings.' : 'a life cycle with 3 stages. The chick looks like a small adult.') : 'a life cycle that starts and ends with a seed.';
      const draw = (marks) => {
        el.querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-pressed', b.dataset.o === id));
        $('lc-slots').innerHTML = slots.map((s, i) => `<div class="lc-slot${marks ? (marks[i] ? ' lc-ok' : ' lc-no') : ''}" data-s="${i}">${s == null ? `<br>Stage ${i + 1}` : card(s)}</div>${i < slots.length - 1 ? '<span class="lc-ar">→</span>' : '<span class="lc-ar" title="back to stage 1">↺</span>'}`).join('');
        $('lc-tray').innerHTML = tray.map(card).join('');
      };
      const place = (c, s) => {
        tray = tray.filter(x => x !== c); slots = slots.map(x => x === c ? null : x);
        if (slots[s] != null) tray.push(slots[s]);
        slots[s] = c; sel = null; draw();
      };
      // One pointer handler for drag and tap.
      let drag = null;
      el.addEventListener('pointerdown', e => {
        const c = e.target.closest('.lc-card'); if (!c) { const s = e.target.closest('.lc-slot'); if (s && sel != null) place(sel, +s.dataset.s); return; }
        drag = { c: +c.dataset.c, n: c, x: e.clientX, y: e.clientY, moved: false }; c.setPointerCapture(e.pointerId);
      });
      el.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 6) drag.moved = true; drag.n.style.transform = `translate(${dx}px,${dy}px)`; drag.n.style.zIndex = 5; });
      el.addEventListener('pointerup', e => {
        if (!drag) return; const d = drag; drag = null; d.n.style.transform = '';
        const s = document.elementsFromPoint(e.clientX, e.clientY).map(n => n.closest && n.closest('.lc-slot')).find(Boolean);
        if (d.moved && s) place(d.c, +s.dataset.s);
        else if (!d.moved) { const inSlot = slots.indexOf(d.c); if (sel != null && inSlot >= 0 && sel !== d.c) place(sel, inSlot); else { sel = sel === d.c ? null : d.c; draw(); } }
        else draw();
      });
      el.addEventListener('keydown', e => { const c = e.target.closest?.('.lc-card'); if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const i = +c.dataset.c, first = slots.indexOf(null); if (first >= 0 && tray.includes(i)) place(i, first); } });
      const solved = () => { slots = C().stages.map((_, i) => i); tray = []; draw(); info(`${C().name}: ${C().stages.length} stages`, [`The ${C().name.toLowerCase()} has ${kindText()}`].concat(C().stages.map(([, n, t]) => `<b>${n}</b>: ${t}`))); };
      const mix = () => { const n = C().stages.length; let o; do o = TT.shuffle([...Array(n).keys()]); while (o.every((x, i) => x === i)); tray = o; slots = Array(n).fill(null); sel = null; draw(); info('Put the stages in order', ['Start with the stage the life cycle begins with: an egg or a seed.']); };
      $('lc-mix').onclick = mix; $('lc-show').onclick = solved;
      $('lc-chk').onclick = () => {
        if (slots.includes(null)) return info('Not finished', ['Fill every box first.']);
        const m = TT.lcCheck(id, slots), n = m.filter(Boolean).length; draw(m);
        info(n === m.length ? 'All correct!' : `${n} of ${m.length} in the right place`, n === m.length ? [`The ${C().name.toLowerCase()} has ${kindText()}`] : ['Red boxes are in the wrong place. Which stage hatches or grows from the one before it?']);
      };
      el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { id = b.dataset.o; solved(); });
      $('lc-new').onclick = () => {
        const Q = TT.lc.makeQ(TT.level('lc')); quiz = Q.ans; $('lc-q').textContent = Q.q; $('lc-r').textContent = '';
        $('lc-qo').innerHTML = (TT.level('lc') === 2 ? Q.opts : TT.shuffle(Q.opts)).map(x => `<button data-a="${TT.esc(x)}">${TT.esc(x)}</button>`).join('');
        $('lc-qo').querySelectorAll('button').forEach(b => b.onclick = () => { const ok = TT.lc.ok(Q, b.dataset.a); $('lc-r').textContent = ok ? `Correct: ${Q.why}.` : `No: ${Q.ans} (${Q.why}).`; $('lc-r').className = ok ? 'ok' : 'bad'; });
      };
      $('lc-lvl').onchange = () => $('lc-new').click();
      solved();
    }
  };
  // Printable worksheet questions (worksheet.js): the challenge above as plain text.
  TT.qmakers.lifecycles = { make: lv => { const Q = TT.lc.makeQ(lv); return { q: Q.q, a: Q.ans, choices: Q.opts }; } };
})(globalThis.TT = globalThis.TT || {});
