// Science games.
(T => {
  const { esc, rint, pick, shuffle } = T, S = 'Science', D = G.science = {}, times = (n, f) => Array.from({ length: n }, (_, i) => f(i));

  // ---- Food web survival ----
  // [x, y, name, picture]; eaten: "who is eaten>who eats it"
  D.webs = [
    { name: 'a field', at: { grass: [150, 190, '🌱'], grasshopper: [150, 130, '🦗'], frog: [150, 72, '🐸'], snake: [150, 18, '🐍'] }, eaten: 'grass>grasshopper grasshopper>frog frog>snake' },
    { name: 'the sea', at: { algae: [150, 190, '🌿'], prawn: [150, 130, '🦐'], 'small fish': [150, 72, '🐟'], shark: [150, 18, '🦈'] }, eaten: 'algae>prawn prawn>small_fish small_fish>shark' },
    { name: 'a grassland', at: { grass: [150, 190, '🌱'], grasshopper: [70, 125, '🦗'], rabbit: [230, 125, '🐇'], lizard: [70, 65, '🦎'], hawk: [130, 15, '🦅'], fox: [250, 40, '🦊'] }, eaten: 'grass>grasshopper grass>rabbit grasshopper>lizard lizard>hawk rabbit>hawk rabbit>fox' },
    { name: 'a pond', at: { pondweed: [150, 190, '🌿'], snail: [70, 125, '🐌'], tadpole: [230, 125, '🐸'], duck: [60, 40, '🦆'], fish: [180, 72, '🐟'], heron: [240, 18, '🐦'] }, eaten: 'pondweed>snail pondweed>tadpole snail>duck snail>fish tadpole>fish fish>heron' },
    { name: 'a forest', at: { leaves: [150, 190, '🍃'], caterpillar: [60, 125, '🐛'], deer: [240, 125, '🦌'], 'small bird': [60, 65, '🐦'], owl: [90, 15, '🦉'], tiger: [240, 50, '🐅'] }, eaten: 'leaves>caterpillar leaves>deer caterpillar>small_bird small_bird>owl deer>tiger' },
  ];
  // What happens to `to` when `gone` disappears: 1 up, -1 down, 0 not clear. Every short route must agree.
  D.many = n => /^(grass|algae|leaves|pondweed|small fish|fish|deer)$/.test(n) ? n : n + 's';
  D.effect = (w, gone, to) => {
    const e = w.eaten.split(' ').map(x => x.replace(/_/g, ' ').split('>')); const signs = new Set(); let best = null;
    const walk = (at, sign, seen, path) => {
      if (at === to) { signs.add(sign); if (!best || path.length < best.length) best = path; return; } if (path.length > 3) return;
      // Fewer hunters means more prey; fewer prey means fewer hunters.
      for (const [prey, hunter] of e) { if (hunter === at && !seen.includes(prey)) walk(prey, -sign, [...seen, prey], [...path, [prey, -sign, 'fewer', at]]); if (prey === at && !seen.includes(hunter)) walk(hunter, sign, [...seen, hunter], [...path, [hunter, sign, 'food', at]]); }
    };
    // Prey that share a hunter: one leaves, the hunter turns to the other. School answers differ, so it is not asked.
    if (e.some(([p, h]) => p === gone && e.some(([q, g]) => q === to && g === h))) return { sign: 0 };
    walk(gone, -1, [gone], []); if (signs.size !== 1 || !best || best.length > 3) return { sign: 0 };
    const cap = s => s[0].toUpperCase() + s.slice(1), many = D.many; let prev = -1;
    const why = best.map(([n, s, how, from]) => { const t = how === 'fewer' ? `${cap(n)}: ${prev < 0 ? 'fewer' : 'more'} ${many(from)} to eat it, so it goes ${s > 0 ? 'up' : 'down'}.` : `${cap(n)}: ${prev < 0 ? (/^(grass|algae|pondweed)$/.test(from) ? 'less' : 'fewer') : 'more'} ${many(from)} to eat, so it goes ${s > 0 ? 'up' : 'down'}.`; prev = s; return t; }).join(' ');
    return { sign: [...signs][0], why, steps: best.length };
  };
  G.add({
    id: 'web', name: 'Food web survival', subject: S, lv: [2, 3, 4], blurb: 'One living thing disappears. Who goes up and who goes down?', how: 'Arrows point from the food to the animal that eats it. One living thing dies out. Predict what happens first to the glowing one.',
    play(c) {
      const items = [], seen = new Set(), webs = c.k ? D.webs.slice(1) : D.webs;
      for (let i = 0; items.length < 8 && i < 900; i++) { const w = webs[i % webs.length], ns = Object.keys(w.at), [gone, to] = shuffle(ns), r = D.effect(w, gone, to), id = w.name + gone + to; if (r.sign && r.steps >= (c.k && i < 600 ? 2 : 1) && !seen.has(id)) { seen.add(id); items.push({ w, gone, to, ...r }); } }
      c.rounds({ name: 'Change', items, show({ w, gone, to, sign, why }, done) {
        c.stage(`<p class="g-clue">In ${w.name}, all the <b>${D.many(gone)}</b> ${/^(grass|algae|pondweed)$/.test(gone) ? 'dies' : 'die'} out. What happens first to the ${/^(grass|algae|pondweed)$/.test(to) ? 'amount' : 'number'} of <b>${D.many(to)}</b>?</p><svg class="g-web" viewBox="0 0 310 215" role="img" aria-label="Food web: ${esc(w.eaten.replace(/_/g, ' ').replace(/>/g, ' is eaten by '))}"><defs><marker id="gar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>${w.eaten.split(' ').map(x => { const [a, b] = x.replace(/_/g, ' ').split('>').map(n => w.at[n]), L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L; return `<path d="M${a[0] + ux * 17} ${a[1] + uy * 17}L${b[0] - ux * 18} ${b[1] - uy * 18}" stroke="currentColor" stroke-width="2.500" marker-end="url(#gar)"/>`; }).join('')}${Object.entries(w.at).map(([n, [x, y, e]]) => `<g class="node ${n === gone ? 'gone' : n === to ? 'to' : ''}" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="16" fill="#fff" stroke="${n === to ? '#e8a400' : '#64748b'}" stroke-width="${n === to ? 4 : 2}"/><text x="${x}" y="${y + 7}" font-size="19" text-anchor="middle">${e}</text>${n === gone ? `<path d="M${x - 13} ${y - 13}l26 26m0-26l-26 26" stroke="#ef4444" stroke-width="4"/>` : ''}<text x="${x + 22}" y="${y + 4}" font-size="11" font-weight="800" fill="currentColor">${n}</text></g>`).join('')}</svg><div class="g-bins"><button type="button" data-b="1">▲ Goes up</button><button type="button" data-b="-1">▼ Goes down</button></div>`);
        c.$$('[data-b]').forEach(b => b.onclick = () => { c.$$('[data-b]').forEach(x => { x.disabled = true; if (+x.dataset.b === sign) x.classList.add('right'); }); const ok = +b.dataset.b === sign; if (!ok) b.classList.add('wrong'); c.$('.node.to').classList.add(sign > 0 ? 'grow' : 'shrink'); done(ok, { q: `In ${w.name}, the ${D.many(gone)} disappear. What happens to the ${D.many(to)}?`, a: sign > 0 ? 'It goes up' : 'It goes down', why }); });
      } });
    },
  });

  // ---- Circuit rescue ----
  D.faults = {
    cell: 'The two cells faced each other, so they cancelled out. Join + of one to − of the next.', switch: 'The switch was open, so the circuit was not closed. Current needs a complete path.', bulb: 'The bulb’s filament was broken, so current could not pass through it.', wire: 'There was a gap in the wire, so the circuit was not closed.', object: 'Plastic is an electrical insulator, so it does not let current pass. Metal does.',
    meter: 'An ammeter goes in series. A voltmeter in the main loop has very high resistance and almost stops the current.', short: 'A plain wire across the bulb gives the current an easier path, so it misses the bulb. That is a short circuit.',
  };
  G.add({
    id: 'circuit', name: 'Circuit rescue', subject: S, lv: [2, 3], blurb: 'The house is dark. Find the faults and light every room.', how: 'Look closely at the circuit. Tap the part that is wrong to fix it. Some rooms have two faults. Tapping a part that is fine costs a heart.',
    play(c) {
      const ROOMS = ['Kitchen', 'Bedroom', 'Bathroom', 'Living room', 'Study', 'Attic']; let room = 0, hearts = 4; c.maxLives = 4; const kinds = c.k ? ['cell', 'switch', 'bulb', 'wire', 'object', 'meter', 'short'] : ['cell', 'switch', 'bulb', 'wire', 'object']; const plan = shuffle(kinds);
      const next = () => {
        if (room >= 6) return c.end({ win: true, title: 'The whole house is lit!', score: Math.max(1, 6 - (4 - hearts)), max: 6 });
        const bad = new Set([plan[room % plan.length]]); if (room > 2) { let f; do f = pick(kinds); while (bad.has(f)); bad.add(f); }
        const total = bad.size; let fixed = 0;
        const draw = () => {
          const lit = !bad.size, w = (d, k = 'path') => `<path d="${d}" fill="none" stroke="#475569" stroke-width="6" stroke-linecap="round"/>`, hit = (k, n, x, y, W, H, inner) => `<g role="button" tabindex="0" data-p="${k}" aria-label="${n}"><rect x="${x}" y="${y}" width="${W}" height="${H}" rx="10" fill="transparent" class="hit"/>${inner}</g>`;
          const cell = (x, flip) => `<g transform="translate(${x} 60)${flip ? ' scale(-1 1)' : ''}"><rect x="-32" y="-15" width="58" height="30" rx="5" fill="#1e293b"/><rect x="8" y="-15" width="18" height="30" fill="#f59e0b"/><rect x="26" y="-6" width="7" height="12" fill="#cbd5e1"/></g><text x="${x + (flip ? -18 : 17)}" y="67" text-anchor="middle" font-size="20" font-weight="800" fill="#14161f">+</text><text x="${x + (flip ? 12 : -14)}" y="66" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">−</text>`;
          c.stage(`<div class="g-house">${ROOMS.map((r, i) => `<span class="${i < room || (i === room && lit) ? 'lit' : ''}">${r}</span>`).join('')}</div><p class="g-clue">${ROOMS[room]}: ${lit ? 'the light is on!' : total > 1 ? `find ${total - fixed} fault${total - fixed > 1 ? 's' : ''}` : 'find the fault'}</p><svg class="g-circ" viewBox="0 0 520 330" role="group" aria-label="Circuit"><rect width="520" height="330" rx="14" fill="${lit ? '#fef9c3' : '#e2e8f0'}"/>
            ${w('M60 60H150M300 60H350M430 60H460V120M460 200V270H400M260 270H160M60 270H50V60')}${w('M215 60h20')}${w('M160 270H150')}
            ${hit('cell', 'Two cells', 140, 34, 170, 54, cell(182, false) + cell(262, bad.has('cell')))}
            ${hit('switch', 'Switch', 340, 24, 100, 60, `<circle cx="356" cy="60" r="7" fill="#b45309"/><circle cx="424" cy="60" r="7" fill="#b45309"/><path d="M356 60L${bad.has('switch') ? '414 30' : '424 60'}" stroke="#b45309" stroke-width="7" stroke-linecap="round"/>`)}
            ${hit('object', 'Object joined to the wires', 425, 114, 70, 92, bad.has('object') ? '<rect x="448" y="116" width="24" height="88" rx="5" fill="#f472b6"/><text transform="translate(465 160) rotate(90)" text-anchor="middle" font-size="13" font-weight="800" fill="#14161f">plastic ruler</text>' : '<rect x="451" y="116" width="18" height="88" rx="9" fill="#94a3b8" stroke="#475569" stroke-width="2"/><text transform="translate(464 160) rotate(90)" text-anchor="middle" font-size="12" font-weight="800" fill="#14161f">steel spoon</text>')}
            ${bad.has('short') ? hit('short', 'Extra wire across the bulb', 262, 176, 136, 30, '<path d="M272 270V190H388V270" fill="none" stroke="#dc2626" stroke-width="6"/>') : ''}
            ${hit('bulb', 'Bulb', 285, 208, 90, 100, `<path d="M260 270h42M358 270h42" stroke="#475569" stroke-width="6"/><circle cx="330" cy="262" r="38" fill="${lit ? '#fde047' : '#f8fafc'}" stroke="#14161f" stroke-width="4"/>${lit ? '<g stroke="#eab308" stroke-width="5" stroke-linecap="round"><path d="M330 212v-13M288 236l-11-7M372 236l11-7M286 290l-10 8M374 290l10 8"/></g>' : ''}<path d="${bad.has('bulb') ? 'M294 270h18l6-20M366 270h-18l-6-20' : 'M294 270h18l8-22 10 22 10-22 8 22h18'}" fill="none" stroke="#14161f" stroke-width="3.500"/>`)}
            ${c.k ? hit('meter', bad.has('meter') ? 'Voltmeter in the main loop' : 'Ammeter in the main loop', 132, 238, 64, 64, `<circle cx="164" cy="270" r="26" fill="#fff" stroke="#14161f" stroke-width="4"/><text x="164" y="279" text-anchor="middle" font-size="25" font-weight="800" fill="#14161f">${bad.has('meter') ? 'V' : 'A'}</text>`) : ''}${w('M60 270H' + (c.k ? 136 : 160))}
            ${hit('wire', 'Wire on the left', 24, 110, 52, 110, bad.has('wire') ? '<rect x="36" y="146" width="28" height="42" fill="' + (lit ? '#fef9c3' : '#e2e8f0') + '"/><path d="M50 146l-6 6M50 188l6-6" stroke="#475569" stroke-width="5"/>' : '<path d="M50 130v70" stroke="#475569" stroke-width="6"/>')}</svg>`);
          c.hud({ Room: `${room + 1} of 6`, Hearts: hearts });
          c.$$('[data-p]').forEach(g => { const go = () => { if (!bad.size) return; const p = g.dataset.p; if (bad.has(p)) { bad.delete(p); fixed++; G.sfx('good'); draw(); if (bad.size) c.say(`<b>Fixed!</b> ${D.faults[p]} There is still a fault.`, 'good'); else { room++; c.next(c.$('.g-say'), `<b>Fixed!</b> ${D.faults[p]}`, next, room >= 6 ? 'Finish' : 'Next room'); c.$('.g-say').className = 'g-say good'; } } else { hearts--; G.sfx('bad'); c.say(`That part is fine: ${g.getAttribute('aria-label').toLowerCase()}. Follow the path from the cells, all the way round.`, 'bad'); c.hud({ Room: `${room + 1} of 6`, Hearts: hearts }); if (hearts <= 0) { for (const f of bad) c.miss('Why did the bulb not light?', 'There was a fault you did not find', D.faults[f]); c.end({ win: false, title: 'The house is still dark', score: room, max: 6 }); } } }; g.onclick = go; g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }; });
        };
        c.say(''); draw();
      };
      next();
    },
  });

  // ---- Science detective ----
  D.cases = [
    { ask: 'A mystery solid is inside a sealed box. What is it?', max: 3, tests: ['Hold a magnet near it', 'Try to bend it', 'Put it in water', 'Shine a torch at it'], who: {
      'an iron nail': ['It is attracted', 'It is hard to bend', 'It sinks', 'No light passes through'], 'a copper wire': ['Nothing happens', 'It bends easily', 'It sinks', 'No light passes through'], 'a clear glass marble': ['Nothing happens', 'It is hard to bend', 'It sinks', 'Light passes through'], 'a cork': ['Nothing happens', 'It is hard to bend', 'It floats', 'No light passes through'], 'a stone': ['Nothing happens', 'It is hard to bend', 'It sinks', 'No light passes through'] },
      why: 'Iron is a magnetic material. Copper is a metal but it is not magnetic, and a thin copper wire is flexible. Clear glass lets light through. Cork floats.' },
    { ask: 'A bottle of clear liquid has lost its label. What is in it?', max: 3, tests: ['Dip in blue litmus paper', 'Dip in red litmus paper', 'Heat a little until it is dry', 'Bubble carbon dioxide through it'], who: {
      'vinegar': ['It turns red', 'It stays red', 'Nothing is left', 'No change'], 'pure water': ['It stays blue', 'It stays red', 'Nothing is left', 'No change'], 'salt solution': ['It stays blue', 'It stays red', 'A white solid is left', 'No change'], 'limewater': ['It stays blue', 'It turns blue', 'A white solid is left', 'It turns cloudy'], 'sodium hydroxide solution': ['It stays blue', 'It turns blue', 'A white solid is left', 'No change'] },
      why: 'Acids turn blue litmus red. Alkalis turn red litmus blue. A solution leaves its solute behind when it is heated until dry. Only limewater turns cloudy with carbon dioxide.' },
    { ask: 'A salt solution is in a covered bottle. Which salt is it?', max: 2, tests: ['Add aqueous sodium hydroxide, then excess', 'Add aqueous ammonia, then excess', 'Add dilute nitric acid, then silver nitrate', 'Add dilute nitric acid, then barium nitrate'], who: {
      'copper(II) sulfate': ['Blue precipitate, insoluble in excess', 'Blue precipitate, dissolves in excess to a dark blue solution', 'No precipitate', 'White precipitate'], 'iron(III) chloride': ['Red-brown precipitate, insoluble in excess', 'Red-brown precipitate, insoluble in excess', 'White precipitate', 'No precipitate'], 'zinc sulfate': ['White precipitate, dissolves in excess', 'White precipitate, dissolves in excess', 'No precipitate', 'White precipitate'], 'calcium chloride': ['White precipitate, insoluble in excess', 'No precipitate', 'White precipitate', 'No precipitate'], 'zinc chloride': ['White precipitate, dissolves in excess', 'White precipitate, dissolves in excess', 'White precipitate', 'No precipitate'], 'iron(II) sulfate': ['Green precipitate, insoluble in excess', 'Green precipitate, insoluble in excess', 'No precipitate', 'White precipitate'] },
      why: 'Sodium hydroxide and ammonia show the metal ion. Silver nitrate shows chloride, and barium nitrate shows sulfate.' },
  ];
  G.add({
    id: 'detective', name: 'Science detective', subject: S, lv: [1, 3, 4], blurb: 'Test, think, then name the mystery substance.', how: 'You can only run a few tests, so choose the ones that tell you the most. Then pick your suspect.',
    play(c) {
      const K = D.cases[c.k], names = Object.keys(K.who), order = [...shuffle(names), ...shuffle(names)].slice(0, 6);
      c.rounds({ name: 'Case', items: order, show(who, done) {
        const ran = [];
        const draw = () => {
          c.stage(`<p class="g-clue">${K.ask}</p><p>Tests left: <b>${K.max - ran.length}</b></p><div class="g-tests">${K.tests.map((t, i) => `<button type="button" data-t="${i}" ${ran.includes(i) || ran.length >= K.max ? 'disabled' : ''}><b>${t}</b><span>${ran.includes(i) ? K.who[who][i] : ''}</span></button>`).join('')}</div><p><b>Who is your suspect?</b></p><div class="g-bins small">${names.map((n, i) => `<button type="button" data-n="${i}">${n}</button>`).join('')}</div>`);
          c.$$('[data-t]').forEach(b => b.onclick = () => { ran.push(+b.dataset.t); G.sfx('tap'); draw(); });
          c.$$('[data-n]').forEach(b => b.onclick = () => {
            const n = names[+b.dataset.n], ok = n === who; c.$$('.g-stage button').forEach(x => x.disabled = true); b.classList.add(ok ? 'right' : 'wrong');
            const same = names.filter(x => ran.every(i => K.who[x][i] === K.who[who][i]));
            done(ok, { q: `${K.ask} Your tests: ${ran.map(i => `${K.tests[i]}: ${K.who[who][i]}`).join('; ') || 'none'}.`, a: who, why: (ok && same.length > 1 ? `Lucky! Your tests also fitted ${same.filter(x => x !== who).join(' and ')}. ` : !ok && ran.length && !same.includes(n) ? `Your tests had already ruled out ${n}. ` : '') + K.why });
          });
        };
        draw();
      } });
    },
  });

  // ---- Fair test lab ----
  // lv, question, what to change [name, a, b], what to keep [[name, value, other value], ...]
  D.fair = [
    [0, 'Which paper towel soaks up the most water?', ['Type of towel', 'Brand A', 'Brand B'], [['Size of towel', '20 cm by 20 cm', '40 cm by 40 cm'], ['Water in the tray', '100 ml', '200 ml'], ['Time in the water', '10 seconds', '1 minute']]],
    [0, 'Do plants grow taller with more light?', ['Amount of light', '4 hours a day', '10 hours a day'], [['Type of plant', 'Balsam', 'Cactus'], ['Water each day', '50 ml', '200 ml'], ['Type of soil', 'Garden soil', 'Sand']]],
    [0, 'Which magnet is the strongest?', ['Magnet', 'Bar magnet', 'Horseshoe magnet'], [['Things to pick up', 'Steel paper clips', 'Copper paper clips'], ['Size of paper clips', 'Small', 'Large'], ['Distance from the clips', '1 cm', '5 cm']]],
    [0, 'Which cup keeps tea hot the longest?', ['Material of cup', 'Metal', 'Foam'], [['Amount of tea', '150 ml', '300 ml'], ['Starting temperature', '80 °C', '60 °C'], ['Thickness of cup', '3 mm', '8 mm']]],
    [0, 'Does water dry up faster in wind?', ['Fan', 'Off', 'On'], [['Amount of water', '50 ml', '100 ml'], ['Container', 'Wide dish', 'Narrow cup'], ['Room temperature', '28 °C', '20 °C']]],
    [0, 'Does a ball bounce higher if it is dropped from higher up?', ['Drop height', '50 cm', '100 cm'], [['Ball', 'Rubber ball', 'Foam ball'], ['Floor', 'Tiles', 'Carpet'], ['How it is dropped', 'Let go', 'Thrown down']]],
    [1, 'Does sugar dissolve faster in warmer water?', ['Water temperature', '30 °C', '60 °C'], [['Mass of sugar', '10 g', '20 g'], ['Volume of water', '100 ml', '250 ml'], ['Size of sugar pieces', 'Fine powder', 'Cubes'], ['Stirring', 'No stirring', 'Stirred']]],
    [1, 'Do more cells make a bulb brighter?', ['Number of cells', '1', '2'], [['Number of bulbs', '1', '3'], ['Type of bulb', '2.5 V bulb', '6 V bulb'], ['Thickness of wire', 'Thin', 'Thick']]],
    [1, 'How does the surface affect how far a toy car rolls?', ['Surface', 'Smooth wood', 'Rough carpet'], [['Mass of car', '200 g', '500 g'], ['Height of ramp', '20 cm', '40 cm'], ['Slope of the floor', 'Level', 'Downhill']]],
    [1, 'Does a stretched spring get longer with more weight?', ['Mass hung on it', '100 g', '200 g'], [['Spring', 'Spring P', 'Spring Q'], ['Where you measure', 'Top to bottom of the spring', 'Top of the spring to the mass'], ['When you measure', 'When it is still', 'While it bounces']]],
    [1, 'Do seeds need water to germinate?', ['Water', 'Wet cotton wool', 'Dry cotton wool'], [['Type of seed', 'Green bean', 'Papaya'], ['Temperature', '28 °C', '4 °C'], ['Number of seeds', '10', '3']]],
    [2, 'How does acid concentration affect the rate of reaction with marble chips?', ['Concentration of acid', '0.5 mol/dm³', '1.0 mol/dm³'], [['Volume of acid', '50 cm³', '100 cm³'], ['Mass of chips', '5 g', '10 g'], ['Size of chips', 'Large chips', 'Powder'], ['Temperature', '25 °C', '40 °C']]],
    [2, 'How does light intensity affect photosynthesis in pondweed?', ['Distance of lamp', '10 cm', '30 cm'], [['Length of pondweed', '8 cm', '15 cm'], ['Dissolved carbon dioxide', '0.1% hydrogencarbonate', 'Tap water only'], ['Water temperature', '25 °C', '35 °C'], ['Counting time', '1 minute', '3 minutes']]],
    [2, 'Does the length of a wire affect its resistance?', ['Length of wire', '20 cm', '60 cm'], [['Material of wire', 'Nichrome', 'Copper'], ['Thickness of wire', '0.3 mm', '0.6 mm'], ['Temperature of wire', '25 °C', '70 °C']]],
    [2, 'Which surface loses heat fastest by radiation?', ['Surface of can', 'Dull black', 'Shiny silver'], [['Volume of water', '200 cm³', '400 cm³'], ['Starting temperature', '80 °C', '65 °C'], ['Lid', 'With a lid', 'Without a lid'], ['Size of can', '300 cm³', '500 cm³']]],
    [2, 'Does temperature affect how fast amylase breaks down starch?', ['Temperature', '20 °C', '37 °C'], [['pH', 'pH 7', 'pH 3'], ['Volume of amylase', '2 cm³', '5 cm³'], ['Concentration of starch', '1%', '3%']]],
  ];
  G.add({
    id: 'fairtest', name: 'Fair test lab', subject: S, lv: [1, 2, 3], blurb: 'Spot what makes the experiment unfair.', how: 'Only the thing being tested should be different between A and B. Tap the row that spoils the test, or say that it is already fair.',
    play(c) {
      c.rounds({ name: 'Test', items: shuffle(D.fair.filter(f => f[0] === c.k)).concat(shuffle(D.fair.filter(f => f[0] === c.k - 1 || (c.k === 0 && f[0] === 0))).slice(0, 3)).map((f, i) => [...f, i % 5 === 3]), show([, q, v, keep, fair], done) {
        const bad = fair ? -1 : rint(0, keep.length - 1), rows = shuffle([[v[0], v[1], v[2], -2], ...keep.map((k, i) => { const base = i === bad && Math.random() < .5; return [k[0], i === bad && base ? k[2] : k[1], i === bad ? (base ? k[1] : k[2]) : k[1], i]; })]);
        c.stage(`<p class="g-clue">${q}</p><table class="g-table big"><tr><th></th><th>Set-up A</th><th>Set-up B</th></tr>${rows.map(r => `<tr><th><button type="button" data-r="${r[3]}">${r[0]}</button></th><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table><p class="note">Tap the name of the row that makes it unfair.</p><button type="button" class="lg" data-r="-1">It is already a fair test</button>`);
        const need = bad < 0 ? 'It is already a fair test' : keep[bad]?.[0];
        c.$$('[data-r]').forEach(b => b.onclick = () => { const k = +b.dataset.r, ok = k === bad; c.$$('[data-r]').forEach(x => { x.disabled = true; if (+x.dataset.r === bad) x.classList.add('right'); }); if (!ok) b.classList.add('wrong'); done(ok, { q: `${q} What makes the test unfair?`, a: need, why: (k === -2 ? `“${v[0]}” should be different, because that is what you are testing. ` : '') + (bad < 0 ? `Only “${v[0]}” is different, so the test is fair.` : `“${keep[bad][0]}” must be the same in both. If not, you cannot tell which change caused the result.`) }); });
      } });
    },
  });

  // ---- Body journey ----
  D.journeys = [[
    { clue: 'Follow a bite of rice through the digestive system.', want: ['Mouth', 'Gullet', 'Stomach', 'Small intestine', 'Large intestine'], extra: ['Windpipe', 'Lungs'], why: 'Digestion finishes in the small intestine, where digested food passes into the blood. The large intestine takes water from what is left.' },
    { clue: 'Follow oxygen from the air to a muscle in your leg.', want: ['Nose', 'Windpipe', 'Lungs', 'Heart', 'Leg muscle'], extra: ['Stomach', 'Gullet'], why: 'Oxygen passes into the blood in the lungs. That blood goes to the heart, which pumps it to the rest of the body.' },
    { clue: 'Follow carbon dioxide from a leg muscle to the air outside.', want: ['Leg muscle', 'Heart', 'Lungs', 'Windpipe', 'Nose'], extra: ['Small intestine', 'Gullet'], why: 'Blood carries carbon dioxide to the heart, then to the lungs. You breathe it out through the windpipe and nose.' },
    { clue: 'Follow blood all the way round, starting when it leaves the heart with plenty of oxygen.', want: ['Heart', 'Body parts', 'Heart again', 'Lungs'], extra: ['Stomach'], why: 'The heart pumps blood rich in oxygen to the body. It returns to the heart, then goes to the lungs to pick up more oxygen.' },
  ], [
    { clue: 'Follow food through the alimentary canal.', want: ['Mouth', 'Oesophagus', 'Stomach', 'Small intestine', 'Large intestine', 'Rectum'], extra: ['Trachea', 'Liver'], why: 'Food never passes through the liver or pancreas. They add juices to the small intestine.' },
    { clue: 'Follow air into the lungs.', want: ['Nose', 'Trachea', 'Bronchus', 'Bronchiole', 'Alveolus'], extra: ['Oesophagus', 'Diaphragm'], why: 'The trachea splits into two bronchi, then into smaller bronchioles, which end in tiny air sacs called alveoli.' },
    { clue: 'Follow blood low in oxygen from the body to the lungs.', want: ['Vena cava', 'Right atrium', 'Right ventricle', 'Pulmonary artery', 'Lungs'], extra: ['Aorta', 'Left ventricle'], why: 'The right side of the heart sends blood to the lungs. The pulmonary artery is the only artery that carries blood low in oxygen.' },
    { clue: 'Follow blood rich in oxygen from the lungs to the body.', want: ['Lungs', 'Pulmonary vein', 'Left atrium', 'Left ventricle', 'Aorta'], extra: ['Right atrium', 'Vena cava'], why: 'The left side of the heart sends blood to the body. Its ventricle has a thicker wall because it pumps further.' },
  ], [
    { clue: 'Follow the full double circulation, starting from the body.', want: ['Vena cava', 'Right atrium', 'Right ventricle', 'Pulmonary artery', 'Lungs', 'Pulmonary vein', 'Left atrium', 'Left ventricle', 'Aorta'], why: 'Blood passes through the heart twice in one full trip: right side to the lungs, left side to the body.' },
    { clue: 'Follow a nerve impulse in a reflex action, such as pulling away from a hot pan.', want: ['Receptor', 'Sensory neurone', 'Relay neurone', 'Motor neurone', 'Effector'], extra: ['Gland cell', 'Optic nerve'], why: 'The relay neurone is in the spinal cord. The effector here is a muscle, which contracts.' },
    { clue: 'Follow filtrate through a kidney tubule.', want: ['Bowman’s capsule', 'Proximal convoluted tubule', 'Loop of Henlé', 'Distal convoluted tubule', 'Collecting duct'], extra: ['Renal artery', 'Glomerulus'], why: 'Blood is filtered from the glomerulus into the Bowman’s capsule. The glomerulus is made of blood capillaries, so filtrate does not flow through it as a tubule.' },
    { clue: 'Follow urine out of the body.', want: ['Kidney', 'Ureter', 'Urinary bladder', 'Urethra'], extra: ['Rectum', 'Renal vein'], why: 'The ureters join the kidneys to the bladder. The urethra leads outside. The two names are easy to mix up.' },
    { clue: 'Follow light into the eye.', want: ['Cornea', 'Aqueous humour', 'Pupil', 'Lens', 'Vitreous humour', 'Retina'], extra: ['Optic nerve'], why: 'The cornea bends light most. The lens makes the final focus on the retina, which sends impulses along the optic nerve.' },
  ]];
  G.add({
    id: 'body', name: 'Body journey', subject: S, lv: [2, 3, 4], blurb: 'Steer food, air and blood through the body.', how: 'Tap the parts in the right order. Some parts do not belong on this trip, so leave them out.',
    play(c) { c.rounds({ name: 'Trip', items: shuffle(D.journeys[c.k]), show(j, done) { G.order(c, { ...j, cls: 'trip', join: ' → ' }, done, j.why); } }); },
  });

  // ---- Element hunt ----
  D.el = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr'.split(' ');
  D.elName = 'hydrogen helium lithium beryllium boron carbon nitrogen oxygen fluorine neon sodium magnesium aluminium silicon phosphorus sulfur chlorine argon potassium calcium scandium titanium vanadium chromium manganese iron cobalt nickel copper zinc gallium germanium arsenic selenium bromine krypton'.split(' ');
  D.at = z => z === 1 ? [1, 1] : z === 2 ? [1, 18] : z <= 10 ? [2, z < 5 ? z - 2 : z + 8] : z <= 18 ? [3, z < 13 ? z - 10 : z] : [4, z - 18];
  D.shells = z => { const s = []; for (const n of [2, 8, 8, 2]) { if (z <= 0) break; s.push(Math.min(n, z)); z -= n; } return s.join(', '); };
  D.clues = [
    [['He', 'A very light gas used to fill party balloons. It does not burn.'], ['C', 'The element in diamond and in graphite.'], ['N', 'The gas that makes up about 78% of the air.'], ['O', 'The gas you need for respiration and for burning.'], ['Al', 'A light metal used for drink cans and foil.'], ['Fe', 'The main metal in steel. It rusts.'], ['Cu', 'A reddish-brown metal used in electrical wires.'], ['H', 'The lightest element. Water is made of this and oxygen.'], ['Ca', 'A metal whose compounds make bones and teeth hard.'], ['Cl', 'With sodium, this makes table salt.'], ['Ne', 'A noble gas used in bright red-orange signs.']],
    [['Na', 'A soft metal kept under oil. Its ions give table salt its metal part.'], ['Br', 'The only liquid non-metal at room temperature here.'], ['Cl', 'A pale yellow-green gas in Group 17.'], ['Ar', 'A noble gas that makes up about 1% of the air and fills light bulbs.'], ['K', 'The most reactive metal in this table with water.'], ['F', 'The most reactive Group 17 element.'], ['Si', 'A Group 14 element used to make computer chips.'], ['Zn', 'A metal used to galvanise iron.'], ['S', 'A yellow solid non-metal. It burns to make an acidic gas.'], ['Cu', 'A metal that forms blue solutions with 2+ ions.']],
    [['Ar', 'It has the highest first ionisation energy in Period 3.'], ['Na', 'It has the largest atomic radius in Period 3, leaving out argon.'], ['Si', 'It has the highest melting point in Period 3.'], ['Al', 'In Period 3, its oxide is amphoteric.'], ['S', 'In Period 3, its first ionisation energy is a little lower than the element before it, because of a paired 3p electron.'], ['Al', 'Its first ionisation energy is lower than magnesium, because its outer electron is in 3p.'], ['Cr', 'Its ground state is [Ar] 3d⁵ 4s¹.'], ['Cu', 'Its ground state is [Ar] 3d¹⁰ 4s¹.'], ['Mn', 'Its 2+ ion is [Ar] 3d⁵, and it shows +7 in a purple ion.'], ['Zn', 'A d-block element with only a full 3d subshell in its ion, so it is not a transition element.'], ['F', 'The most electronegative element.'], ['Fe', 'Its 3+ ion has a half-filled 3d subshell. It catalyses the Haber process.'], ['V', 'Its ions in the +5, +4, +3 and +2 states are yellow, blue, green and violet.']],
  ];
  G.add({
    id: 'elements', name: 'Element hunt', subject: S, lv: [3, 4, 5], blurb: 'Find the element from its clue.', how: 'Read the clue and tap the element in the periodic table. Clues use names, protons, electrons, groups and what the element does.',
    play(c) {
      const z1 = shuffle(times(20, i => i + 1)), g = c.k, made = [];
      const name = z => ({ z, q: `Find ${D.elName[z - 1]}.`, why: `${D.elName[z - 1]} is ${D.el[z - 1]}${/^(Na|K|Fe|Cu)$/.test(D.el[z - 1]) ? ', from its Latin name' : ''}.` }), proton = z => ({ z, q: `An atom of this element has ${z} protons.`, why: `The proton number is ${z}. Count along the table from hydrogen.` }), shell = z => ({ z, q: `Its electrons are arranged ${D.shells(z)}.`, why: `The electrons add up to ${z}, so the proton number is ${z}: ${D.elName[z - 1]}.` }), group = z => { const [p, gr] = D.at(z); return { z, q: `It is in Period ${p} and Group ${gr}.`, why: `Periods are rows and groups are columns. This is ${D.elName[z - 1]}.` }; };
      if (g === 0) z1.slice(0, 7).forEach((z, i) => made.push((i % 2 ? proton : name)(z))); else if (g === 1) z1.slice(0, 6).forEach((z, i) => made.push((i % 2 || z === 1 ? shell : group)(z)));
      const own = shuffle(D.clues[g]).slice(0, 12 - made.length).map(([s, q]) => ({ z: D.el.indexOf(s) + 1, q, why: `This is ${D.elName[D.el.indexOf(s)]}, ${s}.` }));
      const col = z => { const [, gr] = D.at(z), s = D.el[z - 1]; return s === 'H' ? '#a7f3d0' : gr === 18 ? '#f9a8d4' : gr === 17 ? '#fdba74' : gr < 3 ? '#93c5fd' : gr < 13 ? '#fde68a' : /^(B|Si|Ge|As)$/.test(s) ? '#c4b5fd' : /^(Al|Ga)$/.test(s) ? '#bae6fd' : '#bbf7d0'; };
      c.rounds({ name: 'Clue', items: shuffle([...made, ...own]), show({ z, q, why }, done) {
        c.stage(`<p class="g-clue">${q}</p><p class="note g-swipe">Swipe the table sideways to see all of it.</p><div class="scroll"><div class="g-ptable">${D.el.map((s, i) => { const [p, gr] = D.at(i + 1); return `<button type="button" data-z="${i + 1}" style="grid-area:${p}/${gr};background:${col(i + 1)}" aria-label="${D.elName[i]}">${s}</button>`; }).join('')}</div></div>`);
        c.$$('[data-z]').forEach(b => b.onclick = () => { const ok = +b.dataset.z === z; c.$$('[data-z]').forEach(x => { x.disabled = true; if (+x.dataset.z === z) x.classList.add('right'); }); if (!ok) b.classList.add('wrong'); done(ok, { q, a: `${D.elName[z - 1]} (${D.el[z - 1]})`, why }); });
      } });
    },
  });

  // ---- Formula factory ----
  D.plus = [['Na', 1, 'sodium'], ['K', 1, 'potassium'], ['NH4', 1, 'ammonium'], ['Mg', 2, 'magnesium'], ['Ca', 2, 'calcium'], ['Cu', 2, 'copper(II)'], ['Zn', 2, 'zinc'], ['Fe', 2, 'iron(II)'], ['Fe', 3, 'iron(III)'], ['Al', 3, 'aluminium']];
  D.minus = [['Cl', 1, 'chloride'], ['Br', 1, 'bromide'], ['OH', 1, 'hydroxide'], ['NO3', 1, 'nitrate'], ['O', 2, 'oxide'], ['S', 2, 'sulfide'], ['CO3', 2, 'carbonate'], ['SO4', 2, 'sulfate'], ['PO4', 3, 'phosphate']];
  const sub = s => s.replace(/\d+/g, '<sub>$&</sub>'), poly = s => /\d/.test(s) || s === 'OH';
  D.formula = (a, n, b, m) => { const f = (s, k) => k === 1 ? sub(s) : (poly(s) ? `(${sub(s)})` : s) + `<sub>${k}</sub>`; return f(a, n) + f(b, m); };
  D.pairOk = (a, b) => !(a[1] === 3 && ['CO3', 'S'].includes(b[0])) && !(a[0] === 'NH4' && ['OH', 'O', 'S'].includes(b[0])) && !(a[2] === 'copper(II)' && b[0] === 'S');
  G.add({
    id: 'formula', name: 'Formula factory', subject: S, lv: [3, 4], blurb: 'Pack ions so the charges cancel out.', how: 'Choose how many of each ion to put in the box. The total charge must be zero, with the smallest numbers that work. At Sec 3 to 4, you must know the charges.',
    play(c) {
      const all = D.plus.flatMap(a => D.minus.filter(b => D.pairOk(a, b)).map(b => [a, b])).filter(([a, b]) => c.k || (b[0] !== 'PO4' && a[0] !== 'NH4')), hard = shuffle(all.filter(([a, b]) => a[1] !== b[1])), easy = shuffle(all.filter(([a, b]) => a[1] === b[1]));
      c.rounds({ name: 'Order', items: shuffle([...hard.slice(0, 6), ...easy.slice(0, 2)]), show([a, b], done) {
        let n = 1, m = 1; const L = a[1] * b[1] / (a[1] === b[1] ? a[1] : 1), N = L / a[1], Q = L / b[1], sup = (q, s) => `<sup>${q > 1 ? q : ''}${s}</sup>`;
        c.stage(`<p class="g-clue">Make <b>${a[2]} ${b[2]}</b></p><div class="g-ions"></div><div class="g-goal small" aria-live="polite"></div>${[[a, '+', 'n'], [b, '−', 'm']].map(([x, s, k]) => `<div class="row g-step"><b>${sub(x[0])}${c.k ? '' : sup(x[1], s)} ion</b><button type="button" data-k="${k}" data-d="-1" aria-label="One fewer ${x[2]} ion">−</button><output data-v="${k}"></output><button type="button" data-k="${k}" data-d="1" aria-label="One more ${x[2]} ion">+</button></div>`).join('')}<button type="button" class="pri lg" data-go>Pack it</button>`);
        const draw = () => { c.$('.g-ions').innerHTML = times(n, () => `<span class="p">${sub(a[0])}${c.k ? '' : sup(a[1], '+')}</span>`).join('') + times(m, () => `<span class="q">${sub(b[0])}${c.k ? '' : sup(b[1], '−')}</span>`).join(''); c.$('[data-v=n]').textContent = n; c.$('[data-v=m]').textContent = m; c.$('.g-goal').innerHTML = D.formula(a[0], n, b[0], m); };
        c.$$('[data-k]').forEach(x => x.onclick = () => { const d = +x.dataset.d; if (x.dataset.k === 'n') n = Math.min(4, Math.max(1, n + d)); else m = Math.min(4, Math.max(1, m + d)); G.sfx('tap'); draw(); });
        c.$('[data-go]').onclick = e => { e.target.disabled = true; done(n === N && m === Q, { q: `What is the formula of ${a[2]} ${b[2]}?`, a: D.formula(a[0], N, b[0], Q).replace(/<sub>(\d+)<\/sub>/g, '_{$1}'), why: `${N} × (${a[1]}+) and ${Q} × (${b[1]}−) give +${L} and −${L}, so the total is zero.${n * a[1] === m * b[1] && n !== N ? ' Your charges cancel, but use the smallest whole numbers.' : ''}` }); };
        draw();
      } });
    },
  });

  // ---- Moon lander ----
  D.landQ = [
    () => pick([() => { const m = pick([500, 800, 1000, 1500, 2000]); return [`The lander has a mass of ${m} kg. The Moon pulls with 1.6 N on every kilogram. What is its weight on the Moon, in N?`, m * 1.6, `Weight = mass × gravitational field strength = ${m} × 1.6 = ${+(m * 1.6).toFixed(1)} N. The mass stays ${m} kg.`]; }, () => { const w = pick([800, 1200, 1600, 2400]); return [`The lander weighs ${w} N on the Moon. It moves down at a steady speed. What upward force must the engine give, in N?`, w, `At a steady speed the forces are balanced, so the engine force equals the weight: ${w} N.`]; }, () => { const w = pick([800, 1600, 2400]), t = w + pick([300, 500, 900]); return [`The lander weighs ${w} N and the engine pushes up with ${t} N. What is the size of the resultant force, in N?`, t - w, `The forces are opposite, so subtract: ${t} − ${w} = ${t - w} N, upwards.`]; }])(),
    () => pick([() => { const m = pick([500, 1000, 2000]), a = pick([.4, .9, 1.4, 2.4]); return [`A ${m} kg lander on the Moon (g = 1.6 N/kg) must accelerate upwards at ${a} m/s². What engine force is needed, in N?`, m * (1.6 + a), `Weight = ${m * 1.6} N. Resultant = ma = ${+(m * a).toFixed(1)} N. Engine force = ${m * 1.6} + ${+(m * a).toFixed(1)} = ${+(m * (1.6 + a)).toFixed(1)} N.`]; }, () => { const m = pick([500, 800, 1000]), a = pick([.4, .8, 1.2]); return [`A ${m} kg lander weighs ${m * 1.6} N on the Moon. The engine pushes up with ${+(m * (1.6 + a)).toFixed(1)} N. What is its acceleration, in m/s²?`, a, `Resultant = ${+(m * (1.6 + a)).toFixed(1)} − ${m * 1.6} = ${+(m * a).toFixed(1)} N. a = F ÷ m = ${+(m * a).toFixed(1)} ÷ ${m} = ${a} m/s².`]; }, () => { const v = pick([12, 18, 24, 30]), t = pick([3, 6]); return [`The lander slows from ${v} m/s to rest in ${t} s. What is the size of its deceleration, in m/s²?`, v / t, `a = change in speed ÷ time = ${v} ÷ ${t} = ${v / t} m/s².`]; }])(),
    () => pick([() => { const [v, s] = pick([[10, 25], [20, 50], [12, 36], [16, 64], [20, 80]]); return [`The lander falls at ${v} m/s and must stop in ${s} m at a constant rate. What size of deceleration is needed, in m/s²?`, v * v / (2 * s), `v² = u² + 2as, so a = ${v}² ÷ (2 × ${s}) = ${v * v / (2 * s)} m/s².`]; }, () => { const m = pick([1000, 2000]), v = pick([4, 6, 8]), t = pick([2, 4]); return [`A ${m} kg lander changes speed by ${v} m/s in ${t} s. What is the size of the average resultant force, in N?`, m * v / t, `F = change in momentum ÷ time = ${m} × ${v} ÷ ${t} = ${m * v / t} N.`]; }, () => { const u = pick([20, 25, 40]), q = pick([2000, 2500, 3000]); return [`An engine throws out gas at ${q} m/s relative to the lander, using ${u / 10} kg each second. What thrust does it give, in N?`, u / 10 * q, `Thrust = rate of change of momentum = ${u / 10} × ${q} = ${u / 10 * q} N.`]; }])(),
  ];
  G.add({
    id: 'lander', name: 'Moon lander', subject: S, lv: [3, 4, 5], blurb: 'Work out the forces, then land softly.', how: 'Answer a force question to fill your fuel tank. Then hold the engine button, or the space bar, to slow down. Touch down below 3 m/s. Watch the two force arrows.',
    play(c) {
      let trip = 0, landed = 0, right = 0; const N = 4;
      const next = () => {
        if (trip >= N) return c.end({ win: landed >= 2, title: `${landed} safe landing${landed === 1 ? '' : 's'} out of ${N}`, score: landed + right, max: N * 2, extra: `<p>${right} of ${N} force questions right.</p>` });
        trip++; c.say(''); c.hud({ Landing: `${trip} of ${N}`, Safe: landed }); const [q, a, why] = D.landQ[c.k](); c.stage('<div class="g-ask"></div>');
        c.number(c.$('.g-ask'), `<span class="g-qt">${G.txt(q)}</span>`, v => { const ok = Math.abs(v - a) < .011; G.sfx(ok ? 'good' : 'bad'); if (ok) right++; else c.miss(q, String(+a.toFixed(2)), why); c.next(c.$('.g-ask'), `<b>${ok ? 'Correct! Full tank.' : `Not quite. The answer is ${+a.toFixed(2)}. You get half a tank.`}</b> ${G.txt(why)}`, () => fly(ok ? 100 : 50), 'Start landing'); });
      };
      const fly = fuel => {
        const g = 1.6, T = 4.4; let h = 100 + trip * 10, v = 4 + trip * 2, on = false, over = false;
        c.stage(`<div class="g-split wide"><svg class="g-moon" viewBox="0 0 300 340" role="img" aria-label="Lander"><rect width="300" height="340" fill="#0f172a"/><g fill="#fff"><circle cx="40" cy="40" r="2"/><circle cx="250" cy="70" r="2"/><circle cx="90" cy="130" r="1.500"/><circle cx="220" cy="190" r="1.500"/><circle cx="60" cy="230" r="2"/></g><path d="M0 312q70-14 150-6t150-2v36H0z" fill="#94a3b8"/><g class="ship"><path class="fire" d="M142 32h16l-8 30z" fill="#f97316"/><path d="M134 0h32l10 30h-52z" fill="#facc15"/><rect x="142" y="8" width="16" height="10" rx="3" fill="#38bdf8"/><path d="M126 30l-10 20M174 30l10 20" stroke="#e2e8f0" stroke-width="4"/><path class="wt" d="M200 16v32m-6-8l6 8 6-8" stroke="#f87171" stroke-width="4" fill="none"/><path class="th" d="M100 46v-88m-6 8l6-8 6 8" stroke="#4ade80" stroke-width="4" fill="none"/></g><text x="292" y="22" text-anchor="end" font-size="12" fill="#f87171">red: weight</text><text x="292" y="38" text-anchor="end" font-size="12" fill="#4ade80">green: engine force</text></svg><div><p class="g-eq" id="gsp"></p><p id="gfu"></p><button type="button" class="pri lg g-hold">Hold for engine</button><p class="note">Safe speed: under 3 m/s</p></div></div>`);
        const b = c.$('.g-hold'), ship = c.$('.ship'), set = x => { on = x; }; b.onpointerdown = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* old browser */ } set(true); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => set(false); b.oncontextmenu = e => e.preventDefault();
        c.listen(document, 'keydown', e => { if (e.code === 'Space' && !over) { e.preventDefault(); set(true); } }); c.listen(document, 'keyup', e => { if (e.code === 'Space') set(false); }); c.listen(window, 'blur', () => set(false));
        const off = c.frame(dt => {
          if (document.hidden) return; const burn = on && fuel > 0; if (burn) fuel = Math.max(0, fuel - dt * 5.500); v += (g - (burn ? T : 0)) * dt; h -= v * dt; if (h > 145) { h = 145; v = Math.max(0, v); }
          ship.style.transform = `translateY(${256 - Math.max(0, h) * 1.7}px)`; c.$('.fire').style.opacity = c.$('.th').style.opacity = burn ? 1 : 0; document.getElementById('gsp').textContent = `${Math.abs(v).toFixed(1)} m/s ${v >= 0 ? 'down' : 'up'}`; document.getElementById('gfu').textContent = `Height ${Math.max(0, h).toFixed(0)} m. Fuel ${fuel.toFixed(0)}%`;
          if (h <= 0) { over = true; off(); const ok = v < 3; if (ok) landed++; G.sfx(ok ? 'win' : 'lose'); c.hud({ Landing: `${trip} of ${N}`, Safe: landed }); b.disabled = true; c.next(c.$('.g-say'), `<b>${ok ? 'Safe landing!' : 'Too fast!'}</b> You touched down at ${v.toFixed(1)} m/s. ${ok ? 'With the engine on, the resultant force was upwards, so you slowed to a safe speed.' : 'Engine off: weight speeds you up. Engine on: the resultant force is upwards, so you slow down.'}`, next, trip >= N ? 'Finish' : 'Next landing'); c.$('.g-say').className = 'g-say ' + (ok ? 'good' : 'bad'); }
        });
      };
      next();
    },
  });

  // ---- Sorting shuttle ----
  const set = (ask, bins, rows) => ({ ask, bins, items: rows.flatMap(([b, xs]) => xs.map(x => Array.isArray(x) ? [x[0], b, x[1]] : [x, b])) });
  D.sort = [[
    set('Which animal group is it?', ['Mammal', 'Bird', 'Fish', 'Insect'], [[0, [['Bat', 'A bat has fur and feeds its young with milk. Flying does not make it a bird.'], ['Whale', 'A whale breathes with lungs and feeds its young with milk.'], 'Hamster', ['Dolphin', 'A dolphin breathes air with lungs and gives birth to its young.']]], [1, [['Penguin', 'It has feathers and lays eggs, even though it cannot fly.'], ['Ostrich', 'It has feathers and a beak, even though it cannot fly.'], 'Pigeon']], [2, [['Seahorse', 'It has gills and fins, so it is a fish.'], 'Shark', 'Goldfish']], [3, [['Butterfly', 'It has six legs and three body parts.'], 'Ant', 'Grasshopper']]]),
    set('Will a magnet pull it?', ['Yes', 'No'], [[0, [['Iron nail', 'Iron is a magnetic material.'], ['Steel paper clip', 'Steel has iron in it.'], 'Nickel ring']], [1, [['Copper wire', 'Copper is a metal, but it is not magnetic.'], ['Aluminium foil', 'Aluminium is a metal, but it is not magnetic.'], ['Gold ring', 'Gold is a metal, but it is not magnetic.'], 'Plastic ruler', 'Wooden block']]]),
  ], [
    set('Does it conduct electricity?', ['Conductor', 'Insulator'], [[0, ['Steel spoon', 'Aluminium foil', ['Pencil lead', 'It is graphite, a form of carbon that conducts electricity.'], 'Copper coin']], [1, ['Rubber glove', 'Glass rod', 'Plastic ruler', ['Dry wood', 'Dry wood does not let electricity pass easily.']]]]),
    set('Which change of state is happening?', ['Melting', 'Freezing', 'Evaporation or boiling', 'Condensation'], [[0, ['An ice cube turns into water', 'Butter turns runny in a warm pan']], [1, ['Water turns to ice in a tray', ['Hot wax drips and turns hard', 'A liquid turns into a solid when it loses heat.']]], [2, ['Wet clothes dry in the sun', 'A puddle disappears']], [3, [['Water drops form outside a cold can', 'Water vapour in the warm air touches the cold can and loses heat.'], ['A mirror fogs up in the bathroom', 'Water vapour cools on the mirror into tiny water drops.'], 'Dew forms on grass at dawn']]]),
    set('Is the force a contact force?', ['Contact force', 'Non-contact force'], [[0, ['Friction between a shoe and the floor', 'You push a door', 'The pull of a stretched spring']], [1, ['Gravity pulls an apple down', 'A magnet pulls a steel pin across a gap']]]),
  ], [
    set('Element, compound or mixture?', ['Element', 'Compound', 'Mixture'], [[0, ['Gold', ['Oxygen gas', 'O₂ has only one kind of atom.'], 'Helium', 'Sulfur']], [1, ['Water', 'Carbon dioxide', ['Pure table salt', 'Sodium chloride has two elements chemically joined.'], 'Magnesium oxide']], [2, ['Air', 'Sea water', ['Brass', 'Brass is an alloy of copper and zinc. Its amounts can vary.'], 'Soil']]]),
    set('Acid, alkali or neutral?', ['Acid', 'Alkali', 'Neutral'], [[0, ['Vinegar', 'Lemon juice', ['Gastric juice', 'The stomach makes hydrochloric acid.']]], [1, ['Limewater', 'Soap solution', 'Sodium hydroxide solution']], [2, ['Pure water', 'Sodium chloride solution', ['Sugar solution', 'It is about pH 7. Tasting sweet does not make it an alkali.']]]]),
    set('Plant cell only, or both plant and animal cells?', ['Plant cell only', 'Both'], [[0, ['Cell wall', 'Chloroplast', ['Large central vacuole', 'Animal cells only have small, temporary vacuoles.']]], [1, ['Nucleus', 'Cell surface membrane', 'Cytoplasm']]]),
  ], [
    set('What kind of structure does it have?', ['Ionic', 'Simple molecular', 'Giant molecular', 'Metallic'], [[0, ['Sodium chloride', 'Magnesium oxide', 'Calcium chloride']], [1, ['Carbon dioxide', 'Methane', 'Iodine', ['Ammonia', 'It has strong covalent bonds inside each molecule but weak forces between molecules.']]], [2, ['Diamond', ['Graphite', 'It has giant layers of carbon atoms.'], ['Silicon dioxide', 'Unlike carbon dioxide, it is a giant structure.']]], [3, ['Copper', 'Aluminium']]]),
    set('Scalar or vector?', ['Scalar', 'Vector'], [[0, ['Mass', 'Speed', 'Distance', 'Energy', ['Time', 'Time has size but no direction.']]], [1, ['Weight', 'Velocity', 'Displacement', 'Acceleration', 'Force']]]),
    set('Aerobic respiration, or photosynthesis?', ['Aerobic respiration', 'Photosynthesis'], [[0, ['Uses oxygen', 'Happens in all living cells of a plant, day and night', 'Releases energy from glucose']], [1, ['Uses carbon dioxide', 'Needs chlorophyll', 'Makes glucose']]]),
  ], [
    set('Which functional group does it have?', ['Alcohol', 'Aldehyde', 'Ketone', 'Carboxylic acid', 'Ester'], [[0, ['Ethanol', 'CH₃CH(OH)CH₃']], [1, ['Ethanal', 'CH₃CH₂CHO']], [2, ['Propanone', 'CH₃COCH₂CH₃']], [3, ['Ethanoic acid', 'CH₃CH₂COOH']], [4, ['Methyl ethanoate', ['HCOOCH₂CH₃', 'Ethyl methanoate. The carbon joined to two oxygen atoms also joins an alkyl group through one of them.']]]]),
    set('Is it always conserved in an isolated collision?', ['Yes, always', 'Not always'], [[0, ['Total momentum', 'Total energy']], [1, [['Total kinetic energy', 'Kinetic energy is conserved only in elastic collisions.'], ['Speed of each object', 'Forces during the collision can change each one.']]]]),
    set('Where does this stage happen?', ['Cytosol', 'Mitochondrial matrix', 'Inner mitochondrial membrane'], [[0, ['Glycolysis', ['Lactate fermentation', 'It follows glycolysis when there is no oxygen.']]], [1, ['Link reaction', 'Krebs cycle']], [2, ['Electron transport chain', 'Oxidative phosphorylation']]]),
  ]];
  G.add({
    id: 'sorter', name: 'Sorting shuttle', subject: S, lv: [1, 2, 3, 4, 5], blurb: 'Send each thing to the right bay.', how: 'One thing arrives at a time. Tap the group it belongs to. Watch out for the ones that look like something else.',
    play(c) { const pool = D.sort[c.k], each = Math.ceil(12 / pool.length), items = shuffle(pool).flatMap(s => shuffle(s.items).slice(0, each).map(([t, b, w]) => ({ s, t, b, w }))); c.rounds({ name: 'Item', items, show({ s, t, b, w }, done, host) { c.stage(`<p class="g-clue">${esc(s.ask)}</p><div class="g-belt"><div class="g-item">${G.txt(t)}</div></div><div class="g-bins">${s.bins.map((n, i) => `<button type="button" data-b="${i}">${esc(n)}</button>`).join('')}</div>`); const bs = c.$$('[data-b]'); bs.forEach((x, i) => x.onclick = () => { bs.forEach(y => y.disabled = true); bs[b].classList.add('right'); if (i !== b) x.classList.add('wrong'); done(i === b, { q: `${s.ask} ${t}`, a: s.bins[b], why: w }); }); } }); },
  });

  // ---- Monster genetics ----
  // Phenotype counts for a cross, out of 4 (one gene) or 16 (two genes).
  D.cross = (p, q) => { const gam = g => g.length === 2 ? [g[0], g[1]] : [g[0] + g[2], g[0] + g[3], g[1] + g[2], g[1] + g[3]], out = {}; for (const a of gam(p)) for (const b of gam(q)) { const k = times(a.length, i => /[A-Z]/.test(a[i] + b[i]) ? 'D' : 'r').join(''); out[k] = (out[k] || 0) + 1; } return out; };
  G.add({
    id: 'genes', name: 'Monster genetics', subject: S, lv: [4, 5], blurb: 'Pick the parents that give the right babies.', how: 'Horns (H) are dominant to no horns (h). Choose the genotypes of both parents so the babies match the order, then hatch them. JC level adds a second gene, spots (S).',
    play(c) {
      const one = ['HH', 'Hh', 'hh'], two = one.flatMap(a => ['SS', 'Ss', 'ss'].map(b => a + b)), W1 = { D: 'with horns', r: 'without horns' }, W2 = { DD: 'horns and spots', Dr: 'horns, no spots', rD: 'no horns, spots', rr: 'no horns, no spots' }, W = c.k ? W2 : W1;
      const orders = c.k ? [['HhSs', 'HhSs'], ['HhSs', 'hhss'], ['HhSS', 'Hhss'], ['Hhss', 'hhSs'], ['HhSs', 'Hhss'], ['HHss', 'hhSS'], ['HhSs', 'hhSs']] : [['Hh', 'Hh'], ['Hh', 'hh'], ['hh', 'hh'], ['HH', 'hh', 'all'], ['Hh', 'Hh', 'n12'], ['Hh', 'hh', 'n10'], ['HH', 'Hh', 'half']];
      const same = (a, b) => ['D', 'r', 'DD', 'Dr', 'rD', 'rr'].every(k => (a[k] || 0) === (b[k] || 0));
      const kid = k => { const h = k[0] === 'D', s = k[1] === 'D'; return `<svg viewBox="0 0 60 60" aria-hidden="true">${h ? '<path d="M18 20L12 4l12 8zM42 20l6-16-12 8z" fill="#7c2d12"/>' : ''}<path d="M10 52C6 26 16 14 30 14s24 12 20 38z" fill="#4ade80"/>${s ? '<g fill="#15803d"><circle cx="18" cy="42" r="4"/><circle cx="41" cy="45" r="5"/><circle cx="30" cy="48" r="3"/></g>' : ''}<circle cx="23" cy="30" r="5" fill="#fff"/><circle cx="37" cy="30" r="5" fill="#fff"/><circle cx="24" cy="31" r="2.200"/><circle cx="38" cy="31" r="2.200"/></svg>`; };
      c.rounds({ name: 'Order', items: shuffle(orders).slice(0, 7), show([p, q, how], done) {
        const want = D.cross(p, q), n = c.k ? 16 : 4, L = c.k ? two : one; let a = L[0], b = L[0];
        const simple = () => { const v = Object.entries(want); let g = v.reduce((x, [, y]) => { while (y) [x, y] = [y, x % y]; return x; }, 0); return v.map(([k, x]) => `${x / g} ${W[k]}`).join(' : '); };
        const text = how === 'all' ? 'every baby has horns, and every baby carries the hidden allele h' : how === 'half' ? 'every baby has horns, but only half of them are Hh' : how === 'n12' ? 'out of 12 babies, about 9 have horns' : how === 'n10' ? 'out of 10 babies, about 5 have horns' : Object.keys(want).length === 1 ? `every baby has ${W[Object.keys(want)[0]].replace('with horns', 'horns').replace('without horns', 'no horns')}` : simple();
        const geno = (x, y) => { const o = {}; for (const i of x) for (const j of y) { const k = [i, j].sort().join(''); o[k] = (o[k] || 0) + 1; } return JSON.stringify(Object.entries(o).sort()); };
        c.stage(`<p class="g-clue">The order: <b>${text}</b></p><div class="g-par">${['a', 'b'].map((k, i) => `<div><span data-kid="${k}"></span><label>Parent ${i + 1}<select data-g="${k}">${L.map(x => `<option>${x}</option>`).join('')}</select></label></div>`).join('')}</div><button type="button" class="pri lg" data-go>Hatch the babies</button><div class="g-kids"></div>`);
        const look = g => D.cross(g, c.k ? 'hhss' : 'hh') && times(g.length / 2, i => /[A-Z]/.test(g[2 * i] + g[2 * i + 1]) ? 'D' : 'r').join(''), draw = () => { c.$('[data-kid=a]').innerHTML = kid(look(a)); c.$('[data-kid=b]').innerHTML = kid(look(b)); };
        c.$$('[data-g]').forEach(s => s.onchange = () => { if (s.dataset.g === 'a') a = s.value; else b = s.value; draw(); }); draw();
        c.$('[data-go]').onclick = e => { e.target.disabled = true; c.$$('select').forEach(s => s.disabled = true); const got = D.cross(a, b), ok = same(got, want) && (how === 'all' || how === 'half' ? geno(a, b) === geno(p, q) : true); c.$('.g-kids').innerHTML = Object.entries(got).flatMap(([k, x]) => times(x, () => kid(k))).join(''); const list = o => Object.entries(o).map(([k, x]) => `${x} of ${n} ${W[k]}`).join(', '); done(ok, { q: `Which parents give this: ${text}?`, a: `${p} × ${q}`, why: `${p} × ${q} gives ${list(want)}.${ok ? '' : ` Yours, ${a} × ${b}, gives ${list(got)}.`}` }); };
      } });
    },
  });
})(TT);
