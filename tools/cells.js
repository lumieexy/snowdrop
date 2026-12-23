(TT => {
  // Magnification = image size ÷ actual size, both in the same unit. Sizes converted to micrometres (1 mm = 1000 µm, 1 cm = 10 mm).
  TT.UM = { 'µm': 1, mm: 1000, cm: 10000, nm: 0.001 };
  TT.toUm = (v, u) => v * TT.UM[u];
  TT.magnification = (img, imgU, act, actU) => TT.toUm(img, imgU) / TT.toUm(act, actU);
  TT.actualSize = (img, imgU, mag, outU = 'µm') => TT.toUm(img, imgU) / mag / TT.UM[outU];
  TT.imageSize = (act, actU, mag, outU = 'mm') => TT.toUm(act, actU) * mag / TT.UM[outU];
  // Potato strip % mass change in sucrose solution c (mol/dm³). Isotonic point ≈ 0.3 mol/dm³ (model values, like a class experiment).
  TT.POTATO_ISO = 0.3;
  TT.osmosisChange = c => Math.max(-24, +(-35 * (c - TT.POTATO_ISO)).toFixed(1));
  // Visking tubing holding 0.5 mol/dm³ sucrose, placed in solution c outside.
  TT.viskingChange = c => +(30 * (0.5 - c)).toFixed(1);

  const ORG = {
    membrane: ['Cell membrane', 'A thin, partially permeable layer around the cytoplasm. It controls which substances enter and leave the cell.'],
    cytoplasm: ['Cytoplasm', 'Jelly-like fluid where most of the cell\'s chemical reactions take place. The organelles sit in it.'],
    nucleus: ['Nucleus', 'Contains the chromosomes (DNA). It controls the cell\'s activities and is needed for cell division.'],
    mito: ['Mitochondrion', 'Site of aerobic respiration, which releases energy for the cell. Very active cells (muscle, root hair, sperm) have many.'],
    rer: ['Rough endoplasmic reticulum', 'Folded membranes covered with ribosomes. Proteins are made here and transported through it.'],
    ser: ['Smooth endoplasmic reticulum', 'Folded membranes with no ribosomes. Makes fats (lipids) and steroids, and breaks down poisons.'],
    golgi: ['Golgi body', 'A stack of flattened sacs. It changes and packages proteins into vesicles, which carry them out of the cell (secretion).'],
    ribo: ['Ribosomes', 'Tiny dots where proteins are made. Some are free in the cytoplasm, some are on the rough ER.'],
    wall: ['Cell wall', 'Made of cellulose. Fully permeable. Gives the plant cell a fixed shape and stops it bursting when it takes in a lot of water.'],
    chloro: ['Chloroplast', 'Contains chlorophyll, which absorbs light energy for photosynthesis. Found in green parts of plants only.'],
    vacuole: ['Large central vacuole', 'Filled with cell sap (water, sugars, salts). When full it presses the cytoplasm against the wall, keeping the cell firm (turgid).'],
    haem: ['Haemoglobin', 'The red pigment that fills the cytoplasm. It combines with oxygen in the lungs (oxyhaemoglobin) and releases it in the tissues.'],
    nonuc: ['No nucleus', 'A red blood cell has no nucleus, so there is more room for haemoglobin to carry oxygen.'],
    bicon: ['Biconcave disc shape', 'Thin in the middle, thicker at the edge. Gives a large surface area to volume ratio, so oxygen diffuses in and out quickly. It is also flexible, so it squeezes through narrow capillaries.'],
    hair: ['Root hair', 'A long, thin extension of the cell. It greatly increases the surface area for absorbing water (by osmosis) and mineral ions (by active transport).'],
    sap: ['Vacuole with concentrated cell sap', 'The sap has a lower water potential than the soil water, so water moves into the root hair cell by osmosis.'],
    dendrite: ['Dendrites', 'Short branches that receive nerve impulses from other neurones.'],
    body: ['Cell body', 'Contains the nucleus and most of the cytoplasm and organelles.'],
    axon: ['Axon', 'A very long, thin fibre that carries the nerve impulse away from the cell body, over long distances (up to about 1 m).'],
    myelin: ['Myelin sheath', 'A fatty insulating layer around the axon. The impulse jumps between the gaps, so it travels much faster.'],
    terminal: ['Axon terminals', 'Ends of the axon that pass the impulse to the next neurone or to a muscle (an effector).']
  };
  const M = 'fill:#f6c8a8;stroke:#a0522d', P = 'fill:#d9f2c4;stroke:#3d7a1f';
  const mito = (x, y, r = 0) => `<g data-o="mito" transform="translate(${x},${y}) rotate(${r})"><ellipse rx="20" ry="9" style="fill:#f4a259;stroke:#8a4b12;stroke-width:2"/><path d="M-14 0 l5 -5 l5 9 l5 -9 l5 9 l5 -5" style="fill:none;stroke:#8a4b12;stroke-width:1.5"/></g>`;
  const chl = (x, y, r = 0) => `<g data-o="chloro" transform="translate(${x},${y}) rotate(${r})"><ellipse rx="17" ry="9" style="fill:#3fa34d;stroke:#1d5e27;stroke-width:2"/><path d="M-9 -3 h6 m3 0 h6 M-9 3 h6 m3 0 h6" style="stroke:#1d5e27;stroke-width:2"/></g>`;
  const nuc = (x, y, r) => `<g data-o="nucleus"><circle cx="${x}" cy="${y}" r="${r}" style="fill:#b39ddb;stroke:#4a2f86;stroke-width:3"/><circle cx="${x + 4}" cy="${y - 3}" r="${r / 3}" style="fill:#7e57c2"/></g>`;
  const er = (x, y, rough) => `<g data-o="${rough ? 'rer' : 'ser'}">${[0, 12, 24].map(d => `<path d="M${x} ${y + d} q15 -10 30 0 t30 0 t30 0" style="fill:none;stroke:${rough ? '#1565c0' : '#00897b'};stroke-width:5;stroke-linecap:round"/>`).join('')}${rough ? [0, 12, 24].map(d => [8, 30, 52, 74].map(k => `<circle cx="${x + k}" cy="${y + d - 6}" r="2.4" fill="#0d2a5c"/>`).join('')).join('') : ''}</g>`;
  const golgi = (x, y) => `<g data-o="golgi">${[0, 9, 18].map(d => `<path d="M${x} ${y + d} q30 -16 60 0" style="fill:none;stroke:#c2185b;stroke-width:5;stroke-linecap:round"/>`).join('')}<circle cx="${x + 70}" cy="${y + 4}" r="5" style="fill:#f48fb1;stroke:#c2185b"/></g>`;
  const ribos = pts => `<g data-o="ribo">${pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="#0d2a5c"/>`).join('')}</g>`;
  const CELLS = {
    animal: { name: 'Animal cell (cheek cell)', parts: ['membrane', 'cytoplasm', 'nucleus', 'mito', 'rer', 'ser', 'golgi', 'ribo'],
      note: 'Animal cells have no cell wall, no chloroplasts and only small, temporary vacuoles, so their shape can vary.',
      svg: `<ellipse data-o="cytoplasm" cx="200" cy="140" rx="175" ry="112" style="${M};stroke:none"/>${nuc(185, 130, 36)}${mito(80, 110, 20)}${mito(300, 190, -15)}${mito(110, 200, 60)}${er(240, 85, 1)}${er(235, 160, 0)}${golgi(70, 150)}${ribos([[150, 70], [270, 230], [320, 120], [200, 215], [60, 130]])}<ellipse data-o="membrane" cx="200" cy="140" rx="175" ry="112" style="fill:none;stroke:#a0522d;stroke-width:7;pointer-events:stroke"/>` },
    plant: { name: 'Plant cell (leaf cell)', parts: ['wall', 'membrane', 'cytoplasm', 'vacuole', 'nucleus', 'chloro', 'mito', 'rer'],
      note: 'Only plant cells have a cellulose cell wall, chloroplasts and a large central vacuole. Both plant and animal cells have a membrane, cytoplasm, nucleus, mitochondria, ER, Golgi and ribosomes.',
      svg: `<rect data-o="wall" x="15" y="15" width="370" height="250" rx="12" style="fill:#a8d08d;stroke:#3d7a1f;stroke-width:3"/><rect data-o="cytoplasm" x="29" y="29" width="342" height="222" rx="8" style="${P};stroke:none"/><rect data-o="vacuole" x="95" y="70" width="215" height="140" rx="40" style="fill:#e3f2fd;stroke:#5c8fbf;stroke-width:2.5"/>${nuc(330, 70, 26)}${chl(60, 60)}${chl(60, 140, 80)}${chl(60, 215, 20)}${chl(150, 45)}${chl(250, 45, -10)}${chl(150, 235)}${chl(260, 235, 10)}${chl(340, 150, 90)}${mito(345, 225, -30)}${er(140, 220, 1).replace(/q15 -10 30 0 t30 0 t30 0/g, 'q10 -6 20 0 t20 0')}<rect data-o="membrane" x="29" y="29" width="342" height="222" rx="8" style="fill:none;stroke:#2e5d17;stroke-width:5;pointer-events:stroke"/>` },
    rbc: { name: 'Red blood cell', parts: ['bicon', 'haem', 'nonuc', 'membrane'],
      note: 'Specialised to carry oxygen: no nucleus, full of haemoglobin, biconcave shape. About 7 µm across.',
      svg: `<circle data-o="haem" cx="130" cy="140" r="100" style="fill:#d32f2f"/><circle data-o="nonuc" cx="130" cy="140" r="45" style="fill:#ef7373"/><circle data-o="membrane" cx="130" cy="140" r="100" style="fill:none;stroke:#7f0000;stroke-width:6;pointer-events:stroke"/><text x="130" y="262" class="ce-l">seen from above</text>
        <path data-o="bicon" d="M260 140 C260 95 300 100 330 118 C350 128 360 128 380 118 C410 100 450 95 450 140 C450 185 410 180 380 162 C360 152 350 152 330 162 C300 180 260 185 260 140 Z" transform="translate(-55,0) scale(1.05,1)" style="fill:#d32f2f;stroke:#7f0000;stroke-width:3"/><text x="300" y="262" class="ce-l">seen from the side</text>` },
    roothair: { name: 'Root hair cell', parts: ['hair', 'wall', 'membrane', 'cytoplasm', 'sap', 'nucleus', 'mito'],
      note: 'No chloroplasts: it is underground with no light. Many mitochondria release energy for active transport of mineral ions.',
      svg: `<path data-o="wall" d="M20 150 V60 H150 V125 H380 Q395 140 380 155 H150 V240 H20 Z" style="fill:#e8d9b5;stroke:#7a5c1e;stroke-width:3"/><path data-o="cytoplasm" d="M30 150 V70 H140 V133 H376 Q384 140 376 147 H140 V230 H30 Z" style="fill:#f5ecd2;stroke:none"/><rect data-o="sap" x="45" y="90" width="80" height="120" rx="25" style="fill:#90caf9;stroke:#1e5fa0;stroke-width:2.5"/><g data-o="hair"><path d="M150 133 H376 Q384 140 376 147 H150" style="fill:none;stroke:#c48a14;stroke-width:4;stroke-dasharray:6 4"/><text x="270" y="118" class="ce-l">root hair</text></g>${nuc(118, 220, 8)}${mito(60, 222, 0).replace('rx="20" ry="9"', 'rx="12" ry="6"')}${mito(118, 78, 0).replace('rx="20" ry="9"', 'rx="12" ry="6"')}<path data-o="membrane" d="M30 150 V70 H140 V133 H376 Q384 140 376 147 H140 V230 H30 Z" style="fill:none;stroke:#7a5c1e;stroke-width:3;pointer-events:stroke"/><text x="270" y="200" class="ce-l">soil water →</text>` },
    palisade: { name: 'Palisade mesophyll cell', parts: ['chloro', 'wall', 'membrane', 'vacuole', 'nucleus', 'cytoplasm'],
      note: 'Tall, column shape packed tightly just under the upper surface of the leaf, so many cells catch the light. Has the most chloroplasts of any leaf cell for photosynthesis.',
      svg: `<rect data-o="wall" x="140" y="10" width="120" height="260" rx="20" style="fill:#a8d08d;stroke:#3d7a1f;stroke-width:3"/><rect data-o="cytoplasm" x="150" y="20" width="100" height="240" rx="14" style="${P};stroke:none"/><rect data-o="vacuole" x="172" y="50" width="56" height="180" rx="20" style="fill:#e3f2fd;stroke:#5c8fbf;stroke-width:2"/>${[35, 70, 105, 140, 175, 210, 245].map((y, i) => chl(i % 2 ? 160 : 162, y, 90) + chl(240, y + 10, 90)).join('')}${chl(200, 32)}${chl(200, 248)}<circle data-o="nucleus" cx="200" cy="140" r="14" style="fill:#b39ddb;stroke:#4a2f86;stroke-width:2"/><rect data-o="membrane" x="150" y="20" width="100" height="240" rx="14" style="fill:none;stroke:#2e5d17;stroke-width:4;pointer-events:stroke"/><text x="70" y="20" class="ce-l">light ↓</text>` },
    neurone: { name: 'Motor neurone', parts: ['dendrite', 'body', 'nucleus', 'axon', 'myelin', 'terminal'],
      note: 'A long axon carries impulses from the spinal cord to a muscle. The myelin sheath makes the impulse travel fast.',
      svg: `<g data-o="dendrite" style="stroke:#6a1b9a;stroke-width:4;fill:none;stroke-linecap:round"><path d="M70 140 L25 95 M45 115 L20 125 M70 140 L30 190 M45 165 L15 160 M75 120 L60 70 M65 95 L85 60 M80 160 L70 215"/></g><circle data-o="body" cx="85" cy="140" r="32" style="fill:#ce93d8;stroke:#6a1b9a;stroke-width:3"/><circle data-o="nucleus" cx="85" cy="140" r="12" style="fill:#7b1fa2"/><line data-o="axon" x1="117" y1="140" x2="345" y2="140" style="stroke:#6a1b9a;stroke-width:6"/>${[135, 185, 235, 285].map(x => `<rect data-o="myelin" x="${x}" y="129" width="40" height="22" rx="10" style="fill:#fff3c4;stroke:#b8860b;stroke-width:2"/>`).join('')}<g data-o="terminal" style="stroke:#6a1b9a;stroke-width:4;fill:#6a1b9a"><path d="M345 140 L380 105 M345 140 L385 140 M345 140 L380 175" fill="none"/><circle cx="380" cy="105" r="6"/><circle cx="385" cy="140" r="6"/><circle cx="380" cy="175" r="6"/></g><text x="230" y="190" class="ce-l">impulse →</text>` }
  };
  // Microscope specimens: actual size of one cell in µm.
  const SPEC = { onion: { name: 'Onion epidermis', w: 250, h: 60 }, cheek: { name: 'Cheek cells', w: 60, h: 60 } };

  // Challenge questions for each tab. Cell tab: {text, target} (click the part). Other tabs: {text, ans, tol?, accept?, good, bad}.
  // Level 2 (Medium) is the original question set, unchanged.
  const HARD = {
    membrane: 'Click the partially permeable layer that controls which substances enter and leave this cell.',
    cytoplasm: 'Click where most of this cell\'s chemical reactions, such as anaerobic respiration, take place.',
    nucleus: 'A drug damages the DNA of this cell so that it can no longer divide. Click the structure where the drug acts.',
    mito: 'This cell needs a lot of energy, for example for active transport. Click the organelle where aerobic respiration releases it.',
    rer: 'A gland cell making lots of enzymes is packed with this: folded membranes covered in ribosomes. Click it.',
    ser: 'Liver cells that break down poisons have a lot of this membrane system, which has no ribosomes. Click it.',
    golgi: 'Proteins from the rough ER are modified and packed into vesicles here before they leave the cell. Click it.',
    ribo: 'Click the tiny structures, some free in the cytoplasm, where amino acids are joined to make proteins.',
    wall: 'Placed in pure water, this cell swells but does not burst. Click the part that stops it bursting.',
    chloro: 'Click the organelle that this cell would NOT have if it came from a root deep underground.',
    vacuole: 'In a concentrated sugar solution this cell loses water by osmosis. Click the part that shrinks the most.',
    haem: 'Carbon monoxide binds to this more strongly than oxygen does, so less oxygen is carried. Click it.',
    nonuc: 'Click the feature that leaves more space inside this cell for carrying oxygen.',
    bicon: 'Click the feature that gives this cell a large surface area to volume ratio, so oxygen diffuses in and out quickly.',
    hair: 'Click the adaptation that increases the surface area for absorbing water and mineral salts.',
    sap: 'Click the part that gives this cell a lower water potential than the soil water, so water enters by osmosis.',
    dendrite: 'Click the short branches that pick up impulses from other neurones.',
    axon: 'Click the long fibre that carries impulses away from the cell body, towards a muscle.',
    myelin: 'In multiple sclerosis this fatty layer is damaged and impulses slow down. Click it.',
    terminal: 'Click where the impulse is passed on to a muscle (the effector).'
  };
  const cn = x => +(+x).toPrecision(12);
  TT.ceCheck = (v, q) => {
    v = String(v).trim().toLowerCase().replace(/−/g, '-');
    return typeof q.ans === 'number' ? Math.abs(parseFloat(v.replace(/[×x]/g, '')) - q.ans) <= (q.tol ?? 1e-6) : (q.accept || [q.ans]).some(a => v.startsWith(a));
  };
  TT.ceMakeQ = (lv = 2, tab = 'cell', cell = 'animal', rng = Math.random) => {
    const pick = a => a[Math.floor(rng() * a.length)], rint = (a, b) => a + Math.floor(rng() * (b - a + 1)), C = CELLS[cell], nm = C.name.toLowerCase();
    if (tab === 'cell') {
      if (lv === 1) { const p = pick(C.parts); return { text: `Find and click this part of the ${nm}: ${ORG[p][0]}.`, target: p }; }
      if (lv === 3) { const p = pick(C.parts.filter(x => HARD[x])); return { text: `${C.name}: ${HARD[p]}`, target: p }; }
      const p = pick(C.parts); return { text: `Click the part of the ${nm} that does this: “${ORG[p][1].split('. ')[0]}.”`, target: p };
    }
    const good = 'Correct, well done!';
    if (tab === 'mic') {
      if (lv === 1) {
        const act = pick([10, 20, 25, 50]), M = pick([10, 20, 50, 100]), img = act * M, w = `Magnification = image ÷ actual = ${img} ÷ ${act} = ${M}.`;
        if (rint(0, 1)) return { text: `A cell is ${act} µm long. Its image is ${img} µm long (both in µm). What is the magnification? (number only)`, ans: M, good: `${good} ${w}`, bad: `Not yet: the answer is ${M}. ${w}` };
        return { text: `An image of a cell is ${img} µm long at ×${M} (both sizes in µm). What is the actual length in µm?`, ans: act, good: `${good} Actual = image ÷ magnification = ${img} ÷ ${M} = ${act} µm.`, bad: `Not yet: the answer is ${act}. Actual = image ÷ magnification = ${img} ÷ ${M}.` };
      }
      if (lv === 3) {
        const kind = rint(0, 3); let text, ans, w;
        if (kind === 0) { const act = pick([12, 25, 40, 75, 120]), M = pick([200, 400, 800, 1500]); ans = cn(act * M / 1000); text = `A cell is ${act} µm long. How long, in mm, would it be in a drawing at ×${M}?`; w = `Image = actual × magnification = ${act} × ${M} = ${act * M} µm = ${ans} mm.`; }
        else if (kind === 1) { const act = pick([15, 24, 36, 45, 60]), M = pick([200, 250, 400, 500, 800]), cm = cn(act * M / 10000); ans = act; text = `A drawing of a cell is ${cm} cm long at ×${M}. What is the actual length of the cell in µm?`; w = `${cm} cm = ${cn(cm * 10000)} µm; ${cn(cm * 10000)} ÷ ${M} = ${act} µm.`; }
        else if (kind === 2) { const bar = pick([10, 20, 25, 40]), lab = pick([10, 20, 50]), r = pick([0.5, 1.5, 2, 2.5, 3]), img = cn(bar * r); ans = cn(lab * r); text = `A scale bar ${bar} mm long on a drawing represents ${lab} µm. A cell on the drawing is ${img} mm long. What is its actual length in µm?`; w = `Magnification = ${bar * 1000} ÷ ${lab} = ×${cn(bar * 1000 / lab)}, so actual = ${cn(img * 1000)} ÷ ${cn(bar * 1000 / lab)} = ${ans} µm.`; }
        else { const act = pick([0.5, 1, 1.5, 2, 2.5]), M = pick([10000, 20000, 25000, 40000]), mm = cn(act * M / 1000); ans = M; text = `A mitochondrion is ${act} µm long. In an electron micrograph it is ${mm} mm long. What is the magnification? (number only)`; w = `${mm} mm = ${cn(mm * 1000)} µm; ${cn(mm * 1000)} ÷ ${act} = ${M}.`; }
        return { text, ans, good: `${good} ${w}`, bad: `Not yet: the answer is ${ans}. ${w}` };
      }
      const act = pick([20, 25, 40, 50, 60, 80, 100, 120]), M = pick([100, 200, 250, 400, 500, 1000]), img = act * M / 1000;
      const bad = ans => `Not yet: the answer is ${ans}. Change mm to µm first (× 1000), then use magnification = image ÷ actual.`;
      if (rint(0, 1)) return { text: `A cell is ${act} µm long. Its image in a drawing is ${img} mm long. What is the magnification? (number only)`, ans: M, good, bad: bad(M) };
      return { text: `A drawing of a cell is ${img} mm long and the magnification is ×${M}. What is the actual length in µm?`, ans: act, good, bad: bad(act) };
    }
    const osmBad = ans => `Not yet: it will ${ans} mass. Compare the solution with 0.3 mol/dm³: water moves towards the more concentrated side.`;
    if (lv === 1) {
      const c = pick([0, 1.0]), ans = c < TT.POTATO_ISO ? 'gain' : 'lose';
      return { text: `Potato cells have the same water potential as about 0.3 mol/dm³ sucrose. A potato strip is put in ${c ? 'a very concentrated 1.0 mol/dm³ sucrose solution' : 'pure water'}. Will it gain or lose mass? (type gain or lose) Clue: water moves by osmosis towards the more concentrated solution.`, ans, good, bad: osmBad(ans) };
    }
    if (lv === 3) {
      const kind = rint(0, 2);
      if (kind === 0) { // no-change point from two results on a straight line
        const iso = pick([0.2, 0.25, 0.3, 0.35, 0.4]), k = pick([20, 30, 40]), c1 = pick([0, 0.1]), c2 = pick([0.6, 0.8]), y = c => Math.round(k * (iso - c) * 100) / 100, f = y => (y > 0 ? '+' : '−') + Math.abs(y) + '%';
        const w = `The mass falls by ${cn(y(c1) - y(c2))}% over ${cn(c2 - c1)} mol/dm³, i.e. ${k}% per mol/dm³. From ${f(y(c1))} at ${c1}, it reaches 0 after ${cn(y(c1) / k)} more, at ${iso} mol/dm³.`;
        return { text: `Some potato cells changed mass by ${f(y(c1))} in ${c1} mol/dm³ sucrose and by ${f(y(c2))} in ${c2} mol/dm³. Assuming a straight-line graph, at what sucrose concentration (mol/dm³) would the mass not change?`, ans: iso, tol: 0.006, good: `${good} ${w}`, bad: `Not yet: the answer is ${iso} mol/dm³. ${w}`, c1, c2, y1: y(c1), y2: y(c2) };
      }
      if (kind === 1) { // percentage change in mass
        const m0 = pick([2.0, 2.4, 3.2, 4.0]), p = pick([-15, -12.5, -10, -5, 5, 10, 12.5, 20]), m1 = cn(m0 * (1 + p / 100)), ans = cn((m1 - m0) / m0 * 100);
        const w = `% change = (final − initial) ÷ initial × 100 = (${m1.toFixed(2)} − ${m0.toFixed(2)}) ÷ ${m0.toFixed(2)} × 100 = ${ans}%.`;
        return { text: `A potato strip had a mass of ${m0.toFixed(2)} g. After 30 minutes in sucrose solution its mass was ${m1.toFixed(2)} g. What is the percentage change in mass? (use a minus sign for a loss)`, ans, tol: 0.06, good: `${good} ${w}`, bad: `Not yet: the answer is ${ans}%. ${w}` };
      }
      const S = pick([
        ['Onion epidermis cells are placed in pure water for 30 minutes. Will the cells become turgid or plasmolysed?', 'turgid', ['turgid'], 'Water enters by osmosis; the vacuole swells and presses the cytoplasm against the cell wall, which stops the cell bursting.'],
        ['Onion epidermis cells are placed in 1.0 mol/dm³ sucrose solution for 30 minutes. Will the cells become turgid or plasmolysed?', 'plasmolysed', ['plasmoly'], 'Water leaves by osmosis; the vacuole shrinks and the cytoplasm pulls away from the cell wall.'],
        ['Red blood cells are placed in distilled water. Will they burst or shrink?', 'burst', ['burst', 'lys'], 'Water enters by osmosis and there is no cell wall to resist the pressure, so the cells burst.'],
        ['Red blood cells are placed in a concentrated salt solution. Will they burst or shrink?', 'shrink', ['shrink', 'shrivel', 'crenat'], 'Water leaves by osmosis, so the cells shrink and become crinkled (crenated).']
      ]);
      return { text: `${S[0]} (type one word)`, ans: S[1], accept: S[2], good: `${good} ${S[3]}`, bad: `Not yet: they will be ${S[1]}. ${S[3]}` };
    }
    const c = pick([0, 0.1, 0.2, 0.4, 0.5, 0.6, 0.8, 1.0]), ans = c < TT.POTATO_ISO ? 'gain' : 'lose';
    return { text: `Potato cells have the same water potential as about 0.3 mol/dm³ sucrose. Will a potato strip in ${c.toFixed(1)} mol/dm³ sucrose gain or lose mass? (type gain or lose)`, ans, good, bad: osmBad(ans) };
  };

  // Size and surface area. Sides in µm (slider in units of 10 µm). Sheet: same volume, a quarter of the height, so length and width are twice as big.
  // Cut: n cuts per side give n³ cubes of side ÷ n. Dye moves the same distance x in from every surface; the share reached is the volume outside the uncoloured core.
  const cR = (x, d = 0) => Math.round(x * 10 ** d) / 10 ** d;
  TT.cellSA = (shape, s, n) => {
    const a = s * 10;
    if (shape === 'sheet') return { dims: [2 * a, 2 * a, a / 4], sa: cR(10 * a * a), vol: cR(a * a * a), n: 1 };
    if (shape === 'cut') { const b = a / n; return { dims: [b, b, b], sa: cR(6 * n * a * a), vol: cR(a * a * a), n, b }; }
    return { dims: [a, a, a], sa: cR(6 * a * a), vol: cR(a * a * a), n: 1 };
  };
  TT.cellReached = (dims, x) => { const core = dims.reduce((p, d) => p * Math.max(0, d - 2 * x), 1), all = dims.reduce((p, d) => p * d, 1); return cR(100 * (1 - core / all), 1); };
  const SA_HTML = `
    <div class="seg" role="group" aria-label="Shape" id="cl-sa-shape"><button data-shape="cube" aria-pressed="true">Cube</button><button data-shape="sheet" aria-pressed="false">Flat sheet</button><button data-shape="cut" aria-pressed="false">Cut into small cubes</button></div>
    <div class="split"><div>
      ${TT.slide('cl-sa-s', 'Side (units of 10 µm)', 1, 10, 1, 5)}
      ${TT.slide('cl-sa-n', 'Cuts per side (for Cut into small cubes)', 1, 5, 1, 2)}
      <div class="row"><button type="button" id="cl-sa-dye">Start dye</button></div>
    </div><div>
      <svg id="cl-sa-slice" viewBox="0 0 320 200" role="img" aria-label="Slice of the cell with dye" style="width:100%;max-width:340px"></svg>
      <ul class="facts" id="cl-sa-facts"></ul>
      <p class="note">Dye distances are the same from every surface. Simple model.</p>
    </div></div>`;
  const saMount = sec => {
    const $ = id => sec.querySelector('#' + id), v = id => +$(id).value;
    let shape = 'cube', x = 0, run = 0;
    const draw = () => {
      const s = v('cl-sa-s'), n = v('cl-sa-n'), C = TT.cellSA(shape, s, n), a = s * 10;
      TT.setOut(sec, 'cl-sa-s', a + ' µm'); TT.setOut(sec, 'cl-sa-n', n + ' per side');
      const reached = TT.cellReached(C.dims, x), A = C.dims[0], B = C.dims[1], H = C.dims[2];
      // Slice: the first two dimensions, scaled to fit; cut shapes show every small square.
      const k = shape === 'sheet' ? Math.min(300 / (2 * a), 150 / (a / 4)) : 150 / a; // 150 keeps the grid clear of the label below
      const sq = (ox, oy, w, h) => {
        const iw = Math.max(0, w - 2 * x * k), ih = Math.max(0, h - 2 * x * k);
        return `<rect x="${ox.toFixed(1)}" y="${oy.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="#e8a0b4" stroke="#14161f" stroke-width="2"/>` +
          (iw > 0 && ih > 0 ? `<rect x="${(ox + x * k).toFixed(1)}" y="${(oy + x * k).toFixed(1)}" width="${iw.toFixed(1)}" height="${ih.toFixed(1)}" fill="#fff6e0" stroke="none"/>` : '');
      };
      let svg = '';
      if (shape === 'sheet') { const w = A * k, h = H * k, ox = (320 - w) / 2, oy = (200 - h) / 2; svg = sq(ox, oy, w, h); }
      else { const cell = (shape === 'cut' ? C.b : a) * k, m = C.n, ox = (320 - a * k) / 2, oy = (200 - a * k) / 2;
        for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) svg += sq(ox + i * cell, oy + j * cell, cell, cell); }
      $('cl-sa-slice').innerHTML = svg + `<text x="160" y="196" text-anchor="middle" font-size="13" font-weight="700">dye reached ${reached}% · ${x.toFixed(1)} µm in from each surface</text>`;
      $('cl-sa-facts').innerHTML = [
        shape === 'sheet' ? `Length and width = 2 × side = <span data-num>${2 * a} µm</span>, height = side ÷ 4 = <span data-num>${a / 4} µm</span>`
          : shape === 'cut' ? `Each small cube's side = side ÷ n = <span data-num>${a} ÷ ${n} = ${C.b} µm</span>, and there are <span data-num>${n}³ = ${n ** 3}</span> of them`
          : `Side = <span data-num>${a} µm</span>`,
        shape === 'sheet' ? `Surface area = 2(LW + LH + WH) = <span data-num><b>${C.sa} µm²</b></span>`
          : shape === 'cut' ? `Surface area = n³ × 6 × (side ÷ n)² = <span data-num><b>${C.sa} µm²</b></span>`
          : `Surface area = 6 × side² = <span data-num>6 × ${a}² = <b>${C.sa} µm²</b></span>`,
        `Volume = <span data-num><b>${C.vol} µm³</b></span> (the same for every shape)`,
        `Surface area ÷ volume = <span data-num>${cR(C.sa / C.vol, 3)} per µm</span>`,
        `Dye reached <span data-num><b>${reached}%</b></span> of the cell (the volume outside the uncoloured core)`
      ].map(x => `<li>${x}</li>`).join('');
    };
    const dye = () => {
      const C = TT.cellSA(shape, v('cl-sa-s'), v('cl-sa-n')), xmax = Math.min(...C.dims) / 2, id = ++run, t0 = performance.now();
      if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { x = xmax; draw(); return; }
      const step = now => { if (id !== run) return; const k = Math.min(1, (now - t0) / 6000); x = xmax * k; draw(); if (k < 1) requestAnimationFrame(step); };
      x = 0; requestAnimationFrame(step);
    };
    sec.querySelectorAll('[data-shape]').forEach(b => b.onclick = () => {
      shape = b.dataset.shape; run++; x = 0;
      sec.querySelectorAll('[data-shape]').forEach(q => q.setAttribute('aria-pressed', String(q === b))); draw();
    });
    $('cl-sa-dye').onclick = dye;
    sec.addEventListener('input', () => { run++; x = 0; draw(); }); sec.addEventListener('change', () => { run++; x = 0; draw(); });
    draw();
  };

  TT.tools.cells = {
    name: 'Cells lab', subject: 'Biology', level: 'Sec 1–4', blurb: 'Click the parts of plant, animal and specialised cells, use a microscope and magnification calculator, and see osmosis in potato strips.',
    mount(el) {
      const s = { tab: 'cell', cell: 'animal', sel: 'nucleus', obj: 10, spec: 'onion', find: 'mag', c: 0.6, mode: 'potato' };
      el.classList.add('ce-root');
      el.innerHTML = `<style>
        .ce-root [hidden]{display:none!important}
        .ce-svg{width:100%;background:#fdfcf8;border:2px solid var(--line);border-radius:14px}
        .ce-svg [data-o]{cursor:pointer}.ce-svg .ce-sel{filter:drop-shadow(0 0 3px #e4002b) drop-shadow(0 0 3px #e4002b)}
        .ce-l{font:700 13px Nunito,sans-serif;fill:#14161f;text-anchor:middle}
        .ce-in{width:7em}
      </style>
      <div class="seg" role="group" aria-label="Section">${[['cell', 'Cells and organelles'], ['mic', 'Microscope and magnification'], ['osm', 'Osmosis']].map(([k, t]) => `<button data-t="${k}">${t}</button>`).join('')}</div>
      <div id="ce-cell" class="split" style="margin-top:12px">
        <div><div class="chips row">${Object.entries(CELLS).map(([k, c]) => `<button class="chip" data-c="${k}">${c.name.replace(/ \(.*/, '')}</button>`).join('')}</div>
          <svg id="ce-svg" class="ce-svg" viewBox="0 0 400 280" role="img"></svg>
          <div class="chips row" id="ce-parts" aria-label="Parts of the cell"></div></div>
        <div><h3 id="ce-name"></h3><p class="big" id="ce-on" style="font-size:clamp(20px,2.6vw,28px)"></p><p id="ce-fn"></p><p class="note" id="ce-note"></p></div>
      </div>
      <div id="ce-mic" class="split" style="margin-top:12px">
        <div>
          <svg id="ce-mv" class="ce-svg" viewBox="0 0 300 300" role="img" aria-label="View down the microscope" style="background:#111;max-width:420px"></svg>
          <div class="row"><span>Objective lens</span><div class="seg" id="ce-obj">${[4, 10, 40].map(o => `<button data-o="${o}">×${o}</button>`).join('')}</div><span>Eyepiece ×10</span></div>
          <div class="row"><label for="ce-spec">Slide</label><select id="ce-spec">${Object.entries(SPEC).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('')}</select></div>
          <ul class="facts" id="ce-mf"></ul>
        </div>
        <div><b>Magnification calculator</b>
          <p class="mono">magnification = image size ÷ actual size</p>
          <div class="row"><label for="ce-find">Find the</label><select id="ce-find"><option value="mag">magnification</option><option value="act">actual size</option><option value="img">image size</option></select></div>
          <div class="row" id="ce-ri"><label>Image size <input type="number" id="ce-img" class="ce-in" value="30" min="0" step="any"></label><select id="ce-imgU" aria-label="Image size unit"><option>mm</option><option>cm</option><option>µm</option></select></div>
          <div class="row" id="ce-ra"><label>Actual size <input type="number" id="ce-act" class="ce-in" value="60" min="0" step="any"></label><select id="ce-actU" aria-label="Actual size unit"><option>µm</option><option>mm</option><option>nm</option></select></div>
          <div class="row" id="ce-rm"><label>Magnification × <input type="number" id="ce-mag" class="ce-in" value="400" min="0" step="any"></label></div>
          <ol class="steps" id="ce-steps"></ol>
          <p class="note">Units: 1 cm = 10 mm, 1 mm = 1000 µm, 1 µm = 1000 nm. Always change both sizes to the SAME unit before dividing. Magnification has no unit: write ×500.</p>
        </div>
      </div>
      <div id="ce-osm" class="split" style="margin-top:12px">
        <div>
          <div class="seg" id="ce-mode"><button data-m="potato">Potato strips</button><button data-m="visking">Visking tubing</button></div>
          <svg id="ce-os" class="ce-svg" viewBox="0 0 400 220" role="img" aria-label="Osmosis experiment"></svg>
          <label for="ce-c">Sucrose solution outside: <b id="ce-cv"></b> mol/dm³</label><input type="range" id="ce-c" min="0" max="1" step="0.1">
          <svg id="ce-og" class="ce-svg" viewBox="0 0 400 230" role="img" aria-label="Graph of percentage mass change against concentration"></svg>
        </div>
        <div><p class="big" id="ce-ob"></p><ul class="facts" id="ce-of"></ul><p id="ce-oe"></p>
          <p class="note">Osmosis is the diffusion of water molecules from a region of higher water potential (dilute solution) to a region of lower water potential (concentrated solution) through a partially permeable membrane. Diffusion in general is the net movement of particles from where they are more concentrated to where they are less concentrated, down a concentration gradient.</p></div>
      </div>
      <div class="card"><b>Challenge</b><p id="ce-q"></p>
        <div class="row" id="ce-qa"><input id="ce-a" aria-label="Your answer"><button class="pri" id="ce-chk">Check</button></div>
        <div class="row"><button id="ce-new">New challenge</button>${TT.levelSel('ce')}</div><p id="ce-r" aria-live="polite"></p></div>`;
      const $ = id => el.querySelector('#' + id), nice = x => +(+x).toPrecision(4);
      const tabs = () => { ['cell', 'mic', 'osm'].forEach(k => { $('ce-' + k).hidden = s.tab !== k; }); el.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === s.tab)); newQ(); };
      el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { s.tab = b.dataset.t; tabs(); });

      // ---- Cells ----
      let target = null;
      const cell = () => {
        const c = CELLS[s.cell];
        if (!c.parts.includes(s.sel)) s.sel = c.parts.includes('nucleus') ? 'nucleus' : c.parts[0];
        $('ce-svg').innerHTML = c.svg; $('ce-svg').setAttribute('aria-label', c.name + ' diagram. Click a part.');
        $('ce-svg').querySelectorAll('[data-o]').forEach(g => g.classList.toggle('ce-sel', g.dataset.o === s.sel));
        $('ce-parts').innerHTML = c.parts.map(p => `<button class="chip" data-p="${p}" aria-pressed="${p === s.sel}">${ORG[p][0]}</button>`).join('');
        el.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === s.cell));
        $('ce-name').textContent = c.name; $('ce-on').textContent = ORG[s.sel][0]; $('ce-fn').textContent = ORG[s.sel][1]; $('ce-note').textContent = c.note;
      };
      const pick = p => {
        s.sel = p; cell();
        if (target && s.tab === 'cell') { const ok = p === target; $('ce-r').textContent = ok ? `Correct: that is the ${ORG[p][0].toLowerCase()}.` : `That is the ${ORG[p][0].toLowerCase()}. Try again.`; $('ce-r').className = ok ? 'ok' : 'bad'; if (ok) target = null; }
      };
      $('ce-svg').onclick = e => { const g = e.target.closest('[data-o]'); if (g) pick(g.dataset.o); };
      $('ce-parts').onclick = e => { const b = e.target.closest('[data-p]'); if (b) pick(b.dataset.p); };
      el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { s.cell = b.dataset.c; target = null; cell(); if (s.tab === 'cell') newQ(); });

      // ---- Microscope ----
      const mic = () => {
        const M = s.obj * 10, fov = 18000 / s.obj; // field of view in µm: field number 18 mm ÷ objective (4.5 mm with ×4)
        const sp = SPEC[s.spec], px = 280 / fov; // pixels per µm inside the 280 px circle
        let g = `<defs><clipPath id="ce-clip"><circle cx="150" cy="150" r="140"/></clipPath></defs><circle cx="150" cy="150" r="140" fill="#f4efe0"/><g clip-path="url(#ce-clip)">`;
        const w = sp.w * px, h = sp.h * px;
        if (s.spec === 'onion') for (let y = -1; y * h < 300; y++) for (let x = -1; x * w < 300; x++) { const ox = (y % 2) * w / 2; g += `<rect x="${10 + x * w + ox}" y="${10 + y * h}" width="${w}" height="${h}" style="fill:#f8ecc4;stroke:#9a7b2f;stroke-width:${Math.max(.5, Math.min(3, px * 2))}"/>${px > .3 ? `<circle cx="${10 + x * w + ox + w * .3}" cy="${10 + y * h + h / 2}" r="${12 * px}" fill="#a3874a"/>` : ''}`; }
        else for (let i = 0; i < 40; i++) { const cx = 150 + Math.cos(i * 2.4) * i * 30 * px, cy = 150 + Math.sin(i * 2.4) * i * 30 * px; g += `<path d="M${cx - w / 2} ${cy} q${w / 4} ${-h / 1.8} ${w / 2} ${-h / 2} t${w / 2} ${h / 2} t${-w / 2} ${h / 2} t${-w / 2} ${-h / 2}Z" style="fill:#e7c1d3;stroke:#8e4466;stroke-width:1.5"/><circle cx="${cx}" cy="${cy}" r="${5 * px}" fill="#6a2c4a"/>`; }
        g += `</g><circle cx="150" cy="150" r="140" fill="none" stroke="#000" stroke-width="6"/>`;
        $('ce-mv').innerHTML = g;
        el.querySelectorAll('#ce-obj button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.o === s.obj));
        $('ce-mf').innerHTML = `<li>Total magnification = eyepiece × objective = 10 × ${s.obj} = <b>×<span data-num>${M}</span></b></li><li>Field of view about <span data-num>${nice(fov / 1000)}</span> mm across: higher magnification shows a smaller area in more detail.</li><li>One ${s.spec === 'onion' ? 'onion cell is about 250 µm' : 'cheek cell is about 60 µm'} long. At ×${M} its image would be <span data-num>${nice(TT.imageSize(sp.w, 'µm', M, 'mm'))}</span> mm long (actual × magnification).</li><li>${s.spec === 'onion' ? 'Onion cells are stained with iodine: you see the cell walls and nuclei, but no chloroplasts (the bulb grows underground).' : 'Cheek cells are stained with methylene blue: you see the nucleus and membrane, but no cell wall.'}</li>`;
      };
      el.querySelectorAll('#ce-obj button').forEach(b => b.onclick = () => { s.obj = +b.dataset.o; mic(); });
      $('ce-spec').onchange = e => { s.spec = e.target.value; mic(); };
      const calc = () => {
        const f = $('ce-find').value, img = +$('ce-img').value, iu = $('ce-imgU').value, act = +$('ce-act').value, au = $('ce-actU').value, mag = +$('ce-mag').value;
        $('ce-ri').hidden = f === 'img'; $('ce-ra').hidden = f === 'act'; $('ce-rm').hidden = f === 'mag';
        let st;
        if (f === 'mag') st = act > 0 ? [`Change both sizes to µm: image = ${img} ${iu} = ${nice(TT.toUm(img, iu))} µm; actual = ${act} ${au} = ${nice(TT.toUm(act, au))} µm.`, `Magnification = image ÷ actual = ${nice(TT.toUm(img, iu))} ÷ ${nice(TT.toUm(act, au))}`, `<b>= ×${nice(TT.magnification(img, iu, act, au))}</b>`] : ['Enter an actual size above 0.'];
        else if (f === 'act') st = mag > 0 ? ['Rearrange: actual size = image size ÷ magnification.', `Image = ${img} ${iu} = ${nice(TT.toUm(img, iu))} µm`, `Actual = ${nice(TT.toUm(img, iu))} ÷ ${mag} = <b>${nice(TT.actualSize(img, iu, mag))} µm</b> (= ${nice(TT.actualSize(img, iu, mag, 'mm'))} mm)`] : ['Enter a magnification above 0.'];
        else st = ['Rearrange: image size = actual size × magnification.', `Actual = ${act} ${au} = ${nice(TT.toUm(act, au))} µm`, `Image = ${nice(TT.toUm(act, au))} × ${mag} = ${nice(TT.toUm(act, au) * mag)} µm = <b>${nice(TT.imageSize(act, au, mag))} mm</b>`];
        $('ce-steps').innerHTML = st.map(x => `<li>${x}</li>`).join('');
      };
      ['ce-find', 'ce-img', 'ce-imgU', 'ce-act', 'ce-actU', 'ce-mag'].forEach(id => $(id).oninput = calc);

      // ---- Osmosis ----
      const osm = () => {
        const c = s.c, pot = s.mode === 'potato', pc = pot ? TT.osmosisChange(c) : TT.viskingChange(c), m0 = pot ? 5 : 10, m1 = m0 * (1 + pc / 100);
        $('ce-cv').textContent = c.toFixed(1); $('ce-c').value = c;
        el.querySelectorAll('#ce-mode button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === s.mode));
        const dir = pc > 0.4 ? 'in' : pc < -0.4 ? 'out' : 'none', blue = `rgba(30,120,220,${0.15 + c * 0.5})`;
        let g = `<rect x="60" y="40" width="280" height="170" rx="10" style="fill:${blue};stroke:#555;stroke-width:3"/><text x="200" y="30" class="ce-l">${c.toFixed(1)} mol/dm³ sucrose solution</text>`;
        if (pot) { const L = 180 * (1 + pc / 200), droop = dir === 'out' ? 18 : 0; g += `<path d="M${200 - L / 2} 120 Q200 ${120 + droop * 2} ${200 + L / 2} 120 v22 Q200 ${142 + droop * 2} ${200 - L / 2} 142 Z" style="fill:#f3e3a1;stroke:#a68a2c;stroke-width:3"/><text x="200" y="185" class="ce-l">${dir === 'in' ? 'longer, firm (turgid)' : dir === 'out' ? 'shorter, soft and bendy (flaccid)' : 'about the same'}</text>`; }
        else { const r = 1 + pc / 100; g += `<path d="M180 40 V70" style="stroke:#555;stroke-width:3"/><ellipse cx="200" cy="130" rx="${50 * r}" ry="${60 * r}" style="fill:rgba(30,120,220,.4);stroke:#6d4c41;stroke-width:3;stroke-dasharray:5 3"/><text x="200" y="135" class="ce-l">0.5 inside</text>`; }
        const ar = (x, y, right) => `<path d="M${x} ${y} h${right ? 30 : -30} m0 0 l${right ? -8 : 8} -6 m${right ? 8 : -8} 6 l${right ? -8 : 8} 6" style="stroke:#0b4f9c;stroke-width:3;fill:none"/>`;
        if (dir !== 'none') g += ar(pot ? 100 : 120, 100, dir === 'in') + ar(pot ? 270 : 250, 160, dir === 'out') + `<text x="200" y="205" class="ce-l">water moves ${dir === 'in' ? 'IN' : 'OUT'}</text>`;
        $('ce-os').innerHTML = g;
        // Graph of % change against concentration.
        const X = v => 50 + v * 330, Y = p => 115 - p * 3.5, f = pot ? TT.osmosisChange : TT.viskingChange, iso = pot ? TT.POTATO_ISO : 0.5;
        let gr = `<line x1="50" y1="${Y(0)}" x2="385" y2="${Y(0)}" stroke="#555"/><line x1="50" y1="10" x2="50" y2="215" stroke="#555"/><text x="22" y="${Y(0) + 4}" class="ce-l">0</text><text x="30" y="14" class="ce-l">+%</text><text x="30" y="214" class="ce-l">−%</text>`;
        for (let k = 0; k <= 10; k += 2) gr += `<text x="${X(k / 10)}" y="${Y(0) + 16}" class="ce-l" style="font-size:11px">${(k / 10).toFixed(1)}</text>`;
        gr += `<polyline points="${[...Array(11).keys()].map(k => `${X(k / 10)},${Y(f(k / 10))}`).join(' ')}" style="fill:none;stroke:#2f54eb;stroke-width:2.5"/>`;
        gr += [...Array(11).keys()].map(k => `<circle cx="${X(k / 10)}" cy="${Y(f(k / 10))}" r="${Math.abs(k / 10 - c) < 1e-9 ? 8 : 4}" fill="${Math.abs(k / 10 - c) < 1e-9 ? '#e4002b' : '#2f54eb'}"/>`).join('');
        gr += `<line x1="${X(iso)}" y1="${Y(0) - 40}" x2="${X(iso)}" y2="${Y(0)}" stroke="#0a8754" stroke-dasharray="4 3"/><text data-num x="${X(iso)}" y="${Y(0) - 46}" class="ce-l" style="fill:#0a8754">no change at ${iso} mol/dm³</text><text x="215" y="226" class="ce-l">concentration of sucrose outside (mol/dm³)</text>`;
        $('ce-og').innerHTML = gr;
        $('ce-ob').innerHTML = `<span class="${pc > 0 ? 'ok' : pc < 0 ? 'bad' : ''}"><span data-num>${pc > 0 ? '+' : ''}${pc}%</span> mass</span>`;
        $('ce-of').innerHTML = `<li>Mass before: <span data-num>${m0.toFixed(2)}</span> g</li><li>Mass after 30 min: <span data-num>${m1.toFixed(2)}</span> g</li><li>% change = (after − before) ÷ before × 100 = (<span data-num>${m1.toFixed(2)} − ${m0.toFixed(2)}</span>) ÷ <span data-num>${m0.toFixed(2)}</span> × 100 = <span data-num>${pc}%</span></li>`;
        const inside = pot ? 'the potato cells' : 'the tubing';
        $('ce-oe').textContent = dir === 'in' ? `The solution outside is more dilute than ${inside} (higher water potential outside), so water enters ${inside} by osmosis and the mass goes up.${pot ? ' The cells become turgid: the full vacuoles push against the cell walls.' : ''}`
          : dir === 'out' ? `The solution outside is more concentrated than ${inside} (lower water potential outside), so water leaves ${inside} by osmosis and the mass goes down.${pot ? ' The cells become flaccid; in very strong solutions the membrane pulls away from the wall (plasmolysis).' : ''}`
            : `The solution outside has the same water potential as ${inside}, so there is no NET movement of water: water molecules move in and out at the same rate. Where the graph crosses 0 tells you the concentration of ${inside}.`;
      };
      $('ce-c').oninput = e => { s.c = +e.target.value; osm(); };
      el.querySelectorAll('#ce-mode button').forEach(b => b.onclick = () => { s.mode = b.dataset.m; osm(); });

      // ---- Challenge (depends on the section) ----
      let q = null;
      const newQ = () => {
        $('ce-r').textContent = ''; $('ce-a').value = ''; target = null;
        q = TT.ceMakeQ(TT.level('ce'), s.tab, s.cell); target = q.target || null;
        $('ce-qa').hidden = s.tab === 'cell'; $('ce-q').textContent = q.text;
      };
      $('ce-new').onclick = newQ; $('ce-lvl').onchange = newQ;
      $('ce-chk').onclick = () => {
        if (!q || q.ans == null) return;
        const ok = TT.ceCheck($('ce-a').value, q);
        $('ce-r').textContent = ok ? q.good : q.bad;
        $('ce-r').className = ok ? 'ok' : 'bad';
      };
      cell(); mic(); calc(); osm(); tabs();
      TT.parts(el, [{ key: 'old', label: 'Cells lab' }, { key: 'sa', label: 'Size and surface area', html: SA_HTML, mount: saMount }]);
    }
  };
  // Printable worksheet questions (worksheet.js): the challenge above as plain text.
  TT.qmakers.cells = { make: lv => {
    for (let i = 0; i < 20; i++) {
      const tab = TT.pick(['cell', 'mic', 'osm']), Q = TT.ceMakeQ(lv, tab, TT.pick(Object.keys(CELLS)));
      if (tab === 'cell') { if (lv === 1 || !ORG[Q.target]) continue; return { q: Q.text.replace(/Click/g, 'Name').replace(/click/g, 'name'), a: ORG[Q.target][0] }; }
      const w = Q.good.replace(/^Correct, well done!\s*/, '');
      return { q: Q.text.replace(/\(type /g, '(write '), a: String(Q.ans) + (w ? ' — ' + w : '') };
    }
    return null; } };
})(globalThis.TT = globalThis.TT || {});
