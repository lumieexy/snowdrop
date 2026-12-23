(TT => {
  // Ions: label, charge, colour. Reactivity series order decides discharge at the cathode (least reactive first).
  TT.ecIons = {
    'Pb2+': ['Pb²⁺', 2, '#5c636e'], 'Na+': ['Na⁺', 1, '#8e6cf0'], 'H+': ['H⁺', 1, '#e8508a'], 'Cu2+': ['Cu²⁺', 2, '#1c7ed6'],
    'Br-': ['Br⁻', -1, '#a61e4d'], 'Cl-': ['Cl⁻', -1, '#2f9e44'], 'OH-': ['OH⁻', -1, '#e6a100'], 'SO42-': ['SO₄²⁻', -2, '#d9480f'],
  };
  const SERIES = ['K', 'Na', 'Ca', 'Mg', 'Al', 'Zn', 'Fe', 'Pb', 'H', 'Cu', 'Ag'];
  TT.ecCells = {
    pbbr2: { name: 'Molten lead(II) bromide', short: 'molten PbBr₂', molten: true, ions: { 'Pb2+': 6, 'Br-': 12 }, liq: '#f3e3b5' },
    naclConc: { name: 'Concentrated sodium chloride solution', short: 'concentrated NaCl(aq)', conc: true, ions: { 'Na+': 7, 'Cl-': 7, 'H+': 3, 'OH-': 3 }, liq: '#e6f2ff' },
    naclDil: { name: 'Dilute sodium chloride solution', short: 'dilute NaCl(aq)', ions: { 'Na+': 3, 'Cl-': 3, 'H+': 5, 'OH-': 5 }, liq: '#eef6ff' },
    cuso4C: { name: 'Copper(II) sulfate solution, inert (carbon) electrodes', short: 'CuSO₄(aq), carbon electrodes', ions: { 'Cu2+': 6, 'SO42-': 6, 'H+': 3, 'OH-': 3 }, liq: '#4aa3df' },
    cuso4Cu: { name: 'Copper(II) sulfate solution, copper electrodes', short: 'CuSO₄(aq), copper electrodes', anode: 'copper', ions: { 'Cu2+': 6, 'SO42-': 6, 'H+': 3, 'OH-': 3 }, liq: '#4aa3df' },
    h2so4: { name: 'Dilute sulfuric acid', short: 'dilute H₂SO₄', ions: { 'H+': 8, 'SO42-': 4, 'OH-': 3 }, liq: '#eef6ff' },
  };
  const HALF = {
    'Pb2+': ['lead', 'Pb²⁺ + 2e⁻ → Pb', 2, 'Silvery molten lead collects at the bottom.'],
    'Cu2+': ['copper', 'Cu²⁺ + 2e⁻ → Cu', 2, 'A pink-brown layer of copper coats the cathode; it gains mass.'],
    'H+': ['hydrogen', '2H⁺ + 2e⁻ → H₂', 2, 'Bubbles of colourless gas. It burns with a "pop" with a lighted splint.'],
    'Br-': ['bromine', '2Br⁻ → Br₂ + 2e⁻', 2, 'Red-brown fumes of bromine vapour.'],
    'Cl-': ['chlorine', '2Cl⁻ → Cl₂ + 2e⁻', 2, 'Bubbles of pale yellow-green gas. It turns damp blue litmus red, then bleaches it white.'],
    'OH-': ['oxygen', '4OH⁻ → 2H₂O + O₂ + 4e⁻', 4, 'Bubbles of colourless gas. It relights a glowing splint.'],
    Cu: ['copper(II) ions (the anode dissolves)', 'Cu → Cu²⁺ + 2e⁻', 2, 'The copper anode gets thinner and loses mass.'],
  };
  // Selective discharge, O-level rules.
  TT.ecDischarge = key => {
    const C = TT.ecCells[key], ions = Object.keys(C.ions), cats = ions.filter(i => TT.ecIons[i][1] > 0), ans = ions.filter(i => TT.ecIons[i][1] < 0);
    const metal = i => i.replace(/\d?\+$/, '');
    const cathode = C.molten ? cats[0] : cats.slice().sort((a, b) => SERIES.indexOf(metal(b)) - SERIES.indexOf(metal(a)))[0];
    const anode = C.anode === 'copper' ? 'Cu' : C.molten ? ans[0] : (C.conc && ans.includes('Cl-') ? 'Cl-' : 'OH-');
    return { cathode, anode };
  };
  TT.ecProducts = key => {
    const C = TT.ecCells[key], { cathode, anode } = TT.ecDischarge(key), L = i => TT.ecIons[i][0];
    const others = sign => Object.keys(C.ions).filter(i => Math.sign(TT.ecIons[i][1]) === sign);
    const cWhy = C.molten ? `The only positive ions are ${L(cathode)}, so they move to the cathode and gain electrons.`
      : others(1).length === 1 ? `${L(cathode)} is the only positive ion, so it gains electrons at the cathode.`
      : `${others(1).map(L).join(' and ')} all move to the cathode. ${cathode === 'Cu2+' ? 'Copper is below hydrogen in the reactivity series' : 'Hydrogen is below sodium in the reactivity series'}, so ${L(cathode)} ions are discharged in preference; ${others(1).filter(i => i !== cathode).map(L).join(', ')} stay in solution.`;
    const aWhy = anode === 'Cu' ? 'The copper anode itself is oxidised: copper atoms lose electrons and go into solution as Cu²⁺ ions, instead of OH⁻ being discharged.'
      : C.molten ? `The only negative ions are ${L(anode)}, so they move to the anode and lose electrons.`
      : anode === 'Cl-' ? 'Cl⁻ and OH⁻ both move to the anode. Cl⁻ ions are in a much higher concentration, so Cl⁻ is discharged in preference.'
      : `${others(-1).map(L).join(' and ')} move to the anode. ${others(-1).includes('Cl-') ? 'In a dilute solution OH⁻ ions are discharged in preference to Cl⁻.' : 'OH⁻ ions are discharged in preference; sulfate ions are not discharged.'}`;
    const REM = {
      pbbr2: 'Lead(II) bromide is used up. It must be molten (or dissolved) so its ions are free to move; the solid does not conduct.',
      naclConc: 'Na⁺ and OH⁻ ions are left behind, so the solution becomes sodium hydroxide (alkaline).',
      naclDil: 'Water is decomposed: hydrogen and oxygen form in a 2 : 1 volume ratio, and the sodium chloride solution becomes more concentrated.',
      cuso4C: 'Cu²⁺ ions are removed, so the blue colour fades. H⁺ and SO₄²⁻ are left, so the solution becomes acidic (sulfuric acid).',
      cuso4Cu: 'Each Cu²⁺ ion discharged at the cathode is replaced by one from the anode, so the blue colour stays the same. The cathode gains the mass the anode loses: this is how copper is purified and objects are electroplated.',
      h2so4: 'Water is decomposed: hydrogen and oxygen form in a 2 : 1 volume ratio, so the acid becomes more concentrated.',
    };
    const side = (ion, why) => ({ ion, product: HALF[ion][0], eq: HALF[ion][1], e: HALF[ion][2], obs: HALF[ion][3], why });
    return { cathode: side(cathode, cWhy), anode: side(anode, aWhy), remains: REM[key] };
  };
  // Atoms and charge both balance in a half-equation such as "4OH⁻ → 2H₂O + O₂ + 4e⁻".
  TT.ecBalanced = eq => {
    const SUP = { '¹': 1, '²': 2, '³': 3, '⁴': 4 };
    const side = str => {
      const atoms = {}; let charge = 0;
      for (const term of str.split(' + ').map(x => x.trim())) {
        const m = term.match(/^(\d*)(.+)$/), k = +(m[1] || 1); let sp = m[2];
        if (sp === 'e⁻') { charge -= k; continue; }
        const q = sp.match(/([¹²³⁴]?)([⁺⁻])$/);
        if (q) { charge += k * (SUP[q[1]] || 1) * (q[2] === '⁺' ? 1 : -1); sp = sp.slice(0, -q[0].length); }
        sp = sp.replace(/[₀-₉]/g, d => '₀₁₂₃₄₅₆₇₈₉'.indexOf(d));
        for (const [, e, n] of sp.matchAll(/([A-Z][a-z]?)(\d*)/g)) atoms[e] = (atoms[e] || 0) + k * (+n || 1);
      }
      return { charge, atoms: JSON.stringify(Object.entries(atoms).sort()) };
    };
    const [a, b] = eq.split('→').map(side);
    return a.charge === b.charge && a.atoms === b.atoms;
  };

  // One challenge {q, a, o, why?} at level 1 Easy, 2 Medium (the original), 3 Hard. The right button is the option equal to a.
  const uq = a => [...new Set(a.map(String))];
  TT.ecQ = lv => {
    const PRODS = ['hydrogen', 'oxygen', 'chlorine', 'copper', 'sodium', 'bromine', 'lead'];
    if (lv === 1) {
      if (TT.rint(0, 1)) { const [q, a, o, why] = TT.pick([['Positive ions move to which electrode?', 'the cathode (negative)', ['the cathode (negative)', 'the anode (positive)'], 'Opposite charges attract.'], ['Negative ions move to which electrode?', 'the anode (positive)', ['the cathode (negative)', 'the anode (positive)'], 'Opposite charges attract.'],
        ['Why must lead(II) bromide be molten to be electrolysed?', 'so its ions are free to move', ['so its ions are free to move', 'so it can make electrons', 'so it is hot enough to react'], 'In the solid the ions are held in fixed positions.'], ['Metals and hydrogen form at which electrode?', 'the cathode', ['the cathode', 'the anode'], 'Positive ions gain electrons at the cathode.']]); return { q, a, o: o.slice(), why }; }
      const pr = TT.ecProducts('pbbr2'), side = TT.pick(['cathode', 'anode']), ans = pr[side].product;
      return { q: `Electrolysis of molten lead(II) bromide: what forms at the ${side}?`, a: ans, o: ['lead', 'bromine', 'hydrogen'], why: pr[side].why };
    }
    if (lv === 2) {
      const k = TT.pick(Object.keys(TT.ecCells)), C = TT.ecCells[k], pr = TT.ecProducts(k), side = TT.pick(['cathode', 'anode']), ans = pr[side].product;
      if (Math.random() < 0.5) return { q: `Electrolysis of ${C.short}: what forms at the ${side}?`, a: ans, o: uq([ans, ...PRODS]).slice(0, 4) };
      const eqs = [...new Set(Object.keys(TT.ecCells).flatMap(c => { const p = TT.ecProducts(c); return [p.cathode.eq, p.anode.eq]; }))];
      return { q: `Electrolysis of ${C.short}: which half-equation happens at the ${side}?`, a: pr[side].eq, o: uq([pr[side].eq, ...TT.shuffle(eqs.filter(e => e !== pr[side].eq)).slice(0, 3)]) };
    }
    const k = TT.pick(['gas', 'moles', 'mass', 'change', 'new']);
    if (k === 'gas') {
      const [key, c, an, r] = TT.pick([['h2so4', 'hydrogen', 'oxygen', 0.5], ['naclDil', 'hydrogen', 'oxygen', 0.5], ['naclConc', 'hydrogen', 'chlorine', 1]]), v = TT.pick([20, 24, 30, 36, 40, 50, 60]), f = x => x + ' cm³';
      const rev = TT.rint(0, 1), [gi, go, ans] = rev ? [an, c, v / r] : [c, an, v * r];
      return { q: `In the electrolysis of ${TT.ecCells[key].short}, ${v} cm³ of ${gi} is collected. What volume of ${go} forms at the same time (same conditions)?`, a: f(ans), o: uq([ans, v, v * 2, v / 2, v * 4].map(f)).slice(0, 4),
        why: r === 1 ? 'Both 2H⁺ + 2e⁻ → H₂ and 2Cl⁻ → Cl₂ + 2e⁻ use 2 electrons, so the volumes are equal.' : 'H₂ needs 2 electrons but O₂ needs 4, so for the same charge the volume of hydrogen is twice that of oxygen.' };
    }
    if (k === 'moles') {
      const [ion, sp] = TT.pick([['Cu2+', 'copper'], ['Pb2+', 'lead'], ['H+', 'hydrogen gas'], ['Cl-', 'chlorine gas'], ['OH-', 'oxygen gas'], ['Br-', 'bromine']]), e = HALF[ion][2], n = TT.pick([0.05, 0.1, 0.2, 0.25, 0.5]), f = x => +x.toFixed(3) + ' mol';
      return { q: `${HALF[ion][1]}. How many moles of electrons are transferred to make ${n} mol of ${sp}?`, a: f(n * e), o: uq([n * e, n, n / e, n * e * 2].map(f)), why: `${e} mol of electrons per mol of product: ${n} × ${e} = ${f(n * e)}.` };
    }
    if (k === 'mass') {
      const [ion, M, nm] = TT.pick([['Cu2+', 64, 'copper'], ['Pb2+', 207, 'lead']]), ne = TT.pick([0.02, 0.05, 0.1, 0.2, 0.4]), m = +(ne / 2 * M).toFixed(2), f = x => +x.toFixed(2) + ' g';
      return { q: `${HALF[ion][1]}. ${ne} mol of electrons pass through the cell. What mass of ${nm} is deposited at the cathode? (Ar of ${nm} = ${M})`, a: f(m), o: uq([m, ne * M, ne * 2 * M, m / 2].map(f)), why: `${ne} ÷ 2 = ${+(ne / 2).toFixed(3)} mol of ${nm}; × ${M} = ${f(m)}.` };
    }
    if (k === 'change') {
      const [q, a, o, why] = TT.pick([['What happens to the pH of concentrated sodium chloride solution during electrolysis?', 'it rises', ['it rises', 'it falls', 'it stays the same'], 'H⁺ and Cl⁻ are removed, leaving Na⁺ and OH⁻: sodium hydroxide forms.'],
        ['What happens to the pH of copper(II) sulfate solution electrolysed with carbon electrodes?', 'it falls', ['it rises', 'it falls', 'it stays the same'], 'Cu²⁺ and OH⁻ are removed, leaving H⁺ and SO₄²⁻: sulfuric acid forms.'],
        ['Copper(II) sulfate solution is electrolysed with copper electrodes. What happens to the blue colour?', 'it stays the same', ['it fades', 'it gets darker', 'it stays the same'], 'Every Cu²⁺ discharged at the cathode is replaced by one from the copper anode.'],
        ['Copper(II) sulfate solution is electrolysed with carbon electrodes. What happens to the blue colour?', 'it fades', ['it fades', 'it gets darker', 'it stays the same'], 'Cu²⁺ ions are removed from the solution as copper.'],
        ['Dilute sulfuric acid is electrolysed for a long time. What happens to the concentration of the acid?', 'it increases', ['it increases', 'it decreases', 'it stays the same'], 'Only water is decomposed (to hydrogen and oxygen), so the acid gets more concentrated.']]);
      return { q, a, o: o.slice(), why };
    }
    const [name, cat, an, why] = TT.pick([['molten sodium chloride', 'sodium', 'chlorine', 'Molten: Na⁺ and Cl⁻ are the only ions.'], ['molten aluminium oxide', 'aluminium', 'oxygen', 'Molten: Al³⁺ and O²⁻ are the only ions.'],
      ['aqueous silver nitrate (carbon electrodes)', 'silver', 'oxygen', 'Silver is below hydrogen, so Ag⁺ is discharged; nitrate is not, so OH⁻ gives oxygen.'], ['concentrated aqueous potassium iodide', 'hydrogen', 'iodine', 'Potassium is above hydrogen, so H⁺ is discharged; the halide is concentrated, so I⁻ is discharged.'],
      ['concentrated hydrochloric acid', 'hydrogen', 'chlorine', 'H⁺ is the only positive ion; Cl⁻ is concentrated, so it is discharged.'], ['dilute aqueous potassium nitrate', 'hydrogen', 'oxygen', 'K is above H so H⁺ is discharged; nitrate is not discharged, so OH⁻ is.'],
      ['concentrated aqueous copper(II) chloride (carbon electrodes)', 'copper', 'chlorine', 'Cu is below H, so Cu²⁺ is discharged; Cl⁻ is concentrated, so chlorine forms.']]);
    const side = TT.pick(['cathode', 'anode']), ans = side === 'cathode' ? cat : an, pool = ['hydrogen', 'oxygen', 'chlorine', 'sodium', 'potassium', 'silver', 'copper', 'aluminium', 'iodine', 'nitrogen'];
    return { q: `Predict: in the electrolysis of ${name}, what forms at the ${side}?`, a: ans, o: uq([ans, cat, an, ...TT.shuffle(pool)]).slice(0, 4), why };
  };

  TT.tools.electrolysis = {
    name: 'Electrolysis cell', subject: 'Chemistry', level: 'Sec 3–4',
    blurb: 'Choose an electrolyte and watch ions move to the electrodes: see what forms at each electrode, the half-equations and why (selective discharge).',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      let key = 'naclConc', playing = !still, last = 0, quiz = null, W;
      el.innerHTML = `<style>
        .ec-svg{width:100%;display:block;background:#fff;border:2px solid var(--line);border-radius:16px}
        .ec-svg text{font:700 12px Nunito,sans-serif;fill:#14161f;text-anchor:middle}.ec-svg .ec-i{font:800 9.5px Nunito,sans-serif;fill:#fff;dominant-baseline:central}
        .ec-svg .ec-big{font-size:14px;font-weight:800}
        .ec-side{border-left:6px solid;padding-left:10px;margin:10px 0}.ec-eq{font:600 20px Fredoka,sans-serif}
      </style>
      <div class="split">
        <div><svg class="ec-svg" id="ec-pic" viewBox="0 0 520 360" role="img"><g id="ec-st"></g><g id="ec-dy"></g><g id="ec-fg"></g></svg>
          <ul class="facts" id="ec-facts" style="margin-top:8px"></ul></div>
        <div class="panel">
          <label for="ec-cell">Electrolyte</label><select id="ec-cell">${Object.entries(TT.ecCells).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('')}</select>
          <div class="row"><button class="pri" id="ec-play">Pause</button><button id="ec-re">Restart</button>${TT.speedRow()}</div>
          <div class="ec-side" style="border-color:#d6336c"><b>Cathode (−): <span id="ec-cp"></span></b><div class="ec-eq" id="ec-ce"></div><p class="note" id="ec-co"></p><p id="ec-cw"></p></div>
          <div class="ec-side" style="border-color:#1c7ed6"><b>Anode (+): <span id="ec-ap"></span></b><div class="ec-eq" id="ec-ae"></div><p class="note" id="ec-ao"></p><p id="ec-aw"></p></div>
          <p class="note"><b>Left behind:</b> <span id="ec-rem"></span></p>
          <div class="card"><b>Challenge</b><p id="ec-q">Press New question.</p><div class="row" id="ec-o"></div><div class="row"><button class="pri" id="ec-new">New question</button>${TT.levelSel('ec')}</div><p id="ec-r" aria-live="polite"></p></div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id);
      const AX = 178, CX = 342, TOP = 178, BOT = 322, LEFT = 112, RIGHT = 408;
      const PATH = [[AX, 112], [AX, 46], [250, 46], [270, 46], [CX, 46], [CX, 112]];
      const along = f => { // point at fraction f along the wire (anode → battery → cathode)
        const L = PATH.slice(1).map((p, i) => Math.hypot(p[0] - PATH[i][0], p[1] - PATH[i][1])), tot = L.reduce((a, b) => a + b, 0); let d = f * tot;
        for (let i = 0; i < L.length; i++) { if (d <= L[i]) { const r = d / L[i]; return [PATH[i][0] + (PATH[i + 1][0] - PATH[i][0]) * r, PATH[i][1] + (PATH[i + 1][1] - PATH[i][1]) * r]; } d -= L[i]; }
        return PATH.at(-1);
      };
      const staticLayer = () => {
        const C = TT.ecCells[key], cu = C.anode === 'copper';
        const grad = (id, a, b) => `<linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient>`;
        $('ec-st').innerHTML = `<defs>${grad('ec-carbon', '#2b2f36', '#6c727d')}${grad('ec-cu', '#9a5326', '#e3a06b')}
          <linearGradient id="ec-glass" x1="0" x2="1"><stop offset="0" stop-color="#dde8f4" stop-opacity=".9"/><stop offset=".5" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#d0dded" stop-opacity=".9"/></linearGradient>
          <radialGradient id="ec-flame" cx=".5" cy=".85" r=".85"><stop offset="0" stop-color="#e7f5ff"/><stop offset=".4" stop-color="#4dabf7"/><stop offset="1" stop-color="#1864ab" stop-opacity="0"/></radialGradient>
          ${Object.entries(TT.ecIons).map(([k, [, , c]]) => `<radialGradient id="ec-g${k.replace(/\W/g, '')}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".3" stop-color="${c}"/><stop offset="1" stop-color="${c}"/></radialGradient>`).join('')}
          <filter id="ec-sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-opacity=".2"/></filter><filter id="ec-blur"><feGaussianBlur stdDeviation="5"/></filter></defs>
          <ellipse cx="260" cy="${C.molten ? 352 : 340}" rx="170" ry="8" fill="#14161f" opacity=".16" filter="url(#ec-blur)"/>
          ${C.molten ? `<path d="M260 334 C274 344 272 356 260 358 C248 356 246 344 260 334Z" fill="url(#ec-flame)"/><text x="330" y="352" style="font-size:11px;fill:#4a5060">heat keeps it molten</text>` : ''}
          <path d="${PATH.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join('')}" fill="none" stroke="#343a40" stroke-width="3" stroke-linejoin="round"/>
          <rect x="236" y="28" width="48" height="36" fill="#fff"/><line x1="250" y1="24" x2="250" y2="68" stroke="#14161f" stroke-width="3"/><line x1="270" y1="34" x2="270" y2="58" stroke="#14161f" stroke-width="6"/>
          <text x="238" y="22" class="ec-big">+</text><text x="282" y="22" class="ec-big">−</text><text x="260" y="88" style="fill:#4a5060">d.c. supply</text>
          <text x="${AX}" y="104" style="fill:#1c7ed6;text-anchor:end" dx="-14">anode (+)</text><text x="${CX}" y="104" style="fill:#d6336c;text-anchor:start" dx="14">cathode (−)</text>
          <text x="${AX}" y="352" style="font-size:11px;fill:#4a5060">${cu ? 'copper' : 'carbon'}</text><text x="${CX}" y="352" style="font-size:11px;fill:#4a5060">${cu ? 'copper' : 'carbon'}</text>`;
        $('ec-fg').innerHTML = `<path d="M100 150 V318 Q100 334 116 334 H404 Q420 334 420 318 V150" fill="url(#ec-glass)" fill-opacity=".35" stroke="#7d8da1" stroke-width="3" stroke-linejoin="round"/>
          <path d="M110 160 V312" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/><text x="460" y="250" style="font-size:11px;fill:#4a5060">${C.molten ? 'molten' : 'solution'}</text>`;
      };
      // ---- Simulation state ----
      const reset = () => {
        const C = TT.ecCells[key];
        W = { ions: [], bubbles: [], fumes: [], drops: [], e: 0, cE: 0, aE: 0, dep: 0, anodeLoss: 0, pool: 0, gasC: 0, gasA: 0, cu0: C.ions['Cu2+'] || 0, flash: [], wire: 0 };
        for (const [k, n] of Object.entries(C.ions)) for (let i = 0; i < n; i++) W.ions.push(spawn(k));
      };
      const spawn = (k, x, y) => ({ k, x: x ?? LEFT + 14 + Math.random() * (RIGHT - LEFT - 28), y: y ?? TOP + 14 + Math.random() * (BOT - TOP - 28), a: Math.random() * 6.28 });
      const P = () => TT.ecProducts(key);
      const discharge = (side, ion) => {
        const ex = side === 'c' ? CX : AX, list = W.ions.filter(i => i.k === ion).sort((p, q) => Math.abs(p.x - ex) - Math.abs(q.x - ex));
        const C = TT.ecCells[key], n = ion === 'OH-' ? 4 : 2 / Math.abs(TT.ecIons[ion][1]);
        for (const it of list.slice(0, n)) {
          W.flash.push({ x: it.x, y: it.y, life: .4 });
          W.ions.splice(W.ions.indexOf(it), 1);
          // Keep the bulk supplied: water keeps making H⁺/OH⁻; Cu²⁺ is not replaced on carbon electrodes (the blue fades) but H⁺ builds up instead.
          const left = W.ions.filter(i => i.k === ion).length;
          if (ion === 'Cu2+' && C.anode === 'copper') continue; // replaced by the dissolving anode
          if (ion === 'Cu2+' && left > 1) W.ions.push(spawn('H+', AX + 20, TOP + 40 + Math.random() * 100));
          else W.ions.push(spawn(ion));
        }
      };
      const surfaceY = () => TOP + 8;
      const tick = dt => {
        const C = TT.ecCells[key], pr = P();
        W.wire = (W.wire + dt * 0.25) % 1;
        W.e += dt * 2.4;
        while (W.e >= 1) {
          W.e--; W.cE++; W.aE++;
          if (W.cE >= pr.cathode.e) { W.cE -= pr.cathode.e; discharge('c', pr.cathode.ion);
            if (pr.cathode.ion === 'H+') { W.gasC++; W.bubbles.push({ x: CX + (Math.random() < .5 ? -12 : 12), y: TOP + 30 + Math.random() * 110, r: 3 + Math.random() * 2.5, col: '#ffffff' }); }
            else if (pr.cathode.ion === 'Cu2+') W.dep++;
            else W.drops.push({ x: CX + (Math.random() - .5) * 10, y: 300 }); }
          if (W.aE >= pr.anode.e) { W.aE -= pr.anode.e;
            if (pr.anode.ion === 'Cu') { W.anodeLoss++; W.ions.push(spawn('Cu2+', AX + (Math.random() < .5 ? -14 : 14), TOP + 30 + Math.random() * 110)); }
            else { discharge('a', pr.anode.ion);
              if (pr.anode.ion === 'Br-') W.fumes.push({ x: AX + (Math.random() - .5) * 16, y: surfaceY(), life: 2.5 });
              else { W.gasA++; W.bubbles.push({ x: AX + (Math.random() < .5 ? -12 : 12), y: TOP + 30 + Math.random() * 110, r: 3 + Math.random() * 2.5, col: pr.anode.ion === 'Cl-' ? '#c5e46a' : '#ffffff' }); } } }
        }
        const sp = C.molten ? 26 : 34;
        for (const it of W.ions) {
          const q = TT.ecIons[it.k][1], tx = q > 0 ? CX : AX;
          it.a += (Math.random() - .5) * 3 * dt;
          let vx = Math.cos(it.a) * sp + Math.sign(tx - it.x) * 22 * Math.abs(q) ** .3, vy = Math.sin(it.a) * sp;
          if (Math.abs(tx - it.x) < 22) vx = Math.cos(it.a) * sp; // spectators hover near the electrode
          it.x += vx * dt; it.y += vy * dt;
          if (it.x < LEFT) { it.x = LEFT; it.a = Math.PI - it.a; } if (it.x > RIGHT) { it.x = RIGHT; it.a = Math.PI - it.a; }
          if (it.y < TOP + 12) { it.y = TOP + 12; it.a = -it.a; } if (it.y > BOT) { it.y = BOT; it.a = -it.a; }
          for (const ex of [AX, CX]) if (Math.abs(it.x - ex) < 20 && it.y > 110) it.x = ex + (it.x < ex ? -20 : 20);
        }
        W.bubbles = W.bubbles.filter(b => (b.y -= (40 + b.r * 6) * dt) > surfaceY());
        W.fumes = W.fumes.filter(f => (f.life -= dt) > 0 && (f.y -= 18 * dt, f.x += Math.sin(f.life * 3) * 0.4, true));
        W.drops = W.drops.filter(d => { d.y += 60 * dt; if (d.y > BOT + 4) { W.pool++; return false; } return true; });
        W.flash = W.flash.filter(f => (f.life -= dt) > 0);
      };
      const draw = () => {
        const C = TT.ecCells[key], pr = P(), cu = C.anode === 'copper';
        const blue = W.cu0 ? (W.ions.filter(i => i.k === 'Cu2+').length / W.cu0) : 0;
        const liq = C.liq === '#4aa3df' ? `rgba(74,163,223,${(0.12 + 0.6 * Math.min(1, blue)).toFixed(2)})` : C.liq;
        const aw = cu ? Math.max(6, 16 - W.anodeLoss * 0.25) : 16, dep = Math.min(7, W.dep * 0.25);
        let g = `<path d="M103 ${TOP} V318 Q103 331 116 331 H404 Q417 331 417 318 V${TOP}Z" fill="${liq}"/><path d="M103 ${TOP} H417" stroke="#7d8da1" stroke-opacity=".5" stroke-width="2"/>`;
        if (W.pool) g += `<ellipse cx="${CX}" cy="326" rx="${Math.min(44, 8 + W.pool * 1.2)}" ry="${Math.min(6, 2 + W.pool * .15)}" fill="#adb5bd" stroke="#6c757d"/>`;
        g += `<rect x="${AX - aw / 2}" y="112" width="${aw}" height="${(cu ? 186 : 190)}" rx="3" fill="url(#${cu ? 'ec-cu' : 'ec-carbon'})" filter="url(#ec-sh)"/>
          <rect x="${CX - 8}" y="112" width="16" height="190" rx="3" fill="url(#${cu ? 'ec-cu' : 'ec-carbon'})" filter="url(#ec-sh)"/>`;
        if (dep) g += `<rect x="${CX - 8 - dep}" y="${TOP + 2}" width="${16 + 2 * dep}" height="${302 - TOP}" rx="4" fill="url(#ec-cu)" opacity=".95"/>`;
        // Electrons in the wire: from the anode, through the supply, to the cathode.
        for (let i = 0; i < 9; i++) { const [x, y] = along((W.wire + i / 9) % 1); g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="#ffd43b" stroke="#e67700"/>`; }
        g += W.ions.map(it => { const [t, , c] = TT.ecIons[it.k]; return `<g transform="translate(${it.x.toFixed(1)} ${it.y.toFixed(1)})"><circle r="${t.length > 3 ? 14 : 12}" fill="url(#ec-g${it.k.replace(/\W/g, '')})" stroke="${c}" stroke-width="1"/><text class="ec-i">${t}</text></g>`; }).join('');
        g += W.flash.map(f => `<circle cx="${f.x}" cy="${f.y}" r="${(18 - f.life * 30).toFixed(1)}" fill="none" stroke="#ffd43b" stroke-width="3" opacity="${(f.life * 2.5).toFixed(2)}"/>`).join('');
        g += W.bubbles.map(b => `<circle cx="${b.x.toFixed(1)}" cy="${b.y.toFixed(1)}" r="${b.r.toFixed(1)}" fill="${b.col}" fill-opacity=".85" stroke="#5c7cfa" stroke-opacity=".6"/>`).join('');
        g += W.drops.map(d => `<circle cx="${d.x.toFixed(1)}" cy="${d.y.toFixed(1)}" r="3.5" fill="#adb5bd" stroke="#6c757d"/>`).join('');
        g += W.fumes.map(f => `<circle cx="${f.x.toFixed(1)}" cy="${f.y.toFixed(1)}" r="${(16 - f.life * 4).toFixed(1)}" fill="#a0461e" opacity="${(f.life / 2.5 * .5).toFixed(2)}" filter="url(#ec-blur)"/>`).join('');
        $('ec-dy').innerHTML = g;
        const vol = n => (n * 2).toFixed(0);
        $('ec-facts').innerHTML = `<li>Positive ions drift to the <b>cathode (−)</b>, negative ions to the <b>anode (+)</b>. Electrons (yellow) flow through the wires from the anode to the cathode.</li>`
          + (pr.cathode.ion === 'H+' && pr.anode.ion === 'OH-' ? `<li>Gas collected: hydrogen ${vol(W.gasC)} cm³, oxygen ${vol(W.gasA)} cm³ (about 2 : 1, because 4 electrons make 2 H₂ but only 1 O₂).</li>`
            : pr.cathode.ion === 'H+' ? `<li>Gas collected: hydrogen ${vol(W.gasC)} cm³, chlorine ${vol(W.gasA)} cm³ (1 : 1, each needs 2 electrons; some chlorine dissolves in practice).</li>` : '')
          + (pr.cathode.ion === 'Cu2+' ? `<li>Cathode has gained ${(W.dep * 0.01).toFixed(2)} g of copper${cu ? `; anode has lost ${(W.anodeLoss * 0.01).toFixed(2)} g` : ''}.</li>` : '');
      };
      const show = () => {
        const C = TT.ecCells[key], pr = P();
        $('ec-pic').setAttribute('aria-label', `Electrolysis of ${C.name}`);
        $('ec-cp').textContent = pr.cathode.product; $('ec-ce').textContent = pr.cathode.eq; $('ec-co').textContent = pr.cathode.obs; $('ec-cw').textContent = pr.cathode.why;
        $('ec-ap').textContent = pr.anode.product; $('ec-ae').textContent = pr.anode.eq; $('ec-ao').textContent = pr.anode.obs; $('ec-aw').textContent = pr.anode.why;
        $('ec-rem').textContent = pr.remains; $('ec-play').textContent = playing ? 'Pause' : 'Play';
      };
      const start = () => { reset(); staticLayer(); show(); if (still) for (let i = 0; i < 120; i++) tick(0.05); draw(); };
      $('ec-cell').value = key;
      $('ec-cell').onchange = e => { key = e.target.value; start(); };
      $('ec-play').onclick = () => { playing = !playing; show(); };
      $('ec-re').onclick = start;
      const frame = ts => {
        if (!el.isConnected) return;
        const dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
        if (playing) { tick(dt * (TT.speed || 1)); draw(); }
        requestAnimationFrame(frame);
      };
      // ---- Challenge ----
      $('ec-new').onclick = () => {
        quiz = TT.ecQ(TT.level('ec')); $('ec-q').textContent = quiz.q; $('ec-r').textContent = '';
        $('ec-o').innerHTML = TT.shuffle(quiz.o).map(x => `<button data-o="${TT.esc(x)}">${TT.esc(x)}</button>`).join('');
        $('ec-o').querySelectorAll('button').forEach(b => b.onclick = () => { const ok = b.dataset.o === quiz.a; $('ec-r').textContent = (ok ? 'Correct!' : `No: ${quiz.a}.`) + (quiz.why ? ' ' + quiz.why : ''); $('ec-r').className = ok ? 'ok' : 'bad'; });
      };
      start(); requestAnimationFrame(frame);
    }
  };

  // Printable worksheet question (worksheet.js): multiple choice.
  TT.qmakers.electrolysis = { make: lv => { const c = TT.ecQ(lv); return { q: c.q, a: String(c.a), choices: TT.shuffle([...new Set(c.o.map(String))]) }; } };
})(globalThis.TT = globalThis.TT || {});
