// Geography toolkit 2 (fieldwork, townbuilder): content copied whole from the content chat (geo2-content.js).
(TT => { const module = { exports: {} };
// Two Geography tools: fieldwork and townbuilder. Pure functions and wording; pictures are 520 x 300, pieces are 48 x 36.
const INK = '#1d2330', GREY = '#5b6475', PALE = '#d9dee8', BLUE = '#2456c7', RED = '#b3372b', GREEN = '#1f7a4d', PURPLE = '#6b3fa0', AMBER = '#8a5a00', WATER = '#9fcdf0';
const f1 = x => +x.toFixed(1), rng = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i), sum = a => a.reduce((x, y) => x + y, 0);
const svg = (label, body) => `<svg viewBox="0 0 520 300" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg" font-family="Nunito, sans-serif" fill="${INK}"><rect width="520" height="300" rx="14" fill="#fbfcff"/>${body}</svg>`;
const txt = (x, y, s, o = {}) => `<text x="${f1(x)}" y="${f1(y)}" font-size="${o.s || 14}" text-anchor="${o.a || 'middle'}" fill="${o.c || INK}"${o.b ? ' font-weight="700"' : ''}>${s}</text>`;
const line = (x1, y1, x2, y2, c = INK, w = 2, d = '') => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${c}" stroke-width="${w}"${d ? ` stroke-dasharray="${d}"` : ''} stroke-linecap="round"/>`;
const int = (r, a, b) => a + Math.floor(r() * (b - a + 1)), one = (r, a) => a[Math.floor(r() * a.length)];
const mix = (r, a) => a.map(v => [r(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);

// ---------- 1. Fieldwork and sampling ----------
// 60 made-up residents in 6 rows of 10, numbered 1 to 60. S student, A adult, E elderly. A capital Y marks "visits the park every week".
const WHO = ['SSSAAEAAEA', 'SSSSAAAEAA', 'SSASAEEAAE', 'SSSAEAAAAA', 'SASSEAAAEA', 'SASAEAAEAE'].join('');
const VISIT = ['nnnYnYnYYn', 'nYnnnYnYnY', 'nnYnnnYYnY', 'nnnYnnYnnY', 'YnnnYnYnYn', 'nYnnYnYYnY'].join('');
const PEOPLE = [...WHO].map((g, i) => ({ n: i + 1, g, visits: VISIT[i] === 'Y', x: 62 + (i % 10) * 44, y: 62 + Math.floor(i / 10) * 36 }));
const GROUPS = { S: 'Students', A: 'Adults', E: 'Elderly' }, QUESTION = 'Do you visit the park every week?';
const countBy = ids => Object.fromEntries(Object.keys(GROUPS).map(g => [g, ids.filter(i => PEOPLE[i].g === g).length]));
const yes = ids => Math.round(100 * ids.filter(i => PEOPLE[i].visits).length / ids.length), ALL = PEOPLE.map((_, i) => i), TRUTH = yes(ALL);
// The interviewer stands at the school gate (left) or outside the clinic (right).
const SPOTS = { school: { x: 24, y: 152, name: 'school gate' }, clinic: { x: 496, y: 152, name: 'clinic' } };
const nearest = (ids, spot) => [...ids].sort((a, b) => { const d = i => Math.hypot(PEOPLE[i].x - SPOTS[spot].x, PEOPLE[i].y - SPOTS[spot].y); return d(a) - d(b) || a - b; });
const SHARE = { S: 3, A: 5, E: 2 }; // 10 people, in proportion to 18, 30 and 12
const METHODS = [
  { id: 'convenience', name: 'Convenience', type: 'non-probability', how: 'Ask the 10 people who are easiest to reach.', good: 'Quick and cheap.', weak: 'Whole groups may be missed, so it may be unfair.', repeat: 'Standing in the same place gives nearly the same people each time. Doing it again does not make it fairer.' },
  { id: 'quota', name: 'Quota', type: 'non-probability', how: 'Ask a set number from each group: 3 students, 5 adults and 2 elderly. Take the nearest ones.', good: 'Every group is included, and no list is needed.', weak: 'The interviewer picks the people, so it is not random.', repeat: 'The groups are right, but the people are still picked by the interviewer.' },
  { id: 'simple', name: 'Simple random', type: 'probability', how: 'Number everyone from 1 to 60. Let a random number generator pick 10.', good: 'Everyone has an equal chance.', weak: 'It needs a full list. By chance, a small group may be missed.', repeat: 'The answers spread out on both sides of the true value. No side is favoured.' },
  { id: 'systematic', name: 'Systematic random', type: 'probability', how: 'Gap: 60 ÷ 10 = 6. Pick a random start from 1 to 6, then take every 6th person.', good: 'Easy to follow.', weak: 'It needs an ordered list. A pattern in the list may miss some groups.', repeat: 'There are only 6 possible samples here, one for each starting number.' },
  { id: 'stratified', name: 'Stratified random', type: 'probability', how: 'Split people into groups. Pick at random from each: 3 students, 5 adults and 2 elderly.', good: 'Each group has its fair share, and chance picks the people.', weak: 'It needs a full list that shows each person’s group.', repeat: 'The answers stay on both sides of the true value, and every group is always included.' }
];
const sample = (id, spot = 'school', r = Math.random) => {
  const of = g => ALL.filter(i => PEOPLE[i].g === g);
  if (id === 'convenience') return nearest(ALL, spot).slice(0, 10);
  if (id === 'quota') return Object.keys(SHARE).flatMap(g => nearest(of(g), spot).slice(0, SHARE[g]));
  if (id === 'simple') return mix(r, ALL).slice(0, 10);
  if (id === 'systematic') { const s = int(r, 1, 6); return rng(0, 9).map(k => s - 1 + k * 6); }
  return Object.keys(SHARE).flatMap(g => mix(r, of(g)).slice(0, SHARE[g]));
};
const COL = { S: BLUE, A: PURPLE, E: AMBER };
const shape = (g, x, y, k = 1) => g === 'S' ? `<circle cx="${x}" cy="${y}" r="${9 * k}" fill="${COL.S}"/>` : g === 'A' ? `<rect x="${x - 8 * k}" y="${y - 8 * k}" width="${16 * k}" height="${16 * k}" rx="2" fill="${COL.A}"/>` : `<polygon points="${x},${y - 11 * k} ${x + 11 * k},${y + 8 * k} ${x - 11 * k},${y + 8 * k}" fill="${COL.E}"/>`;
// chosen = the sample, shown = how many of them have been asked so far.
const crowd = (chosen = [], shown = chosen.length, spot = '') => {
  const now = chosen.slice(0, shown);
  return svg(`60 residents. ${now.length} asked${now.length ? ': ' + now.map(i => PEOPLE[i].n).join(', ') : ''}.`, PEOPLE.map((p, i) => { const on = now.includes(i); return `<g opacity="${on || !chosen.length ? 1 : .28}">${shape(p.g, p.x, p.y)}</g>` + (on ? `<circle cx="${p.x}" cy="${p.y}" r="16" fill="none" stroke="${INK}" stroke-width="3"/>` + txt(p.x, p.y + (p.g === 'E' ? 7 : 5), p.visits ? '✓' : '✗', { s: p.g === 'E' ? 11 : 13, c: '#fff', b: 1 }) : ''); }).join('') +
    (spot ? `<circle cx="${SPOTS[spot].x}" cy="${SPOTS[spot].y}" r="13" fill="${RED}"/>` + txt(SPOTS[spot].x, SPOTS[spot].y + 5, 'you', { s: 11, c: '#fff', b: 1 }) : '') +
    Object.keys(GROUPS).map((g, i) => shape(g, 60 + i * 110, 278, .8) + txt(76 + i * 110, 283, GROUPS[g], { a: 'start' })).join('') + txt(500, 283, '✓ yes, ✗ no', { a: 'end' }) + txt(260, 26, chosen.length ? `Asked ${now.length} of ${chosen.length}` : 'A made-up town: 18 students, 30 adults, 12 elderly', { b: 1 }));
};
const result = ids => { const c = countBy(ids), y = yes(ids); return { count: c, yes: y, truth: TRUTH, say: `${y}% of the sample said yes. In the whole town it is ${TRUTH}%.`, missing: Object.keys(GROUPS).filter(g => !c[g]).map(g => GROUPS[g]) }; };
// The answers from many samples, as stacked dots.
const spread = list => {
  const X = v => 40 + v * 4.4, seen = {};
  return svg(`Answers from ${list.length} samples: ${list.join(', ')} per cent. True value ${TRUTH} per cent.`, line(40, 230, 480, 230) + rng(0, 10).map(i => line(X(i * 10), 230, X(i * 10), 236) + txt(X(i * 10), 254, i * 10, { s: 13 })).join('') + txt(260, 280, '% who said yes') + line(X(TRUTH), 46, X(TRUTH), 230, RED, 2.5, '6 5') + txt(X(TRUTH), 38, `whole town: ${TRUTH}%`, { c: RED, b: 1 }) + list.map(v => { const k = seen[v] = (seen[v] || 0) + 1; return `<circle cx="${f1(X(v))}" cy="${f1(226 - k * Math.min(14, 170 / list.length))}" r="6.500" fill="${BLUE}" stroke="#fff" stroke-width="1"/>`; }).join(''));
};
// Fix the question: [bad question, fault index, better question, why]
const FAULTS = ['it is a leading question', 'it asks two things at once', 'the choices overlap', 'it is too vague', 'it asks for private details'];
const DOCTOR = [
  ['Don’t you think our beautiful park is wonderful?', 0, 'How satisfied are you with the park: very satisfied, satisfied, dissatisfied or very dissatisfied?', 'The words "beautiful" and "wonderful" push people towards yes.'],
  ['Are the buses cheap and on time?', 1, 'Is the bus on time: always, often, sometimes or never?', 'A bus can be cheap but late. Ask about one thing in each question.'],
  ['How long is your trip to school: 0 to 10, 10 to 20 or 20 to 30 minutes?', 2, 'How long is your trip to school: less than 10, 10 to 19, or 20 minutes or more?', 'A trip of 10 minutes fits two choices.'],
  ['Do you use the park a lot?', 3, 'How often do you use the park: daily, weekly, monthly or never?', '"A lot" means different things to different people.'],
  ['What is your full name and address?', 4, 'Which part of the town do you live in: north, south, east or west?', 'A survey does not need to know exactly who someone is.'],
  ['How bad is the noise from the road?', 0, 'How noisy is the road: very noisy, quite noisy, a little noisy or not noisy?', '"How bad" tells people that the noise is bad.']
];
const IDEAS = ['research question', 'hypothesis', 'neither'];
const IDEA = [
  ['How does distance from Main Road affect noise in Precinct X?', 0, 'It asks what, who or where, and it can be measured.'], ['The further a place is from Main Road, the lower the noise level.', 1, 'It is a statement with two variables that can be tested.'],
  ['Most residents of Town X visit the park weekly.', 1, 'It is a statement with one variable that can be tested.'], ['Parks are nice.', 2, '"Nice" cannot be measured. It is only an opinion.'],
  ['How does dissolved oxygen change along the river from site A to site D?', 0, 'It says what to measure and where.'], ['Is the river okay?', 2, '"Okay" is not clear and cannot be measured.']
];
// Spot sampling and transect sampling
const PLACES = [
  { id: 'spot', name: 'Spot sampling', q: 'Does the factory make the river less clean?', say: 'Test chosen points: one before the factory and one after it. Then compare them.', other: 'A line of points from the bank would not compare before and after the factory.' },
  { id: 'transect', name: 'Transect sampling', q: 'How do mangrove trees change from the sea to the land?', say: 'Lay a line from the sea to the land. Record the trees at equal distances along it.', other: 'One or two chosen points would miss the change in between.' }
];
const place = (id, shown = 9) => id === 'spot'
  ? svg('A river flows from left to right past a factory with a waste pipe. Site 1 is before the factory and site 2 is after it.', `<path d="M0 170Q130 130 260 170T520 170V214Q390 254 260 214T0 214Z" fill="${WATER}"/>` + line(260, 134, 260, 168, GREY, 9) + `<rect x="222" y="84" width="76" height="52" fill="${GREY}"/><rect x="276" y="52" width="14" height="34" fill="${GREY}"/>` + txt(260, 116, 'Factory', { c: '#fff', b: 1 }) + line(40, 192, 88, 184, INK, 2.5) + `<polygon points="98,182 86,177 88,190" fill="${INK}"/>` + txt(66, 212, 'flow') + [[150, 172, 'Site 1: before'], [390, 212, 'Site 2: after']].slice(0, shown).map(([x, y, t]) => `<circle cx="${x}" cy="${y}" r="10" fill="${RED}" stroke="#fff" stroke-width="2"/>` + txt(x, 262, t, { b: 1 }) + line(x, y + 12, x, 246, INK, 1.5, '4 4')).join('') + txt(260, 30, 'Spot sampling', { b: 1, s: 16 }))
  : svg('A line of six points runs from the sea on the left to the land on the right.', `<polygon points="0,196 130,196 0,236" fill="${WATER}"/><polygon points="0,240 0,236 150,190 520,130 520,240" fill="#c9b48a"/>` + [[150, 26], [220, 34], [300, 44], [380, 54], [460, 62]].map(([x, h]) => { const y = 190 - (x - 150) * 60 / 370; return line(x, y, x, y - h, '#6b4a2b', 4) + `<circle cx="${x}" cy="${f1(y - h)}" r="${f1(h / 3)}" fill="${GREEN}"/>`; }).join('') + line(100, 262, 480, 262, INK, 3) + rng(0, 5).slice(0, shown).map(i => `<circle cx="${100 + i * 76}" cy="262" r="8" fill="${RED}" stroke="#fff" stroke-width="2"/>` + txt(100 + i * 76, 289, `${i * 10} m`, { s: 13 })).join('') + txt(44, 262, 'sea') + txt(260, 30, 'Transect sampling', { b: 1, s: 16 }));
const FIELD_SAY = { rep: 'A fair sample has the same mix of people as the whole population.', prob: 'In probability sampling, chance decides who is chosen. In non-probability sampling, it does not.', made: 'Made-up town and data.', safe: 'Ask politely, work in a group, and do not collect names or addresses.' };
const stratSteps = (sizes, n) => { const t = sum(sizes); return [`Total: ${sizes.join(' + ')} = ${t}`, ...sizes.map((s, i) => { const v = f1(s * n / t); return `Group ${i + 1}: ${s} ÷ ${t} × ${n} ${v * t === s * n ? '=' : '≈'} ${v}`; }), 'Then choose at random from each list.']; };

// ---------- 2. Sustainable town builder ----------
// 5 columns by 4 rows. Cells 0 to 19, left to right, then down. The forest fills 3 cells at the start.
const COLS = 5, ROWS = 4, FOREST = [4, 9, 14];
const PIECES = [['flats', 'Flats', 5], ['mrt', 'MRT', 1], ['shops', 'Shops', 1], ['school', 'School', 1], ['clinic', 'Clinic', 1], ['park', 'Park', 2], ['factory', 'Factory', 1], ['recycle', 'Recycling', 1]];
const TOTAL = sum(PIECES.map(p => p[2]));
const steps = (a, b) => Math.abs(a % COLS - b % COLS) + Math.abs(Math.floor(a / COLS) - Math.floor(b / COLS));
// town: array of 20, each null or a piece id. A piece on a forest cell clears it.
const RULES = (() => {
  const at = (T, k) => T.flatMap((v, i) => v === k ? [i] : []), far = (T, k, d) => at(T, 'flats').filter(h => !at(T, k).some(x => steps(h, x) <= d));
  return [
    { id: 'mrt', pillar: 0, name: 'Every block of flats is within 2 steps of the MRT.', bad: T => far(T, 'mrt', 2), ok: 'Many people can share the trains, so transport costs less for each person.', no: 'Some people live too far from the MRT, so they may drive instead.' },
    { id: 'shops', pillar: 0, name: 'The shops are next to the MRT.', bad: T => at(T, 'shops').filter(s => !at(T, 'mrt').some(m => steps(s, m) <= 1)), ok: 'Many people pass by, so local businesses have enough customers.', no: 'Fewer people pass the shops, so they may not have enough customers.' },
    { id: 'jobs', pillar: 0, name: 'The factory is within 3 steps of the MRT.', bad: T => at(T, 'factory').filter(s => !at(T, 'mrt').some(m => steps(s, m) <= 3)), ok: 'Workers can reach their jobs by train.', no: 'Workers cannot reach their jobs easily by train.' },
    { id: 'school', pillar: 1, name: 'Every block of flats is within 3 steps of the school.', bad: T => far(T, 'school', 3), ok: 'Children can walk to school.', no: 'Some children live too far away to walk to school.' },
    { id: 'clinic', pillar: 1, name: 'Every block of flats is within 3 steps of the clinic.', bad: T => far(T, 'clinic', 3), ok: 'The elderly can reach a doctor easily.', no: 'Some elderly residents live too far from the clinic.' },
    { id: 'park', pillar: 1, name: 'Every block of flats is within 2 steps of a park.', bad: T => far(T, 'park', 2), ok: 'Neighbours can meet and exercise together, which builds a community.', no: 'Some people have no park nearby to meet their neighbours.' },
    { id: 'forest', pillar: 2, name: 'The whole forest is kept.', bad: T => FOREST.filter(i => T[i]), ok: 'Trees cool the air, and roots and soil soak up rain, which reduces floods.', no: 'Trees were cleared, so wildlife loses its home and rain runs off faster.' },
    { id: 'air', pillar: 2, name: 'The factory is at least 3 steps from all flats.', bad: T => at(T, 'flats').filter(h => at(T, 'factory').some(x => steps(h, x) < 3)), ok: 'Smoke and noise do not reach the homes.', no: 'Smoke and noise from the factory reach some homes.' },
    { id: 'recycle', pillar: 2, name: 'Every block of flats is within 3 steps of recycling.', bad: T => far(T, 'recycle', 3), ok: 'Recycling is easy, so less rubbish is thrown away.', no: 'Recycling is too far for some people, so more rubbish is thrown away.' }
  ];
})();
const PILLARS = ['Economic', 'Social', 'Environmental'];
const judge = T => { const checks = RULES.map(r => { const bad = r.bad(T); return { id: r.id, pillar: r.pillar, name: r.name, pass: !bad.length, cells: bad, say: bad.length ? r.no : r.ok }; }); return { checks, score: PILLARS.map((_, p) => checks.filter(c => c.pillar === p && c.pass).length), total: checks.filter(c => c.pass).length }; };
const full = T => PIECES.every(([k, , n]) => T.filter(v => v === k).length === n);
const EXAMPLE = [null, 'recycle', 'flats', null, null, 'clinic', 'park', 'school', 'flats', null, 'flats', 'flats', 'mrt', null, null, 'park', 'flats', 'shops', null, 'factory']; // one town that passes all 9 checks
const TOWN_SAY = { start: `Place all ${TOTAL} pieces. Then press "Check my town".`, step: 'One step is one square up, down, left or right.', forest: 'You may build on the forest, but then it is cleared.', done: 'All 9 checks passed. The town works economically, socially and environmentally.', nearly: 'Read the checks that are not met. Move one piece at a time and check again.', trade: 'Trade-off: the factory should be far from homes, but workers must still be able to reach it.', note: 'This is a simple model. Real planners also think about cost, land and what residents want.' };
// Pieces, 48 x 36, no words inside. The name goes under each one in HTML.
const P = { forest: `<rect width="48" height="36" fill="#dcefdc"/>` + [[12, 20, 8], [25, 15, 9], [37, 21, 8]].map(([x, y, r]) => `<rect x="${x - 1.5}" y="${y}" width="3" height="14" fill="#6b4a2b"/><circle cx="${x}" cy="${y}" r="${r}" fill="${GREEN}"/>`).join(''),
  flats: [[6, 8], [20, 3], [34, 11]].map(([x, y]) => `<rect x="${x}" y="${y}" width="10" height="${34 - y}" fill="${BLUE}"/>` + rng(0, Math.floor((26 - y) / 6)).map(i => `<rect x="${x + 2}" y="${y + 3 + i * 6}" width="2.500" height="3" fill="#fff"/><rect x="${x + 5.5}" y="${y + 3 + i * 6}" width="2.500" height="3" fill="#fff"/>`).join('')).join(''),
  mrt: `<rect x="5" y="6" width="38" height="21" rx="6" fill="${RED}"/><rect x="9" y="10" width="13" height="8" rx="1.500" fill="#fff"/><rect x="26" y="10" width="13" height="8" rx="1.500" fill="#fff"/><circle cx="14" cy="28" r="3" fill="${INK}"/><circle cx="34" cy="28" r="3" fill="${INK}"/><path d="M2 33h44" stroke="${INK}" stroke-width="2"/>`,
  shops: `<rect x="7" y="14" width="34" height="20" fill="#f7dfb0"/><path d="M4 14l4-9h32l4 9z" fill="${AMBER}"/><rect x="12" y="19" width="10" height="9" fill="#fff"/><rect x="28" y="19" width="8" height="15" fill="${INK}"/>`,
  school: `<rect x="5" y="15" width="38" height="19" fill="#e8c9f0"/><path d="M15 15l9-9 9 9z" fill="${PURPLE}"/><rect x="21" y="23" width="6" height="11" fill="${INK}"/><path d="M24 6V1h7l-2 2 2 2h-7" fill="${RED}"/><rect x="9" y="20" width="6" height="5" fill="#fff"/><rect x="33" y="20" width="6" height="5" fill="#fff"/>`,
  clinic: `<rect x="8" y="6" width="32" height="28" rx="3" fill="#fff" stroke="${INK}" stroke-width="1.500"/><path d="M21 10h6v6h6v6h-6v6h-6v-6h-6v-6h6z" fill="${RED}"/>`,
  park: `<rect y="24" width="48" height="12" fill="#a9d6a0"/><circle cx="13" cy="15" r="9" fill="${GREEN}"/><rect x="11.500" y="17" width="3" height="13" fill="#6b4a2b"/><path d="M26 23h16M26 28h16M28 28v5M40 28v5" stroke="${AMBER}" stroke-width="2.500"/>`,
  factory: `<path d="M5 34V18l10 6v-6l10 6v-6l10 6V6h7v28z" fill="${GREY}"/><circle cx="37" cy="4" r="2.500" fill="${PALE}" stroke="${GREY}"/><circle cx="31" cy="3" r="2" fill="${PALE}" stroke="${GREY}"/>`,
  recycle: `<path d="M12 10h24l-3 24H15z" fill="${GREEN}"/><rect x="10" y="5" width="28" height="5" rx="2" fill="${INK}"/><path d="M24 14l5 7h-3v7h-4v-7h-3z" fill="#fff"/>` };
const piece = k => `<svg viewBox="0 0 48 36" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${P[k] || ''}</svg>`;
// Match the plan to the problem: [problem, plan index, so that]
const PLANS = ['Electronic Road Pricing (ERP)', 'Homes, shops and buses built around MRT stations', 'Ramps, lifts and low-floor buses', 'Zero energy buildings', 'Water pipes, toilets and paved paths in slums', 'Research into electric buses'];
const FIXES = [
  ['A busy road is jammed at 8 am every day.', 0, 'Drivers pay to use the road, so some choose the train or travel at another time. There are fewer cars on the road.'],
  ['Many people live far from shops and jobs, so they drive.', 1, 'People live close to what they need, so journeys are shorter and fewer people need a car.'],
  ['An elderly resident in a wheelchair cannot travel alone.', 2, 'There are no steps to climb, so everyone can move around on their own.'],
  ['Blocks of flats use a lot of electricity for lights and cooling.', 3, 'A building with solar panels and natural light makes as much energy in a year as it uses.'],
  ['Families in a crowded area have no clean water.', 4, 'Basic services reach the homes, so fewer people fall ill.'],
  ['Diesel buses release smoke near homes.', 5, 'New engines do not burn diesel, so the air near the road is cleaner.']
];
const SERVICES = ['provisioning', 'regulating', 'cultural', 'supporting'], SERVICE_SAY = ['gives products', 'controls conditions', 'gives beauty, learning and enjoyment', 'keeps the other services going'];
const NATURE = [['A reservoir stores drinking water.', 0, 'Water is a product.'], ['Trees make a hot street cooler.', 1, 'They control the temperature.'], ['Families have a picnic by the pond.', 2, 'They enjoy nature.'], ['Bees pollinate the flowers in a garden.', 3, 'Plants need pollination to make seeds and fruit.'], ['Soil and a pond hold heavy rain.', 1, 'This reduces floods.'], ['A community garden grows vegetables.', 0, 'Food is a product.'], ['Dead leaves break down and form new soil.', 3, 'Plants need soil to grow.'], ['Pupils study insects in the park.', 2, 'They learn from nature.']];

// ---------- Practice questions ----------
const num = (r, right, wrong, unit = '') => { const o = [right]; for (const w of [...wrong, right + 1, right + 2, right + 3, right + 4]) if (w > 0 && Number.isInteger(w) && !o.includes(w) && o.length < 4) o.push(w); const s = mix(r, o); return { opts: s.map(v => v + unit), ans: s.indexOf(right) }; };
const gapQ = r => { const g = int(r, 5, 20), n = one(r, [20, 25, 30, 40, 50]); return { q: `There are ${g * n} students on a list. You need a systematic random sample of ${n}. After a random start, you take every ___th student.`, ...num(r, g, [n, g * 2, g - 1]), why: `Gap: ${g * n} ÷ ${n} = ${g}.` }; };
const nextQ = r => { const g = int(r, 5, 15), s = int(r, 1, g), k = int(r, 3, 5); return { q: `A systematic random sample starts at number ${s} and takes every ${g}th person. What is the number of person ${k} in the sample?`, ...num(r, s + (k - 1) * g, [s + k * g, k * g, s + (k - 2) * g]), why: `Person 1 is number ${s}. Add ${g} another ${k - 1} times: ${s} + ${k - 1} × ${g} = ${s + (k - 1) * g}.` }; };
const stratQ = r => { const [a, b] = one(r, [[3, 2], [7, 3], [4, 1], [1, 3], [3, 7], [1, 4]]), u = int(r, 4, 12) * 10, m = one(r, [2, 3, 4, 5]), A = a * u, B = b * u, n = (a + b) * m; return { q: `A town has ${A} adults and ${B} elderly residents. How many adults should be in a stratified random sample of ${n}?`, ...num(r, a * m, [b * m, n / 2, n]), why: `Total: ${A + B}. ${A} ÷ ${A + B} × ${n} = ${a * m}.` }; };
const pctQ = r => { const n = one(r, [20, 25, 50]), k = int(r, 3, n - 3), p = 100 / n; return { q: `In a survey of ${n} residents, ${k} walk to the MRT station. What percentage is this?`, ...num(r, k * p, [k, 100 - k * p, k * p + 10], '%'), why: `${k} ÷ ${n} × 100 = ${k * p}%.` }; };
const densQ = r => { const a = int(r, 2, 9), d = int(r, 3, 15) * 1000, c = n => String(n).replace(/\B(?=(\d{3})+$)/g, ','), o = mix(r, [d, a * d, d / 2, d + 1000]); return { q: `A neighbourhood has ${c(a * d)} people in an area of ${a} square km. Find its population density.`, opts: o.map(v => c(v) + ' people per square km'), ans: o.indexOf(d), why: `Density = people ÷ area: ${c(a * d)} ÷ ${a} = ${c(d)}.` }; };
const co2Q = r => { const k = int(r, 3, 20); return { q: `A car releases 160 g of carbon dioxide for each person per km, and a train releases 30 g (example data). How much less is released if one person travels ${k} km by train instead of by car?`, ...num(r, 130 * k, [160 * k, 30 * k, 190 * k], ' g'), why: `160 − 30 = 130 g for each km. 130 × ${k} = ${130 * k} g.` }; };
const saveQ = r => { const b = one(r, [200, 300, 400, 500]), p = one(r, [5, 10, 15, 20, 25]), s = b * p / 100; return { q: `A flat used ${b} kWh of electricity in a month. After changing its lights, it used ${b - s} kWh. What percentage was saved?`, ...num(r, p, [100 - p, s, p + 5], '%'), why: `Saved: ${b} − ${b - s} = ${s} kWh. ${s} ÷ ${b} × 100 = ${p}%.` }; };
const bank = {
  fieldwork: { easy: [
      ['Which method is it? {}', ['convenience', 'simple random', 'systematic random'], [['You ask the first 10 people who walk past.', 0, 'They are the easiest to reach.'], ['You draw 10 names from a box that holds every name.', 1, 'Everyone has an equal chance.'], ['You start at number 4 on a list and take every 8th name.', 2, 'It has a random start and then a fixed gap.']]],
      ['Primary or secondary data? {}', ['primary data', 'secondary data'], [['You count the cars on a road yourself.', 0, 'You collected it.'], ['You read a government report about buses.', 1, 'Someone else collected it.'], ['You interview a shop owner.', 0, 'You collected it.'], ['You copy a rainfall table from a website.', 1, 'Someone else collected it.']]],
      ['Which graph fits best? {}', ['bar graph', 'pie chart', 'line graph', 'map'], [['Compare how many people use four parks.', 0, 'Bars are easy to compare.'], ['Show the share of each kind of waste.', 1, 'A pie chart shows shares of a whole.'], ['Show how traffic changes from 6 am to 6 pm.', 2, 'A line shows change over time.'], ['Show where the bus stops are.', 3, 'A map shows places.']]],
      ['Spot or transect sampling? {}', ['spot sampling', 'transect sampling'], [['Test the river just before and just after a factory.', 0, 'You test chosen points.'], ['Record the plants every 10 m from the sea to the land.', 1, 'You test points along a line.']]]],
    medium: [gapQ, nextQ, pctQ, ['What is wrong with the survey question? {}', FAULTS, DOCTOR.map(d => [`"${d[0]}"`, d[1], `${d[3]} Better: ${d[2]}`])]],
    hard: [stratQ, ['Quota or stratified random? {}', ['quota', 'stratified random'], [['The interviewer stops any 10 men and any 10 women in the street.', 0, 'The interviewer picks the people in each group.'], ['Names are split by age group. A computer picks from each group in proportion to its size.', 1, 'Chance picks the people, and each group has its fair share.'], ['It is a probability method.', 1, 'Chance decides who is chosen.'], ['It needs no list of the population.', 0, 'The interviewer only fills a set number for each group.']]],
      ['Question, hypothesis or neither? {}', IDEAS, IDEA], ['Which scale is it? {}', ['Likert scale', 'frequency scale', 'ranking scale'], [['Strongly agree, agree, disagree, strongly disagree', 0, 'It measures agreement.'], ['Never, sometimes, often, always', 1, 'It measures how often.'], ['Put these 4 facilities in order from 1 to 4.', 2, 'It puts items in order.']]],
      ['Which improvement fits the limitation? {}', ['ask at different times of the day and week', 'visit homes or use a full list of residents', 'ask more people from every group'], [['All the data came from one Monday morning.', 0, 'Working people and weekend visitors were missed.'], ['Only people at the shopping centre were asked.', 1, 'People who do not shop there were missed.'], ['Only 8 people were asked in a town of 5,000.', 2, 'A very small sample may not match the population.']]]] },
  townbuilder: { easy: [
      ['Economic, social or environmental? {}', ['economic', 'social', 'environmental'], [['Local shops have enough customers.', 0, 'Businesses can earn money.'], ['Neighbours meet and help each other.', 1, 'It builds a community.'], ['Rain is stored and used to water gardens.', 2, 'It saves water.'], ['Bus routes cost less for each passenger.', 0, 'Costs are shared.'], ['Waste is recycled.', 2, 'Less rubbish is thrown away.']]],
      ['Where is the best place? {}', ['next to the MRT station', 'far from homes', 'in the middle of the homes'], [['A shopping centre that needs many customers', 0, 'Many people pass by.'], ['A factory that makes smoke and noise', 1, 'Homes stay clean and quiet.'], ['A playground for young children', 2, 'Children can walk there safely.']]]],
    medium: [densQ, co2Q, saveQ, ['Which plan fits best? {}', PLANS, FIXES]],
    hard: [densQ, ['Which ecosystem service is it? {}', SERVICES, NATURE],
      ['Complete the explanation. {}', ['so each bus carries more passengers and the cost is shared', 'so journeys are shorter and people save time and money', 'so rain soaks in and there are fewer floods'], [['High population density means many people live near each stop,', 0, 'This lowers the cost of transport.'], ['Homes, jobs and services are planned together,', 1, 'This is integrated land-use planning.'], ['Parks have soil and plants instead of concrete,', 2, 'This is a regulating service.']]],
      ['What is the trade-off? {}', ['fewer homes can be built', 'some workers have a longer trip', 'drivers have to pay more'], [['A forest is kept instead of being cleared for flats.', 0, 'Nature is protected, but land for homes is lost.'], ['Factories are moved far away from homes.', 1, 'The air near homes is cleaner, but jobs are further away.'], ['ERP is used on a busy road.', 2, 'Traffic is lighter, but driving costs more.']]]] }
};
const make = (tool, lv, rnd = Math.random) => {
  const sets = bank[tool][['easy', 'medium', 'hard'][lv - 1]], s = sets[Math.floor(rnd() * sets.length)];
  if (typeof s === 'function') return s(rnd);
  const it = one(rnd, s[2]);
  return { q: s[0].replace('{}', () => it[0]), opts: s[1], ans: it[1], why: it[2] };
};
module.exports = { PEOPLE, GROUPS, QUESTION, countBy, yes, TRUTH, SPOTS, METHODS, sample, crowd, result, spread, FAULTS, DOCTOR, IDEAS, IDEA, PLACES, place, FIELD_SAY, stratSteps, COLS, ROWS, FOREST, PIECES, TOTAL, steps, RULES, PILLARS, judge, full, EXAMPLE, TOWN_SAY, piece, PLANS, FIXES, SERVICES, SERVICE_SAY, NATURE, bank, make };
TT.geo2Kit = module.exports; })(globalThis.TT = globalThis.TT || {});
