(TT => {
  // ===== Pure logic (TT.cr), tested by checks/chemrules.js. TT.parseFormula comes from balance.js. =====
  const cr = TT.cr = TT.cr || {};
  const SUB = s => String(s).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
  const SUP = n => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const sgn = x => (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x);

  // ---- 1. Solubility of salts (O-level rules) ----
  // [label, name, charge, formula part]
  cr.cations = {
    'Na+': ['Na⁺', 'sodium', 1, 'Na'], 'K+': ['K⁺', 'potassium', 1, 'K'], 'NH4+': ['NH₄⁺', 'ammonium', 1, 'NH4'],
    'Ca2+': ['Ca²⁺', 'calcium', 2, 'Ca'], 'Ba2+': ['Ba²⁺', 'barium', 2, 'Ba'], 'Mg2+': ['Mg²⁺', 'magnesium', 2, 'Mg'],
    'Al3+': ['Al³⁺', 'aluminium', 3, 'Al'], 'Zn2+': ['Zn²⁺', 'zinc', 2, 'Zn'], 'Fe2+': ['Fe²⁺', 'iron(II)', 2, 'Fe'],
    'Fe3+': ['Fe³⁺', 'iron(III)', 3, 'Fe'], 'Pb2+': ['Pb²⁺', 'lead(II)', 2, 'Pb'], 'Cu2+': ['Cu²⁺', 'copper(II)', 2, 'Cu'], 'Ag+': ['Ag⁺', 'silver', 1, 'Ag'],
  };
  cr.anions = {
    'NO3-': ['NO₃⁻', 'nitrate', 1, 'NO3'], 'Cl-': ['Cl⁻', 'chloride', 1, 'Cl'], 'SO42-': ['SO₄²⁻', 'sulfate', 2, 'SO4'],
    'CO32-': ['CO₃²⁻', 'carbonate', 2, 'CO3'], 'OH-': ['OH⁻', 'hydroxide', 1, 'OH'], 'O2-': ['O²⁻', 'oxide', 2, 'O'],
  };
  cr.formula = (c, a) => {
    const [, , qc, fc] = cr.cations[c], [, , qa, fa] = cr.anions[a], l = qc * qa / gcd(qc, qa);
    const part = (f, n) => n === 1 ? f : /\d|[A-Z].*[A-Z]/.test(f) ? `(${f})${n}` : f + n;
    return part(fc, l / qc) + part(fa, l / qa);
  };
  const ALWAYS = ['Na+', 'K+', 'NH4+'];
  // s: 'soluble' | 'insoluble' | 'slightly' | null (no such stable solid at O-level).
  cr.soluble = (c, a) => {
    const C = cr.cations[c], A = cr.anions[a];
    if (!C || !A) throw new Error('Unknown ion: ' + c + ' ' + a);
    const base = a === 'OH-' || a === 'O2-', name = `${C[1]} ${A[1]}`;
    const r = (s, rule) => ({ s, rule, name, formula: cr.formula(c, a) });
    if (c === 'NH4+' && base) return r(null, 'There is no solid ammonium hydroxide or oxide: "ammonium hydroxide" is just aqueous ammonia, NH₃(aq).');
    if ((c === 'Al3+' || c === 'Fe3+') && a === 'CO32-') return r(null, `${cap(C[1])} carbonate does not exist as a stable solid, so it is not in the O-level rules.`);
    if (c === 'Ag+' && a === 'OH-') return r(null, 'Silver hydroxide is not stable: OH⁻ ions and Ag⁺ ions give brown silver oxide, Ag₂O, instead.');
    if (c === 'Ba2+' && base) return r(null, 'Barium hydroxide is outside the O-level rule (it is in fact fairly soluble), so it is not tested.');
    if (ALWAYS.includes(c)) return r('soluble', base ? `${cap(C[1])} hydroxide is soluble: it is an alkali${a === 'O2-' ? ' (the oxide reacts with water to make it)' : ''}.` : 'All sodium, potassium and ammonium salts are soluble.');
    if (a === 'NO3-') return r('soluble', 'All nitrates are soluble.');
    if (a === 'Cl-') return ['Ag+', 'Pb2+'].includes(c) ? r('insoluble', 'Chlorides are soluble except silver chloride and lead(II) chloride.') : r('soluble', 'All chlorides are soluble except AgCl and PbCl₂.');
    if (a === 'SO42-') return ['Ba2+', 'Pb2+'].includes(c) ? r('insoluble', 'Sulfates are soluble except barium sulfate, lead(II) sulfate (and calcium sulfate, which is slightly soluble).')
      : c === 'Ca2+' ? r('slightly', 'Calcium sulfate is only slightly soluble: one of the sulfate exceptions.') : r('soluble', 'All sulfates are soluble except BaSO₄, PbSO₄ and CaSO₄ (slightly).');
    if (a === 'CO32-') return r('insoluble', 'Carbonates are insoluble except sodium, potassium and ammonium carbonate.');
    if (c === 'Ca2+') return r('slightly', a === 'OH-' ? 'Calcium hydroxide is slightly soluble: its solution is limewater.' : 'Calcium oxide reacts with water to give calcium hydroxide, which is only slightly soluble.');
    return r('insoluble', 'Hydroxides and oxides are insoluble except those of sodium and potassium (and calcium, slightly).');
  };
  const ACID = { 'NO3-': 'nitric acid', 'Cl-': 'hydrochloric acid', 'SO42-': 'sulfuric acid' };
  const ALKALI = { 'Na+': 'sodium hydroxide', 'K+': 'potassium hydroxide', 'NH4+': 'aqueous ammonia' };
  cr.methods = { titration: 'Titration', excess: 'Excess solid + filter', precipitation: 'Precipitation' };
  // Which salt-preparation method follows from the solubility.
  cr.prep = (c, a) => {
    const S = cr.soluble(c, a), C = cr.cations[c], A = cr.anions[a], N = cap(S.name);
    if (!S.s) return { method: null, how: S.rule };
    if (a === 'OH-' || a === 'O2-') return { method: null, how: `${N} is a base, not a salt: it is what you react with an acid to make a salt.` };
    if (S.s !== 'soluble') return { method: 'precipitation', how: `${N} is ${S.s === 'slightly' ? 'only slightly soluble' : 'insoluble'}, so make it by precipitation: mix aqueous ${C[1]} nitrate with aqueous sodium ${A[1]}, filter, wash the residue with distilled water and dry it between filter papers.` };
    if (a === 'CO32-') return { method: null, how: `${N} is soluble, but carbonates are not made from an acid, so it is not prepared this way at O-level.` };
    if (ALWAYS.includes(c)) return { method: 'titration', how: `${N} is soluble and so are both reactants (dilute ${ACID[a]} and ${ALKALI[c]}), so you cannot add one in excess and filter it off. Titrate with an indicator to find the exact volumes, repeat without the indicator, then crystallise.` };
    // Metals are not used with nitric acid at O-level (it does not give hydrogen).
    const metal = a !== 'NO3-' && { 'Mg2+': 'magnesium', 'Zn2+': 'zinc', 'Fe2+': 'iron' }[c];
    const solids = [cr.soluble(c, 'O2-').s === 'insoluble' && 'oxide', cr.soluble(c, 'CO32-').s === 'insoluble' && 'carbonate'].filter(Boolean);
    return { method: 'excess', how: `${N} is soluble but ${C[1]} ${solids.join(' and ')} ${solids.length > 1 ? 'are' : 'is'} insoluble: add an excess of the ${solids.join(' or ')}${metal ? ` (or ${metal} metal)` : ''} to warm dilute ${ACID[a]} until no more reacts, filter off the excess, then crystallise the filtrate.` };
  };

  // ---- 2. Reactivity series ----
  cr.series = ['K', 'Na', 'Ca', 'Mg', 'Al', 'C', 'Zn', 'Fe', 'Pb', 'H', 'Cu', 'Ag', 'Au'];
  cr.mnemonic = ['Please', 'Send', 'Cats', 'Monkeys', 'And', 'Cute', 'Zebras', 'Into', 'Lovely', 'Happy', 'Cages', 'Safely', 'Guarded'];
  // A metal (or H) displaces another from its compounds if it is higher in the series.
  cr.displaces = (a, b) => {
    const i = cr.series.indexOf(a), j = cr.series.indexOf(b);
    if (i < 0 || j < 0 || a === 'C' || b === 'C') throw new Error('Pick two metals (or H) from the series.');
    return i < j;
  };
  cr.extraction = m => {
    const i = cr.series.indexOf(m);
    if (i < 0 || m === 'C' || m === 'H') throw new Error('Pick a metal.');
    return m === 'Ag' || m === 'Au' ? 'native' : i < cr.series.indexOf('C') ? 'electrolysis' : 'carbon';
  };
  cr.extractText = { electrolysis: 'Electrolysis of the molten compound', carbon: 'Reduction of the oxide with carbon', native: 'Found uncombined (native)' };
  // [name, cold water, steam, dilute acid, extraction note]
  cr.metals = {
    K: ['potassium', 'Reacts violently with cold water: KOH + H₂; the hydrogen catches fire (lilac flame).', 'Not done: far too dangerous.', 'Explosive: never done in school.', 'electrolysis of molten potassium chloride'],
    Na: ['sodium', 'Reacts vigorously with cold water: NaOH + H₂; it melts into a ball and darts about.', 'Not done: far too dangerous.', 'Explosive: never done in school.', 'electrolysis of molten sodium chloride'],
    Ca: ['calcium', 'Reacts readily with cold water: Ca(OH)₂ + H₂.', 'Not done: reacts with cold water already.', 'Vigorous effervescence (H₂).', 'electrolysis of molten calcium chloride'],
    Mg: ['magnesium', 'Reacts very slowly with cold water.', 'Burns in steam with a bright white glow: MgO + H₂.', 'Vigorous: MgCl₂ + H₂ with dilute HCl.', 'electrolysis of molten magnesium chloride'],
    Al: ['aluminium', 'No reaction: a protective layer of aluminium oxide stops it.', 'Should give Al₂O₃ + H₂, but the oxide layer stops it in practice.', 'Slow at first (oxide layer), then vigorous.', 'electrolysis of aluminium oxide dissolved in molten cryolite'],
    Zn: ['zinc', 'No reaction with cold water.', 'Reacts when heated in steam: ZnO + H₂.', 'Moderate: ZnCl₂ + H₂ with dilute HCl.', 'heating zinc oxide with carbon'],
    Fe: ['iron', 'No reaction with cold water (it rusts slowly if oxygen is there too).', 'Red-hot iron reacts with steam: Fe₃O₄ + H₂ (reversible).', 'Slow: FeCl₂ + H₂ with dilute HCl.', 'the blast furnace: haematite (Fe₂O₃) reduced by carbon monoxide made from coke'],
    Pb: ['lead', 'No reaction.', 'No reaction.', 'Very slow with warm dilute HCl; insoluble PbCl₂ soon coats it and stops it.', 'heating lead(II) oxide with carbon'],
    Cu: ['copper', 'No reaction.', 'No reaction.', 'No reaction: copper is below hydrogen.', 'heating its ore or oxide with carbon (then purified by electrolysis)'],
    Ag: ['silver', 'No reaction.', 'No reaction.', 'No reaction: silver is below hydrogen.', 'found as the uncombined metal'],
    Au: ['gold', 'No reaction.', 'No reaction.', 'No reaction: gold is below hydrogen.', 'found as the uncombined metal'],
  };
  cr.ionCharge = { K: 1, Na: 1, Ca: 2, Mg: 2, Al: 3, Zn: 2, Fe: 2, Pb: 2, Cu: 2, Ag: 1, Au: 3 };
  cr.saltOf = { Mg: 'magnesium sulfate', Al: 'aluminium sulfate', Zn: 'zinc sulfate', Fe: 'iron(II) sulfate', Pb: 'lead(II) nitrate', Cu: 'copper(II) sulfate', Ag: 'silver nitrate' };
  const ionL = m => m + (cr.ionCharge[m] > 1 ? SUP(cr.ionCharge[m]) : '') + '⁺';
  // Ionic equation for metal x displacing metal y from its ions, e.g. 2Al + 3Cu²⁺ → 2Al³⁺ + 3Cu.
  cr.displaceEq = (x, y) => {
    const p = cr.ionCharge[x], q = cr.ionCharge[y], g = gcd(p, q), k = n => n > 1 ? n : '';
    return `${k(q / g)}${x} + ${k(p / g)}${ionL(y)} → ${k(q / g)}${ionL(x)} + ${k(p / g)}${y}`;
  };

  // ---- 3. Redox and oxidation states ----
  // "SO4^2-", "SO4 2-", "SO₄²⁻", "NH4+", "Cr2O7^2−" → { core, charge }
  cr.parseIon = s => {
    const t = String(s).trim().replace(/[−–]/g, '-').replace(/[₀-₉]/g, d => '₀₁₂₃₄₅₆₇₈₉'.indexOf(d))
      .replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹]*)([⁺⁻])$/, (m, d, g) => '^' + [...d].map(x => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(x)).join('') + (g === '⁺' ? '+' : '-'));
    let m = t.match(/(?:\^|\s+)(\d*)\s*([+-])$/), d, g, core;
    if (m) [, d, g] = m;
    else if ((m = t.match(/([+-])(\d+)$/))) [, g, d] = m; // "SO4-2"
    else if ((m = t.match(/^([A-Z][a-z]?)(\d+)([+-])$/))) { core = m[1]; d = m[2]; g = m[3]; } // "Fe3+": the digits are the charge
    else if ((m = t.match(/(\d)(\d)([+-])$/))) { core = t.slice(0, m.index) + m[1]; d = m[2]; g = m[3]; } // "SO42-": last digit is the charge
    else if ((m = t.match(/([+-])$/))) { g = m[1]; d = ''; } // "NO3-", "NH4+"
    else return { core: t.replace(/\s+/g, ''), charge: 0 };
    const charge = (g === '+' ? 1 : -1) * (+d || 1);
    if (Math.abs(charge) > 8) throw new Error('Write the charge after ^, e.g. SO4^2-.');
    return { core: (core ?? t.slice(0, m.index)).replace(/\s+/g, ''), charge };
  };
  cr.pretty = s => { const { core, charge } = cr.parseIon(s); return SUB(core) + (charge ? (Math.abs(charge) > 1 ? SUP(Math.abs(charge)) : '') + (charge > 0 ? '⁺' : '⁻') : ''); };
  const fmtOS = (num, den) => { const g = gcd(num, den) || 1; num /= g; den /= g; if (den < 0) { num = -num; den = -den; } return sgn(num) + (den === 1 ? '' : '/' + den); };
  const G1 = ['Li', 'Na', 'K'], G2 = ['Be', 'Mg', 'Ca', 'Sr', 'Ba'], PEROX = ['H2O2', 'Na2O2', 'K2O2', 'Li2O2', 'BaO2', 'CaO2'];
  const GROUPS = [['SO4', -2, 'sulfate'], ['NO3', -1, 'nitrate'], ['CO3', -2, 'carbonate'], ['PO4', -3, 'phosphate'], ['NH4', 1, 'ammonium']];
  const isMetal = e => G1.includes(e) || G2.includes(e) || e === 'Al';
  // Fixed oxidation-state rules: [value, reason] or null.
  cr.fixedOS = (e, counts, core) => {
    const others = Object.keys(counts).filter(x => x !== e);
    if (e === 'F') return [-1, 'F is always −1'];
    if (G1.includes(e)) return [1, `${e} is in Group 1, so +1`];
    if (G2.includes(e)) return [2, `${e} is in Group 2, so +2`];
    if (e === 'Al') return [3, 'Al is always +3'];
    if (e === 'H') return others.length && others.every(isMetal) ? [-1, 'H is −1 in a metal hydride'] : [1, 'H is +1 (except in metal hydrides)'];
    if (e === 'O') return PEROX.includes(core) ? [-1, 'O is −1 in a peroxide'] : [-2, 'O is −2 (except in peroxides)'];
    if (['Cl', 'Br', 'I'].includes(e) && !counts.O && !counts.F && others.length) return [-1, `${e} is −1 in a ${{ Cl: 'chloride', Br: 'bromide', I: 'iodide' }[e]}`];
    if (e === 'S' && !counts.O && !counts.F && others.length) return [-2, 'S is −2 in a sulfide'];
    return null;
  };
  cr.oxidationState = (formula, el) => {
    const { core, charge } = cr.parseIon(formula);
    if (!core) throw new Error('Type a formula, like KMnO4 or SO4^2-.');
    const counts = TT.parseFormula(core);
    if (!counts[el]) throw new Error(`${el} is not in ${cr.pretty(formula)}.`);
    const steps = [];
    if (Object.keys(counts).length === 1) {
      const t = fmtOS(charge, counts[el]);
      return { value: charge / counts[el], text: t, steps: [charge ? `Only ${el} is present, so ${counts[el] > 1 ? `the ${counts[el]} atoms share` : 'it carries'} the charge ${sgn(charge)}: ${el} = ${t}.` : `An uncombined element: ${el} = 0.`] };
    }
    const f = cr.fixedOS(el, counts, core);
    if (f) return { value: f[0], text: sgn(f[0]), steps: [f[1] + '.'] };
    const c = { ...counts }; let total = 0;
    for (const [g, q, nm] of GROUPS) {
      const gc = TT.parseFormula(g);
      if (gc[el] || !Object.keys(gc).some(e => c[e] > 0 && !cr.fixedOS(e, counts, core))) continue;
      let n = 0; core.replace(new RegExp(`\\(${g}\\)(\\d*)|${g}`, 'g'), (m, d) => { n += m[0] === '(' ? +(d || 1) : 1; return m; });
      if (!n || Object.keys(gc).some(e => (c[e] || 0) < gc[e] * n)) continue;
      for (const e in gc) c[e] -= gc[e] * n;
      total += q * n; steps.push(`${n} × ${nm} ion ${cr.pretty(g + (q < 0 ? '^' + -q + '-' : '^+'))} = ${sgn(q * n)}`);
    }
    for (const e of Object.keys(c)) {
      if (e === el || !c[e]) continue;
      const fx = cr.fixedOS(e, counts, core);
      if (!fx) throw new Error(`Two unknowns here (${el} and ${e}). Try the ion on its own, e.g. SO4^2-.`);
      total += fx[0] * c[e]; steps.push(`${fx[1]}: ${c[e]} × (${sgn(fx[0])}) = ${sgn(fx[0] * c[e])}`);
    }
    const n = c[el], t = fmtOS(charge - total, n);
    steps.push(`The oxidation states add up to the overall charge, ${sgn(charge)}.`);
    steps.push(`${n > 1 ? n : ''}${el} + (${sgn(total)}) = ${sgn(charge)}, so ${el} = ${t}`);
    return { value: (charge - total) / n, text: t, steps };
  };
  // [eq, species, [element, from, to]...]
  cr.reactions = [
    { eq: 'Zn + CuSO₄ → ZnSO₄ + Cu', sp: ['Zn', 'CuSO4', 'ZnSO4', 'Cu'], ch: [['Zn', 'Zn', 'ZnSO4'], ['Cu', 'CuSO4', 'Cu']] },
    { eq: '2Mg + O₂ → 2MgO', sp: ['Mg', 'O2', 'MgO'], ch: [['Mg', 'Mg', 'MgO'], ['O', 'O2', 'MgO']] },
    { eq: 'CuO + H₂ → Cu + H₂O', sp: ['CuO', 'H2', 'Cu', 'H2O'], ch: [['Cu', 'CuO', 'Cu'], ['H', 'H2', 'H2O']] },
    { eq: 'Cl₂ + 2KI → 2KCl + I₂', sp: ['Cl2', 'KI', 'KCl', 'I2'], ch: [['Cl', 'Cl2', 'KCl'], ['I', 'KI', 'I2']] },
    { eq: 'Fe₂O₃ + 3CO → 2Fe + 3CO₂', sp: ['Fe2O3', 'CO', 'Fe', 'CO2'], ch: [['Fe', 'Fe2O3', 'Fe'], ['C', 'CO', 'CO2']] },
    { eq: '2FeCl₂ + Cl₂ → 2FeCl₃', sp: ['FeCl2', 'Cl2', 'FeCl3'], ch: [['Fe', 'FeCl2', 'FeCl3'], ['Cl', 'Cl2', 'FeCl3']] },
    { eq: 'MnO₄⁻ + 5Fe²⁺ + 8H⁺ → Mn²⁺ + 5Fe³⁺ + 4H₂O', sp: ['MnO4^-', 'Fe^2+', 'Mn^2+', 'Fe^3+'], ch: [['Mn', 'MnO4^-', 'Mn^2+'], ['Fe', 'Fe^2+', 'Fe^3+']] },
  ];
  // Oxidised = oxidation state goes up (loses electrons); reduced = goes down.
  cr.redox = r => r.ch.map(([el, from, to]) => {
    const a = cr.oxidationState(from, el), b = cr.oxidationState(to, el);
    return { el, from, to, a: a.text, b: b.text, change: b.value > a.value ? 'oxidised' : b.value < a.value ? 'reduced' : 'unchanged' };
  });

  // ---- 4. Qualitative analysis ----
  const P = (ppt, excess, sol) => ({ ppt, excess, sol });
  cr.tests = {
    'NH4+': { NaOH: { ppt: null, gas: 'NH3', obs: 'No precipitate. On warming, ammonia gas is given off: it turns damp red litmus paper blue.', see: 'No precipitate. On warming, a gas is given off that turns damp red litmus paper blue.' }, NH3: { ppt: null } },
    'Ca2+': { NaOH: P('white', 'insoluble'), NH3: { ppt: null } },
    'Cu2+': { NaOH: P('light blue', 'insoluble'), NH3: P('light blue', 'soluble', 'dark blue') },
    'Fe2+': { NaOH: P('green', 'insoluble'), NH3: P('green', 'insoluble') },
    'Fe3+': { NaOH: P('red-brown', 'insoluble'), NH3: P('red-brown', 'insoluble') },
    'Zn2+': { NaOH: P('white', 'soluble', 'colourless'), NH3: P('white', 'soluble', 'colourless') },
    'Al3+': { NaOH: P('white', 'soluble', 'colourless'), NH3: P('white', 'insoluble') },
    'CO32-': { test: { how: 'Add dilute acid; bubble the gas through limewater.', gas: 'CO2', obs: 'Effervescence; the gas (carbon dioxide) gives a white precipitate with limewater.', see: 'effervescence; the gas gives a white precipitate with limewater' } },
    'Cl-': { test: { how: 'Acidify with dilute nitric acid, then add aqueous silver nitrate.', ppt: 'white', obs: 'White precipitate (silver chloride).', see: 'a white precipitate' } },
    'I-': { test: { how: 'Acidify with dilute nitric acid, then add aqueous silver nitrate.', ppt: 'yellow', obs: 'Yellow precipitate (silver iodide).', see: 'a yellow precipitate' } },
    'SO42-': { test: { how: 'Acidify with dilute nitric acid, then add aqueous barium nitrate.', ppt: 'white', obs: 'White precipitate (barium sulfate).', see: 'a white precipitate' } },
    'NO3-': { test: { how: 'Add aqueous sodium hydroxide, then aluminium foil; warm carefully.', gas: 'NH3', obs: 'Ammonia gas is given off: it turns damp red litmus paper blue.', see: 'a gas is given off that turns damp red litmus paper blue' } },
    H2: { test: { how: 'Hold a lighted splint at the mouth of the tube.', obs: 'The lighted splint is extinguished with a "pop".' } },
    O2: { test: { how: 'Put a glowing splint into the tube.', obs: 'The glowing splint relights.' } },
    CO2: { test: { how: 'Bubble the gas through limewater.', obs: 'A white precipitate forms: the limewater turns milky.' } },
    NH3: { test: { how: 'Hold damp red litmus paper at the mouth of the tube.', obs: 'The damp red litmus paper turns blue.' } },
    Cl2: { test: { how: 'Hold damp blue litmus paper at the mouth of the tube.', obs: 'It bleaches damp litmus paper: blue litmus turns red, then white.' } },
    SO2: { test: { how: 'Bubble the gas through acidified aqueous potassium manganate(VII).', obs: 'The solution turns from purple to colourless.' } },
  };
  cr.qaCations = ['NH4+', 'Ca2+', 'Cu2+', 'Fe2+', 'Fe3+', 'Zn2+', 'Al3+'];
  cr.qaAnions = ['CO32-', 'Cl-', 'I-', 'SO42-', 'NO3-'];
  cr.qaGases = ['H2', 'O2', 'CO2', 'NH3', 'Cl2', 'SO2'];
  cr.qaLabel = { 'NH4+': 'NH₄⁺', 'Ca2+': 'Ca²⁺', 'Cu2+': 'Cu²⁺', 'Fe2+': 'Fe²⁺', 'Fe3+': 'Fe³⁺', 'Zn2+': 'Zn²⁺', 'Al3+': 'Al³⁺', 'CO32-': 'CO₃²⁻', 'Cl-': 'Cl⁻', 'I-': 'I⁻', 'SO42-': 'SO₄²⁻', 'NO3-': 'NO₃⁻', H2: 'H₂', O2: 'O₂', CO2: 'CO₂', NH3: 'NH₃', Cl2: 'Cl₂', SO2: 'SO₂' };
  // reagent: 'NaOH' or 'NH3' for cations, 'test' for anions and gases.
  cr.testResult = (ion, reagent) => {
    const r = cr.tests[ion]?.[reagent];
    if (!r) throw new Error(`No ${reagent} test for ${ion}`);
    const obs = r.obs || (r.ppt ? `${cap(r.ppt)} precipitate, ${r.excess === 'soluble' ? `soluble in excess, giving a ${r.sol} solution` : 'insoluble in excess'}.` : 'No precipitate.');
    return { ...r, obs, see: r.see || obs };
  };

  // ---- 5. Haber process ----
  cr.haber = { eq: 'N₂(g) + 3H₂(g) ⇌ 2NH₃(g)', temp: 'about 450 °C', pressure: 'about 200–250 atm', catalyst: 'finely divided iron' };

  // ===== Challenge questions: cr.makeQ(tab, lv) → {q, opts, a, why}; level 2 is each tab's original question =====
  const mcOpts = (a, pool, n = 4) => [a, ...TT.shuffle(pool.filter(x => x !== a)).slice(0, n - 1)];
  cr.PRESETS = [['KMnO4', 'Mn'], ['Cr2O7^2-', 'Cr'], ['SO4^2-', 'S'], ['NH4^+', 'N'], ['Fe3O4', 'Fe'], ['H2O2', 'O'], ['NaH', 'H'], ['NO3^-', 'N'], ['SO2', 'S'], ['Fe2(SO4)3', 'Fe'], ['ClO3^-', 'Cl'], ['S2O3^2-', 'S']];
  const OS = ['+1', '+2', '+3', '+4', '+5', '+6', '+7', '0', '−1', '−2', '−3'];
  cr.haberQS = [
    ['What is the catalyst in the Haber process?', 'Iron', ['Iron', 'Platinum', 'Nickel', 'Vanadium(V) oxide'], 'Finely divided iron speeds up the reaction. Vanadium(V) oxide is the catalyst for making sulfuric acid, not ammonia.'],
    ['What temperature is used?', 'About 450 °C', ['About 450 °C', 'About 100 °C', 'About 1000 °C', 'Room temperature'], 'About 450 °C gives a fast enough rate while still producing a reasonable amount of ammonia.'],
    ['What pressure is used?', 'About 200–250 atm', ['About 200–250 atm', '1 atm', 'About 20 atm', 'About 2000 atm'], 'A high pressure of about 200–250 atm is used; much higher pressures would be too costly and dangerous.'],
    ['Where does the nitrogen come from?', 'The air', ['The air', 'Natural gas', 'Water', 'Ammonia'], 'Nitrogen is obtained from the air (by fractional distillation of liquid air); hydrogen comes from natural gas or cracking.'],
    ['What happens to the unreacted nitrogen and hydrogen?', 'They are recycled', ['They are recycled', 'They are released into the air', 'They are burned', 'They are dissolved in water'], 'The reaction is reversible, so the gases that did not react are recycled over the catalyst again.'],
    ['In what ratio are nitrogen and hydrogen mixed (by volume)?', '1 : 3', ['1 : 3', '1 : 1', '3 : 1', '2 : 3'], `From the equation ${cr.haber.eq}: 1 volume of N₂ reacts with 3 volumes of H₂.`],
  ];
  const solPool = () => { const p = []; for (const x in cr.cations) for (const y in cr.anions) { const S = cr.soluble(x, y); if (S.s === 'soluble' || S.s === 'insoluble') p.push([x, y, S]); } return p; };
  const DM = ['Mg', 'Zn', 'Fe', 'Pb', 'Cu', 'Ag'], EM = ['K', 'Na', 'Ca', 'Mg', 'Al', 'Zn', 'Fe', 'Pb', 'Cu', 'Ag', 'Au'];
  const Q = (q, a, opts, why) => ({ q, a, opts, why });
  cr.makeQ = (tab, lv) => {
    if (tab === 'sol') {
      const pool = solPool();
      if (lv === 1) { const [, , S] = TT.pick(pool.filter(([x, y]) => ALWAYS.includes(x) || y === 'NO3-' || (y === 'CO32-' && x !== 'Na+'))); return Q(`Is ${S.name}, ${SUB(S.formula)}, soluble or insoluble in water?`, cap(S.s), ['Soluble', 'Insoluble'], S.rule); }
      if (lv === 2) {
        const [x, y, S] = TT.pick(pool), M = cr.prep(x, y);
        if (M.method && Math.random() < .5) return Q(`Which method would you use to prepare ${S.name}, ${SUB(S.formula)}?`, cr.methods[M.method], Object.values(cr.methods), M.how);
        return Q(`Is ${S.name}, ${SUB(S.formula)}, soluble or insoluble in water?`, cap(S.s), ['Soluble', 'Insoluble'], S.rule);
      }
      const k = TT.pick(['ppt', 'odd', 'reag']);
      if (k === 'ppt') {
        const x = TT.pick(Object.keys(cr.cations).filter(c => !ALWAYS.includes(c))), y = TT.pick(['Cl-', 'SO42-', 'CO32-', 'OH-'].filter(a => { const s2 = cr.soluble(x, a).s; return s2 === 'soluble' || s2 === 'insoluble'; })), S = cr.soluble(x, y);
        const a = S.s === 'insoluble' ? `a precipitate of ${S.name}` : 'no precipitate', others = ['Cl-', 'SO42-', 'CO32-', 'OH-'].filter(z => z !== y).map(z => `a precipitate of ${cr.cations[x][1]} ${cr.anions[z][1]}`);
        return Q(`Aqueous ${cr.cations[x][1]} nitrate is mixed with aqueous sodium ${cr.anions[y][1]}. What forms?`, a, [...new Set([a, 'no precipitate', 'a precipitate of sodium nitrate', ...others])].slice(0, 4), `${S.rule} Sodium nitrate stays in solution (all nitrates are soluble).`);
      }
      if (k === 'odd') {
        const want = TT.rint(0, 1) ? 'insoluble' : 'soluble', one = TT.pick(pool.filter(([, , S]) => S.s === want)), rest = TT.shuffle(pool.filter(([, , S]) => S.s !== want)).slice(0, 3), f = ([, , S]) => `${S.name} (${SUB(S.formula)})`;
        return Q(`Which one of these salts is ${want} in water?`, f(one), [f(one), ...rest.map(f)], one[2].rule);
      }
      const [x, y] = TT.pick([['Ba2+', 'SO42-'], ['Ag+', 'Cl-'], ['Pb2+', 'SO42-'], ['Ca2+', 'CO32-'], ['Pb2+', 'Cl-'], ['Cu2+', 'CO32-'], ['Zn2+', 'CO32-']]), S = cr.soluble(x, y), C = cr.cations[x][1], A = cr.anions[y][1];
      const acid = { 'SO42-': 'dilute sulfuric acid', 'Cl-': 'dilute hydrochloric acid', 'CO32-': 'carbonic acid' }[y];
      return Q(`${cap(S.name)} is insoluble. Which pair of solutions would you mix to prepare it?`, `aqueous ${C} nitrate and aqueous sodium ${A}`,
        [`aqueous ${C} nitrate and aqueous sodium ${A}`, `solid ${C} oxide and ${acid}`, `aqueous sodium nitrate and aqueous ${C} ${A}`, `${C} metal and water`], `Precipitation: both reactants must be soluble (${C} nitrate and sodium ${A} are), and the product must be insoluble. Filter, wash and dry the precipitate.`);
    }
    if (tab === 'react') {
      if (lv === 1) { const [a, b] = TT.shuffle(EM).slice(0, 2), hi = cr.series.indexOf(a) < cr.series.indexOf(b) ? a : b; return Q(`Which is more reactive: ${cr.metals[a][0]} or ${cr.metals[b][0]}?`, cap(cr.metals[hi][0]), [cap(cr.metals[a][0]), cap(cr.metals[b][0])], `${cap(cr.metals[hi][0])} is higher in the reactivity series.`); }
      if (lv === 2) {
        if (Math.random() < .55) {
          const [a, b] = TT.shuffle(DM), yes = cr.displaces(a, b);
          return Q(`A strip of ${cr.metals[a][0]} is put into ${cr.saltOf[b] || cr.metals[b][0] + ' salt'} solution. Will ${cr.metals[a][0]} displace ${cr.metals[b][0]}?`, yes ? 'Yes' : 'No', ['Yes', 'No'],
            `${cap(cr.metals[a][0])} is ${yes ? 'above' : 'below'} ${cr.metals[b][0]} in the reactivity series${yes ? ': ' + cr.displaceEq(a, b) : ', so there is no reaction'}.`);
        }
        const m = TT.pick(EM), ex = cr.extraction(m);
        return Q(`How is ${cr.metals[m][0]} obtained from its ore?`, cr.extractText[ex], Object.values(cr.extractText),
          ex === 'electrolysis' ? `${cap(cr.metals[m][0])} is above carbon, so carbon cannot remove the oxygen: ${cr.metals[m][4]}.` : ex === 'carbon' ? `${cap(cr.metals[m][0])} is below carbon, so carbon can reduce its oxide: ${cr.metals[m][4]}.` : `${cap(cr.metals[m][0])} is so unreactive that it is found uncombined.`);
      }
      const k = TT.pick(['eq', 'order', 'why']);
      if (k === 'eq') {
        const [a, b] = TT.pick([['Al', 'Cu'], ['Mg', 'Ag'], ['Zn', 'Ag'], ['Al', 'Fe'], ['Fe', 'Ag'], ['Al', 'Pb'], ['Cu', 'Ag']]), right = cr.displaceEq(a, b), qa = cr.ionCharge[a], qb = cr.ionCharge[b];
        const w = [`${a} + ${ionL(b)} → ${ionL(a)} + ${b}`, cr.displaceEq(b, a), `${qa}${a} + ${qb}${ionL(b)} → ${qa}${ionL(a)} + ${qb}${b}`].filter(x => x !== right);
        return Q(`Which is the balanced ionic equation for ${cr.metals[a][0]} displacing ${cr.metals[b][0]} from a solution of its ions?`, right, [...new Set([right, ...w, `${a} + ${b} → ${ionL(a)} + ${ionL(b)}`])].slice(0, 4), `${cap(cr.metals[a][0])} forms ${ionL(a)}; balance the charge: ${right}.`);
      }
      if (k === 'order') {
        const [P, Q2, R] = ['P', 'Q', 'R'], perm = TT.shuffle([P, Q2, R]), [hi, mid, lo] = perm;
        const a = `${hi} > ${mid} > ${lo}`, all = [[P, Q2, R], [P, R, Q2], [Q2, P, R], [Q2, R, P], [R, P, Q2], [R, Q2, P]].map(x => x.join(' > '));
        return Q(`Metal ${hi} displaces ${mid} from a solution of ${mid}'s nitrate. Metal ${mid} displaces ${lo} from a solution of ${lo}'s nitrate. Order the metals from most to least reactive.`, a, [a, ...TT.shuffle(all.filter(x => x !== a)).slice(0, 3)],
          `A metal only displaces a less reactive one, so ${hi} is above ${mid}, and ${mid} is above ${lo}.`);
      }
      return TT.pick([Q('Why can aluminium not be extracted by heating its oxide with carbon?', 'aluminium is more reactive than carbon', ['aluminium is more reactive than carbon', 'aluminium oxide melts too easily', 'carbon is more reactive than aluminium', 'aluminium is found uncombined'], 'Carbon can only remove oxygen from metals below it in the series.'),
        Q('Hydrogen is passed over heated copper(II) oxide and over heated magnesium oxide. Which oxide is reduced?', 'copper(II) oxide only', ['copper(II) oxide only', 'magnesium oxide only', 'both', 'neither'], 'Hydrogen is above copper but below magnesium in the series, so it only takes oxygen from copper(II) oxide.'),
        Q('Why does aluminium appear unreactive with water and dilute acids at first?', 'it is covered by a protective layer of aluminium oxide', ['it is covered by a protective layer of aluminium oxide', 'it is below hydrogen in the series', 'it is a transition metal', 'it is less reactive than iron'], 'The oxide layer stops reaction even though aluminium is high in the series.'),
        Q('Zinc blocks are bolted to a steel ship hull. Why?', 'zinc is more reactive, so it corrodes instead of the iron', ['zinc is more reactive, so it corrodes instead of the iron', 'zinc is less reactive than iron', 'zinc makes the steel harder', 'zinc keeps water out like paint'], 'Sacrificial protection: the more reactive metal is oxidised first.')]);
    }
    if (tab === 'redox') {
      if (lv === 1) {
        if (TT.rint(0, 1)) { const [f, e] = TT.pick([['MgO', 'Mg'], ['NaCl', 'Cl'], ['CuO', 'Cu'], ['O2', 'O'], ['H2O', 'H'], ['Fe2O3', 'Fe'], ['CaCl2', 'Ca'], ['Zn', 'Zn']]), r = cr.oxidationState(f, e);
          return Q(`What is the oxidation state of ${e} in ${cr.pretty(f)}?`, r.text, mcOpts(r.text, OS), r.steps.at(-1).replace(/\.?$/, '.')); }
        return TT.pick([Q('Oxidation is…', 'loss of electrons', ['loss of electrons', 'gain of electrons', 'loss of oxygen', 'gain of hydrogen'], 'OIL RIG: Oxidation Is Loss, Reduction Is Gain (of electrons).'),
          Q('Reduction is…', 'gain of electrons', ['loss of electrons', 'gain of electrons', 'gain of oxygen', 'loss of hydrogen'], 'OIL RIG: Reduction Is Gain of electrons.'),
          Q('When a substance is oxidised, its oxidation state…', 'increases', ['increases', 'decreases', 'stays the same'], 'Losing electrons makes the oxidation state go up.')]);
      }
      if (lv === 2) {
        if (Math.random() < .5) { const [f, e] = TT.pick(cr.PRESETS), r = cr.oxidationState(f, e); return Q(`What is the oxidation state of ${e} in ${cr.pretty(f)}?`, r.text, mcOpts(r.text, OS), r.steps.at(-1).replace(/\.?$/, '.')); }
        const R0 = TT.pick(cr.reactions), ch = cr.redox(R0), kind = TT.pick(['oxidised', 'reduced', 'oxidising agent', 'reducing agent']);
        const want = kind === 'oxidised' || kind === 'reducing agent' ? 'oxidised' : 'reduced', c = ch.find(x => x.change === want);
        return Q(`In ${R0.eq}, which species is ${kind === 'oxidised' || kind === 'reduced' ? 'being ' + kind : 'the ' + kind}?`, cr.pretty(c.from), R0.sp.map(cr.pretty),
          `${c.el} goes from ${c.a} to ${c.b}, so ${cr.pretty(c.from)} is ${want}${kind.includes('agent') ? ` and acts as the ${kind}` : ''}.`);
      }
      if (TT.rint(0, 1)) { const [f, e] = TT.pick([['K2Cr2O7', 'Cr'], ['NaClO', 'Cl'], ['KIO3', 'I'], ['N2O4', 'N'], ['H2SO3', 'S'], ['Na2S2O3', 'S'], ['ClO4^-', 'Cl'], ['NO2^-', 'N'], ['VO2^+', 'V'], ['MnO4^2-', 'Mn'], ['NH2OH', 'N'], ['CrO4^2-', 'Cr']]), r = cr.oxidationState(f, e);
        return Q(`What is the oxidation state of ${e} in ${cr.pretty(f)}?`, r.text, mcOpts(r.text, OS), r.steps.map(s => s.replace(/\.?$/, '.')).join(' ')); }
      const R0 = TT.pick(cr.reactions), c = TT.pick(cr.redox(R0)), d = cr.oxidationState(c.to, c.el).value - cr.oxidationState(c.from, c.el).value, a = `${d > 0 ? 'increases' : 'decreases'} by ${Math.abs(d)}`;
      return Q(`In ${R0.eq}, how does the oxidation state of ${c.el} change (from ${cr.pretty(c.from)} to ${cr.pretty(c.to)})?`, a, [...new Set([a, `${d > 0 ? 'decreases' : 'increases'} by ${Math.abs(d)}`, `${d > 0 ? 'increases' : 'decreases'} by ${Math.abs(d) + 1}`, `${d > 0 ? 'increases' : 'decreases'} by ${Math.abs(d) === 1 ? 2 : Math.abs(d) - 1}`])],
        `${c.el}: ${c.a} → ${c.b}, so it is ${c.change}.`);
    }
    if (tab === 'qa') {
      if (lv === 1) { const k = TT.pick(cr.qaGases), r = cr.testResult(k, 'test'); return Q(`Which gas gives this result? ${r.obs}`, cr.qaLabel[k], mcOpts(cr.qaLabel[k], cr.qaGases.map(x => cr.qaLabel[x])), `That is the test for ${cr.qaLabel[k]}: ${r.how}`); }
      if (lv === 2) {
        const kind = TT.pick(['cat', 'cat', 'an', 'gas']);
        if (kind === 'cat') { const k = TT.pick(cr.qaCations), a = cr.testResult(k, 'NaOH').see, b = cr.testResult(k, 'NH3').see;
          return Q(`Identify the unknown cation. With aqueous sodium hydroxide: ${a} With aqueous ammonia: ${b}`, cr.qaLabel[k], mcOpts(cr.qaLabel[k], cr.qaCations.map(x => cr.qaLabel[x])), `${cr.qaLabel[k]}: NaOH(aq): ${cr.testResult(k, 'NaOH').obs} NH₃(aq): ${cr.testResult(k, 'NH3').obs}`); }
        if (kind === 'an') { const k = TT.pick(cr.qaAnions), r = cr.testResult(k, 'test'); return Q(`Identify the unknown anion. ${r.how} Result: ${r.see}.`, cr.qaLabel[k], mcOpts(cr.qaLabel[k], cr.qaAnions.map(x => cr.qaLabel[x])), `${cr.qaLabel[k]}: ${r.obs}`); }
        const k = TT.pick(cr.qaGases), r = cr.testResult(k, 'test');
        return Q(`Identify the gas. ${r.how} ${r.obs}`, cr.qaLabel[k], mcOpts(cr.qaLabel[k], cr.qaGases.map(x => cr.qaLabel[x])), `That is the test for ${cr.qaLabel[k]}.`);
      }
      if (TT.rint(0, 1)) {
        const NAME = { 'Ca2+': 'calcium', 'Cu2+': 'copper(II)', 'Fe2+': 'iron(II)', 'Fe3+': 'iron(III)', 'Zn2+': 'zinc', 'Al3+': 'aluminium', 'Cl-': 'chloride', 'I-': 'iodide', 'SO42-': 'sulfate', 'NO3-': 'nitrate' };
        const noI = (x, y) => y === 'I-' && (x === 'Cu2+' || x === 'Fe3+'); // Cu²⁺ and Fe³⁺ oxidise I⁻: copper(II)/iron(III) iodide do not exist
        const c = TT.pick(['Cu2+', 'Fe2+', 'Fe3+', 'Zn2+', 'Al3+', 'Ca2+']), an = TT.pick(['Cl-', 'I-', 'SO42-'].filter(z => !noI(c, z))), ra = cr.testResult(an, 'test'), nm = (x, y) => `${NAME[x]} ${NAME[y]}`;
        const a = nm(c, an), wrong = [nm(c, TT.pick(['Cl-', 'I-', 'SO42-'].filter(z => z !== an && !noI(c, z)))), ...cr.qaCations.filter(z => z !== c && NAME[z] && !noI(z, an) && cr.testResult(z, 'NaOH').obs !== cr.testResult(c, 'NaOH').obs).map(z => nm(z, an))];
        return Q(`A salt solution gives these results. Aqueous sodium hydroxide: ${cr.testResult(c, 'NaOH').see} ${ra.how} Result: ${ra.see}. What is the salt?`, a, [a, ...TT.shuffle(wrong).slice(0, 3)], `Cation ${cr.qaLabel[c]} from the NaOH test; anion ${cr.qaLabel[an]}: ${ra.obs}`);
      }
      return TT.pick([Q('Which reagent, added until in excess, distinguishes Zn²⁺ from Al³⁺?', 'aqueous ammonia', ['aqueous ammonia', 'aqueous sodium hydroxide', 'dilute nitric acid', 'aqueous silver nitrate'], 'Both give white precipitates that dissolve in excess NaOH, but only the zinc precipitate dissolves in excess NH₃.'),
        Q('Which reagent distinguishes Fe²⁺ from Fe³⁺?', 'aqueous sodium hydroxide', ['aqueous sodium hydroxide', 'acidified barium nitrate', 'dilute hydrochloric acid', 'acidified silver nitrate'], 'NaOH gives a green ppt. with Fe²⁺ and a red-brown ppt. with Fe³⁺.'),
        Q('Which reagent distinguishes Cl⁻ from I⁻?', 'acidified silver nitrate', ['acidified silver nitrate', 'acidified barium nitrate', 'aqueous sodium hydroxide', 'limewater'], 'Silver chloride is white; silver iodide is yellow.'),
        Q('Which reagent distinguishes CO₃²⁻ from SO₄²⁻?', 'dilute hydrochloric acid', ['dilute hydrochloric acid', 'aqueous sodium hydroxide', 'aqueous ammonia', 'damp red litmus paper'], 'Carbonates fizz with acid, giving CO₂; sulfates do not.'),
        Q('Which reagent, added until in excess, distinguishes Ca²⁺ from Zn²⁺?', 'aqueous sodium hydroxide', ['aqueous sodium hydroxide', 'dilute nitric acid', 'acidified silver nitrate', 'limewater'], 'Both give white ppts. with NaOH, but only zinc hydroxide dissolves in excess.'),
        Q('Why is the test for sulfate done with acidified barium nitrate rather than barium nitrate alone?', 'the acid removes carbonate ions, which would also give a white precipitate', ['the acid removes carbonate ions, which would also give a white precipitate', 'barium nitrate only dissolves in acid', 'the acid makes the precipitate yellow', 'sulfate ions only form in acid'], 'Barium carbonate is also white and insoluble; acid destroys carbonate first.')]);
    }
    if (lv === 1) { const [q, a, o, why] = TT.pick(cr.haberQS.filter((_, i) => [0, 3, 4].includes(i))); return Q(q, a, o, why); }
    if (lv === 2) { const [q, a, o, why] = TT.pick(cr.haberQS); return Q(q, a, o, why); }
    if (TT.rint(0, 1)) {
      const v = TT.pick([10, 20, 30, 40, 50, 60]), y = TT.pick([10, 15, 20, 25, 30]), k = TT.pick(['h2', 'nh3', 'yield']), f = x => +x.toFixed(1) + ' dm³';
      if (k === 'h2') return Q(`${v} dm³ of nitrogen reacts completely in the Haber process. What volume of hydrogen is needed (same conditions)?`, f(3 * v), [f(3 * v), f(v), f(2 * v), f(v / 3)], 'N₂ : H₂ = 1 : 3 by volume.');
      if (k === 'nh3') return Q(`If ${v} dm³ of nitrogen were completely converted, what volume of ammonia would form (same conditions)?`, f(2 * v), [f(2 * v), f(v), f(3 * v), f(4 * v)], 'N₂ : NH₃ = 1 : 2 by volume.');
      return Q(`${v} dm³ of nitrogen is passed over the catalyst with enough hydrogen, and only ${y}% is converted. What volume of ammonia forms (same conditions)?`, f(2 * v * y / 100), [...new Set([f(2 * v * y / 100), f(v * y / 100), f(2 * v), f(3 * v * y / 100)])], `${y}% of ${v} = ${+(v * y / 100).toFixed(1)} dm³ of N₂ reacts, giving twice that volume of NH₃.`);
    }
    return TT.pick([Q('The forward reaction is exothermic. Why is 450 °C used rather than a lower temperature?', 'a lower temperature gives more ammonia but the rate is too slow', ['a lower temperature gives more ammonia but the rate is too slow', 'a lower temperature gives less ammonia', 'the catalyst melts below 450 °C', 'ammonia decomposes below 450 °C'], '450 °C is a compromise between yield and rate.'),
      Q('What happens to the amount of ammonia at equilibrium if the pressure is increased?', 'it increases', ['it increases', 'it decreases', 'it stays the same'], 'High pressure favours the side with fewer gas molecules: 4 molecules on the left, 2 on the right.'),
      Q('Why is a pressure much higher than 250 atm not used?', 'the equipment would be too expensive and dangerous', ['the equipment would be too expensive and dangerous', 'the yield would fall', 'the reaction would stop', 'the catalyst would be poisoned'], 'Higher pressure gives more ammonia, but the cost and safety risk outweigh the gain.'),
      Q('How is ammonia separated from the unreacted gases?', 'by cooling: ammonia liquefies, nitrogen and hydrogen do not', ['by cooling: ammonia liquefies, nitrogen and hydrogen do not', 'by filtration', 'by dissolving the nitrogen in water', 'by heating until the ammonia boils off'], 'Ammonia has a much higher boiling point than N₂ and H₂.'),
      Q('What does the iron catalyst change?', 'it speeds up both directions, so equilibrium is reached faster; the yield is unchanged', ['it speeds up both directions, so equilibrium is reached faster; the yield is unchanged', 'it increases the yield of ammonia', 'it shifts the equilibrium to the right', 'it makes the reaction exothermic'], 'A catalyst does not change the position of equilibrium.')]);
  };

  // ===== UI =====
  const CSS = `.cr-root .chip,.cr-root .seg button{min-height:44px}
    .cr-root .chips{margin:4px 0 10px}.cr-lab{margin:8px 0 2px;font-weight:800}
    .cr-svg{width:100%;display:block;background:#fff;border:2px solid var(--line);border-radius:16px;touch-action:manipulation}
    .cr-svg text{font:700 13px Nunito,sans-serif;fill:#14161f;text-anchor:middle}.cr-svg .cr-s{font-size:11px;fill:#4a5060}.cr-svg .cr-b{font-size:16px;font-weight:800}
    .cr-rule{border-left:8px solid var(--sun);margin:12px 0}.cr-rule h3{margin:0 0 6px;font:600 clamp(22px,3vw,30px)/1.2 Fredoka,sans-serif}
    .cr-rule ul{margin:4px 0;padding-left:22px}.cr-rule li{font-size:clamp(16px,1.8vw,19px);margin:4px 0}
    .cr-out{font:600 clamp(22px,3vw,30px)/1.25 Fredoka,sans-serif;margin:6px 0}
    .cr-series{display:flex;flex-wrap:wrap;gap:4px;margin:8px 0}.cr-series span{min-width:46px;padding:6px 4px;text-align:center;border-radius:10px;font-weight:800;font-size:18px;background:var(--soft);border:2px solid var(--line)}
    .cr-series small{display:block;font-weight:600;font-size:11px}.cr-series .cr-ref{border-style:dashed;opacity:.85}.cr-series .cr-on{background:var(--sun);color:#14161f;border-color:#14161f}
    .cr-big2{display:flex;flex-wrap:wrap;gap:12px;margin:6px 0}.cr-big2 div{flex:1 1 160px;padding:10px 14px;border-radius:12px;background:var(--soft);font-size:18px}
    .cr-big2 b{display:block;font:600 34px/1.1 Fredoka,sans-serif}.cr-root input[type=text]{font-size:20px;min-height:44px}`;

  const DEFS = `<defs><linearGradient id="cr-glass" x1="0" x2="1"><stop offset="0" stop-color="#cfdceb" stop-opacity=".95"/><stop offset=".45" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#c2d2e5" stop-opacity=".95"/></linearGradient>
    <linearGradient id="cr-shine" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".07"/><stop offset=".35" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>
    <linearGradient id="cr-strip" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".25"/><stop offset=".4" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
    <radialGradient id="cr-flame" cx=".5" cy=".85" r=".85"><stop offset="0" stop-color="#e7f5ff"/><stop offset=".4" stop-color="#4dabf7"/><stop offset="1" stop-color="#1864ab" stop-opacity="0"/></radialGradient>
    <radialGradient id="cr-fire" cx=".5" cy=".8" r=".8"><stop offset="0" stop-color="#fff3bf"/><stop offset=".45" stop-color="#ffa94d"/><stop offset="1" stop-color="#e8590c" stop-opacity="0"/></radialGradient>
    <radialGradient id="cr-elec" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#ffd43b"/><stop offset="1" stop-color="#e67700"/></radialGradient>
    <filter id="cr-sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-opacity=".22"/></filter>
    <filter id="cr-bl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter></defs>`;
  const R = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const clamp = x => Math.max(0, Math.min(1, x)), ease = p => p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
  const WATER = '#dcebf8';
  const ION_COL = { 'Cu2+': '#5aa9e6', 'Fe2+': '#c3e3a6', 'Fe3+': '#e8b75a', Cu: '#5aa9e6', Fe: '#c3e3a6' };
  const PPT_COL = { white: '#f1f3f5', 'light blue': '#74c0fc', green: '#5f8f3e', 'red-brown': '#9a3b12', yellow: '#ffe066', 'dark blue': '#1c3faa', colourless: WATER };
  const SOLID_COL = { CuO: '#2b2b2b', 'Cu(OH)2': '#74c0fc', CuCO3: '#5fa37a', FeO: '#2b2b2b', 'Fe(OH)2': '#5f8f3e', FeCO3: '#b5ae84', Fe2O3: '#8a2f10', 'Fe(OH)3': '#9a3b12', PbO: '#f0c419', Ag2O: '#4a3426', Ag2CO3: '#f5ec9f' };
  const METAL_COL = { K: '#d0d4d9', Na: '#d0d4d9', Ca: '#d0d4d9', Mg: '#dfe3e8', Al: '#cdd2d8', Zn: '#a9b3bd', Fe: '#6c737c', Pb: '#7b8794', Cu: '#c06a3b', Ag: '#e8ebef', Au: '#e6b422' };
  const COAT_COL = { Cu: '#9c4a22', Ag: '#b8bec6', Pb: '#4f5661', Fe: '#3d4249', Zn: '#8a939c', Al: '#b9bfc6', Mg: '#cfd4da' };
  // Glassware: liquid (drawn behind contents) and glass (drawn in front).
  const liqPath = (d, col) => `<path d="${d}" fill="${col}"/><path d="${d}" fill="url(#cr-shine)"/>`;
  const BK = (x, y, w, h) => ({
    shadow: `<ellipse cx="${x + w / 2}" cy="${y + h + 6}" rx="${w / 2 + 24}" ry="7" fill="#14161f" opacity=".16" filter="url(#cr-bl)"/>`,
    liq: (lv, col) => liqPath(`M${x + 3} ${lv}V${y + h - 14}Q${x + 3} ${y + h - 3} ${x + 14} ${y + h - 3}H${x + w - 14}Q${x + w - 3} ${y + h - 3} ${x + w - 3} ${y + h - 14}V${lv}Z`, col) + `<ellipse cx="${x + w / 2}" cy="${lv}" rx="${w / 2 - 3}" ry="3" fill="#fff" opacity=".5"/>`,
    glass: `<path d="M${x - 8} ${y - 2}Q${x} ${y} ${x} ${y + 8}V${y + h - 14}Q${x} ${y + h} ${x + 14} ${y + h}H${x + w - 14}Q${x + w} ${y + h} ${x + w} ${y + h - 14}V${y}" fill="url(#cr-glass)" fill-opacity=".35" stroke="#7d8da1" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M${x + 10} ${y + 16}V${y + h - 20}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".85"/>${[1, 2, 3].map(i => `<path d="M${x + w - 24} ${y + h * i / 4}h14" stroke="#7d8da1" stroke-width="1.5"/>`).join('')}`,
  });
  const TB = (cx, y0, y1, w) => {
    const r = w / 2;
    return {
      shadow: `<ellipse cx="${cx}" cy="${y1 + 8}" rx="${r + 14}" ry="5" fill="#14161f" opacity=".14" filter="url(#cr-bl)"/>`,
      liq: (lv, col) => liqPath(`M${cx - r + 3} ${lv}V${y1 - r}A${r - 3} ${r - 3} 0 0 0 ${cx + r - 3} ${y1 - r}V${lv}Z`, col) + `<ellipse cx="${cx}" cy="${lv}" rx="${r - 3}" ry="2.5" fill="#fff" opacity=".5"/>`,
      glass: `<path d="M${cx - r} ${y0}V${y1 - r}A${r} ${r} 0 0 0 ${cx + r} ${y1 - r}V${y0}" fill="url(#cr-glass)" fill-opacity=".35" stroke="#7d8da1" stroke-width="3"/>
        <ellipse cx="${cx}" cy="${y0}" rx="${r + 3}" ry="4" fill="none" stroke="#7d8da1" stroke-width="3"/><path d="M${cx - r + 7} ${y0 + 10}V${y1 - r - 4}" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".85"/>`,
    };
  };
  const flame = (x, y, s = 1) => `<path d="M${x} ${y - 34 * s}C${x + 14 * s} ${y - 14 * s} ${x + 12 * s} ${y} ${x} ${y}C${x - 12 * s} ${y} ${x - 14 * s} ${y - 14 * s} ${x} ${y - 34 * s}Z" fill="url(#cr-flame)"/>`;
  const fire = (x, y, s = 1) => `<path d="M${x} ${y - 22 * s}C${x + 10 * s} ${y - 9 * s} ${x + 8 * s} ${y} ${x} ${y}C${x - 8 * s} ${y} ${x - 10 * s} ${y - 9 * s} ${x} ${y - 22 * s}Z" fill="url(#cr-fire)"/>`;
  const burner = (x, y) => `<rect x="${x - 9}" y="${y}" width="18" height="34" rx="3" fill="#868e96" stroke="#495057" stroke-width="2"/><rect x="${x - 22}" y="${y + 30}" width="44" height="8" rx="3" fill="#495057"/>`;
  // Precipitate: a cloud of specks plus a settled layer.
  const ppt = (cx, top, bot, wid, col, amt, seed = 0) => amt <= 0 ? '' :
    Array.from({ length: 46 }, (_, i) => `<circle cx="${(cx + (R(i + seed) - .5) * wid).toFixed(1)}" cy="${(top + R(i + 99 + seed) ** .6 * (bot - top)).toFixed(1)}" r="${(1.6 + R(i + 7) * 2.2).toFixed(1)}" fill="${col}" stroke="#14161f" stroke-opacity=".18" stroke-width=".6" opacity="${Math.min(1, amt).toFixed(2)}"/>`).join('')
    + `<ellipse cx="${cx}" cy="${bot - 2}" rx="${wid / 2}" ry="${(3 + 4 * Math.min(1.4, amt)).toFixed(1)}" fill="${col}" stroke="#14161f" stroke-opacity=".2" opacity="${Math.min(1, amt).toFixed(2)}"/>`;
  const bubbles = (cx, top, bot, wid, t, n = 10, col = '#fff') => Array.from({ length: n }, (_, i) => {
    const ph = (t * (0.7 + R(i + 5) * .6) + R(i)) % 1;
    return `<circle cx="${(cx + (R(i + 3) - .5) * wid + Math.sin(ph * 9 + i) * 2).toFixed(1)}" cy="${(bot - ph * (bot - top)).toFixed(1)}" r="${(2.2 + R(i + 8) * 2.4).toFixed(1)}" fill="${col}" fill-opacity=".8" stroke="#5c7cfa" stroke-opacity=".55"/>`;
  }).join('');

  TT.tools.chemrules = {
    name: 'Chemistry rules', subject: 'Chemistry', level: 'Sec 3–4',
    blurb: 'Solubility rules, the reactivity series, redox and oxidation states, tests for ions and gases, and the Haber process: each rule with a try-it, an animation and a challenge.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const TABS = [['sol', 'Solubility'], ['react', 'Reactivity series'], ['redox', 'Redox'], ['qa', 'Tests for ions & gases'], ['haber', 'Haber process']];
      el.innerHTML = `<div class="cr-root"><style>${CSS}</style>
        <div class="seg" id="cr-tabs" role="group" aria-label="Choose a rule">${TABS.map(([k, t]) => `<button data-k="${k}" aria-pressed="false">${t}</button>`).join('')}</div>
        <div id="cr-body"></div></div>`;
      const $ = id => el.querySelector('#' + id);

      // ---- One animation at a time; the loop ends when it finishes or the tool leaves the page. ----
      let anim = null, running = false;
      const loop = ts => {
        if (!el.isConnected || !anim) { running = false; anim = null; return; }
        const a = anim; a.t0 = a.t0 || ts;
        const p = Math.min(1, (ts - a.t0) / a.dur); a.fn(p);
        if (p >= 1 && anim === a) anim = null;
        requestAnimationFrame(loop);
      };
      const play = (dur, fn) => { if (still) { anim = null; fn(1); return; } anim = { dur, fn, t0: 0 }; fn(0); if (!running) { running = true; requestAnimationFrame(loop); } };
      const pic = (svg, label) => { const s = $('cr-pic'); if (!s) return; s.innerHTML = DEFS + svg; if (label) s.setAttribute('aria-label', label); };

      // ---- Shared building blocks ----
      const ruleCard = (title, items, extra = '') => `<div class="card cr-rule"><h3>${title}</h3><ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>${extra}</div>`;
      const challenge = `<div class="card"><b>Challenge</b><p id="cr-q"></p><div class="seg" id="cr-o" role="group" aria-label="Answer choices"></div>
        <div class="row" style="margin-top:8px"><button class="pri" id="cr-chk">Check</button><button id="cr-new">New question</button>${TT.levelSel('cr')}</div><p id="cr-r" aria-live="polite"></p></div>`;
      const layout = (card, vb, panel) => `${card}<div class="split"><div><svg class="cr-svg" id="cr-pic" viewBox="${vb}" role="img" aria-label="Diagram"></svg><p class="note" id="cr-cap" aria-live="polite"></p></div>
        <div class="panel">${panel}${challenge}</div></div>`;
      const chips = (id, label, items, cur) => `<p class="cr-lab" id="${id}-l">${label}</p><div class="chips seg" id="${id}" role="group" aria-labelledby="${id}-l">${items.map(([v, t]) => `<button class="chip" data-v="${v}" aria-pressed="${v === cur}">${t}</button>`).join('')}</div>`;
      const wire = (id, fn) => $(id).querySelectorAll('button').forEach(b => b.onclick = () => { $(id).querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); fn(b.dataset.v); });
      let Q = null, pick = null;
      const newQ = gen => {
        Q = gen(TT.level('cr')); pick = null; $('cr-q').textContent = Q.q; $('cr-r').textContent = ''; $('cr-r').className = '';
        $('cr-o').innerHTML = TT.shuffle([...new Set(Q.opts)]).map(o => `<button aria-pressed="false" data-o="${TT.esc(o)}">${TT.esc(o)}</button>`).join('');
        $('cr-o').querySelectorAll('button').forEach(b => b.onclick = () => { pick = b.dataset.o; $('cr-o').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); });
      };
      const setChallenge = gen => {
        $('cr-new').onclick = () => newQ(gen);
        $('cr-chk').onclick = () => {
          const r = $('cr-r');
          if (!pick) { r.textContent = 'Pick an answer first.'; r.className = ''; return; }
          const ok = pick === Q.a; r.textContent = (ok ? 'Correct! ' : `Not quite: the answer is ${Q.a}. `) + Q.why; r.className = ok ? 'ok' : 'bad';
        };
        newQ(gen);
      };

      // ================= 1. Solubility =================
      const solTab = () => {
        let c = 'Cu2+', a = 'SO42-';
        $('cr-body').innerHTML = layout(ruleCard('Solubility rules for salts', [
          '<b>Always soluble:</b> all sodium, potassium and ammonium salts, and all nitrates.',
          '<b>Chlorides</b> are soluble, <b>except</b> AgCl and PbCl₂.',
          '<b>Sulfates</b> are soluble, <b>except</b> BaSO₄ and PbSO₄; CaSO₄ is slightly soluble.',
          '<b>Carbonates</b> are insoluble, <b>except</b> sodium, potassium and ammonium carbonate.',
          '<b>Hydroxides and oxides</b> are insoluble, <b>except</b> those of sodium and potassium; calcium’s are slightly soluble.',
        ], '<p class="note">Solubility decides how you make a salt. Ionic formulae: see the Bonding tool. Filtering and crystallising: see the Separation tool. Neutralisation and titres: see the pH and indicators tool and the Mole calculator.</p>'),
        '0 0 400 300', `${chips('cr-cat', 'Positive ion (cation)', Object.entries(cr.cations).map(([k, v]) => [k, v[0]]), c)}
          ${chips('cr-an', 'Negative ion (anion)', Object.entries(cr.anions).map(([k, v]) => [k, v[0]]), a)}
          <p class="cr-out" id="cr-res"></p><p id="cr-why"></p>
          <div class="card"><b>How to make it: <span id="cr-meth"></span></b><p id="cr-how" style="margin:4px 0 0"></p></div>`);
        const draw = (S, p) => {
          const B = BK(120, 70, 160, 190), LV = 118, col = SOLID_COL[S.formula] || (S.s === 'soluble' && ION_COL[c]) || '#f8f9fa';
          const frac = S.s === 'soluble' ? 1 : S.s === 'slightly' ? .25 : 0, ionc = ION_COL[c] || WATER;
          const dis = clamp((p - .35) / .6);
          let g = B.shadow + B.liq(LV, mix(WATER, ionc, frac * ease(dis)));
          for (let i = 0; i < 18; i++) {
            const d = R(i + 50) * .25, f = ease(clamp((p - d) / .45)), x = 150 + R(i) * 100, yEnd = 250 - R(i + 20) * 10;
            const y = 34 + f * (yEnd - 34), sz = 4.5 * (1 - frac * (S.s === 'slightly' ? 1.2 : 1) * clamp((p - d - .25) / .5));
            if (sz > .4) g += `<rect x="${(x - sz).toFixed(1)}" y="${(y - sz).toFixed(1)}" width="${(2 * sz).toFixed(1)}" height="${(2 * sz).toFixed(1)}" rx="1.2" transform="rotate(${(R(i + 9) * 90).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${col}" stroke="#495057" stroke-width=".8"/>`;
          }
          g += B.glass + `<text x="200" y="24" class="cr-b">${SUB(S.formula)} added to water</text>`;
          if (p >= 1) g += `<text x="200" y="290" class="cr-b" style="fill:${S.s === 'soluble' ? '#2b8a3e' : '#c92a2a'}">${S.s === 'soluble' ? 'dissolves' : S.s === 'slightly' ? 'only a little dissolves' : 'stays as a solid'}</text>`;
          pic(g, `${S.name} added to water: ${S.s}`);
        };
        const update = () => {
          const S = cr.soluble(c, a), M = cr.prep(c, a);
          $('cr-res').innerHTML = `${SUB(S.formula)}, ${S.name}: ${S.s ? `<span class="${S.s === 'soluble' ? 'ok' : 'bad'}">${S.s === 'slightly' ? 'slightly soluble' : S.s}</span>` : '<span class="bad">not a stable solid</span>'}`;
          $('cr-why').textContent = S.rule; $('cr-meth').textContent = M.method ? cr.methods[M.method] : 'not applicable'; $('cr-how').textContent = M.how;
          $('cr-cap').textContent = S.s ? 'Watch whether the solid dissolves. Coloured ions (Cu²⁺ blue, Fe²⁺ pale green, Fe³⁺ yellow-brown) colour the solution only if the salt dissolves.' : '';
          if (S.s) play(2600, p => draw(S, p)); else { anim = null; pic(`<text x="200" y="150" class="cr-b">${S.name}: no stable solid</text>`, S.rule); }
        };
        wire('cr-cat', v => { c = v; update(); }); wire('cr-an', v => { a = v; update(); });
        update();
        setChallenge(lv => cr.makeQ('sol', lv));
      };

      // ================= 2. Reactivity series =================
      const reactTab = () => {
        let x = 'Zn', y = 'Cu';
        const seriesHTML = `<div class="cr-series" id="cr-ser">${cr.series.map((m, i) => `<span data-m="${m}" class="${m === 'C' || m === 'H' ? 'cr-ref' : ''}">${m}<small>${cr.mnemonic[i]}</small></span>`).join('')}</div>`;
        $('cr-body').innerHTML = layout(ruleCard('The reactivity series', [
          'Most reactive at the top (left), least reactive at the bottom (right). Carbon and hydrogen are included as reference points.',
          '<b>Displacement:</b> a metal displaces a less reactive metal from a solution of its salt.',
          '<b>Water and acids:</b> metals above hydrogen give hydrogen gas with dilute acids; the higher the metal, the more vigorous.',
          '<b>Extraction:</b> metals above carbon are extracted by electrolysis; metals below carbon by heating the oxide with carbon; silver and gold are found uncombined.',
        ], `${seriesHTML}<p class="note"><b>Remember it:</b> ${cr.mnemonic.join(' ')}. Electrolysis itself: see the Electrolysis cell tool.</p>`),
        '0 0 400 300', `${chips('cr-x', 'Metal strip', ['K', 'Na', 'Ca', 'Mg', 'Al', 'Zn', 'Fe', 'Pb', 'Cu', 'Ag'].map(m => [m, m]), x)}
          ${chips('cr-y', 'Salt solution', Object.entries(cr.saltOf).map(([m, n]) => [m, n]), y)}
          <p class="cr-out" id="cr-res"></p><p id="cr-why"></p><p class="mono" id="cr-eq" style="font-size:20px"></p>
          <ul class="facts" id="cr-facts"></ul>`);
        const draw = (p, yes, water) => {
          const B = BK(110, 90, 180, 170), LV = 130, sx = 186, sw = 28, top = 40, bot = 230;
          const from = ION_COL[y] || WATER, to = ION_COL[x] || WATER, e = ease(clamp((p - .15) / .85));
          let g = B.shadow + B.liq(LV, yes ? mix(from, to, e) : from);
          // clamp stand arm holding the strip
          g += `<rect x="60" y="22" width="150" height="8" rx="3" fill="#868e96"/><rect x="${sx - 6}" y="16" width="${sw + 12}" height="20" rx="4" fill="#495057"/>`;
          const shrink = water ? 1 - .35 * e : 1;
          g += `<rect x="${sx}" y="${top}" width="${sw * shrink}" height="${(bot - top) * (water ? 1 - .2 * e : 1)}" rx="3" fill="${METAL_COL[x]}" filter="url(#cr-sh)"/><rect x="${sx}" y="${top}" width="${sw * shrink}" height="${(bot - top) * (water ? 1 - .2 * e : 1)}" rx="3" fill="url(#cr-strip)"/>`;
          if (yes) for (let i = 0; i < 70; i++) {
            const t = clamp((p - R(i + 3) * .75) / .25); if (!t) continue;
            const yy = LV + 6 + R(i + 40) * (bot - LV - 10), side = R(i + 70) < .5, xx = side ? sx - 1 : sx + sw + 1;
            g += y === 'Ag' ? `<path d="M${xx} ${yy.toFixed(1)}l${(side ? -1 : 1) * 10 * t} ${(-4 + R(i) * 8).toFixed(1)}" stroke="${COAT_COL.Ag}" stroke-width="2.4" stroke-linecap="round"/>`
              : `<circle cx="${(xx + (side ? -2 : 2) * t).toFixed(1)}" cy="${yy.toFixed(1)}" r="${(2.5 + 2.5 * t * R(i + 11)).toFixed(1)}" fill="${COAT_COL[y]}" stroke="#14161f" stroke-opacity=".25"/>`;
          }
          if (water) g += bubbles(sx + sw / 2, LV + 4, bot, 40, p * 6, 16);
          g += B.glass + `<text x="200" y="285" class="cr-b">${cr.metals[x][0]} strip in ${cr.saltOf[y]} solution</text>`;
          pic(g, `${cr.metals[x][0]} strip in ${cr.saltOf[y]} solution`);
        };
        const update = () => {
          el.querySelectorAll('#cr-ser span').forEach(s => s.classList.toggle('cr-on', s.dataset.m === x || s.dataset.m === y));
          const M = cr.metals[x], water = ['K', 'Na', 'Ca'].includes(x), same = x === y, yes = !water && !same && cr.displaces(x, y);
          const X = cap(M[0]), Y = cr.metals[y][0];
          $('cr-res').innerHTML = water ? `<span class="bad">${X} reacts with the water first</span>` : same ? 'Same metal: no change' : yes ? `<span class="ok">Yes: ${M[0]} displaces ${Y}</span>` : `<span class="bad">No reaction</span>`;
          $('cr-why').textContent = water ? `${X} is so reactive that it reacts with the water in the solution (fizzing, hydrogen) instead, so you would not see ${Y} deposited. Displacement is shown with metals from magnesium down.`
            : same ? 'A metal cannot displace itself.' : yes ? `${X} is above ${Y} in the series, so it gives its electrons to ${ionL(y)} ions: ${Y} coats the strip and ${M[0]} goes into solution as ${ionL(x)} ions.${y === 'Cu' && !ION_COL[x] ? ' The blue colour fades.' : ''}${y === 'Cu' && x === 'Fe' ? ' The blue solution turns pale green.' : ''}${x === 'Cu' ? ' The solution turns blue.' : ''}${x === 'Al' ? ' (In practice aluminium’s oxide layer can slow this down at first.)' : ''}`
            : `${X} is below ${Y} in the series, so it cannot push ${Y} out of its compound.`;
          $('cr-eq').textContent = yes ? cr.displaceEq(x, y) : '';
          const ex = cr.extraction(x);
          $('cr-facts').innerHTML = `<li><b>${X} + cold water:</b> ${M[1]}</li><li><b>+ steam:</b> ${M[2]}</li><li><b>+ dilute acid:</b> ${M[3]}</li><li><b>Extraction:</b> ${cr.extractText[ex]}: ${M[4]}.</li>`;
          $('cr-cap').textContent = yes ? `Watch ${Y} form on the strip.` : '';
          play(3200, p => draw(p, yes, water));
        };
        wire('cr-x', v => { x = v; update(); }); wire('cr-y', v => { y = v; update(); });
        update();
        setChallenge(lv => cr.makeQ('react', lv));
      };

      // ================= 3. Redox =================
      const PRESETS = cr.PRESETS;
      const redoxTab = () => {
        let rx = 0;
        $('cr-body').innerHTML = layout(ruleCard('Redox: OIL RIG', [
          '<b>O</b>xidation <b>I</b>s <b>L</b>oss of electrons; <b>R</b>eduction <b>I</b>s <b>G</b>ain. Oxidation also means gain of oxygen or an increase in oxidation state.',
          '<b>Oxidation-state rules:</b> an uncombined element is 0; a simple ion equals its charge; O is −2 (−1 in peroxides); H is +1 (−1 in metal hydrides); Group 1 is +1, Group 2 is +2.',
          'The oxidation states in a compound add up to 0; in an ion they add up to the charge.',
          'The <b>oxidising agent</b> is the substance that is reduced; the <b>reducing agent</b> is the one that is oxidised.',
        ]), '0 0 400 260', `<label for="cr-f" class="cr-lab">Formula (write charges after ^, e.g. SO4^2-)</label><input type="text" id="cr-f" value="KMnO4" autocomplete="off" spellcheck="false">
          <label for="cr-el" class="cr-lab">Element</label><select id="cr-el"></select>
          <div class="chips seg" id="cr-pre" role="group" aria-label="Example formulas">${PRESETS.map(([f, e], i) => `<button class="chip" data-v="${i}" aria-pressed="false">${cr.pretty(f)}</button>`).join('')}</div>
          <p class="cr-out" id="cr-res" aria-live="polite"></p><ol class="steps" id="cr-steps"></ol>
          ${chips('cr-rx', 'Which species is oxidised or reduced?', cr.reactions.map((r, i) => [i, r.eq]), 0)}<ul class="facts" id="cr-ch"></ul>`);
        const calc = keep => {
          const f = $('cr-f').value;
          let els = [];
          try { els = Object.keys(TT.parseFormula(cr.parseIon(f).core)); } catch (e) { /* shown below */ }
          const sel = $('cr-el'), prev = keep || sel.value;
          sel.innerHTML = els.map(e => `<option>${TT.esc(e)}</option>`).join('');
          if (els.includes(prev)) sel.value = prev; else { const u = els.find(e => !['O', 'H', 'K', 'Na'].includes(e)); if (u) sel.value = u; }
          try {
            const r = cr.oxidationState(f, sel.value);
            $('cr-res').innerHTML = `${TT.esc(sel.value)} in ${TT.esc(cr.pretty(f))} = <span class="ok">${r.text}</span>`;
            $('cr-steps').innerHTML = r.steps.map(s => `<li>${TT.esc(s)}</li>`).join('');
          } catch (e) { $('cr-res').innerHTML = `<span class="bad">${TT.esc(e.message)}</span>`; $('cr-steps').innerHTML = ''; }
        };
        const draw = p => {
          const R0 = cr.reactions[rx], ch = cr.redox(R0), ox = ch.find(c => c.change === 'oxidised'), rd = ch.find(c => c.change === 'reduced');
          const L = [110, 130], Rt = [290, 130], e = ease(p);
          let g = `<text x="200" y="28" class="cr-b">${R0.eq}</text>`;
          const blob = ([x0, y0], col, name, os, lab) => `<circle cx="${x0}" cy="${y0}" r="44" fill="${col}" filter="url(#cr-sh)"/><circle cx="${x0 - 14}" cy="${y0 - 16}" r="14" fill="#fff" opacity=".35"/>
            <text x="${x0}" y="${y0 + 6}" class="cr-b" style="font-size:20px">${name}</text><text x="${x0}" y="${y0 + 66}" style="font-size:15px">${os}</text>${lab.map((t, i) => `<text x="${x0}" y="${y0 + 86 + 15 * i}" class="cr-s">${t}</text>`).join('')}`;
          const osA = p < .85 ? ox.a : `${ox.a} → ${ox.b}`, osB = p < .85 ? rd.a : `${rd.a} → ${rd.b}`;
          g += blob(L, '#ffe3e3', cr.pretty(ox.from), `${ox.el}: ${osA}`, ['loses electrons: OXIDISED', '(the reducing agent)']);
          g += blob(Rt, '#d0ebff', cr.pretty(rd.from), `${rd.el}: ${osB}`, ['gains electrons: REDUCED', '(the oxidising agent)']);
          for (let i = 0; i < 3; i++) {
            const t = clamp((e - i * .15) / .55), xx = L[0] + 40 + t * (Rt[0] - L[0] - 80), yy = 120 - Math.sin(t * Math.PI) * 70 + i * 8;
            g += `<g transform="translate(${xx.toFixed(1)} ${yy.toFixed(1)})"><circle r="11" fill="url(#cr-elec)" stroke="#e67700"/><text y="4" style="font-size:11px">e⁻</text></g>`;
          }
          g += `<path d="M160 60 Q200 40 240 60" fill="none" stroke="#adb5bd" stroke-width="2" stroke-dasharray="4 4"/>`;
          pic(g, `${R0.eq}: ${ox.el} is oxidised, ${rd.el} is reduced`);
        };
        const showRx = () => {
          const R0 = cr.reactions[rx], ch = cr.redox(R0);
          $('cr-ch').innerHTML = ch.map(c => `<li><b>${c.el}</b>: ${c.a} in ${cr.pretty(c.from)} → ${c.b} in ${cr.pretty(c.to)}: <b class="${c.change === 'oxidised' ? 'bad' : 'ok'}">${c.change}</b> (${c.change === 'oxidised' ? 'oxidation state goes up' : 'oxidation state goes down'})</li>`).join('')
            + `<li>Reducing agent: <b>${cr.pretty(ch.find(c => c.change === 'oxidised').from)}</b>; oxidising agent: <b>${cr.pretty(ch.find(c => c.change === 'reduced').from)}</b></li>`;
          $('cr-cap').textContent = 'Electrons move from the species that is oxidised to the species that is reduced.';
          play(2400, draw);
        };
        $('cr-f').oninput = () => calc();
        $('cr-el').onchange = () => calc($('cr-el').value);
        wire('cr-pre', v => { const [f, e] = PRESETS[v]; $('cr-f').value = f; calc(e); });
        wire('cr-rx', v => { rx = +v; showRx(); });
        calc('Mn'); showRx();
        setChallenge(lv => cr.makeQ('redox', lv));
      };

      // ================= 4. Tests for ions and gases =================
      const qaTab = () => {
        let mode = 'cat', ion = 'Cu2+', rg = 'NaOH', stage = 0, obs = [];
        $('cr-body').innerHTML = layout(ruleCard('Qualitative analysis', [
          '<b>Cations:</b> add aqueous sodium hydroxide, then aqueous ammonia, a few drops and then in excess. Note the precipitate colour and whether it dissolves in excess.',
          'Cu²⁺ light blue; Fe²⁺ green; Fe³⁺ red-brown; Zn²⁺ white, soluble in excess of both; Al³⁺ white, soluble in excess NaOH only; Ca²⁺ white with NaOH, none with NH₃; NH₄⁺ gives ammonia on warming with NaOH.',
          '<b>Anions:</b> CO₃²⁻ effervesces with acid (CO₂); Cl⁻ white and I⁻ yellow precipitate with acidified AgNO₃; SO₄²⁻ white precipitate with acidified Ba(NO₃)₂; NO₃⁻ gives ammonia with NaOH and aluminium foil.',
          '<b>Gases:</b> H₂ pops a lighted splint; O₂ relights a glowing splint; CO₂ turns limewater milky; NH₃ turns damp red litmus blue; Cl₂ bleaches damp litmus; SO₂ turns acidified KMnO₄ purple to colourless.',
        ]), '0 0 400 310', `<div class="seg" id="cr-mode" role="group" aria-label="What to test">${[['cat', 'Cations'], ['an', 'Anions'], ['gas', 'Gases']].map(([k, t]) => `<button data-v="${k}" aria-pressed="${k === mode}">${t}</button>`).join('')}</div>
          <div id="cr-ctl"></div><ul class="facts" id="cr-obs" aria-live="polite"></ul>`);
        const T = TB(150, 50, 262, 56), LV = 150;
        // s: { liq, pc, amt, drops, bub, t, flame, foil, mouth:{kind, col, lit, pop}, side:{col, amt} }
        const draw = s => {
          let g = T.shadow;
          if (s.flame) g += burner(150, 272) + flame(150, 274, .75);
          g += T.liq(LV, s.liq);
          if (s.foil) g += `<path d="M138 246l10-6 12 5-6 8-12 1z" fill="#ced4da" stroke="#868e96"/>`;
          g += ppt(150, LV + 10, 258, 40, s.pc, s.amt);
          if (s.bub) g += bubbles(150, LV + 4, 252, 36, s.t, 12);
          if (s.gasCol) g += `<rect x="125" y="54" width="50" height="${LV - 56}" fill="${s.gasCol}" opacity=".35"/>`;
          g += T.glass;
          if (s.side) {
            const S = TB(310, 110, 262, 46);
            g += `<rect x="134" y="38" width="32" height="18" rx="4" fill="#3b3b3b"/>${S.shadow}${S.liq(150, s.side.col)}${ppt(310, 160, 258, 30, '#f8f9fa', s.side.amt, 7)}
              ${s.bub ? bubbles(310, 154, 236, 12, s.t, 6) : ''}<path d="M150 40V26Q150 16 160 16H300Q310 16 310 26V236" fill="none" stroke="#9fb3c8" stroke-width="7" stroke-linejoin="round"/><path d="M150 40V26Q150 16 160 16H300Q310 16 310 26V236" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>
              ${S.glass}<text x="310" y="290" class="cr-s">${s.side.label}</text>`;
          }
          const m = s.mouth;
          if (m?.kind === 'litmus') g += `<rect x="143" y="2" width="14" height="50" rx="2" fill="${m.col}" stroke="#495057" stroke-width="1"/><text x="200" y="20" class="cr-s" style="text-anchor:start">${m.label}</text>`;
          if (m?.kind === 'splint') {
            g += `<path d="M30 ${m.y - 12}L150 ${m.y}" stroke="#b07a3c" stroke-width="7" stroke-linecap="round"/>`;
            if (m.lit > 0) g += `<g opacity="${m.lit.toFixed(2)}">${fire(152, m.y + 2, 1)}</g>`;
            if (m.ember) g += `<circle cx="151" cy="${m.y}" r="5" fill="#ff6b00" opacity="${m.ember.toFixed(2)}" filter="url(#cr-sh)"/>`;
            if (m.pop > 0) g += `<text x="${150 + 40 * m.pop}" y="${m.y - 20 - 20 * m.pop}" class="cr-b" style="font-size:${18 + 10 * m.pop}px;fill:#e8590c" opacity="${(1 - m.pop * .6).toFixed(2)}">POP!</text>`;
            g += `<text x="60" y="${m.y + 22}" class="cr-s">${m.label}</text>`;
          }
          if (s.drops) {
            g += `<rect x="144" y="0" width="12" height="20" rx="6" fill="#e03131"/><path d="M146 18h8l-2 26h-4z" fill="#e7f0f8" stroke="#7d8da1"/>`;
            for (const d of s.drops) if (d > 0 && d < 1) g += `<ellipse cx="150" cy="${(46 + d * (LV - 46)).toFixed(1)}" rx="3" ry="4" fill="${s.dropCol || '#dee2e6'}" stroke="#7d8da1"/>`;
          }
          if (s.label) g += `<text x="${s.side ? 150 : 200}" y="${s.side ? 300 : 84}" class="cr-s" style="text-anchor:${s.side ? 'middle' : 'start'};font-size:13px">${s.label}</text>`;
          pic(g, s.aria || 'Test tube');
        };
        const drops = (p, n) => Array.from({ length: n }, (_, i) => clamp((p - i * (.5 / n)) / .18));
        const cation = (from, to, p) => {
          const r = cr.testResult(ion, rg), base = ION_COL[ion] || WATER, pc = PPT_COL[r.ppt] || '#fff';
          const amtAt = st => st === 0 || !r.ppt ? 0 : st === 1 ? 1 : r.excess === 'soluble' ? 0 : 1.3;
          const liqAt = st => st === 2 && r.ppt && r.excess === 'soluble' ? PPT_COL[r.sol] : base;
          const k = ease(clamp((p - .25) / .75)), cur = Math.min(to, 2);
          const amt = from === to ? amtAt(cur) : to === 3 ? amtAt(Math.min(from, 2)) : amtAt(from) + (amtAt(cur) - amtAt(from)) * k;
          const liq = from === to || to === 3 ? liqAt(Math.min(from, 2)) : mix(liqAt(from), liqAt(cur), k);
          const warm = to === 3, nh3 = warm && ion === 'NH4+' && rg === 'NaOH';
          draw({ liq, pc, amt, t: p * 4, drops: to !== 3 && from !== to ? drops(p, to === 2 ? 8 : 3) : null, flame: warm, bub: nh3 && p > .3,
            mouth: warm ? { kind: 'litmus', col: nh3 ? mix('#e03131', '#1c7ed6', ease(clamp((p - .4) / .5))) : '#e03131', label: 'damp red litmus' } : null,
            label: `${cr.qaLabel[ion]}(aq) + ${rg === 'NaOH' ? 'NaOH(aq)' : 'NH₃(aq)'}`, aria: `Test tube: ${cr.qaLabel[ion]} with ${rg}` });
        };
        const single = (key, p) => {
          const r = cr.testResult(key, 'test'), e = ease(clamp((p - .2) / .7)), t = p * 4;
          const lab = `${cr.qaLabel[key]}`;
          if (key === 'Cl-' || key === 'I-' || key === 'SO42-') return draw({ liq: WATER, pc: PPT_COL[r.ppt], amt: e, drops: drops(p, 4), dropCol: '#e9ecef', t, label: `${lab}(aq) + ${key === 'SO42-' ? 'HNO₃, Ba(NO₃)₂' : 'HNO₃, AgNO₃'}`, aria: r.obs });
          if (key === 'CO32-' || key === 'CO2') return draw({ liq: WATER, amt: 0, bub: p > .05, t, side: { col: mix('#eef6fb', '#e9ecef', e), amt: e * .9, label: 'limewater' }, label: key === 'CO2' ? 'gas' : `${lab} + dilute acid`, aria: r.obs });
          if (key === 'SO2') return draw({ liq: WATER, amt: 0, bub: p > .05, t, side: { col: mix('#7b2cbf', '#eef6fb', e), amt: 0, label: 'acidified KMnO₄(aq)' }, label: 'gas', aria: r.obs });
          if (key === 'NO3-' || key === 'NH3') return draw({ liq: WATER, amt: 0, bub: p > .2, t, flame: key === 'NO3-', foil: key === 'NO3-', mouth: { kind: 'litmus', col: mix('#e03131', '#1c7ed6', e), label: 'damp red litmus' }, label: key === 'NH3' ? 'gas' : `${lab} + NaOH(aq) + Al, warm`, aria: r.obs });
          if (key === 'Cl2') return draw({ liq: WATER, amt: 0, bub: true, t, gasCol: '#c5e46a', mouth: { kind: 'litmus', col: p < .5 ? mix('#1c7ed6', '#e03131', ease(clamp((p - .1) / .35))) : mix('#e03131', '#f8f9fa', ease(clamp((p - .55) / .4))), label: 'damp blue litmus' }, label: 'gas', aria: r.obs });
          if (key === 'H2') return draw({ liq: WATER, amt: 0, bub: true, t, mouth: { kind: 'splint', y: 44, lit: p < .55 ? 1 : 0, pop: p >= .55 ? clamp((p - .55) / .4) : 0, label: 'lighted splint' }, label: 'gas', aria: r.obs });
          if (key === 'O2') return draw({ liq: WATER, amt: 0, bub: true, t, mouth: { kind: 'splint', y: 80, ember: 1 - e, lit: e, label: 'glowing splint' }, label: 'gas', aria: r.obs });
        };
        const keys = () => mode === 'cat' ? cr.qaCations : mode === 'an' ? cr.qaAnions : cr.qaGases;
        const ctl = () => {
          if (!keys().includes(ion)) ion = keys()[0];
          $('cr-ctl').innerHTML = chips('cr-ion', mode === 'gas' ? 'Gas' : 'Ion in the unknown solution', keys().map(k => [k, cr.qaLabel[k]]), ion)
            + (mode === 'cat' ? `${chips('cr-rg', 'Reagent', [['NaOH', 'NaOH(aq)'], ['NH3', 'NH₃(aq)']], rg)}<div class="row"><button class="pri" id="cr-few">Add a few drops</button><button id="cr-exc">Add in excess</button><button id="cr-warm">Warm</button></div>`
              : `<p id="cr-how"></p><div class="row"><button class="pri" id="cr-do">Do the test</button></div>`);
          wire('cr-ion', v => { ion = v; reset(); });
          if (mode === 'cat') {
            wire('cr-rg', v => { rg = v; reset(); });
            const go = to => { const from = stage, r = cr.testResult(ion, rg);
              if (to === 3 && (rg !== 'NaOH' || !stage)) { obs.push(rg !== 'NaOH' ? 'Warming aqueous ammonia always gives off ammonia, so it proves nothing: warm with NaOH(aq) instead.' : 'Add some NaOH(aq) first, then warm.'); return showObs(); }
              if (to === 2 && stage === 0) obs.push(`A few drops: ${r.ppt ? cap(r.ppt) + ' precipitate.' : 'no precipitate.'}`);
              obs.push(to === 1 ? `A few drops of ${rg === 'NaOH' ? 'NaOH(aq)' : 'NH₃(aq)'}: ${r.ppt ? cap(r.ppt) + ' precipitate.' : 'no precipitate.'}` : to === 2 ? `In excess: ${r.ppt ? (r.excess === 'soluble' ? `the precipitate dissolves, giving a ${r.sol} solution.` : 'the precipitate does not dissolve.') : 'still no precipitate.'}`
                : ion === 'NH4+' && rg === 'NaOH' ? 'Warm: a gas turns damp red litmus blue: ammonia, so NH₄⁺ is present.' : 'Warm: no ammonia (litmus stays red).');
              stage = to === 3 ? stage : to; showObs(); play(to === 2 ? 2600 : 2000, p => cation(from, to, p)); };
            $('cr-few').onclick = () => go(1); $('cr-exc').onclick = () => go(2); $('cr-warm').onclick = () => go(3);
          } else {
            $('cr-do').onclick = () => { obs = [cr.testResult(ion, 'test').obs]; showObs(); play(3000, p => single(ion, p)); };
          }
          reset();
        };
        const showObs = () => { $('cr-obs').innerHTML = obs.map(o => `<li>${o}</li>`).join(''); };
        const reset = () => {
          anim = null; stage = 0; obs = [];
          if (mode === 'cat') { cation(0, 0, 1); $('cr-cap').textContent = `Unknown solution containing ${cr.qaLabel[ion]}. Add the reagent a few drops at a time, then in excess.`; }
          else { $('cr-how').textContent = cr.testResult(ion, 'test').how; single(ion, 0); $('cr-cap').textContent = 'Press Do the test.'; }
          showObs();
        };
        wire('cr-mode', v => { mode = v; ctl(); });
        ctl();
        setChallenge(lv => cr.makeQ('qa', lv));
      };

      // ================= 5. Haber process =================
      const haberTab = () => {
        anim = null;
        const H = cr.haber;
        $('cr-body').innerHTML = `${ruleCard('The Haber process: making ammonia', [
          `<span class="mono">${H.eq}</span>: the reaction is <b>reversible</b>, so only some of the gases turn into ammonia on each pass.`,
          'Nitrogen comes from the air; hydrogen from natural gas or cracking. They are mixed in a 1 : 3 ratio by volume.',
          'Ammonia is removed by cooling (it liquefies); unreacted nitrogen and hydrogen are recycled.',
        ], `<div class="cr-big2"><div>Temperature<b>${H.temp.replace('about ', '≈ ')}</b></div><div>Pressure<b>${H.pressure.replace('about ', '≈ ')}</b></div><div>Catalyst<b>iron</b>finely divided</div></div>
          <p class="note">These are the conditions you state at O-level. Catalysts and rate: see the Rates of reaction tool.</p>`)}${challenge}`;
        setChallenge(lv => cr.makeQ('haber', lv));
      };

      const RENDER = { sol: solTab, react: reactTab, redox: redoxTab, qa: qaTab, haber: haberTab };
      const show = k => { anim = null; el.querySelectorAll('#cr-tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); RENDER[k](); };
      el.querySelectorAll('#cr-tabs button').forEach(b => b.onclick = () => show(b.dataset.k));
      show('sol');
    }
  };

  // Printable worksheet question (worksheet.js): multiple choice from a random tab.
  TT.qmakers.chemrules = { make: lv => { const c = TT.cr.makeQ(TT.pick(['sol', 'react', 'redox', 'qa', 'haber']), lv); return { q: c.q, a: String(c.a), choices: TT.shuffle([...new Set(c.opts.map(String))]) }; } };
})(globalThis.TT = globalThis.TT || {});
