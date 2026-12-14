(TT => {
  // Electron shells 2, 8, 8, 2 for Z ≤ 20 (the O-level model).
  TT.boShells = n => { const out = []; for (const cap of [2, 8, 8, 2]) { if (n <= 0) break; out.push(Math.min(cap, n)); n -= cap; } return out; };
  TT.boEl = { H: 1, C: 6, N: 7, O: 8, Na: 11, Mg: 12, Cl: 17, Ca: 20 };
  TT.boValence = sym => TT.boShells(TT.boEl[sym]).at(-1);
  const SUB = '₀₁₂₃₄₅₆₇₈₉', SUP = { 1: '', 2: '²', 3: '³' };
  const sub = s => String(s).replace(/\d/g, d => SUB[d]);
  TT.boCharge = q => (q === 0 ? '' : (SUP[Math.abs(q)] ?? Math.abs(q)) + (q > 0 ? '⁺' : '⁻'));

  // Covalent molecules: atoms [symbol, x, y, mark] in bond-length units, bonds [i, j, order].
  TT.boMols = {
    H2: { name: 'Hydrogen', f: 'H₂', atoms: [['H', -.5, 0, 'dot'], ['H', .5, 0, 'cross']], bonds: [[0, 1, 1]] },
    Cl2: { name: 'Chlorine', f: 'Cl₂', atoms: [['Cl', -.5, 0, 'dot'], ['Cl', .5, 0, 'cross']], bonds: [[0, 1, 1]] },
    O2: { name: 'Oxygen', f: 'O₂', atoms: [['O', -.5, 0, 'dot'], ['O', .5, 0, 'cross']], bonds: [[0, 1, 2]] },
    N2: { name: 'Nitrogen', f: 'N₂', atoms: [['N', -.5, 0, 'dot'], ['N', .5, 0, 'cross']], bonds: [[0, 1, 3]] },
    H2O: { name: 'Water', f: 'H₂O', atoms: [['O', 0, -.3, 'dot'], ['H', -.8, .3, 'cross'], ['H', .8, .3, 'cross']], bonds: [[0, 1, 1], [0, 2, 1]] },
    CH4: { name: 'Methane', f: 'CH₄', atoms: [['C', 0, 0, 'dot'], ['H', -1, 0, 'cross'], ['H', 1, 0, 'cross'], ['H', 0, -1, 'cross'], ['H', 0, 1, 'cross']], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]] },
    CO2: { name: 'Carbon dioxide', f: 'CO₂', atoms: [['C', 0, 0, 'cross'], ['O', -1, 0, 'dot'], ['O', 1, 0, 'dot']], bonds: [[0, 1, 2], [0, 2, 2]] },
    NH3: { name: 'Ammonia', f: 'NH₃', atoms: [['N', 0, -.2, 'dot'], ['H', -1, -.2, 'cross'], ['H', 1, -.2, 'cross'], ['H', 0, .8, 'cross']], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1]] },
  };
  // Electron bookkeeping for a molecule: each atom's own outer electrons, shared electrons and lone pairs.
  TT.boCount = key => {
    const M = TT.boMols[key], shared = M.atoms.map(() => 0);
    for (const [i, j, n] of M.bonds) { shared[i] += n; shared[j] += n; }
    const own = M.atoms.map(([s]) => TT.boValence(s));
    const lone = own.map((v, i) => (v - shared[i]) / 2);
    const outer = own.map((v, i) => v + shared[i]); // own electrons + partner electrons in its bonds
    const pairs = M.bonds.reduce((a, b) => a + b[2], 0);
    return { own, shared, lone, outer, pairs, total: own.reduce((a, b) => a + b, 0), full: outer.every((n, i) => n === (M.atoms[i][0] === 'H' ? 2 : 8)) };
  };
  // Ionic compounds: metal atoms lose their outer electrons, non-metal atoms gain enough for 8.
  TT.boIonics = {
    NaCl: { name: 'Sodium chloride', f: 'NaCl', metal: 'Na', non: 'Cl', nm: 1, nn: 1 },
    MgO: { name: 'Magnesium oxide', f: 'MgO', metal: 'Mg', non: 'O', nm: 1, nn: 1 },
    CaCl2: { name: 'Calcium chloride', f: 'CaCl₂', metal: 'Ca', non: 'Cl', nm: 1, nn: 2 },
  };
  TT.boIonCharge = sym => { const v = TT.boValence(sym); return ['Na', 'Mg', 'Ca'].includes(sym) ? v : -(8 - v); };

  // Ionic formula from ion charges, lowest whole-number ratio. Polyatomic ions get brackets only when there is more than one.
  TT.boFormula = (cat, qc, an, qa) => {
    qc = Math.abs(qc); qa = Math.abs(qa);
    const gcd = (a, b) => (b ? gcd(b, a % b) : a), g = gcd(qc, qa), nc = qa / g, na = qc / g;
    const poly = x => /[A-Z].*[A-Z]|\d/.test(x);
    const part = (x, n) => n === 1 ? sub(x) : (poly(x) ? `(${sub(x)})` : sub(x)) + sub(n);
    return { nc, na, text: part(cat, nc) + part(an, na) };
  };
  TT.boCations = [['Na', 1, 'sodium'], ['K', 1, 'potassium'], ['Ag', 1, 'silver'], ['NH4', 1, 'ammonium'], ['Mg', 2, 'magnesium'], ['Ca', 2, 'calcium'], ['Zn', 2, 'zinc'], ['Cu', 2, 'copper(II)'], ['Fe', 2, 'iron(II)'], ['Pb', 2, 'lead(II)'], ['Al', 3, 'aluminium'], ['Fe', 3, 'iron(III)']];
  TT.boAnions = [['Cl', -1, 'chloride'], ['Br', -1, 'bromide'], ['I', -1, 'iodide'], ['OH', -1, 'hydroxide'], ['NO3', -1, 'nitrate'], ['O', -2, 'oxide'], ['S', -2, 'sulfide'], ['SO4', -2, 'sulfate'], ['CO3', -2, 'carbonate'], ['N', -3, 'nitride'], ['PO4', -3, 'phosphate']];
  const ionText = (x, q) => sub(x) + TT.boCharge(q);

  // One challenge {q, a, o, why?} at level 1 Easy, 2 Medium (the original), 3 Hard. The right button is the option equal to a (all strings).
  const mcq = (q, a, opts, why) => ({ q, a: String(a), o: [...new Set(opts.map(String))], why });
  const formulaQ = (cats, ans) => {
    const [c, qc, cn] = TT.pick(cats), [a, qa, an] = TT.pick(ans), F = TT.boFormula(c, qc, a, qa);
    const raw = (n1, n2) => { const p = (x, n) => n === 1 ? sub(x) : (/[A-Z].*[A-Z]|\d/.test(x) ? `(${sub(x)})` : sub(x)) + sub(n); return p(c, n1) + p(a, n2); };
    // unsimplified, swapped, missing brackets, no numbers, then near misses so there are always 3 wrong answers
    const cand = [raw(Math.abs(qa), qc), raw(qc, Math.abs(qa)), F.text.replace(/[()]/g, ''), sub(c) + sub(a), raw(F.nc + 1, F.na), raw(F.nc, F.na + 1), raw(2 * F.nc, 2 * F.na)];
    const wrong = [...new Set(cand)].filter(x => x !== F.text).slice(0, 3);
    return mcq(`What is the formula of ${cn} ${an} (${ionText(c, qc)} and ${ionText(a, qa)})?`, F.text, [F.text, ...wrong]);
  };
  const Z = { H: 1, N: 7, O: 8, F: 9, Na: 11, Mg: 12, Al: 13, S: 16, Cl: 17, K: 19, Ca: 20 };
  TT.boQ = lv => {
    if (lv === 1) {
      const r = Math.random();
      if (r < 0.4) {
        const [q, ion, atom] = TT.pick([[1, 'sodium', 'Sodium'], [1, 'potassium', 'Potassium'], [2, 'magnesium', 'Magnesium'], [2, 'calcium', 'Calcium'], [-1, 'chloride', 'Chlorine'], [-2, 'oxide', 'Oxygen']]), ch = v => (Math.abs(v) === 1 ? '' : Math.abs(v)) + (v > 0 ? '+' : '−');
        return mcq(`What is the charge on a ${ion} ion?`, ch(q), ['+', '2+', '−', '2−'], `${atom} ${q > 0 ? 'loses' : 'gains'} ${Math.abs(q)} electron${Math.abs(q) > 1 ? 's' : ''} to get a full outer shell.`);
      }
      if (r < 0.7) return formulaQ(TT.boCations.filter(c => c[1] === 1 && c[0] !== 'NH4'), TT.boAnions.filter(a => a[1] === -1 && a[0].length < 3 && a[0] !== 'OH'));
      const [f, t] = TT.pick([['NaCl', 'ionic'], ['MgO', 'ionic'], ['CaCl₂', 'ionic'], ['H₂O', 'covalent'], ['CO₂', 'covalent'], ['CH₄', 'covalent'], ['NH₃', 'covalent']]);
      return mcq(`Is ${f} an ionic or a covalent compound?`, t, ['ionic', 'covalent'], t === 'ionic' ? 'A metal joined to a non-metal: electrons are transferred.' : 'Only non-metals: electrons are shared.');
    }
    if (lv === 2) {
      const r = Math.random();
      if (r < 0.45) return formulaQ(TT.boCations, TT.boAnions);
      if (r < 0.75) { const k = TT.pick(Object.keys(TT.boMols)), M = TT.boMols[k], C = TT.boCount(k); return mcq(`How many shared pairs of electrons are there in one molecule of ${M.name.toLowerCase()}, ${M.f}?`, C.pairs, [1, 2, 3, 4, 6].filter(x => x !== C.pairs).slice(0, 3).concat(C.pairs)); }
      const k = TT.pick(Object.keys(TT.boMols).filter(x => x !== 'H2' && x !== 'CH4')), M = TT.boMols[k], C = TT.boCount(k), nl = C.lone.reduce((a, b) => a + b, 0);
      return mcq(`How many lone pairs (non-bonding pairs) are there altogether in ${M.f}?`, nl, [0, 1, 2, 3, 4, 6].filter(x => x !== nl).slice(0, 3).concat(nl));
    }
    const k = TT.pick(['charge', 'transfer', 'ionE', 'shared', 'why']);
    if (k === 'charge') {
      const qc = TT.pick([1, 2, 3]), [a, qa, an] = TT.pick(TT.boAnions), F = TT.boFormula('M', qc, a, qa), ch = v => v + '+';
      return mcq(`Metal M forms a compound with formula ${F.text} with ${an} ions (${ionText(a, qa)}). What is the charge on the M ion?`, ch(qc), ['1+', '2+', '3+', '4+'], `${F.na} × ${Math.abs(qa)}− = ${F.na * Math.abs(qa)}− must be balanced by ${F.nc} M ion${F.nc > 1 ? 's' : ''}, so each is ${ch(qc)}.`);
    }
    if (k === 'transfer') {
      const [c, qc, cn] = TT.pick([['Na', 1, 'sodium'], ['K', 1, 'potassium'], ['Mg', 2, 'magnesium'], ['Ca', 2, 'calcium'], ['Al', 3, 'aluminium']]), [a, qa, an] = TT.pick([['Cl', -1, 'chloride'], ['O', -2, 'oxide'], ['S', -2, 'sulfide'], ['N', -3, 'nitride']]), F = TT.boFormula(c, qc, a, qa), e = F.nc * qc;
      return mcq(`How many electrons are transferred from metal atoms to non-metal atoms to make one formula unit of ${cn} ${an}, ${F.text}?`, e, [e, qc, Math.abs(qa), e * 2, e + 1, e + 2], `${F.nc} ${c} atom${F.nc > 1 ? 's' : ''} each lose ${qc}: ${F.nc} × ${qc} = ${e}.`);
    }
    if (k === 'ionE') {
      const [x, q] = TT.pick([['Na', 1], ['Mg', 2], ['Al', 3], ['K', 1], ['Ca', 2], ['O', -2], ['F', -1], ['N', -3], ['S', -2], ['Cl', -1]]), e = Z[x] - q;
      return mcq(`How many electrons does one ${sub(x)}${TT.boCharge(q)} ion have?`, e, [e, Z[x], Z[x] + q, e + 1, e - 1], `${x} has ${Z[x]} protons; ${q > 0 ? `losing ${q}` : `gaining ${-q}`} electron${Math.abs(q) > 1 ? 's' : ''} gives ${e}.`);
    }
    if (k === 'shared') {
      const key = TT.pick(Object.keys(TT.boMols)), M = TT.boMols[key], C = TT.boCount(key);
      return TT.rint(0, 1)
        ? mcq(`How many electrons (not pairs) are shared altogether in one molecule of ${M.f}?`, 2 * C.pairs, [2 * C.pairs, C.pairs, 4 * C.pairs, C.total], `${C.pairs} shared pair${C.pairs > 1 ? 's' : ''} × 2 = ${2 * C.pairs} electrons.`)
        : mcq(`How many outer-shell electrons do all the atoms in one ${M.f} molecule have altogether, before bonding?`, C.total, [C.total, C.total + 2, C.total - 2, 2 * C.pairs].filter(x => x > 0), `Add each atom's valence electrons: ${M.atoms.map(([s]) => TT.boValence(s)).join(' + ')} = ${C.total}.`);
    }
    const [q, a, w, why] = TT.pick([['Why does magnesium oxide have a much higher melting point than sodium chloride?', 'Mg²⁺ and O²⁻ have higher charges, so the electrostatic attraction between the ions is stronger', ['MgO has covalent bonds', 'MgO has more electrons that are free to move', 'magnesium is a heavier atom than sodium'], 'Both are giant ionic lattices; doubling both charges makes the attraction much stronger.'],
      ['Why does solid sodium chloride not conduct electricity, but molten sodium chloride does?', 'in the molten state the ions are free to move', ['in the molten state electrons are free to move', 'the solid has covalent bonds', 'heating creates new ions'], 'In the solid the ions are held in fixed positions in the lattice.'],
      ['Methane has a very low boiling point. Why?', 'only weak forces between molecules need to be overcome', ['its covalent bonds are weak', 'it is an ionic compound', 'it has free electrons'], 'Boiling separates the molecules; the strong C–H covalent bonds do not break.'],
      ['Why can graphite conduct electricity although diamond cannot?', 'each carbon in graphite has one delocalised electron that can move along the layers', ['graphite contains ions', 'graphite has weaker covalent bonds', 'diamond has no electrons'], 'In diamond all 4 outer electrons are used in bonds.'],
      ['Why are metals malleable?', 'the layers of positive ions can slide over each other without breaking the metallic bond', ['metal atoms are soft', 'the covalent bonds bend', 'the electrons stay in fixed positions'], 'The sea of delocalised electrons keeps holding the ions together as the layers slide.'],
      ['Why is a solution of sugar in water a poor conductor, but a solution of salt in water a good one?', 'sugar is a covalent molecule and does not form ions in water', ['sugar does not dissolve', 'sugar molecules are too large to move', 'salt solution contains free electrons'], 'Conduction in solutions needs mobile ions.']]);
    return mcq(q, a, [a, ...w], why);
  };

  const COL = { H: ['#ffffff', '#adb5bd', '#14161f'], C: ['#868e96', '#343a40', '#fff'], N: ['#91a7ff', '#3b5bdb', '#fff'], O: ['#ff8787', '#c92a2a', '#fff'], Cl: ['#8ce99a', '#2b8a3e', '#fff'], Na: ['#b197fc', '#6741d9', '#fff'], Mg: ['#66d9e8', '#0b7285', '#fff'], Ca: ['#ffc078', '#d9480f', '#fff'] };
  const MARK = { dot: '#1c3d8f', cross: '#d6336c' };

  TT.tools.bonding = {
    name: 'Ionic & covalent bonding', subject: 'Chemistry', level: 'Sec 3–4',
    blurb: 'Animated dot-and-cross diagrams: watch electrons transfer to form ions or get shared in single, double and triple bonds; work out ionic formulae.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const s = { key: 'NaCl', outer: true }; let t = still ? 1 : 0, last = 0, running = false, quiz = null;
      const ALL = { ...TT.boIonics, ...TT.boMols };
      el.innerHTML = `<style>
        .bo-svg{width:100%;display:block;background:#fff;border:2px solid var(--line);border-radius:16px}
        .bo-svg text{font:800 15px Nunito,sans-serif;text-anchor:middle;dominant-baseline:central}.bo-svg .bo-s{font:700 12px Nunito,sans-serif;fill:#4a5060}
        .bo-svg .bo-q{font:800 20px Nunito,sans-serif;fill:#14161f}
        .bo-leg{display:flex;gap:16px;flex-wrap:wrap;font-weight:700;font-size:14px;margin-top:6px}
        .bo-f{font:600 28px Fredoka,sans-serif}
      </style>
      <div class="split">
        <div><svg class="bo-svg" id="bo-pic" viewBox="0 0 480 300" role="img"></svg>
          <div class="bo-leg" id="bo-leg"></div><ul class="facts" id="bo-facts" style="margin-top:8px"></ul></div>
        <div class="panel">
          <p style="margin:0 0 4px;font-weight:700">Ionic</p>
          <div class="chips" role="group" aria-label="Ionic compounds">${Object.entries(TT.boIonics).map(([k, v]) => `<button class="chip" data-k="${k}">${v.f}</button>`).join('')}</div>
          <p style="margin:10px 0 4px;font-weight:700">Covalent</p>
          <div class="chips" role="group" aria-label="Covalent molecules">${Object.entries(TT.boMols).map(([k, v]) => `<button class="chip" data-k="${k}">${v.f}</button>`).join('')}</div>
          <label><input type="checkbox" id="bo-out" checked> Outer shells only</label>
          <div class="row"><button class="pri" id="bo-play">Play again</button></div>
          <p id="bo-why" aria-live="polite"></p>
          <div class="card"><b>Ionic formula from charges</b>
            <label for="bo-c">Positive ion</label><select id="bo-c">${TT.boCations.map(([x, q, n], i) => `<option value="${i}">${n} ${ionText(x, q)}</option>`).join('')}</select>
            <label for="bo-a">Negative ion</label><select id="bo-a">${TT.boAnions.map(([x, q, n], i) => `<option value="${i}">${n} ${ionText(x, q)}</option>`).join('')}</select>
            <p class="bo-f" id="bo-fx"></p><ol class="steps" id="bo-fs"></ol></div>
          <div class="card"><b>Challenge</b><p id="bo-q">Press New question.</p><div class="row" id="bo-o"></div><div class="row"><button class="pri" id="bo-new">New question</button>${TT.levelSel('bo')}</div><p id="bo-r" aria-live="polite"></p></div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id);
      const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
      const seg = (x, a, b) => ease((x - a) / (b - a));
      const mark = (x, y, m, o = 1) => m === 'dot' ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.2" fill="${MARK.dot}" opacity="${o}"/>`
        : `<path d="M${(x - 4).toFixed(1)} ${(y - 4).toFixed(1)}l8 8m0 -8l-8 8" stroke="${MARK.cross}" stroke-width="2.6" stroke-linecap="round" opacity="${o}"/>`;
      const defs = () => `<defs>${Object.entries(COL).map(([k, [a, b]]) => `<radialGradient id="bo-n${k}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`).join('')}
        <radialGradient id="bo-halo" r=".5"><stop offset=".7" stop-color="#e7f0fb" stop-opacity="0"/><stop offset="1" stop-color="#dbe7f7" stop-opacity=".8"/></radialGradient>
        <filter id="bo-sh" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.8" flood-opacity=".3"/></filter></defs>`;
      const nucleus = (x, y, sym) => `<circle cx="${x}" cy="${y}" r="15" fill="url(#bo-n${sym})" stroke="${COL[sym][1]}" filter="url(#bo-sh)"/><text x="${x}" y="${y}" style="fill:${COL[sym][2]}">${sym}</text>`;
      const shell = (x, y, r, o = 1, dash = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#bo-halo)" stroke="#8a96a8" stroke-width="1.6" opacity="${o}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
      // n electrons evenly round a circle, as pairs at the four compass points once there are more than 2.
      const ring = (x, y, r, n, m, skip = [], o = 1, rot = 0) => {
        const slots = (n <= 2 ? [-90, 90] : [-90 - 12, -90 + 12, 12, -12, 90 - 12, 90 + 12, 180 + 12, 180 - 12]).map(a => a + rot);
        let out = '', k = 0;
        for (const a of slots) { if (k >= n) break; if (skip.includes(a)) continue; out += mark(x + r * Math.cos(a * Math.PI / 180), y + r * Math.sin(a * Math.PI / 180), m, o); k++; }
        return out;
      };

      // ---------- Ionic ----------
      const ionic = () => {
        const I = TT.boIonics[s.key], two = I.nn === 2, mz = TT.boShells(TT.boEl[I.metal]), nz = TT.boShells(TT.boEl[I.non]), q = TT.boIonCharge(I.metal);
        const R = s.outer ? (() => 44) : (i => 22 + i * 11), mR = s.outer ? 44 : R(mz.length - 1), nR = s.outer ? 44 : R(nz.length - 1);
        const mx = two ? 240 : 150, nxs = two ? [78, 402] : [330], cy = 150, move = seg(t, .15, .65), fade = seg(t, .6, .85), br = seg(t, .8, 1);
        let g = defs();
        const metal = () => {
          let out = '';
          if (!s.outer) mz.slice(0, -1).forEach((n, i) => { out += shell(mx, cy, R(i)) + ring(mx, cy, R(i), n, 'cross'); });
          else out += `<g opacity="${fade}">${shell(mx, cy, 32)}${ring(mx, cy, 32, mz.at(-2), 'cross')}</g>`; // the full shell underneath, shown once it is outermost
          out += shell(mx, cy, mR, 1 - fade, fade > 0 ? '4 4' : '');
          return out + nucleus(mx, cy, I.metal);
        };
        const non = nx => {
          let out = '';
          if (!s.outer) nz.slice(0, -1).forEach((n, i) => { out += shell(nx, cy, R(i)) + ring(nx, cy, R(i), n, 'dot'); });
          const face = nx > mx ? 180 : 0, gap = q === 2 && !two ? [face - 12, face + 12] : [face + (face ? -12 : -12)];
          return out + shell(nx, cy, nR) + ring(nx, cy, nR, nz.at(-1), 'dot', gap) + nucleus(nx, cy, I.non);
        };
        g += metal() + nxs.map(non).join('');
        // Travelling electrons: from the metal's outer shell to the gap in the non-metal's outer shell.
        const trips = two ? nxs.map(nx => [nx, nx > mx ? 0 : 180, nx > mx ? 168 : -12]) : (q === 2 ? [[nxs[0], -12, 168], [nxs[0], 12, 192]] : [[nxs[0], -12, 168]]);
        trips.forEach(([nx, a0, a1], i) => {
          const r0 = a0 * Math.PI / 180, r1 = a1 * Math.PI / 180;
          const x0 = mx + mR * Math.cos(r0), y0 = cy + mR * Math.sin(r0), x1 = nx + nR * Math.cos(r1), y1 = cy + nR * Math.sin(r1);
          const k = move, lift = Math.sin(k * Math.PI) * (i % 2 ? 34 : -34);
          g += mark(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + lift, 'cross');
        });
        // Brackets and charges.
        const brk = (x, r, ch) => `<g opacity="${br}"><path d="M${x - r - 8} ${cy - r - 6}h-6v${2 * r + 12}h6M${x + r + 8} ${cy - r - 6}h6v${2 * r + 12}h-6" fill="none" stroke="#14161f" stroke-width="2.4"/><text class="bo-q" x="${x + r + 24}" y="${cy - r - 4}">${ch}</text></g>`;
        g += brk(mx, s.outer ? 32 : R(mz.length - 2), TT.boCharge(q)) + nxs.map(nx => brk(nx, nR, TT.boCharge(TT.boIonCharge(I.non)))).join('');
        g += `<text class="bo-s" x="240" y="284">${t < .15 ? 'Atoms' : t < .8 ? `${I.metal} transfers ${q} electron${q > 1 ? 's' : ''} to ${two ? 'the two Cl atoms' : I.non}` : `Ions: ${I.metal}${TT.boCharge(q)} and ${I.non}${TT.boCharge(TT.boIonCharge(I.non))}, held by strong electrostatic attraction`}</text>`;
        $('bo-pic').innerHTML = g;
      };

      // ---------- Covalent ----------
      const covalent = () => {
        const M = TT.boMols[s.key], C = TT.boCount(s.key), d = 66, d0 = 104, R = 44, cx = 240, cy = 150, k = seg(t, .1, .8);
        const dist = d0 + (d - d0) * k, pos = M.atoms.map(([, x, y]) => [cx + x * dist, cy + y * dist]), fin = M.atoms.map(([, x, y]) => [cx + x * d, cy + y * d]);
        let g = defs();
        M.atoms.forEach(([sym], i) => {
          const [x, y] = pos[i], sh = TT.boShells(TT.boEl[sym]);
          // Inner shells turned 45° so no inner electron sits in a bond.
          if (!s.outer) sh.slice(0, -1).forEach((n, j) => { g += `<circle cx="${x}" cy="${y}" r="${[17, 25][j]}" fill="none" stroke="#b6bfcc" stroke-width="1.3"/>` + ring(x, y, [17, 25][j], n, M.atoms[i][3], [], 1, 45); });
          g += shell(x, y, R);
        });
        // Lone pairs: spread opposite the atom's bonds.
        M.atoms.forEach((a, i) => {
          const L = C.lone[i]; if (!L) return;
          let vx = 0, vy = 0; for (const [p, q] of M.bonds) if (p === i || q === i) { const o = p === i ? q : p; vx += fin[o][0] - fin[i][0]; vy += fin[o][1] - fin[i][1]; }
          const base = Math.atan2(-vy, -vx) * 180 / Math.PI;
          for (let l = 0; l < L; l++) { const a0 = base + (l - (L - 1) / 2) * 90; for (const e of [-11, 11]) { const r = (a0 + e) * Math.PI / 180; g += mark(pos[i][0] + R * Math.cos(r), pos[i][1] + R * Math.sin(r), a[3]); } }
        });
        // Shared pairs: start on each atom's shell facing its partner, end in the overlap.
        for (const [i, j, n] of M.bonds) {
          const ux = (fin[j][0] - fin[i][0]) / d, uy = (fin[j][1] - fin[i][1]) / d, vx = -uy, vy = ux;
          for (let p = 0; p < n; p++) {
            const off = (p - (n - 1) / 2) * 15;
            for (const [a, sgn] of [[i, 1], [j, -1]]) {
              const endx = (fin[i][0] + fin[j][0]) / 2 + vx * off - ux * sgn * 5, endy = (fin[i][1] + fin[j][1]) / 2 + vy * off - uy * sgn * 5;
              const ang = Math.atan2(uy * sgn, ux * sgn) + off / R * 1.3, sx = fin[a][0] + R * Math.cos(ang), sy = fin[a][1] + R * Math.sin(ang);
              const ex = sx + (endx - sx) * k, ey = sy + (endy - sy) * k;
              g += mark(ex + pos[a][0] - fin[a][0], ey + pos[a][1] - fin[a][1], M.atoms[a][3]);
            }
          }
        }
        M.atoms.forEach(([sym], i) => { g += nucleus(pos[i][0], pos[i][1], sym); });
        const kinds = { 1: 'single', 2: 'double', 3: 'triple' };
        g += `<text class="bo-s" x="240" y="290">${k < 1 ? 'Atoms move together and overlap their outer shells' : M.bonds.length === 1 ? `${kinds[M.bonds[0][2]]} covalent bond: ${M.bonds[0][2]} shared pair${M.bonds[0][2] > 1 ? 's' : ''}` : `${M.bonds.length} ${kinds[M.bonds[0][2]]} bonds; every atom now has a full outer shell`}</text>`;
        $('bo-pic').innerHTML = g;
      };

      const legend = () => {
        const ion = TT.boIonics[s.key], M = TT.boMols[s.key], who = m => ion ? (m === 'cross' ? ion.metal : ion.non) : [...new Set(M.atoms.filter(a => a[3] === m).map(a => a[0]))].join(', ') + (M.atoms[0][0] === M.atoms[1][0] && M.atoms.length === 2 ? (m === 'dot' ? ' (left atom)' : ' (right atom)') : '');
        $('bo-leg').innerHTML = `<span><svg width="14" height="14" viewBox="-7 -7 14 14"><circle r="4.2" fill="${MARK.dot}"/></svg> electrons from ${who('dot')}</span><span><svg width="14" height="14" viewBox="-7 -7 14 14"><path d="M-4 -4l8 8m0 -8l-8 8" stroke="${MARK.cross}" stroke-width="2.6"/></svg> electrons from ${who('cross')}</span>`;
        if (ion) {
          const q = TT.boIonCharge(ion.metal), qa = TT.boIonCharge(ion.non), mz = TT.boShells(TT.boEl[ion.metal]), nz = TT.boShells(TT.boEl[ion.non]);
          $('bo-facts').innerHTML = `<li>${ion.metal} (${mz.join(',')}) loses ${q} electron${q > 1 ? 's' : ''} → ${ion.metal}${TT.boCharge(q)} (${TT.boShells(TT.boEl[ion.metal] - q).join(',')}), a full outer shell.</li>
            <li>${ion.non} (${nz.join(',')}) gains ${-qa} electron${qa < -1 ? 's' : ''} → ${ion.non}${TT.boCharge(qa)} (${TT.boShells(TT.boEl[ion.non] - qa).join(',')}), a full outer shell like a noble gas.</li>
            <li>Charges balance: ${ion.nm} × (${q}+) + ${ion.nn} × (${qa}) = 0, so the formula is <b>${ion.f}</b>.</li>`;
          $('bo-why').textContent = `Ionic bonding happens between a metal and a non-metal: electrons are transferred from the metal to the non-metal. The oppositely charged ions are held together by strong electrostatic forces of attraction in a giant lattice.`;
        } else {
          const C = TT.boCount(s.key);
          const seen = new Set();
          $('bo-facts').innerHTML = M.atoms.map(([sym], i) => { if (seen.has(sym)) return ''; seen.add(sym); return `<li>${sym}: ${C.own[i]} own outer electron${C.own[i] > 1 ? 's' : ''} + ${C.shared[i]} shared from partner${C.shared[i] > 1 ? 's' : ''} = <b>${C.outer[i]}</b> ${sym === 'H' ? '(full first shell, like helium)' : '(a full octet)'}${C.lone[i] ? `; ${C.lone[i]} lone pair${C.lone[i] > 1 ? 's' : ''}` : ''}</li>`; }).join('')
            + `<li>Shared pairs: ${C.pairs}. Outer electrons in the diagram: ${C.total} = ${2 * C.pairs} in bonds + ${C.total - 2 * C.pairs} in lone pairs.</li>`;
          $('bo-why').textContent = `Covalent bonding happens between non-metal atoms: each shared pair of electrons is one covalent bond. ${M.bonds.some(b => b[2] > 1) ? 'Atoms that need two or three more electrons share two or three pairs: a double or triple bond.' : 'Each atom shares just enough electrons to fill its outer shell.'}`;
        }
      };
      const render = () => (TT.boIonics[s.key] ? ionic : covalent)();
      const frame = ts => {
        if (!el.isConnected) { running = false; return; }
        const dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
        t = Math.min(1, t + dt / 3.2); render();
        if (t < 1) requestAnimationFrame(frame); else running = false;
      };
      const play = () => { t = still ? 1 : 0; last = 0; render(); if (!running && t < 1) { running = true; requestAnimationFrame(frame); } };
      const pick = k => {
        s.key = k; el.querySelectorAll('.chips button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
        $('bo-pic').setAttribute('aria-label', `Dot-and-cross diagram of ${ALL[k].name}`); legend(); play();
      };
      el.querySelectorAll('.chips button').forEach(b => b.onclick = () => pick(b.dataset.k));
      $('bo-out').onchange = e => { s.outer = e.target.checked; render(); };
      $('bo-play').onclick = play;
      const formula = () => {
        const [c, qc, cn] = TT.boCations[$('bo-c').value], [a, qa, an] = TT.boAnions[$('bo-a').value], F = TT.boFormula(c, qc, a, qa);
        $('bo-fx').textContent = F.text;
        $('bo-fs').innerHTML = `<li>Charges: ${cn} ${ionText(c, qc)}, ${an} ${ionText(a, qa)}.</li><li>Total positive charge must equal total negative charge: ${F.nc} × (${qc}+) = ${F.na} × (${Math.abs(qa)}−) = ${F.nc * qc}.</li><li>So ${F.nc} ${cn} ion${F.nc > 1 ? 's' : ''} to ${F.na} ${an} ion${F.na > 1 ? 's' : ''}: <b>${F.text}</b>${/\(/.test(F.text) ? ' (brackets keep the polyatomic ion together)' : ''}.</li>`;
      };
      $('bo-c').onchange = formula; $('bo-a').onchange = formula;

      $('bo-new').onclick = () => {
        quiz = TT.boQ(TT.level('bo')); $('bo-q').textContent = quiz.q; $('bo-r').textContent = '';
        $('bo-o').innerHTML = TT.shuffle(quiz.o).map(x => `<button data-o="${TT.esc(x)}">${TT.esc(x)}</button>`).join('');
        $('bo-o').querySelectorAll('button').forEach(b => b.onclick = () => { const ok = b.dataset.o === quiz.a; $('bo-r').textContent = (ok ? 'Correct!' : `No: ${quiz.a}.`) + (quiz.why ? ' ' + quiz.why : ''); $('bo-r').className = ok ? 'ok' : 'bad'; });
      };
      formula(); pick('NaCl');
    }
  };

  // Printable worksheet question (worksheet.js): multiple choice.
  TT.qmakers.bonding = { make: lv => { const c = TT.boQ(lv); return { q: c.q, a: String(c.a), choices: TT.shuffle([...new Set(c.o.map(String))]) }; } };
})(globalThis.TT = globalThis.TT || {});
