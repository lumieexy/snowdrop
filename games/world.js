// Geography, Computing and mixed games.
(T => {
  const { esc, rint, pick, shuffle } = T, X = G.world = {}, times = (n, f) => Array.from({ length: n }, (_, i) => f(i));

  // ---- Pirate map ----
  const DIRS = { north: [0, 1], south: [0, -1], east: [1, 0], west: [-1, 0], 'north-east': [1, 1], 'north-west': [-1, 1], 'south-east': [1, -1], 'south-west': [-1, -1] };
  X.route = () => { for (;;) { let x = rint(0, 7), y = rint(0, 7), seen = new Set([x + ',' + y]), last = ''; const from = [x, y], say = [], n = rint(2, 3), four = Math.random() < .5; for (let i = 0; i < n; i++) { const d = pick(Object.keys(DIRS).filter(k => (!k.includes('-') || !four) && k !== last)), k = rint(1, 4); x += DIRS[d][0] * k; y += DIRS[d][1] * k; if (x < 0 || y < 0 || x > 7 || y > 7 || seen.has(x + ',' + y)) { say.length = 0; break; } seen.add(x + ',' + y); last = d; say.push(`${k} square${k > 1 ? 's' : ''} ${d}`); } if (say.length === n) return { from, say, to: [x, y] }; } };
  G.add({
    id: 'pirate', name: 'Pirate map', subject: 'Geography', lv: [2, 3, 4], blurb: 'Read the map to dig up treasure.', how: 'P5 to P6: follow compass directions. Sec 1 to 2: use four-figure grid references. Sec 3 to 4: use six-figure ones. Tap the map where you want to dig.',
    play(c) {
      const S = 42, O = 34, base = [rint(1, 8) * 10, rint(1, 8) * 10];
      const items = times(8, () => c.k === 0 ? X.route() : c.k === 1 ? { to: [rint(0, 7), rint(0, 7)] } : { to: [rint(0, 7), rint(0, 7)], t: [rint(2, 8), rint(2, 8)] });
      c.rounds({ name: 'Dig', items, show(r, done) {
        const px = v => O + v * S, py = v => O + (8 - v) * S, p2 = n => String(n).padStart(2, '0'), E = base[0] + r.to[0], N = base[1] + r.to[1], ref = c.k === 1 ? `${p2(E)}${p2(N)}` : c.k === 2 ? `${p2(E)}${r.t[0]}${p2(N)}${r.t[1]}` : '';
        const goal = c.k === 2 ? [r.to[0] + r.t[0] / 10, r.to[1] + r.t[1] / 10] : [r.to[0] + .5, r.to[1] + .5];
        c.stage(`<p class="g-clue">${c.k ? `The treasure is at grid reference <b>${ref}</b>.` : `Start at the ship. Go <b>${r.say.join(', then ')}</b>.`}</p><svg class="g-map8" viewBox="0 0 ${O * 2 + S * 8} ${O * 2 + S * 8}" role="img" aria-label="Map grid"><rect width="100%" height="100%" rx="10" fill="#bae6fd"/><path d="M80 90q70-60 150-30t110 80q10 120-80 170t-160-20Q40 200 80 90z" fill="#d9f99d" stroke="#fcd34d" stroke-width="10"/><path d="M190 120l24-40 24 40zM230 140l20-34 20 34z" fill="#a8a29e"/><path d="M130 260q50-40 90 0t70-30" stroke="#38bdf8" stroke-width="7" fill="none"/>${times(9, i => `<path d="M${px(i)} ${py(8)}V${py(0)}M${px(0)} ${py(i)}H${px(8)}" stroke="#1e3a8a" stroke-width="1.300" opacity=".65"/>${c.k ? `<text x="${px(i)}" y="${py(0) + 20}" text-anchor="middle" font-size="13" font-weight="800" fill="#1e3a8a">${p2(base[0] + i)}</text><text x="${px(0) - 6}" y="${py(i) + 5}" text-anchor="end" font-size="13" font-weight="800" fill="#1e3a8a">${p2(base[1] + i)}</text>` : ''}`).join('')}${c.k ? '' : `<g transform="translate(${px(r.from[0]) + 21} ${py(r.from[1]) - 21})"><path d="M-14 4h28l-6 9h-16z" fill="#7c2d12"/><path d="M0 3v-18l13 14z" fill="#fff" stroke="#14161f"/></g><g transform="translate(${px(8) + 15} 24)"><path d="M0-14l6 16-6-4-6 4z" fill="#dc2626"/><text y="16" text-anchor="middle" font-size="12" font-weight="800">N</text></g>`}<g class="hits"></g></svg>`);
        const svg = c.$('.g-map8'); let used = false;
        svg.onpointerdown = e => { if (used) return; const R = svg.getBoundingClientRect(), k = (O * 2 + S * 8) / R.width, x = ((e.clientX - R.left) * k - O) / S, y = 8 - ((e.clientY - R.top) * k - O) / S; if (x < 0 || y < 0 || x > 8 || y > 8) return; used = true; const ok = c.k === 2 ? Math.hypot(x - goal[0], y - goal[1]) <= .24 : Math.floor(x) === r.to[0] && Math.floor(y) === r.to[1]; c.$('.hits').innerHTML = `<path d="M${px(x) - 9} ${py(y) - 9}l18 18m0-18l-18 18" stroke="${ok ? '#15803d' : '#dc2626'}" stroke-width="5"/>${ok ? '' : `<circle cx="${px(goal[0])}" cy="${py(goal[1])}" r="14" fill="none" stroke="#15803d" stroke-width="5"/>`}`; const mine = c.k === 1 ? ` You dug in ${p2(base[0] + Math.floor(x))}${p2(base[1] + Math.floor(y))}.` : ''; done(ok, { q: c.k ? `Find grid reference ${ref}.` : `Start at the ship. Go ${r.say.join(', then ')}.`, why: c.k === 0 ? 'North is up, east is right. Count squares from the ship, but do not count the square you start in.' : c.k === 1 ? `Eastings first, along the bottom: ${p2(E)}. Then northings, up the side: ${p2(N)}. The lines meet at the bottom left corner of the square.${ok ? '' : mine}` : `Eastings ${p2(E)}${r.t[0]}: line ${p2(E)}, then ${r.t[0]} tenths to the right. Northings ${p2(N)}${r.t[1]}: line ${p2(N)}, then ${r.t[1]} tenths up.` }); };
      } });
    },
  });

  // ---- Climate match ----
  X.climates = {
    'Equatorial': { t: [26, 27, 27, 28, 28, 28, 28, 28, 27, 27, 27, 26], r: [240, 170, 190, 180, 170, 160, 160, 170, 170, 190, 250, 290], why: 'It is hot all year with a very small temperature range, and heavy rain in every month.' },
    'Tropical monsoon': { t: [24, 25, 27, 29, 30, 29, 27, 27, 28, 28, 27, 25], r: [5, 5, 10, 20, 90, 480, 640, 460, 300, 90, 20, 5], why: 'It is hot all year, but rain falls mostly in one wet season. The other months are very dry.' },
    'Hot desert': { t: [13, 15, 19, 24, 29, 33, 35, 34, 31, 26, 19, 14], r: [6, 4, 4, 2, 1, 0, 0, 0, 0, 1, 3, 6], why: 'There is almost no rain in any month. The whole year has less than 250 mm.' },
    'Mediterranean': { t: [8, 9, 11, 14, 18, 23, 26, 26, 22, 17, 13, 9], r: [85, 75, 65, 50, 30, 12, 5, 8, 30, 75, 100, 100], why: 'Summers are hot and dry. Winters are mild and wet.' },
    'Cool temperate': { t: [4, 4, 6, 9, 12, 15, 17, 17, 14, 11, 7, 5], r: [80, 60, 60, 55, 55, 60, 60, 70, 75, 85, 85, 90], why: 'Summers are cool, winters are cold but not freezing, and some rain falls in every month.' },
  };
  G.add({
    id: 'climate', name: 'Climate match', subject: 'Geography', lv: [3, 4], blurb: 'Read a climate graph and work out the place.', how: 'Bars show rainfall and the red line shows temperature. Answer each question from the graph.',
    play(c) {
      const M = 'January February March April May June July August September October November December'.split(' '), names = Object.keys(X.climates), kinds = c.k ? ['type', 'range', 'type', 'month', 'type', 'season', 'type', 'range'] : ['type', 'month', 'type', 'range', 'type', 'type', 'month', 'type'], order = [...shuffle(names), ...shuffle(names)];
      c.rounds({ name: 'Graph', items: kinds.map((k, i) => ({ k, n: k === 'month' && order[i] === 'Hot desert' ? 'Mediterranean' : order[i] })), show({ k, n }, done) {
        const b = X.climates[n], t = b.t, rain = b.r.map(v => v < 15 ? v : Math.round(v * (1 + (Math.random() - .5) * .16))), top = Math.max(100, Math.ceil(Math.max(...rain) / 100) * 100), w = i => 48 + i * 37, Yr = v => 230 - v / top * 190, Yt = v => 230 - v / 40 * 190;
        const wet = rain.indexOf(Math.max(...rain)), max = Math.max(...t), min = Math.min(...t); let q, xs, a, why = b.why;
        if (k === 'type') { q = 'What type of climate is this?'; a = n; xs = shuffle([n, ...shuffle(names.filter(x => x !== n)).slice(0, 3)]); }
        else if (k === 'month') { q = 'Which month has the most rain?'; a = M[wet]; xs = shuffle([a, ...shuffle(M.filter((m, i) => i !== wet && rain[i] < rain[wet] * .85)).slice(0, 3)]); why = `Look for the tallest bar, and read its rainfall on the right side: about ${rain[wet]} mm in ${a}.`; }
        else if (k === 'range') { q = 'What is the annual temperature range?'; a = `${max - min} °C`; const o = new Set([`${max} °C`, `${min} °C`, `${max - min + 4} °C`, `${max + min} °C`, `${max - min + 7} °C`]); o.delete(a); xs = shuffle([a, ...[...o].slice(0, 3)]); why = `Highest monthly temperature minus lowest: ${max} − ${min} = ${max - min} °C.`; }
        else { q = 'Which description fits this graph?'; const D = { 'Equatorial': 'Hot and wet all year', 'Tropical monsoon': 'Hot all year, with one clear wet season', 'Hot desert': 'Almost no rain in any month', 'Mediterranean': 'Hot, dry summers and mild, wet winters', 'Cool temperate': 'Cool summers, with some rain in every month' }; a = D[n]; xs = shuffle([a, ...shuffle(names.filter(x => x !== n)).slice(0, 3).map(x => D[x])]); }
        c.stage(`<p class="g-clue">${q}</p><svg class="g-clim" viewBox="0 0 540 275" role="img" aria-label="Climate graph. Temperatures ${t.join(', ')} °C. Rainfall ${rain.join(', ')} mm."><rect width="540" height="275" rx="10" fill="#fff"/>${times(5, i => `<path d="M44 ${230 - i * 47.5}H494" stroke="#cbd5e1"/><text x="38" y="${234 - i * 47.5}" text-anchor="end" font-size="12" fill="#b91c1c">${i * 10}</text><text x="500" y="${234 - i * 47.5}" font-size="12" fill="#0369a1">${top / 4 * i}</text>`).join('')}<text x="6" y="22" font-size="12" font-weight="700" fill="#b91c1c">°C</text><text x="506" y="22" font-size="12" font-weight="700" fill="#0369a1">mm</text>${rain.map((v, i) => `<rect x="${w(i)}" y="${Yr(v)}" width="27" height="${230 - Yr(v)}" fill="#38bdf8"/><text x="${w(i) + 13}" y="250" text-anchor="middle" font-size="13" fill="#14161f">${M[i][0]}</text>`).join('')}<path d="M${t.map((v, i) => `${w(i) + 13} ${Yt(v)}`).join('L')}" fill="none" stroke="#dc2626" stroke-width="4"/>${t.map((v, i) => `<circle cx="${w(i) + 13}" cy="${Yt(v)}" r="4" fill="#dc2626"/>${k === 'range' && (v === max && t.indexOf(max) === i || v === min && t.indexOf(min) === i) ? `<text x="${w(i) + 13}" y="${Yt(v) - 9}" text-anchor="middle" font-size="13" font-weight="800" fill="#b91c1c">${v}</text>` : ''}`).join('')}</svg><div class="g-bins small">${xs.map((x, i) => `<button type="button" data-i="${i}">${x}</button>`).join('')}</div>`);
        const bs = c.$$('[data-i]'); bs.forEach((x, i) => x.onclick = () => { bs.forEach(y => y.disabled = true); bs[xs.indexOf(a)].classList.add('right'); if (xs[i] !== a) x.classList.add('wrong'); done(xs[i] === a, { q: `${q} (${n})`.replace(k === 'type' ? ` (${n})` : '', ''), a, why }); });
      } });
    },
  });

  // ---- Flood city ----
  X.build = {
    drains: ['Wider drains', 30, { rain: 30 }, 'carry storm water away faster'], garden: ['Rain gardens and parks', 20, { rain: 15 }, 'let water soak in and slow it down'], tank: ['Underground storage tank', 45, { rain: 45 }, 'holds water back until the storm passes'], barrier: ['Tidal barrier', 45, { tide: 45 }, 'keeps high sea water out'], wall: ['Raised sea wall', 25, { tide: 25 }, 'blocks waves and high tides'], warn: ['Flood warning system', 15, { rain: 8, tide: 8 }, 'gives people time to move and protect their homes'],
  };
  G.add({
    id: 'flood', name: 'Flood city', subject: 'Geography', lv: [3, 4], blurb: 'Five storm seasons. One budget. Keep the city dry.', how: 'Each year, read the forecast and choose what to build. Then the storm comes. Rain floods need drains and storage. High tides need barriers. Save at least 60 of 100 homes. At Sec 3 to 4, storms are stronger and defences need upkeep.',
    play(c) {
      let year = 0, homes = 100, cash = c.k ? 55 : 60; const have = [], hard = 0, need = c.k ? 55 : 60;
      const power = t => have.reduce((s, k) => s + (X.build[k][2][t] || 0), 0), hud = () => c.hud({ Year: `${Math.min(5, year + 1)} of 5`, Homes: homes, Budget: `$${cash}m` });
      const city = lvl => `<svg class="g-city" viewBox="0 0 520 150" role="img" aria-label="City with ${homes} homes safe"><rect width="520" height="150" fill="#bae6fd"/><rect y="118" width="430" height="32" fill="#86efac"/><rect x="430" y="112" width="90" height="38" fill="#2563eb"/>${times(10, i => `<g opacity="${i < homes / 10 ? 1 : .25}"><rect x="${14 + i * 40}" y="${60 + i * 17 % 30}" width="30" height="${58 - i * 17 % 30}" fill="${['#f97316', '#facc15', '#a78bfa', '#f472b6'][i % 4]}"/><path d="M${20 + i * 40} ${78 + i * 17 % 20}h6M${32 + i * 40} ${78 + i * 17 % 20}h6" stroke="#fff" stroke-width="5"/></g>`).join('')}${have.includes('wall') || have.includes('barrier') ? `<rect x="424" y="${have.includes('barrier') ? 82 : 96}" width="11" height="54" fill="#475569"/>` : ''}${have.includes('garden') ? '<g fill="#16a34a"><circle cx="412" cy="106" r="11"/><circle cx="8" cy="108" r="11"/></g>' : ''}${have.includes('drains') || have.includes('tank') ? '<rect x="10" y="132" width="400" height="10" rx="4" fill="#1e293b"/>' : ''}<rect class="water" x="0" y="${150 - lvl}" width="430" height="${lvl}" fill="#2563eb" opacity=".6"/></svg>`;
      const turn = () => {
        if (year >= 5 || homes <= 0) return c.end({ win: homes >= 60, title: homes >= 60 ? `You saved ${homes} homes!` : `Only ${homes} homes stayed safe`, score: homes, max: 100, extra: `<p>You built: ${have.map(k => X.build[k][0].toLowerCase()).join(', ') || 'nothing'}.</p><p>Notice: a mix of hard structures and natural ways to slow water usually works better than one big project.</p>` });
        const r = rint(20, 50) + year * 7 + hard, t = rint(10, 40) + year * 6 + hard, wetter = r > t, off = v => Math.max(5, Math.round((v + rint(-6, 6)) / 5) * 5), fr = off(r), ft = off(t);
        const shop = () => { hud(); c.stage(`${city(0)}<p class="g-clue">Forecast: rain flood risk <b>${fr}</b>, high tide risk <b>${ft}</b></p><p>Your defences: rain <b>${power('rain')}</b>, tide <b>${power('tide')}</b></p><div class="g-tests">${Object.entries(X.build).map(([k, [n, cost, e]]) => `<button type="button" data-k="${k}" ${have.includes(k) || cost > cash ? 'disabled' : ''}><b>${n} ${have.includes(k) ? '(built)' : `$${cost}m`}</b><span>${Object.entries(e).map(([a, b]) => `+${b} ${a}`).join(', ')}</span></button>`).join('')}</div><button type="button" class="pri lg" data-go>Let the storm come</button>`); c.$$('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; cash -= X.build[k][1]; have.push(k); G.sfx('tap'); c.say(`<b>Built.</b> ${X.build[k][0]}: ${X.build[k][3]}.`, 'good'); shop(); }); c.$('[data-go]').onclick = storm; };
        const storm = () => {
          const a = Math.max(0, r - power('rain')), b = Math.max(0, t - power('tide')), lost = Math.min(homes, Math.round((a + b) * .45)); homes -= lost; year++; const pay = need - (c.k ? have.length * 3 : 0); cash += pay - 20; G.sfx(lost > 8 ? 'bad' : 'good');
          c.stage(`${city(Math.min(80, (a + b) * 1.1))}<div class="next"></div>`); hud(); c.say('');
          c.next(c.$('.next'), `<b>${lost ? `${lost} homes flooded.` : 'Every home stayed dry!'}</b> Rain ${r} against your ${power('rain')}. Tide ${t} against your ${power('tide')}. ${lost ? (a > b ? 'Most of the water came from rain that could not drain away.' : 'Most of the water came from the sea.') : 'Your defences were stronger than the storm.'} ${year < 5 ? `You get $${pay - 20}m for next year${c.k && have.length ? `, after paying $${have.length * 4}m for upkeep` : ''}.` : ''}`, turn, year >= 5 ? 'See result' : 'Next year');
        };
        shop();
      };
      turn();
    },
  });

  // ---- Plate shift ----
  X.plates = [
    ['fold mountains, such as the Himalayas', ['cont', 'cont', 'in'], 'Two continental plates collide. Neither sinks easily, so the rocks fold and are pushed up.'],
    ['an ocean trench with volcanoes along the coast, such as the Andes', ['ocean', 'cont', 'in'], 'The denser oceanic plate sinks under the continental plate. A trench forms, and magma rises to form volcanoes on land.'],
    ['a chain of volcanic islands beside a deep trench, such as the Mariana Islands', ['ocean', 'ocean', 'in'], 'One oceanic plate sinks under the other. Magma rises through the sea floor to form a line of volcanic islands.'],
    ['a mid-ocean ridge', ['ocean', 'ocean', 'out'], 'Oceanic plates move apart. Magma rises to fill the gap and forms new sea floor.'],
    ['a rift valley on land, such as in East Africa', ['cont', 'cont', 'out'], 'Continental plates pull apart. The land between the faults drops down.'],
    ['strong earthquakes but no volcanoes, along a fault such as the San Andreas', [null, null, 'slide'], 'Plates slide past each other. They stick, then slip, which causes earthquakes. No plate sinks or opens a gap, so there is no magma.'],
  ];
  G.add({
    id: 'plates', name: 'Plate shift', subject: 'Geography', lv: [4], blurb: 'Move two plates to make the landform.', how: 'Choose the type of each plate and how they move. Then press Move to see what you make.',
    play(c) {
      c.rounds({ name: 'Landform', items: shuffle(X.plates), show([name, want, why], done) {
        const s = { a: 'ocean', b: 'cont', m: 'in' }, P = { ocean: ['Oceanic', '#475569', 24], cont: ['Continental', '#b45309', 44] };
        c.stage(`<p class="g-clue">Make <b>${name}</b></p><svg class="g-plate" viewBox="0 0 520 190" role="img" aria-label="Two plates"></svg><div class="g-pick">${[['a', 'Left plate', [['ocean', 'Oceanic'], ['cont', 'Continental']]], ['b', 'Right plate', [['ocean', 'Oceanic'], ['cont', 'Continental']]], ['m', 'Movement', [['in', 'Towards each other'], ['out', 'Away from each other'], ['slide', 'Sliding past each other']]]].map(([k, n, o]) => `<label>${n}<select data-k="${k}">${o.map(([v, t]) => `<option value="${v}"${s[k] === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`).join('')}</div><button type="button" class="pri lg" data-go>Move the plates</button>`);
        const draw = moved => {
          const [, ca, ha] = P[s.a], [, cb, hb] = P[s.b], y = 100, dx = !moved ? 0 : s.m === 'in' ? 16 : s.m === 'out' ? -22 : 0, sinkA = moved && s.m === 'in' && s.a === 'ocean', sinkB = moved && s.m === 'in' && s.b === 'ocean' && s.a === 'cont';
          const top = k => k === 'cont' ? y - 20 : y, block = (x0, x1, k, col, h) => `<path d="M${x0} ${top(k)}H${x1}V${top(k) + h}H${x0}z" fill="${col}"/>`; const vol = (x, y0) => `<path d="M${x - 26} ${y0}L${x - 6} ${y0 - 42}h12L${x + 26} ${y0}z" fill="#78716c"/><path d="M${x - 6} ${y0 - 42}h12l-2 14-5-5-4 8z" fill="#ef4444"/>`;
          let extra = ''; if (moved && s.m === 'in') { if (s.a === 'cont' && s.b === 'cont') extra = `<path d="M190 82l32-52 20 28 22-44 26 46 18-26 28 48z" fill="#a8a29e"/><path d="M252 28l12-14 13 22-13 6z" fill="#fff"/>`; else { const left = sinkB, X0 = left ? 300 : 220, u = left ? -1 : 1; extra = `<path d="M${X0} ${y}q${u * 60} 10 ${u * 110} 86l${u * -36} 4q${u * -30}-66 ${u * -74}-66z" fill="${left ? cb : ca}"/>${vol(left ? 170 : 350, top(left ? s.a : s.b))}<path d="M${left ? 170 : 350} 160q8-26 0-50" stroke="#ef4444" stroke-width="7" fill="none"/>`; } } if (moved && s.m === 'out') extra = `<path d="M260 185q-14-40 0-${s.a === 'cont' && s.b === 'cont' ? 50 : 84}q14 40 0 84z" fill="#ef4444"/>`; if (moved && s.m === 'slide') extra = `<path d="M260 60l-9 28 18 14-16 26 12 30" stroke="#facc15" stroke-width="6" fill="none"/><path d="M130 60h-50m10-8l-10 8 10 8M390 60h50m-10-8l10 8-10 8" stroke="#dc2626" stroke-width="5" fill="none"/>`;
          c.$('.g-plate').innerHTML = `<rect width="520" height="190" fill="#e0f2fe"/><rect y="86" width="520" height="104" fill="#fdba74"/>${s.a === 'ocean' ? `<rect y="70" width="${260 + dx}" height="32" fill="#38bdf8"/>` : ''}${s.b === 'ocean' ? `<rect x="${260 - dx}" y="70" width="${260 + dx}" height="32" fill="#38bdf8"/>` : ''}${block(0, sinkA ? 224 : 256 + Math.min(0, dx), s.a, ca, ha)}${block(sinkB ? 296 : 264 - Math.min(0, dx), 520, s.b, cb, hb)}${extra}<text x="90" y="${top(s.a) + 17}" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${P[s.a][0]}</text><text x="440" y="${top(s.b) + 17}" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${P[s.b][0]}</text>`;
        };
        draw(false); c.$$('[data-k]').forEach(x => x.onchange = () => { s[x.dataset.k] = x.value; draw(false); });
        c.$('[data-go]').onclick = e => { e.target.disabled = true; c.$$('select').forEach(x => x.disabled = true); draw(true); const pair = [s.a, s.b].sort().join(), ok = s.m === want[2] && (!want[0] || pair === [want[0], want[1]].sort().join()), names = { cont: 'continental', ocean: 'oceanic' }; const made = X.plates.find(p => p[1][2] === s.m && (!p[1][0] || [p[1][0], p[1][1]].sort().join() === pair)); done(ok, { q: `How do plates make ${name}?`, a: want[0] ? `${names[want[0]]} and ${names[want[1]]} plates moving ${want[2] === 'in' ? 'towards' : 'away from'} each other` : 'plates sliding past each other', why: why + (!ok && made ? ` You made ${made[0]}.` : '') }); };
      } });
    },
  });

  // ---- Bit lights ----
  const bin = (n, w) => n.toString(2).padStart(w, '0');
  X.bits = [
    () => { const n = rint(3, 15); return { w: 4, n, ask: `Make the number ${n}`, why: `${n} = ${[8, 4, 2, 1].filter(b => n & b).join(' + ')}, so ${bin(n, 4)}.` }; },
    () => { const n = rint(20, 250); return { w: 8, n, ask: `Make the number ${n}`, why: `${n} = ${[128, 64, 32, 16, 8, 4, 2, 1].filter(b => n & b).join(' + ')}, so ${bin(n, 8)}.` }; },
    () => { if (Math.random() < .5) { const n = rint(20, 250), h = n.toString(16).toUpperCase().padStart(2, '0'); return { w: 8, n, ask: `Make the hexadecimal number ${h}`, why: `Each hex digit is four bits: ${h[0]} = ${bin(n >> 4, 4)} and ${h[1]} = ${bin(n & 15, 4)}.` }; } const m = rint(3, 100), n = 256 - m; return { w: 8, n, ask: `Make −${m} in 8-bit two's complement`, why: `Write ${m} as ${bin(m, 8)}, flip every bit to get ${bin(255 - m, 8)}, then add 1: ${bin(n, 8)}.`, neg: 1 }; },
  ];
  G.add({
    id: 'bits', name: 'Bit lights', subject: 'Computing', lv: [3, 4, 5], blurb: 'Switch lights on and off to write numbers in binary.', how: 'Each light is one bit. Its value is written under it. Tap the lights so the total makes the number. JC level uses hexadecimal and negative numbers.',
    play(c) { c.rounds({ name: 'Number', items: times(8, () => X.bits[c.k]()), show(r, done) { let v = 0; c.stage(`<p class="g-clue">${r.ask}</p><div class="g-bits">${times(r.w, i => { const b = 2 ** (r.w - 1 - i); return `<button type="button" data-b="${b}" aria-pressed="false" aria-label="Bit worth ${b}"><b>0</b><small>${r.neg && !i ? '−' : ''}${b}</small></button>`; }).join('')}</div><button type="button" class="pri lg" data-go>Check</button>`); c.$$('[data-b]').forEach(b => b.onclick = () => { v ^= +b.dataset.b; const on = !!(v & +b.dataset.b); b.setAttribute('aria-pressed', on); b.firstChild.textContent = on ? 1 : 0; G.sfx('tap'); }); c.$('[data-go]').onclick = e => { e.target.disabled = true; c.$$('[data-b]').forEach(b => b.disabled = true); done(v === r.n, { q: r.ask, a: bin(r.n, r.w), why: r.why + (v === r.n ? '' : ` You made ${bin(v, r.w)}.`) }); }; } }); },
  });

  // ---- Robot maze ----
  const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
  X.parse = p => { const out = []; let depth = 0, start = -1; for (let i = 0; i < p.length; i++) { if (p[i] === '[') { if (depth) return null; depth = 1; start = out.length; } else if (p[i] === ']') { if (!depth) return null; const b = out.slice(start); out.push(...b, ...b); depth = 0; } else out.push(p[i]); } return depth ? null : out; };
  X.walk = (m, prog) => { let [x, y, d] = m.at; const path = [[x, y, d]]; for (const k of prog) { if (k === 'L') d--; else if (k === 'R') d++; else { const a = x + DX[(d % 4 + 4) % 4], b = y + DY[(d % 4 + 4) % 4]; if (!m.open.has(a + ',' + b)) { path.push([x, y, d, 1]); return path; } x = a; y = b; } path.push([x, y, d]); if (x === m.goal[0] && y === m.goal[1]) break; } return path; };
  X.maze = k => {
    for (;;) {
      const N = k ? 6 : 5, at = [rint(0, N - 1), rint(0, N - 1), rint(0, 3)]; let prog;
      if (k === 2) { const b = times(rint(3, 4), () => pick(['F', 'F', 'L', 'R'])); if (b.filter(x => x === 'F').length < 1 || !b.some(x => x !== 'F') || /LR|RL/.test(b.join(''))) continue; prog = [...b, ...b, ...b]; } else { prog = []; for (let i = 0; i < (k ? 4 : 3); i++) { if (i) prog.push(pick(['L', 'R'])); prog.push(...times(rint(1, 3), () => 'F')); } }
      let [x, y, d] = at; const open = new Set([x + ',' + y]); let ok = true; for (const s of prog) { if (s === 'L') d = (d + 3) % 4; else if (s === 'R') d = (d + 1) % 4; else { x += DX[d]; y += DY[d]; const key = x + ',' + y; if (x < 0 || y < 0 || x >= N || y >= N || open.has(key)) { ok = false; break; } open.add(key); } }
      if (!ok || open.size < (k ? 6 : 5) || (k === 2 && prog.at(-1) !== 'F')) continue;
      const goal = [x, y]; if (k < 2) for (let i = 0; i < 5; i++) open.add(rint(0, N - 1) + ',' + rint(0, N - 1)); // some side paths
      return { N, at, goal, open, max: k === 2 ? prog.length / 3 + 2 : prog.length + 3, sample: k === 2 ? ['[', ...prog.slice(0, prog.length / 3), ']'] : prog };
    }
  };
  G.add({
    id: 'robot', name: 'Robot maze', subject: 'Computing', lv: [1, 2, 3], blurb: 'Write a program to drive the robot to its battery.', how: 'Tap commands to build the program, then press Run. Turning does not move the robot. At Sec 1 to 2 you have few blocks, so use a Repeat 3 times loop.',
    play(c) {
      const NAME = { F: 'Forward', L: 'Turn left', R: 'Turn right', '[': 'Repeat 3 times: start', ']': 'Repeat: end' }, SY = { F: '↑', L: '↰', R: '↱', '[': '3× {', ']': '}' };
      c.rounds({ name: 'Maze', items: times(6, () => X.maze(c.k)), show(m, done) {
        let prog = [], tries = 3, busy = false; const S = 300 / m.N, T0 = ([x, y, d]) => `translate(${x * S + S / 2}px,${y * S + S / 2}px) rotate(${d * 90}deg)`;
        c.stage(`<div class="g-split wide"><svg class="g-maze" viewBox="-3 -3 306 306" role="img" aria-label="Maze"><rect x="-3" y="-3" width="306" height="306" rx="8" fill="#334155"/>${[...m.open].map(k => { const [x, y] = k.split(',').map(Number); return `<rect x="${x * S + 2}" y="${y * S + 2}" width="${S - 4}" height="${S - 4}" rx="6" fill="#f1f5f9"/>`; }).join('')}<g transform="translate(${m.goal[0] * S + S / 2} ${m.goal[1] * S + S / 2})"><rect x="-11" y="-14" width="22" height="30" rx="4" fill="#22c55e" stroke="#14532d" stroke-width="2"/><rect x="-5" y="-19" width="10" height="6" fill="#14532d"/><path d="M2-8l-7 11h5l-2 9 7-12h-5z" fill="#fef08a"/></g><g class="bot"><rect x="-16" y="-14" width="32" height="28" rx="7" fill="#38bdf8" stroke="#0c4a6e" stroke-width="2.500"/><path d="M0-24l8 11h-16z" fill="#ef4444"/><circle cx="-6" cy="-3" r="3.500" fill="#fff"/><circle cx="6" cy="-3" r="3.500" fill="#fff"/></g></svg><div><div class="g-tiles">${(c.k === 2 ? 'FLR[]' : 'FLR').split('').map(k => `<button type="button" data-c="${k}" aria-label="${NAME[k]}">${SY[k]} <small>${NAME[k]}</small></button>`).join('')}</div><p><b>Your program</b> <span id="gblk"></span></p><div class="g-prog" aria-live="polite"></div><div class="row"><button type="button" data-undo>Undo</button><button type="button" data-clear>Clear</button><button type="button" class="pri" data-go>Run</button></div><p class="note" id="gtry"></p></div></div>`);
        const bot = c.$('.bot'); bot.style.transform = T0(m.at);
        const draw = () => { c.$('.g-prog').innerHTML = prog.map(k => `<span title="${NAME[k]}">${SY[k]}</span>`).join('') || '<small>Empty</small>'; document.getElementById('gblk').textContent = `${prog.length} of ${m.max} blocks`; document.getElementById('gtry').textContent = `Runs left: ${tries}`; c.$$('[data-c]').forEach(b => b.disabled = busy || prog.length >= m.max); c.$('[data-go]').disabled = busy || !prog.length; };
        c.$$('[data-c]').forEach(b => b.onclick = () => { prog.push(b.dataset.c); G.sfx('tap'); draw(); }); c.$('[data-undo]').onclick = () => { if (!busy) { prog.pop(); draw(); } }; c.$('[data-clear]').onclick = () => { if (!busy) { prog = []; draw(); } };
        c.$('[data-go]').onclick = () => {
          const run = X.parse(prog); if (!run) return c.say('Each repeat needs one start and one end, and it cannot sit inside another repeat here.', 'bad');
          busy = true; tries--; draw(); c.say(''); const path = X.walk(m, run); let i = 0;
          const step = () => { const p = path[i++]; if (!p) { const [x, y] = path.at(-1), ok = x === m.goal[0] && y === m.goal[1]; if (ok) return done(true, { why: `Your program used ${prog.length} blocks.` }); if (!tries) return done(false, { q: 'Drive the robot through the maze.', a: m.sample.map(k => SY[k]).join(' ') }); c.say(path.at(-1)[3] ? 'Bump! The robot hit a wall. Check which way it faces before that step.' : 'The program ended before the battery. Add to it or change it.', 'bad'); G.sfx('bad'); return c.after(900, () => { bot.style.transform = T0(m.at); busy = false; draw(); }); } bot.style.transform = T0(p); c.after(330, step); }; step();
        };
        draw();
      } });
    },
  });

  // ---- Logic lock ----
  // Expressions as trees: 'A' or [gate, left, right]
  const OPS = { AND: (a, b) => a & b, OR: (a, b) => a | b, NOT: a => 1 - a, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b), XOR: (a, b) => a ^ b };
  X.ev = (e, s) => typeof e === 'string' ? s[e] : OPS[e[0]](X.ev(e[1], s), e[2] === undefined ? 0 : X.ev(e[2], s));
  X.show = e => typeof e === 'string' ? e : e[0] === 'NOT' ? `NOT ${typeof e[1] === 'string' ? e[1] : `(${X.show(e[1])})`}` : e.slice(1).map(x => typeof x === 'string' || x[0] === 'NOT' ? X.show(x) : `(${X.show(x)})`).join(` ${e[0]} `);
  X.lock = k => { const V = k ? ['A', 'B', 'C', 'D'] : ['A', 'B', 'C'], two = k ? ['AND', 'OR', 'NAND', 'NOR', 'XOR'] : ['AND', 'OR']; for (;;) { const [a, b, c, d] = shuffle(V), n = x => Math.random() < .4 ? ['NOT', x] : x; const e = k ? [pick(two), [pick(two), n(a), b], [pick(two), c, n(d)]] : [pick(two), [pick(two), n(a), n(b)], n(c)]; const all = times(2 ** V.length, i => Object.fromEntries(V.map((v, j) => [v, i >> j & 1]))), yes = all.filter(s => X.ev(e, s)); if (yes.length >= 1 && yes.length <= (k ? 4 : 2) && !X.ev(e, all[0])) return { V, e, yes }; } };
  G.add({
    id: 'logic', name: 'Logic lock', subject: 'Computing', lv: [4, 5], blurb: 'Set the switches so the lock gets a 1.', how: 'Work through the gates from the switches to the lock. Set each switch to 0 or 1 so the final output is 1, then test it.',
    play(c) {
      c.rounds({ name: 'Lock', items: times(7, () => X.lock(c.k)), show({ V, e, yes }, done) {
        const s = Object.fromEntries(V.map(v => [v, 0])); let leaf = 0, svg = ''; const deep = t => typeof t === 'string' ? 0 : 1 + Math.max(deep(t[1]), t[2] === undefined ? 0 : deep(t[2])), D = deep(e), H = V.length * 62;
        const place = (t, lvl) => { const x = 70 + (D - lvl) * 128; if (typeof t === 'string') { const y = 34 + leaf++ * 62; svg += `<text x="20" y="${y + 6}" font-size="19" font-weight="800" fill="currentColor">${t}</text>`; return [42, y]; } const kids = t.slice(1).map(k => place(k, lvl + 1)), y = kids.reduce((n, k) => n + k[1], 0) / kids.length; kids.forEach((k, i) => { const yy = kids.length === 1 ? y : y + (i ? 10 : -10); svg += `<path d="M${k[0]} ${k[1]}H${x - 34}V${yy}H${x - 6}" fill="none" stroke="currentColor" stroke-width="2.500"/>`; }); svg += `<rect x="${x - 8}" y="${y - 21}" width="68" height="42" rx="${/OR/.test(t[0]) ? 18 : 7}" fill="${{ AND: '#a78bfa', OR: '#38bdf8', NOT: '#fbbf24', NAND: '#f472b6', NOR: '#4ade80', XOR: '#fb923c' }[t[0]]}" stroke="#14161f" stroke-width="2"/><text x="${x + 26}" y="${y + 6}" text-anchor="middle" font-size="16" font-weight="800" fill="#14161f">${t[0]}</text>`; return [x + 60, y]; };
        const [ox, oy] = place(e, 1); svg += `<path d="M${ox} ${oy}h30" stroke="currentColor" stroke-width="2.500"/><circle class="lamp" cx="${ox + 46}" cy="${oy}" r="16" fill="#475569" stroke="#14161f" stroke-width="2"/>`;
        c.stage(`<p class="g-clue">Output = ${X.show(e)}</p><svg class="g-logic" viewBox="0 0 ${ox + 70} ${H}" role="img" aria-label="Logic circuit: ${X.show(e)}">${svg}</svg><div class="g-bits">${V.map(v => `<button type="button" data-v="${v}" aria-pressed="false" aria-label="Switch ${v}"><b>0</b><small>${v}</small></button>`).join('')}</div><button type="button" class="pri lg" data-go>Test the lock</button>`);
        c.$$('[data-v]').forEach(b => b.onclick = () => { const v = b.dataset.v; s[v] = 1 - s[v]; b.setAttribute('aria-pressed', !!s[v]); b.firstChild.textContent = s[v]; G.sfx('tap'); });
        c.$('[data-go]').onclick = x => { x.target.disabled = true; c.$$('[data-v]').forEach(b => b.disabled = true); const ok = X.ev(e, s) === 1; c.$('.lamp').setAttribute('fill', ok ? '#fde047' : '#ef4444'); const f = q => V.map(v => `${v} = ${q[v]}`).join(', '), mid = q => e.slice(1).filter(t => typeof t !== 'string').map(t => `${X.show(t)} = ${X.ev(t, q)}`).join(', '); done(ok, { q: `Make this output 1: ${X.show(e)}`, a: f(yes[0]), why: ok ? `With ${f(s)}: ${mid(s) || 'the inputs go straight in'}, so the output is 1.` : `Then ${mid(yes[0])}, so the output is 1. With yours, ${f(s)}: ${mid(s)}, so the output is 0.` }); };
      } });
    },
  });

  // ---- Bug hunt ---- [goal, code lines, bad line, fixed line, why]
  X.bugs = [[
    ['Print the numbers 1 to 5.', ['for i in range(1, 5):', '    print(i)'], 0, 'for i in range(1, 6):', 'range(1, 5) stops before 5. The end value is not included.'],
    ['Store an age as a whole number, then add one.', ['age = input("Your age? ")', 'next_age = age + 1', 'print(next_age)'], 0, 'age = int(input("Your age? "))', 'input gives text. Change it to a whole number with int before you add.'],
    ['Add up all the marks.', ['marks = [70, 65, 82]', 'total = 0', 'for m in marks:', '    total = m', 'print(total)'], 3, '    total = total + m', 'total = m throws away the old total each time.'],
    ['Say “Pass” for 50 marks or more.', ['mark = 50', 'if mark > 50:', '    print("Pass")', 'else:', '    print("Fail")'], 1, 'if mark >= 50:', '50 itself must pass, so use >=. Testing the exact boundary finds this bug.'],
    ['Check whether a number is even.', ['n = 8', 'if n % 2 = 0:', '    print("Even")'], 1, 'if n % 2 == 0:', 'One = stores a value. Two == compares.'],
    ['Count down from 3 to 1.', ['n = 3', 'while n > 0:', '    print(n)', '    n = n + 1'], 3, '    n = n - 1', 'n keeps growing, so the loop never ends.'],
    ['Print the last item in the list.', ['fruit = ["apple", "pear", "fig"]', 'last = fruit[3]', 'print(last)'], 1, 'last = fruit[2]', 'Positions start at 0, so three items are at 0, 1 and 2.'],
    ['Find the largest number.', ['nums = [4, 9, 2]', 'big = nums[0]', 'for n in nums:', '    if n < big:', '        big = n', 'print(big)'], 3, '    if n > big:', 'It must change big when n is greater, not smaller.'],
  ], [
    ['Return n! by recursion.', ['def fact(n):', '    if n == 0:', '        return 0', '    return n * fact(n - 1)'], 2, '        return 1', '0! is 1. Returning 0 makes every answer 0.'],
    ['Binary search in a sorted list.', ['def find(a, x):', '    lo, hi = 0, len(a) - 1', '    while lo <= hi:', '        mid = (lo + hi) // 2', '        if a[mid] == x: return mid', '        if a[mid] < x: lo = mid', '        else: hi = mid - 1', '    return -1'], 5, '        if a[mid] < x: lo = mid + 1', 'With lo = mid the range may stop shrinking, so the loop can run forever.'],
    ['One full bubble sort.', ['def sort(a):', '    n = len(a)', '    for i in range(n - 1):', '        for j in range(n - i):', '            if a[j] > a[j + 1]:', '                a[j], a[j + 1] = a[j + 1], a[j]'], 3, '        for j in range(n - 1 - i):', 'When i is 0, j reaches n − 1 and a[j + 1] goes past the end of the list.'],
    ['Pop from a stack kept in a list. Return None if it is empty.', ['def pop(stack):', '    if len(stack) == 0:', '        return None', '    return stack.pop(0)'], 3, '    return stack.pop()', 'A stack is last in, first out. pop(0) takes the oldest item, like a queue.'],
    ['Give each new object its own list.', ['class Student:', '    marks = []', '    def __init__(self, name):', '        self.name = name', '    def add(self, m):', '        self.marks.append(m)'], 1, '    # in __init__: self.marks = []', 'A list made in the class body is shared by every student.'],
    ['Count the nodes in a linked list.', ['def count(head):', '    n = 0', '    node = head', '    while node.next is not None:', '        n += 1', '        node = node.next', '    return n'], 3, '    while node is not None:', 'Testing node.next misses the last node, and it crashes on an empty list.'],
    ['In-order traversal of a binary tree.', ['def show(t):', '    if t is not None: return', '    show(t.left)', '    print(t.value)', '    show(t.right)'], 1, '    if t is None: return', 'The function must stop at an empty branch. As written, it stops at every real node, so nothing is printed.'],
  ]];
  G.add({
    id: 'bugs', name: 'Bug hunt', subject: 'Computing', lv: [4, 5], blurb: 'One line of code is wrong. Squash it.', how: 'Read what the program should do, then tap the line with the bug. The code is Python.',
    play(c) { c.rounds({ name: 'Program', items: shuffle(X.bugs[c.k]), show([goal, code, bad, fix, why], done) { c.stage(`<p class="g-clue">${esc(goal)}</p><div class="g-code">${code.map((l, i) => `<button type="button" data-i="${i}"><small>${i + 1}</small><code>${esc(l)}</code></button>`).join('')}</div>`); const bs = c.$$('[data-i]'); bs.forEach((b, i) => b.onclick = () => { bs.forEach(x => x.disabled = true); const ok = i === bad; bs[bad].classList.add(ok ? 'right' : 'wrong'); if (!ok) b.classList.add('wrong'); bs[bad].insertAdjacentHTML('afterend', `<div class="fixed"><small>✓</small><code>${esc(fix)}</code></div>`); done(ok, { q: `${goal}\n${code.join('\n')}`, a: `line ${bad + 1}: ${fix.trim()}`, why }); }); } }); },
  });

  // ---- Spot the mistake ---- [question, lines, wrong line, correct line, why]
  X.spot = [[
    ['402 − 157 = ?', ['Take away the ones: 12 − 7 = 5', 'Take away the tens: 10 − 5 = 5', 'Take away the hundreds: 3 − 1 = 2', 'Answer: 255'], 1, '9 − 5 = 4 tens, so the answer is 245.', 'There are 0 tens, so one hundred becomes 10 tens. One of those tens goes to the ones, leaving 9.'],
    ['A rectangle is 8 cm long and 5 cm wide. Find its perimeter.', ['Length + breadth = 8 + 5 = 13 cm', 'Perimeter = 13 cm'], 1, 'Perimeter = 13 × 2 = 26 cm', 'A rectangle has two lengths and two breadths.'],
    ['1/4 + 2/4 = ?', ['The denominators are the same', 'Add the numerators: 1 + 2 = 3', 'Add the denominators: 4 + 4 = 8', 'Answer: 3/8'], 2, 'Keep the denominator: 4. The answer is 3/4.', 'The size of each part does not change when you add.'],
    ['Which is bigger, 0.35 or 0.4?', ['0.35 has 3 tenths and 5 hundredths', '0.4 has 4 tenths', '35 is more than 4, so 0.35 is bigger'], 2, '4 tenths is more than 3 tenths, so 0.4 is bigger.', 'Compare tenths first. 0.4 is the same as 0.40.'],
    ['Is a bat a bird?', ['A bat has wings and can fly', 'A bat has fur and feeds its young with milk', 'Anything that flies is a bird, so a bat is a bird'], 2, 'A bat is a mammal, because it has fur and feeds its young with milk.', 'Sort animals by body features, not by how they move.'],
    ['Will a copper wire stick to a magnet?', ['Copper is a metal', 'All metals are magnetic', 'So a copper wire sticks to a magnet'], 1, 'Only some metals are magnetic: iron, nickel, cobalt and steel.', 'Copper is not a magnetic material.'],
    ['Share 47 sweets equally among 6 children. How many are left over?', ['6 × 7 = 42', '47 − 42 = 5', 'So 7 sweets are left over'], 2, '5 sweets are left over. Each child gets 7.', 'The quotient is what each child gets. The remainder is what is left.'],
  ], [
    ['Tim had $60. He spent 1/3 on food, then 1/4 of the remainder on a toy. How much was left?', ['Food: 1/3 × $60 = $20', 'Remainder: $60 − $20 = $40', 'Toy: 1/4 × $60 = $15', 'Left: $40 − $15 = $25'], 2, 'Toy: 1/4 × $40 = $10, so $30 is left.', '“Of the remainder” means 1/4 of $40, not of the whole $60.'],
    ['Find the area of a triangle with base 10 cm and height 6 cm.', ['Area = ½ × base × height', '= ½ × 10 × 6', '= 60 cm²'], 2, '= 30 cm²', 'It forgot to take half of 60.'],
    ['A price rises from $40 to $50. Find the percentage increase.', ['Increase = $50 − $40 = $10', 'Percentage = 10/50 × 100%', '= 20%'], 1, 'Percentage = 10/40 × 100% = 25%', 'Compare with the starting price, not the new one.'],
    ['Boys : girls = 3 : 5. There are 24 boys. How many girls are there?', ['3 units = 24', '1 unit = 24 ÷ 3 = 8', 'Girls: 24 + 5 = 29'], 2, 'Girls: 5 units = 5 × 8 = 40', 'The 5 means 5 units, not 5 more girls.'],
    ['Why does a cold can get wet on the outside?', ['The can is colder than the air', 'Water inside the can passes through the metal', 'Drops of water form on the outside'], 1, 'Water vapour in the air touches the cold can and condenses.', 'The water comes from the air, not from inside the can.'],
    ['Two bulbs are in series. One bulb blows. What happens to the other?', ['In series there is only one path', 'A blown bulb makes a gap in the path', 'The other bulb still lights because it is not broken'], 2, 'The other bulb goes out, because the circuit is open.', 'Current needs a complete path all the way round.'],
    ['Average of 6, 8, 0 and 10?', ['Total = 6 + 8 + 0 + 10 = 24', 'Zero does not count, so there are 3 numbers', '24 ÷ 3 = 8'], 1, 'There are 4 numbers, so 24 ÷ 4 = 6.', 'Zero is a value, so it counts as one of the numbers.'],
    ['What happens to the mass of an ice cube when it melts?', ['Ice turns into liquid water', 'The water takes a different shape', 'So the mass becomes less'], 2, 'The mass stays the same.', 'Melting does not add or take away any matter.'],
  ], [
    ['Solve 5 − 2x = 11.', ['−2x = 11 − 5', '−2x = 6', 'x = 6 + 2', 'x = 8'], 2, 'x = 6 ÷ (−2) = −3', 'The −2 is multiplied by x, so divide both sides by −2.'],
    ['Expand and simplify 3(x − 4) − 2(x − 1).', ['3x − 12 − 2x − 2', '= x − 14'], 0, '3x − 12 − 2x + 2, which gives x − 10', '−2 × −1 = +2. The minus sign multiplies both terms.'],
    ['Evaluate −3² + 10.', ['−3² means (−3) × (−3) = 9', '9 + 10 = 19'], 0, '−3² = −(3 × 3) = −9, so the answer is 1.', 'The power belongs only to the 3. You would need brackets, (−3)², to get 9.'],
    ['Find the density of a 200 g block with volume 80 cm³.', ['Density = volume ÷ mass', '= 80 ÷ 200', '= 0.4 g/cm³'], 0, 'Density = mass ÷ volume = 200 ÷ 80 = 2.5 g/cm³', 'Check the unit: g/cm³ means grams divided by cm³.'],
    ['Where does most of the dry mass of a big tree come from?', ['Trees make their own food by photosynthesis', 'They take in water through the roots', 'Most of the dry mass comes from the soil'], 2, 'Most of the dry mass comes from carbon dioxide in the air.', 'Soil gives only a small mass of mineral salts.'],
    ['An object moves at a steady speed in a straight line. What is the resultant force?', ['The object is moving', 'So there must be a resultant force forwards', 'The force keeps it moving'], 1, 'Its velocity is not changing, so the resultant force is zero.', 'A resultant force changes velocity. It is not needed to keep a steady one.'],
    ['Factorise x² − 5x + 6.', ['Find two numbers that multiply to 6 and add to −5', 'They are −2 and −3', '= (x + 2)(x + 3)'], 2, '= (x − 2)(x − 3)', 'Put the numbers in with their own signs. Check by expanding.'],
  ], [
    ['Solve x² = 5x.', ['Divide both sides by x', 'x = 5'], 0, 'x² − 5x = 0, so x(x − 5) = 0, and x = 0 or x = 5.', 'x might be 0, so dividing by it loses an answer.'],
    ['Solve 3 − 2x > 9.', ['−2x > 6', 'x > −3'], 1, 'x < −3', 'Dividing by a negative number turns the inequality sign around.'],
    ['Simplify (2x³)².', ['= 2 × x⁶', '= 2x⁶'], 0, '= 2² × x⁶ = 4x⁶', 'The power applies to everything inside the brackets, including the 2.'],
    ['Differentiate y = (3x + 1)⁴.', ['dy/dx = 4(3x + 1)³', 'So dy/dx = 4(3x + 1)³'], 0, 'dy/dx = 4(3x + 1)³ × 3 = 12(3x + 1)³', 'The chain rule: multiply by the derivative of the inside.'],
    ['Two 6 Ω resistors are in parallel. Find the total resistance.', ['1/R = 1/6 + 1/6', '1/R = 2/6 = 1/3', 'R = 1/3 Ω'], 2, 'R = 3 Ω', 'It forgot to turn 1/R over. The total must be less than 6 Ω, but 1/3 is too small.'],
    ['How many moles are in 11 g of CO₂? (C = 12, O = 16)', ['Mr = 12 + 16 = 28', 'Moles = mass ÷ Mr', '= 11 ÷ 28 = 0.39 mol'], 0, 'Mr = 12 + 16 × 2 = 44, so 11 ÷ 44 = 0.25 mol.', 'CO₂ has two oxygen atoms.'],
    ['Why do larger marble chips react more slowly than small ones of the same mass?', ['Larger chips have a smaller total surface area', 'So fewer acid particles collide with the marble each second', 'Each collision also has less energy'], 2, 'The energy of collisions is unchanged. Only the frequency falls.', 'Particle energy depends on temperature, not on chip size.'],
    ['Solve sin θ = 0.5 for 0° ≤ θ ≤ 180°.', ['θ = sin⁻¹ 0.5 = 30°', 'So the only answer is 30°'], 1, 'θ = 30° or 180° − 30° = 150°', 'Sine is also positive for angles between 90° and 180°.'],
  ], [
    ['Find ∫ 1/(2x + 1) dx.', ['It has the form 1/(ax + b)', '= ln|2x + 1| + C'], 1, '= ½ ln|2x + 1| + C', 'Divide by the derivative of the inside, which is 2.'],
    ['Events A and B are mutually exclusive, with P(A) = 0.3 and P(B) = 0.4. Find P(A ∩ B).', ['P(A ∩ B) = P(A) × P(B)', '= 0.3 × 0.4 = 0.12'], 0, 'P(A ∩ B) = 0', 'Mutually exclusive events cannot happen together. Multiplying is for independent events.'],
    ['Find the sum to infinity of 2 + 3 + 4.5 + …', ['It is geometric with r = 1.5', 'S = a ÷ (1 − r)', '= 2 ÷ (−0.5) = −4'], 1, 'There is no sum to infinity, because |r| is not less than 1.', 'The terms grow, so the sum grows without limit.'],
    ['A ball is thrown straight up. What is its acceleration at the top?', ['At the top, its velocity is zero', 'So its acceleration is also zero', 'Then it starts to fall'], 1, 'Its acceleration is still 9.81 m/s² downwards.', 'Gravity still acts on it. Velocity is zero only for an instant.'],
    ['How does a catalyst change an equilibrium?', ['It gives another route with a lower activation energy', 'It speeds up both the forward and backward reactions', 'So the yield of products increases'], 2, 'The yield does not change. Equilibrium is only reached sooner.', 'Both rates rise by the same factor, so the position stays the same.'],
    ['Find the pH of 1.0 × 10⁻³ mol/dm³ sulfuric acid, taken as fully ionised.', ['H₂SO₄ gives [H⁺] = 1.0 × 10⁻³ mol/dm³', 'pH = −lg(1.0 × 10⁻³)', '= 3.0'], 0, '[H⁺] = 2.0 × 10⁻³ mol/dm³, so pH = 2.7.', 'Each H₂SO₄ gives two H⁺ ions when it is taken as fully ionised.'],
    ['DNA replication: how is the new strand made?', ['DNA helicase separates the two strands', 'DNA polymerase adds nucleotides in the 3′ to 5′ direction', 'Each new DNA molecule keeps one old strand'], 1, 'DNA polymerase builds the new strand in the 5′ to 3′ direction.', 'It can only add to a free 3′ end.'],
  ]];
  G.add({
    id: 'spot', name: 'Spot the mistake', subject: 'Maths, Science', lv: [1, 2, 3, 4, 5], blurb: 'Someone got it wrong. Find the first wrong step.', how: 'Read the worked answer line by line. Tap the first line that is wrong. You will then see how to put it right.',
    play(c) { c.rounds({ name: 'Answer', items: shuffle(X.spot[c.k]), show([q, lines, bad, fix, why], done) { c.stage(`<p class="g-clue">${esc(q)}</p><div class="g-code plain">${lines.map((l, i) => `<button type="button" data-i="${i}"><small>${i + 1}</small><span>${esc(l)}</span></button>`).join('')}</div>`); const bs = c.$$('[data-i]'); bs.forEach((b, i) => b.onclick = () => { bs.forEach(x => x.disabled = true); const ok = i === bad; bs[bad].classList.add(ok ? 'right' : 'wrong'); if (!ok) b.classList.add('wrong'); bs[bad].insertAdjacentHTML('afterend', `<div class="fixed"><small>✓</small><span>${esc(fix)}</span></div>`); done(ok, { q: `${q}\n${lines.map((l, k) => `${k + 1}. ${l}`).join('\n')}`, a: `line ${bad + 1}. It should be: ${fix}`, why }); }); } }); },
  });
})(TT);
