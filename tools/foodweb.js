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

  TT.tools.foodweb = {
    name: 'Food web builder', subject: 'Science', level: 'P5–Sec 2', blurb: 'Connect organisms from Singapore habitats into food chains and webs, remove one and see what happens.',
    mount(el) {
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
        const top = Math.max(...Object.values(L)), n = Math.min(4, top); let s = '';
        for (let i = 0; i < n; i++) { const w = 480 - i * 110, y = 140 - i * 34; s += `<rect x="${260 - w / 2}" y="${y}" width="${w}" height="30" fill="${['#8fd18a', '#ffe08a', '#ffcf7a', '#ffab7a'][i]}" stroke="#14161f"/><text x="260" y="${y + 19}">${10000 / 10 ** i} kJ — ${names(i + 1)}</text>`; }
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
    }
  };
  // Printable worksheet questions (worksheet.js): the challenge above as plain text.
  TT.qmakers.foodweb = { make: lv => {
    const h = TT.pick(Object.keys(TT.fwHabitats)), H = TT.fwHabitats[h], Q = TT.fw.makeQ(lv, h), nm = Object.fromEntries(H.orgs.map(o => [o[0], o[1]]));
    const web = H.orgs.filter(o => o[3].length).map(o => `${o[1]} eats: ${o[3].map(e => nm[e].toLowerCase()).join(', ')}`).join('\n');
    return { q: Q.q.replace(/\s*\(press [^)]*\)/i, '') + `\n\nThe ${H.name.toLowerCase()} food web:\n${web}`, a: Q.ans, choices: Q.opts }; } };
})(globalThis.TT = globalThis.TT || {});
