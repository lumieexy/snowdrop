(TT => {
  // Each organism: [id, name, kind, what it eats]. kind: P producer, C consumer, D decomposer.
  TT.fwHabitats = {
    garden: { name: 'Garden', orgs: [['grass', 'Grass', 'P', []], ['hibiscus', 'Hibiscus plant', 'P', []], ['grasshopper', 'Grasshopper', 'C', ['grass']], ['caterpillar', 'Caterpillar', 'C', ['hibiscus']],
      ['snail', 'Snail', 'C', ['grass', 'hibiscus']], ['spider', 'Spider', 'C', ['grasshopper', 'caterpillar']], ['lizard', 'Changeable lizard', 'C', ['grasshopper', 'caterpillar', 'spider']],
      ['mynah', 'Mynah bird', 'C', ['grasshopper', 'caterpillar', 'snail', 'spider']], ['snake', 'Snake', 'C', ['lizard', 'mynah']], ['fungi', 'Mushroom (fungi)', 'D', []], ['bacteria', 'Bacteria', 'D', []]] },
    pond: { name: 'Pond', orgs: [['algae', 'Algae', 'P', []], ['hydrilla', 'Water plant', 'P', []], ['larva', 'Mosquito larva', 'C', ['algae']], ['tadpole', 'Tadpole', 'C', ['algae']],
      ['wsnail', 'Water snail', 'C', ['algae', 'hydrilla']], ['guppy', 'Guppy', 'C', ['larva']], ['nymph', 'Dragonfly nymph', 'C', ['larva', 'tadpole']],
      ['terrapin', 'Terrapin', 'C', ['wsnail', 'guppy', 'hydrilla']], ['heron', 'Heron', 'C', ['guppy', 'tadpole', 'nymph']], ['bacteria', 'Bacteria', 'D', []], ['fungi', 'Fungi', 'D', []]] },
    mangrove: { name: 'Mangrove', orgs: [['mangrove', 'Mangrove tree', 'P', []], ['algae', 'Algae', 'P', []], ['insect', 'Leaf-eating insect', 'C', ['mangrove']], ['msnail', 'Mangrove snail', 'C', ['mangrove', 'algae']],
      ['crab', 'Fiddler crab', 'C', ['algae']], ['mudskipper', 'Mudskipper', 'C', ['insect', 'crab']], ['archerfish', 'Archerfish', 'C', ['insect']],
      ['kingfisher', 'Kingfisher', 'C', ['mudskipper', 'archerfish', 'crab']], ['monitor', 'Monitor lizard', 'C', ['crab', 'mudskipper', 'msnail']], ['bacteria', 'Bacteria', 'D', []], ['fungi', 'Fungi', 'D', []]] },
  };
  const orgs = h => TT.fwHabitats[h].orgs.map(([id, name, kind, eats]) => ({ id, name, kind, eats }));
  TT.fwEats = (h, eater, food) => orgs(h).find(o => o.id === eater)?.eats.includes(food) || false;
  // Food-chain level: producers 1, consumers 1 + the highest level they eat. Decomposers 0.
  TT.fwLevels = h => {
    const O = orgs(h), L = {}, lv = id => { const o = O.find(x => x.id === id); return L[id] ??= o.kind === 'D' ? 0 : o.kind === 'P' ? 1 : 1 + Math.max(...o.eats.map(lv)); };
    O.forEach(o => lv(o.id)); return L;
  };
  TT.fwRoles = (h, id) => {
    const O = orgs(h), o = O.find(x => x.id === id);
    if (o.kind === 'P') return ['producer (makes its own food by photosynthesis)'].concat(O.some(x => x.eats.includes(id)) ? ['prey'] : []);
    if (o.kind === 'D') return ['decomposer (breaks down dead plants and animals, returning nutrients to the soil)'];
    const r = [o.eats.some(e => O.find(x => x.id === e).kind === 'P') ? 'primary consumer (herbivore: eats plants)' : 'secondary/higher consumer'];
    if (o.eats.some(e => O.find(x => x.id === e).kind === 'C')) r.push('predator');
    if (O.some(x => x.eats.includes(id))) r.push('prey'); else r.push('top consumer');
    return r;
  };
  // Direct effects of removing one organism: its prey increase, its predators decrease (less if they have other food).
  TT.fwEffects = (h, gone) => {
    const out = {};
    orgs(h).forEach(o => {
      if (o.id === gone || o.kind === 'D') return;
      const g = orgs(h).find(x => x.id === gone);
      if (g.eats.includes(o.id)) out[o.id] = 'increase';
      if (o.eats.includes(gone)) out[o.id] = o.eats.length > 1 ? 'decrease a little (it has other food)' : 'decrease (it loses its only food)';
    });
    return out;
  };


  // Every food chain from a producer up to id, as arrays of ids.
  TT.fwChains = (h, id) => { const o = orgs(h).find(x => x.id === id); return o.kind === 'P' ? [[id]] : o.kind === 'D' ? [] : o.eats.flatMap(f => TT.fwChains(h, f).map(c => [...c, id])); };
  // Challenge questions: makeQ(level 1–3, habitat, rng) → { q, opts, ans, why }. Medium is the original question.
  const pk = (a, rng) => a[Math.floor(rng() * a.length)];
  const num = x => +x.toFixed(3) + ' kJ';
  TT.fw = {
    easy: [
      (h, rng) => { const O = orgs(h), p = pk(O.filter(o => o.kind === 'P'), rng), c = O.filter(o => o.kind === 'C');
        const w = []; while (w.length < 2) { const x = pk(c, rng).name; if (!w.includes(x)) w.push(x); }
        return { q: 'Which of these is a producer (makes its own food)?', opts: [p.name, ...w], ans: p.name, why: `The ${p.name.toLowerCase()} is a plant: it makes its own food by photosynthesis. Animals are consumers.` }; },
      (h, rng) => { const O = orgs(h), o = pk(O.filter(x => x.kind === 'C'), rng), fid = pk(o.eats, rng), f = O.find(x => x.id === fid), no = O.filter(x => x.kind !== 'D' && x.id !== o.id && !o.eats.includes(x.id));
        const w = []; while (w.length < Math.min(2, no.length)) { const x = pk(no, rng).name; if (!w.includes(x)) w.push(x); }
        return { q: `In the ${TT.fwHabitats[h].name.toLowerCase()} food web, which of these does the ${o.name.toLowerCase()} eat?`, opts: [f.name, ...w], ans: f.name, why: `The arrow goes from the ${f.name.toLowerCase()} to the ${o.name.toLowerCase()}: energy passes to the animal that eats it.` }; }
    ],
    hard: [
      // Role of one organism in a food chain written out in full.
      (h, rng) => {
        const O = orgs(h), nm = id => O.find(x => x.id === id).name, ch = pk(O.filter(o => o.kind === 'C').flatMap(o => TT.fwChains(h, o.id)).filter(c => c.length >= 3 && c.length <= 4), rng), i = 1 + Math.floor(rng() * (ch.length - 1));
        const R = ['producer', 'primary consumer', 'secondary consumer', 'tertiary consumer', 'quaternary consumer'], ans = R[i];
        return { q: `In the food chain ${ch.map(nm).join(' → ')}, what is the ${nm(ch[i]).toLowerCase()}?`, opts: R.filter((r, j) => Math.abs(j - i) <= 2).slice(0, 4), ans,
          why: `Count along the chain: the producer is first, then primary, secondary, tertiary consumer. The ${nm(ch[i]).toLowerCase()} is number ${i + 1}, so it is a ${ans}. (In the web it may have other roles too, which is why the chain is given.)` };
      },
      // About 10% of the energy passes from one level to the next.
      (h, rng) => {
        const O = orgs(h), nm = id => O.find(x => x.id === id).name.toLowerCase(), ch = pk(O.filter(o => o.kind === 'C').flatMap(o => TT.fwChains(h, o.id)).filter(c => c.length >= 3 && c.length <= 4), rng), n = ch.length - 1, up = rng() < 0.5;
        const E = pk([10000, 20000, 50000, 80000, 120000], rng), top = E / 10 ** n, ans = num(up ? top : E);
        const w = up ? [top * 10, top / 10, E * 0.1, E - E * 0.1 * n] : [E / 10, E * 10, top * 10 * n, E * 100];
        return { q: `Only about 10% of the energy at one level passes to the next. In the chain ${ch.map(nm).join(' → ')}, ${up ? `the ${nm(ch[0])} captures ${num(E)} from sunlight. About how much energy reaches the ${nm(ch[n])}?` : `about ${num(top)} reaches the ${nm(ch[n])}. About how much energy did the ${nm(ch[0])} capture?`}`,
          opts: [...new Set([ans, ...w.filter(x => x > 0).map(num)])].slice(0, 4), ans,
          why: `There are ${n} steps, so ${up ? `divide by 10 ${n} times: ${num(E)} ÷ ${10 ** n} = ${ans}` : `multiply by 10 ${n} times: ${num(top)} × ${10 ** n} = ${ans}`}. The rest is lost as heat (respiration), movement and waste at each step.` };
      },
      // How many food chains end at one animal.
      (h, rng) => {
        const O = orgs(h), o = pk(O.filter(x => x.kind === 'C' && TT.fwChains(h, x.id).length >= 2), rng), n = TT.fwChains(h, o.id).length;
        return { q: `Use the whole ${TT.fwHabitats[h].name.toLowerCase()} food web (press Show the whole web). How many different food chains end with the ${o.name.toLowerCase()}?`, opts: [n, n - 1, n + 1, n + 2].map(String), ans: String(n),
          why: `Follow every path back to a producer: ${TT.fwChains(h, o.id).map(c => c.map(id => O.find(x => x.id === id).name.toLowerCase()).join(' → ')).join('; ')}. That is ${n}.` };
      },
      // Knock-on effect two links away.
      (h, rng) => {
        const O = orgs(h), nm = id => O.find(x => x.id === id).name.toLowerCase(), cases = [];
        O.filter(o => o.kind !== 'D').forEach(g => { const e = TT.fwEffects(h, g.id); O.forEach(t => {
          if (t.kind === 'D' || t.id === g.id || e[t.id]) return;
          const eaters = O.filter(x => x.eats.includes(t.id) && e[x.id]);
          if (eaters.length && eaters.every(x => e[x.id] === 'increase') && !t.eats.some(f => e[f]) && !O.some(x => x.eats.includes(t.id) && x.id === g.id)) cases.push([g, t, eaters[0]]);
        }); });
        if (rng() < 1 / 3) { // sometimes the direct prey, so the answer is not always "decrease"
          const g = pk(O.filter(o => o.kind === 'C' && o.eats.length), rng), tid = pk(g.eats, rng), t = O.find(x => x.id === tid);
          return { q: `In the ${TT.fwHabitats[h].name.toLowerCase()}, every ${nm(g.id)} is removed. After some weeks, what happens to the ${nm(t.id)} population?`, opts: ['increase', 'decrease', 'stays the same'], ans: 'increase',
            why: `The ${nm(g.id)} ate the ${nm(t.id)}. With no ${nm(g.id)} left, fewer ${nm(t.id)} are eaten, so the ${nm(t.id)} population increases.` };
        }
        const [g, t, a] = pk(cases, rng);
        return { q: `In the ${TT.fwHabitats[h].name.toLowerCase()}, every ${nm(g.id)} is removed. After some weeks, what happens to the ${nm(t.id)} population?`, opts: ['increase', 'decrease', 'stays the same'], ans: 'decrease',
          why: `With no ${nm(g.id)} left to eat it, the ${nm(a.id)} population increases. More ${nm(a.id)} eat more ${nm(t.id)}, so the ${nm(t.id)} population decreases.` };
      }
    ],
    makeQ(lv, h = 'garden', rng = Math.random, kind) {
      if (lv === 1) return pk(TT.fw.easy, rng)(h, rng);
      if (lv === 3) return TT.fw.hard[kind ?? Math.floor(rng() * TT.fw.hard.length)](h, rng);
      const O = orgs(h).filter(o => o.kind !== 'D'), g = pk(O.filter(o => Object.keys(TT.fwEffects(h, o.id)).length), rng), e = TT.fwEffects(h, g.id), t = pk(Object.keys(e), rng);
      const ans = e[t] === 'increase' ? 'increase' : 'decrease';
      return { q: `In the ${TT.fwHabitats[h].name.toLowerCase()}, all the ${g.name.toLowerCase()}s die. What happens to the number of ${O.find(x => x.id === t).name.toLowerCase()}s at first?`, opts: ['increase', 'decrease'], ans, why: '' };
    },
    ok: (Q, a) => a === Q.ans
  };

  // The food web tab (unchanged): the original builder, mounted into its own host.
  const webTool = el => {
      let hab = 'garden', links = new Set(['grass>grasshopper', 'grasshopper>spider', 'spider>lizard']), pick = null, mode = 'link', gone = null, quiz = null;
      el.innerHTML = `<style>.fw-svg{width:100%;display:block;background:#fff;border:2px solid var(--line);border-radius:16px;touch-action:manipulation}.fw-svg text{font:700 12px Nunito,sans-serif;fill:#14161f;text-anchor:middle;pointer-events:none}.fw-svg g[data-id]{cursor:pointer}</style>
      <div class="row"><div class="seg" role="group" aria-label="Habitat">${Object.entries(TT.fwHabitats).map(([k, v]) => `<button data-h="${k}">${v.name}</button>`).join('')}</div>
        <div class="seg" role="group" aria-label="What tapping does"><button data-x="link">Link</button><button data-x="remove">Remove an organism</button></div></div>
      <div class="split">
        <div><svg class="fw-svg" id="fw-svg" viewBox="0 0 520 400" role="img" aria-label="Food web"></svg>
          <div class="row"><button id="fw-all">Show the whole web</button><button id="fw-clr">Clear arrows</button></div>
          <svg class="fw-svg" id="fw-pyr" viewBox="0 0 520 170" role="img" aria-label="Energy pyramid"></svg></div>
        <div class="panel"><p class="note">Arrows point from the food to the eater: they show the direction energy flows. In Link mode tap the food, then the animal that eats it.</p>
          <p class="big" id="fw-big" aria-live="polite"></p><ul class="facts" id="fw-facts"></ul>
          <div class="card"><b>Challenge</b><p id="fw-q">Press New question.</p><div class="row" id="fw-o"></div><div class="row"><button class="pri" id="fw-new">New question</button>${TT.levelSel('fw')}</div><p id="fw-r" aria-live="polite"></p></div></div>
      </div>`;
      const $ = id => el.querySelector('#' + id);
      let msg = ['Garden food chain', []];
      const layout = () => {
        const O = orgs(hab), L = TT.fwLevels(hab), rows = {}, pos = {};
        O.forEach(o => (rows[L[o.id]] ??= []).push(o));
        const gap = Math.min(85, 250 / Math.max(1, Math.max(...Object.values(L)) - 1));
        Object.entries(rows).forEach(([lv, list]) => list.forEach((o, i) => { pos[o.id] = { x: (i + 1) * 520 / (list.length + 1), y: +lv === 0 ? 350 : 285 - (lv - 1) * gap }; }));
        return { O, pos };
      };
      const draw = () => {
        el.querySelectorAll('[data-h]').forEach(b => b.setAttribute('aria-pressed', b.dataset.h === hab));
        el.querySelectorAll('[data-x]').forEach(b => b.setAttribute('aria-pressed', b.dataset.x === mode));
        const { O, pos } = layout(), eff = gone ? TT.fwEffects(hab, gone) : {};
        let s = '<defs><marker id="fw-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#2f54eb"/></marker></defs>';
        s += '<line x1="0" x2="520" y1="322" y2="322" stroke="#ddd" stroke-dasharray="4 4"/><text x="515" y="14" style="text-anchor:end;font-size:11px">decomposers feed on all dead matter</text>';
        links.forEach(k => { const [a, b] = k.split('>'); if (!pos[a] || !pos[b] || a === gone || b === gone) return; const p = pos[a], q = pos[b], d = Math.hypot(q.x - p.x, q.y - p.y);
          s += `<line x1="${p.x + (q.x - p.x) * 22 / d}" y1="${p.y + (q.y - p.y) * 22 / d}" x2="${q.x - (q.x - p.x) * 24 / d}" y2="${q.y - (q.y - p.y) * 24 / d}" stroke="#2f54eb" stroke-width="3" marker-end="url(#fw-ar)"/><line x1="${p.x + (q.x - p.x) * 22 / d}" y1="${p.y + (q.y - p.y) * 22 / d}" x2="${q.x - (q.x - p.x) * 24 / d}" y2="${q.y - (q.y - p.y) * 24 / d}" class="tt-flow"/>`; });
        O.forEach(o => {
          const p = pos[o.id], col = o.kind === 'P' ? '#8fd18a' : o.kind === 'D' ? '#c9b18f' : '#ffcf7a', e = eff[o.id];
          s += `<g data-id="${o.id}" role="button" aria-label="${o.name}" opacity="${o.id === gone ? .25 : 1}"><circle cx="${p.x}" cy="${p.y}" r="21" fill="${col}" stroke="${pick === o.id ? '#e4002b' : '#14161f'}" stroke-width="${pick === o.id ? 4 : 1.5}"/>
            <text x="${p.x}" y="${p.y + 4}" style="font-size:16px">${e ? (e === 'increase' ? '▲' : '▼') : o.kind === 'P' ? 'P' : o.kind === 'D' ? 'D' : ''}</text><text x="${p.x}" y="${p.y + 34}">${o.name}</text></g>`;
        });
        $('fw-svg').innerHTML = s;
        $('fw-svg').querySelectorAll('[data-id]').forEach(g => g.onclick = () => tap(g.dataset.id));
        $('fw-big').textContent = msg[0]; $('fw-facts').innerHTML = msg[1].map(x => `<li>${x}</li>`).join('');
        pyramid();
      };
      const pyramid = () => {
        const L = TT.fwLevels(hab), names = lv => orgs(hab).filter(o => L[o.id] === lv).map(o => o.name).slice(0, 2).join(', ');
        // Five bars at most: the garden web has a snake at level five, so the pyramid must draw it too.
        const top = Math.max(...Object.values(L)), n = Math.min(5, top); let s = '';
        for (let i = 0; i < n; i++) { const w = 480 - i * 100, y = 150 - i * 30; s += `<rect x="${260 - w / 2}" y="${y}" width="${w}" height="26" fill="${['#8fd18a', '#ffe08a', '#ffcf7a', '#ffab7a', '#ff9b9b'][i]}" stroke="#14161f"/><text x="260" y="${y + 18}">${10000 / 10 ** i} kJ — ${names(i + 1)}</text>`; }
        $('fw-pyr').innerHTML = s + `<text x="260" y="14">Energy pyramid: only about 10% of the energy passes to the next level</text>`;
      };
      const tap = id => {
        const O = orgs(hab), o = O.find(x => x.id === id);
        if (mode === 'remove') {
          gone = gone === id ? null : id;
          if (!gone) { msg = ['Tap an organism to remove it', []]; return draw(); }
          const e = TT.fwEffects(hab, id), nm = k => O.find(x => x.id === k).name;
          msg = [`Without the ${o.name.toLowerCase()}…`, Object.entries(e).map(([k, v]) => `${nm(k)}: <b>${v.startsWith('increase') ? 'may increase' : 'may ' + v}</b>${v.startsWith('increase') ? ` (the ${o.name.toLowerCase()} no longer eats it)` : ''}.`)
            .concat(Object.keys(e).length ? ['These are short-term direct effects. Over time other numbers change too, because everything is linked.'] : ['Nothing eats it or is eaten by it directly.'])];
          return draw();
        }
        const roles = `${o.name}: ${TT.fwRoles(hab, id).join(', ')}`;
        if (!pick) { pick = id; msg = [roles, [o.kind === 'D' ? 'Decomposers break down all dead organisms. They are usually drawn apart from the food chains.' : `Now tap an animal that eats the ${o.name.toLowerCase()}.`]]; return draw(); }
        const a = pick; pick = null;
        if (a === id) { msg = [roles, []]; return draw(); }
        const an = O.find(x => x.id === a).name;
        if (TT.fwEats(hab, id, a)) { links.add(a + '>' + id); msg = [`${an} → ${o.name}`, [`Correct: the ${o.name.toLowerCase()} eats the ${an.toLowerCase()}. The ${o.name.toLowerCase()} is the predator, the ${an.toLowerCase()} is its prey${O.find(x => x.id === a).kind === 'P' ? ' (a producer)' : ''}.`, roles]]; }
        else if (TT.fwEats(hab, a, id)) msg = ['Wrong way round', [`The ${an.toLowerCase()} eats the ${o.name.toLowerCase()}. Tap the food first, then the eater, so the arrow shows energy flowing from food to eater.`]];
        else msg = ['Not a link', [`The ${o.name.toLowerCase()} does not eat the ${an.toLowerCase()} in this habitat.`]];
        draw();
      };
      el.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { hab = b.dataset.h; links = new Set(); pick = gone = null; msg = [TT.fwHabitats[hab].name + ': build the web', ['Start with a producer (P): plants make food using sunlight.']]; draw(); });
      el.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { mode = b.dataset.x; pick = null; if (mode === 'link') gone = null; msg = [mode === 'link' ? 'Tap the food, then the eater' : 'Tap an organism to remove it', []]; draw(); });
      $('fw-all').onclick = () => { orgs(hab).forEach(o => o.eats.forEach(f => links.add(f + '>' + o.id))); msg = ['The whole food web', ['A food web is many food chains joined together. Most animals eat more than one kind of food, so a web is more stable than a single chain.']]; draw(); };
      $('fw-clr').onclick = () => { links = new Set(); draw(); };
      $('fw-new').onclick = () => {
        quiz = TT.fw.makeQ(TT.level('fw'), hab);
        $('fw-q').textContent = quiz.q; $('fw-r').textContent = '';
        $('fw-o').innerHTML = (TT.level('fw') === 2 ? quiz.opts : TT.shuffle(quiz.opts)).map(x => `<button data-o="${TT.esc(x)}">${TT.esc(x)}</button>`).join('');
        $('fw-o').querySelectorAll('button').forEach(b => b.onclick = () => { const ok = TT.fw.ok(quiz, b.dataset.o); $('fw-r').textContent = ok ? 'Correct!' + (quiz.why ? ' ' + quiz.why : '') : `No: ${quiz.ans}. ` + (quiz.why || 'Switch to Remove mode to see why.'); $('fw-r').className = ok ? 'ok' : 'bad'; });
      };
      $('fw-lvl').onchange = () => $('fw-new').click();
      msg = ['Grass → grasshopper → spider → lizard', ['A food chain always starts with a producer.', 'Tap two organisms to add more arrows, or Show the whole web.']];
      draw();
  };

  // Pyramids: numbers and biomass per level, plus energy (10% passed on). Simple teaching models.
  const EX = {
    grass: { name: 'Grass food chain', levels: [['grass', 100000, 0.002], ['grasshoppers', 5000, 0.002], ['frogs', 300, 0.005], ['snakes', 10, 0.1]] },
    tree: { name: 'One big tree', levels: [['tree', 1, 500], ['caterpillars', 2000, 0.01], ['birds', 40, 0.1]] },
    dog: { name: 'Parasites on a dog', levels: [['dog', 1, 20], ['fleas', 150, 0.0005]] }
  };
  const EXNOTE = {
    grass: 'Numbers and biomass both get smaller up the chain: an upright pyramid.',
    tree: 'One tree feeds thousands of caterpillars, so the bottom bar of the numbers pyramid is the smallest: an upside-down shape. Biomass is still upright.',
    dog: 'One dog carries many fleas, so the numbers pyramid is upside down. The dog is much heavier than all its fleas together.'
  };
  const fmtVal = (v, me) => me === 'bio' ? (v < 1 ? v.toFixed(3) + ' kg' : Math.round(v).toLocaleString('en') + ' kg') : Math.round(v).toLocaleString('en') + (me === 'energy' ? ' kJ' : '');
  const pyrVals = (ex, me, E) => EX[ex].levels.map((l, i) => me === 'num' ? l[1] : me === 'bio' ? l[1] * l[2] : E * 10 ** -i);
  // Drawn bar widths: log scale, so the smallest value is 40 px wide and the largest 260 px. Order matches the values.
  const pyrWidths = (ex, me, E) => {
    const vals = pyrVals(ex, me, E), lo = Math.log10(Math.min(...vals)), hi = Math.log10(Math.max(...vals));
    return vals.map(v => hi > lo ? 40 + 220 * (Math.log10(v) - lo) / (hi - lo) : 150);
  };
  const pyrSvg = (ex, me, E) => {
    const L = EX[ex].levels, vals = pyrVals(ex, me, E), W = pyrWidths(ex, me, E);
    const title = { num: 'Pyramid of numbers', bio: 'Pyramid of biomass', energy: 'Pyramid of energy (per year)' }[me];
    let s = `<text x="12" y="22" style="font:700 14px Nunito,sans-serif;fill:#14161f;text-anchor:start">${title}</text>`;
    L.forEach((l, i) => {
      const v = vals[i], w = W[i], y = 236 - i * 50;
      s += `<rect x="${170 - w / 2}" y="${y}" width="${w}" height="40" rx="4" fill="${['#8fd18a', '#ffe08a', '#ffcf7a', '#ffab7a'][i]}" stroke="#14161f"/>`
        + `<text x="312" y="${y + 25}" style="font:700 13px Nunito,sans-serif;fill:#14161f;text-anchor:start">${i === 0 && ex !== 'dog' ? 'producer: ' : ''}${l[0]}: ${fmtVal(v, me)}</text>`;
    });
    s += `<text x="170" y="296" style="font:700 12px Nunito,sans-serif;fill:#14161f;text-anchor:middle">not to scale</text>`;
    return `<svg class="fw-svg" viewBox="0 0 520 300" role="img" aria-label="${title} for the ${EX[ex].name.toLowerCase()}">${s}</svg>`;
  };

  // Carbon cycle: boxes and arrows; tap a process to show carbon moving along it. Simple model.
  const CB = { air: [185, 34, 150, 'Air: CO₂'], sea: [10, 34, 110, 'Sea'], fossil: [400, 34, 110, 'Fossil fuels'], plants: [10, 170, 110, 'Plants'], animals: [400, 170, 110, 'Animals'], dead: [150, 300, 220, 'Dead matter (decomposers)'] };
  const CARB = [
    { id: 'photo', from: 'air', to: 'plants', label: 'photosynthesis', name: 'Photosynthesis' },
    { id: 'resp1', from: 'plants', to: 'air', label: 'respiration', name: 'Respiration' },
    { id: 'resp2', from: 'animals', to: 'air', label: 'respiration', name: 'Respiration' },
    { id: 'feed', from: 'plants', to: 'animals', label: 'feeding', name: 'Feeding' },
    { id: 'decomp', from: 'dead', to: 'air', label: 'decomposition', name: 'Decomposition' },
    { id: 'burn', from: 'fossil', to: 'air', label: 'combustion', name: 'Combustion' },
    { id: 'sea', from: 'air', to: 'sea', label: 'sea uptake', name: 'Sea' },
    { id: 'dplant', from: 'plants', to: 'dead', label: 'death and waste', name: 'Death and waste' },
    { id: 'danimal', from: 'animals', to: 'dead', label: 'death and waste', name: 'Death and waste' },
    { id: 'fossilF', from: 'dead', to: 'fossil', label: 'over millions of years', name: 'Fossil formation' }
  ];
  // Each chip turns on the arrows it names; a chip is pressed only when all of its arrows are on.
  const KEYS = { photo: ['photo'], resp: ['resp1', 'resp2'], feed: ['feed'], death: ['dplant', 'danimal'], decomp: ['decomp'], burn: ['burn'], fossil: ['fossilF'], sea: ['sea'] };
  const carbCo2 = (cut, fuel) => Math.round(400 + 0.6 * cut + 1.2 * fuel);
  const carbSvg = (on, t, cut, fuel) => {
    const C = k => [CB[k][0] + CB[k][2] / 2, CB[k][1] + 27];
    // Plants and air sit on a diagonal: the two arrows between them are pushed apart along one fixed side.
    const [px, py] = C('plants'), [ax, ay] = C('air'), L0 = Math.hypot(ax - px, ay - py), fn = [-(ay - py) / L0, (ax - px) / L0];
    // Arrow from box a to box b: stops at each box edge; shift moves the whole arrow sideways.
    const seg = (a, sh) => {
      const [x1, y1] = C(a.from), [x2, y2] = C(a.to), d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
      const ext = k => Math.min((CB[k][2] / 2 + 5) / Math.abs(ux || 1e-9), 32 / Math.abs(uy || 1e-9));
      return [x1 + sh[0] + ux * ext(a.from), y1 + sh[1] + uy * ext(a.from), x2 + sh[0] - ux * ext(a.to), y2 + sh[1] - uy * ext(a.to)];
    };
    const ar = a => {
      const sh = a.id === 'photo' ? [fn[0] * 12, fn[1] * 12] : a.id === 'resp1' ? [-fn[0] * 12, -fn[1] * 12] : [0, 0];
      const [x1, y1, x2, y2] = seg(a, sh), act = on.has(a.id), vertical = Math.abs(x2 - x1) < Math.abs(y2 - y1);
      const w = a.id === 'photo' ? 6 * (1 - 0.6 * cut / 100) : 3;
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      let lx = mx, ly = my - 8, anchor = 'middle';
      const lines = a.id === 'fossilF' ? ['over', 'millions of', 'years'] : [a.label];
      // Each label gets its own clear space: photosynthesis on the right-hand side of the downward Air-to-Plants arrow, feeding under its arrow, fossil formation to the right of its arrow.
      if (a.id === 'photo') { lx = 190; ly = 168; }
      else if (a.id === 'resp1') { lx = 150; ly = 118; anchor = 'end'; }
      else if (a.id === 'resp2') { lx = 368; ly = 158; anchor = 'end'; }
      else if (a.id === 'feed') { lx = 190; ly = y1 - 8; }
      else if (a.id === 'decomp') { lx = mx - 10; ly = 226; anchor = 'end'; }
      else if (a.id === 'burn' || a.id === 'sea') { ly = 22; }
      else if (a.id === 'dplant') { lx = 130; ly = 282; anchor = 'end'; }
      else if (a.id === 'danimal') { lx = 380; ly = 292; anchor = 'start'; }
      else if (a.id === 'fossilF') { lx = 432; ly = 112; anchor = 'start'; }
      let s = `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${act ? '#e8590c' : '#adb5bd'}" stroke-width="${w.toFixed(1)}" marker-end="url(#cb-ar${act ? '' : '0'})"/>`
        + lines.map((ln, j) => `<text x="${lx.toFixed(1)}" y="${(ly + 16 * j).toFixed(1)}" style="font:700 ${a.id === 'photo' ? 11 : 13}px Nunito,sans-serif;fill:#14161f;text-anchor:${anchor}">${ln}</text>`).join('');
      if (act) for (let i = 0; i < 3; i++) { const u = (t + i / 3) % 1; s += `<circle cx="${(x1 + (x2 - x1) * u).toFixed(1)}" cy="${(y1 + (y2 - y1) * u).toFixed(1)}" r="5" style="fill:#495057;stroke:#fff"/>`; }
      return s;
    };
    const boxes = Object.entries(CB).map(([k, [x, y, w, lab]]) => {
      const txt = k === 'air' ? `Air: CO₂ ${carbCo2(cut, fuel)} ppm` : lab;
      return `<rect x="${x}" y="${y}" width="${w}" height="54" rx="8" style="fill:${k === 'air' ? '#e7f5ff' : '#fff'};stroke:#14161f;stroke-width:1.5"/><text x="${x + w / 2}" y="${y + 32}" style="font:700 14px Nunito,sans-serif;fill:#14161f;text-anchor:middle">${txt}</text>`;
    }).join('');
    return `<svg class="fw-svg" viewBox="0 0 520 370" role="img" aria-label="Carbon cycle">
      <defs><marker id="cb-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#e8590c"/></marker><marker id="cb-ar0" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#adb5bd"/></marker></defs>
      ${CARB.map(ar).join('')}${boxes}</svg>`;
  };
  TT.pyrVals = pyrVals; TT.pyrSvg = pyrSvg; TT.pyrWidths = pyrWidths; TT.carbCo2 = carbCo2; TT.EX = EX; TT.CARB = CARB; TT.carbKeys = KEYS;

  TT.tools.foodweb = {
    name: 'Food web builder', subject: 'Science', level: 'P5–Sec 2', blurb: 'Connect organisms from Singapore habitats into food chains and webs, remove one and see what happens. Also: pyramids of numbers, biomass and energy, and the carbon cycle.',
    mount(el) {
      el.innerHTML = `<div class="seg" role="group" aria-label="Section">${[['web', 'Food web'], ['pyr', 'Pyramids'], ['carb', 'Carbon cycle']].map(([k, t]) => `<button type="button" data-tab="${k}" aria-pressed="${k === 'web'}">${t}</button>`).join('')}</div>
        <div id="fw-web"></div><div id="fw-more" hidden></div>`;
      webTool(el.querySelector('#fw-web'));
      const more = el.querySelector('#fw-more'), $ = id => el.querySelector('#' + id);
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      let tab = 'web', ex = 'grass', me = 'num', E = 10000, cut = 0, fuel = 0, on = new Set(), t = 0, playing = !still, raf = 0, last = 0;
      const stopC = () => { cancelAnimationFrame(raf); };

      const pyrView = () => {
        more.innerHTML = `<div class="split"><div id="fp-pic"></div><div class="panel">
          <div class="row" role="group" aria-label="Example">${Object.keys(EX).map(k => `<button type="button" class="chip" data-ex="${k}" aria-pressed="${k === ex}">${EX[k].name}</button>`).join('')}</div>
          <div class="row" role="group" aria-label="Measure">${[['num', 'Numbers'], ['bio', 'Biomass'], ['energy', 'Energy']].map(([k, n]) => `<button type="button" class="chip" data-me="${k}" aria-pressed="${k === me}">${n}</button>`).join('')}</div>
          <div id="fp-ewrap"><label for="fp-e" style="display:block;margin-top:8px">Energy in the <span id="fp-who">producer</span>: <b id="fp-ev">${E.toLocaleString('en')}</b> kJ</label>
          <input type="range" id="fp-e" min="1000" max="100000" step="1000" value="${E}" style="width:100%;min-height:32px"></div>
          <p class="big" id="fp-big"></p><ul class="facts" id="fp-facts"></ul></div></div>`;
        const pic = () => {
          $('fp-pic').innerHTML = pyrSvg(ex, me, E);
          more.querySelectorAll('[data-ex]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ex === ex)));
          more.querySelectorAll('[data-me]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.me === me)));
          $('fp-ev').textContent = E.toLocaleString('en');
          $('fp-ewrap').hidden = me !== 'energy';
          $('fp-who').textContent = ex === 'dog' ? 'dog' : 'producer';
          $('fp-big').textContent = me === 'energy' ? 'Only about 10% of the energy is passed on at each step.' : EXNOTE[ex];
          const passed = E * 0.1, lost = E * 0.9, facts = [];
          if (me === 'energy') facts.push(`Of the ${fmtVal(E, 'energy')} in the ${EX[ex].levels[0][0]}, only 10% (${fmtVal(passed, 'energy')}) is passed on to the next level. The other 90% (${fmtVal(lost, 'energy')}) is lost:`,
            `Respiration and body heat: ${fmtVal(lost * 0.6, 'energy')} (60% of the 90%).`,
            `Not eaten, so it stays in the plant or dies unused: ${fmtVal(lost * 0.2, 'energy')}.`,
            `Egested or excreted (in faeces and waste): ${fmtVal(lost * 0.2, 'energy')}.`,
            'Energy is not destroyed: most of it leaves as heat, which is why each level holds less.');
          else if (me === 'bio') facts.push('Biomass is usually a pyramid because each level has less living matter than the one below. Only about 10% of the energy is passed on, so less material can be built up at each step.');
          else facts.push('A numbers pyramid can be upside down, because one large organism can feed many small ones. Numbers do not show how much energy or matter is there.');
          $('fp-facts').innerHTML = facts.map(x => `<li>${x}</li>`).join('');
        };
        more.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => { ex = b.dataset.ex; pic(); });
        more.querySelectorAll('[data-me]').forEach(b => b.onclick = () => { me = b.dataset.me; pic(); });
        $('fp-e').oninput = e => { E = +e.target.value; pic(); };
        pic();
      };

      const carbDraw = () => {
        if (!$('cb-pic')) return; // the carbon view was replaced; the frame loop stops on its next check
        $('cb-pic').innerHTML = carbSvg(on, t, cut, fuel);
        more.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', String(KEYS[b.dataset.p].every(x => on.has(x)))));
        $('cb-ppm').textContent = `Carbon dioxide in the air (simple model): ${carbCo2(cut, fuel)} ppm`;
      };
      const carbTick = ts => {
        if (!el.isConnected || !playing || tab !== 'carb') return;
        t = (t + Math.min(0.05, (ts - (last || ts)) / 1000) / 4 * (TT.speed || 1)) % 1; last = ts;
        carbDraw(); raf = requestAnimationFrame(carbTick);
      };
      const carbView = () => {
        more.innerHTML = `<div class="split"><div id="cb-pic"></div><div class="panel">
          <div class="row" role="group" aria-label="Processes">${[['photo', 'Photosynthesis'], ['resp', 'Respiration'], ['feed', 'Feeding'], ['death', 'Death and waste'], ['decomp', 'Decomposition'], ['fossil', 'Fossil formation'], ['burn', 'Combustion'], ['sea', 'Sea uptake']].map(([k, n]) => `<button type="button" class="chip" data-p="${k}" aria-pressed="false">${n}</button>`).join('')}</div>
          <div class="row"><button type="button" class="chip" id="cb-all">Show all</button><button type="button" class="chip" id="cb-clr">Clear</button>${still ? '' : '<button type="button" class="chip" id="cb-play">Pause</button>'}</div>
          <label for="cb-cut" style="display:block;margin-top:8px">Trees cut down: <b id="cb-cv">${cut}</b>%</label><input type="range" id="cb-cut" min="0" max="100" step="5" value="${cut}" style="width:100%;min-height:32px">
          <label for="cb-fuel" style="display:block">Fuel burnt: <b id="cb-fv">${fuel}</b>%</label><input type="range" id="cb-fuel" min="0" max="100" step="5" value="${fuel}" style="width:100%;min-height:32px">
          <p class="big" id="cb-ppm" aria-live="polite"></p>
          <ul class="facts"><li>Carbon moves round a loop. Plants take carbon dioxide from the air in photosynthesis; respiration, decomposition and burning put it back.</li>
          <li>Trees cut down: fewer plants take carbon out of the air, so the level rises.</li>
          <li>Fuel burnt: carbon from fossil fuels is added to the air.</li>
          <li>This is a simple model for teaching, not measured data. The sea is shown by one arrow.</li></ul></div></div>`;
        more.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
          const keys = KEYS[b.dataset.p], allOn = keys.every(x => on.has(x)); keys.forEach(x => allOn ? on.delete(x) : on.add(x)); carbDraw();
        });
        $('cb-all').onclick = () => { CARB.forEach(a => on.add(a.id)); carbDraw(); };
        $('cb-clr').onclick = () => { on = new Set(); carbDraw(); };
        if ($('cb-play')) $('cb-play').onclick = () => { playing = !playing; $('cb-play').textContent = playing ? 'Pause' : 'Play'; if (playing) raf = requestAnimationFrame(carbTick); };
        $('cb-cut').oninput = e => { cut = +e.target.value; $('cb-cv').textContent = cut; carbDraw(); };
        $('cb-fuel').oninput = e => { fuel = +e.target.value; $('cb-fv').textContent = fuel; carbDraw(); };
        carbDraw();
        if (playing) raf = requestAnimationFrame(carbTick);
      };

      const show = name => {
        tab = name;
        stopC();
        el.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tab === name)));
        el.querySelector('#fw-web').hidden = name !== 'web';
        more.hidden = name === 'web';
        if (name === 'pyr') pyrView();
        else if (name === 'carb') carbView();
      };
      el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => show(b.dataset.tab));
    }
  };
  // Printable worksheet questions (worksheet.js): the challenge above as plain text.
  TT.qmakers.foodweb = { make: lv => {
    const h = TT.pick(Object.keys(TT.fwHabitats)), H = TT.fwHabitats[h], Q = TT.fw.makeQ(lv, h), nm = Object.fromEntries(H.orgs.map(o => [o[0], o[1]]));
    const web = H.orgs.filter(o => o[3].length).map(o => `${o[1]} eats: ${o[3].map(e => nm[e].toLowerCase()).join(', ')}`).join('\n');
    return { q: Q.q.replace(/\s*\(press [^)]*\)/i, '') + `\n\nThe ${H.name.toLowerCase()} food web:\n${web}`, a: Q.ans, choices: Q.opts }; } };
})(globalThis.TT = globalThis.TT || {});
