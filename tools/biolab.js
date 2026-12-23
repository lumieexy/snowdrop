(TT => {
  // ---------- Pure logic (tested in checks/biolab.js) ----------
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const BL = TT.bl = {};
  const K = ['iodine', 'benedict', 'biuret', 'ethanol'];
  const TESTS = { iodine: 'Iodine', benedict: 'Benedict’s', biuret: 'Biuret', ethanol: 'Ethanol' };
  const NUT = { iodine: 'starch', benedict: 'reducing sugar', biuret: 'protein', ethanol: 'fat' };
  const NK = { iodine: 's', benedict: 'r', biuret: 'p', ethanol: 'f' };
  // Size of a switched-on error: 0 when off, 1 for true, else the number given (0.5 small, 1 medium, 2 large).
  const sz = (err, id) => !err || !err[id] ? 0 : err[id] === true ? 1 : +err[id];
  // Benedict's colour scale, from no reducing sugar (0) to a lot (4). It is only semi-quantitative.
  BL.BEN = [['blue', '#2f78d0', 'none'], ['green', '#5ea53a', 'a trace'], ['yellow', '#e2c32b', 'a small amount'], ['orange', '#e5832a', 'a moderate amount'], ['brick-red', '#a8331c', 'a large amount']];
  // s = starch, r = reducing sugar level 0–4, p = protein, f = fat. look = colour of the sample in water.
  BL.FOODS = {
    starch: { name: 'Starch suspension', look: '#f1f0e8', s: 1 },
    glucose: { name: 'Glucose solution (1%)', look: '#eef6fb', r: 4 },
    dglucose: { name: 'Dilute glucose (0.1%)', look: '#eef6fb', r: 2 },
    sucrose: { name: 'Sucrose solution', look: '#eef6fb', su: 1 }, // su: non-reducing sugar (only matters for the "hydrolysed sucrose" error)
    albumen: { name: 'Egg white', look: '#efedd5', p: 1 },
    oil: { name: 'Cooking oil', look: '#f0d264', f: 1 },
    milk: { name: 'Milk', look: '#faf9f2', r: 3, p: 1, f: 1 },
    juice: { name: 'Apple juice', look: '#efd98d', r: 4 },
    bread: { name: 'Bread', look: '#ede1c3', s: 1, r: 1, p: 1 },
    potato: { name: 'Potato', look: '#eee7cc', s: 1 },
    peanut: { name: 'Peanut', look: '#e7d0a3', p: 1, f: 1 },
    water: { name: 'Distilled water (control)', look: '#eef6fb' },
  };
  BL.benedictColour = level => {
    const l = clamp(Math.round(+level || 0), 0, 4), [name, colour, amount] = BL.BEN[l];
    return { level: l, name, colour, amount, ppt: l > 0, obs: l ? `blue → ${name} precipitate` : 'remains blue, no precipitate' };
  };
  // err (optional): experimental errors switched on, see BL.errorTypes.food.
  BL.foodTest = (sample, test, err = {}) => {
    let f = typeof sample === 'string' ? BL.FOODS[sample] : sample;
    if (!f) throw new Error('unknown food ' + sample);
    if (Object.keys(err).length) {
      f = { ...f };
      if (test === 'benedict') {
        if (err.sucrose && f.su) f.r = Math.max(f.r || 0, 3); // hydrolysed sucrose → glucose + fructose
        if (err.contam) f.r = Math.max(f.r || 0, 2);          // glucose left in the dropper or tube
        if (err.little) f.r = Math.max(0, (f.r || 0) - 2);    // weaker colour
        if (err.unheated) f.r = 0;                            // Benedict's needs heat
      }
      if (test === 'biuret' && err.little || test === 'iodine' && err.hotIodine || test === 'ethanol' && err.noWater) f[NK[test]] = 0;
    }
    if (test === 'iodine') return f.s ? { colour: '#1c1d3c', positive: true, obs: 'brown → blue-black', short: 'blue-black' } : { colour: '#b3661e', positive: false, obs: 'remains brown', short: 'brown' };
    if (test === 'benedict') { const b = BL.benedictColour(f.r); return { colour: b.colour, positive: b.ppt, obs: b.obs, short: b.ppt ? b.name + ' ppt' : 'blue', level: b.level }; }
    if (test === 'biuret') return f.p ? { colour: '#7a3f9d', positive: true, obs: 'blue → violet (purple)', short: 'violet' } : { colour: '#3f7fd2', positive: false, obs: 'remains blue', short: 'blue' };
    if (test === 'ethanol') return f.f ? { colour: '#f6f5ef', positive: true, obs: 'cloudy white emulsion forms', short: 'cloudy white emulsion', emul: 1 } : { colour: '#e9f3f8', positive: false, obs: 'remains clear', short: 'clear', emul: 0 };
    throw new Error('unknown test ' + test);
  };
  // Salivary amylase: activity doubles every 10 °C up to the optimum (40 °C), then falls steeply as it denatures.
  BL.AMY_OPT_T = 40; BL.AMY_OPT_PH = 7;
  BL.amylaseRate = (tempC, pH = 7) => (tempC <= 40 ? 2 ** ((tempC - 40) / 10) : Math.exp(-(((tempC - 40) / 9) ** 2))) * Math.exp(-(((pH - 7) / 1.6) ** 2));
  // Seconds until the iodine stays brown; Infinity when the starch is still there after 20 min (enzyme denatured or far too slow).
  BL.amylaseTime = (tempC, pH = 7) => { const s = 60 / BL.amylaseRate(tempC, pH); return s > 1200 ? Infinity : Math.round(s); };
  // % change in mass of a potato strip; positive gains water. Zero where the solution matches the cell sap.
  BL.osmosisChange = (conc, sapConc = 0.3) => 30 * Math.tanh(1.6 * (sapConc - conc));
  // Where a graph of [x, y] points crosses y = 0 (straight lines between points), or null.
  BL.noChange = pts => {
    const p = [...pts].sort((a, b) => a[0] - b[0]);
    for (let i = 0; i + 1 < p.length; i++) { const [x0, y0] = p[i], [x1, y1] = p[i + 1]; if (y0 === 0) return x0; if (y0 * y1 < 0) return x0 + (x1 - x0) * y0 / (y0 - y1); }
    return p.length && p[p.length - 1][1] === 0 ? p[p.length - 1][0] : null;
  };
  // Bubbles per minute from pondweed. Light intensity ∝ 1/d²; at close range something else (CO₂, temperature) limits.
  // err (optional): lampHeat warms the water (enzymes faster), roomLight adds light, noAdjust averages with the previous distance prev, bubbleSize scatters the count.
  BL.bubbleRate = (distanceCm, err = {}, prev) => {
    const base = d => { if (!(d > 0)) return 0; const I = (10 / d) ** 2 + .08 * sz(err, 'roomLight'); const T = BL.pondTemp(d, err); return 48 * I / (I + 0.6) * (T <= 35 ? 2 ** ((T - BL.ROOM) / 10) : 2 * Math.exp(-(((T - 35) / 6) ** 2))); };
    if (!(distanceCm > 0)) return 0;
    let r = base(distanceCm);
    if (err.noAdjust && prev > 0 && prev !== distanceCm) r = (r + base(prev)) / 2;
    return r * (1 + .35 * sz(err, 'bubbleSize') * Math.sin(distanceCm * 2.7));
  };
  // Water uptake in mm³ per minute: volume of the capillary the bubble moved along (π r² × distance) ÷ time.
  BL.potometerRate = (distance, minutes, radius) => minutes > 0 ? Math.PI * radius ** 2 * distance / minutes : 0;
  // Bubble movement in mm per minute for the bench potometer.
  // err (optional) and rep (0 = first reading after a change): wet leaves lower it, an air leak makes repeats erratic, not settling makes the first too high.
  // With the plastic bag on, the fan has no effect: the bag keeps the air round the leaf humid, so moving air away cannot take more water out.
  BL.potoDistance = ({ wind = false, light = true, humid = false } = {}, err = {}, rep = 0) => 4 * (wind && !humid ? 2 : 1) * (light ? 1.5 : 0.4) * (humid ? 0.35 : 1)
    * (err.wet ? .45 : 1) * (err.airLeak ? [.55, .15, .35][rep % 3] : 1) * (err.notSettled && rep === 0 ? 1.6 : 1);
  // Hydrogencarbonate indicator: net CO₂ released (+) or taken in (−).
  BL.indicator = net => net > 0 ? { name: 'yellow', colour: '#e8c12c', co2: 'more CO₂ than air' } : net < 0 ? { name: 'purple', colour: '#7d2f8e', co2: 'less CO₂ than air' } : { name: 'red', colour: '#d4493a', co2: 'same as air' };
  BL.leafStarch = ({ chlorophyll, light }) => !!(chlorophyll && light);

  // ---------- Experimental errors the teacher can switch on (tested in checks/biolab.js) ----------
  // kind = what the error does to the result; does = what happens; avoid = how to prevent it; sz = has a size (small/medium/large);
  // ex = other kinds a student could also defend (e.g. "rate too low" when the time is too high), so "Spot the error" never offers them.
  BL.KINDS = { fp: 'False positive', fn: 'False negative', hi: 'Value too high', lo: 'Value too low', sc: 'Scattered, unreliable results', fl: 'Differences too small (graph flattened)', pr: 'Less precise (poor resolution)', nc: 'No valid conclusion (no control)', sh: 'Temperatures not as recorded (optimum appears shifted)' };
  const E = (id, label, kind, does, avoid, s, ex = []) => ({ id, label, kind, does, avoid, sz: !!s, ex });
  const enzErrors = ph => [
    ph ? E('noBuffer', 'pH buffer not added', 'fl', 'Without a buffer every tube is at about the same pH (near 7), so the time hardly changes with the “pH”.', 'Add the same volume of the correct buffer to every tube.')
      : E('noEquil', 'Solutions not left in the water bath before mixing', 'sh', 'The mixture starts near room temperature and is not at the bath temperature while it reacts, so cold baths seem too fast, the optimum seems too high, and even 60 °C digests some starch before the amylase is denatured.', 'Leave the starch and amylase in separate tubes in the bath for 5 min before mixing.', 1, ['fl']),
    E('interval', 'Drops tested every 60 s instead of every 30 s', 'pr', 'The end point is only known to the nearest 60 s, so times are rounded up and different conditions can give the same time.', 'Test a drop every 30 s (or more often).'),
    E('tile', 'Spotting tile not washed (starch left in the wells)', 'hi', 'Left-over starch turns the iodine blue-black, so the end point is seen later and every time is too long.', 'Wash and dry the tile, and rinse the dropper, before each run.', 1, ['lo']),
    ph ? E('drift', 'Water bath temperature drifting (not checked)', 'hi', 'The bath cools towards room temperature, so every reaction is slower and every time is too long.', 'Check the bath with a thermometer during the run; use a thermostatic bath.', 1, ['lo'])
      : E('drift', 'Water bath temperature drifting (not checked)', 'fl', 'Hot baths cool and cold baths warm towards room temperature, so the real temperatures are closer together than recorded and the differences are too small.', 'Check the bath with a thermometer during the run; use a thermostatic bath or add hot or cold water.', 1, ['sh']),
    E('scatter', 'End point judged inconsistently', 'sc', 'Deciding when the iodine “stays brown” differently each time gives random errors: points scatter about the true curve.', 'Compare each well with a reference well of iodine and water; repeat 3 times and find the mean.', 1),
  ];
  BL.errorTypes = {
    food: [
      E('unheated', 'Benedict’s test not heated', 'fn', 'Benedict’s solution only reacts with reducing sugar when heated, so it stays blue even with glucose.', 'Heat in a boiling water bath for 2–3 min.'),
      E('contam', 'Benedict’s dropper or test tube contaminated with glucose', 'fp', 'Glucose left in the dropper or tube gives a green or yellow precipitate even with water or sucrose.', 'Use a clean dropper and tube for every sample, and always test distilled water as a control.'),
      E('little', 'Too little reagent (a few drops instead of 2 cm³)', 'fn', 'Too little Benedict’s gives a weaker colour; too little biuret gives a violet too faint to see, so protein is missed.', 'Add an equal volume (2 cm³) of reagent to the sample.'),
      E('hotIodine', 'Iodine added to a hot sample', 'fn', 'The blue-black starch–iodine colour does not form while the sample is hot, so starch is missed.', 'Cool the sample to room temperature before adding iodine.'),
      E('noWater', 'Ethanol test done without water', 'fn', 'Fat dissolves in ethanol and stays clear; the white emulsion only forms when the ethanol is poured into water.', 'Pour the ethanol mixture into a test tube of water.'),
      E('sucrose', 'Sucrose solution partly broken down (old, or acid left in the tube)', 'fp', 'Sucrose is not a reducing sugar, but once it is hydrolysed to glucose and fructose it gives a positive Benedict’s test, so sucrose is wrongly called a reducing sugar.', 'Use fresh sucrose solution and clean tubes; sucrose should stay blue.'),
    ],
    temp: enzErrors(false),
    ph: enzErrors(true),
    potato: [
      E('notBlotted', 'Strips not blotted dry before reweighing', 'hi', 'Solution on the surface adds mass, so every final mass and % change is too high and the no-change point moves to a higher concentration.', 'Blot each strip gently with paper towel, the same way, before every weighing.', 1),
      E('sizes', 'Strips of different sizes, from different potatoes', 'sc', 'Different potatoes have different sap concentrations and strips of different size change by different amounts in 30 min, so the points scatter.', 'Cut all the strips from one potato with a cork borer and cut them to the same length.', 1),
      E('times', 'Strips left in the solutions for different times', 'sc', 'Strips taken out early have not finished changing mass, so their % changes are too close to zero.', 'Time every strip for the same 30 min.'),
      E('zero', 'Balance not zeroed (zero error)', 'hi', 'Every mass reads too high by the same amount (a systematic error). The change in mass is still right, but the % change is slightly too small.', 'Press tare (zero) with nothing on the pan before weighing.', 1),
      E('peel', 'Peel left on some strips', 'sc', 'Potato peel has a waterproof layer that slows osmosis, so those strips change mass less than the others.', 'Remove all the peel before cutting the strips.'),
    ],
    visking: [
      E('leak', 'Tubing leaks (knot not tight, or a hole)', 'fp', 'Starch escapes through the leak, so the water outside turns blue-black with iodine, as if starch had passed through the membrane.', 'Tie both ends tightly and check for leaks before starting.'),
      E('notRinsed', 'Outside of the tubing not rinsed before the start', 'fp', 'Mixture on the outside of the tubing gets into the water, so the 0 min test is already positive and the results cannot show what passed through.', 'Rinse the outside of the tubing with distilled water before putting it in the water.'),
    ],
    pondweed: [
      E('lampHeat', 'Lamp heats the water (no heat filter or beaker of water)', 'hi', 'Close to the lamp the water warms up, so photosynthesis enzymes work faster: the rate close to the lamp is too high and is no longer set by light alone.', 'Put a beaker of water (heat filter) between lamp and tube, or use an LED lamp; check the temperature.', 1),
      E('noAdjust', 'No time to adjust after moving the lamp', 'hi', 'Counting at once mixes the old and new rates; as the lamp is moved further away each time, each count is too high.', 'Wait 5 min at each new distance before counting.'),
      E('bubbleSize', 'Counting bubbles of different sizes', 'sc', 'Bubbles are different sizes, so the number of bubbles is not a fair measure of the volume of oxygen: counts scatter.', 'Collect the gas in a syringe or gas tube and measure its volume.', 1),
      E('roomLight', 'Background light in the room', 'hi', 'Room light adds to the lamp, so far from the lamp the rate is too high and the graph is flattened.', 'Work in a darkened room so the lamp is the only light source.', 1),
    ],
    leaf: [
      E('notDestarched', 'Plant not destarched first', 'fp', 'Starch made before the experiment is still in the green cells, so the leaf from the dark and the part under foil turn blue-black.', 'Keep the plant in darkness for 48 h, then test one leaf to check it has no starch.'),
      E('notBoiled', 'Leaf not boiled', 'fn', 'The membranes are intact, so iodine cannot get into the cells: the whole leaf stays brown even where there is starch.', 'Boil the leaf in water for 1 min first.'),
      E('noEthanol', 'Ethanol step skipped', 'fn', 'Green chlorophyll stays in the leaf and masks the colour, so the blue-black cannot be seen.', 'Decolourise the leaf in hot ethanol (Bunsen off) until it is pale.'),
    ],
    poto: [
      E('airLeak', 'Air leak at a joint, or shoot not cut under water', 'sc', 'Air gets into the xylem or the apparatus, so the bubble moves unevenly: repeat readings vary a lot and are too low.', 'Cut the shoot and fit it under water, and seal the joints with petroleum jelly.', 0, ['lo']),
      E('wet', 'Leaves wet', 'lo', 'A film of water on the leaves keeps the air at the surface humid and covers stomata, so less water vapour diffuses out: every rate is too low.', 'Blot the leaves dry before starting.'),
      E('notSettled', 'Not left to settle after a change', 'hi', 'The shoot is still adjusting, so the first reading after each change is too high and differs from the repeats.', 'Leave 5 min to settle; take 3 readings and leave out anomalies.', 0, ['sc']),
    ],
    co2: [
      E('noControl', 'No control tube (boiled peas)', 'nc', 'Without boiled peas you cannot show that the colour change is caused by respiration of living peas.', 'Set up an identical tube with boiled (dead), disinfected peas.'),
      E('tooLong', 'Tubes left far too long (2 days)', 'fp', 'Microorganisms grow on the boiled peas and respire, so even the control turns yellow.', 'Rinse the peas in disinfectant and read the colours after about 1 h.'),
      E('exposed', 'Tubes not sealed (indicator open to the air)', 'fn', 'CO₂ escapes to, or comes in from, the air, so the indicator stays red and the changes are missed.', 'Seal every tube with a bung.'),
    ],
  };
  // Amylase run with errors: s = exact end point (s), t = recorded time (whole sampling intervals; Infinity if never), end = bath temperature at the end.
  BL.ROOM = 25; BL.AMY_WELLS = 24;
  BL.amylaseRun = (v, isT, err = {}) => {
    const set = isT ? v : 35, iv = err.interval ? 60 : 30, N = BL.AMY_WELLS;
    const end = +(set + (BL.ROOM - set) * .3 * sz(err, 'drift')).toFixed(1);
    const te = set + (BL.ROOM - set) * Math.min(.9, .4 * sz(err, 'noEquil')) + (end - set) / 2;
    let s = BL.amylaseTime(te, isT || err.noBuffer ? 7 : v);
    if (s !== Infinity) s = Math.round(s * (1 + .4 * sz(err, 'scatter') * Math.sin(v * 7.3 + 1)) + 60 * sz(err, 'tile'));
    return { s, t: s > N * iv ? Infinity : Math.ceil(s / iv) * iv, iv, end, n: N };
  };
  // One potato strip (i = 0–5) with errors: length/mm, minutes in solution, masses as read on the balance and % change.
  BL.POT_C = [0, .2, .4, .6, .8, 1]; BL.POT_M0 = [2.52, 2.47, 2.55, 2.49, 2.51, 2.46];
  BL.potatoRun = (i, sap = .3, err = {}) => {
    const s = sz(err, 'sizes'), len = 50 - Math.min(40, s * [0, 14, 0, 8, 20, 4][i]), min = err.times ? [30, 15, 30, 10, 30, 20][i] : 30;
    const peel = !!err.peel && (i === 1 || i === 4), zero = +(.1 * sz(err, 'zero')).toFixed(2);
    const pct = BL.osmosisChange(BL.POT_C[i], sap + .06 * s * [1, -1, .5, -.8, .3, -.5][i]) * (s ? (50 / len) ** .5 : 1)
      * (1 - Math.exp(-min / 12)) / (1 - Math.exp(-30 / 12)) * (peel ? .3 : 1);
    const m0t = +(BL.POT_M0[i] * len / 50).toFixed(2), m1t = +(m0t * (1 + pct / 100)).toFixed(2);
    const m0 = +(m0t + zero).toFixed(2), m1 = +(m1t + zero + .15 * sz(err, 'notBlotted')).toFixed(2);
    return { c: BL.POT_C[i], len, min, peel, zero, m0, m1, pc: (m1 - m0) / m0 * 100 };
  };
  // Starch (s) and reducing sugar (r) in a Visking tubing sample: 'in' or 'out', after min minutes.
  BL.viskingTest = (where, min, err = {}) => where === 'in' ? { s: 1, r: 4 } : { s: err.notRinsed || err.leak && min > 0 ? 1 : 0, r: min > 0 ? 3 : err.notRinsed ? 1 : 0 };
  // Pondweed water temperature: room temperature unless the lamp heats it (no heat filter).
  BL.pondTemp = (d, err = {}) => +(BL.ROOM + (d > 0 ? 100 / d : 0) * sz(err, 'lampHeat')).toFixed(1);
  // Leaf colour with iodine; starch = what the student would conclude from the colour.
  BL.leafColour = ({ chlorophyll, light }, err = {}) => {
    if (err.noEthanol && chlorophyll) return { name: 'dark green (colour masked)', colour: '#2f4a2a', starch: false };
    const starch = !err.notBoiled && !!(chlorophyll && (light || err.notDestarched));
    return starch ? { name: 'blue-black', colour: '#1d1e3c', starch } : { name: 'brown', colour: '#b8742b', starch };
  };
  // CO₂ tubes: [id, contents, net CO₂ (+ released, − taken in), what is inside].
  BL.co2Tubes = (err = {}) => [['A', 'germinating peas', 1, 'peas'], ['B', 'boiled peas (control)', err.tooLong ? 1 : 0, 'peas'], ['C', 'pondweed in light', -1, 'weed'], ['D', 'pondweed in foil (dark)', 1, 'weed']]
    .filter(t => !(err.noControl && t[0] === 'B')).map(t => err.exposed ? [t[0], t[1], 0, t[3]] : t);

  // "Spot the error": a student's results with one error (eid) switched on, as plain text. Clue columns (bath at end, empty balance, wait time…) read normally without the error.
  BL.spotData = (pid, eid) => {
    const err = eid ? { [eid]: 1 } : {}, f1 = v => (+v).toFixed(1);
    if (pid === 'food') return { head: ['Sample', ...K.map(k => TESTS[k])], rows: ['glucose', 'sucrose', 'starch', 'albumen', 'oil', 'water'].map(s => [BL.FOODS[s].name, ...K.map(k => BL.foodTest(s, k, err).short)]) };
    if (pid === 'temp' || pid === 'ph') {
      const isT = pid === 'temp', R = (isT ? [10, 20, 30, 40, 50, 60] : [4, 5, 6, 7, 8, 9]).map(v => [v, BL.amylaseRun(v, isT, err)]);
      return { note: `A drop was tested every ${R[0][1].iv} s.`, head: [isT ? 'Bath set to / °C' : 'pH (bath at 35 °C)', 'Bath at end / °C', 'Time for blue-black to disappear / s', 'Rate = 1000 ÷ time'],
        rows: R.map(([v, r]) => [v, r.end, r.t === Infinity ? `> ${r.n * r.iv}` : r.t, r.t === Infinity ? '0' : f1(1000 / r.t)]) };
    }
    if (pid === 'potato') {
      const R = BL.POT_C.map((_, i) => BL.potatoRun(i, .3, err));
      return { note: `The empty balance read ${R[0].zero.toFixed(2)} g.`, head: ['Sucrose / mol/dm³', 'Strip length / mm', 'Time in solution / min', 'Initial mass / g', 'Final mass / g', '% change'],
        rows: R.map(r => [r.c.toFixed(1), r.len + (r.peel ? ' (peel on)' : ''), r.min, r.m0.toFixed(2), r.m1.toFixed(2), (r.pc >= 0 ? '+' : '') + f1(r.pc)]) };
    }
    if (pid === 'visking') return { head: ['Sample', 'Iodine test', 'Benedict’s test'], rows: [['Water outside, 0 min', 'out', 0], ['Water outside, 30 min', 'out', 30], ['Inside the tubing', 'in', 30]].map(([n, w, m]) => { const o = BL.viskingTest(w, m, err); return [n, BL.foodTest(o, 'iodine').short, BL.foodTest(o, 'benedict').short]; }) };
    if (pid === 'pondweed') return { head: ['Distance / cm', 'Wait before counting / min', 'Water temperature / °C', 'Bubbles per min'], rows: [10, 15, 20, 30, 40, 50].map((d, i, D) => [d, err.noAdjust ? 0 : 5, BL.pondTemp(d, err), Math.round(BL.bubbleRate(d, err, D[i - 1]))]) };
    if (pid === 'leaf') return { head: ['Leaf', 'Part', 'Colour with iodine'], rows: [['Variegated leaf', 'green part', 1, 1], ['Variegated leaf', 'white part', 0, 1], ['Leaf with foil strip', 'uncovered part', 1, 1], ['Leaf with foil strip', 'part under foil', 1, 0], ['Leaf from plant in the dark', 'whole leaf', 1, 0]].map(([l, p, c, li]) => [l, p, BL.leafColour({ chlorophyll: !!c, light: !!li }, err).name]) };
    if (pid === 'poto') return { head: ['Conditions', 'Reading 1 / mm', 'Reading 2 / mm', 'Reading 3 / mm'], rows: [['still air, bright light', {}], ['fan on, bright light', { wind: true }]].map(([n, c]) => [n, ...[0, 1, 2].map(r => f1(BL.potoDistance(c, err, r) * 5))]) };
    if (pid === 'co2') return { note: `Tubes left for ${err.tooLong ? '2 days' : '1 h'} in light.`, head: ['Tube', 'Contents', 'Colour of indicator'], rows: BL.co2Tubes(err).map(([id, n, net]) => [id, n, BL.indicator(net).name]) };
    throw new Error('unknown practical ' + pid);
  };
  // Options for "Spot the error": every error of the practical (one correct), and the kinds of effect (one correct). Opposites are added so there is always a choice.
  BL.spotOptions = (pid, eid) => {
    const L = BL.errorTypes[pid], e = L.find(x => x.id === eid), OPP = { fp: 'fn', fn: 'fp', hi: 'lo', lo: 'hi' };
    const ks = [...new Set(L.flatMap(x => [x.kind, OPP[x.kind]]).filter(Boolean))].filter(k => !e.ex.includes(k));
    return { errors: L.map(x => ({ id: x.id, label: x.label, correct: x.id === eid })), kinds: ks.map(k => ({ k, label: BL.KINDS[k], correct: k === e.kind })), error: e };
  };

  // ---------- Drawing helpers (SVG strings) ----------
  let uid = 0, kp = 'bl-k';
  const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, u) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * clamp(u, 0, 1)).toString(16).padStart(2, '0')).join(''); };
  const lerp = (a, b, u) => a + (b - a) * u;
  // Negative delay from the clock, so CSS loops (steam, flame) carry on smoothly when the SVG is redrawn every frame.
  const ph = (dur, off = 0) => `animation-delay:-${(((performance.now() / 1000 - off) % dur + dur) % dur).toFixed(3)}s`;
  const ease = u => u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
  const benAt = u => { const i = Math.min(3, Math.floor(u)); return mix(BL.BEN[i][1], BL.BEN[i + 1][1], u - i); }; // u in 0–4
  const T = (x, y, s, o = '') => `<text class="bl-t" x="${x}" y="${y}" ${o}>${s}</text>`;
  const BENCH = `<rect width="560" height="300" fill="url(#bl-wall)"/><rect y="300" width="560" height="40" fill="url(#bl-top)"/><rect y="298" width="560" height="3" fill="#97a3b0"/>`;
  // A test tube: liquid clipped to the glass, optional precipitate, emulsion, and things inside (o.inside).
  const tube = (x, y, o = {}) => {
    const w = o.w || 32, h = o.h || 150, r = w / 2, k = kp + uid++, f = o.f || 0, ty = y + h - 3 - (h - 14) * f;
    x += o.dx || 0;
    const inner = `M${x + 2} ${y} V${y + h - r} A${r - 2} ${r - 2} 0 0 0 ${x + w - 2} ${y + h - r} V${y}Z`;
    let s = `<clipPath id="${k}"><path d="${inner}"/></clipPath><path d="${inner}" fill="url(#bl-glass)"/><g clip-path="url(#${k})">`;
    if (f > 0) {
      s += `<rect x="${x}" y="${ty}" width="${w}" height="${h}" fill="${o.c}" fill-opacity="${o.op ?? .93}"/>`;
      if (o.ppt) s += `<rect x="${x}" y="${y + h - (r + 8) * o.ppt}" width="${w}" height="${r + 10}" fill="${o.pc}"/><rect x="${x}" y="${y + h - (r + 8) * o.ppt}" width="${w}" height="${r + 10}" fill="url(#bl-grain)"/>`;
      if (o.emul) s += `<rect x="${x}" y="${ty}" width="${w}" height="${h}" fill="url(#bl-emul)" opacity="${o.emul}"/>`;
      s += `<ellipse cx="${x + r}" cy="${ty}" rx="${r - 2}" ry="2.2" fill="#fff" opacity=".5"/>`;
    }
    s += (o.inside || '') + `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#bl-shine)"/></g>`;
    s += `<path d="M${x} ${y} V${y + h - r} A${r} ${r} 0 0 0 ${x + w} ${y + h - r} V${y}" fill="none" stroke="#748191" stroke-width="1.6"/><rect x="${x - 3}" y="${y - 3}" width="${w + 6}" height="5" rx="2.5" fill="#eef2f6" stroke="#748191" stroke-width="1.2"/>`;
    if (o.bung) s += `<path d="M${x - 1} ${y - 14} h${w + 2} l-3 18 h${-w + 4}z" fill="#3a3f47"/>`;
    if (o.label) s += T(x + r, y - (o.bung ? 20 : 10), o.label, 'text-anchor="middle"');
    return s;
  };
  const beaker = (x, y, w, h, c, f, o = {}) => {
    const k = kp + uid++, ty = y + h - (h - 6) * f;
    let s = `<clipPath id="${k}"><rect x="${x + 2}" y="${y}" width="${w - 4}" height="${h - 2}" rx="5"/></clipPath><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="url(#bl-glass)"/>`;
    s += `<g clip-path="url(#${k})"><rect x="${x}" y="${ty}" width="${w}" height="${h}" fill="${c}" fill-opacity="${o.op ?? .75}"/><path d="M${x} ${ty} h${w}" stroke="#fff" stroke-width="2" opacity=".7"/>${o.inside || ''}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#bl-shine)"/></g>`;
    for (let i = 1; i < 4; i++) s += `<path d="M${x + w - 14} ${y + h - i * h / 4} h9" stroke="#748191" stroke-width="1"/>`;
    s += `<path d="M${x - 4} ${y - 4} q4 0 4 6 V${y + h - 6} q0 6 6 6 H${x + w - 6} q6 0 6 -6 V${y}" fill="none" stroke="#748191" stroke-width="1.8"/>`;
    if (o.label) s += T(x + w / 2, y + h + 16, o.label, 'text-anchor="middle"');
    return s;
  };
  const bathBack = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="url(#bl-steel)" stroke="#5f6b78" stroke-width="1.5"/><rect x="${x + 7}" y="${y + 7}" width="${w - 14}" height="${h - 14}" rx="4" fill="#e1ebf2"/>`;
  const bathFront = (x, y, w, h, lcd, o = {}) => {
    const wy = y + 26;
    let s = `<rect x="${x + 7}" y="${wy}" width="${w - 14}" height="${h - 33}" fill="url(#bl-wat)" opacity=".78"/><path d="M${x + 7} ${wy} h${w - 14}" stroke="#fff" stroke-width="2" opacity=".85"/>`;
    if (o.boil) for (let i = 0; i < 7; i++) s += `<circle class="bl-boil" style="${ph(1.9, i * .29)}" cx="${(x + 16 + i * (w - 32) / 6).toFixed(1)}" cy="${y + h - 14}" r="2.6" fill="#fff"/>`;
    if (o.steam) for (let i = 0; i < 3; i++) s += `<path class="bl-steam" style="${ph(2.4, i * .8)}" d="M${x + w * (.25 + i * .25)} ${y + 2} c7 -7 -7 -13 0 -21" fill="none" stroke="#aebdcc" stroke-width="3" stroke-linecap="round"/>`;
    s += `<rect x="${x + w / 2 - 34}" y="${y + h - 3}" width="68" height="20" rx="4" fill="#1d2833"/><text class="bl-lcd" x="${x + w / 2}" y="${y + h + 11}" text-anchor="middle">${lcd}</text>`;
    if (o.label) s += T(x + w / 2, y - 8, o.label, 'text-anchor="middle"');
    return s;
  };
  const dropper = (x, y, c = '#b3661e') => `<g filter="url(#bl-sh)"><path d="M${x - 6} ${y - 62} v-14 a6 8 0 0 1 12 0 v14z" fill="#2c3038"/><rect x="${x - 4}" y="${y - 62}" width="8" height="54" rx="2" fill="url(#bl-glass)" stroke="#748191"/><rect x="${x - 3}" y="${y - 38}" width="6" height="30" fill="${c}" opacity=".85"/><path d="M${x - 4} ${y - 9} L${x - 1.4} ${y} H${x + 1.4} L${x + 4} ${y - 9}" fill="${c}" stroke="#748191"/></g>`;
  const drop = (x, y, c) => `<path d="M${x} ${y - 6} C${x + 4} ${y} ${x + 4} ${y + 4} ${x} ${y + 4} C${x - 4} ${y + 4} ${x - 4} ${y} ${x} ${y - 6}Z" fill="${c}"/>`;
  const bunsen = (x, on) => `<rect x="${x - 26}" y="290" width="52" height="10" rx="4" fill="url(#bl-steel)" stroke="#5f6b78"/><rect x="${x - 7}" y="232" width="14" height="60" fill="url(#bl-steel)" stroke="#5f6b78"/><rect x="${x - 9}" y="270" width="18" height="9" rx="2" fill="#4b5563"/><path d="M${x + 26} 294 h28" stroke="#e98b2a" stroke-width="5" stroke-linecap="round"/>`
    + (on ? `<g class="bl-flk" style="${ph(.32)}"><path d="M${x} 186 C${x + 13} 204 ${x + 11} 226 ${x} 232 C${x - 11} 226 ${x - 13} 204 ${x} 186Z" fill="url(#bl-flame)" opacity=".85"/><path d="M${x} 206 C${x + 6} 216 ${x + 5} 228 ${x} 232 C${x - 5} 228 ${x - 6} 216 ${x} 206Z" fill="#2f7bf0" opacity=".9"/></g>` : '');
  const clock = (x, y, txt) => `<g><rect x="${x}" y="${y}" width="96" height="34" rx="9" fill="#1d2833"/><circle cx="${x + 17}" cy="${y + 17}" r="9" fill="none" stroke="#7dffb0" stroke-width="2"/><path d="M${x + 17} ${y + 17} v-6" stroke="#7dffb0" stroke-width="2"/><text class="bl-lcd" x="${x + 58}" y="${y + 22}" text-anchor="middle" style="font-size:14px">${txt}</text></g>`;
  const mmss = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
  const sw = c => `<span class="bl-sw" style="background:${c}"></span>`;
  // Elodea: a stem with whorls of small leaves.
  const weed = (x, y0, y1) => { let s = `<path d="M${x} ${y0} C${x - 4} ${lerp(y0, y1, .4)} ${x + 4} ${lerp(y0, y1, .7)} ${x} ${y1}" stroke="#2f6b2a" stroke-width="2.5" fill="none"/>`; for (let y = y0 - 8; y > y1 + 4; y -= 11) s += [-1, 1].map(d => `<ellipse cx="${x + d * 6}" cy="${y}" rx="6.5" ry="2.4" transform="rotate(${d * -25} ${x + d * 6} ${y})" fill="#3f8f3a"/>`).join(''); return s; };

  const DEFS = `<defs>
    <linearGradient id="bl-wall" x2="0" y2="1"><stop offset="0" stop-color="#fdfeff"/><stop offset="1" stop-color="#edf1f5"/></linearGradient>
    <linearGradient id="bl-top" x2="0" y2="1"><stop offset="0" stop-color="#cbd3dc"/><stop offset="1" stop-color="#a9b4c0"/></linearGradient>
    <linearGradient id="bl-glass" x2="1"><stop offset="0" stop-color="#dfe9f1" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity=".15"/><stop offset="1" stop-color="#d4e0ea" stop-opacity=".6"/></linearGradient>
    <linearGradient id="bl-shine" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".14" stop-color="#fff" stop-opacity=".7"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".78" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient>
    <linearGradient id="bl-wat" x2="0" y2="1"><stop offset="0" stop-color="#cfe7f7"/><stop offset="1" stop-color="#86bde3"/></linearGradient>
    <linearGradient id="bl-steel" x2="1"><stop offset="0" stop-color="#9aa6b2"/><stop offset=".35" stop-color="#eef2f5"/><stop offset=".6" stop-color="#c3ccd5"/><stop offset="1" stop-color="#8793a0"/></linearGradient>
    <linearGradient id="bl-wood" x2="0" y2="1"><stop offset="0" stop-color="#d9a868"/><stop offset="1" stop-color="#a9763d"/></linearGradient>
    <linearGradient id="bl-potato" x2="1"><stop offset="0" stop-color="#e9d58f"/><stop offset=".4" stop-color="#fbf0c4"/><stop offset="1" stop-color="#dcc57c"/></linearGradient>
    <radialGradient id="bl-flame" cy=".8"><stop offset="0" stop-color="#bfe0ff"/><stop offset=".6" stop-color="#5aa0ff"/><stop offset="1" stop-color="#2a5fd0"/></radialGradient>
    <radialGradient id="bl-glow"><stop offset="0" stop-color="#fff6c4"/><stop offset=".5" stop-color="#ffd84d" stop-opacity=".6"/><stop offset="1" stop-color="#ffcc29" stop-opacity="0"/></radialGradient>
    <pattern id="bl-emul" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="#c9ccd2"/><circle cx="5.5" cy="5" r=".9" fill="#d8dade"/></pattern>
    <pattern id="bl-grain" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".9" fill="#000" opacity=".22"/><circle cx="4" cy="3.6" r=".7" fill="#fff" opacity=".25"/></pattern>
    <filter id="bl-sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="1" dy="2" stdDeviation="1.6" flood-color="#1b2633" flood-opacity=".3"/></filter>
  </defs>`;

  const CSS = `
    .bl-root .chip,.bl-root button{min-height:44px}
    .bl-root [hidden]{display:none!important}
    .bl-badge{font-weight:700;border-left:4px solid var(--sun);padding-left:8px}
    .bl-root #bl-spot,.bl-root #bl-err{margin-top:10px}.bl-card li{margin:.3em 0}
    .bl-svg{width:100%;height:auto;display:block;background:#fff;border:1px solid var(--line);border-radius:16px;touch-action:manipulation}
    .bl-pick{display:flex;flex-wrap:wrap;gap:8px 18px;margin-bottom:12px}
    .bl-grp{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
    .bl-grp>b{font-size:13px;text-transform:uppercase;letter-spacing:.05em;opacity:.7}
    .bl-t{font:700 11px Nunito,system-ui,sans-serif;fill:#1f2633}
    .bl-lcd{font:700 12px ui-monospace,Consolas,monospace;fill:#7dffb0}
    .bl-say{min-height:2.8em;font-weight:700;margin:8px 0}
    .bl-sw{display:inline-block;width:14px;height:14px;border-radius:4px;border:1px solid #0004;vertical-align:-2px;margin-right:6px}
    .bl-card p{margin:.35em 0}.bl-card summary{cursor:pointer;min-height:44px;display:flex;align-items:center}
    .bl-safe{border-left:4px solid var(--bad);padding-left:8px}
    .bl-mc{display:grid;gap:6px}.bl-mc button{text-align:left}
    .bl-scale{display:flex;flex-wrap:wrap;gap:4px;font-size:12px;margin:4px 0 8px}.bl-scale span{display:flex;align-items:center}
    .bl-flk{transform-box:fill-box;transform-origin:50% 100%;animation:bl-flk .16s infinite alternate}
    @keyframes bl-flk{to{transform:scaleY(.9) scaleX(1.06)}}
    .bl-steam{animation:bl-st 2.4s linear infinite;opacity:0}
    @keyframes bl-st{0%{opacity:0;transform:translateY(0)}30%{opacity:.7}100%{opacity:0;transform:translateY(-26px)}}
    .bl-boil{animation:bl-bo 1.9s ease-in infinite;opacity:0}
    @keyframes bl-bo{0%{opacity:.9;transform:translateY(0)}100%{opacity:0;transform:translateY(-70px)}}
    .bl-spin{transform-box:fill-box;transform-origin:center;animation:bl-spin .45s linear infinite}
    @keyframes bl-spin{to{transform:rotate(360deg)}}
    @media (prefers-reduced-motion:reduce){.bl-flk,.bl-steam,.bl-boil,.bl-spin{animation:none}.bl-steam{opacity:.45}}`;

  // Challenge questions: the first answer is the right one (they are shuffled on screen).
  const Q = {
    temp: [
      ['Why are the starch and amylase put in the water bath for 5 min before they are mixed?', ['So both are at the set temperature when the reaction starts', 'To denature the amylase', 'To dissolve the iodine', 'To make more maltose'], 'Otherwise the reaction would begin at room temperature and the time would not belong to the set temperature.'],
      ['Predict: at 70 °C, what happens to the drops on the spotting tile?', ['They stay blue-black: amylase is denatured', 'They turn brown faster than at 40 °C', 'They turn brick-red', 'They turn brown after about 60 s'], 'Above about 50 °C the active site loses its shape, so starch is never digested.'],
      ['Why is the reaction slow at 10 °C?', ['Molecules have less kinetic energy, so there are fewer effective collisions', 'Amylase is denatured by cold', 'Starch is a reducing sugar', 'Iodine does not work in cold water'], 'Cold slows the enzyme but does not denature it: warm it up and it works again.'],
      ['Why is the rate worked out as 1 ÷ time?', ['A shorter time means a faster reaction', 'Rate and time mean the same thing', 'To make the numbers bigger', 'Because the enzyme is used up'], 'Rate is inversely proportional to the time taken.'],
      ['Which is the best control for this experiment?', ['Boiled (denatured) amylase with starch', 'Amylase with no iodine', 'Starch at 40 °C with extra amylase', 'Iodine with water'], 'With boiled amylase the blue-black colour never disappears, showing it is the enzyme that digests the starch.'],
    ],
    ph: [
      ['Why is a buffer solution added to the mixture?', ['To keep the pH at the chosen value', 'To speed up the reaction', 'To supply the starch', 'To stop the reaction at the end'], 'A buffer resists changes in pH.'],
      ['Predict: at pH 2 (like the stomach), what happens?', ['The blue-black colour stays: amylase is denatured by the acid', 'The iodine turns brown at once', 'The reaction is fastest', 'Benedict’s solution turns brick-red'], 'This is why starch digestion by salivary amylase stops in the stomach.'],
      ['Which variable must be kept the same in every tube?', ['The temperature of the water bath', 'The pH', 'The time for the blue-black colour to disappear', 'The number of wells used'], 'pH is the variable you change; the time is what you measure.'],
      ['Why does a very high or very low pH slow amylase?', ['It changes the shape of the active site, so starch no longer fits', 'It kills the starch', 'It uses up the iodine', 'It lowers the temperature'], 'Extreme pH denatures the enzyme.'],
    ],
    potato: [
      ['Why is % change in mass used rather than the change in mass?', ['The strips start with different masses, so % change allows a fair comparison', 'It is easier to measure', 'Mass cannot be negative', 'Balances only show percentages'], '% change = (final − initial) ÷ initial × 100.'],
      ['Why does the strip in distilled water gain mass?', ['Water enters the cells by osmosis, from a dilute solution to a more concentrated one, through the partially permeable membrane', 'Sucrose enters the cells', 'The cells grow', 'Water is pulled in by the cell wall'], 'The water potential of pure water is higher than that of the cell sap.'],
      ['Why are the strips blotted dry before weighing?', ['To remove surface solution, which would add extra mass', 'To kill the cells', 'To stop osmosis', 'To make them lighter'], 'Only water inside the cells should be weighed.'],
      ['What happens to the cells in 1.0 mol/dm³ sucrose?', ['They lose water and become flaccid; the cytoplasm shrinks from the wall (plasmolysis)', 'They become turgid', 'They burst', 'Nothing happens'], 'Plant cells do not burst in water because the cell wall resists expansion.'],
    ],
    visking: [
      ['Why does glucose appear outside the tubing, but starch does not?', ['Glucose molecules are small enough to pass through the pores; starch molecules are too large', 'Starch is used up', 'Glucose is pumped out', 'Iodine destroys starch'], 'The tubing is partially permeable, like the cell membrane.'],
      ['Visking tubing is a model of…', ['a partially permeable membrane, such as the wall of the small intestine', 'a cell wall', 'a blood vessel valve', 'a stoma'], 'Only small, soluble molecules pass through: that is why food must be digested.'],
      ['Why is the water outside tested at the start?', ['To show there was no starch or glucose outside at the beginning', 'To warm it up', 'To make the tubing leak', 'To add glucose'], 'A positive result later must then come from the tubing.'],
      ['Why does glucose move out of the tubing?', ['By diffusion, down its concentration gradient', 'By osmosis', 'By active transport', 'Because it is heavier than water'], 'Glucose moves from high concentration (inside) to low concentration (outside).'],
    ],
    pondweed: [
      ['Why is light intensity proportional to 1/d²?', ['The light spreads over an area that grows with the square of the distance', 'The lamp gets dimmer with time', 'Water absorbs light', 'The bubbles block light'], 'Doubling the distance gives a quarter of the light.'],
      ['Why is the tube of pondweed placed in a beaker of water?', ['To keep the temperature constant, as the water absorbs heat from the lamp', 'To give the plant more water', 'To make bubbles bigger', 'To add CO₂'], 'Temperature must be a constant variable.'],
      ['Why is sodium hydrogencarbonate added to the water?', ['To supply carbon dioxide so it does not limit the rate', 'To feed the plant sugar', 'To kill bacteria', 'To change the light'], 'CO₂ is a raw material for photosynthesis.'],
      ['Why wait 5 min after moving the lamp before counting?', ['So the pondweed adjusts to the new light intensity', 'So the lamp cools down', 'To let the bubbles stop', 'To destarch the plant'], 'Counting straight away mixes the old and new rates.'],
      ['Very close to the lamp, the rate stops rising. Why?', ['Another factor, such as CO₂ concentration or temperature, becomes limiting', 'The plant is destarched', 'Light is no longer needed', 'The bubbles are too small'], 'This is a limiting factor.'],
    ],
    leaf: [
      ['Why is the leaf boiled in water first?', ['To kill the cells, stop enzyme action and make the membranes permeable to iodine', 'To remove chlorophyll', 'To make starch', 'To soften the iodine'], 'Boiling also stops starch being changed to sugar during the test.'],
      ['Why must the Bunsen burner be turned off before using ethanol?', ['Ethanol is highly flammable: it is heated in the hot water bath, never over a naked flame', 'Ethanol freezes near a flame', 'The flame turns the leaf blue', 'Ethanol puts out the flame'], 'Ethanol boils at about 78 °C, so hot water is enough.'],
      ['Why is the leaf placed in hot ethanol?', ['To remove the chlorophyll so the colour change with iodine is easy to see', 'To kill the cells', 'To add starch', 'To soften the leaf'], 'The ethanol turns green as chlorophyll dissolves.'],
      ['Why is the plant destarched (kept in darkness for 48 h) before the experiment?', ['So any starch found must have been made during the experiment', 'To kill the leaf', 'To remove chlorophyll', 'To make the leaf soft'], 'In the dark, the plant uses up its stored starch.'],
      ['Why is the leaf dipped in hot water after the ethanol?', ['Ethanol makes the leaf brittle; hot water softens it so it can be spread flat', 'To make it green again', 'To add starch', 'To wash off the iodine'], 'Softening stops the leaf cracking on the tile.'],
    ],
    poto: [
      ['What does a potometer actually measure?', ['The rate of water uptake by the shoot, which is about the rate of transpiration', 'The rate of photosynthesis', 'The mass of the plant', 'The rate of respiration'], 'A little water is used in photosynthesis and to keep cells turgid, so uptake ≈ transpiration.'],
      ['Why does wind increase the rate?', ['It carries water vapour away from the leaf, keeping the concentration gradient steep', 'It cools the leaf', 'It closes the stomata', 'It adds water to the air'], 'Water vapour diffuses out of the stomata faster.'],
      ['Why does a plastic bag over the shoot slow the rate?', ['The air around the leaves becomes humid, so the water vapour gradient is less steep', 'The bag blocks the light completely', 'The bag adds CO₂', 'The bag stops the bubble moving'], 'Less water vapour diffuses out of the leaf.'],
      ['Why is the shoot cut and fitted under water?', ['To stop air entering the xylem and blocking the water column', 'To keep it cool', 'To wash it', 'To destarch it'], 'An air lock would stop water moving up the stem.'],
      ['Why does dim light slow the rate?', ['Stomata close in dim light, so less water vapour diffuses out', 'The plant photosynthesises faster', 'The bubble is harder to see', 'Water evaporates faster'], 'Stomata open in light.'],
    ],
    co2: [
      ['Why does the indicator turn yellow with germinating seeds?', ['They respire, releasing CO₂, which makes the indicator more acidic', 'They photosynthesise', 'They release oxygen', 'They absorb the indicator'], 'Germinating seeds respire quickly.'],
      ['Why is a tube of boiled seeds set up?', ['As a control: dead seeds do not respire, so a colour change must be due to respiration', 'To speed up germination', 'To supply heat', 'To add CO₂'], 'Boiled seeds are also rinsed in disinfectant so microorganisms do not respire.'],
      ['Pondweed in bright light turns the indicator purple because…', ['photosynthesis takes in CO₂ faster than respiration releases it', 'it stops respiring', 'it releases CO₂', 'light bleaches the indicator'], 'Plants respire all the time, light or dark.'],
      ['Limewater turns milky because…', ['CO₂ reacts with it to form a white precipitate of calcium carbonate', 'oxygen dissolves in it', 'it is heated', 'water vapour condenses'], 'Exhaled air has about 4% CO₂, far more than the 0.04% in inhaled air.'],
      ['Pondweed covered with foil turns the indicator yellow because…', ['in the dark it only respires, so CO₂ builds up', 'foil releases CO₂', 'it photosynthesises faster', 'the foil heats the water'], 'No light means no photosynthesis.'],
    ],
  };

  // ---------- Challenge levels ----------
  // A question is [text, options, why]; options[0] is the right answer (shuffled on screen).
  // mc() keeps the right answer first and drops any wrong option that prints the same.
  const mc = (q, right, wrong, why) => [q, [String(right), ...[...new Set(wrong.map(String))].filter(w => w !== String(right)).slice(0, 3)], why];
  const sg = (x, dp = 1) => (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x).toFixed(dp) + '%';
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const frac = (n, d) => { const g = gcd(n, d); return d / g === 1 ? `× ${n / g}` : `× ${n / g}/${d / g}`; };
  const amyRev = what => () => {
    const t = TT.pick([40, 50, 80, 125, 200, 250, 400, 500]), R = 1000 / t;
    return mc(`At one ${what}, the rate was ${R} arbitrary units (rate = 1000 ÷ time). How long did the blue-black colour take to disappear?`, `${t} s`, [`${t * 2} s`, `${t / 2} s`, `${R * 1000} s`],
      `Rearrange rate = 1000 ÷ time: time = 1000 ÷ rate = 1000 ÷ ${R} = ${t} s.`);
  };
  const amyRatio = (what, a, b, ta, tb) => mc(`A student's results: at ${what(a)} the blue-black colour disappeared after ${ta} s; at ${what(b)} it took ${tb} s. Using rate = 1000 ÷ time, how many times faster is the reaction at ${what(b)} than at ${what(a)}?`,
    `${(ta / tb).toFixed(1)} times`, [`${(tb / ta).toFixed(1)} times`, `${(1000 / tb - 1000 / ta).toFixed(1)} times`, `${(ta / tb + .5).toFixed(1)} times`, `${(ta / tb - .5).toFixed(1)} times`],
    `Rate at ${what(a)} = 1000 ÷ ${ta} = ${(1000 / ta).toFixed(2)}; at ${what(b)} = 1000 ÷ ${tb} = ${(1000 / tb).toFixed(2)}. ${(1000 / tb).toFixed(2)} ÷ ${(1000 / ta).toFixed(2)} = ${(ta / tb).toFixed(1)} (the same as ${ta} ÷ ${tb}).`);
  const bank = list => () => { const [q, a, why] = TT.pick(list); return [q, a.slice(), why]; };
  const HARD = {
    temp: [
      () => { const a = TT.pick([10, 15, 20, 25, 30]), b = TT.pick([a + 10, a + 20].filter(x => x <= 40)); return amyRatio(t => `${t} °C`, a, b, BL.amylaseTime(a), BL.amylaseTime(b)); },
      amyRev('temperature'),
      () => {
        const n = TT.rint(3, 12), t = n * 30;
        return mc(`Drops are tested with iodine every 30 s (drop 1 at 30 s). Drop ${n} is the first to stay brown. Between which times did the starch run out?`, `Between ${t - 30} s and ${t} s`, [`Between ${t} s and ${t + 30} s`, `Between ${t - 60} s and ${t - 30} s`, `Exactly at ${t} s`],
          `Drop ${n - 1} (at ${t - 30} s) still turned blue-black, so starch was left then; drop ${n} (at ${t} s) stayed brown. The recorded ${t} s is an upper limit: testing more often makes it more accurate.`);
      },
      bank([
        ['Amylase is kept at 70 °C for 10 min, then cooled to 40 °C and mixed with starch. What happens?', ['The drops stay blue-black: denaturing cannot be reversed', 'Starch is digested at the normal 40 °C rate', 'Starch is digested faster than normal', 'The drops turn brick-red'], 'At 70 °C the active site changed shape for good, so cooling does not bring the enzyme back.'],
        ['Amylase is kept at 5 °C for 10 min, then warmed to 40 °C and mixed with starch. What happens?', ['Starch is digested at the normal 40 °C rate', 'The drops stay blue-black: cold denatured it', 'Starch is never digested', 'The reaction is slower than normal at 40 °C'], 'Cold only slows the molecules; the active site keeps its shape and works again when warmed.'],
        ['Doubling the amylase concentration at 40 °C would most likely…', ['shorten the time, as more active sites are available', 'lengthen the time, as the enzyme is diluted', 'not change the time at all', 'denature the amylase'], 'More enzyme molecules mean more enzyme–substrate complexes form per second, as long as starch is in excess.'],
      ]),
    ],
    ph: [
      () => { const [a, b] = TT.pick([[5, 7], [9, 7], [5, 6], [9, 8], [6, 7], [8, 7]]); return amyRatio(p => `pH ${p}`, a, b, BL.amylaseTime(35, a), BL.amylaseTime(35, b)); },
      amyRev('pH'),
      bank([
        ['Salivary amylase is swallowed with food. Why does starch digestion start again in the small intestine?', ['Pancreatic amylase works there, at a slightly alkaline pH', 'Salivary amylase recovers from the stomach acid', 'Starch is digested by pepsin', 'Bile digests starch'], 'Salivary amylase is denatured in the acidic stomach; the pancreas releases more amylase into the duodenum.'],
        ['Pepsin works at pH 2 but amylase does not. The best explanation is that…', ['each enzyme has its own optimum pH, set by the shape of its active site', 'pepsin is not a protein', 'acid speeds up all enzymes', 'amylase only works on proteins'], 'Different enzymes have differently shaped active sites, so they work best at different pH values.'],
        ['A student forgets the buffer and the mixture becomes slightly acidic as the reaction runs. The results will most likely show…', ['times that are longer than they should be', 'times that are shorter than they should be', 'no change at all', 'a brick-red colour'], 'Without a buffer the pH drifts away from the chosen value, so the enzyme works more slowly than it should.'],
      ]),
    ],
    potato: [
      () => {
        const m0 = TT.rint(220, 280) / 100, pc = TT.pick([-1, 1]) * TT.rint(4, 18), m1 = +(m0 * (1 + pc / 100)).toFixed(2), x = (m1 - m0) / m0 * 100;
        return mc(`A potato strip had a mass of ${m0.toFixed(2)} g. After 30 min in sucrose solution it had a mass of ${m1.toFixed(2)} g. What is the percentage change in mass?`, sg(x), [sg((m1 - m0) / m1 * 100), sg(-x), sg((m1 - m0) * 100 / 10), sg(m1 / m0 * 100)],
          `% change = (final − initial) ÷ initial × 100 = (${m1.toFixed(2)} − ${m0.toFixed(2)}) ÷ ${m0.toFixed(2)} × 100 = ${sg(x)}.`);
      },
      () => {
        const m0 = TT.rint(220, 280) / 100, pc = TT.pick([-1, 1]) * TT.rint(4, 18), m1 = m0 * (1 + pc / 100);
        return mc(`A potato strip of mass ${m0.toFixed(2)} g changed its mass by ${sg(pc, 0)} in a sucrose solution. What was its final mass?`, `${m1.toFixed(2)} g`, [`${(m0 * (1 - pc / 100)).toFixed(2)} g`, `${(m0 + pc / 100).toFixed(2)} g`, `${(m0 * pc / 100).toFixed(2)} g`, `${(m0 + pc).toFixed(2)} g`],
          `Final = initial × (1 + change ÷ 100) = ${m0.toFixed(2)} × ${(1 + pc / 100).toFixed(2)} = ${m1.toFixed(2)} g.`);
      },
      () => {
        const c1 = TT.pick([.2, .4]), c2 = c1 + .2, p1 = TT.rint(2, 9), p2 = -TT.rint(2, 12), x = c1 + .2 * p1 / (p1 - p2);
        return mc(`A strip in ${c1.toFixed(1)} mol/dm³ sucrose changed mass by ${sg(p1)}; a strip in ${c2.toFixed(1)} mol/dm³ changed by ${sg(p2)}. Assuming a straight line between them, at what concentration is there no change in mass? (mol/dm³)`,
          x.toFixed(2), [((c1 + c2) / 2).toFixed(2), (c2 - .2 * p1 / (p1 - p2)).toFixed(2), c1.toFixed(2), c2.toFixed(2)],
          `The line falls ${p1 - p2} percentage points over 0.2 mol/dm³. It reaches 0% after ${p1} of them: ${c1.toFixed(1)} + 0.2 × ${p1} ÷ ${p1 - p2} = ${x.toFixed(2)} mol/dm³. There the cell sap has the same water potential as the solution.`);
      },
      bank([
        ['Strips from potato P lose 8% of their mass in 0.4 mol/dm³ sucrose; strips from potato Q lose 2%. What does this show?', ['Q’s cell sap is more concentrated (lower water potential) than P’s', 'P’s cell sap is more concentrated than Q’s', 'Both saps have the same water potential', 'Q’s cells have no cell wall'], 'Q loses less water, so its sap is closer to the solution: it is more concentrated than P’s sap.'],
        ['A strip is left in 1.0 mol/dm³ sucrose for 30 min, then moved to distilled water. What happens to its mass in the water?', ['It increases, as water enters the cells by osmosis', 'It falls further', 'It stays the same: the cells are dead', 'It increases, as sucrose leaves the cells'], 'The plasmolysed cells now have a lower water potential than the water around them, so they take water in and become turgid again.'],
      ]),
    ],
    visking: [
      () => {
        const items = TT.shuffle(['starch', 'glucose', 'egg-white protein']).slice(0, TT.rint(1, 3)), g = items.includes('glucose');
        const R = g ? 'Only Benedict’s test' : 'None of the three tests';
        return mc(`Visking tubing containing ${items.join(' and ')} is left in distilled water for 30 min. The water outside is then tested with iodine, Benedict’s and biuret. Which tests are positive?`, R,
          TT.shuffle(['Only Benedict’s test', 'None of the three tests', 'Iodine and Benedict’s tests', 'Benedict’s and biuret tests', 'All three tests']),
          `Only small, soluble molecules pass through the pores. ${g ? 'Glucose diffuses out and gives a positive Benedict’s test; ' : 'There is no glucose to diffuse out; '}starch and protein molecules are too large to leave.`);
      },
      () => {
        const [inn, out, up] = TT.pick([['10% sucrose solution', 'distilled water', true], ['distilled water', '10% sucrose solution', false], ['5% sucrose solution', '20% sucrose solution', false], ['20% sucrose solution', '5% sucrose solution', true]]);
        const rise = 'It rises: water enters the tubing by osmosis', fall = 'It falls: water leaves the tubing by osmosis';
        return mc(`Visking tubing containing ${inn} is fixed to a capillary tube and put in a beaker of ${out}. Sucrose cannot pass through the tubing. What happens to the liquid level in the capillary tube?`, up ? rise : fall,
          [up ? fall : rise, 'It stays the same: no water moves', 'It rises: sucrose diffuses out of the tubing'],
          `Water moves from the more dilute solution (higher water potential) to the more concentrated one. The ${up ? 'inside' : 'outside'} is more concentrated, so water moves ${up ? 'in and the level rises' : 'out and the level falls'}.`);
      },
      bank([
        ['Visking tubing holding starch and amylase is kept in water at 37 °C. After 30 min the water outside is tested. What is found?', ['Benedict’s is positive: amylase digested starch to maltose, which passed through', 'Iodine is positive: starch passed through', 'All tests are negative', 'Biuret is negative because amylase is a protein'], 'Amylase digests starch into maltose, a reducing sugar small enough to pass through the pores.'],
        ['The same starch and amylase tubing is set up with boiled amylase. What does the water outside show after 30 min?', ['All tests negative: boiled amylase cannot digest starch', 'Benedict’s positive', 'Iodine positive', 'Biuret positive'], 'Boiling denatures amylase, so starch stays as large molecules inside the tubing.'],
      ]),
    ],
    pondweed: [
      () => {
        const [d1, d2] = TT.shuffle([10, 15, 20, 25, 30, 40, 50]).slice(0, 2);
        return mc(`The lamp is moved from ${d1} cm to ${d2} cm from the pondweed. Using light intensity ∝ 1/d², the new light intensity is how many times the old one?`, frac(d1 * d1, d2 * d2), [frac(d1, d2), frac(d2 * d2, d1 * d1), frac(d2, d1)],
          `New ÷ old = (1/${d2}²) ÷ (1/${d1}²) = ${d1}² ÷ ${d2}² = ${d1 * d1}/${d2 * d2}, which is ${frac(d1 * d1, d2 * d2).slice(2)}.`);
      },
      () => {
        const [d, k, word] = TT.pick([[20, 4, '4 times'], [40, 4, '4 times'], [60, 4, '4 times'], [30, 9, '9 times'], [60, 9, '9 times'], [20, .25, 'a quarter of'], [15, .25, 'a quarter of']]), d2 = d / Math.sqrt(k);
        return mc(`The lamp is ${d} cm from the pondweed. Where should it go to make the light intensity ${word} what it is now? (light intensity ∝ 1/d²)`, `${d2} cm`, [`${+(d / k).toFixed(1)} cm`, `${d * Math.sqrt(k)} cm`, `${+(d * k).toFixed(1)} cm`],
          `Intensity × ${k} means d² ÷ ${k}, so d ÷ √${k} = ${d} ÷ ${Math.sqrt(k)} = ${d2} cm.`);
      },
      () => {
        const n = TT.rint(7, 45), s = TT.pick([20, 30, 40, 45]), r = n * 60 / s;
        return mc(`${n} bubbles are counted in ${s} s. What is the rate in bubbles per minute? (1 d.p.)`, r.toFixed(1), [(n / s).toFixed(1), (n * s / 60).toFixed(1), (n * 60).toFixed(1), (r * 2).toFixed(1)],
          `Bubbles per minute = ${n} ÷ ${s} × 60 = ${r.toFixed(1)}.`);
      },
      bank([
        ['Near the lamp the rate levels off. The student adds more sodium hydrogencarbonate and the rate rises. What was limiting the rate before?', ['Carbon dioxide concentration', 'Light intensity', 'Temperature', 'The amount of chlorophyll'], 'Extra hydrogencarbonate supplies more CO₂, and the rate rose, so CO₂ was the limiting factor.'],
        ['Counting bubbles may underestimate the rate of photosynthesis because…', ['some oxygen dissolves in the water or is used in respiration', 'the bubbles are pure carbon dioxide', 'light makes bubbles smaller', 'the pondweed is destarched'], 'Measuring the volume of gas in a gas syringe is more accurate, but some oxygen is still used in respiration.'],
      ]),
    ],
    leaf: [
      () => {
        const air = !!TT.rint(0, 1), R = air ? 'Only the green parts that were not covered' : 'No part of the leaf';
        return mc(`A destarched variegated plant has one leaf partly covered with foil. It is put in light for 6 h ${air ? 'in normal air' : 'inside a sealed bag with soda lime, which absorbs carbon dioxide'}. The leaf is tested with iodine. Which parts turn blue-black?`, R,
          [air ? 'No part of the leaf' : 'Only the green parts that were not covered', 'All the green parts, covered or not', 'All the parts that were not covered'],
          `Starch is made only where there is chlorophyll, light and carbon dioxide. ${air ? 'Only the uncovered green parts have all three.' : 'Soda lime removed the CO₂, so no part could photosynthesise.'}`);
      },
      () => {
        const all = [];
        for (const green of [true, false]) for (const lit of [true, false]) for (const co2 of [true, false]) if (!green + !lit + !co2 <= 1) all.push([green, lit, co2]);
        const [green, lit, co2] = TT.pick(all);
        const opt = ['Blue-black: it had chlorophyll, light and CO₂', 'Brown: it had no chlorophyll', 'Brown: it had no light', 'Brown: it had no CO₂'], i = !green ? 1 : !lit ? 2 : !co2 ? 3 : 0;
        return mc(`A destarched plant is left in light for 6 h ${co2 ? 'in normal air' : 'in a bag with soda lime (absorbs CO₂)'}. One leaf is tested with iodine. What colour is a ${green ? 'green' : 'white (no chlorophyll)'} part of the leaf that was ${lit ? 'not covered' : 'covered with foil'}, and why?`, opt[i], opt.filter((_, j) => j !== i),
          'Photosynthesis needs chlorophyll, light and carbon dioxide; the part makes starch only if it has all three.');
      },
      bank([
        ['A student forgets to destarch the plant before covering part of a leaf. After the iodine test the whole leaf is blue-black. Why?', ['Starch made before the experiment was still in the leaf', 'Foil lets light through', 'Iodine makes starch', 'Covered parts photosynthesise faster'], 'Destarching removes old starch so that any starch found must have been made during the experiment.'],
        ['Why is a variegated leaf used to show that chlorophyll is needed?', ['The white parts have no chlorophyll but get the same light and CO₂ as the green parts', 'Variegated leaves have more starch', 'White parts have extra chlorophyll', 'Iodine only works on variegated leaves'], 'On one leaf, only the presence of chlorophyll differs between the green and white parts.'],
      ]),
    ],
    poto: [
      () => {
        const r = TT.pick([.5, .75, 1]), d = TT.rint(15, 90), t = TT.pick([2, 4, 5, 10]), v = BL.potometerRate(d, t, r);
        return mc(`The capillary tube has a radius of ${r} mm. The bubble moves ${d} mm in ${t} min. What is the rate of water uptake? (volume = πr² × distance)`, `${v.toFixed(1)} mm³/min`,
          [`${(r * r * d / t).toFixed(1)} mm³/min`, `${(Math.PI * 4 * r * r * d / t).toFixed(1)} mm³/min`, `${(Math.PI * r * r * d).toFixed(1)} mm³/min`, `${(2 * Math.PI * r * d / t).toFixed(1)} mm³/min`],
          `Volume = π × ${r}² × ${d} = ${(Math.PI * r * r * d).toFixed(1)} mm³, in ${t} min: ${(Math.PI * r * r * d).toFixed(1)} ÷ ${t} = ${v.toFixed(1)} mm³/min.`);
      },
      () => {
        const r = TT.pick([.5, .75, 1]), d = TT.rint(15, 90), t = TT.pick([2, 4, 5, 10]), R = +BL.potometerRate(d, t, r).toFixed(2), a = Math.PI * r * r;
        return mc(`A shoot takes up water at ${R} mm³/min. The capillary tube has a radius of ${r} mm. How far does the bubble move in ${t} min? (volume = πr² × distance)`, `${Math.round(R * t / a)} mm`,
          [`${Math.round(R * t)} mm`, `${Math.round(R / a)} mm`, `${Math.round(R * t / (2 * Math.PI * r))} mm`],
          `Volume in ${t} min = ${R} × ${t} = ${(R * t).toFixed(1)} mm³. Distance = volume ÷ πr² = ${(R * t).toFixed(1)} ÷ ${a.toFixed(3)} = ${Math.round(R * t / a)} mm.`);
      },
      () => {
        const d1 = TT.rint(20, 50), [f, how] = TT.pick([[1.5, 'with a fan blowing on the shoot'], [2, 'with a fan blowing on the shoot'], [.4, 'in dim light'], [.35, 'with a plastic bag over the shoot'], [.6, 'in dim light']]), d2 = Math.round(d1 * f), x = (d2 - d1) / d1 * 100;
        return mc(`In still air the bubble moves ${d1} mm in 5 min. ${how[0].toUpperCase() + how.slice(1)} it moves ${d2} mm in 5 min. What is the percentage change in the rate of water uptake?`, sg(x, 0), [sg((d2 - d1) / d2 * 100, 0), sg(d2 / d1 * 100, 0), sg(-x, 0)],
          `% change = (${d2} − ${d1}) ÷ ${d1} × 100 = ${sg(x, 0)}. The tube and time are the same, so distance is proportional to volume.`);
      },
      bank([
        ['Water uptake measured by a potometer is slightly greater than the water lost by transpiration because…', ['some water is used in photosynthesis and to keep cells turgid', 'water evaporates from the capillary tube', 'the bubble moves backwards', 'roots absorb extra water'], 'A potometer measures uptake; most, but not all, of it is lost through the stomata.'],
        ['Vaseline is spread on the lower surface of every leaf. What happens to the rate, and why?', ['It falls a lot: most stomata are on the lower surface', 'It rises: the leaf is warmer', 'No change: stomata are on the upper surface', 'It falls a little: Vaseline blocks the xylem'], 'In most dicot leaves the lower epidermis has many more stomata, so blocking it cuts water vapour loss sharply.'],
      ]),
    ],
    co2: [
      () => {
        const items = [['germinating peas', 1], ['woodlice', 1], ['boiled peas', 0], ['pondweed in bright light', -1], ['pondweed in the dark', 1], ['pondweed in dim light, at its compensation point', 0], ['germinating peas in bright light', 1]];
        let pick;
        do { pick = TT.shuffle(items).slice(0, TT.rint(1, 2)); } while (pick.some(p => p[1] > 0) && pick.some(p => p[1] < 0));
        const net = pick.reduce((s, p) => s + p[1], 0), opt = { yellow: 'Yellow: more CO₂ than in air', red: 'Red: no change', purple: 'Purple: less CO₂ than in air' }, c = BL.indicator(net).name;
        return mc(`A sealed tube of red hydrogencarbonate indicator contains ${pick.map(p => p[0]).join(' and ')}. What colour is it after 1 h?`, opt[c], Object.values(opt),
          `${pick.map(p => `${p[0][0].toUpperCase() + p[0].slice(1)}: ${p[1] > 0 ? 'respiration releases CO₂' : p[1] < 0 ? 'photosynthesis takes in CO₂ faster than respiration releases it' : p[0].includes('boiled') ? 'dead, so no respiration' : 'photosynthesis and respiration balance'}`).join('. ')}.`);
      },
      () => {
        const v = TT.pick([400, 450, 500, 550, 600]), b = TT.rint(12, 20), co = v * .04 * b;
        return mc(`A person breathes out ${v} cm³ of air in each breath, ${b} times a minute. Exhaled air is 4% carbon dioxide. What volume of carbon dioxide is breathed out per minute?`, `${co} cm³`, [`${v * .4 * b} cm³`, `${v * .04} cm³`, `${v * 4 * b} cm³`],
          `CO₂ per breath = 4% of ${v} = ${v * .04} cm³; × ${b} breaths = ${co} cm³ per minute.`);
      },
      bank([
        ['Pondweed in dim light leaves the indicator red after 1 h. The best explanation is…', ['photosynthesis and respiration happen at the same rate (compensation point)', 'the pondweed has stopped respiring', 'the pondweed is dead', 'light bleaches the indicator'], 'At the compensation point, CO₂ taken in by photosynthesis equals CO₂ released by respiration.'],
        ['Why are the boiled peas rinsed in disinfectant before being put in the tube?', ['To kill microorganisms on them, which would respire and release CO₂', 'To make the peas germinate', 'To stop the indicator working', 'To supply extra CO₂'], 'Otherwise bacteria or fungi on the dead peas could turn the control tube yellow.'],
      ]),
    ],
  };
  // level 1 Easy: same question, two choices. 2 Medium: the original bank. 3 Hard: a random hard kind.
  BL.makeQ = (pid, level = 2) => {
    if (level === 3) return TT.pick(HARD[pid])();
    const [q, a, why] = TT.pick(Q[pid]);
    return level === 1 ? [q, [a[0], TT.pick(a.slice(1))], why] : [q, a, why];
  };
  BL.HARD = HARD; BL.QIDS = Object.keys(Q);
  // Food-test unknowns. Medium is the original mix; Easy a single substance; Hard a mixture of 2–3, maybe with non-reducing sucrose.
  BL.makeUnk = (level = 2) => {
    const F = BL.FOODS;
    if (level === 1) return { ...F[TT.pick(['starch', 'glucose', 'albumen', 'oil', 'potato', 'juice'])] };
    const hard = level === 3;
    if (!hard && Math.random() < .5) return { ...F[TT.pick(['milk', 'bread', 'peanut', 'juice', 'albumen', 'potato', 'oil', 'sucrose'])] };
    const parts = TT.shuffle(hard ? ['starch', 'glucose', 'albumen', 'oil', 'sucrose'] : ['starch', 'glucose', 'albumen', 'oil']).slice(0, hard ? TT.rint(2, 3) : TT.rint(1, 3)), m = { name: parts.map(p => F[p].name.toLowerCase()).join(' + '), look: '#f1ece0', s: 0, r: 0, p: 0, f: 0 };
    parts.forEach(p => ['s', 'r', 'p', 'f'].forEach(n => m[n] = Math.max(m[n], F[p][n] || 0)));
    if (hard && parts.includes('sucrose')) m.su = 1;
    if (m.r) m.r = hard ? TT.rint(1, 2) : TT.rint(1, 4);
    return m;
  };

  // ---------- The practicals ----------
  const PRACS = [
    {
      id: 'food', g: 'Food tests', name: 'Food tests',
      aim: 'Test foods for starch, reducing sugar, protein and fat, then identify an unknown food.',
      method: ['Grind or mix a small amount of food with distilled water. Put 2 cm³ into each of four test tubes.', 'Starch: add a few drops of iodine solution.', 'Reducing sugar: add an equal volume (2 cm³) of Benedict’s solution and heat in a boiling water bath for 2–3 min.', 'Protein: add an equal volume of biuret solution and shake.', 'Fat: add 2 cm³ ethanol and shake well, then pour into a test tube of water.', 'Record the colour of each tube and state whether the nutrient is present.'],
      safety: 'Wear goggles. Heat Benedict’s in a water bath, tube pointing away from people. Biuret solution contains sodium hydroxide, which is corrosive. Ethanol is highly flammable: no naked flames nearby. Iodine stains skin.',
      control: 'Repeat each test with distilled water instead of food: it shows the colour of a negative result. Use the same volumes in every tube. Benedict’s is semi-quantitative: green → yellow → orange → brick-red means more reducing sugar.',
      start: food,
    },
    {
      id: 'temp', g: 'Enzymes', name: 'Amylase & temperature',
      aim: 'Investigate how temperature affects the rate at which amylase digests starch.',
      method: ['Put one drop of iodine solution in each well of a spotting tile.', 'Put 5 cm³ starch suspension and 1 cm³ amylase in separate tubes in the water bath for 5 min.', 'Mix them and start the stopwatch.', 'Every 30 s, put one drop of the mixture into a new well of iodine.', 'Record the time when the iodine stays brown (all the starch has been digested).', 'Repeat at 10, 20, 30, 40, 50 and 60 °C. Rate = 1 ÷ time.'],
      safety: 'Wear goggles: iodine and amylase irritate eyes. Take care with hot water baths and glass.',
      control: 'Change: temperature. Measure: time for the blue-black colour to disappear. Keep the same: volumes and concentrations of starch and amylase, pH (use a buffer), and the 30 s sampling interval. Control: boiled amylase, which never digests the starch.',
      start: B => amylase(B, true),
    },
    {
      id: 'ph', g: 'Enzymes', name: 'Amylase & pH',
      aim: 'Investigate how pH affects the rate at which amylase digests starch.',
      method: ['Put one drop of iodine solution in each well of a spotting tile.', 'Mix 2 cm³ of a pH buffer with 5 cm³ starch suspension in a water bath at 35 °C.', 'Add 1 cm³ amylase and start the stopwatch.', 'Every 30 s, put one drop of the mixture into a new well of iodine.', 'Record the time when the iodine stays brown.', 'Repeat with buffers from pH 4 to pH 9.'],
      safety: 'Wear goggles. Acidic and alkaline buffers can irritate skin and eyes.',
      control: 'Change: pH. Measure: time for the blue-black colour to disappear. Keep the same: temperature (water bath), volumes and concentrations, sampling interval. Control: boiled amylase.',
      start: B => amylase(B, false),
    },
    {
      id: 'potato', g: 'Osmosis', name: 'Potato strips',
      aim: 'Find the sucrose concentration with the same water potential as potato cell sap.',
      method: ['Cut six potato strips the same size, with no skin.', 'Blot each strip dry and record its mass.', 'Put one strip in each sucrose solution: 0.0 to 1.0 mol/dm³.', 'Leave for 30 min.', 'Remove, blot dry and reweigh.', 'Work out % change = (final − initial) ÷ initial × 100 and plot it against concentration.'],
      safety: 'Cut away from your body on a tile. Wipe up spills, as sucrose makes floors slippery.',
      control: 'Change: sucrose concentration. Measure: % change in mass. Keep the same: size of strips, same potato, volume of solution, time and temperature. Where the line crosses 0% there is no net movement of water.',
      start: potato,
    },
    {
      id: 'visking', g: 'Osmosis', name: 'Visking tubing',
      aim: 'Show that small molecules (glucose) pass through a partially permeable membrane but large ones (starch) do not.',
      method: ['Tie one end of a length of Visking tubing. Fill it with a mixture of starch suspension and glucose solution, then tie the other end.', 'Rinse the outside, then put it in a boiling tube or beaker of distilled water.', 'Test a sample of the water outside with iodine and with Benedict’s solution at the start.', 'Leave for 30 min, then test the water outside again.', 'Test the liquid inside the tubing too.'],
      safety: 'Wear goggles. Heat Benedict’s in a water bath.',
      control: 'The test at 0 min is the control: it shows that neither starch nor glucose was outside at the start.',
      start: visking,
    },
    {
      id: 'pondweed', g: 'Plants', name: 'Pondweed bubbles',
      aim: 'Investigate how light intensity affects the rate of photosynthesis.',
      method: ['Put a piece of pondweed (Elodea), cut end up, in a boiling tube of water with a little sodium hydrogencarbonate.', 'Stand the tube in a beaker of water and place a lamp 10 cm away.', 'Leave for 5 min, then count the bubbles given off in 1 min.', 'Repeat at 15, 20, 30, 40 and 50 cm.', 'Light intensity ∝ 1/d².'],
      safety: 'Keep water away from the lamp and its plug. The lamp gets hot.',
      control: 'Change: distance (light intensity). Measure: bubbles per minute. Keep the same: temperature (beaker of water as a heat filter), CO₂ (sodium hydrogencarbonate), same piece of pondweed. Bubbles are mostly oxygen: collect them and test with a glowing splint.',
      start: pondweed,
    },
    {
      id: 'leaf', g: 'Plants', name: 'Leaf starch test',
      aim: 'Show that chlorophyll and light are needed for photosynthesis by testing a leaf for starch.',
      method: ['Destarch the plant by keeping it in darkness for 48 h. Then cover part of a leaf with foil (or use a variegated leaf) and put the plant in light for 6 h.', 'Boil the leaf in water for 1 min.', 'Turn off the Bunsen burner.', 'Put the leaf in a boiling tube of ethanol and stand it in the hot water.', 'Dip the leaf in hot water to soften it.', 'Spread it on a white tile and add iodine solution.'],
      safety: 'Ethanol is highly flammable: turn the Bunsen off before ethanol is out of its bottle and heat it only in the hot water bath. Wear goggles. Handle the leaf with forceps.',
      control: 'A leaf from a plant kept in the dark shows the plant was destarched. On the same leaf, the white or covered part is the control for the green or uncovered part.',
      start: leaf,
    },
    {
      id: 'poto', g: 'Plants', name: 'Potometer',
      aim: 'Measure the rate of water uptake by a leafy shoot and see how wind, light and humidity affect it.',
      method: ['Cut a leafy shoot under water and fit it into the potometer under water so no air gets in. Seal joints with petroleum jelly.', 'Let one air bubble into the capillary tube.', 'Leave for 5 min to settle, then measure how far the bubble moves in 5 min.', 'Reset the bubble with water from the reservoir.', 'Repeat with a fan, in dim light, or with a plastic bag over the shoot.', 'Volume of water taken up = π r² × distance.'],
      safety: 'Take care cutting the shoot. Keep water away from the fan and lamp sockets.',
      control: 'Change one condition at a time. Keep the same: the shoot, the temperature and the other conditions. Repeat each condition and find the mean.',
      start: poto,
    },
    {
      id: 'co2', g: 'Respiration', name: 'CO₂ from respiration',
      aim: 'Show that living things release carbon dioxide during respiration.',
      method: ['Put 2 cm³ hydrogencarbonate indicator (red) in each of four tubes.', 'A: germinating peas on gauze. B: boiled, cooled peas (control). C: pondweed in light. D: pondweed covered in foil.', 'Seal with bungs and leave for 1 h.', 'Breathe out gently through a straw into limewater (E).', 'Record the colours.'],
      safety: 'Never suck on the straw. Wash hands after handling seeds and indicator.',
      control: 'Tube B (boiled peas) is the control. The indicator is red at the CO₂ level of air, yellow with more CO₂ and purple with less.',
      start: co2,
    },
  ];

  // ---------- 1. Food tests ----------
  function food(B) {
    const F = BL.FOODS, st = { food: 'starch', test: 'iodine', tubes: {}, rows: [], unk: null, dr: null, tick: {} };
    const newUnk = () => BL.makeUnk(TT.level('bl'));
    st.unk = newUnk();
    const sample = () => st.food === 'X' ? st.unk : F[st.food];
    const sname = () => st.food === 'X' ? 'Unknown X' : F[st.food].name;
    const fresh = () => { const s = sample(); K.forEach((k, i) => st.tubes[k] = { x: 56 + i * 72, y: 100, c: s.look, f: .22, step: 0, ppt: 0, pc: null, emul: 0, dx: 0, done: false }); };
    const paint = () => {
      let s = BENCH + `<rect x="36" y="176" width="300" height="12" rx="3" fill="url(#bl-wood)"/><rect x="36" y="262" width="300" height="10" rx="3" fill="url(#bl-wood)"/><rect x="40" y="176" width="8" height="122" fill="#a0713f"/><rect x="324" y="176" width="8" height="122" fill="#a0713f"/>`;
      s += bathBack(372, 150, 160, 128);
      K.forEach(k => { const t = st.tubes[k]; if (k === st.test && !t.done) s += `<rect x="${t.x - 9}" y="${t.y - 26}" width="50" height="184" rx="12" fill="#ffcc29" opacity=".25"/>`; s += tube(t.x, t.y, { c: t.c, f: t.f, ppt: t.ppt, pc: t.pc, emul: t.emul, dx: t.dx, label: TESTS[k] }); });
      s += bathFront(372, 150, 160, 128, '100 °C', { boil: true, steam: true, label: 'Boiling water bath' });
      s += T(186, 292, TT.esc(sname()), 'text-anchor="middle" style="font-size:13px"');
      if (st.dr) s += dropper(st.dr.x, st.dr.y, st.dr.c) + (st.dr.d != null ? drop(st.dr.x, st.dr.d, st.dr.c) : '');
      B.paint(s);
    };
    const res = k => {
      const t = st.tubes[k], r = BL.foodTest(sample(), k, B.err); t.done = true; t.step = 9;
      let row = st.rows.find(x => x.key === st.food);
      if (!row) st.rows.push(row = { key: st.food, name: sname(), cells: {} });
      row.cells[k] = r;
      const concl = st.food === 'X' ? 'What does this tell you about Unknown X?' : `${NUT[k][0].toUpperCase() + NUT[k].slice(1)} is <b>${r.positive ? 'present' : 'absent'}</b>${k === 'benedict' && r.positive ? ` (${BL.BEN[r.level][2]})` : ''}.`;
      B.say(`${TESTS[k]} test on ${TT.esc(sname())}: ${r.obs}. ${concl}`, r.positive ? 'ok' : '');
      upd();
    };
    // Add a reagent from a dropper: the liquid rises and turns colour c.
    const add = (k, c, f2, rc) => {
      const t = st.tubes[k], c0 = t.c, f0 = t.f, x = t.x + 16;
      B.run(1100, u => {
        st.dr = { x, y: t.y - 6 - (1 - Math.min(1, u * 3)) * 40, c: rc, d: u > .3 && u < .9 ? lerp(t.y - 2, t.y + 120, (u * 4) % 1) : null };
        if (u > .35) { const v = (u - .35) / .65; t.c = mix(c0, c, v); t.f = lerp(f0, f2, v); }
        if (u >= 1) st.dr = null;
        paint();
      }, () => { t.step++; if (k === 'iodine') res(k); else upd(); });
    };
    const STEPS = {
      // Labels may be functions: a switched-on error changes the method a little (a clue to spot), e.g. "Leave for 3 min" instead of heating.
      iodine: [[() => B.err.hotIodine ? 'Add 3 drops of iodine solution to the warm sample' : 'Add 3 drops of iodine solution', () => add('iodine', BL.foodTest(sample(), 'iodine', B.err).colour, .26, '#b3661e')]],
      benedict: [[() => B.err.little ? 'Add a few drops of Benedict’s solution' : 'Add 2 cm³ Benedict’s solution', () => add('benedict', mix(sample().look, BL.BEN[0][1], B.err.little ? .5 : .85), B.err.little ? .3 : .45, BL.BEN[0][1])],
        [() => B.err.unheated ? 'Leave in the rack for 3 min' : 'Heat in the boiling water bath (3 min)', () => {
          const t = st.tubes.benedict, L = BL.foodTest(sample(), 'benedict', B.err).level, x0 = t.x, y0 = t.y, heat = !B.err.unheated;
          B.run(3400, u => {
            const m = Math.min(1, u / .25), v = clamp((u - .3) / .7, 0, 1);
            if (heat) { t.x = lerp(x0, 436, ease(m)); t.y = lerp(y0, 112, ease(m)) - Math.sin(Math.PI * m) * 40; }
            if (L) { t.c = mix(benAt(L * v), '#ffffff', .1); t.ppt = v * .9; t.pc = benAt(L * v); } else t.c = BL.BEN[0][1];
            paint();
          }, () => { t.step++; res('benedict'); });
        }]],
      biuret: [[() => B.err.little ? 'Add a few drops of biuret solution' : 'Add 2 cm³ biuret solution', () => add('biuret', mix(sample().look, '#3f7fd2', B.err.little ? .5 : .85), B.err.little ? .3 : .45, '#3f7fd2')],
        ['Shake gently and wait 2 min', () => {
          const t = st.tubes.biuret, c0 = t.c, c1 = BL.foodTest(sample(), 'biuret', B.err).colour;
          B.run(1400, u => { t.dx = Math.sin(u * 28) * 5 * (1 - u); t.c = mix(c0, c1, u); paint(); }, () => { t.dx = 0; t.step++; res('biuret'); });
        }]],
      ethanol: [['Add 2 cm³ ethanol and shake', () => add('ethanol', sample().f ? '#f3efd6' : '#edf5f9', .36, '#edf5f9')],
        [() => B.err.noWater ? 'Shake again and leave for 1 min' : 'Pour into 2 cm³ water', () => {
          const t = st.tubes.ethanol, r = BL.foodTest(sample(), 'ethanol', B.err), c0 = t.c;
          B.run(1500, u => { t.f = lerp(.36, B.err.noWater ? .36 : .6, u); t.c = mix(c0, r.colour, u); t.emul = r.emul * u; t.op = .93; paint(); }, () => { t.step++; res('ethanol'); });
        }]],
    };
    const tick = () => {
      const has = n => !!st.unk[NK[n]], miss = K.filter(k => !st.rows.find(r => r.key === 'X')?.cells[k]);
      const wrong = K.filter(k => !!st.tick[k] !== has(k));
      const fb = $q('#bl-fb');
      if (!wrong.length) { fb.className = 'ok'; fb.innerHTML = `Correct! Unknown X contains ${K.filter(has).map(k => NUT[k]).join(', ') || 'none of the four nutrients'}. It was <b>${TT.esc(st.unk.name)}</b>.`; }
      else { fb.className = 'bad'; fb.textContent = `Not yet: check ${wrong.map(k => NUT[k]).join(' and ')}. ` + (miss.length ? `You have not done the ${miss.map(k => TESTS[k]).join(', ')} test${miss.length > 1 ? 's' : ''} on Unknown X yet.` : 'Look at your results table again.'); }
    };
    let $q = s => null;
    const challenge = () => {
      B.custom(`<b>Challenge: identify Unknown X</b><p>Choose <b>Unknown X</b> as the sample, do all four tests, then choose the nutrients it contains.</p>
        <div class="seg" role="group" aria-label="Nutrients in Unknown X">${K.map(k => `<button data-n="${k}" aria-pressed="${!!st.tick[k]}">${NUT[k]}</button>`).join('')}</div>
        <div class="row"><button class="pri" id="bl-check">Check</button><button id="bl-useX">Test Unknown X</button><button id="bl-nq">New unknown</button>${TT.levelSel('bl')}</div>
        <p id="bl-fb" aria-live="polite"></p><p class="note tt-teacher">Teacher: Unknown X is ${TT.esc(st.unk.name)}.</p>`, box => {
        $q = s => box.querySelector(s);
        box.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { st.tick[b.dataset.n] = !st.tick[b.dataset.n]; b.setAttribute('aria-pressed', !!st.tick[b.dataset.n]); });
        $q('#bl-check').onclick = tick;
        $q('#bl-useX').onclick = () => { st.food = 'X'; fresh(); B.say('Unknown X is in all four tubes. Do each test in turn.'); upd(); };
        $q('#bl-nq').onclick = $q('#bl-lvl').onchange = () => { st.unk = newUnk(); st.tick = {}; st.rows = st.rows.filter(r => r.key !== 'X'); if (st.food === 'X') fresh(); upd(); challenge(); };
      });
    };
    const upd = () => {
      paint();
      const t = st.tubes[st.test], S = STEPS[st.test];
      B.opts(`<div class="row"><span>Sample</span><div class="chips">${Object.keys(F).map(k => `<button class="chip" data-f="${k}" aria-pressed="${st.food === k}">${F[k].name}</button>`).join('')}<button class="chip" data-f="X" aria-pressed="${st.food === 'X'}"><b>Unknown X</b></button></div></div>
        <div class="row"><span>Test</span><div class="seg" role="group" aria-label="Food test">${K.map(k => `<button data-t="${k}" aria-pressed="${st.test === k}">${TESTS[k]}${st.tubes[k].done ? ' ✓' : ''}</button>`).join('')}</div></div>`, box => {
        box.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { st.food = b.dataset.f; fresh(); B.say(`${TT.esc(sname())} is in all four tubes. Choose a test and do its steps.`); upd(); });
        box.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { st.test = b.dataset.t; upd(); });
      });
      B.acts([t.step < S.length ? [`Step ${t.step + 1}: ${typeof S[t.step][0] === 'function' ? S[t.step][0]() : S[t.step][0]}`, S[t.step][1], { pri: true }] : [`${TESTS[st.test]} test done ✓ — choose another test`, null, { dis: true }], ['Fresh tubes', () => { fresh(); B.say('Fresh tubes of ' + TT.esc(sname()) + '.'); upd(); }]]);
      B.table(['Food', ...K.map(k => TESTS[k])], st.rows.map(r => [r.key === 'X' ? `<b>Unknown X</b> <span class="tt-teacher">(${TT.esc(st.unk.name)})</span>` : TT.esc(r.name), ...K.map(k => r.cells[k] ? sw(r.cells[k].colour) + r.cells[k].short : '–')]),
        `<div class="bl-scale" aria-label="Benedict's colour scale">${BL.BEN.map(b => `<span>${sw(b[1])}${b[0]}</span>`).join(' → ')}</div><p class="note">Benedict’s scale: more reducing sugar gives a colour further to the right.</p>`);
    };
    fresh(); B.graph(null); challenge();
    B.now(() => STEPS.iodine[0][1]());
    st.test = 'benedict';
    upd();
  }

  // ---------- 2 & 3. Amylase: temperature or pH ----------
  function amylase(B, isT) {
    const vals = isT ? [10, 20, 30, 40, 50, 60] : [4, 5, 6, 7, 8, 9], N = 24, IOD = '#c47a2c', BB = '#1b1c3d';
    const st = { v: isT ? 40 : 7, wells: Array(N).fill(IOD), n: 0, res: {}, end: {}, dr: null, clock: 0, mixd: false, iv: B.err.interval ? 60 : 30 };
    const well = i => ({ x: 296 + (i % 6) * 42, y: 150 + Math.floor(i / 6) * 38 });
    const paint = () => {
      let s = BENCH + bathBack(26, 140, 190, 140);
      s += tube(104, 70, { w: 36, h: 190, c: st.mixd ? '#eceadf' : '#f1f0e8', f: .5, label: isT ? 'starch + amylase' : `starch + amylase + pH ${st.v} buffer` });
      s += `<rect x="186" y="96" width="8" height="160" rx="4" fill="#fff" stroke="#748191"/><rect x="188.5" y="${250 - (isT ? st.v : 35) * 1.9}" width="3" height="${(isT ? st.v : 35) * 1.9 + 6}" fill="#e23b2e"/><circle cx="190" cy="258" r="7" fill="#e23b2e" stroke="#748191"/>`;
      s += bathFront(26, 140, 190, 140, `${isT ? st.v : 35} °C`, { label: 'Water bath' });
      s += `<rect x="272" y="128" width="268" height="166" rx="14" fill="#fff" stroke="#b8c2cc" stroke-width="1.5" filter="url(#bl-sh)"/>`;
      st.wells.forEach((c, i) => { const w = well(i); s += `<circle cx="${w.x}" cy="${w.y}" r="15" fill="#e9edf1"/><circle cx="${w.x}" cy="${w.y + 1}" r="11" fill="${c}"/><ellipse cx="${w.x - 4}" cy="${w.y - 3}" rx="4" ry="2" fill="#fff" opacity=".55"/>`; });
      s += T(406, 120, `Spotting tile: 1 drop of iodine per well, 1 well every ${st.iv} s`, 'text-anchor="middle"');
      s += clock(300, 30, mmss(st.clock));
      if (st.dr) s += dropper(st.dr.x, st.dr.y, '#eceadf');
      B.paint(s);
    };
    const runAt = (v, done) => {
      const R = BL.amylaseRun(v, isT, B.err), T0 = R.s, iv = R.iv; // R.s = time(v) when no errors are on
      st.v = v; st.wells = Array(N).fill(IOD); st.n = 0; st.clock = 0; st.mixd = true; st.iv = iv;
      const next = () => {
        if (st.n >= N || (st.n && st.wells[st.n - 1] === IOD)) {
          st.dr = null; const found = st.wells[st.n - 1] === IOD;
          st.res[v] = found ? st.n * iv : Infinity; st.end[v] = R.end; finish(v, T0); done && done(); return;
        }
        const i = st.n, w = well(i), ts = (i + 1) * iv;
        B.run(st.n ? 240 : 600, u => {
          const a = u < .5 ? u * 2 : 2 - u * 2; // out to the well and back
          st.dr = { x: lerp(122, w.x, a), y: lerp(58, w.y - 14, a) - Math.sin(Math.PI * a) * 30 };
          st.clock = (i + u) * iv; paint();
        }, () => {
          st.wells[i] = ts >= T0 ? IOD : mix(BB, '#4a3f66', (ts / T0) ** 2); st.n++; st.clock = ts; next();
        });
      };
      next();
    };
    const finish = (v, T0) => {
      const lab = isT ? `${v} °C` : `pH ${v}`;
      let msg;
      if (st.res[v] === Infinity) msg = `${lab}: the drops stayed blue-black for ${N * st.iv / 60} min. Starch was not digested: ${isT ? 'at this high temperature amylase is <b>denatured</b> — its active site has changed shape, so starch can no longer fit. This cannot be reversed.' : 'this pH has <b>denatured</b> amylase — its active site has changed shape.'}`;
      else msg = `${lab}: the iodine stayed brown after <b>${st.res[v]} s</b>, so rate = 1000 ÷ ${st.res[v]} = <b>${(1000 / st.res[v]).toFixed(1)}</b> (arbitrary units). ` + (isT
        ? v < 40 ? 'Below the optimum, molecules have less kinetic energy, so there are fewer effective collisions between enzyme and starch. The enzyme is not denatured.' : v === 40 ? 'Fastest: about 37–40 °C is the optimum temperature for human amylase.' : 'Above the optimum the enzyme begins to denature: fewer active sites keep their shape, so digestion is slower.'
        : v === 7 ? 'Fastest: salivary amylase works best at about pH 7, its optimum pH.' : 'Away from pH 7 the charges in the active site change, so it changes shape and fewer starch molecules fit.');
      B.say(msg, st.res[v] === Infinity ? 'bad' : 'ok');
      upd();
    };
    const upd = () => {
      paint();
      B.opts(`<div class="row"><span>${isT ? 'Temperature' : 'pH of buffer'}</span><div class="seg" role="group" aria-label="${isT ? 'Temperature' : 'pH'}">${vals.map(v => `<button data-v="${v}" aria-pressed="${st.v === v}">${isT ? v + ' °C' : 'pH ' + v}${v in st.res ? ' ✓' : ''}</button>`).join('')}</div></div>`, box =>
        box.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { st.v = +b.dataset.v; st.wells = Array(N).fill(IOD); st.clock = 0; st.mixd = false; B.say('Fresh iodine on the tile. Press Start.'); upd(); }));
      B.acts([[`Mix starch + amylase and start the stopwatch`, () => runAt(st.v), { pri: true }], ['Run all ' + (isT ? 'temperatures' : 'pH values'), () => { const go = i => i < vals.length && runAt(vals[i], () => go(i + 1)); go(0); }], ['Clear results', () => { st.res = {}; upd(); }]]);
      const ks = vals.filter(v => v in st.res);
      B.table([isT ? 'Temperature / °C' : 'pH', 'Bath at end / °C', 'Time for blue-black to disappear / s', 'Rate = 1000 ÷ time / arbitrary units'], ks.map(v => [v, st.end[v], st.res[v] === Infinity ? `> ${N * st.iv} (stays blue-black)` : st.res[v], st.res[v] === Infinity ? '0' : (1000 / st.res[v]).toFixed(1)]));
      B.graph({ xl: isT ? 'temperature / °C' : 'pH', yl: 'rate (1000 ÷ time) / a.u.', xs: vals, pts: ks.map(v => [v, st.res[v] === Infinity ? 0 : 1000 / st.res[v]]), x0: isT ? 0 : 3, x1: isT ? 70 : 10, y1: 20 });
    };
    B.mcq(isT ? 'temp' : 'ph');
    B.now(() => runAt(isT ? 30 : 5));
    B.now(() => runAt(isT ? 40 : 7));
    upd();
  }

  // ---------- 4. Potato strips ----------
  function potato(B) {
    const C = BL.POT_C;
    const st = { sap: .3, stage: 0, u: 0, show: false };
    // Masses as read on the balance; with no errors on this is the plain osmosis model.
    const run = i => BL.potatoRun(i, st.sap, B.err), m0 = i => run(i).m0, m1 = i => run(i).m1, pc = i => run(i).pc;
    const paint = () => {
      let s = BENCH;
      C.forEach((c, i) => {
        const x = 18 + i * 90, r = run(i), p = st.stage >= 2 ? r.pc * st.u : 0, L = 78 * r.len / 50 * (1 + p / 100 * .8), W = 13 * (1 + p / 100 * .4), cx = x + 37;
        const strip = `<rect x="${cx - W / 2}" y="${236 - L}" width="${W}" height="${L}" rx="2" fill="url(#bl-potato)" stroke="${r.peel ? '#7a5a2e' : mix('#c7ad5b', '#9a8448', p < 0 ? -p / 25 : 0)}" stroke-width="${r.peel ? 3 : 1}"/>`;
        s += beaker(x, 120, 74, 124, mix('#d9ecf7', '#f3e7c9', c), .72, { inside: strip, op: .55, label: `${c.toFixed(1)} mol/dm³` });
        if (st.stage >= 1) s += T(cx, 108, `${m0(i).toFixed(2)} g`, 'text-anchor="middle"');
        if (st.stage >= 2 && r.min !== 30) s += T(cx, 276, `out at ${r.min} min`, 'text-anchor="middle"');
        if (st.stage >= 3) s += T(cx, 94, `→ ${m1(i).toFixed(2)} g`, `text-anchor="middle" style="fill:${pc(i) >= 0 ? '#0a7a4b' : '#c0392b'}"`);
      });
      s += T(18, 30, 'Sucrose solutions', 'style="font-size:13px"') + clock(444, 14, st.stage >= 2 ? `${Math.round(st.u * 30)} min` : '0 min') + T(18, 50, `Empty balance reads ${run(0).zero.toFixed(2)} g`);
      B.paint(s);
    };
    const upd = () => {
      paint();
      B.opts('');
      B.acts([
        ['Step 1: Blot and weigh each strip', () => { st.stage = 1; B.say('Initial masses recorded. Each strip goes into its sucrose solution.'); upd(); }, { pri: st.stage === 0, dis: st.stage !== 0 }],
        ['Step 2: Leave for 30 min', () => { st.stage = 2; B.run(2600, u => { st.u = ease(u); paint(); }, () => { B.say('Strips in dilute solutions look longer and firm (turgid); strips in strong solutions look shorter and floppy (flaccid).'); upd(); }); }, { pri: st.stage === 1, dis: st.stage !== 1 }],
        ['Step 3: Blot dry and reweigh', () => { st.stage = 3; B.say('Final masses recorded. Read the graph: where does the line cross 0%?'); upd(); }, { pri: st.stage === 2, dis: st.stage !== 2 }],
        ['New potato', () => { st.sap = TT.pick([.2, .25, .3, .35, .4]); st.stage = 0; st.u = 0; st.show = false; B.say('A new potato: cut six fresh strips.'); upd(); ch(); }],
      ]);
      const rows = C.map((c, i) => [c.toFixed(1), st.stage >= 1 ? m0(i).toFixed(2) : '', st.stage >= 3 ? m1(i).toFixed(2) : '', st.stage >= 3 ? (m1(i) - m0(i)).toFixed(2) : '', st.stage >= 3 ? `<b class="${pc(i) >= 0 ? 'ok' : 'bad'}">${pc(i) >= 0 ? '+' : ''}${pc(i).toFixed(1)}</b>` : '']);
      B.table(['Sucrose / mol/dm³', 'Initial mass / g', 'Final mass / g', 'Change / g', '% change'], rows);
      const pts = st.stage >= 3 ? C.map((c, i) => [c, pc(i)]) : [];
      B.graph({ xl: 'sucrose concentration / mol/dm³', yl: '% change in mass', xs: C, pts, x0: 0, x1: 1, y0: -30, y1: 20, line: true, mark: st.show && pts.length ? BL.noChange(pts) : null });
    };
    // Easy and Medium read the graph (Easy with a hint and more leeway); Hard switches to calculation questions.
    const ch = () => TT.level('bl') === 3 ? B.mcq('potato', ch) : B.custom(`<b>Challenge</b><p>From your graph, at what sucrose concentration is there <b>no change</b> in mass? (mol/dm³)</p>${TT.level('bl') === 1 ? '<p class="note">Hint: find where the line crosses the 0% line, then read down to the concentration axis.</p>' : ''}
      <div class="row"><label for="bl-ans" style="margin-top:0;flex:1">Concentration<input id="bl-ans" inputmode="decimal" autocomplete="off"></label><button class="pri" id="bl-check">Check</button>${TT.levelSel('bl')}</div>
      <p id="bl-fb" aria-live="polite"></p><p class="note tt-teacher">Teacher: this potato's sap matches about ${st.sap.toFixed(2)} mol/dm³.</p>`, box => {
      const go = () => {
        const fb = box.querySelector('#bl-fb'), v = parseFloat(box.querySelector('#bl-ans').value);
        if (st.stage < 3) { fb.className = 'bad'; fb.textContent = 'Finish the experiment first: weigh, leave for 30 min, then reweigh.'; return; }
        const a = BL.noChange(C.map((c, i) => [c, pc(i)]));
        if (Number.isNaN(v)) { fb.className = 'bad'; fb.textContent = 'Type a number such as 0.3.'; return; }
        const ok = Math.abs(v - a) <= (TT.level('bl') === 1 ? .1 : .05); st.show = true; upd();
        fb.className = ok ? 'ok' : 'bad';
        fb.textContent = (ok ? 'Correct: ' : `Not quite: the line crosses 0% at about ${a.toFixed(2)} mol/dm³. `) + (Object.keys(B.err).length ? 'Errors may be switched on: are these results reliable enough to give the water potential of the cell sap?' : `At about ${a.toFixed(2)} mol/dm³ there is no net movement of water by osmosis, so the cell sap has the same water potential as this solution.`);
      };
      box.querySelector('#bl-lvl').onchange = ch; box.querySelector('#bl-check').onclick = go; box.querySelector('#bl-ans').onkeydown = e => { if (e.key === 'Enter') go(); };
    });
    ch();
    B.now(() => { st.stage = 3; st.u = 1; });
    B.say('A finished run is shown. Press <b>New potato</b> to do it yourself.');
    upd();
  }

  // ---------- 5. Visking tubing ----------
  function visking(B) {
    let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const big = [...Array(9)].map(() => ({ x: 232 + R() * 36, y: 140 + R() * 120 }));
    const small = [...Array(22)].map((_, i) => ({ x: 232 + R() * 36, y: 130 + R() * 135, ox: R() < .5 ? 150 + R() * 64 : 290 + R() * 66, oy: 140 + R() * 130, go: i % 2 === 0 }));
    const st = { u: 0, rows: [], t: { iod: null, ben: null } };
    const paint = () => {
      let s = BENCH + `<rect x="196" y="102" width="110" height="5" rx="2" fill="#c8d2dc" stroke="#748191"/><path d="M250 107 v16" stroke="#6b5a3e" stroke-width="2"/>`;
      const bag = `<path d="M233 123 Q226 120 228 140 L228 262 Q229 280 250 280 Q271 280 272 262 L272 140 Q274 120 267 123 Z" fill="#f4f1e6" fill-opacity=".85" stroke="#b7ad8a" stroke-width="2"/>`
        + big.map((b, j) => { const k = B.err.leak && j < 3 ? ease(st.u) : 0; return `<circle cx="${lerp(b.x, [170, 312, 338][j] ?? b.x, k)}" cy="${lerp(b.y, 250, k)}" r="4.6" fill="#8a7ab8" opacity=".85"/>`; }).join('')
        // Not rinsed: mixture from the outside of the tubing is already in the water.
        + (B.err.notRinsed ? [[176, 210, 4.6, '#8a7ab8'], [330, 236, 4.6, '#8a7ab8'], [196, 180, 2, '#e0861f'], [318, 200, 2, '#e0861f']].map(([x, y, r, c]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity=".85"/>`).join('') : '')
        + small.map(p => { const k = p.go ? ease(st.u) : 0; return `<circle cx="${lerp(p.x, p.ox, k)}" cy="${lerp(p.y, p.oy, k)}" r="2" fill="#e0861f"/>`; }).join('');
      s += beaker(142, 110, 220, 186, '#d6ebf8', .86, { inside: bag, op: .6, label: 'Distilled water' });
      s += `<path d="M236 122 l28 0" stroke="#6b5a3e" stroke-width="3"/>`;
      s += `<circle cx="160" cy="34" r="5" fill="#8a7ab8"/>` + T(170, 38, 'starch (large molecule)') + `<circle cx="160" cy="52" r="2.5" fill="#e0861f"/>` + T(170, 56, 'glucose (small molecule)');
      s += tube(420, 110, { c: st.t.iod || '#eef6fb', f: st.t.iod ? .4 : 0, label: 'Iodine' }) + tube(480, 110, { c: st.t.ben ? st.t.ben.c : '#eef6fb', f: st.t.ben ? .45 : 0, ppt: st.t.ben?.ppt, pc: st.t.ben?.pc, label: 'Benedict’s' });
      s += clock(400, 30, `${Math.round(st.u * 30)} min`);
      B.paint(s);
    };
    const test = (name, starch, sugar) => {
      const io = BL.foodTest({ s: starch }, 'iodine'), be = BL.foodTest({ r: sugar }, 'benedict');
      B.run(900, u => { st.t.iod = mix('#eef6fb', io.colour, u); st.t.ben = { c: mix('#eef6fb', be.colour, u), ppt: be.level ? u * .8 : 0, pc: be.colour }; paint(); }, () => {
        st.rows = st.rows.filter(r => r[0] !== name).concat([[name, sw(io.colour) + io.short, sw(be.colour) + be.short]]);
        B.say(`${name}: iodine ${io.obs}; Benedict’s ${be.obs}. ` + (starch ? (/^Inside/.test(name) ? 'Starch and glucose are both inside the tubing.' : 'There is <b>starch</b> in the water outside the tubing.') : sugar ? '<b>Glucose</b> has passed out through the tubing, but <b>starch</b> has not: its molecules are too large to pass through the pores.' : 'No starch or glucose outside yet.'), sugar && !starch ? 'ok' : '');
        upd();
      });
    };
    const upd = () => {
      paint(); B.opts('');
      B.acts([
        ['Test the water outside', () => { const o = BL.viskingTest('out', st.u ? 30 : 0, B.err); test(st.u ? 'Water outside, 30 min' : 'Water outside, 0 min', o.s, o.r); }, { pri: true }],
        ['Leave for 30 min', () => B.run(3000, u => { st.u = u; paint(); }, () => { B.say('30 minutes later. Test the water outside again.'); upd(); }), { dis: st.u > 0 }],
        ['Test the liquid inside the tubing', () => test('Inside the tubing', 1, 4)],
        ['Start again', () => { st.u = 0; st.rows = []; st.t = { iod: null, ben: null }; B.say(''); upd(); }],
      ]);
      B.table(['Sample', 'Iodine test', 'Benedict’s test'], st.rows);
    };
    B.graph(null); B.mcq('visking');
    B.now(() => { const o = BL.viskingTest('out', 0, B.err); test('Water outside, 0 min', o.s, o.r); });
    upd();
  }

  // ---------- 6. Pondweed ----------
  function pondweed(B, el, gen) {
    const D = [10, 15, 20, 30, 40, 50];
    const st = { d: 20, prev: null, acc: true, counting: false, cnt: 0, rows: {}, temps: {}, bub: [] };
    const lampX = () => 440 - st.d * 7;
    const paint = () => {
      const I = (10 / st.d) ** 2, lx = lampX(), E = B.err;
      let s = BENCH + (E.roomLight ? '<circle cx="90" cy="0" r="110" fill="url(#bl-glow)"/><rect x="40" y="0" width="100" height="10" rx="3" fill="#c9ced6"/>' : '');
      s += `<polygon points="${lx + 26},176 418,120 418,270 ${lx + 26},196" fill="#ffe680" opacity="${(.12 + .5 * Math.min(1, I)).toFixed(2)}"/>`;
      s += `<circle cx="${lx + 20}" cy="186" r="${30 + 20 * Math.min(1, I)}" fill="url(#bl-glow)"/>`;
      s += `<rect x="${lx - 14}" y="290" width="46" height="10" rx="3" fill="#39414c"/><path d="M${lx} 290 L${lx - 6} 214 L${lx + 4} 196" stroke="#39414c" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M${lx - 8} 166 L${lx + 22} 172 L${lx + 22} 200 L${lx - 8} 206 Z" fill="#2f5d9e"/><circle cx="${lx + 22}" cy="186" r="9" fill="#fff6c4"/>`;
      if (!E.lampHeat) s += beaker(398, 150, 112, 146, '#d6ebf8', .8, { label: 'beaker of water' });
      s += T(552, 100, `water ${BL.pondTemp(st.d, E)} °C`, 'text-anchor="end"');
      s += tube(434, 60, { w: 40, h: 222, c: '#d4ecf6', f: .86, inside: weed(454, 266, 128) });
      s += `<g id="bl-bub"></g>`;
      // ruler
      s += `<rect x="${lx + 22}" y="306" width="${454 - lx - 22}" height="16" fill="#f5e6a8" stroke="#b49a3c"/>` + [...Array(st.d + 1).keys()].filter(i => i % 5 === 0).map(i => `<path d="M${454 - i * 7} 306 v${i % 10 ? 5 : 9}" stroke="#6b5a1e"/>`).join('') + T((lx + 476) / 2, 334, `${st.d} cm`, 'text-anchor="middle" style="font-size:13px"');
      s += clock(30, 24, st.counting ? 'counting' : st.acc ? 'ready' : 'wait 5 min') + `<rect x="140" y="24" width="96" height="34" rx="9" fill="#1d2833"/><text id="bl-cnt" class="bl-lcd" x="188" y="46" text-anchor="middle" style="font-size:14px">${st.cnt} bubbles</text>`;
      B.paint(s);
    };
    // Bubbles rise from the cut stem in real time (10× faster while counting).
    const loop = () => {
      if (B.still) return;
      let last = performance.now(), acc = 0;
      const step = now => {
        if (!el.isConnected || gen !== B.gen()) return;
        const dt = Math.min(.1, (now - last) / 1000); last = now;
        acc += dt * (st.counting ? 10 : 1) * BL.bubbleRate(st.d, B.err) / 60;
        while (acc >= 1) { acc--; st.bub.push(0); }
        st.bub = st.bub.map(b => b + dt * (st.counting ? 2.4 : 1.1)).filter(b => b < 1);
        const g = el.querySelector('#bl-bub');
        if (g) g.innerHTML = st.bub.map((b, i) => `<circle cx="${(454 + Math.sin(b * 14) * 2).toFixed(1)}" cy="${(126 - b * 26).toFixed(1)}" r="${(2.2 + b * 1.4 + (B.err.bubbleSize ? (i % 3) * 1.8 : 0)).toFixed(1)}" fill="#fff" stroke="#7fb3d6"/>`).join('');
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const count = () => {
      const r = BL.bubbleRate(st.d, B.err, st.acc ? null : st.prev); // counted before adjusting: mixes in the old rate
      st.counting = true; paint();
      B.run(6000, u => { st.cnt = Math.floor(u * r); const c = el.querySelector('#bl-cnt'); if (c) c.textContent = st.cnt + ' bubbles'; }, () => {
        st.counting = false; st.cnt = Math.round(r); st.rows[st.d] = st.cnt; st.temps[st.d] = BL.pondTemp(st.d, B.err); st.prev = st.d; st.acc = true;
        B.say(`At ${st.d} cm: <b>${st.cnt} bubbles per minute</b>. ` + (st.d <= 10 ? 'Close to the lamp the rate levels off: another factor (CO₂ or temperature) is now limiting.' : 'Moving the lamp further away lowers the light intensity (∝ 1/d²), so photosynthesis is slower and fewer bubbles of oxygen are given off.'), 'ok');
        upd();
      });
    };
    const upd = () => {
      paint();
      B.opts(`<div class="row"><span>Lamp distance</span><div class="seg" role="group" aria-label="Lamp distance">${D.map(d => `<button data-d="${d}" aria-pressed="${st.d === d}">${d} cm${d in st.rows ? ' ✓' : ''}</button>`).join('')}</div></div>`, box =>
        box.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { st.prev = st.d; st.d = +b.dataset.d; st.acc = false; st.cnt = 0; B.say(B.err.noAdjust ? 'Lamp moved.' : 'Lamp moved. Wait 5 min for the pondweed to adjust before counting.'); upd(); }));
      // Error "no time to adjust": the student counts straight away, so there is no waiting step.
      B.acts(B.err.noAdjust ? [['Count bubbles for 1 min', count, { pri: true }]] : [
        ['Wait 5 min to adjust', () => B.run(1200, () => {}, () => { st.acc = true; B.say('Ready: count the bubbles for 1 minute.'); upd(); }), { pri: !st.acc, dis: st.acc }],
        ['Count bubbles for 1 min', count, { pri: st.acc, dis: !st.acc }],
      ]);
      const ks = D.filter(d => d in st.rows);
      B.table(['Distance / cm', 'Light intensity ∝ 1/d² / cm⁻²', 'Water temperature / °C', 'Bubbles per min'], ks.map(d => [d, (1 / d ** 2).toFixed(4), st.temps[d], st.rows[d]]));
      B.graph({ xl: 'distance from lamp / cm', yl: 'bubbles per minute', xs: D, pts: ks.map(d => [d, st.rows[d]]), x0: 0, x1: 55, y1: 35 });
    };
    B.mcq('pondweed');
    B.now(count);
    upd(); loop();
  }

  // ---------- 7. Leaf starch test ----------
  function leaf(B) {
    const LEAF = 'M0 -62 C34 -48 44 10 0 62 C-44 10 -34 -48 0 -62Z', INNER = 'M0 -44 C22 -32 26 6 0 42 C-26 6 -22 -32 0 -44Z';
    const KINDS = { varieg: 'Variegated leaf', foil: 'Leaf with a foil strip', dark: 'Leaf from plant kept in the dark' };
    const st = { kind: 'varieg', stage: 0, flame: false, hot: false, eth: '#eef5f9', pos: null, rows: {} };
    const POS = [[470, 218, 1, 0], [100, 168, .42, 30], [123, 140, .26, 0], [100, 172, .42, -20], [470, 218, 1, 0]];
    // Regions: [path or band, chlorophyll, light]
    const regions = () => st.kind === 'varieg' ? [['outer', false, true, 'white part'], ['inner', true, true, 'green part']] : st.kind === 'foil' ? [['outer', true, true, 'uncovered part'], ['band', true, false, 'part under foil']] : [['outer', true, false, 'whole leaf']];
    const leafSvg = (x, y, sc, rot) => {
      const k = kp + 'l' + uid++, col = ([, chl, light]) => st.stage >= 4 ? BL.leafColour({ chlorophyll: chl, light }, B.err).colour : st.stage >= 2 && !B.err.noEthanol ? '#ece5c2' : chl ? (st.stage ? '#4f7d36' : '#3d8b3a') : '#eef0d6';
      const R = regions();
      let s = `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})"><clipPath id="${k}"><path d="${LEAF}"/></clipPath><g clip-path="url(#${k})"><path d="${LEAF}" fill="${col(R[0])}"/>`;
      if (R[1]) s += R[1][0] === 'inner' ? `<path d="${INNER}" fill="${col(R[1])}"/>` : `<rect x="-50" y="-14" width="100" height="26" fill="${col(R[1])}"/>${st.stage < 4 ? '<rect x="-50" y="-14" width="100" height="26" fill="none" stroke="#7a8696" stroke-dasharray="4 3" stroke-width="1.5"/>' : ''}`;
      s += `</g><path d="M0 -60 V58 M0 -30 l18 -12 M0 -30 l-18 -12 M0 0 l22 -12 M0 0 l-22 -12 M0 28 l18 -10 M0 28 l-18 -10" stroke="#000" stroke-opacity=".18" stroke-width="1.5" fill="none"/><path d="${LEAF}" fill="none" stroke="#2c4a22" stroke-opacity=".45" stroke-width="1.2"/></g>`;
      return s;
    };
    const paint = () => {
      const [x, y, sc, rot] = st.pos || POS[st.stage];
      let s = BENCH + bunsen(100, st.flame);
      s += `<path d="M48 300 L64 196 M152 300 L136 196" stroke="#4b5563" stroke-width="5"/><rect x="40" y="190" width="120" height="7" rx="2" fill="#8d96a3"/><path d="M44 193 h112" stroke="#c9ced6" stroke-dasharray="3 3" stroke-width="3"/>`;
      const ethTube = st.stage >= 2 ? tube(110, 60, { w: 26, h: 128, c: st.eth, f: .62 }) : '';
      s += beaker(50, 112, 100, 78, '#d6ebf8', .78, { label: '' }) + ethTube;
      s += `<rect x="200" y="200" width="56" height="8" rx="2" fill="url(#bl-wood)"/><rect x="202" y="208" width="5" height="92" fill="#a0713f"/><rect x="249" y="208" width="5" height="92" fill="#a0713f"/>`;
      if (st.stage < 2) s += tube(214, 120, { w: 26, h: 128, c: st.eth, f: .62, label: 'Ethanol' });
      if (st.hot) for (let i = 0; i < 3; i++) s += `<path class="bl-steam" style="${ph(2.4, i * .8)}" d="M${70 + i * 24} 108 c7 -7 -7 -13 0 -21" fill="none" stroke="#aebdcc" stroke-width="3" stroke-linecap="round"/>`;
      s += `<rect x="388" y="146" width="164" height="150" rx="8" fill="#fff" stroke="#c3ccd5" filter="url(#bl-sh)"/>` + T(470, 140, 'White tile', 'text-anchor="middle"');
      s += T(100, 104, st.flame ? 'Boiling water' : st.hot ? 'Hot water (Bunsen off)' : 'Water', 'text-anchor="middle"');
      s += leafSvg(x, y, sc, rot);
      B.paint(s);
    };
    const move = (to, ms, done, extra) => {
      const a = POS[st.stage], b = POS[to];
      B.run(ms, u => { const e = ease(u); st.pos = a.map((v, i) => lerp(v, b[i], e)); st.pos[1] -= Math.sin(Math.PI * u) * 40; extra && extra(u); paint(); }, () => { st.pos = null; st.stage = to; done(); });
    };
    const STEPS = [
      [() => B.err.notBoiled ? 'Dip the leaf in the water' : 'Boil the leaf in water for 1 min', () => {
        if (B.err.notBoiled) return move(1, 1400, () => { B.say('The leaf has been in the water.'); upd(); });
        if (!st.flame) return B.say('The water must be boiling. Light the Bunsen burner first.', 'bad');
        move(1, 1400, () => { B.say('Boiling kills the cells, stops enzymes and breaks the membranes so iodine can get in later.'); upd(); });
      }],
      [() => B.err.noEthanol ? 'Leave the leaf in the hot water' : 'Put the leaf in ethanol in the hot water', () => {
        if (B.err.noEthanol) return move(2, 2600, () => { B.say('The leaf is still green.'); upd(); });
        if (st.flame) return B.say('<b>Stop!</b> Ethanol is highly flammable. Turn off the Bunsen burner first: the hot water alone heats the ethanol (it boils at about 78 °C).', 'bad');
        move(2, 2600, () => { B.say('Chlorophyll dissolves in the ethanol, which turns green. The leaf is now pale and brittle.'); upd(); }, u => { st.eth = mix('#eef5f9', '#7fb23f', clamp((u - .4) / .6, 0, 1)); });
      }],
      ['Dip the leaf in hot water to soften it', () => move(3, 1200, () => { B.say('The hot water softens the brittle leaf so it can be spread flat.'); upd(); })],
      ['Spread on the white tile and add iodine', () => move(4, 1500, () => {
        const R = regions(); st.rows[st.kind] = R.map(([, chl, light, nm]) => [KINDS[st.kind], nm, BL.leafColour({ chlorophyll: chl, light }, B.err)]);
        if (Object.keys(B.err).length) { B.say(st.rows[st.kind].map(([, nm, c]) => `${nm[0].toUpperCase() + nm.slice(1)}: <b>${c.name}</b>`).join('. ') + '. What do these results show?'); return upd(); }
        B.say(st.kind === 'varieg' ? 'Green part: <b>blue-black</b>, starch present. White part: <b>brown</b>, no starch. <b>Chlorophyll</b> is needed for photosynthesis.' : st.kind === 'foil' ? 'Uncovered part: <b>blue-black</b>. Part under foil: <b>brown</b>, no starch. <b>Light</b> is needed for photosynthesis.' : 'The whole leaf stays <b>brown</b>: the plant was destarched, so any starch in the other leaves was made during the experiment.', 'ok');
        upd();
      })],
    ];
    const upd = () => {
      paint();
      B.opts(`<div class="row"><span>Leaf</span><div class="seg" role="group" aria-label="Leaf">${Object.entries(KINDS).map(([k, t]) => `<button data-k="${k}" aria-pressed="${st.kind === k}">${t}</button>`).join('')}</div></div>`, box =>
        box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { st.kind = b.dataset.k; st.stage = 0; st.eth = '#eef5f9'; B.say(KINDS[st.kind] + ' on the tile. ' + (st.kind === 'dark' ? 'This plant was kept in darkness for 48 h.' : 'The plant was destarched, then left in light for 6 h.')); upd(); }));
      const s = st.stage;
      B.acts([
        [st.flame ? 'Turn off the Bunsen burner' : 'Light the Bunsen burner', () => { st.flame = !st.flame; if (st.flame) st.hot = true; B.say(st.flame ? 'Bunsen lit: the water boils.' : 'Bunsen off. The water stays hot enough to heat ethanol safely.'); upd(); }],
        s < 4 ? [`Step ${s + 1}: ${typeof STEPS[s][0] === 'function' ? STEPS[s][0]() : STEPS[s][0]}`, STEPS[s][1], { pri: true }] : ['Test another leaf', () => { st.stage = 0; st.eth = '#eef5f9'; upd(); }, { pri: true }],
      ]);
      B.table(['Leaf', 'Part', 'Colour with iodine', 'Starch?'], Object.values(st.rows).flat().map(([l, p, c]) => [l, p, sw(c.colour) + c.name, c.name.includes('masked') ? 'cannot tell' : c.starch ? 'present' : 'absent']));
    };
    B.graph(null); B.mcq('leaf');
    B.now(() => { st.stage = 4; st.rows.varieg = regions().map(([, chl, light, nm]) => [KINDS.varieg, nm, BL.leafColour({ chlorophyll: chl, light }, B.err)]); });
    B.say('A variegated leaf after the test is shown. Press <b>Test another leaf</b> and do the steps yourself.');
    upd();
  }

  // ---------- 8. Potometer ----------
  function poto(B) {
    const st = { wind: false, light: true, humid: false, pos: 4, clock: 0, rows: [], reps: {} }, MIN = 5, RAD = .5, X0 = 150, PX = 3.6;
    const label = () => [st.wind ? 'fan' : 'still air', st.light ? 'bright light' : 'dim light', st.humid ? 'plastic bag' : 'open air'].join(', ');
    const paint = () => {
      let s = BENCH;
      // shoot
      s += `<path d="M90 160 C88 120 94 90 90 46" stroke="#4a6b2a" stroke-width="5" fill="none"/>` + [[62, 70, -30], [118, 64, 30], [64, 104, -25], [116, 100, 28], [70, 134, -20], [112, 132, 22], [90, 40, 0]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="24" ry="10" transform="rotate(${r} ${x} ${y})" fill="#3d8b3a" stroke="#2c6a2a"/>`).join('');
      if (B.err.wet) s += [[52, 74], [70, 66], [124, 60], [108, 70], [58, 108], [126, 98], [74, 138], [106, 130]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#bfe3f7" stroke="#6fa6c8"/>`).join('');
      if (st.humid) s += `<path d="M34 170 C20 90 40 20 90 16 C140 20 160 90 146 170 Z" fill="#dff1fb" fill-opacity=".45" stroke="#9cc3da" stroke-width="2"/>` + [[56, 60], [130, 84], [64, 128], [120, 140]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="#9cc3da"/>`).join('');
      // tube, bung and capillary
      s += `<rect x="78" y="158" width="24" height="18" fill="#3a3f47"/><rect x="80" y="176" width="20" height="90" fill="#d6ebf8" stroke="#748191"/><rect x="80" y="258" width="${X0 + 100 * PX - 64}" height="12" fill="#d6ebf8" stroke="#748191"/>`;
      s += `<rect x="118" y="180" width="30" height="50" rx="4" fill="#d6ebf8" stroke="#748191"/><path d="M133 230 v28" stroke="#748191" stroke-width="5"/><rect x="125" y="236" width="16" height="7" rx="2" fill="#e98b2a"/>` + T(133, 174, 'reservoir', 'text-anchor="middle"');
      if (B.err.airLeak) s += [[90, 200, 3], [88, 232, 2.2], [92, 248, 1.6], [104, 264, 2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#5b6774"/>`).join('');
      s += `<rect x="${X0 + (100 - st.pos) * PX - 5}" y="259" width="10" height="10" rx="5" fill="#fff" stroke="#5b6774"/>`;
      for (let i = 0; i <= 100; i += 10) s += `<path d="M${X0 + (100 - i) * PX} 274 v${i % 50 ? 6 : 10}" stroke="#2b3440"/>` + (i % 20 ? '' : T(X0 + (100 - i) * PX, 294, i, 'text-anchor="middle"'));
      s += T(X0 + 50 * PX, 250, 'scale / mm: the bubble moves ← towards the shoot', 'text-anchor="middle"');
      // fan and lamp
      if (st.wind) s += `<g transform="translate(250 92)"><circle r="34" fill="none" stroke="#8d96a3" stroke-width="3"/><g class="bl-spin" style="${ph(.45)}">${[0, 120, 240].map(a => `<ellipse rx="8" ry="26" transform="rotate(${a}) translate(0 -14)" fill="#9aa6b2"/>`).join('')}</g><circle r="5" fill="#4b5563"/><rect x="-4" y="34" width="8" height="40" fill="#8d96a3"/></g>` + [70, 92, 114].map(y => `<path d="M206 ${y} h-40" stroke="#9cc3da" stroke-width="2" stroke-dasharray="6 5"/>`).join('');
      s += `<circle cx="470" cy="70" r="${st.light ? 46 : 18}" fill="url(#bl-glow)" opacity="${st.light ? 1 : .3}"/><path d="M450 40 L490 40 L500 70 L440 70 Z" fill="#2f5d9e"/><circle cx="470" cy="72" r="8" fill="${st.light ? '#fff6c4' : '#a7adb5'}"/>`;
      s += clock(330, 120, mmss(st.clock * 60));
      B.paint(s);
    };
    const time = () => {
      const rep = st.reps[label()] || 0, d = BL.potoDistance(st, B.err, rep) * MIN; // rep: readings already taken in these conditions
      if (st.pos + d > 100) return B.say('The bubble would run off the scale. Reset it first.', 'bad');
      const p0 = st.pos;
      B.run(3000, u => { st.pos = p0 + d * u; st.clock = MIN * u; paint(); }, () => {
        const dist = +d.toFixed(1), rate = dist / MIN, vol = BL.potometerRate(dist, MIN, RAD);
        const key = rep ? `${label()} (repeat ${rep + 1})` : label(); st.reps[label()] = rep + 1;
        st.rows = st.rows.filter(r => r[0] !== key).concat([[key, dist, rate.toFixed(1), vol.toFixed(2)]]);
        B.say(`${label()}: the bubble moved <b>${dist} mm</b> in ${MIN} min = ${rate.toFixed(1)} mm/min. Water uptake = π × ${RAD}² × ${dist} ÷ ${MIN} = <b>${vol.toFixed(2)} mm³/min</b>.`, 'ok');
        upd();
      });
    };
    const upd = () => {
      paint();
      const tg = (k, on, off) => `<button data-k="${k}" aria-pressed="${st[k]}">${st[k] ? on : off}</button>`;
      B.opts(`<div class="row"><span>Conditions</span><div class="seg" role="group" aria-label="Conditions">${tg('wind', 'Fan on', 'Fan off')}${tg('light', 'Bright light', 'Dim light')}${tg('humid', 'Plastic bag on', 'No bag')}</div></div>`, box =>
        box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { st[b.dataset.k] = !st[b.dataset.k]; B.say('Conditions changed: ' + label() + '. Leave 5 min to settle, then reset and time.' + (st.humid && st.wind ? ' With the bag on, the fan makes no difference: the bag keeps the air round the leaf humid, so moving air away cannot take more water out.' : '')); upd(); }));
      B.acts([['Time the bubble for 5 min', time, { pri: true }], ['Reset the bubble (open the tap)', () => { const p0 = st.pos; B.run(700, u => { st.pos = lerp(p0, 4, u); st.clock = 0; paint(); }, upd); }]]);
      B.table(['Conditions', 'Distance in 5 min / mm', 'Rate / mm per min', 'Water uptake / mm³ per min'], st.rows);
    };
    B.graph(null); B.mcq('poto');
    B.now(time);
    B.now(() => { st.pos = 4; st.clock = 0; });
    upd();
  }

  // ---------- 9. CO₂ from respiration ----------
  function co2(B) {
    const SHORT = { A: 'peas', B: 'boiled peas', C: 'pondweed', D: 'pondweed + foil' }, tubes = () => BL.co2Tubes(B.err);
    const RED = BL.indicator(0).colour, st = { u: 0, lime: 0, rows: {} };
    const paint = () => {
      let s = BENCH + `<rect x="26" y="236" width="500" height="10" rx="3" fill="url(#bl-wood)"/>`;
      tubes().forEach(([id, nm, net, what], i) => {
        const x = 40 + i * 100, c = mix(RED, BL.indicator(net).colour, ease(st.u)), weedy = what === 'weed';
        const inside = weedy ? weed(x + 20, 260, 140) : `<path d="M${x} 200 h40" stroke="#8d96a3" stroke-width="3" stroke-dasharray="3 2"/>` + [0, 1, 2, 3, 4].map(j => `<circle cx="${x + 7 + j * 6.5}" cy="${194 - (j % 2) * 5}" r="5" fill="${id === 'B' ? '#b8b07a' : '#9cc25a'}" stroke="#6b7a3a"/>`).join('');
        s += tube(x, 110, { w: 40, h: 160, c, f: weedy ? .8 : .32, inside, bung: !B.err.exposed, label: id });
        s += T(x + 20, 76, SHORT[id], 'text-anchor="middle"');
        if (id === 'D') s += `<rect x="${x - 3}" y="110" width="46" height="150" rx="8" fill="#c9cfd6" opacity=".55"/><path d="M${x} 130 l40 10 M${x} 170 l40 -8 M${x} 210 l40 12" stroke="#fff" stroke-opacity=".7"/>`;
      });
      s += `<circle cx="530" cy="34" r="${14 + 12 * st.u}" fill="url(#bl-glow)"/>` + T(500, 38, 'light', 'text-anchor="end"');
      const lx = 440, bub = st.lime > 0 && st.lime < 1 ? [0, 1, 2, 3].map(j => `<circle cx="${lx + 20 + Math.sin(j * 2 + st.lime * 20) * 4}" cy="${255 - ((st.lime * 4 + j / 4) % 1) * 60}" r="3" fill="#fff" stroke="#9cc3da"/>`).join('') : '';
      s += tube(lx, 110, { w: 40, h: 160, c: mix('#eef6fa', '#f4f3ee', st.lime), f: .5, emul: st.lime, inside: `<path d="M${lx + 20} 60 V250" stroke="#e98b2a" stroke-width="5"/>` + bub, label: 'E' }) + `<path d="M${lx + 20} 60 V112" stroke="#e98b2a" stroke-width="5"/>` + T(lx + 20, 52, 'limewater', 'text-anchor="middle"');
      B.paint(s);
    };
    const upd = () => {
      paint(); B.opts('');
      B.acts([
        [`${B.err.exposed ? 'Leave the open tubes' : 'Seal the tubes and leave'} for ${B.err.tooLong ? '2 days' : '1 h'} in light`, () => B.run(2600, u => { st.u = u; paint(); }, () => {
          tubes().forEach(([id, nm, net]) => st.rows[id] = [id, nm, sw(BL.indicator(net).colour) + BL.indicator(net).name, BL.indicator(net).co2]);
          if (Object.keys(B.err).length) { B.say(tubes().map(([id, , net]) => `${id}: <b>${BL.indicator(net).name}</b>`).join('. ') + '. What do these results show?'); return upd(); }
          B.say('A: <b>yellow</b> — peas respire and release CO₂. B: stays <b>red</b> — dead peas do not respire. C: <b>purple</b> — photosynthesis uses more CO₂ than respiration makes. D: <b>yellow</b> — in the dark pondweed only respires.', 'ok'); upd();
        }), { pri: st.u === 0, dis: st.u > 0 }],
        ['Breathe out gently through the limewater', () => B.run(2400, u => { st.lime = u; paint(); }, () => {
          st.rows.E = ['E', 'limewater + exhaled air', sw('#f4f3ee') + 'cloudy (milky)', 'CO₂ present: white precipitate'];
          B.say('The limewater turns <b>cloudy (milky)</b>: exhaled air contains carbon dioxide from respiration.', 'ok'); upd();
        }), { dis: st.lime >= 1 }],
        ['Start again', () => { st.u = 0; st.lime = 0; st.rows = {}; B.say(''); upd(); }],
      ]);
      B.table(['Tube', 'Contents', 'Colour after', 'CO₂ level'], Object.values(st.rows));
    };
    B.graph(null); B.mcq('co2');
    B.say('Hydrogencarbonate indicator is <b>red</b> at the CO₂ level of air. It turns yellow with more CO₂ and purple with less.');
    upd();
  }

  TT.tools.biolab = {
    name: 'Biology lab', subject: 'Biology', level: 'Sec 1–4',
    blurb: 'Do the practical experiments on a virtual bench: food tests, amylase with temperature and pH, osmosis, pondweed bubbles, the leaf starch test, a potometer and CO₂ from respiration. Add reagents, heat, record results and solve a challenge.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const pre = 'bl-' + Math.random().toString(36).slice(2, 7) + '-';
      let gen = 0, busy = false, inst = 0, lastActs = [];
      el.classList.add('bl-root');
      const groups = [...new Set(PRACS.map(p => p.g))];
      el.innerHTML = `<style>${CSS}</style>
        <div class="bl-pick" id="bl-pick">${groups.map(g => `<div class="bl-grp chips"><b>${g}</b>${PRACS.filter(p => p.g === g).map(p => `<button class="chip" data-p="${p.id}">${p.name}</button>`).join('')}</div>`).join('')}</div>
        <div class="split">
          <div>
            <svg id="bl-svg" class="bl-svg" viewBox="0 0 560 340" role="img" aria-label="Laboratory bench">${DEFS}<g id="bl-g"></g></svg>
            <div id="bl-opts"></div>
            <div class="row" id="bl-acts"></div>
            <p id="bl-say" class="bl-say" aria-live="polite"></p>
          </div>
          <div>
            <h2 id="bl-title" style="margin:0 0 4px"></h2>
            <p class="note bl-badge" id="bl-badge" hidden>Errors may be switched on — can you spot them?</p>
            <div class="card bl-card" id="bl-card" style="margin-top:6px"></div>
            <div class="scroll" id="bl-res"></div>
            <svg id="bl-gr" class="bl-svg" viewBox="0 0 400 230" role="img" aria-label="Graph of results" style="display:none;margin-top:8px"></svg>
            <div class="card" id="bl-ch"></div>
            <div class="card bl-card" id="bl-spot"></div>
            <details class="card bl-card tt-teacher" id="bl-err"><summary><b>Set errors (teacher)</b></summary><div id="bl-errs"></div></details>
          </div>
        </div>`;
      const $ = id => el.querySelector('#' + id);
      // While an animation runs, lock every button so a half-finished step cannot be filed under a new setting.
      const reActs = () => { B.acts(lastActs); el.querySelectorAll('#bl-opts button, #bl-ch button').forEach(b => { b.disabled = busy; }); };
      let cur = 'food', spot = null; const errs = {}; // errs[practical] = { errorId: size }
      const B = {
        still, gen: () => gen,
        get err() { return errs[cur] || {}; },
        paint: html => { uid = 0; kp = pre + 'k'; $('bl-g').innerHTML = html; },
        opts: (html, bind) => { $('bl-opts').innerHTML = html; bind && bind($('bl-opts')); },
        acts: list => {
          lastActs = list; const box = $('bl-acts'); box.innerHTML = '';
          list.forEach(([t, fn, o = {}]) => { const b = document.createElement('button'); b.textContent = t; if (o.pri) b.className = 'pri'; b.disabled = busy || !!o.dis || !fn; b.onclick = () => { if (!busy && fn) fn(); }; box.append(b); });
        },
        say: (h, cls = '') => { $('bl-say').innerHTML = h; $('bl-say').className = 'bl-say ' + cls; },
        table: (head, rows, after = '') => {
          $('bl-res').innerHTML = `<table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.length ? rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${head.length}"><i>No results yet.</i></td></tr>`}</tbody></table>${after}`;
        },
        // Animate f(u) for u in 0–1 over ms, then done(). Instant when motion is reduced or while setting up the opening example.
        run: (ms, f, done) => {
          const my = gen; busy = true; if (!inst) reActs();
          const fin = () => { busy = false; f(1); done && done(); if (!busy) reActs(); };
          if (still || inst) return fin();
          const t0 = performance.now();
          const step = now => { if (!el.isConnected || my !== gen) return; const u = Math.min(1, (now - t0) / ms); if (u < 1) { f(u); requestAnimationFrame(step); } else fin(); };
          requestAnimationFrame(step);
        },
        now: fn => { inst++; try { fn(); } finally { inst--; } },
        graph: o => {
          const g = $('bl-gr');
          if (!o) { g.style.display = 'none'; return; }
          g.style.display = '';
          const X = x => 52 + (x - o.x0) / (o.x1 - o.x0) * 330, ys = o.pts.map(p => p[1]), y0 = o.y0 ?? 0, y1 = Math.max(o.y1 ?? 1, ...ys.map(v => Math.ceil(v / 5) * 5)), Y = y => 190 - (y - y0) / (y1 - y0) * 170;
          let s = `<line x1="52" y1="${Y(Math.max(0, y0))}" x2="388" y2="${Y(Math.max(0, y0))}" stroke="#5b6774" stroke-width="1.5"/><line x1="52" y1="20" x2="52" y2="190" stroke="#5b6774" stroke-width="1.5"/>`;
          const step = (y1 - y0) / 5;
          for (let i = 0; i <= 5; i++) { const v = y0 + i * step; s += `<path d="M48 ${Y(v)} H388" stroke="#e3e8ee"/><text class="bl-t" x="44" y="${Y(v) + 4}" text-anchor="end">${+v.toFixed(1)}</text>`; }
          o.xs.forEach(x => { s += `<text class="bl-t" x="${X(x)}" y="206" text-anchor="middle">${x}</text>`; });
          s += `<text class="bl-t" x="220" y="224" text-anchor="middle" style="font-size:12px">${o.xl}</text><text class="bl-t" x="14" y="105" text-anchor="middle" transform="rotate(-90 14 105)" style="font-size:12px">${o.yl}</text>`;
          const p = [...o.pts].sort((a, b) => a[0] - b[0]);
          if (p.length > 1) s += `<polyline points="${p.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(' ')}" fill="none" stroke="#2f54eb" stroke-width="2.5" stroke-linejoin="round"/>`;
          s += p.map(([x, y]) => `<circle cx="${X(x).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="4.5" fill="#2f54eb" stroke="#fff" stroke-width="1.5"/>`).join('');
          if (o.mark != null) s += `<path d="M${X(o.mark)} 20 V190" stroke="#0a8754" stroke-width="2" stroke-dasharray="5 4"/><text class="bl-t" x="${X(o.mark) + 4}" y="32" style="fill:#0a8754">no change ≈ ${o.mark.toFixed(2)}</text>`;
          if (!p.length) s += `<text class="bl-t" x="220" y="110" text-anchor="middle" style="font-size:13px;opacity:.6">Results will be plotted here</text>`;
          g.innerHTML = s;
        },
        custom: (html, bind) => { const box = $('bl-ch'); box.innerHTML = html; bind(box); },
        // back: what a change of level re-renders (the potato card swaps between its graph challenge and this one).
        mcq: (pid, back) => {
          const box = $('bl-ch');
          const nq = () => {
            const [q, a, why] = BL.makeQ(pid, TT.level('bl')), order = TT.shuffle(a.map((_, i) => i));
            box.innerHTML = `<b>Challenge</b><p>${TT.esc(q)}</p><div class="bl-mc">${order.map(i => `<button data-i="${i}">${TT.esc(a[i])}</button>`).join('')}</div><p id="bl-fb" aria-live="polite"></p><div class="row"><button id="bl-nq">New question</button>${TT.levelSel('bl')}</div>`;
            box.querySelector('#bl-lvl').onchange = back || nq;
            box.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
              const ok = b.dataset.i === '0', fb = box.querySelector('#bl-fb');
              fb.className = ok ? 'ok' : 'bad'; fb.textContent = ok ? 'Correct. ' + why : `Not quite. The answer is: ${a[0]}. ${why}`;
              box.querySelectorAll('[data-i]').forEach(x => x.setAttribute('aria-pressed', x === b));
            });
            box.querySelector('#bl-nq').onclick = nq;
          };
          nq();
        },
      };
      // (Re)start the current practical, e.g. after the teacher switches an error on or off.
      const start = () => { gen++; busy = false; B.say(''); B.opts(''); B.graph(null); PRACS.find(p => p.id === cur).start(B, el, gen); };
      // Teacher panel: toggles (with sizes where it makes sense) and what each error does.
      const renderErr = () => {
        const L = BL.errorTypes[cur], on = errs[cur] || {}, box = $('bl-errs'), wasOpen = !!box.querySelector('details')?.open;
        box.innerHTML = `<p class="note">Switch on mistakes: the bench, results table and graph change. Students only see “Errors may be switched on”.</p>
          ${L.map(e => `<div class="row"><button data-e="${e.id}" aria-pressed="${!!on[e.id]}">${on[e.id] ? '✓ ' : ''}${e.label}</button>${e.sz && on[e.id] ? `<div class="seg" role="group" aria-label="Size of error">${[[.5, 'Small'], [1, 'Medium'], [2, 'Large']].map(([v, t]) => `<button data-z="${e.id}" data-v="${v}" aria-pressed="${on[e.id] === v}">${t}</button>`).join('')}</div>` : ''}</div>`).join('')}
          <div class="row"><button data-e="" ${Object.keys(on).length ? '' : 'disabled'}>All errors off</button></div>
          <details${wasOpen ? ' open' : ''}><summary><b>What these errors do</b></summary><ul>${L.map(e => `<li><b>${e.label}</b> (${BL.KINDS[e.kind].toLowerCase()}): ${e.does} <i>Avoid:</i> ${e.avoid}</li>`).join('')}</ul></details>`;
        const set = o => { if (Object.keys(o).length) errs[cur] = o; else delete errs[cur]; renderErr(); start(); };
        box.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { const id = b.dataset.e, o = id ? { ...on } : {}; if (id) { if (o[id]) delete o[id]; else o[id] = 1; } set(o); });
        box.querySelectorAll('[data-z]').forEach(b => b.onclick = () => set({ ...on, [b.dataset.z]: +b.dataset.v }));
        $('bl-badge').hidden = !Object.keys(on).length;
      };
      // "Spot the error": a student's results with one hidden error; pick the error and what it does to the result.
      const renderSpot = () => {
        const box = $('bl-spot'), intro = '<b>Spot the error</b><p>A student did this practical but made one mistake. Study their results and find it.</p>';
        if (!spot || spot.pid !== cur) {
          box.innerHTML = intro + '<div class="row"><button class="pri" data-sp="new">Show a student’s results</button></div>';
        } else {
          const D = BL.spotData(cur, spot.eid), O = BL.spotOptions(cur, spot.eid);
          const mc = (list, key, pick) => `<div class="bl-mc">${list.map(o => `<button data-${key}="${o.id || o.k}" aria-pressed="${pick === (o.id || o.k)}">${o.label}</button>`).join('')}</div>`;
          box.innerHTML = intro + (D.note ? `<p class="note">${D.note}</p>` : '') + `<div class="scroll"><table><thead><tr>${D.head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${D.rows.map(r => `<tr>${r.map(c => `<td>${TT.esc(String(c))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
            <p><b>1. Which mistake explains these results?</b></p>${mc(spot.eo.map(i => O.errors[i]), 'se', spot.e)}
            <p><b>2. What does it do to the result?</b></p>${mc(spot.ko.map(i => O.kinds[i]), 'sk', spot.k)}
            <div class="row"><button class="pri" data-sp="chk">Check</button><button data-sp="new">New results</button></div><p class="bl-sfb" aria-live="polite"></p>`;
          box.querySelectorAll('[data-se]').forEach(b => b.onclick = () => { spot.e = b.dataset.se; renderSpot(); });
          box.querySelectorAll('[data-sk]').forEach(b => b.onclick = () => { spot.k = b.dataset.sk; renderSpot(); });
          const fb = box.querySelector('.bl-sfb');
          if (spot.checked) {
            const okE = spot.e === spot.eid, okK = spot.k === O.error.kind;
            fb.className = 'bl-sfb ' + (okE && okK ? 'ok' : 'bad');
            fb.innerHTML = (okE ? 'Mistake: correct. ' : `Mistake: not quite — it was <b>${O.error.label}</b>. `) + (okK ? 'Effect: correct. ' : `Effect: <b>${BL.KINDS[O.error.kind]}</b>. `) + `${O.error.does} <b>How to avoid it:</b> ${O.error.avoid}`;
          }
        }
        box.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => {
          if (b.dataset.sp === 'new') { const O = BL.spotOptions(cur, TT.pick(BL.errorTypes[cur]).id); spot = { pid: cur, eid: O.error.id, eo: TT.shuffle(O.errors.map((_, i) => i)), ko: TT.shuffle(O.kinds.map((_, i) => i)) }; }
          else if (!spot.e || !spot.k) { const fb = box.querySelector('.bl-sfb'); fb.className = 'bl-sfb bad'; fb.textContent = 'Choose a mistake and an effect first.'; return; }
          else spot.checked = true;
          renderSpot();
        });
      };
      const open = id => {
        const P = PRACS.find(p => p.id === id); cur = id;
        el.querySelectorAll('#bl-pick [data-p]').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === id));
        $('bl-title').textContent = P.name;
        $('bl-svg').setAttribute('aria-label', P.name + ' apparatus on the bench');
        $('bl-card').innerHTML = `<p><b>Aim:</b> ${P.aim}</p><details><summary><b>Method</b></summary><ol class="steps">${P.method.map(m => `<li>${m}</li>`).join('')}</ol></details><p class="bl-safe"><b>Safety:</b> ${P.safety}</p><p><b>Variables and control:</b> ${P.control}</p>`;
        renderErr(); renderSpot(); start();
      };
      el.querySelectorAll('#bl-pick [data-p]').forEach(b => b.onclick = () => open(b.dataset.p));
      open('food');
    },
  };
  // Printable worksheet questions (worksheet.js): the challenge above as plain text.
  TT.qmakers.biolab = { make: lv => { const [q, a] = TT.bl.makeQ(TT.pick(TT.bl.QIDS), lv); return { q, a: a[0], choices: TT.shuffle(a) }; } };
})(globalThis.TT = globalThis.TT || {});
