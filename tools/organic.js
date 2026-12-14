(TT => {
  // ---- Pure logic (TT.org), tested by checks/organic.js ----
  // Reagents and conditions follow the H2 Chemistry 9476 syllabus learning outcomes (sections 11.4–11.9).
  const G = {
    alkane: ['Alkane', 'ethane CH₃CH₃'], alkene: ['Alkene', 'ethene CH₂=CH₂'], arene: ['Arene', 'benzene, methylbenzene'], nitro: ['Nitroarene', 'nitrobenzene C₆H₅NO₂'],
    halo: ['Halogenoalkane', 'bromoethane CH₃CH₂Br'], alc1: ['Primary alcohol', 'ethanol CH₃CH₂OH'], alc2: ['Secondary alcohol', 'propan-2-ol CH₃CH(OH)CH₃'], phenol: ['Phenol', 'C₆H₅OH'],
    ald: ['Aldehyde', 'ethanal CH₃CHO'], ket: ['Ketone', 'propanone CH₃COCH₃'], hcn: ['Hydroxynitrile', 'CH₃CH(OH)CN'],
    acid: ['Carboxylic acid', 'ethanoic acid CH₃COOH'], acyl: ['Acyl chloride', 'ethanoyl chloride CH₃COCl'], ester: ['Ester', 'ethyl ethanoate CH₃COOCH₂CH₃'],
    amine: ['Amine', 'ethylamine, phenylamine'], amide: ['Amide', 'ethanamide CH₃CONH₂'], nitrile: ['Nitrile', 'propanenitrile CH₃CH₂CN'],
  };
  const ROWS = [['Hydrocarbons', ['alkane', 'alkene', 'arene', 'nitro']], ['Halogen and hydroxy', ['halo', 'alc1', 'alc2', 'phenol']], ['Carbonyls', ['ald', 'ket', 'hcn']],
    ['Acids and derivatives', ['acid', 'acyl', 'ester']], ['Nitrogen', ['amine', 'amide', 'nitrile']]];
  const LAH = 'LiAlH₄ in dry ether', HYD = 'heat under reflux';
  // [from, to, reagents, conditions, type of reaction, note]
  const E = [
    ['alkane', 'halo', 'Cl₂ or Br₂', 'UV light, room temperature', 'free-radical substitution', 'gives a mixture of products'],
    ['alkene', 'alkane', 'H₂(g), Ni catalyst', 'heat', 'reduction (catalytic hydrogenation)', ''],
    ['alkene', 'halo', 'HX(g), e.g. HBr', 'room temperature', 'electrophilic addition', 'Markovnikov: H adds to the C that already has more H'],
    ['alkene', 'alc1', 'H₂O(g) (steam), H₃PO₄ catalyst', 'high temperature and pressure', 'electrophilic addition', 'ethene gives ethanol'],
    ['alkene', 'alc2', 'H₂O(g) (steam), H₃PO₄ catalyst', 'high temperature and pressure', 'electrophilic addition', 'propene gives propan-2-ol (Markovnikov)'],
    ['alkene', 'acid', 'KMnO₄, H₂SO₄(aq)', 'heat', 'oxidative cleavage', 'C=C breaks: =CHR ends become RCOOH (=CH₂ becomes CO₂ + H₂O)'],
    ['alkene', 'ket', 'KMnO₄, H₂SO₄(aq)', 'heat', 'oxidative cleavage', 'C=C breaks: =CR₂ ends become ketones'],
    ['arene', 'nitro', 'concentrated HNO₃ and concentrated H₂SO₄', '50 °C for benzene, 30 °C for methylbenzene', 'electrophilic substitution (nitration)', ''],
    ['arene', 'acid', 'KMnO₄, H₂SO₄(aq) (or alkaline KMnO₄, then dilute acid)', 'heat', 'side-chain oxidation', 'methylbenzene gives benzoic acid'],
    ['arene', 'halo', 'Cl₂ or Br₂', 'UV light, room temperature', 'free-radical substitution in the side chain', 'methylbenzene gives (chloromethyl)benzene; with AlCl₃ instead the ring is substituted'],
    ['nitro', 'amine', 'Sn, concentrated HCl, then NaOH(aq)', 'heat', 'reduction', 'gives phenylamine'],
    ['halo', 'alc1', 'NaOH(aq)', 'heat', 'nucleophilic substitution (hydrolysis)', 'a primary halogenoalkane gives a primary alcohol'],
    ['halo', 'alc2', 'NaOH(aq)', 'heat', 'nucleophilic substitution (hydrolysis)', 'a secondary halogenoalkane gives a secondary alcohol'],
    ['halo', 'nitrile', 'KCN in ethanol', 'heat', 'nucleophilic substitution', 'adds one carbon to the chain'],
    ['halo', 'amine', 'excess NH₃ in ethanol', 'heat in a sealed tube (under pressure)', 'nucleophilic substitution', 'gives a primary amine'],
    ['halo', 'alkene', 'NaOH in ethanol', 'heat', 'elimination', 'HX is removed'],
    ['alc1', 'halo', 'PCl₅ (or HX)', 'room temperature (heat with HX)', 'nucleophilic substitution', ''],
    ['alc2', 'halo', 'PCl₅ (or HX)', 'room temperature (heat with HX)', 'nucleophilic substitution', ''],
    ['alc1', 'ald', 'K₂Cr₂O₇, H₂SO₄(aq)', 'heat with immediate distillation', 'oxidation', 'distil the aldehyde off before it is oxidised further'],
    ['alc1', 'acid', 'KMnO₄ or K₂Cr₂O₇, H₂SO₄(aq)', HYD, 'oxidation', ''],
    ['alc2', 'ket', 'K₂Cr₂O₇ (or KMnO₄), H₂SO₄(aq)', 'heat', 'oxidation', 'tertiary alcohols are not oxidised'],
    ['alc1', 'alkene', 'concentrated H₃PO₄', 'heat', 'elimination (dehydration)', ''],
    ['alc2', 'alkene', 'concentrated H₃PO₄', 'heat', 'elimination (dehydration)', ''],
    ['alc1', 'ester', 'a carboxylic acid, concentrated H₂SO₄ catalyst', HYD, 'condensation (esterification)', 'or an acyl chloride at room temperature'],
    ['alc2', 'ester', 'a carboxylic acid, concentrated H₂SO₄ catalyst', HYD, 'condensation (esterification)', 'or an acyl chloride at room temperature'],
    ['phenol', 'ester', 'an acyl chloride (phenol first in NaOH(aq) to make phenoxide)', 'room temperature', 'condensation', 'phenols do not form esters with carboxylic acids'],
    ['ald', 'acid', 'K₂Cr₂O₇ or KMnO₄, H₂SO₄(aq)', HYD, 'oxidation', ''],
    ['ald', 'alc1', LAH + ' (or H₂(g), Ni catalyst, heat)', 'room temperature', 'reduction', ''],
    ['ket', 'alc2', LAH + ' (or H₂(g), Ni catalyst, heat)', 'room temperature', 'reduction', ''],
    ['ald', 'hcn', 'HCN with a trace of KCN catalyst', 'cold (10–20 °C)', 'nucleophilic addition', 'adds one carbon to the chain'],
    ['ket', 'hcn', 'HCN with a trace of KCN catalyst', 'cold (10–20 °C)', 'nucleophilic addition', 'adds one carbon to the chain'],
    ['hcn', 'acid', 'dilute H₂SO₄(aq) (or NaOH(aq), then acidify)', HYD, 'hydrolysis', 'gives a 2-hydroxy carboxylic acid'],
    ['acid', 'ester', 'an alcohol, concentrated H₂SO₄ catalyst', HYD, 'condensation (esterification)', ''],
    ['acid', 'acyl', 'PCl₅ (solid, dry)', 'room temperature', 'substitution of –OH by –Cl', 'white fumes of HCl'],
    ['acid', 'alc1', LAH, 'room temperature', 'reduction', 'gives a primary alcohol'],
    ['acyl', 'acid', 'water', 'room temperature', 'hydrolysis', 'fast: white fumes of HCl'],
    ['acyl', 'ester', 'an alcohol or a phenol', 'room temperature', 'condensation', ''],
    ['acyl', 'amide', 'NH₃ or a primary amine', 'room temperature', 'condensation', ''],
    ['ester', 'acid', 'dilute H₂SO₄(aq) (or NaOH(aq), then acidify)', HYD, 'hydrolysis', 'also gives back the alcohol'],
    ['ester', 'alc1', 'dilute H₂SO₄(aq) or NaOH(aq)', HYD, 'hydrolysis', 'gives the alcohol the ester was made from (and the acid)'],
    ['ester', 'alc2', 'dilute H₂SO₄(aq) or NaOH(aq)', HYD, 'hydrolysis', 'gives the alcohol the ester was made from (and the acid)'],
    ['ester', 'phenol', 'NaOH(aq), then acidify', HYD, 'hydrolysis', 'only for a phenyl ester, e.g. phenyl benzoate'],
    ['amine', 'amide', 'an acyl chloride', 'room temperature', 'condensation', ''],
    ['amide', 'acid', 'dilute H₂SO₄(aq) (or NaOH(aq), then acidify)', HYD, 'hydrolysis', 'NH₃ (or NH₄⁺) is also formed'],
    ['amide', 'amine', LAH, 'room temperature', 'reduction', ''],
    ['nitrile', 'acid', 'dilute H₂SO₄(aq) (or NaOH(aq), then acidify)', HYD, 'hydrolysis', ''],
    ['nitrile', 'amine', LAH + ' (or H₂(g), Ni catalyst, heat)', 'room temperature', 'reduction', ''],
  ].map(([from, to, reag, cond, type, note]) => ({ from, to, reag, cond, type, note, first: from === 'ester' && to !== 'acid', last: (to === 'ester' && from !== 'acid' && from !== 'acyl') || (from === 'amine' && to === 'amide') }));
  // first: hydrolysing an ester gives back the alcohol or phenol it was made from, so that step is only used when the route starts at the ester.
  // last: when the start is only the partner (the alcohol in an ester, the amine in an amide), hydrolysis later would just give it back, so the route must end there.

  // Distinguishing tests: [test, positive result]. From the 9476 syllabus Qualitative Analysis Notes unless marked.
  const X = '(commonly taught; not in the syllabus test list)';
  const TESTS = {
    alkane: [['Br₂(aq) in the dark', 'stays orange: no reaction (compare an alkene)']],
    alkene: [['Br₂(aq)', 'orange Br₂(aq) is decolourised'], ['cold KMnO₄, H₂SO₄(aq)', 'purple decolourises ' + X]],
    arene: [['Br₂(aq)', 'stays orange: benzene does not decolourise it (unlike an alkene or phenol)'], ['KMnO₄, H₂SO₄(aq), heat', 'methylbenzene decolourises purple KMnO₄ (side chain oxidised); benzene does not']],
    nitro: [['no simple test', 'reduce to phenylamine (Sn, conc. HCl), then test that']],
    halo: [['heat with NaOH(aq), add dilute HNO₃, then AgNO₃(aq)', 'chloro: white ppt.; bromo: cream ppt.; iodo: yellow ppt.'], ['halogenoarene (e.g. chlorobenzene), same test', 'no ppt.: the C–X bond is not hydrolysed']],
    alc1: [['PCl₅ (solid)', 'white fumes of HCl'], ['KMnO₄, H₂SO₄(aq), heat', 'purple decolourises (primary and secondary only)'], ['K₂Cr₂O₇, H₂SO₄(aq), heat', 'orange turns green ' + X], ['alkaline I₂(aq), warm (iodoform)', 'pale yellow ppt. of CHI₃ only with a CH₃CH(OH)– group (ethanol is the only primary one)']],
    alc2: [['PCl₅ (solid)', 'white fumes of HCl'], ['KMnO₄, H₂SO₄(aq), heat', 'purple decolourises (tertiary alcohols do not)'], ['alkaline I₂(aq), warm (iodoform)', 'pale yellow ppt. of CHI₃ if it has a CH₃CH(OH)– group, e.g. propan-2-ol']],
    phenol: [['Br₂(aq)', 'orange decolourises and a white ppt. forms (2,4,6-tribromophenol)'], ['neutral FeCl₃(aq)', 'violet colour ' + X], ['Na₂CO₃(aq)', 'no CO₂: phenol is too weak an acid (a carboxylic acid fizzes)']],
    ald: [['2,4-DNPH', 'orange ppt. (any aldehyde or ketone)'], ['Tollens’ reagent, warm', 'silver mirror'], ['Fehling’s solution, warm', 'red-brown ppt. (aliphatic aldehydes only, not benzaldehyde)'], ['alkaline I₂(aq), warm (iodoform)', 'pale yellow ppt. only with CH₃CO– (ethanal)'], ['K₂Cr₂O₇, H₂SO₄(aq), heat', 'orange turns green: easily oxidised ' + X]],
    ket: [['2,4-DNPH', 'orange ppt.'], ['Tollens’ reagent or Fehling’s solution, warm', 'no change: ketones are not easily oxidised'], ['alkaline I₂(aq), warm (iodoform)', 'pale yellow ppt. with a CH₃CO– group, e.g. propanone']],
    hcn: [['no simple test', 'hydrolyse to the 2-hydroxy acid, then test for –COOH']],
    acid: [['Na₂CO₃(aq)', 'effervescence: CO₂ gives a white ppt. with limewater'], ['PCl₅ (solid)', 'white fumes of HCl']],
    acyl: [['water', 'steamy white fumes of HCl; then AgNO₃(aq) gives a white ppt. at once, no heating ' + X]],
    ester: [['no simple test', 'sweet, fruity smell; hydrolyse, then test for the acid and the alcohol']],
    amine: [['damp red litmus over ethylamine', 'turns blue: ethylamine is basic ' + X], ['Br₂(aq) with phenylamine', 'orange decolourises and a white ppt. forms']],
    amide: [['heat with NaOH(aq)', 'NH₃ given off (primary amide): turns damp red litmus blue']],
    nitrile: [['heat with NaOH(aq)', 'NH₃ given off: turns damp red litmus blue ' + X]],
  };
  // Shortest route (uniform-cost search). Returns the list of edges, [] if from === to, or null if no route.
  // The state carries whether the functional carbon is primary ('p') or secondary ('s'), so the map never turns
  // a secondary compound into a primary one by the back door (e.g. propan-2-ol → propene → steam gives propan-2-ol again).
  const BLOCK = { 'halo>alc2': 'pb', 'halo>alc1': 's', 'alkene>alc1': 's', 'halo>alkene': 'b', 'alc1>alkene': 'b' };   // 'b': a C₆H₅CH₂– compound from methylbenzene has no H to eliminate
  const flag = (k, f, u) => u === 'arene' && (k === 'halo' || k === 'acid') ? 'b' : k === 'alc1' || k === 'ald' ? (f === 'b' ? 'b' : 'p') : k === 'alc2' || k === 'ket' ? 's' : k === 'alkene' && f === 'p' ? '' : f;
  // Steps that change the carbon chain cost more, so a route that keeps the chain is preferred when one exists.
  const cost = e => /cleavage/.test(e.type) ? 2.5 : /one carbon/.test(e.note) ? 1.5 : 1;
  const route = (from, to) => {
    if (from === to) return [];
    const start = from + '|' + flag(from, ''), best = { [start]: 0 }, prev = {}, done = new Set();
    for (;;) {
      let st = null; for (const k in best) if (!done.has(k) && (st === null || best[k] < best[st])) st = k;
      if (st === null) return null;
      const [u, f] = st.split('|');
      if (u === to) { const r = []; for (let x = st; prev[x]; x = prev[x][0]) r.unshift(prev[x][1]); return r; }
      done.add(st);
      for (const e of E) {
        if (e.from !== u || (e.first && u !== from) || (e.last && e.to !== to) || (f && (BLOCK[u + '>' + e.to] || '').includes(f)) || e.to === from) continue;
        const nx = e.to + '|' + flag(e.to, f, u), c = best[st] + cost(e);
        if (!(nx in best) || c < best[nx]) { best[nx] = c; prev[nx] = [st, e]; }
      }
    }
  };
  // Challenge {q, a, o, why}, multiple choice. 1 Easy: type of reaction. 2 Medium: product group of one step. 3 Hard: tests, intermediates, named products.
  const nm = k => G[k][0], base = t => t.replace(/ \(.*\)$/, '').replace(/ in the side chain$/, '');
  const an = n => (/^[aeiou]/i.test(n) ? 'an ' : 'a ') + n.toLowerCase();
  const PAIRS = [];   // two-step routes, found once
  const fill = (a, pool, n = 3) => [a, ...TT.shuffle([...new Set(pool)].filter(x => x !== a)).slice(0, n)];
  const makeQ = lv => {
    if (lv === 1) {
      const e = TT.pick(E), a = base(e.type);
      return { q: `${nm(e.from)} → ${nm(e.to).toLowerCase()} using ${e.reag} (${e.cond}). What type of reaction is this?`, a, o: fill(a, E.map(x => base(x.type))), why: `It is ${e.type}.${e.note ? ' Note: ' + e.note + '.' : ''}` };
    }
    if (lv === 2) {
      const ok = E.filter(e => e.from !== 'ester' && E.filter(x => x.from === e.from && x.reag === e.reag && x.cond === e.cond).length === 1), e = TT.pick(ok), a = nm(e.to);
      return { q: `${nm(e.from)} (e.g. ${G[e.from][1]}) is treated with ${e.reag}; conditions: ${e.cond}. Which group forms?`, a, o: fill(a, Object.keys(G).filter(k => k !== e.from).map(nm)), why: `${e.type}${e.note ? '; ' + e.note : ''}.` };
    }
    const k = TT.pick(['test', 'mid', 'named']);
    if (k === 'test') {
      const [q, a, w, why] = TT.pick([
        ['Which test distinguishes ethanal from propanone?', 'Tollens’ reagent, warm', ['2,4-DNPH', 'Na₂CO₃(aq)', 'PCl₅ (solid)'], 'Ethanal gives a silver mirror; propanone is not oxidised. Both give an orange ppt. with 2,4-DNPH.'],
        ['Which test distinguishes propan-2-ol from propan-1-ol?', 'alkaline I₂(aq), warm', ['PCl₅ (solid)', 'KMnO₄, H₂SO₄(aq), heat', 'Na₂CO₃(aq)'], 'Only propan-2-ol has CH₃CH(OH)–, giving yellow CHI₃. Both alcohols give HCl fumes with PCl₅ and both decolourise hot KMnO₄.'],
        ['Which test distinguishes phenol from ethanoic acid?', 'Na₂CO₃(aq)', ['PCl₅ (solid)', 'NaOH(aq)', '2,4-DNPH'], 'Only the carboxylic acid is strong enough to release CO₂; both react with NaOH and with PCl₅.'],
        ['Which test distinguishes benzene from methylbenzene?', 'KMnO₄, H₂SO₄(aq), heat', ['Br₂(aq)', '2,4-DNPH', 'Na₂CO₃(aq)'], 'The methyl side chain is oxidised to –COOH and purple KMnO₄ decolourises; benzene does not react. Neither decolourises Br₂(aq).'],
        ['Which test distinguishes cyclohexene from cyclohexane?', 'Br₂(aq)', ['2,4-DNPH', 'Na₂CO₃(aq)', 'Tollens’ reagent, warm'], 'The alkene decolourises orange bromine water by electrophilic addition.'],
        ['Which test distinguishes 1-chlorobutane from 1-bromobutane?', 'heat with NaOH(aq), add dilute HNO₃, then AgNO₃(aq)', ['Br₂(aq)', '2,4-DNPH', 'Na₂CO₃(aq)'], 'Chloride gives a white ppt.; bromide gives a cream ppt.'],
        ['Which test distinguishes ethanal from benzaldehyde?', 'Fehling’s solution, warm', ['Tollens’ reagent, warm', '2,4-DNPH', 'Br₂(aq)'], 'Fehling’s gives a red-brown ppt. with aliphatic aldehydes only; both aldehydes give a silver mirror with Tollens’.'],
        ['Which test distinguishes ethanoyl chloride from chloroethane?', 'add water, then AgNO₃(aq) at room temperature', ['2,4-DNPH', 'Br₂(aq)', 'Tollens’ reagent, warm'], 'The acyl chloride is hydrolysed at once (steamy fumes, immediate white AgCl); chloroethane needs heating with NaOH first.']]);
      return { q, a, o: [a, ...w], why };
    }
    if (k === 'mid') {
      if (!PAIRS.length) for (const f of Object.keys(G)) for (const t of Object.keys(G)) { const r = route(f, t); if (r && r.length === 2) PAIRS.push([f, t, r]); }
      const pairs = PAIRS;
      const [f, t, r] = TT.pick(pairs), mid = r[0].to, can = g => E.some(e => e.from === f && e.to === g) && E.some(e => e.from === g && e.to === t);
      return { q: `A two-step synthesis turns ${an(nm(f))} into ${an(nm(t))}. Step 1 uses ${r[0].reag} (${r[0].cond}); step 2 uses ${r[1].reag} (${r[1].cond}). What is the intermediate?`,
        a: nm(mid), o: fill(nm(mid), Object.keys(G).filter(g => g !== mid && g !== f && g !== t && !can(g)).map(nm)), why: `Step 1 is ${r[0].type}, giving ${an(nm(mid))}; step 2 is ${r[1].type}.` };
    }
    const [q, a, w, why] = TT.pick([
      ['Propene reacts with HBr(g). What is the major product?', '2-bromopropane', ['1-bromopropane', '1,2-dibromopropane', 'propan-2-ol'], 'Markovnikov: H adds to the carbon that already has more H, via the more stable secondary carbocation.'],
      ['2-methylpropan-2-ol is heated with acidified K₂Cr₂O₇. What is seen?', 'the solution stays orange', ['the solution turns green', 'a silver mirror forms', 'white fumes form'], 'It is a tertiary alcohol, so it is not oxidised.'],
      ['But-2-ene, CH₃CH=CHCH₃, is heated with acidified KMnO₄. What forms?', 'ethanoic acid', ['butanoic acid', 'propanone', 'butane-2,3-diol'], 'Oxidative cleavage: each =CHCH₃ end becomes CH₃COOH.'],
      ['Ethanal reacts with HCN and a trace of KCN. What forms?', '2-hydroxypropanenitrile', ['ethanenitrile', '2-hydroxyethanenitrile', 'propanenitrile'], 'Nucleophilic addition of CN⁻ adds one carbon: CH₃CH(OH)CN.'],
      ['Bromoethane is heated with KCN in ethanol. What forms?', 'propanenitrile', ['ethanenitrile', 'ethylamine', 'ethanol'], 'Nucleophilic substitution by CN⁻ adds one carbon: CH₃CH₂CN.'],
      ['Methylbenzene reacts with Cl₂ in UV light. What forms?', '(chloromethyl)benzene', ['2-chloromethylbenzene and 4-chloromethylbenzene', 'chlorobenzene', 'benzoic acid'], 'Free-radical substitution happens in the side chain; with AlCl₃ instead, the ring would be substituted.'],
      ['Methyl propanoate is heated under reflux with NaOH(aq). What forms?', 'sodium propanoate and methanol', ['propanoic acid and methanol', 'sodium methanoate and propan-1-ol', 'propan-1-ol and methanol'], 'Alkaline hydrolysis gives the carboxylate salt; acidify afterwards to get the acid.'],
      ['Which of these gives a pale yellow ppt. with warm alkaline I₂(aq)?', 'ethanol', ['methanol', 'propan-1-ol', 'propanal'], 'Only ethanol has the CH₃CH(OH)– group needed for the iodoform test.']]);
    return { q, a, o: [a, ...w], why };
  };
  TT.org = { G, ROWS, E, TESTS, route, makeQ };

  TT.tools.organic = {
    name: 'Organic reaction map', subject: 'Chemistry', level: 'JC1–2',
    blurb: 'Tap a start and a target functional group to get the route with reagents and conditions for every step, or tap a group for its distinguishing tests (2,4-DNPH, Tollens’, Fehling’s, iodoform, bromine water and more).',
    mount(el) {
      const s = { mode: 'route', a: 'alkene', b: 'ester', pick: 'a', g: 'ald' };
      el.innerHTML = `<style>
        .og-map{display:grid;gap:8px}.og-row b{display:block;font-size:13px;opacity:.7;margin:2px 0}
        .og-row div{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
        .og-map button{min-height:52px;padding:4px 6px;font-size:15px;line-height:1.15;white-space:normal}
        .og-map button.og-a{background:#2f6fe0;color:#fff;border-color:#2f6fe0}.og-map button.og-b{background:#e4002b;color:#fff;border-color:#e4002b}
        .og-map button.og-r{outline:3px dashed #2f6fe0;outline-offset:-5px}
        .og-step{border:2px solid var(--line);border-radius:14px;padding:10px 14px;margin:0}
        .og-arr{text-align:center;font-size:22px;line-height:1.4;margin:0}.og-arr small{font-size:14px;font-weight:700}
        .og-step .og-c{font-weight:800}
      </style>
      <div class="split"><div>
        <div class="seg" role="group" aria-label="What to do" style="margin-bottom:8px"><button data-m="route">Find a route</button><button data-m="test">Tests for a group</button></div>
        <p class="note" id="og-hint" aria-live="polite"></p>
        <div class="og-map" id="og-map">${ROWS.map(([h, ids]) => `<div class="og-row"><b>${h}</b><div>${ids.map(k => `<button data-g="${k}">${G[k][0]}</button>`).join('')}</div></div>`).join('')}</div>
      </div>
      <div class="panel" id="og-out" aria-live="polite"></div></div>
      <div class="card"><b>Challenge</b><p id="og-q">Press New challenge.</p><div class="row" id="og-o"></div><div class="row"><button class="pri" id="og-new">New challenge</button>${TT.levelSel('og')}</div><p id="og-r" aria-live="polite"></p></div>`;
      const $ = id => el.querySelector('#' + id);
      const name = k => G[k][0];
      const show = () => {
        el.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === s.mode));
        const r = s.mode === 'route' ? route(s.a, s.b) : null, on = new Set((r || []).map(e => e.to));
        el.querySelectorAll('[data-g]').forEach(b => {
          const k = b.dataset.g;
          b.className = s.mode === 'route' ? (k === s.a ? 'og-a' : k === s.b ? 'og-b' : on.has(k) ? 'og-r' : '') : (k === s.g ? 'og-a' : '');
          b.setAttribute('aria-pressed', s.mode === 'route' ? k === s.a || k === s.b : k === s.g);
        });
        if (s.mode === 'route') {
          $('og-hint').innerHTML = s.pick === 'a' ? 'Tap the <b style="color:#2f6fe0">start</b> group.' : 'Now tap the <b style="color:#e4002b">target</b> group.';
          let h = `<p class="big">${name(s.a)} → ${name(s.b)}</p>`;
          if (!r) h += `<p class="bad">There is no route from ${name(s.a).toLowerCase()} to ${name(s.b).toLowerCase()} using the reactions in the H2 syllabus.</p>` +
            (s.b === 'arene' ? '<p class="note">The benzene ring itself is not made in the syllabus reactions; side chains are added by Friedel–Crafts alkylation (halogenoalkane, AlCl₃).</p>' : s.b === 'phenol' ? '<p class="note">Phenol is not made from other groups in the syllabus, apart from hydrolysing a phenyl ester.</p>' : '');
          else if (!r.length) h += '<p>Start and target are the same. Tap another target.</p>';
          else {
            h += `<p class="note">${r.length} step${r.length > 1 ? 's' : ''} (the shortest route that keeps the carbon chain where it can; other routes may exist).</p><div class="og-step"><b>${name(s.a)}</b> <small>e.g. ${G[s.a][1]}</small></div>`;
            r.forEach((e, i) => { h += `<p class="og-arr">↓ <small>Step ${i + 1}: ${e.type}</small></p><div class="og-step"><div class="og-c">${e.reag}</div><div>Conditions: ${e.cond}</div>${e.note ? `<div class="note">${e.note}</div>` : ''}<hr style="border:0;border-top:1px solid var(--line)"><b>${name(e.to)}</b> <small>e.g. ${G[e.to][1]}</small></div>`; });
          }
          $('og-out').innerHTML = h;
        } else {
          $('og-hint').textContent = 'Tap a group to see how to test for it and what it reacts to give.';
          const k = s.g, out = E.filter(e => e.from === k), inn = E.filter(e => e.to === k);
          $('og-out').innerHTML = `<p class="big">${name(k)}</p><p class="note">e.g. ${G[k][1]}</p><h3>Tests</h3><table><tr><th>Test</th><th>Positive result</th></tr>${TESTS[k].map(([t, r]) => `<tr><td>${t}</td><td>${r}</td></tr>`).join('')}</table>` +
            `<h3>Reacts to give</h3>${out.length ? `<ul class="facts">${out.map(e => `<li><b>${name(e.to)}</b>: ${e.reag}; ${e.cond}</li>`).join('')}</ul>` : '<p class="note">No onward reactions to another group here.</p>'}` +
            `<h3>Made from</h3>${inn.length ? `<ul class="facts">${inn.map(e => `<li><b>${name(e.from)}</b>: ${e.reag}; ${e.cond}</li>`).join('')}</ul>` : '<p class="note">Not made from another group in the syllabus.</p>'}`;
        }
      };
      el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { s.mode = b.dataset.m; show(); });
      el.querySelectorAll('[data-g]').forEach(b => b.onclick = () => {
        const k = b.dataset.g;
        if (s.mode === 'test') s.g = k; else if (s.pick === 'a') { s.a = k; s.pick = 'b'; } else { s.b = k; s.pick = 'a'; }
        show();
      });
      $('og-new').onclick = () => {
        const Q = makeQ(TT.level('og')); $('og-q').textContent = Q.q; $('og-r').textContent = '';
        $('og-o').innerHTML = TT.shuffle(Q.o).map(x => `<button data-o="${TT.esc(x)}">${TT.esc(x)}</button>`).join('');
        $('og-o').querySelectorAll('button').forEach(b => b.onclick = () => { const ok = b.dataset.o === Q.a; $('og-r').textContent = (ok ? 'Correct! ' : `No: ${Q.a}. `) + Q.why; $('og-r').className = ok ? 'ok' : 'bad'; });
      };
      show();
    }
  };

  // Printable worksheet question (worksheet.js): multiple choice.
  TT.qmakers.organic = { make: lv => { const c = TT.org.makeQ(lv); return { q: c.q, a: String(c.a), choices: TT.shuffle([...new Set(c.o.map(String))]) }; } };
})(globalThis.TT = globalThis.TT || {});
