(TT => {
  // ===== Pure logic (TT.vs), tested by checks/vsepr.js =====
  const vs = TT.vs = TT.vs || {};
  const SUB = s => String(s).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);

  // [bond pairs, lone pairs] → shape. Bond pairs = bonded atoms (a double bond is one region). sym: dipoles cancel if all outer atoms match.
  vs.shapes = {
    '2,0': { name: 'linear', angle: '180°', sym: true }, '3,0': { name: 'trigonal planar', angle: '120°', sym: true },
    '2,1': { name: 'bent', angle: 'slightly less than 120°', sym: false }, '4,0': { name: 'tetrahedral', angle: '109.5°', sym: true },
    '3,1': { name: 'trigonal pyramidal', angle: 'about 107°', sym: false }, '2,2': { name: 'bent', angle: 'about 104.5°', sym: false },
    '5,0': { name: 'trigonal bipyramidal', angle: '90° and 120°', sym: true }, '4,1': { name: 'see-saw', angle: 'slightly less than 90° and 120°', sym: false },
    '3,2': { name: 'T-shaped', angle: 'slightly less than 90°', sym: false }, '2,3': { name: 'linear', angle: '180°', sym: true },
    '6,0': { name: 'octahedral', angle: '90°', sym: true }, '5,1': { name: 'square pyramidal', angle: 'slightly less than 90°', sym: false },
    '4,2': { name: 'square planar', angle: '90°', sym: true },
  };
  vs.electronGeom = { 2: 'linear', 3: 'trigonal planar', 4: 'tetrahedral', 5: 'trigonal bipyramidal', 6: 'octahedral' };
  vs.shape = (bp, lp) => {
    const s = vs.shapes[`${bp},${lp}`];
    return s ? { ...s, regions: bp + lp, geom: vs.electronGeom[bp + lp] } : { error: `${bp} bond pair${bp === 1 ? '' : 's'} and ${lp} lone pair${lp === 1 ? '' : 's'} is not a shape covered at A-level. Try 2 to 6 regions with at least 2 bond pairs.` };
  };

  vs.EN = { H: 2.20, Be: 1.57, B: 2.04, C: 2.55, N: 3.04, O: 3.44, F: 3.98, P: 2.19, S: 2.58, Cl: 3.16, Br: 2.96, I: 2.66, Xe: 2.60 }; // Pauling
  vs.COL = { H: '#f8f9fa', Be: '#c0a060', B: '#f783ac', C: '#495057', N: '#4dabf7', O: '#fa5252', F: '#b2f2bb', P: '#ff922b', S: '#fcc419', Cl: '#51cf66', Br: '#a61e4d', I: '#9c36b5', Xe: '#66d9e8' };
  // central atom, its valence electrons, charge placed on the central atom, outer atoms as [atom, bond order], overall charge, a measured angle if well known.
  vs.molecules = {
    CH4: ['C', 4, 0, [['H', 1], ['H', 1], ['H', 1], ['H', 1]], 0], NH3: ['N', 5, 0, [['H', 1], ['H', 1], ['H', 1]], 0, '107°'],
    H2O: ['O', 6, 0, [['H', 1], ['H', 1]], 0, '104.5°'], BF3: ['B', 3, 0, [['F', 1], ['F', 1], ['F', 1]], 0], CO2: ['C', 4, 0, [['O', 2], ['O', 2]], 0],
    PCl5: ['P', 5, 0, [['Cl', 1], ['Cl', 1], ['Cl', 1], ['Cl', 1], ['Cl', 1]], 0], SF6: ['S', 6, 0, Array(6).fill(['F', 1]), 0],
    XeF4: ['Xe', 8, 0, Array(4).fill(['F', 1]), 0], ClF3: ['Cl', 7, 0, Array(3).fill(['F', 1]), 0, 'about 87.5°'],
    'NH4+': ['N', 5, 1, Array(4).fill(['H', 1]), 1], 'I3-': ['I', 7, -1, [['I', 1], ['I', 1]], -1], 'SO4^2-': ['S', 6, 0, [['O', 2], ['O', 2], ['O', 1], ['O', 1]], -2],
    SO2: ['S', 6, 0, [['O', 2], ['O', 2]], 0, 'about 119°'], SF4: ['S', 6, 0, Array(4).fill(['F', 1]), 0, 'about 102° and 173°'],
    XeF2: ['Xe', 8, 0, [['F', 1], ['F', 1]], 0], BrF5: ['Br', 7, 0, Array(5).fill(['F', 1]), 0, 'about 85°'],
    'H3O+': ['O', 6, 1, Array(3).fill(['H', 1]), 1, 'about 107°'], BeCl2: ['Be', 2, 0, [['Cl', 1], ['Cl', 1]], 0], CH3Cl: ['C', 4, 0, [['Cl', 1], ['H', 1], ['H', 1], ['H', 1]], 0],
  };
  // 'SO4^2-' → SO₄²⁻, 'NH4+' → NH₄⁺
  vs.pretty = k => { const m = k.match(/^(.*?)(?:\^(\d)([+-])|([+-]))?$/), sign = m[3] || m[4]; return SUB(m[1]) + (sign ? (m[2] ? '⁰¹²³⁴⁵⁶⁷⁸⁹'[m[2]] : '') + (sign === '+' ? '⁺' : '⁻') : ''); };

  vs.analyse = key => {
    const [c, ve, qc, outer, charge, real] = vs.molecules[key], used = outer.reduce((a, o) => a + o[1], 0), have = ve - qc;
    const bp = outer.length, lp = (have - used) / 2, S = vs.shape(bp, lp), name = vs.pretty(key); // name: the formula
    const kinds = [...new Set(outer.map(o => o[0]))], polarBond = outer.some(o => Math.abs(vs.EN[o[0]] - vs.EN[c]) > 0.4);
    let polar, why;
    if (charge) { polar = null; why = `${name} is an ion: it carries an overall charge, so it is not described as polar or non-polar.`; }
    else if (S.sym && kinds.length === 1) { polar = false; why = `The ${S.name} shape is symmetrical and all the outer atoms are ${kinds[0]}, so ${polarBond ? `the ${c}–${kinds[0]} bond dipoles cancel` : 'there are no significant bond dipoles to add up'}: non-polar.`; }
    else { polar = true; why = S.sym ? `The shape is ${S.name}, but the outer atoms are different (${kinds.join(', ')}), so the bond dipoles do not cancel: polar.` : `The ${S.name} shape is not symmetrical (lone pair${lp > 1 ? 's' : ''} on ${c}), so the ${c}–${kinds[0]} bond dipoles do not cancel: polar.`; }
    const bonds = outer.map(o => o[1] === 2 ? `${c}=${o[0]}` : `${c}–${o[0]}`), dbl = outer.filter(o => o[1] === 2).length;
    const steps = [`${c} has ${ve} valence electrons${qc ? `; the ${qc > 0 ? '+' : '−'} charge ${qc > 0 ? 'removes' : 'adds'} one, giving ${have}` : ''}.`,
      `${bp} bond${bp > 1 ? 's' : ''} (${[...new Set(bonds)].join(', ')}) use ${used} of ${c}’s electrons${dbl ? ' (each double bond uses 2)' : ''}.`,
      `${have} − ${used} = ${have - used} electrons left = ${lp} lone pair${lp === 1 ? '' : 's'}.`,
      `${bp} bond pair${bp > 1 ? 's' : ''} + ${lp} lone pair${lp === 1 ? '' : 's'} = ${S.regions} electron regions${dbl ? ' (a double bond counts as one region)' : ''}: ${S.geom} arrangement.`,
      lp ? `Only atoms count in the shape name, so the shape is ${S.name}. Lone pairs repel more than bond pairs (lone pair–lone pair > lone pair–bond pair > bond pair–bond pair), which squeezes the bond angles.` : `No lone pairs, so the shape is the same as the arrangement: ${S.name}.`];
    if (key === 'SO4^2-') steps.splice(1, 0, 'Draw S with two S=O and two S–O⁻: the negative charges sit on the O atoms, not on S.');
    return { key, formula: name, shape: S.name, regions: S.regions, geom: S.geom, sym: S.sym, central: c, outer, bp, lp, angle: real || S.angle, polar, why, steps, charge };
  };
  // Challenge {q, a, o, why}: 1 Easy (shape from bp/lp), 2 Medium (shape of a listed molecule, the original), 3 Hard (new species, angles, polarity, lone pairs).
  const SHN = [...new Set(Object.values(vs.shapes).map(x => x.name))];
  // Extra species for Hard: [formula, central, valence electrons, charge on centre, outer atoms with bond order]
  const EXTRA = [['PCl₃', 'P', 5, 0, Array(3).fill(1)], ['NF₃', 'N', 5, 0, Array(3).fill(1)], ['SCl₂', 'S', 6, 0, [1, 1]], ['BCl₃', 'B', 3, 0, Array(3).fill(1)], ['SiCl₄', 'Si', 4, 0, Array(4).fill(1)],
    ['CS₂', 'C', 4, 0, [2, 2]], ['ICl₄⁻', 'I', 7, -1, Array(4).fill(1)], ['ICl₂⁻', 'I', 7, -1, [1, 1]], ['PF₆⁻', 'P', 5, -1, Array(6).fill(1)], ['BrF₃', 'Br', 7, 0, Array(3).fill(1)],
    ['IF₅', 'I', 7, 0, Array(5).fill(1)], ['PH₄⁺', 'P', 5, 1, Array(4).fill(1)], ['NH₂⁻', 'N', 5, -1, [1, 1]], ['AlCl₄⁻', 'Al', 3, -1, Array(4).fill(1)]];
  const ex = ([f, c, ve, qc, b]) => { const bp = b.length, lp = (ve - qc - b.reduce((a, x) => a + x, 0)) / 2; return { f, c, bp, lp, ...vs.shape(bp, lp) }; };
  vs.extra = EXTRA.map(ex);
  const ANG = [['H₂O', 104.5], ['NH₃', 107], ['CH₄', 109.5], ['BF₃', 120], ['CO₂', 180], ['SF₆', 90]];
  const shapeQ = (q, a, why) => ({ q, a, o: [a, ...TT.shuffle(SHN.filter(x => x !== a)).slice(0, 3)], why });
  vs.makeQ = lv => {
    if (lv === 1) { const [bp, lp] = TT.pick([[2, 0], [3, 0], [4, 0], [3, 1], [2, 2]]), S = vs.shape(bp, lp);
      return shapeQ(`The central atom has ${bp} bond pairs and ${lp} lone pair${lp === 1 ? '' : 's'}. What is the shape?`, S.name, `${bp + lp} regions: ${S.geom} arrangement; ${lp ? 'only the atoms count, so' : 'no lone pairs, so'} the shape is ${S.name}.`); }
    if (lv === 2) { const A = vs.analyse(TT.pick(Object.keys(vs.molecules)));
      return shapeQ(`What is the shape of ${A.formula}?`, A.shape, `${A.formula} has ${A.bp} bond pairs and ${A.lp} lone pair${A.lp === 1 ? '' : 's'} around ${A.central}.`); }
    const k = TT.pick(['new', 'lp', 'angle', 'polar', 'order']);
    if (k === 'new') { const E = TT.pick(vs.extra); return shapeQ(`What is the shape of ${E.f}?`, E.name, `${E.c} has ${E.bp} bond pairs and ${E.lp} lone pair${E.lp === 1 ? '' : 's'}: ${E.regions} regions (${E.geom}), so ${E.name}, bond angle ${E.angle}.`); }
    if (k === 'lp') { const E = TT.pick(vs.extra); return { q: `How many lone pairs are on the central ${E.c} atom in ${E.f}?`, a: String(E.lp), o: ['0', '1', '2', '3'], why: `${E.c} keeps ${E.lp * 2} non-bonding electrons after forming ${E.bp} bonds (allowing for the charge): ${E.lp} lone pair${E.lp === 1 ? '' : 's'}.` }; }
    if (k === 'angle') { const A = vs.analyse(TT.pick(['CH4', 'NH3', 'H2O', 'BF3', 'CO2', 'SF6', 'PCl5', 'XeF4', 'NH4+', 'BeCl2']));
      return { q: `What is the bond angle in ${A.formula}?`, a: A.angle, o: [A.angle, ...TT.shuffle(['109.5°', 'about 107°', '104.5°', '120°', '180°', '90°', '90° and 120°'].filter(x => x !== A.angle)).slice(0, 3)],
        why: `${A.bp} bond pairs and ${A.lp} lone pair${A.lp === 1 ? '' : 's'}: ${A.shape}, ${A.angle}.` }; }
    if (k === 'polar') {
      const pol = Object.keys(vs.molecules).map(vs.analyse).filter(A => A.polar === true), non = Object.keys(vs.molecules).map(vs.analyse).filter(A => A.polar === false), want = TT.rint(0, 1);
      const [one, many] = want ? [pol, non] : [non, pol], A = TT.pick(one), o = [A.formula, ...TT.shuffle(many).slice(0, 3).map(x => x.formula)];
      return { q: `Which one of these molecules is ${want ? 'polar' : 'non-polar'}?`, a: A.formula, o, why: A.why };
    }
    const set = TT.shuffle(ANG).slice(0, 4), big = TT.rint(0, 1), best = set.reduce((x, y) => (big ? y[1] > x[1] : y[1] < x[1]) ? y : x);
    return { q: `Which of these has the ${big ? 'largest' : 'smallest'} bond angle?`, a: best[0], o: set.map(x => x[0]), why: set.map(x => `${x[0]} ${x[1]}°`).join(', ') + '. More lone pairs on the centre squeeze the angle (lone pair–bond pair repulsion is stronger).' };
  };

  vs.generic = (bp, lp) => {
    const S = vs.shape(bp, lp); if (S.error) return S;
    return { shape: S.name, regions: S.regions, geom: S.geom, sym: S.sym, angle: S.angle, polar: !S.sym, why: S.sym ? 'With identical outer atoms this shape is symmetrical, so the bond dipoles cancel: non-polar.' : 'The lone pairs make the shape unsymmetrical, so the bond dipoles do not cancel: polar (if the bonds are polar).' };
  };

  // Unit vectors for the electron regions; lone pairs take the first slots (equatorial in a trigonal bipyramid, trans in an octahedron).
  const t = Math.sqrt(8 / 9);
  const SLOTS = {
    2: [[1, 0, 0], [-1, 0, 0]], 3: [[0, 1, 0], [-0.866, -0.5, 0], [0.866, -0.5, 0]],
    4: [[0, 1, 0], [t, -1 / 3, 0], [-t / 2, -1 / 3, t * 0.866], [-t / 2, -1 / 3, -t * 0.866]],
    5: [[1, 0, 0], [-0.5, 0, 0.866], [-0.5, 0, -0.866], [0, 1, 0], [0, -1, 0]],
    6: [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]],
  };
  vs.positions = (bp, lp) => { const s = SLOTS[bp + lp]; return { lps: s.slice(0, lp), bonds: s.slice(lp) }; };
  vs.angleBetween = (a, b) => Math.round(Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) * 1800 / Math.PI) / 10;

  // ===== UI =====
  const CSS = `.vs-root .seg button,.vs-root .chip{min-height:44px}.vs-root .chips{margin:4px 0 10px}
    .vs-svg{width:100%;display:block;background:#fff;border:2px solid var(--line);border-radius:16px;touch-action:none;cursor:grab}
    .vs-svg text{font:800 15px Nunito,sans-serif;text-anchor:middle;dominant-baseline:central;pointer-events:none}
    .vs-out{font:600 clamp(24px,3.2vw,34px)/1.2 Fredoka,sans-serif;margin:6px 0}.vs-root .steps li{font-size:clamp(15px,1.7vw,18px)}`;

  TT.tools.vsepr = {
    name: 'VSEPR shapes', subject: 'Chemistry', level: 'JC1–2',
    blurb: 'Pick a molecule or ion, or set bond pairs and lone pairs, and turn the 3D shape: shape name, bond angle and polarity, with the reasoning.',
    mount(el) {
      let mode = 'mol', key = 'NH3', bp = 3, lp = 1, yaw = 0.5, pitch = 0.35, spin = false, last = 0;
      // A starting view per number of regions where no outer atom hides the central one.
      const VIEW = { 2: [0.4, 0.3], 3: [0.3, 0.2], 4: [0.5, 0.35], 5: [0, 0.4], 6: [0.5, 0.35] };
      const resetView = () => { const A = cur(); if (!A.error) [yaw, pitch] = VIEW[A.bp + A.lp]; };
      el.innerHTML = `<div class="vs-root"><style>${CSS}</style><div class="split">
        <div><svg class="vs-svg" id="vs-pic" viewBox="0 0 400 340" role="img" aria-label="3D shape"></svg>
          <div class="row"><button id="vs-spin" aria-pressed="${spin}">Spin</button><span class="note">Drag the model to turn it.</span></div></div>
        <div class="panel"><div class="seg" id="vs-mode" role="group" aria-label="Choose input"><button data-v="mol" aria-pressed="true">Molecule or ion</button><button data-v="gen" aria-pressed="false">Bond pairs + lone pairs</button></div>
          <div id="vs-in"></div><p class="vs-out" id="vs-shape"></p><table><tr><th>Bond angle</th><td id="vs-ang"></td></tr><tr><th>Polarity</th><td id="vs-pol"></td></tr></table>
          <p id="vs-why"></p><ol class="steps" id="vs-steps"></ol>
          <div class="card"><b>Challenge</b><p id="vs-q"></p><div class="seg" id="vs-o" role="group" aria-label="Answer choices"></div>
          <div class="row"><button class="pri" id="vs-chk">Check</button><button id="vs-new">New question</button>${TT.levelSel('vs')}</div><p id="vs-r" aria-live="polite"></p></div></div></div></div>`;
      const $ = id => el.querySelector('#' + id);

      const cur = () => mode === 'mol' ? vs.analyse(key) : { ...vs.generic(bp, lp), bp, lp, central: 'A', outer: Array(bp).fill(['X', 1]) };
      const draw = () => {
        const A = cur(); if (A.error) { $('vs-pic').innerHTML = `<text x="200" y="170" style="fill:#c92a2a">No shape</text>`; return; }
        const P = vs.positions(A.bp, A.lp), cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
        const rot = ([x, y, z]) => { const x1 = x * cy + z * sy, z1 = -x * sy + z * cy; return [x1, y * cp - z1 * sp, y * sp + z1 * cp]; };
        const S = 105, X = v => 200 + S * v[0], Y = v => 170 - S * v[1], items = [];
        const col = a => A.central === 'A' ? (a === 'A' ? '#495057' : '#74c0fc') : vs.COL[a] || '#ced4da';
        P.bonds.forEach((d, i) => {
          const v = rot(d), [atom, order] = A.outer[i], ex = -(v[1]), ey = v[0], n = Math.hypot(ex, ey) || 1;
          const line = o => `<line x1="${200 + o * ex / n * 5}" y1="${170 - o * ey / n * 5}" x2="${X(v) + o * ex / n * 5}" y2="${Y(v) - o * ey / n * 5}" stroke="#343a40" stroke-width="5" stroke-linecap="round"/>`;
          items.push([v[2] / 2, order === 2 ? line(-1) + line(1) : line(0)]);
          items.push([v[2], `<circle cx="${X(v)}" cy="${Y(v)}" r="${atom === 'H' ? 18 : 24}" fill="${col(atom)}" stroke="#212529" stroke-width="1.5"/><circle cx="${X(v) - 7}" cy="${Y(v) - 7}" r="6" fill="#fff" opacity=".45"/><text x="${X(v)}" y="${Y(v)}" style="fill:${['C', 'Br', 'I'].includes(atom) ? '#fff' : '#14161f'}">${atom}</text>`]);
        });
        P.lps.forEach(d => {
          const v = rot(d), ang = Math.atan2(-v[1], v[0]) * 180 / Math.PI, len = 0.45 + 0.55 * Math.hypot(v[0], v[1]);
          items.push([v[2] * .7, `<g transform="translate(${200 + S * .6 * v[0]} ${170 - S * .6 * v[1]}) rotate(${ang})"><ellipse rx="${34 * len}" ry="20" fill="#ffd43b" fill-opacity=".55" stroke="#e67700" stroke-width="1.5"/><circle cx="-6" r="4" fill="#212529"/><circle cx="6" r="4" fill="#212529"/></g>`]);
        });
        items.push([0, `<circle cx="200" cy="170" r="28" fill="${col(A.central)}" stroke="#212529" stroke-width="1.5"/><circle cx="192" cy="162" r="7" fill="#fff" opacity=".45"/>`]);
        const label = `<text x="200" y="170" style="fill:${['C', 'Br', 'I', 'A'].includes(A.central) ? '#fff' : '#14161f'};paint-order:stroke;stroke:${col(A.central)};stroke-width:4px">${A.central}</text>`; // always on top
        $('vs-pic').innerHTML = items.sort((a, b) => a[0] - b[0]).map(i => i[1]).join('') + label + `<text x="200" y="322" style="font-size:13px;fill:#4a5060">yellow lobes = lone pairs</text>`;
        $('vs-pic').setAttribute('aria-label', `${A.shape}: ${A.bp} bond pairs, ${A.lp} lone pairs`);
      };
      const show = () => {
        const A = cur();
        if (A.error) { $('vs-shape').innerHTML = `<span class="bad">${A.error}</span>`; $('vs-ang').textContent = $('vs-pol').textContent = $('vs-why').textContent = ''; $('vs-steps').innerHTML = ''; draw(); return; }
        $('vs-shape').textContent = (mode === 'mol' ? A.formula + ': ' : '') + cap(A.shape);
        $('vs-ang').textContent = A.angle; $('vs-pol').innerHTML = A.polar == null ? 'not applicable (an ion)' : A.polar ? '<b>polar</b>' : '<b>non-polar</b>'; $('vs-why').textContent = A.why;
        $('vs-steps').innerHTML = mode === 'mol' ? A.steps.map(s => `<li>${s}</li>`).join('') : `<li>${A.bp} bond pairs + ${A.lp} lone pairs = ${A.regions} regions: ${A.geom} arrangement.</li><li>The shape is named from the atoms only: ${A.shape}.</li>`;
        draw();
      };
      const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
      const inputs = () => {
        $('vs-in').innerHTML = mode === 'mol'
          ? `<div class="chips seg" id="vs-mols" role="group" aria-label="Molecule or ion">${Object.keys(vs.molecules).map(k => `<button class="chip" data-v="${k}" aria-pressed="${k === key}">${vs.pretty(k)}</button>`).join('')}</div>`
          : `<div class="stepper"><span>Bond pairs</span><button id="vs-bm" aria-label="Fewer bond pairs">−</button><b id="vs-bv">${bp}</b><button id="vs-bp" aria-label="More bond pairs">+</button></div>
             <div class="stepper"><span>Lone pairs</span><button id="vs-lm" aria-label="Fewer lone pairs">−</button><b id="vs-lv">${lp}</b><button id="vs-lp" aria-label="More lone pairs">+</button></div>`;
        if (mode === 'mol') $('vs-mols').querySelectorAll('button').forEach(b => b.onclick = () => { key = b.dataset.v; resetView(); $('vs-mols').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); show(); });
        else {
          const set = (dbp, dlp) => { bp = Math.max(1, Math.min(6, bp + dbp)); lp = Math.max(0, Math.min(3, lp + dlp)); $('vs-bv').textContent = bp; $('vs-lv').textContent = lp; resetView(); show(); };
          $('vs-bm').onclick = () => set(-1, 0); $('vs-bp').onclick = () => set(1, 0); $('vs-lm').onclick = () => set(0, -1); $('vs-lp').onclick = () => set(0, 1);
        }
        show();
      };
      $('vs-mode').querySelectorAll('button').forEach(b => b.onclick = () => { mode = b.dataset.v; $('vs-mode').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); inputs(); });

      // Drag to turn; optional slow spin that stops when the tool leaves the page.
      const pic = $('vs-pic'); let drag = null;
      pic.onpointerdown = e => { drag = [e.clientX, e.clientY]; pic.setPointerCapture(e.pointerId); };
      pic.onpointermove = e => { if (!drag) return; yaw += (e.clientX - drag[0]) * 0.01; pitch = Math.max(-1.5, Math.min(1.5, pitch + (e.clientY - drag[1]) * 0.01)); drag = [e.clientX, e.clientY]; draw(); };
      pic.onpointerup = pic.onpointercancel = () => { drag = null; };
      const tick = ts => { if (!el.isConnected || !spin) { last = 0; return; } if (last && !drag) { yaw += (ts - last) * 0.0005; draw(); } last = ts; requestAnimationFrame(tick); };
      $('vs-spin').onclick = () => { spin = !spin; $('vs-spin').setAttribute('aria-pressed', spin); if (spin) requestAnimationFrame(tick); };

      // Challenge: name the shape.
      let Q = null, pick = null;
      const newQ = () => {
        Q = vs.makeQ(TT.level('vs')); pick = null;
        $('vs-q').textContent = Q.q; $('vs-r').textContent = ''; $('vs-r').className = '';
        $('vs-o').innerHTML = TT.shuffle(Q.o).map(o => `<button aria-pressed="false" data-o="${TT.esc(o)}">${TT.esc(o)}</button>`).join('');
        $('vs-o').querySelectorAll('button').forEach(b => b.onclick = () => { pick = b.dataset.o; $('vs-o').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); });
      };
      $('vs-chk').onclick = () => { const r = $('vs-r'); if (!pick) { r.textContent = 'Pick an answer first.'; r.className = ''; return; } const ok = pick === Q.a; r.textContent = (ok ? 'Correct! ' : `Not quite: it is ${Q.a}. `) + Q.why; r.className = ok ? 'ok' : 'bad'; };
      $('vs-new').onclick = newQ;
      resetView(); inputs(); newQ();
    }
  };

  // Printable worksheet question (worksheet.js): multiple choice.
  TT.qmakers.vsepr = { make: lv => { const c = TT.vs.makeQ(lv); return { q: c.q, a: String(c.a), choices: TT.shuffle([...new Set(c.o.map(String))]) }; } };
})(globalThis.TT = globalThis.TT || {});
