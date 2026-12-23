(TT => {
  // ---------- Pure logic (TT.cl), tested in checks/chemlab.js ----------
  const cl = TT.cl = TT.cl || {};
  const lc = s => s[0].toLowerCase() + s.slice(1); // lower-case the first letter only: keeps KMnO₄, Copper(II)
  cl.gases = {
    H2: { name: 'hydrogen', f: 'H₂' }, O2: { name: 'oxygen', f: 'O₂' }, CO2: { name: 'carbon dioxide', f: 'CO₂' },
    NH3: { name: 'ammonia', f: 'NH₃' }, Cl2: { name: 'chlorine', f: 'Cl₂', tint: '#dcef8f' }, SO2: { name: 'sulfur dioxide', f: 'SO₂' },
  };
  cl.gasTests = {
    lighted: 'Lighted splint at the mouth', glowing: 'Glowing splint into the tube', limewater: 'Bubble into limewater',
    redLitmus: 'Damp red litmus paper', blueLitmus: 'Damp blue litmus paper', kmno4: 'Bubble into acidified KMnO₄(aq)',
  };
  cl.gasKey = { H2: 'lighted', O2: 'glowing', CO2: 'limewater', NH3: 'redLitmus', Cl2: 'blueLitmus', SO2: 'kmno4' };
  // Observation for one gas and one test, in O-level wording.
  cl.gasTest = (g, t) => {
    if (!cl.gases[g] || !cl.gasTests[t]) return null;
    switch (t) {
      case 'lighted': return g === 'H2' ? 'the gas burns with a "pop" sound (squeaky pop)' : g === 'O2' ? 'the splint burns more brightly' : 'the lighted splint is extinguished';
      case 'glowing': return g === 'O2' ? 'the glowing splint relights' : 'the glowing splint does not relight';
      case 'limewater': return g === 'CO2' || g === 'SO2' ? 'a white precipitate forms (limewater turns milky)'
        : 'no visible change (limewater stays colourless)';
      case 'redLitmus': return g === 'NH3' ? 'damp red litmus paper turns blue' : g === 'Cl2' ? 'damp red litmus paper is bleached (turns white)' : 'no change (stays red)';
      case 'blueLitmus': return g === 'Cl2' ? 'damp blue litmus paper turns red, then is bleached (turns white)' : g === 'SO2' ? 'damp blue litmus paper turns red'
        : g === 'CO2' ? 'damp blue litmus paper turns slightly red' : 'no change (stays blue)';
      default: return g === 'SO2' ? 'acidified potassium manganate(VII) turns from purple to colourless' : 'no change (stays purple)';
    }
  };

  // Cations: [precipitate colour, soluble in excess?, colour of the solution in excess]; null = no precipitate.
  cl.cations = {
    'Cu2+': { f: 'Cu²⁺', name: 'copper(II)', sol: '#6cb4ea', NaOH: ['light blue', 0], NH3: ['light blue', 1, 'dark blue'] },
    'Fe2+': { f: 'Fe²⁺', name: 'iron(II)', sol: '#d7ecc9', NaOH: ['green', 0], NH3: ['green', 0] },
    'Fe3+': { f: 'Fe³⁺', name: 'iron(III)', sol: '#ebc56c', NaOH: ['red-brown', 0], NH3: ['red-brown', 0] },
    'Zn2+': { f: 'Zn²⁺', name: 'zinc', NaOH: ['white', 1, 'colourless'], NH3: ['white', 1, 'colourless'] },
    'Al3+': { f: 'Al³⁺', name: 'aluminium', NaOH: ['white', 1, 'colourless'], NH3: ['white', 0] },
    'Ca2+': { f: 'Ca²⁺', name: 'calcium', NaOH: ['white', 0], NH3: null },
    'NH4+': { f: 'NH₄⁺', name: 'ammonium', NaOH: null, NH3: null },
  };
  cl.cationTest = (ion, reag, excess) => {
    const c = cl.cations[ion]; if (!c || !['NaOH', 'NH3'].includes(reag)) return null;
    const r = c[reag];
    if (!r) return ion === 'Ca2+' ? 'no precipitate (or a very slight white precipitate)'
      : ion === 'NH4+' && reag === 'NaOH' ? 'no precipitate; on warming, ammonia gas is given off (turns damp red litmus paper blue)' : 'no precipitate';
    if (!excess) return `${r[0]} precipitate`;
    return r[1] ? `${r[0]} precipitate, soluble in excess, giving a ${r[2]} solution` : `${r[0]} precipitate, insoluble in excess`;
  };

  cl.anions = { 'CO32-': { f: 'CO₃²⁻', name: 'carbonate' }, 'Cl-': { f: 'Cl⁻', name: 'chloride' }, 'I-': { f: 'I⁻', name: 'iodide' }, 'SO42-': { f: 'SO₄²⁻', name: 'sulfate' }, 'NO3-': { f: 'NO₃⁻', name: 'nitrate' } };
  cl.anionTests = {
    acid: 'Add dilute hydrochloric acid; bubble any gas into limewater',
    ag: 'Acidify with dilute nitric acid, then add aqueous silver nitrate',
    ba: 'Acidify with dilute nitric acid, then add aqueous barium nitrate',
    al: 'Add aqueous sodium hydroxide, then aluminium foil; warm carefully',
  };
  cl.anionKey = { 'CO32-': 'acid', 'Cl-': 'ag', 'I-': 'ag', 'SO42-': 'ba', 'NO3-': 'al' };
  cl.anionTest = (ion, t) => {
    if (!cl.anions[ion] || !cl.anionTests[t]) return null;
    const fizz = ion === 'CO32-' ? 'effervescence when the acid is added; ' : '';
    if (t === 'acid') return ion === 'CO32-' ? 'effervescence; the gas gives a white precipitate with limewater (carbon dioxide)' : 'no effervescence';
    if (t === 'ag') return ion === 'Cl-' ? 'white precipitate' : ion === 'I-' ? 'yellow precipitate' : fizz + 'no precipitate';
    if (t === 'ba') return ion === 'SO42-' ? 'white precipitate' : fizz + 'no precipitate';
    return ion === 'NO3-' ? 'ammonia gas is given off (turns damp red litmus paper blue)' : 'no ammonia given off (damp red litmus paper stays red)';
  };

  // Average of concordant titres: the largest set within 0.10 cm³ of each other (in hundredths, so floats cannot fool it).
  cl.titreAverage = titres => {
    const t = (titres || []).map(Number).filter(Number.isFinite).map(x => Math.round(x * 100)).sort((a, b) => a - b);
    let best = null;
    for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length && t[j] - t[i] <= 10; j++) {
      const g = t.slice(i, j + 1);
      if (!best || g.length > best.length || (g.length === best.length && g.at(-1) - g[0] < best.at(-1) - best[0])) best = g;
    }
    if (!best) return null;
    return { mean: Math.round(best.reduce((a, b) => a + b, 0) / best.length) / 100, used: best.map(x => x / 100) };
  };
  // Concentration of the alkali in the flask (mol/dm³) from the acid in the burette. ratio = mol alkali per mol acid.
  cl.titrConc = (cAcid, titre, vAlk, ratio = 1) => (vAlk > 0 && titre > 0 ? cAcid * titre / 1000 * ratio / (vAlk / 1000) : null);

  // Salt preparation method from solubility rules.
  const ALWAYS = ['Na+', 'K+', 'NH4+'];
  cl.insoluble = (cat, an) => !ALWAYS.includes(cat) && (an === 'CO32-' || (['Cl-', 'Br-', 'I-'].includes(an) && ['Ag+', 'Pb2+'].includes(cat)) || (an === 'SO42-' && ['Ba2+', 'Pb2+', 'Ca2+'].includes(cat)));
  cl.saltMethod = (cat, an) => (cl.insoluble(cat, an) ? 'precipitation' : ALWAYS.includes(cat) ? 'titration' : 'excess');

  // Marble chips (in excess) + 20 cm³ HCl: acid is limiting, so V∞ = n(HCl)/2 × 24 000 cm³. Surface area and temperature change only k.
  const SIZE = { large: 1, small: 2.5, powder: 6 };
  cl.rateCurve = ({ conc = 0.2, temp = 30, size = 'large', vol = 20 } = {}) => {
    if (!SIZE[size] || !(conc > 0) || !(vol > 0)) return null;
    const vmax = conc * vol / 1000 / 2 * 24000, k = 0.012 * SIZE[size] * 2 ** ((temp - 30) / 10);
    return { vmax, k, initialRate: vmax * k, v: t => vmax * (1 - Math.exp(-k * Math.max(0, t))) };
  };
  cl.rf = (spot, solvent) => {
    spot = +spot; solvent = +solvent;
    if (!(solvent > 0) || !(spot >= 0) || spot > solvent) return null;
    return Math.round(spot / solvent * 100) / 100;
  };

  // ---------- Experimental errors: teacher "Set errors" panel and "Spot the error" ----------
  // errs = { id: size } for the errors switched on (size in the entry's unit; true when it has no size). {} = no errors.
  const QUANT = { high: 'too high', low: 'too low', none: 'unaffected' };
  const QUAL = { high: 'a false positive (a result that should not be there)', low: 'a false negative (an expected result is missed)', none: 'unaffected' };
  const SCATTER = { ...QUANT, scatter: 'unreliable (scattered, not one direction)' };
  // id, name (shown to teacher and as a spot-the-error option), dir (key of dirs), effect, avoid, clue (symptom for spot the error; none = distractor).
  const X = (id, name, dir, effect, avoid, clue, o) => ({ id, name, dir, effect, avoid, clue, ...o });
  cl.errorTypes = {
    gas: { result: 'the test result', dirs: QUAL, list: [
      X('dryLitmus', 'Dry litmus paper used instead of damp', 'low', 'A gas must dissolve in the water on the paper to act as an acid, alkali or bleach, so dry litmus shows no change: ammonia, chlorine and sulfur dioxide are missed.', 'Dampen the litmus paper with distilled water first.', 'Neither litmus paper changes colour for any gas, not even ammonia or chlorine.'),
      X('splint', 'Lighted splint pushed down into the tube, not held at the mouth', 'low', 'Hydrogen pops where it mixes with air at the mouth of the tube. Pushed inside, the splint is put out with no pop, so hydrogen is missed.', 'Hold the lighted splint at the mouth of the tube (only the glowing splint goes inside, for oxygen).', 'The lighted splint goes out with no pop, even with hydrogen.'),
      X('bigTube', 'Gas collected in a larger test tube', 'none', 'No effect: each test depends on which gas is present, not on the size of the tube.', 'Nothing to avoid.'),
    ] },
    cation: { result: 'the test result', dirs: QUAL, list: [
      X('contaminated', 'Test tube not clean (traces of another solution)', 'high', 'Traces of another metal ion left in the tube give an extra precipitate, so a precipitate is recorded that this ion does not give.', 'Use a clean test tube, rinsed with distilled water, for each test.', 'A slight white precipitate appears even where none is expected.'),
      X('little', 'Too little alkali added, so "in excess" is never reached', 'low', 'A precipitate that dissolves in excess (Zn²⁺ and Al³⁺ with NaOH; Zn²⁺ and Cu²⁺ with NH₃) stays, so it is wrongly recorded as insoluble in excess.', 'Keep adding the alkali, shaking, until the tube is about half full.', 'No precipitate ever dissolves in excess, not even with zinc ions.'),
      X('notWarm', 'Ammonium test not warmed', 'low', 'Ammonia is given off from NH₄⁺ and NaOH(aq) only on warming, so damp red litmus stays red and the ammonium ion is missed.', 'Warm the mixture gently and hold damp red litmus paper at the mouth of the tube.', 'Damp red litmus paper never turns blue, even for an ammonium salt.'),
    ] },
    anion: { result: 'the test result', dirs: QUAL, list: [
      X('contaminated', 'Test tube rinsed with tap water (contains chloride ions)', 'high', 'Tap water contains chloride ions, which give a white precipitate with silver nitrate, so chloride seems to be present when it is not.', 'Rinse apparatus with distilled water.', 'Silver nitrate gives a slight white precipitate with every solution.'),
      X('notWarm', 'Nitrate test not warmed', 'low', 'Aluminium reduces nitrate to ammonia only on warming; without warming no ammonia comes off, damp red litmus stays red and nitrate is missed.', 'Warm the mixture of solution, NaOH(aq) and aluminium foil gently.', 'In the nitrate test, damp red litmus paper never turns blue.'),
      X('dryLitmus', 'Dry red litmus paper used in the nitrate test', 'low', 'Ammonia must dissolve in water on the paper to make it alkaline; dry litmus stays red, so nitrate is missed.', 'Dampen the litmus paper with distilled water.', 'In the nitrate test a sharp-smelling gas is given off, but the litmus paper stays red.'),
    ] },
    titration: { result: 'the titre (and the calculated concentration of NaOH)', dirs: SCATTER, list: [
      X('burette', 'Burette rinsed with water, not the acid', 'high', 'Water left in the burette dilutes the acid, so more acid is needed to neutralise the alkali: every titre is too high.', 'Rinse the burette with a little of the acid before filling it.', 'The accurate titres agree with each other but are larger than the rest of the class got with the same solutions.', { sizes: [2, 5, 10], unit: '% water' }),
      X('pipette', 'Pipette rinsed with water, not the alkali', 'low', 'Water left in the pipette dilutes the alkali, so the 25.0 cm³ holds less NaOH and less acid is needed: every titre is too low.', 'Rinse the pipette with a little of the alkali before use.', 'The accurate titres agree with each other but are smaller than the rest of the class got with the same solutions.', { sizes: [2, 5, 10], unit: '% water' }),
      X('flask', 'Conical flask rinsed with distilled water', 'none', 'No effect: water in the flask does not change the number of moles of NaOH pipetted in, so the same volume of acid is needed.', 'Nothing to avoid; but never rinse the flask with the alkali, which would add extra NaOH.'),
      X('bubble', 'Air bubble left in the burette jet', 'high', 'In the first titration the bubble is pushed out, so the reading falls by more than the volume of acid delivered: the first (rough) titre is too high; later titres are not affected.', 'Run a little acid through the tap to fill the jet before the first reading.', 'The first titre is larger than expected, but the later ones agree with each other.', { sizes: [0.1, 0.3, 0.5], unit: 'cm³', read: true }),
      X('above', 'Final burette reading taken with the eye above the meniscus', 'low', 'Looking down lines the meniscus up with a mark above it; the burette scale increases downwards, so the final reading is too small and the titre too low. (If both readings were taken this way, the error would cancel.)', 'Read the bottom of the meniscus with your eye level with it.', 'The titres agree but are slightly small. Look at the magnifier: where is the eye?', { sizes: [0.1, 0.2, 0.4], unit: 'cm³', read: true }),
      X('below', 'Final burette reading taken with the eye below the meniscus', 'high', 'Looking up lines the meniscus up with a mark below it, so the final reading is too large and the titre too high.', 'Read the bottom of the meniscus with your eye level with it.', 'The titres agree but are slightly large. Look at the magnifier: where is the eye?', { sizes: [0.1, 0.2, 0.4], unit: 'cm³', read: true }),
      X('overshoot', 'Flask not swirled, so the end point is overshot', 'high', 'Unmixed acid hides the end point; the colour change is seen late, after extra acid has been added: titres too high and uneven.', 'Swirl after each addition and add drop by drop near the end point.', 'Every titre is too large, by a different amount each time, and the flask ends up past the end-point colour.', { sizes: [0.2, 0.4, 0.8], unit: 'cm³' }),
      X('funnel', 'Funnel left in the top of the burette', 'low', 'Acid left in the funnel drips into the burette during the titration, so the level falls by less than the volume delivered: final reading too small, titre too low.', 'Remove the funnel after filling, before taking the initial reading.', 'The titres agree but are slightly small. Look at the top of the burette.', { sizes: [0.1, 0.2, 0.4], unit: 'cm³', read: true }),
      X('indicator', 'End point judged at the wrong colour (methyl orange taken to red, not orange)', 'high', 'Waiting for the full red colour means extra acid is added after the true end point (orange): every titre is too high by about the same amount.', 'Stop at the first permanent colour change (orange for methyl orange); compare with a reference flask.', 'The titres agree with each other but are too large, and the flask is red at the end.', { sizes: [0.1, 0.2, 0.3], unit: 'cm³' }),
      X('scatter', 'Inconsistent technique: titres not concordant', 'scatter', 'Titres scatter above and below the true value, so no two agree within 0.10 cm³ and the average is unreliable rather than one-way wrong.', 'Use the same careful technique every time, and repeat until two titres are within 0.10 cm³.', 'The titres scatter above and below each other and no two agree within 0.10 cm³.', { sizes: [0.2, 0.4, 0.6], unit: 'cm³' }),
    ] },
    salt: { result: 'the mass of crystals', dirs: QUANT, list: [
      X('noExcess', 'Copper(II) oxide not added in excess', 'low', 'Some sulfuric acid is left unreacted, so less copper(II) sulfate forms (mass too low) and the crystals are contaminated with acid.', 'Add the base until some is left undissolved, then filter off the excess.', 'No black solid was left before filtering, and the crystals are sticky and turn blue litmus red.', { sizes: [10, 25, 50], unit: '% acid unreacted',
        steps: { 1: 'The black solid dissolves and the solution turns blue. All the solid has dissolved.', 2: 'There is no black residue on the filter paper; the filtrate is blue.', 6: '+The crystals feel damp and sticky; a solution of them turns blue litmus paper red.' } }),
      X('dryness', 'Filtrate heated to dryness instead of to saturation', 'low', 'Heating to dryness drives off the water of crystallisation (and can decompose the salt): white anhydrous CuSO₄ forms instead of blue crystals, and the mass is too low (160 g instead of 250 g per mole).', 'Heat only until a drop on a cooled glass rod forms crystals, then leave the solution to cool.', 'There are no blue crystals, only a white powder, and the mass is low.', {
        steps: { 3: 'The solution spits and dries to a solid that turns white.', 4: 'There is no solution left: nothing crystallises.', 5: 'A white powder is scraped onto the filter paper.', 6: 'A white powder, not blue crystals.' } }),
      X('wet', 'Crystals weighed while still wet', 'high', 'The water on the crystals is weighed too, so the mass (and percentage yield) is too high.', 'Dry the crystals between filter papers, and weigh again until the mass stays the same.', 'The yield is over 100% and the crystals glisten with water.', { sizes: [0.5, 1, 2], unit: 'g of water', steps: { 6: '+The crystals still glisten with water when they are weighed.' } }),
      X('losses', 'Product lost while transferring and filtering', 'low', 'Crystals left on the filter paper, glass rod or beaker, or solution spilt, are not weighed: mass too low (though the product is still pure).', 'Transfer carefully and scrape all the crystals off the filter paper and glass rod.', 'The crystals look pure and blue, but the yield is low.', { sizes: [10, 20, 30], unit: '% lost', steps: { 5: '+Some crystals stay stuck to the filter paper and the glass rod.' } }),
    ] },
    precip: { result: 'the mass of dry precipitate', dirs: QUANT, list: [
      X('noWash', 'Precipitate not washed', 'high', 'Solution of the soluble salt left on the solid dries on it, so the product is impure and its mass is too high.', 'Wash the residue on the filter paper with distilled water.', 'The dry solid has small colourless crystals mixed into it, and the mass is above the theoretical yield.', { sizes: [0.1, 0.2, 0.4], unit: 'g of soluble salt', steps: { 3: '+Small colourless crystals are mixed into the dry solid.' } }),
      X('wet', 'Precipitate weighed while still wet', 'high', 'The water in the solid is weighed too, so the mass is too high.', 'Dry the residue fully (warm oven or filter papers) and weigh until the mass stays the same.', 'The solid looks damp and clumps together, and the mass is above the theoretical yield.', { sizes: [0.2, 0.5, 1], unit: 'g of water', steps: { 3: '+The solid still looks damp and clumps together when it is weighed.' } }),
      X('losses', 'Precipitate lost during filtering', 'low', 'Fine precipitate passes round the filter paper or is left in the beaker, so less solid is weighed: mass too low.', 'Fold and seat the filter paper properly and rinse the beaker onto the filter with distilled water.', 'The filtrate is slightly cloudy and the mass is low.', { sizes: [10, 20, 30], unit: '% lost', steps: { 1: '+The filtrate is slightly cloudy.' } }),
    ] },
    rate: { result: 'the volumes of gas recorded', dirs: SCATTER, list: [
      X('bung', 'Bung put in late: gas escaped at the start', 'low', 'Gas made before the bung was in is lost: nothing is collected at first and every later volume, including the final one, is too low. The curve levels off lower.', 'Have the bung ready, or put the acid in a small tube inside the flask and tip it over once the bung is in.', 'No gas is collected for the first few seconds, and the final volume is lower than calculated from the acid.', { sizes: [5, 10, 20], unit: 's' }),
      X('leak', 'Leaky bung, tubing or syringe', 'low', 'Some gas escapes all the time, so every volume is too low and the curve levels off below the calculated volume.', 'Check that the bung, tubing and syringe are airtight before starting.', 'The curve starts at zero with the usual shape, but every reading is lower and it levels off below the calculated volume.', { sizes: [5, 10, 20], unit: '% lost' }),
      X('sticks', 'Syringe plunger sticks', 'low', 'The plunger stays put until the pressure builds up, then jumps: readings rise in steps and lag behind the gas made, so most are too low.', 'Check that the plunger moves freely before starting.', 'The volume rises in sudden jumps, not smoothly.', { sizes: [4, 8, 12], unit: 'cm³ steps' }),
      X('late', 'Stopwatch started late', 'high', 'The reaction was already going before timing started, so each volume belongs to a later time: the curve is shifted left and does not start at zero. The final volume is unchanged.', 'Start the stopwatch the moment the acid is added and the bung is in.', 'At time 0 the syringe already shows some gas.', { sizes: [5, 10, 20], unit: 's' }),
      X('temp', 'Temperature not controlled (no water bath)', 'high', 'The reaction is exothermic, so without a water bath the mixture warms up and the rate rises: volumes are higher than at a steady temperature. The final volume is unchanged.', 'Stand the flask in a water bath at a fixed temperature and record it.', 'The curve is steeper than expected for the temperature chosen, but levels off at the calculated volume.', { sizes: [3, 6, 10], unit: '°C rise' }),
      X('mixed', 'Marble chips of mixed sizes', 'scatter', 'The surface area is not controlled, so the rate is not reproducible: points wobble about a smooth curve and repeat runs do not agree. The final volume is still set by the acid.', 'Use chips of one size (sieve them) and the same mass each time.', 'The points wobble either side of a smooth curve, and repeat runs do not agree.', { sizes: [2, 4, 6], unit: 'cm³ wobble' }),
    ] },
    chroma: { result: 'the chromatogram and Rf values', dirs: { extra: 'extra spots or streaks appear', lost: 'spots or Rf values are lost', wrong: 'Rf values are wrong', none: 'unaffected' }, list: [
      X('ink', 'Baseline drawn in ink, not pencil', 'extra', 'The ink dissolves in the solvent and runs up the paper, giving coloured streaks that mix with the spots.', 'Draw the baseline in pencil (graphite does not dissolve).', 'Coloured streaks run up the paper from the whole baseline.'),
      X('above', 'Solvent level above the baseline', 'lost', 'The spots dissolve into the solvent in the beaker instead of moving up the paper, so there are no spots and no Rf values.', 'Keep the solvent level below the baseline.', 'The spots disappear and the solvent in the beaker turns coloured.'),
      X('noFront', 'Solvent front not marked', 'lost', 'The solvent evaporates once the paper is taken out, so its front can no longer be seen and Rf values cannot be calculated.', 'Mark the solvent front in pencil as soon as you take the paper out.', 'The spots are there, but nothing shows how far the solvent went.'),
      X('lid', 'No lid on the beaker', 'wrong', 'Solvent evaporates from the paper, so the front rises unevenly (lower on one side) and spots in different lanes travel different distances: Rf values are wrong and spots of the same dye no longer line up.', 'Cover the beaker so the air inside stays saturated with solvent vapour.', 'The solvent front is slanted, and spots of the same dye are not level across the paper.', { sizes: [6, 12, 18], unit: 'mm' }),
    ] },
  };
  const has = (errs, id) => Object.prototype.hasOwnProperty.call(errs || {}, id);
  cl.gasTestErr = (g, t, errs = {}) => {
    const o = cl.gasTest(g, t); if (!o) return o;
    if (has(errs, 'dryLitmus') && /Litmus/.test(t)) return `no change (dry ${t === 'redLitmus' ? 'red litmus paper stays red' : 'blue litmus paper stays blue'})`;
    if (has(errs, 'splint') && t === 'lighted' && g === 'H2') return 'the lighted splint is extinguished';
    return o;
  };
  cl.cationTestErr = (ion, reag, excess, errs = {}) => {
    let o = cl.cationTest(ion, reag, excess); if (!o) return o;
    const r = cl.cations[ion][reag];
    if (has(errs, 'little') && excess && r && r[1]) o = `${r[0]} precipitate, insoluble in excess`;
    if (has(errs, 'notWarm')) o = o.replace(/; on warming, ammonia gas is given off.*$/, '; no ammonia detected (damp red litmus paper stays red)');
    if (has(errs, 'contaminated')) o = o.replace(/^no precipitate( \(or a very slight white precipitate\))?/, 'a slight white precipitate');
    return o;
  };
  cl.anionTestErr = (ion, t, errs = {}) => {
    let o = cl.anionTest(ion, t); if (!o) return o;
    if (t === 'al' && has(errs, 'notWarm')) o = 'no ammonia given off (damp red litmus paper stays red)';
    else if (t === 'al' && has(errs, 'dryLitmus')) o = ion === 'NO3-' ? 'a sharp-smelling gas is given off, but the dry red litmus paper stays red' : o.replace('damp', 'dry');
    if (t === 'ag' && has(errs, 'contaminated')) o = o.replace(/no precipitate$/, 'a slight white precipitate');
    return o;
  };
  // Titre (cm³, to 0.05) for titration number i (0 = the first, rough one). only: 'read' = just the reading errors, 'ep' = just the end-point ones.
  const SC = [0.6, -1, 1.5, -2, 2.5, -3], OV = [1, 0.5, 1.4, 0.8, 1.2, 0.6];
  const TIT = {
    burette: (t, s) => t / (1 - s / 100), pipette: (t, s) => t * (1 - s / 100), flask: t => t,
    bubble: (t, s, i) => t + (i === 0 ? s : 0), above: (t, s) => t - s, below: (t, s) => t + s,
    overshoot: (t, s, i) => t + s * OV[i % 6], funnel: (t, s) => t - s, indicator: (t, s) => t + s, scatter: (t, s, i) => t + s * SC[i % 6],
  };
  cl.titreWithErrors = (titre, errs = {}, i = 0, only) => {
    let t = titre;
    for (const x of cl.errorTypes.titration.list) if (has(errs, x.id) && (!only || (only === 'read') === !!x.read)) t = TIT[x.id](t, +errs[x.id], i);
    return Math.round(t * 20) / 20;
  };
  // Rate curve with errors; same shape as rateCurve. seed varies the mixed-chip wobble between runs; v(t) stays a pure function of t.
  cl.rateWithErrors = (c, errs = {}, seed = 0) => {
    if (!c || !Object.keys(errs).length) return c;
    const { vmax, k } = c, a = (+errs.temp || 0) * Math.LN2 / 3000, late = +errs.late || 0, b = +errs.bung || 0, keep = 1 - (+errs.leak || 0) / 100, st = +errs.sticks || 0, w = +errs.mixed || 0;
    // Temperature rising steadily by errs.temp °C over 300 s: k doubles per 10 °C, so k(t) = k·e^(at).
    const made = t => vmax * (1 - Math.exp(-(a ? k * Math.expm1(a * t) / a : k * t)));
    const v = t => {
      t = Math.max(0, t); const T = t + late;
      let x = (made(T) - made(Math.min(T, b))) * keep;
      if (w) x += w * Math.sin(t / 9 + seed) * Math.sin(t / 23 + seed * 2) * (1 - Math.exp(-t / 15));
      if (st) x = Math.floor(x / st) * st;
      return Math.max(0, x);
    };
    const fin = (vmax - made(b)) * keep;
    return { ...c, vmax: st ? Math.floor(fin / st) * st : fin, initialRate: v(1) - v(0), v };
  };
  // Mass of product (g) with errors, from the theoretical mass.
  cl.massWithErrors = (m, errs = {}) => {
    let x = m;
    if (has(errs, 'noExcess')) x *= 1 - errs.noExcess / 100;
    if (has(errs, 'dryness')) x *= 160 / 250; // CuSO₄·5H₂O (Mr 250) → anhydrous CuSO₄ (Mr 160)
    if (has(errs, 'losses')) x *= 1 - errs.losses / 100;
    if (has(errs, 'wet')) x += +errs.wet;
    if (has(errs, 'noWash')) x += +errs.noWash;
    return Math.round(x * 100) / 100;
  };
  // Distance (mm) a spot travels in lane 0 (M) to 4; null = lost. No lid: the front is lower by errs.lid mm in lane 4.
  cl.spotDist = (rf, F, lane = 0, errs = {}) => (has(errs, 'above') ? null : Math.round(rf * (F - (+errs.lid || 0) * lane / 4)));
  // A spot-the-error challenge: one hidden error (never a no-effect distractor), every error as an option.
  cl.spotChallenge = (k, i) => {
    const T = cl.errorTypes[k]; if (!T) return null;
    const pool = T.list.filter(x => x.clue), e = pool[i == null ? Math.floor(Math.random() * pool.length) : i % pool.length];
    return { id: e.id, size: e.sizes ? e.sizes[1] : true, clue: e.clue, opts: T.list.map(x => x.name), a: e.name, dirOpts: Object.values(T.dirs), dirA: T.dirs[e.dir], why: `${e.effect} To avoid it: ${e.avoid}` };
  };

  // ---------- Drawing helpers (SVG strings) ----------
  const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0')).join(''); };
  const clamp = t => Math.max(0, Math.min(1, t)), lerp = (a, b, t) => a + (b - a) * clamp(t);
  const PCOL = { 'light blue': '#86c1ee', green: '#5f8f45', 'red-brown': '#9a4a1e', white: '#f8f9fa', yellow: '#f5d90a', 'dark blue': '#2346b8', colourless: '#eef6ff' };
  const STROKE = '#7d8da1';
  let DOTS = [];
  const dots = (L, R, top, bot, col, a) => a > 0.01 ? DOTS.map(([u, v, r]) => `<circle cx="${(L + u * (R - L)).toFixed(1)}" cy="${(bot - v * (bot - top)).toFixed(1)}" r="${r}" fill="${col}" stroke="#0002" stroke-width=".5" opacity="${a.toFixed(2)}"/>`).join('') : '';
  // Test tube centred on x; o.lv = liquid height (px), o.liq colour, o.pc/o.pa precipitate colour/amount, o.gas tint.
  const tube = (x, top, h, o = {}) => {
    const w = o.w || 44, r = w / 2, b = top + h, L = x - r, R = x + r;
    const shape = (i, y) => `M${L + i} ${y} V${b - r} A${r - i} ${r - i} 0 0 0 ${R - i} ${b - r} V${y}`;
    let s = `<ellipse cx="${x}" cy="${b + 4}" rx="${r + 6}" ry="4" fill="#14161f" opacity=".12" filter="url(#cl-blur)"/>
      <path d="${shape(0, top)}" fill="${o.gas || 'url(#cl-glass)'}" fill-opacity="${o.gas ? .45 : .5}"/>`;
    if (o.lv) {
      const ly = b - Math.max(r + 3, o.lv);
      s += `<path d="${shape(2.5, ly)}Z" fill="${o.liq || '#eef6ff'}" fill-opacity="${o.op ?? .85}"/><path d="${shape(2.5, ly)}Z" fill="url(#cl-sheen)"/>`;
      if (o.pa) s += `<path d="${shape(2.5, ly + 2)}Z" fill="${o.pc}" opacity="${(o.pa * .6).toFixed(2)}"/>` + dots(L + 5, R - 5, ly + 4, b - 5, o.pc, o.pa);
      s += `<ellipse cx="${x}" cy="${ly}" rx="${r - 2.5}" ry="2.5" fill="#fff" opacity=".5"/>`;
    }
    return s + `<path d="${shape(0, top)}" fill="none" stroke="${STROKE}" stroke-width="2.5"/>
      <path d="M${L + 6} ${top + 10} V${b - r}" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".85"/>
      <ellipse cx="${x}" cy="${top}" rx="${r + 2}" ry="3" fill="none" stroke="${STROKE}" stroke-width="2.5"/>`;
  };
  // Beaker: left x, top y.
  const beaker = (x, y, w, h, o = {}) => {
    const b = y + h, p = i => `M${x + i} ${y} V${b - 9} Q${x + i} ${b - i} ${x + 9} ${b - i} H${x + w - 9} Q${x + w - i} ${b - i} ${x + w - i} ${b - 9} V${y}`;
    let s = `<ellipse cx="${x + w / 2}" cy="${b + 3}" rx="${w / 2 + 6}" ry="4" fill="#14161f" opacity=".12" filter="url(#cl-blur)"/><path d="${p(0)}" fill="url(#cl-glass)" fill-opacity=".5"/>`;
    if (o.lv) {
      const ly = b - o.lv, q = `M${x + 2.5} ${ly} V${b - 9} Q${x + 2.5} ${b - 2.5} ${x + 9} ${b - 2.5} H${x + w - 9} Q${x + w - 2.5} ${b - 2.5} ${x + w - 2.5} ${b - 9} V${ly}Z`;
      s += `<path d="${q}" fill="${o.liq}" fill-opacity="${o.op ?? .85}"/><path d="${q}" fill="url(#cl-sheen)"/>`;
      if (o.pa) s += `<path d="${q}" fill="${o.pc}" opacity="${(o.pa * .55).toFixed(2)}"/>` + dots(x + 6, x + w - 6, ly + 4, b - 5, o.pc, o.pa);
      s += `<ellipse cx="${x + w / 2}" cy="${ly}" rx="${w / 2 - 3}" ry="3" fill="#fff" opacity=".45"/>`;
    }
    if (o.solid) s += o.solid;
    s += `<path d="${p(0)}" fill="none" stroke="${STROKE}" stroke-width="2.5" stroke-linejoin="round"/><path d="M${x - 6} ${y - 4} Q${x} ${y - 2} ${x} ${y + 4}" fill="none" stroke="${STROKE}" stroke-width="2.5"/>
      <path d="M${x + 7} ${y + 12} V${b - 14}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>`;
    for (let i = 1; i <= 3; i++) s += `<line x1="${x + w - 16}" x2="${x + w - 4}" y1="${b - i * h / 4.2}" y2="${b - i * h / 4.2}" stroke="${STROKE}" stroke-width="1.2"/>`;
    return s;
  };
  // Conical flask: centre cx, bottom b.
  const flask = (cx, b, o = {}) => {
    const top = b - 104, nk = 12, bw = 52, sh = top + 32;
    const hw = y => nk + (bw - nk) * clamp((y - sh) / (b - 6 - sh));
    const out = `M${cx - nk} ${top} V${sh} L${cx - bw} ${b - 6} Q${cx - bw - 1} ${b} ${cx - bw + 7} ${b} H${cx + bw - 7} Q${cx + bw + 1} ${b} ${cx + bw} ${b - 6} L${cx + nk} ${sh} V${top}`;
    let s = `<ellipse cx="${cx}" cy="${b + 3}" rx="${bw + 8}" ry="4" fill="#14161f" opacity=".14" filter="url(#cl-blur)"/><path d="${out}" fill="url(#cl-glass)" fill-opacity=".5"/>`;
    if (o.lv) {
      const ly = b - o.lv, w = hw(ly) - 3, q = `M${cx - w} ${ly} L${cx - bw + 3} ${b - 6} Q${cx - bw + 2} ${b - 2.5} ${cx - bw + 9} ${b - 2.5} H${cx + bw - 9} Q${cx + bw - 2} ${b - 2.5} ${cx + bw - 3} ${b - 6} L${cx + w} ${ly}Z`;
      s += `<path d="${q}" fill="${o.liq}" fill-opacity="${o.op ?? .85}"/><path d="${q}" fill="url(#cl-sheen)"/><ellipse cx="${cx}" cy="${ly}" rx="${w}" ry="3" fill="#fff" opacity=".45"/>`;
      if (o.flash) s += `<ellipse cx="${cx + 4}" cy="${ly + 8}" rx="${14 + 10 * (1 - o.flash.a)}" ry="6" fill="${o.flash.col}" opacity="${(o.flash.a * .9).toFixed(2)}" filter="url(#cl-soft)"/>`;
    }
    return s + `<path d="${out}" fill="none" stroke="${STROKE}" stroke-width="2.5" stroke-linejoin="round"/><path d="M${cx - nk - 3} ${top} H${cx + nk + 3}" stroke="${STROKE}" stroke-width="3" stroke-linecap="round"/>
      <path d="M${cx - 30} ${b - 20} L${cx - 9} ${sh + 4}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".75"/>`;
  };
  const pipette = (x, tip, col, label) => `<path d="M${x - 4} ${tip - 74} V${tip - 10} L${x - 1} ${tip} H${x + 1} L${x + 4} ${tip - 10} V${tip - 74}Z" fill="url(#cl-glass)" stroke="${STROKE}" stroke-width="1.5"/>
    <path d="M${x - 2.5} ${tip - 40} V${tip - 10} L${x} ${tip - 2} L${x + 2.5} ${tip - 10} V${tip - 40}Z" fill="${col}" opacity=".85"/>
    <ellipse cx="${x}" cy="${tip - 88}" rx="10" ry="16" fill="url(#cl-rubber)"/>${label ? `<text x="${x + 16}" y="${tip - 60}" style="text-anchor:start">${label}</text>` : ''}`;
  const bunsen = (x, y, on, big = 1) => `${on ? `<path d="M${x - 7} ${y - 52} Q${x - 12} ${y - 70} ${x} ${y - 52 - 40 * big} Q${x + 12} ${y - 70} ${x + 7} ${y - 52}Z" fill="url(#cl-bflame)"/><path d="M${x - 3} ${y - 52} Q${x - 4} ${y - 62} ${x} ${y - 52 - 16 * big} Q${x + 4} ${y - 62} ${x + 3} ${y - 52}Z" fill="#a5d8ff"/>` : ''}
    <rect x="${x - 7}" y="${y - 52}" width="14" height="46" rx="2" fill="url(#cl-metal)"/><rect x="${x - 9}" y="${y - 26}" width="18" height="7" rx="2" fill="#495057"/><path d="M${x - 26} ${y} L${x - 20} ${y - 9} H${x + 20} L${x + 26} ${y}Z" fill="#343a40"/>`;
  const litmus = (x, y, col) => `<path d="M${x} ${y - 26} L${x + 80} ${y - 70}" stroke="#868e96" stroke-width="3" stroke-linecap="round"/><path d="M${x + 4} ${y - 28} L${x + 82} ${y - 64}" stroke="#adb5bd" stroke-width="2"/>
    <rect x="${x - 8}" y="${y - 28}" width="16" height="34" rx="2" fill="${col}" stroke="#0003"/><rect x="${x - 5}" y="${y - 24}" width="3" height="26" fill="#fff" opacity=".35"/>`;
  const steam = (x, y, a) => a > 0 ? [0, 1, 2].map(i => `<path d="M${x - 8 + i * 8} ${y} q-6 -12 0 -22 t0 -22" fill="none" stroke="#adb5bd" stroke-width="3" stroke-linecap="round" opacity="${(a * .55).toFixed(2)}"/>`).join('') : '';
  const deliv = pts => { const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(''); return `<path d="${d}" fill="none" stroke="${STROKE}" stroke-width="8" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#f1f5fa" stroke-width="4" stroke-linejoin="round"/>`; };
  const stopper = (x, y, w = 50) => `<path d="M${x - w / 2} ${y - 12} H${x + w / 2} L${x + w / 2 - 5} ${y + 10} H${x - w / 2 + 5}Z" fill="url(#cl-rubber)"/>`;
  const label = (x, y, t, s = '') => `<text x="${x}" y="${y}" style="${s}">${t}</text>`;
  const BENCH = `<rect x="0" y="396" width="520" height="24" fill="#e9ecef"/><rect x="0" y="396" width="520" height="2" fill="#ced4da"/>`;

  // ---------- Practicals ----------
  const P = {};
  // Each practical: grp, name, aim, method[], safety, start(api) → { draw(), quiz() }.
  P.gas = {
    grp: 'Gas tests', name: 'Test for gases', aim: 'Identify a gas from the results of standard tests.',
    method: ['Keep the gas in a stoppered test tube until you test it.', 'Splints and litmus: remove the stopper and test at the mouth of the tube (glowing splint goes inside).', 'Limewater and acidified KMnO₄: bubble the gas through the solution with a delivery tube.', 'Use a fresh sample for each test and record every observation.'],
    safety: 'Chlorine, sulfur dioxide and ammonia are toxic: use small amounts in a fume cupboard. Wear safety goggles.',
    start(api) {
      let gas = 'H2', hidden = null, S = { t: null, p: 0 }, done = {};
      const e = api.err, anyErr = Object.keys(e).length > 0;
      const NOTE = { SO2limewater: ' Sulfur dioxide also turns limewater milky, so confirm it with acidified KMnO₄.', CO2blueLitmus: ' Carbon dioxide is weakly acidic.', CO2limewater: ' The precipitate is calcium carbonate.', Cl2blueLitmus: ' Chlorine is acidic and a bleach.' };
      const g = () => hidden || gas;
      api.ctl.innerHTML = `<label>Gas in the tube</label><div class="seg" id="cl-gs">${Object.entries(cl.gases).map(([k, v]) => `<button data-g="${k}">${v.f}</button>`).join('')}<button data-g="X">Unknown gas</button></div>
        <label>Do a test</label><div class="row" id="cl-gt">${Object.entries(cl.gasTests).map(([k, v]) => `<button data-t="${k}">${v}</button>`).join('')}</div><div id="cl-gid"></div>`;
      const seg = () => api.ctl.querySelectorAll('#cl-gs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.g === (hidden ? 'X' : gas))));
      const table = () => {
        api.tab.innerHTML = `<table><tr><th>Test</th><th>Observation</th></tr>${Object.keys(cl.gasTests).filter(t => done[t]).map(t => `<tr><td>${cl.gasTests[t]}</td><td>${done[t]}</td></tr>`).join('') || '<tr><td colspan="2">Do a test to fill in the table.</td></tr>'}</table>`;
      };
      const idBox = () => {
        api.$('cl-gid').innerHTML = hidden ? `<div class="card"><b>Identify gas X</b><div class="row">${Object.entries(cl.gases).map(([k, v]) => `<button data-id="${k}">${v.f}</button>`).join('')}</div><p id="cl-gr" aria-live="polite"></p><details class="note tt-teacher"><summary>Answer (teacher)</summary>Gas X is ${cl.gases[hidden].name}.</details></div>` : '';
        api.ctl.querySelectorAll('[data-id]').forEach(b => b.onclick = () => {
          const ok = b.dataset.id === hidden, k = cl.gasKey[hidden], r = api.$('cl-gr');
          r.className = ok ? 'ok' : 'bad';
          r.textContent = ok ? `Correct: it is ${cl.gases[hidden].name}. Key test: ${lc(cl.gasTests[k])} – ${cl.gasTest(hidden, k)}.` : `Not ${cl.gases[b.dataset.id].name}: its key test is ${lc(cl.gasTests[cl.gasKey[b.dataset.id]])} (${cl.gasTest(b.dataset.id, cl.gasKey[b.dataset.id])}). Do more tests.`;
        });
      };
      const choose = k => { if (k === 'X') { hidden = TT.pick(Object.keys(cl.gases)); } else { hidden = null; gas = k; } done = {}; S = { t: null, p: 0 }; seg(); table(); idBox(); api.obs(hidden ? 'Gas X is unknown. Do tests until you can identify it.' : `The tube contains ${cl.gases[gas].name}. Choose a test.`); api.draw(); };
      api.ctl.querySelectorAll('#cl-gs button').forEach(b => b.onclick = () => choose(b.dataset.g));
      api.ctl.querySelectorAll('#cl-gt button').forEach(b => b.onclick = async () => {
        if (api.busy) return; const t = b.dataset.t; S = { t, p: 0 }; api.busy = true;
        if (t === 'limewater' || t === 'kmno4') api.fizz(360, 372, 260, 26, 2.6);
        await api.tween(t === 'limewater' || t === 'kmno4' ? 2600 : 2000, p => S.p = p);
        api.busy = false; done[t] = cl.gasTestErr(g(), t, e); table(); api.obs(`${cl.gasTests[t]}: ${done[t]}.${hidden || anyErr ? '' : NOTE[g() + t] || ''}`, true);
      });
      const draw = () => {
        const gg = g(), t = S.t, r = clamp((S.p - .4) / .6), gasCol = cl.gases[gg].tint;
        const bubble = t === 'limewater' || t === 'kmno4', open = t && !bubble;
        let s = BENCH + `<rect x="96" y="300" width="108" height="14" rx="3" fill="url(#cl-wood)"/><rect x="100" y="314" width="8" height="82" fill="#b88a4e"/><rect x="192" y="314" width="8" height="82" fill="#b88a4e"/>`;
        s += tube(150, 140, 230, { w: 48, gas: gasCol || null });
        s += label(150, 412, hidden ? 'gas X' : cl.gases[gg].name);
        if (!open) s += stopper(150, 140);
        if (bubble) {
          const lime = t === 'limewater', ok = lime ? (gg === 'CO2' || gg === 'SO2') : gg === 'SO2';
          s += deliv([[150, 130], [150, 96], [360, 96], [360, 368]]);
          s += tube(360, 210, 170, { w: 46, lv: 110, liq: lime ? mix('#eef6ff', '#e9ecef', ok ? r : 0) : mix('#8e2fa0', '#f6f0f8', ok ? r : 0), op: lime ? .5 + (ok ? r * .45 : 0) : .9, pc: '#ffffff', pa: lime && ok ? r : 0 });
          s += label(360, 412, lime ? 'limewater' : 'acidified KMnO₄(aq)');
        } else if (t === 'lighted' || t === 'glowing') {
          const deep = t === 'lighted' && has(e, 'splint'), tipX = lerp(330, 152, S.p / .4), tipY = lerp(40, t === 'glowing' ? 190 : deep ? 250 : 128, S.p / .4);
          s += `<line x1="${tipX}" y1="${tipY}" x2="${tipX + 150}" y2="${tipY - 66}" stroke="#c99a5b" stroke-width="7" stroke-linecap="round"/><line x1="${tipX}" y1="${tipY}" x2="${tipX + 12}" y2="${tipY - 5}" stroke="#343a40" stroke-width="7" stroke-linecap="round"/>`;
          let flame = 0, ember = 0;
          if (t === 'lighted') flame = gg === 'O2' ? 1 + r * .7 : gg === 'H2' && !deep ? 1 - r * .4 : 1 - r;
          else { flame = gg === 'O2' ? r * 1.2 : 0; ember = gg === 'O2' ? 1 - r : 1 - r * .8; }
          if (flame > .02) s += `<path d="M${tipX - 9 * flame} ${tipY} Q${tipX - 10 * flame} ${tipY - 22 * flame} ${tipX + 2} ${tipY - 40 * flame} Q${tipX + 11 * flame} ${tipY - 20 * flame} ${tipX + 8 * flame} ${tipY}Z" fill="url(#cl-yflame)"/>`;
          if (ember > .02) s += `<circle cx="${tipX}" cy="${tipY}" r="${7 + 5 * ember}" fill="url(#cl-ember)" opacity="${ember.toFixed(2)}"/>`;
          if (t === 'lighted' && gg !== 'H2' && gg !== 'O2' && r > .3) s += steam(tipX, tipY - 6, r);
          if (t === 'lighted' && gg === 'H2' && !deep && r > 0 && r < .7) { const k = r / .7; s += `<circle cx="150" cy="128" r="${10 + 40 * k}" fill="#fff3bf" opacity="${(1 - k).toFixed(2)}"/>${label(220, 120, 'POP!', `font-size:${18 + 14 * k}px;fill:#e8590c;opacity:${(1 - k).toFixed(2)}`)}`; }
        } else if (t === 'redLitmus' || t === 'blueLitmus') {
          const red = '#ef6f6c', blue = '#4c6ef5', white = '#f8f9fa', y = lerp(40, 120, S.p / .4);
          let col = t === 'redLitmus' ? red : blue;
          if (has(e, 'dryLitmus')) { /* dry litmus: no change */ } else if (t === 'redLitmus') col = gg === 'NH3' ? mix(red, blue, r) : gg === 'Cl2' ? mix(red, white, r) : red;
          else col = gg === 'Cl2' ? (r < .5 ? mix(blue, red, r * 2) : mix(red, white, r * 2 - 1)) : gg === 'SO2' ? mix(blue, red, r) : gg === 'CO2' ? mix(blue, '#a35fb4', r) : blue;
          s += litmus(156, y, col);
        }
        return s;
      };
      choose('H2');
      // Open in a working state: one test already done.
      done.lighted = cl.gasTestErr('H2', 'lighted', e); S = { t: 'lighted', p: 1 }; table(); api.obs(`Lighted splint at the mouth: ${done.lighted}. Try the other tests, or Unknown gas.`, true);
      return {
        draw,
        quiz() {
          const gs = Object.keys(cl.gases);
          if (Math.random() < .5) {
            const k = TT.pick(gs), t = cl.gasKey[k];
            return { q: `A gas: ${cl.gasTest(k, t)} (${lc(cl.gasTests[t])}). Which gas is it?`, a: cl.gases[k].name, opts: gs.map(x => cl.gases[x].name) };
          }
          const k = TT.pick(gs), t = TT.pick(Object.keys(cl.gasTests)), a = cl.gasTest(k, t);
          return { q: `What would you observe? ${cl.gasTests[t]} – the gas is ${cl.gases[k].name}.`, a, opts: gs.map(x => cl.gasTest(x, t)) };
        },
      };
    },
  };

  // Shared test-tube bench for cation and anion tests.
  const ionBench = (api, o) => {
    const X = 210, TOP = 150, H = 210;
    const S = { lv: 40, liq: '#eef6ff', pc: '#fff', pa: 0, drops: [], pip: null, flame: 0, wisp: 0, lit: null, foil: 0, lime: null, limeR: 0 };
    const draw = () => {
      let s = BENCH + `<rect x="150" y="300" width="120" height="14" rx="3" fill="url(#cl-wood)"/><rect x="156" y="314" width="8" height="82" fill="#b88a4e"/><rect x="256" y="314" width="8" height="82" fill="#b88a4e"/>`;
      if (S.flame) s += bunsen(X, 448 - 30, true, S.flame);
      s += tube(X, TOP, H, { w: 50, lv: S.lv, liq: S.liq, pc: S.pc, pa: S.pa });
      if (S.foil) s += `<rect x="${X - 9}" y="${TOP + H - 34}" width="16" height="10" rx="2" fill="url(#cl-metal)" transform="rotate(-18 ${X} ${TOP + H - 30})"/>`;
      s += S.drops.map(d => `<ellipse cx="${X}" cy="${d.toFixed(1)}" rx="3" ry="4" fill="${S.pip?.col || '#dee2e6'}" stroke="${STROKE}" stroke-width=".8"/>`).join('');
      if (S.pip) s += pipette(X, 112, S.pip.col, S.pip.label);
      if (S.wisp) s += steam(X, TOP - 6, S.wisp);
      if (S.lit) s += litmus(X + 4, TOP - 14, S.lit);
      if (S.lime) {
        s += stopper(X, TOP, 54) + deliv([[X, TOP - 10], [X, 100], [400, 100], [400, 360]]);
        s += tube(400, 210, 170, { w: 46, lv: 110, liq: mix('#eef6ff', '#e9ecef', S.limeR), op: .5 + S.limeR * .45, pc: '#fff', pa: S.limeR }) + label(400, 412, 'limewater');
      }
      return s + label(X, 412, o.label());
    };
    const drip = async (pip, n = 3) => {
      S.pip = pip;
      for (let i = 0; i < n; i++) await api.tween(260, p => { S.drops = [lerp(116, 360 - S.lv, p)]; });
      S.drops = []; S.lv += 6;
    };
    const pour = async (pip, add, f) => { S.pip = pip; const lv0 = S.lv; await api.tween(1000, p => { S.lv = lv0 + add * p; S.drops = p < .9 ? [lerp(116, 360 - S.lv, (p * 7) % 1)] : []; f && f(p); }); S.drops = []; };
    const fresh = (liq = '#eef6ff') => Object.assign(S, { lv: 40, liq, pc: '#fff', pa: 0, drops: [], pip: null, flame: 0, wisp: 0, lit: null, foil: 0, lime: null, limeR: 0 });
    return { S, draw, drip, pour, fresh, X, TOP };
  };

  P.cation = {
    grp: 'Ion tests', name: 'Cations: NaOH(aq) and NH₃(aq)', aim: 'Identify a cation from what happens when aqueous sodium hydroxide or aqueous ammonia is added, first a few drops, then in excess.',
    method: ['Put about 2 cm³ of the solution in a test tube.', 'Add the alkali a few drops at a time and note any precipitate and its colour.', 'Then add the alkali in excess (until the tube is about half full) and shake: does the precipitate dissolve?', 'Repeat on a fresh sample with the other alkali.', 'For NH₄⁺: warm the solution with NaOH(aq) and hold damp red litmus paper at the mouth of the tube.'],
    safety: 'Sodium hydroxide is corrosive: wear goggles. Warm gently, pointing the tube away from people.',
    start(api) {
      let ion = 'Cu2+', reag = 'NaOH', hidden = null, stage = 0, rec = {};
      const e = api.err;
      const B = ionBench(api, { label: () => hidden ? 'solution Y' : `solution of ${cl.cations[ion].f}` }), S = B.S;
      const I = () => hidden || ion, C = () => cl.cations[I()];
      const PIP = { NaOH: { col: '#eef6ff', label: 'NaOH(aq)' }, NH3: { col: '#eef6ff', label: 'NH₃(aq)' } };
      api.ctl.innerHTML = `<label>Cation</label><div class="seg" id="cl-ci">${Object.entries(cl.cations).map(([k, v]) => `<button data-i="${k}">${v.f}</button>`).join('')}<button data-i="X">Unknown</button></div>
        <label>Alkali</label><div class="seg" id="cl-cr"><button data-r="NaOH">NaOH(aq)</button><button data-r="NH3">NH₃(aq)</button></div>
        <div class="row"><button class="pri" id="cl-c1">Add a few drops</button><button id="cl-c2">Add in excess</button><button id="cl-c3">Warm, test with damp red litmus</button><button id="cl-c0">Fresh sample</button></div><div id="cl-cid"></div>`;
      const marks = () => {
        api.ctl.querySelectorAll('#cl-ci button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.i === (hidden ? 'X' : ion))));
        api.ctl.querySelectorAll('#cl-cr button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.r === reag)));
        api.$('cl-c3').disabled = reag !== 'NaOH';
      };
      const table = () => {
        const cell = k => rec[k] || '–';
        api.tab.innerHTML = `<table><tr><th>Test</th><th>A few drops</th><th>In excess</th></tr>
          <tr><td>NaOH(aq)</td><td>${cell('NaOH0')}</td><td>${cell('NaOH1')}</td></tr><tr><td>NH₃(aq)</td><td>${cell('NH30')}</td><td>${cell('NH31')}</td></tr>
          <tr><td>Warm with NaOH(aq)</td><td colspan="2">${cell('warm')}</td></tr></table>`;
      };
      const fresh = () => { stage = 0; B.fresh(C().sol || '#eef6ff'); api.draw(); };
      const idBox = () => {
        api.$('cl-cid').innerHTML = hidden ? `<div class="card"><b>Identify the cation in solution Y</b><div class="row">${Object.entries(cl.cations).map(([k, v]) => `<button data-id="${k}">${v.f}</button>`).join('')}</div><p id="cl-cg" aria-live="polite"></p><details class="note tt-teacher"><summary>Answer (teacher)</summary>Y contains ${cl.cations[hidden].name} ions.</details></div>` : '';
        api.ctl.querySelectorAll('[data-id]').forEach(b => b.onclick = () => {
          const ok = b.dataset.id === hidden, r = api.$('cl-cg');
          r.className = ok ? 'ok' : 'bad';
          r.textContent = ok ? `Correct: ${cl.cations[hidden].name}. NaOH(aq): ${cl.cationTest(hidden, 'NaOH', 1)}. NH₃(aq): ${cl.cationTest(hidden, 'NH3', 1)}.`
            : `No: ${cl.cations[b.dataset.id].name} would give ${cl.cationTest(b.dataset.id, 'NaOH', 1)} with NaOH(aq), and ${cl.cationTest(b.dataset.id, 'NH3', 1)} with NH₃(aq).`;
        });
      };
      const choose = k => { hidden = k === 'X' ? TT.pick(Object.keys(cl.cations)) : null; if (k !== 'X') ion = k; rec = {}; marks(); table(); idBox(); fresh(); api.obs(hidden ? 'Solution Y is unknown. Test it with both alkalis.' : `A solution containing ${cl.cations[ion].name} ions (${cl.cations[ion].f}). Add ${reag === 'NaOH' ? 'NaOH(aq)' : 'NH₃(aq)'} a few drops at a time.`); };
      const few = async () => {
        if (stage) fresh();
        await B.drip(PIP[reag]);
        const r = C()[reag];
        if (r) { S.pc = PCOL[r[0]]; await api.tween(700, p => S.pa = p); } else if (has(e, 'contaminated')) { S.pc = PCOL.white; await api.tween(700, p => S.pa = p * .35); }
        stage = 1; rec[reag + '0'] = cl.cationTestErr(I(), reag, 0, e); table();
        api.obs(`${PIP[reag].label}, a few drops: ${rec[reag + '0']}.`, true);
      };
      const excess = async () => {
        if (stage !== 1) await few();
        const r = C()[reag], liq0 = S.liq, dis = r && r[1] && !has(e, 'little'), to = dis ? PCOL[r[2]] : S.liq;
        await B.pour(PIP[reag], has(e, 'little') ? 20 : 70, p => { if (dis) { S.pa = 1 - p; S.liq = mix(liq0, to, p); } else if (!r) S.liq = mix(liq0, '#eef6ff', p * .4); });
        stage = 2; rec[reag + '1'] = cl.cationTestErr(I(), reag, 1, e); table();
        api.obs(`${PIP[reag].label} in excess: ${rec[reag + '1']}.`, true);
      };
      const warm = async () => {
        if (stage === 0) await few();
        S.pip = null; const warmed = !has(e, 'notWarm'), nh3 = I() === 'NH4+' && warmed;
        if (warmed) await api.tween(900, p => { S.flame = p; });
        S.lit = '#ef6f6c';
        await api.tween(1800, p => { S.wisp = nh3 ? p : 0; S.lit = nh3 ? mix('#ef6f6c', '#4c6ef5', p) : '#ef6f6c'; });
        S.flame = 0; rec.warm = nh3 ? 'ammonia gas given off: damp red litmus paper turns blue' : 'no ammonia: damp red litmus paper stays red'; table();
        api.obs(`Warmed with NaOH(aq): ${rec.warm}.`, true);
      };
      const run = f => async () => { if (api.busy) return; api.busy = true; try { await f(); } finally { api.busy = false; api.draw(); } };
      api.ctl.querySelectorAll('#cl-ci button').forEach(b => b.onclick = () => !api.busy && choose(b.dataset.i));
      api.ctl.querySelectorAll('#cl-cr button').forEach(b => b.onclick = () => { if (api.busy) return; reag = b.dataset.r; marks(); fresh(); api.obs(`Fresh sample. Add ${PIP[reag].label} a few drops at a time.`); });
      api.$('cl-c1').onclick = run(few); api.$('cl-c2').onclick = run(excess); api.$('cl-c3').onclick = run(warm); api.$('cl-c0').onclick = () => !api.busy && fresh();
      choose('Cu2+');
      return {
        draw: B.draw,
        quiz() {
          const ions = Object.keys(cl.cations);
          if (Math.random() < .5) {
            const k = TT.pick(ions);
            return { q: `A solution gives: with NaOH(aq), ${cl.cationTest(k, 'NaOH', 1)}; with NH₃(aq), ${cl.cationTest(k, 'NH3', 1)}. Which cation is present?`, a: cl.cations[k].f, opts: ions.map(x => cl.cations[x].f) };
          }
          const k = TT.pick(ions.filter(x => x !== 'NH4+')), r = TT.pick(['NaOH', 'NH3']), ex = TT.pick([0, 1]);
          return { q: `What is seen when ${r === 'NaOH' ? 'aqueous sodium hydroxide' : 'aqueous ammonia'} is added ${ex ? 'until in excess' : 'a few drops at a time'} to a solution containing ${cl.cations[k].f}?`, a: cl.cationTest(k, r, ex), opts: ions.map(x => cl.cationTest(x, r, ex)) };
        },
      };
    },
  };

  P.anion = {
    grp: 'Ion tests', name: 'Anions', aim: 'Identify carbonate, chloride, iodide, sulfate and nitrate ions.',
    method: ['Carbonate: add dilute acid; bubble the gas into limewater.', 'Chloride / iodide: acidify with dilute nitric acid, then add aqueous silver nitrate.', 'Sulfate: acidify with dilute nitric acid, then add aqueous barium nitrate.', 'Nitrate: add aqueous sodium hydroxide, then aluminium foil; warm carefully and test the gas with damp red litmus paper.', 'Why acidify? The acid removes carbonate ions, which would otherwise also give a precipitate.'],
    safety: 'Wear goggles. Silver nitrate stains skin. Warm the nitrate test gently: it produces ammonia.',
    start(api) {
      let ion = 'CO32-', hidden = null, rec = {};
      const e = api.err;
      const B = ionBench(api, { label: () => hidden ? 'solution Z' : `solution of ${cl.anions[ion].f}` }), S = B.S, I = () => hidden || ion;
      api.ctl.innerHTML = `<label>Anion</label><div class="seg" id="cl-ai">${Object.entries(cl.anions).map(([k, v]) => `<button data-i="${k}">${v.f}</button>`).join('')}<button data-i="X">Unknown</button></div>
        <label>Do a test (fresh sample each time)</label><div class="row" id="cl-at">${Object.entries(cl.anionTests).map(([k, v]) => `<button data-t="${k}">${v}</button>`).join('')}</div><div id="cl-aid"></div>`;
      const marks = () => api.ctl.querySelectorAll('#cl-ai button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.i === (hidden ? 'X' : ion))));
      const table = () => { api.tab.innerHTML = `<table><tr><th>Test</th><th>Observation</th></tr>${Object.keys(cl.anionTests).map(t => `<tr><td>${cl.anionTests[t]}</td><td>${rec[t] || '–'}</td></tr>`).join('')}</table>`; };
      const idBox = () => {
        api.$('cl-aid').innerHTML = hidden ? `<div class="card"><b>Identify the anion in solution Z</b><div class="row">${Object.entries(cl.anions).map(([k, v]) => `<button data-id="${k}">${v.f}</button>`).join('')}</div><p id="cl-ag" aria-live="polite"></p><details class="note tt-teacher"><summary>Answer (teacher)</summary>Z contains ${cl.anions[hidden].name} ions.</details></div>` : '';
        api.ctl.querySelectorAll('[data-id]').forEach(b => b.onclick = () => {
          const ok = b.dataset.id === hidden, k = b.dataset.id, r = api.$('cl-ag');
          r.className = ok ? 'ok' : 'bad';
          r.textContent = ok ? `Correct: ${cl.anions[k].name}. ${cl.anionTests[cl.anionKey[k]]}: ${cl.anionTest(k, cl.anionKey[k])}.` : `No: ${cl.anions[k].name} gives ${cl.anionTest(k, cl.anionKey[k])} in the test "${lc(cl.anionTests[cl.anionKey[k]])}".`;
        });
      };
      const choose = k => { hidden = k === 'X' ? TT.pick(Object.keys(cl.anions)) : null; if (k !== 'X') ion = k; rec = {}; marks(); table(); idBox(); B.fresh(); api.draw(); api.obs(hidden ? 'Solution Z is unknown. Try the tests.' : `A solution containing ${cl.anions[ion].name} ions. Choose a test.`); };
      const ACID = { HCl: { col: '#f1f3f5', label: 'dilute HCl' }, HNO3: { col: '#f1f3f5', label: 'dilute HNO₃' } };
      const fizzIf = () => { if (I() === 'CO32-') api.fizz(B.X, 356, 360 - S.lv + 4, 30, 2); };
      const test = async t => {
        B.fresh(); const i = I();
        if (t === 'acid') {
          await B.drip(ACID.HCl, 2); S.pip = null; S.lime = true;
          if (i === 'CO32-') { api.fizz(B.X, 356, 360 - S.lv + 4, 30, 2.6); api.fizz(400, 372, 270, 26, 2.6); await api.tween(2600, p => S.limeR = p); } else await api.tween(900, () => 0);
        } else if (t === 'ag' || t === 'ba') {
          await B.drip(ACID.HNO3, 2); fizzIf(); await api.tween(i === 'CO32-' ? 1500 : 300, () => 0);
          await B.drip({ col: '#eef6ff', label: t === 'ag' ? 'AgNO₃(aq)' : 'Ba(NO₃)₂(aq)' });
          const ppt = t === 'ag' ? { 'Cl-': 'white', 'I-': 'yellow' }[i] : i === 'SO42-' ? 'white' : null, dirt = !ppt && t === 'ag' && has(e, 'contaminated');
          if (ppt || dirt) { S.pc = PCOL[ppt || 'white']; await api.tween(800, p => S.pa = dirt ? p * .35 : p); }
        } else {
          await B.drip({ col: '#eef6ff', label: 'NaOH(aq)' }); S.pip = null;
          const warmed = !has(e, 'notWarm'), nh3 = i === 'NO3-' && warmed, wet = !has(e, 'dryLitmus');
          await api.tween(500, p => S.foil = p); S.flame = warmed ? 1 : 0; S.lit = '#ef6f6c';
          await api.tween(2000, p => { if (nh3) { S.wisp = p; if (wet) S.lit = mix('#ef6f6c', '#4c6ef5', p); } });
          S.flame = 0;
        }
        rec[t] = cl.anionTestErr(i, t, e); table(); api.obs(`${cl.anionTests[t]}: ${rec[t]}.`, true);
      };
      api.ctl.querySelectorAll('#cl-ai button').forEach(b => b.onclick = () => !api.busy && choose(b.dataset.i));
      api.ctl.querySelectorAll('#cl-at button').forEach(b => b.onclick = async () => { if (api.busy) return; api.busy = true; try { await test(b.dataset.t); } finally { api.busy = false; api.draw(); } });
      choose('CO32-');
      return {
        draw: B.draw,
        quiz() {
          const ks = Object.keys(cl.anions), k = TT.pick(ks);
          if (Math.random() < .5) return { q: `Which test identifies ${cl.anions[k].name} ions (${cl.anions[k].f})?`, a: cl.anionTests[cl.anionKey[k]], opts: Object.values(cl.anionTests) };
          const t = cl.anionKey[k];
          return { q: `${cl.anionTests[t]}. Result: ${cl.anionTest(k, t)}. Which anion is present?`, a: cl.anions[k].name, opts: ks.map(x => cl.anions[x].name) };
        },
      };
    },
  };

  P.titration = {
    grp: 'Titration & salts', name: 'Acid–alkali titration', aim: 'Find the concentration of sodium hydroxide by titration with an acid of known concentration.',
    method: ['Rinse the burette with the acid, fill it, and read the initial volume at the bottom of the meniscus, eye level, to the nearest 0.05 cm³.', 'Pipette 25.0 cm³ of NaOH(aq) into a conical flask on a white tile; add 2–3 drops of indicator.', 'Rough titration: run in 1 cm³ at a time, swirling, until the colour changes.', 'Accurate titrations: run in quickly to about 1 cm³ before the rough titre, then add drop by drop, swirling, until one drop changes the colour.', 'Repeat until you have two titres within 0.10 cm³ (concordant) and average them.'],
    safety: 'Wear goggles. Use a pipette filler, never your mouth. Fill the burette below eye level.',
    start(api) {
      const EP = TT.rint(400, 520) * 0.05, ACIDS = { HCl: { c: 0.100, ratio: 1, f: 'HCl', eq: 'HCl + NaOH → NaCl + H₂O', r: '1 mol HCl reacts with 1 mol NaOH' }, H2SO4: { c: 0.0500, ratio: 2, f: 'H₂SO₄', eq: 'H₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O', r: '1 mol H₂SO₄ reacts with 2 mol NaOH' } };
      let acid = 'HCl', ind = 'mo', runs = [], cur, flash = null, swirl = 0, wrongs = 0;
      const e = api.err;
      // Volumes kept in hundredths of cm³ so readings are exact. Per run: ep = where the colour changes (end-point errors),
      // rs = how far the final reading is off (bubble, parallax, funnel). shortcut: parallax shifts the drawn level too, not just the view.
      const newRun = () => { const i = runs.length; cur = { ini: TT.rint(0, 40) * 5, add: 0, phase: 'fill', fill: 0, ep: Math.round(cl.titreWithErrors(EP, e, i, 'ep') * 100), rs: Math.round((cl.titreWithErrors(EP, e, i, 'read') - EP) * 100) }; wrongs = 0; };
      const IND = { mo: { name: 'methyl orange', base: '#f7c948', end: '#f08c28', past: '#e8443a', words: 'yellow to orange' }, pp: { name: 'phenolphthalein', base: '#e64980', end: '#fbf4f7', past: '#fbf4f7', words: 'pink to colourless' } };
      const ep = () => cur.ep; // EP is the same for both acids: 0.0500 mol/dm³ H₂SO₄ gives as many H⁺ as 0.100 mol/dm³ HCl
      const late = has(e, 'overshoot') || has(e, 'indicator'); // the colour is seen only once it is past the end point
      const col = () => { const d = cur.add - ep(); const I = IND[ind]; return d < 0 ? I.base : d === 0 && !late ? I.end : I.past; };
      api.ctl.innerHTML = `<label>Acid in the burette</label><div class="seg" id="cl-ta"><button data-a="HCl">0.100 mol/dm³ HCl</button><button data-a="H2SO4">0.0500 mol/dm³ H₂SO₄</button></div>
        <label>Indicator</label><div class="seg" id="cl-tn"><button data-n="mo">Methyl orange</button><button data-n="pp">Phenolphthalein</button></div>
        <div class="row"><button class="pri" id="cl-tf">Fill the burette</button><button id="cl-t5">Run in 5.00 cm³</button><button id="cl-t1">Run in 1.00 cm³</button><button class="pri" id="cl-td">Add 1 drop (0.05 cm³)</button><button id="cl-ts">Swirl</button></div>
        <div class="row" style="align-items:end"><label>Burette reading / cm³ <input id="cl-tr" class="mono" inputmode="decimal" placeholder="e.g. 1.35"></label><button class="pri" id="cl-tk">Record initial reading</button><button id="cl-tnx">Next titration</button></div>
        <p class="note" id="cl-tm"></p>
        <div class="card"><b>Calculate</b><p id="cl-tq"></p><div class="row" style="align-items:end"><label>Concentration of NaOH / mol/dm³ <input id="cl-tc" class="mono" inputmode="decimal"></label><button class="pri" id="cl-tcc">Check</button></div><p id="cl-tcr" aria-live="polite"></p><ol class="steps" id="cl-tw" hidden></ol></div>`;
      const marks = () => {
        api.ctl.querySelectorAll('#cl-ta button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.a === acid)));
        api.ctl.querySelectorAll('#cl-tn button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.n === ind)));
        const t = cur.phase === 'tit';
        ['cl-t5', 'cl-t1', 'cl-td', 'cl-ts'].forEach(id => api.$(id).disabled = !t);
        api.$('cl-tk').textContent = cur.phase === 'ini' ? 'Record initial reading' : 'Record final reading';
        api.$('cl-tk').disabled = cur.phase === 'done' || cur.phase === 'fill'; api.$('cl-tf').disabled = cur.phase !== 'fill'; api.$('cl-tnx').disabled = cur.phase !== 'done';
      };
      const fmt = h => (h / 100).toFixed(2);
      const avg = () => cl.titreAverage(runs.slice(1).map(r => r.fin - r.ini).map(h => h / 100));
      const table = () => {
        const a = avg(), used = a ? a.used.slice() : [];
        const cols = runs.map((r, i) => { const t = (r.fin - r.ini) / 100, u = i > 0 && used.includes(t) ? (used.splice(used.indexOf(t), 1), true) : false; return { h: i ? String(i) : 'Rough', r, t, u }; });
        if (cur.phase !== 'done' && runs.length < 6) cols.push({ h: runs.length ? String(runs.length) : 'Rough', r: { ini: ['fill', 'ini'].includes(cur.phase) ? null : cur.ini }, cur: true });
        api.tab.innerHTML = `<table><tr><th></th>${cols.map(c => `<th>${c.h}</th>`).join('')}</tr>
          <tr><td>Final reading / cm³</td>${cols.map(c => `<td class="mono">${c.r.fin != null ? fmt(c.r.fin) : ''}</td>`).join('')}</tr>
          <tr><td>Initial reading / cm³</td>${cols.map(c => `<td class="mono">${c.r.ini != null ? fmt(c.r.ini) : ''}</td>`).join('')}</tr>
          <tr><td>Volume of ${ACIDS[acid].f} used / cm³</td>${cols.map(c => `<td class="mono">${c.r.fin != null ? c.t.toFixed(2) + (c.u ? ' ✓' : '') : ''}</td>`).join('')}</tr></table>
          <p class="note">${a ? `Average of concordant titres (✓, within 0.10 cm³): <b>${a.mean.toFixed(2)} cm³</b>` : 'Do the rough titration, then accurate ones until two agree within 0.10 cm³.'}</p>`;
        api.$('cl-tq').textContent = a ? `25.0 cm³ of NaOH(aq) needed ${a.mean.toFixed(2)} cm³ of ${ACIDS[acid].c === 0.1 ? '0.100' : '0.0500'} mol/dm³ ${ACIDS[acid].f}. Find the concentration of the NaOH(aq).` : 'Get concordant titres first.';
      };
      const msg = t => api.$('cl-tm').textContent = t;
      const add = async h => {
        if (api.busy || cur.phase !== 'tit') return;
        if (cur.ini + cur.add + h > 5000) return msg('The burette would run below 50.00 cm³. Record the reading and start the next titration.');
        const near = ep() - cur.add <= 100 && ep() - cur.add >= 0 && cur.add + h < ep();
        api.busy = true; const a0 = cur.add;
        await api.tween(h >= 100 ? 500 + h * 2 : 250, p => { cur.add = Math.round((a0 + h * p) / 5) * 5; S.stream = p < 1; });
        cur.add = a0 + h; S.stream = false; swirl++;
        if (near) { flash = { col: IND[ind].past, a: 1 }; await api.tween(700, p => flash.a = 1 - p); flash = null; }
        api.busy = false; api.draw();
        msg(col() === IND[ind].base ? (near ? `A flash of colour that disappears on swirling: the end point is close. Add drop by drop.` : swirl > 2 ? 'Swirl the flask to mix.' : '') : cur.add === ep() ? `End point: the colour changed (${IND[ind].words}) with one drop. Read the burette.` : 'You have passed the end point (overshot). Read the burette anyway; next time add drop by drop near the end.');
      };
      const S = { stream: false };
      const record = () => {
        const v = +api.$('cl-tr').value, want = cur.phase === 'ini' ? cur.ini : cur.ini + cur.add + cur.rs, txt = api.$('cl-tr').value.trim();
        if (!/^\d+\.\d\d$/.test(txt)) return msg('Record burette readings to 2 decimal places, ending in 0 or 5 (e.g. 12.35).');
        if (Math.round(v * 100) !== want) { wrongs++; return msg(`Not quite. Read at the bottom of the meniscus with your eye level with it; the scale increases downwards.${wrongs >= 2 ? ` (It reads ${fmt(want)}.)` : ''}`); }
        wrongs = 0; api.$('cl-tr').value = '';
        if (cur.phase === 'ini') { cur.phase = 'tit'; msg('Now run in the acid and swirl. Watch the colour.'); }
        else {
          cur.fin = want; cur.phase = 'done'; runs.push(cur);
          const t = (cur.fin - cur.ini) / 100;
          msg(runs.length === 1 ? `Rough titre ${t.toFixed(2)} cm³. In the accurate runs, run in to about ${(t - 1).toFixed(2)} cm³ quickly, then add drop by drop.` : `Titre ${t.toFixed(2)} cm³.${cur.add > ep() ? ` Overshot by ${((cur.add - ep()) / 100).toFixed(2)} cm³.` : ' Exactly at the end point.'}`);
        }
        marks(); table(); api.draw();
      };
      const reset = () => { runs = []; newRun(); marks(); table(); api.$('cl-tw').hidden = true; api.$('cl-tcr').textContent = ''; api.draw(); };
      api.ctl.querySelectorAll('#cl-ta button').forEach(b => b.onclick = () => { if (api.busy) return; acid = b.dataset.a; reset(); msg('New acid: start again with a rough titration.'); });
      api.ctl.querySelectorAll('#cl-tn button').forEach(b => b.onclick = () => { if (api.busy) return; ind = b.dataset.n; marks(); api.draw(); msg(`${IND[ind].name}: ${IND[ind].words} at the end point (acid added to alkali).`); });
      api.$('cl-t5').onclick = () => add(500); api.$('cl-t1').onclick = () => add(100); api.$('cl-td').onclick = () => add(5);
      api.$('cl-ts').onclick = async () => { if (api.busy) return; api.busy = true; await api.tween(700, p => S.sw = Math.sin(p * Math.PI * 4) * (1 - p)); S.sw = 0; swirl = 0; api.busy = false; api.draw(); };
      api.$('cl-tf').onclick = async () => { if (api.busy || cur.phase !== 'fill') return; api.busy = true; await api.tween(1800, p => cur.fill = p); cur.phase = 'ini'; api.busy = false; marks(); api.draw(); msg(`Burette filled${has(e, 'funnel') ? '' : ' (funnel removed)'}. Read the initial volume at the bottom of the meniscus and record it.`); };
      api.$('cl-tk').onclick = record; api.$('cl-tr').onkeydown = e => e.key === 'Enter' && record();
      api.$('cl-tnx').onclick = () => { if (runs.length >= 6) return msg('That is enough titrations: use your concordant results.'); newRun(); marks(); table(); api.draw(); msg('Fresh 25.0 cm³ of NaOH(aq) in a clean flask. Fill the burette again.'); };
      api.$('cl-tcc').onclick = () => {
        const a = avg(), r = api.$('cl-tcr'); if (!a) { r.className = 'bad'; r.textContent = 'You need two concordant titres first.'; return; }
        const A = ACIDS[acid], n = A.c * a.mean / 1000, nb = n * A.ratio, c = cl.titrConc(A.c, a.mean, 25.0, A.ratio), v = +api.$('cl-tc').value;
        const ok = Math.abs(v - c) <= c * 0.01;
        r.className = ok ? 'ok' : 'bad'; r.textContent = ok ? `Correct: ${c.toPrecision(3)} mol/dm³.` : `Not quite: the answer is ${c.toPrecision(3)} mol/dm³. See the working.`;
        api.$('cl-tw').hidden = false;
        api.$('cl-tw').innerHTML = `<li>n(${A.f}) = ${A.c} × ${a.mean.toFixed(2)} ÷ 1000 = ${n.toPrecision(3)} mol</li><li>${A.eq}: ${A.r}.</li><li>n(NaOH) = ${nb.toPrecision(3)} mol</li><li>c(NaOH) = ${nb.toPrecision(3)} ÷ (25.0 ÷ 1000) = <b>${c.toPrecision(3)} mol/dm³</b></li>`;
      };
      // Burette scale: 0.00 at y=40, 50.00 at y=280.
      const BY = h => 40 + h / 5000 * 240;
      const draw = () => {
        const rd = cur.phase === 'fill' ? Math.round(lerp(5300, cur.ini, cur.fill)) : cur.ini + cur.add + (cur.add > 0 ? cur.rs : 0), F = 'Nunito,sans-serif';
        let s = BENCH + `<rect x="58" y="388" width="150" height="8" rx="2" fill="#495057"/><rect x="70" y="30" width="8" height="360" fill="url(#cl-metal)"/><rect x="74" y="150" width="76" height="8" rx="2" fill="#495057"/><rect x="142" y="144" width="22" height="20" rx="3" fill="#343a40"/>`;
        // Burette
        s += `<rect x="146" y="30" width="14" height="262" rx="2" fill="url(#cl-glass)" fill-opacity=".6"/><rect x="148" y="${BY(rd)}" width="10" height="${Math.max(0, 292 - BY(rd))}" fill="#dbe9f8"/>`;
        if (cur.phase === 'fill' || has(e, 'funnel')) s += `<path d="M136 8 H170 L156 30 H150Z" fill="url(#cl-glass)" stroke="${STROKE}" stroke-width="1.5"/>${cur.phase === 'fill' && cur.fill > 0 && cur.fill < 1 ? '<line x1="153" y1="0" x2="153" y2="30" stroke="#a5c8ef" stroke-width="3"/>' : ''}`;
        for (let v = 0; v <= 50; v += 1) s += `<line x1="146" x2="${v % 5 ? 151 : 154}" y1="${BY(v * 100)}" y2="${BY(v * 100)}" stroke="#495057" stroke-width="${v % 5 ? .6 : 1}"/>`;
        for (let v = 0; v <= 50; v += 10) s += `<text x="140" y="${BY(v * 100) + 4}" style="font:700 9px ${F};text-anchor:end">${v}</text>`;
        s += `<rect x="146" y="30" width="14" height="262" rx="2" fill="none" stroke="${STROKE}" stroke-width="2"/><path d="M149 296 h8 l-2 22 h-4z" fill="url(#cl-glass)" stroke="${STROKE}" stroke-width="1.5"/><rect x="141" y="292" width="24" height="7" rx="3" fill="#343a40"/>`;
        if (S.stream) s += `<line x1="153" y1="318" x2="153" y2="352" stroke="#a5c8ef" stroke-width="2"/>`;
        if (has(e, 'bubble') && !runs.length && !cur.add && cur.phase !== 'fill') s += `<ellipse cx="153" cy="306" rx="2.2" ry="5" fill="#fff" stroke="#495057"/>`;
        // Flask on a white tile
        s += `<rect x="96" y="380" width="114" height="8" rx="2" fill="#fff" stroke="#ced4da"/><g transform="rotate(${((S.sw || 0) * 8).toFixed(2)} 153 380)">${flask(153, 380, { lv: 34 + cur.add / 300, liq: col(), op: ind === 'pp' && col() !== IND.pp.base ? .35 : .85, flash })}</g>`;
        s += label(153, 412, `25.0 cm³ NaOH(aq) + ${IND[ind].name}`, 'font-size:11px');
        // Magnifier around the meniscus: 60 px per cm³.
        const cx = 400, cy = 170, R = 110, PX = 60, top = cy - R, eye = has(e, 'above') ? -60 : has(e, 'below') ? 60 : 0;
        s += `<defs><clipPath id="cl-mag"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath></defs><line x1="160" y1="${BY(rd)}" x2="${cx - R + 6}" y2="${cy}" stroke="#adb5bd" stroke-dasharray="4 4"/>
          <g clip-path="url(#cl-mag)"><rect x="${cx - R}" y="${top}" width="${2 * R}" height="${2 * R}" fill="#fff"/><rect x="${cx - 60}" y="${top}" width="120" height="${2 * R}" fill="url(#cl-glass)" fill-opacity=".5"/>
          <path d="M${cx - 56} ${cy - 10} Q${cx} ${cy + 10} ${cx + 56} ${cy - 10} V${cy + R} H${cx - 56}Z" fill="#cfe2f7"/><path d="M${cx - 56} ${cy - 10} Q${cx} ${cy + 10} ${cx + 56} ${cy - 10}" fill="none" stroke="#3b5bdb" stroke-width="2.5"/>`;
        // The bottom of the meniscus (y ≈ cy) sits at the reading; 0.1 cm³ ticks.
        const mid = rd / 100;
        for (let t = Math.ceil((mid - 2) * 10); t <= (mid + 2) * 10; t++) {
          const y = cy + (t / 10 - mid) * PX, whole = t % 10 === 0, half = t % 5 === 0;
          if (t < 0 || t > 500) continue;
          s += `<line x1="${cx - 56}" x2="${cx - 56 + (whole ? 40 : half ? 28 : 18)}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#14161f" stroke-width="${whole ? 2 : 1.2}"/>`;
          if (whole) s += `<text x="${cx - 6}" y="${(y + 5).toFixed(1)}" style="font:800 15px ${F};text-anchor:start">${t / 10}</text>`;
        }
        s += `</g><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#495057" stroke-width="6"/><circle cx="${cx}" cy="${cy}" r="${R - 4}" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/>
          <path d="M${cx + R + 2} ${cy + eye} l12 -7 v14z" fill="#495057"/>${label(cx, cy + R + 22, eye < 0 ? 'eye above the meniscus' : eye > 0 ? 'eye below the meniscus' : 'eye level with the bottom of the meniscus', 'font-size:11px')}`;
        return s;
      };
      reset(); msg('Rinse the burette with the acid, then fill it.'); api.obs(`25.0 cm³ of NaOH(aq) of unknown concentration is in the flask with ${IND[ind].name}. Titrate it with ${ACIDS[acid].f}(aq) from the burette.`);
      return {
        draw,
        quiz() {
          const Q = [
            ['Methyl orange is added to NaOH(aq), and acid is run in from a burette. What is the colour change at the end point?', 'yellow to orange', ['orange to yellow', 'pink to colourless', 'colourless to pink']],
            ['Phenolphthalein is added to NaOH(aq), and acid is run in from a burette. What is the colour change at the end point?', 'pink to colourless', ['colourless to pink', 'yellow to orange', 'red to yellow']],
            ['Why is the conical flask swirled after each addition?', 'to mix the acid and alkali so they react fully', ['to cool the flask', 'to speed up the burette', 'to dissolve the indicator']],
            ['Titres: 24.30, 24.95, 24.35 cm³. Which are concordant?', '24.30 and 24.35', ['all three', '24.30 and 24.95', '24.95 and 24.35']],
            ['Why is the burette rinsed with the acid before filling?', 'so water left inside does not dilute the acid', ['to clean off the indicator', 'to warm the burette', 'to remove air from the tip only']],
            ['To what precision is a burette read?', 'to the nearest 0.05 cm³ (2 d.p.)', ['to the nearest 1 cm³', 'to the nearest 0.5 cm³', 'to the nearest 0.001 cm³']],
            ['Why is the flask placed on a white tile?', 'to see the colour change clearly', ['to keep the flask cool', 'to stop the flask slipping', 'to reflect heat']],
          ];
          const [q, a, w] = TT.pick(Q); return { q, a, opts: [a, ...w] };
        },
      };
    },
  };

  // Step-by-step preparation: the student chooses each next step; wrong choices explain why.
  const stepBench = (api, steps, drawStage, intro) => {
    let n = 0, t = 1;
    const opts = () => {
      if (n >= steps.length) { api.$('cl-so').innerHTML = '<button id="cl-sr">Start again</button>'; api.$('cl-sr').onclick = () => { n = 0; t = 1; opts(); api.draw(); api.obs(intro); }; return; }
      const st = steps[n], later = steps.slice(n + 1, n + 2).map(x => [x.act, 'Not yet: that comes later.']);
      const list = TT.shuffle([[st.act, null], ...st.bad, ...later]);
      api.$('cl-sn').textContent = `Step ${n + 1} of ${steps.length}: what do you do next?`;
      api.$('cl-so').innerHTML = list.map(([a], i) => `<button data-k="${i}" style="text-align:left">${a}</button>`).join('');
      api.$('cl-so').querySelectorAll('button').forEach(b => b.onclick = async () => {
        if (api.busy) return; const [a, why] = list[+b.dataset.k];
        if (why) { api.obs(`✗ ${a}: ${why}`, false, true); return; }
        api.busy = true; n++; await api.tween(1600, p => t = p); api.busy = false;
        api.obs(`✓ ${st.act}. ${st.obs}`, true); opts(); api.draw();
      });
    };
    api.ctl.innerHTML = `<p id="cl-sn" style="font-weight:800"></p><div id="cl-so" class="cl-col"></div>`;
    opts(); api.obs(intro);
    return { draw: () => drawStage(n, t), table: () => steps.slice(0, n).map((s, i) => `<tr><td>${i + 1}</td><td>${s.act}</td><td>${s.obs}</td></tr>`).join('') };
  };
  // Steps with errors applied: an error's steps {index: text} replace that observation (or add to it, if the text starts with +).
  // The last step reports the mass of product against the theoretical yield m0 (g).
  const errSteps = (k, steps, e, m0, what) => {
    const out = steps.map(s => ({ ...s }));
    for (const x of cl.errorTypes[k].list) if (has(e, x.id) && x.steps) for (const [n, t] of Object.entries(x.steps)) {
      const add = t[0] === '+'; out[n].obs = add || out[n].rep ? `${out[n].obs} ${t.replace(/^\+/, '')}` : t; if (!add) out[n].rep = true;
    }
    const m = cl.massWithErrors(m0, e);
    out.at(-1).obs += ` Mass of ${what}: ${m.toFixed(2)} g (theoretical yield ${m0.toFixed(2)} g, so ${Math.round(m / m0 * 100)}%).`;
    return out;
  };
  const SALTS = [['Cu2+', 'SO42-', 'copper(II) sulfate'], ['Mg2+', 'Cl-', 'magnesium chloride'], ['Zn2+', 'NO3-', 'zinc nitrate'], ['Na+', 'Cl-', 'sodium chloride'], ['K+', 'NO3-', 'potassium nitrate'], ['NH4+', 'SO42-', 'ammonium sulfate'],
    ['Ba2+', 'SO42-', 'barium sulfate'], ['Ag+', 'Cl-', 'silver chloride'], ['Pb2+', 'I-', 'lead(II) iodide'], ['Ca2+', 'CO32-', 'calcium carbonate'], ['Pb2+', 'SO42-', 'lead(II) sulfate'], ['Fe2+', 'SO42-', 'iron(II) sulfate']];
  const METHOD = { excess: 'excess insoluble base (or carbonate / metal) + acid, filter, crystallise', titration: 'titration of acid with alkali, then crystallise', precipitation: 'precipitation: mix two solutions, filter, wash, dry' };
  const saltQuiz = () => { const [c, a, nm] = TT.pick(SALTS), m = cl.saltMethod(c, a); return { q: `Which method would you use to prepare ${nm}?`, a: METHOD[m], opts: Object.values(METHOD) }; };
  // Challenge levels: cl.makeQ(k, lv) for Easy (1) and Hard (3), {q, a, opts, why}; Medium is each practical's own quiz().
  const f3 = x => +x.toPrecision(3) + '';
  const uniq = (a, w) => [a, ...[...new Set(w.filter(x => x !== a))]];
  // Hard, every practical: which way does a listed mistake move the result?
  const errQ = k => { const T = cl.errorTypes[k], e = TT.pick(T.list); return { q: `Mistake: ${lc(e.name)}. How does this affect ${T.result}?`, a: T.dirs[e.dir], opts: Object.values(T.dirs), why: e.effect }; };
  // Pick a sample and two tests whose results single it out among all candidates.
  const deduce = (keys, tests, obs) => {
    for (;;) {
      const k = TT.pick(keys), [t1, t2] = TT.shuffle(tests).slice(0, 2), fit = keys.filter(x => obs(x, t1) === obs(k, t1) && obs(x, t2) === obs(k, t2));
      if (fit.length === 1) return [k, t1, t2];
    }
  };
  cl.makeQ = (k, lv) => {
    const G = Object.keys(cl.gases), C = Object.keys(cl.cations), A = Object.keys(cl.anions);
    if (lv === 1) {
      if (k === 'gas') { const g = TT.pick(G), t = cl.gasKey[g]; return { q: `Which test identifies ${cl.gases[g].name}?`, a: cl.gasTests[t], opts: Object.values(cl.gasTests), why: `${cl.gasTests[t]}: ${cl.gasTest(g, t)}.` }; }
      if (k === 'cation') { const c = TT.pick(C.filter(x => x !== 'NH4+')), col = cl.cations[c].NaOH[0];
        return { q: `What colour is the precipitate when a few drops of aqueous sodium hydroxide are added to a solution of ${cl.cations[c].f}?`, a: col, opts: ['light blue', 'green', 'red-brown', 'white'], why: `${cl.cations[c].f} gives a ${col} hydroxide precipitate.` }; }
      if (k === 'anion') { const [x, t] = TT.pick([['Cl-', 'ag'], ['I-', 'ag'], ['SO42-', 'ba'], ['NO3-', 'ag'], ['Cl-', 'ba'], ['I-', 'ba']]), r = cl.anionTest(x, t);
        return { q: `${cl.anionTests[t]} to a solution of ${cl.anions[x].name} ions. What is seen?`, a: r, opts: ['white precipitate', 'yellow precipitate', 'no precipitate', 'effervescence'], why: 'Silver chloride is white, silver iodide yellow; barium sulfate is white. Other ions give no precipitate.' }; }
      if (k === 'titration') {
        if (TT.rint(0, 1)) { const [q, a] = TT.pick([['Which apparatus measures exactly 25.0 cm³ of the alkali into the flask?', 'pipette'], ['Which apparatus is used to add the acid a little at a time and measure its volume?', 'burette'], ['In which container does the reaction happen?', 'conical flask']]);
          return { q, a, opts: ['pipette', 'burette', 'conical flask', 'measuring cylinder'], why: 'Pipette: a fixed volume, accurately. Burette: a variable volume, read to 0.05 cm³. The reaction happens in the conical flask.' }; }
        const i = TT.rint(0, 30) * 0.05, t = TT.rint(400, 520) * 0.05, fin = i + t, F = x => x.toFixed(2);
        return { q: `Initial burette reading ${F(i)} cm³, final reading ${F(fin)} cm³. What is the titre?`, a: F(t) + ' cm³', opts: uniq(F(t) + ' cm³', [F(fin + i) + ' cm³', F(t + 1) + ' cm³', F(t - 0.5) + ' cm³']), why: `Titre = final − initial = ${F(fin)} − ${F(i)} = ${F(t)} cm³.` };
      }
      if (k === 'salt' || k === 'precip') { const [c, a, nm] = TT.pick(SALTS), ins = cl.insoluble(c, a);
        return { q: `Is ${nm} soluble or insoluble in water?`, a: ins ? 'insoluble' : 'soluble', opts: ['soluble', 'insoluble'], why: ins ? 'It is one of the insoluble exceptions, so it is made by precipitation.' : 'It is soluble, so it is made from an acid and then crystallised.' }; }
      if (k === 'rate') { const [q, a, why] = TT.pick([['The acid is warmed.', 'faster', 'Particles move faster and collide more often with enough energy.'], ['More concentrated acid is used.', 'faster', 'More acid particles per unit volume: more frequent collisions.'],
        ['Powder is used instead of chips.', 'faster', 'Larger surface area: more frequent collisions.'], ['The acid is cooled.', 'slower', 'Particles have less energy and collide less often.'], ['More dilute acid is used.', 'slower', 'Fewer acid particles per unit volume.'], ['Larger chips are used.', 'slower', 'Smaller surface area exposed.']]);
        return { q: `${q} Is the reaction faster or slower?`, a, opts: ['faster', 'slower', 'no change'], why }; }
      const d = TT.rint(5, 95), a = (d / 100).toFixed(2);
      return { q: `The solvent front moved 100 mm. A spot moved ${d} mm. What is its Rf value?`, a, opts: uniq(a, [(100 / d).toFixed(2), (d / 10).toFixed(1), ((100 - d) / 100).toFixed(2)]), why: `Rf = distance moved by spot ÷ distance moved by solvent = ${d} ÷ 100 = ${a}.` };
    }
    if (TT.rint(0, 2) === 0) return errQ(k);
    if (k === 'gas') { const [g, t1, t2] = deduce(G, Object.keys(cl.gasTests), cl.gasTest);
      return { q: `A gas: ${lc(cl.gasTests[t1])}: ${cl.gasTest(g, t1)}; ${lc(cl.gasTests[t2])}: ${cl.gasTest(g, t2)}. Which gas is it?`, a: cl.gases[g].name, opts: G.map(x => cl.gases[x].name), why: `Only ${cl.gases[g].name} gives both results.` }; }
    if (k === 'cation') {
      const R = { NaOH: 'aqueous sodium hydroxide', NH3: 'aqueous ammonia' }, pairs = [];
      for (const x of C) for (const y of C) if (x < y) { const d = ['NaOH', 'NH3'].filter(r => cl.cationTest(x, r, 1) !== cl.cationTest(y, r, 1)); if (d.length === 1) pairs.push([x, y, d[0]]); }
      const [x, y, r] = TT.pick(pairs), o = r === 'NaOH' ? 'NH3' : 'NaOH';
      return { q: `Which reagent, added until in excess, distinguishes ${cl.cations[x].f} from ${cl.cations[y].f}?`, a: R[r], opts: [R[r], R[o], 'dilute nitric acid', 'acidified silver nitrate'],
        why: `With ${R[r]}: ${cl.cations[x].f} gives ${cl.cationTest(x, r, 1)}; ${cl.cations[y].f} gives ${cl.cationTest(y, r, 1)}. With ${R[o]} both look the same (${cl.cationTest(x, o, 1)}).` };
    }
    if (k === 'anion') { const [x, t1, t2] = deduce(A, Object.keys(cl.anionTests), cl.anionTest);
      return { q: `An unknown solution. ${cl.anionTests[t1]}: ${cl.anionTest(x, t1)}. ${cl.anionTests[t2]}: ${cl.anionTest(x, t2)}. Which anion is present?`, a: cl.anions[x].name, opts: A.map(z => cl.anions[z].name), why: `Only ${cl.anions[x].name} (${cl.anions[x].f}) gives both results.` }; }
    if (k === 'titration') {
      const acid = TT.pick([['hydrochloric acid', 1], ['sulfuric acid', 2]]), cA = TT.pick([0.1, 0.05, 0.2]), t = TT.rint(400, 500) * 0.05, ts = TT.shuffle([t + 0.5, t, t + 0.05]).map(x => x.toFixed(2)), mean = cl.titreAverage(ts).mean;
      const c = cl.titrConc(cA, mean, 25, acid[1]), a = f3(c) + ' mol/dm³', all = ts.reduce((p, x) => p + +x, 0) / 3;
      return { q: `25.0 cm³ of NaOH(aq) is titrated with ${cA} mol/dm³ ${acid[0]}. Titres: ${ts.join(', ')} cm³. What is the concentration of the NaOH? ${acid[1] === 2 ? '(H₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O)' : '(HCl + NaOH → NaCl + H₂O)'}`, a,
        opts: uniq(a, [f3(c * (acid[1] === 2 ? 0.5 : 2)) + ' mol/dm³', f3(cl.titrConc(cA, all, 25, acid[1])) + ' mol/dm³', f3(cA * 25 / mean) + ' mol/dm³']),
        why: `Concordant titres ${cl.titreAverage(ts).used.map(x => x.toFixed(2)).join(' and ')}: mean ${mean.toFixed(2)} cm³. n(acid) = ${cA} × ${mean.toFixed(2)}/1000; n(NaOH) = ${acid[1]} × that; c = n ÷ 0.0250 = ${a}.` };
    }
    if (k === 'salt') {
      const v = TT.pick([20, 25, 40, 50]), c = TT.pick([0.5, 1, 2]), n = v * c / 1000, m = n * 250, y = TT.rint(55, 95), got = +(m * y / 100).toFixed(2);
      if (TT.rint(0, 1)) return { q: `Excess CuO is added to ${v} cm³ of ${c} mol/dm³ H₂SO₄. What is the maximum mass of CuSO₄·5H₂O crystals (Mr 250)?`, a: f3(m) + ' g', opts: uniq(f3(m) + ' g', [f3(n * 160) + ' g', f3(n * 250 * 1000) + ' g', f3(n * 2 * 250) + ' g']), why: `n(H₂SO₄) = ${v}/1000 × ${c} = ${f3(n)} mol = n(CuSO₄·5H₂O); mass = ${f3(n)} × 250 = ${f3(m)} g.` };
      return { q: `Excess CuO is added to ${v} cm³ of ${c} mol/dm³ H₂SO₄ and ${got} g of CuSO₄·5H₂O (Mr 250) is obtained. What is the percentage yield?`, a: Math.round(got / m * 100) + '%', opts: uniq(Math.round(got / m * 100) + '%', [Math.round(got / (n * 160) * 100) + '%', Math.round(100 - got / m * 100) + '%', Math.round(got / m * 50) + '%']),
        why: `Theoretical mass = ${f3(n)} mol × 250 = ${f3(m)} g; yield = ${got} ÷ ${f3(m)} × 100 = ${Math.round(got / m * 100)}%.` };
    }
    if (k === 'precip') {
      const v = TT.pick([20, 25, 50]), c = TT.pick([0.1, 0.2, 0.5]), n = v * c / 1000, m = n * 233;
      return { q: `Excess BaCl₂(aq) is added to ${v} cm³ of ${c} mol/dm³ Na₂SO₄(aq). What mass of BaSO₄ (Mr 233) precipitates?`, a: f3(m) + ' g', opts: uniq(f3(m) + ' g', [f3(m * 2) + ' g', f3(n * 142) + ' g', f3(m * 1000) + ' g']), why: `n(SO₄²⁻) = ${v}/1000 × ${c} = ${f3(n)} mol = n(BaSO₄); mass = ${f3(n)} × 233 = ${f3(m)} g.` };
    }
    if (k === 'rate') {
      const v = TT.pick([20, 25, 40, 50]), c = TT.pick([0.1, 0.2, 0.4, 0.5, 1]), V = cl.rateCurve({ conc: c, vol: v }).vmax;
      return { q: `Excess marble chips react with ${v} cm³ of ${c} mol/dm³ HCl: CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂. What final volume of CO₂ is collected at r.t.p. (24 dm³/mol)?`, a: f3(V) + ' cm³', opts: uniq(f3(V) + ' cm³', [f3(V * 2) + ' cm³', f3(V / 1000) + ' cm³', f3(V / 2) + ' cm³']),
        why: `n(HCl) = ${v}/1000 × ${c} = ${f3(v * c / 1000)} mol; n(CO₂) = half = ${f3(v * c / 2000)} mol; V = × 24 000 = ${f3(V)} cm³. The acid is limiting, so this is where the curve levels off.` };
    }
    const F = TT.rint(60, 100), rf = TT.rint(10, 90) / 100, d = Math.round(rf * F);
    if (TT.rint(0, 1)) return { q: `A dye has Rf ${rf.toFixed(2)}. The solvent front moved ${F} mm. How far did the dye spot move (nearest mm)?`, a: d + ' mm', opts: uniq(d + ' mm', [Math.round(F / rf) + ' mm', F - d + ' mm', Math.round(rf * 100) + ' mm']), why: `distance = Rf × front = ${rf.toFixed(2)} × ${F} = ${d} mm.` };
    const sp = TT.rint(15, 60), r2 = TT.rint(30, 80) / 100, Fr = Math.round(sp / r2);
    return { q: `A spot moved ${sp} mm and has Rf ${r2.toFixed(2)}. How far did the solvent front move (nearest mm)?`, a: Fr + ' mm', opts: uniq(Fr + ' mm', [Math.round(sp * r2) + ' mm', sp + Fr + ' mm', Fr + 10 + ' mm']), why: `front = distance ÷ Rf = ${sp} ÷ ${r2.toFixed(2)} = ${Fr} mm.` };
  };
  const tableOf = rows => `<table><tr><th>#</th><th>Step</th><th>Observation</th></tr>${rows || '<tr><td colspan="3">Choose the first step.</td></tr>'}</table>`;
  const tripod = x => `<path d="M${x - 46} 300 H${x + 46}" stroke="#868e96" stroke-width="4"/><path d="M${x - 40} 300 L${x - 52} 396 M${x + 40} 300 L${x + 52} 396" stroke="#495057" stroke-width="5"/><rect x="${x - 50}" y="294" width="100" height="6" fill="#ced4da" stroke="#868e96"/>`;
  const funnel = (x, y, residue, rcol) => `<path d="M${x - 50} ${y} L${x - 6} ${y + 56} V${y + 96} H${x + 6} V${y + 56} L${x + 50} ${y}Z" fill="url(#cl-glass)" fill-opacity=".6" stroke="${STROKE}" stroke-width="2.5"/>
    <path d="M${x - 44} ${y + 3} L${x} ${y + 52} L${x + 44} ${y + 3}" fill="#f8f9fa" stroke="#ced4da" stroke-width="1.5"/>${residue ? `<path d="M${x - 16} ${y + 34} Q${x} ${y + 30} ${x + 16} ${y + 34} L${x} ${y + 50}Z" fill="${rcol}" opacity="${residue}"/>` : ''}`;
  const basin = (x, y, lv, liq, extra = '') => `<path d="M${x - 56} ${y} Q${x} ${y + 64} ${x + 56} ${y}" fill="url(#cl-glass)" stroke="${STROKE}" stroke-width="2.5"/>${lv ? `<path d="M${x - 52 + (1 - lv) * 22} ${y + 6 + (1 - lv) * 18} Q${x} ${y + 58} ${x + 52 - (1 - lv) * 22} ${y + 6 + (1 - lv) * 18}Z" fill="${liq}" opacity=".9"/>` : ''}${extra}`;
  const crystals = (x, y, n, c, sc = 1) => Array.from({ length: n }, (_, i) => { const a = (i * 2.399) % 6.28, rr = 6 + (i * 7) % 26; return `<path d="M0 -6 L5 0 L0 6 L-5 0Z" transform="translate(${(x + Math.cos(a) * rr * 1.4).toFixed(1)} ${(y + Math.sin(a) * rr * .35).toFixed(1)}) scale(${sc}) rotate(${(i * 37) % 90})" fill="${c}" stroke="#1c3f8a" stroke-width=".8"/>`; }).join('');

  P.salt = {
    grp: 'Titration & salts', name: 'Soluble salt: excess base', aim: 'Prepare pure, dry crystals of copper(II) sulfate from copper(II) oxide and dilute sulfuric acid.',
    method: ['Warm dilute sulfuric acid in a beaker.', 'Add copper(II) oxide a spatula at a time, stirring, until no more dissolves (excess).', 'Filter to remove the excess copper(II) oxide.', 'Heat the filtrate until saturated, then leave it to cool and crystallise.', 'Filter off the crystals, wash with a little cold distilled water and dry between filter papers.', 'CuO + H₂SO₄ → CuSO₄ + H₂O'],
    safety: 'Wear goggles. Dilute sulfuric acid is an irritant; do not boil the acid. Do not heat the filtrate to dryness.',
    start(api) {
      const e = api.err;
      const steps = [
        { act: 'Warm the dilute sulfuric acid', obs: 'Warming speeds up the reaction.', bad: [['Boil the acid strongly', 'Boiling acid spits; gentle warming is enough.']] },
        { act: 'Add copper(II) oxide a little at a time with stirring until some is left undissolved', obs: 'The black solid dissolves and the solution turns blue. Black solid remains: the base is in excess, so all the acid is used up.', bad: [['Add just one spatula of copper(II) oxide', 'Some acid may be left over, which would contaminate the salt. Add the base in excess.']] },
        { act: 'Filter the mixture', obs: 'The black residue (excess copper(II) oxide) stays on the filter paper; the blue filtrate is copper(II) sulfate solution.', bad: [['Evaporate the mixture straight away', 'The excess black copper(II) oxide must be removed first, by filtration.']] },
        { act: 'Heat the filtrate until it is saturated (crystals form on a glass rod dipped in and cooled)', obs: 'Water evaporates and the solution becomes more concentrated and darker blue.', bad: [['Heat the filtrate to dryness', 'Heating to dryness drives off the water of crystallisation, giving white anhydrous powder, not blue crystals.']] },
        { act: 'Leave the saturated solution to cool', obs: 'Blue crystals form as the solubility falls on cooling.', bad: [['Add more copper(II) oxide', 'The salt is already made; adding base now only adds impurity.']] },
        { act: 'Filter off the crystals and wash them with a little cold distilled water', obs: 'Washing removes the remaining solution (soluble impurities) from the crystals.', bad: [['Wash the crystals with lots of warm water', 'The crystals would dissolve. Use a little cold distilled water.']] },
        { act: 'Dry the crystals between sheets of filter paper', obs: 'Pure, dry blue crystals of copper(II) sulfate (CuSO₄·5H₂O).', bad: [['Dry the crystals in a hot oven', 'Strong heating removes the water of crystallisation. Pat dry between filter papers.']] },
      ];
      const BLUE = '#3d8fd6', dry = has(e, 'dryness'), CRY = dry ? '#f1f3f5' : '#2b6fd6';
      const drawStage = (n, t) => {
        let s = BENCH; const k = t;
        if (n <= 2) {
          const blue = n === 2 ? k : 0;
          s += bunsen(260, 396, n >= 1, .9) + tripod(260);
          s += beaker(212, 200, 96, 94, { lv: 52, liq: mix('#eef6ff', BLUE, blue), solid: n === 2 && !has(e, 'noExcess') ? `<ellipse cx="260" cy="286" rx="34" ry="5" fill="#212529" opacity="${k}"/>` + dots(232, 288, 276, 288, '#212529', k) : '' });
          if (n >= 1) s += steam(260, 194, .7);
          if (n === 2 && k < 1) s += `<path d="M300 ${150 + 30 * k} l60 -20 l6 10 l-60 20z" fill="url(#cl-metal)"/><ellipse cx="303" cy="${158 + 30 * k}" rx="10" ry="5" fill="#212529"/>`;
          s += label(260, 186, n === 2 ? 'CuSO₄(aq) + excess CuO' : 'dilute H₂SO₄');
        }
        if (n === 3) s += `<rect x="180" y="160" width="160" height="8" rx="3" fill="#495057"/>` + funnel(260, 168, has(e, 'noExcess') ? 0 : 1, '#212529') + basin(260, 300, k, BLUE) + label(260, 150, 'filter: black residue, blue filtrate') + label(260, 380, 'evaporating basin');
        if (n === 4) s += bunsen(260, 396, true, .9) + tripod(260) + basin(260, 240, 1 - k * (dry ? 1 : .5), mix(BLUE, dry ? '#f1f3f5' : '#1f5fb0', k)) + steam(260, 232, 1 - k * .3) + `<line x1="300" y1="140" x2="270" y2="250" stroke="#adb5bd" stroke-width="5" stroke-linecap="round"/>` + label(260, 130, 'heat until saturated');
        if (n === 5) s += basin(260, 300, .5, '#1f5fb0', crystals(260, 324, dry ? 0 : Math.round(18 * k), CRY)) + label(260, 270, 'cooling: crystals form');
        if (n === 6) s += `<rect x="180" y="160" width="160" height="8" rx="3" fill="#495057"/>` + funnel(260, 168, 0) + crystals(260, 205, 14, CRY, .9) + `<path d="M380 120 q-40 40 -110 70" fill="none" stroke="#a5d8ff" stroke-width="3" stroke-dasharray="4 5" opacity="${k}"/><rect x="380" y="100" width="40" height="70" rx="12" fill="#e7f5ff" stroke="${STROKE}" stroke-width="2"/>` + label(400, 190, 'cold water');
        if (n >= 7) s += `<rect x="150" y="300" width="220" height="70" rx="6" fill="#fff" stroke="#ced4da" transform="rotate(-3 260 335)"/>` + crystals(260, 330, 22, CRY, 1.1) + label(260, 280, dry ? 'white powder' : 'blue crystals of CuSO₄·5H₂O');
        return s;
      };
      // 50 cm³ of 1.0 mol/dm³ H₂SO₄ = 0.0500 mol → 0.0500 mol CuSO₄·5H₂O × 250 g/mol = 12.5 g.
      const SB = stepBench(api, errSteps('salt', steps, e, 12.5, 'dry crystals'), drawStage, 'Choose the right next step. You start with 50 cm³ of 1.0 mol/dm³ dilute sulfuric acid in a beaker.');
      return { draw: () => { api.tab.innerHTML = tableOf(SB.table()); return SB.draw(); }, quiz: saltQuiz };
    },
  };

  P.precip = {
    grp: 'Titration & salts', name: 'Insoluble salt: precipitation', aim: 'Prepare a pure, dry sample of an insoluble salt by precipitation.',
    method: ['Mix solutions of two soluble salts that between them contain the ions of the insoluble salt.', 'Filter: the insoluble salt is the residue.', 'Wash the residue with distilled water to remove soluble impurities.', 'Dry the residue between filter papers or in a warm oven.'],
    safety: 'Wear goggles. Barium and lead compounds are toxic: avoid skin contact and wash your hands.',
    start(api) {
      let salt = 'BaSO4'; const e = api.err;
      // 25.0 cm³ of 0.500 mol/dm³ of the first solution (the other in excess) = 0.0125 mol of product: m0 = 0.0125 × Mr.
      const SS = {
        BaSO4: { m0: 0.0125 * 233, a: 'BaCl₂(aq)', b: 'Na₂SO₄(aq)', p: 'barium sulfate', col: '#f8f9fa', eq: 'BaCl₂(aq) + Na₂SO₄(aq) → BaSO₄(s) + 2NaCl(aq)', left: 'sodium chloride' },
        PbI2: { m0: 0.0125 * 461, a: 'Pb(NO₃)₂(aq)', b: 'KI(aq)', p: 'lead(II) iodide', col: '#f5d90a', eq: 'Pb(NO₃)₂(aq) + 2KI(aq) → PbI₂(s) + 2KNO₃(aq)', left: 'potassium nitrate' },
      };
      let SB;
      const mk = () => {
        const X = SS[salt];
        const steps = [
          { act: `Mix ${X.a} and ${X.b} and stir`, obs: `A ${X.col === '#f8f9fa' ? 'white' : 'yellow'} precipitate of ${X.p} forms at once. ${X.eq}`, bad: [['Heat the two solutions to dryness', 'Evaporating would leave a mixture of both salts. The insoluble salt is made by mixing solutions.']] },
          { act: 'Filter the mixture', obs: `${X.p[0].toUpperCase() + X.p.slice(1)} stays on the filter paper as the residue; the filtrate is ${X.left} solution.`, bad: [['Crystallise the mixture', 'Crystallisation is for soluble salts. The insoluble salt is separated by filtration.']] },
          { act: 'Wash the residue with distilled water', obs: 'Washing removes the soluble salts (spectator ions) left on the solid.', bad: [['Wash the residue with tap water', 'Tap water contains dissolved ions, which would contaminate the salt. Use distilled water.']] },
          { act: 'Dry the residue between filter papers (or in a warm oven)', obs: `A pure, dry sample of ${X.p}.`, bad: [['Dissolve the residue in water', `${X.p} is insoluble, so it does not dissolve.`]] },
        ];
        const drawStage = (n, t) => {
          let s = BENCH;
          if (n === 0) s += beaker(120, 230, 90, 110, { lv: 60, liq: '#eef6ff' }) + beaker(310, 230, 90, 110, { lv: 60, liq: '#eef6ff' }) + label(165, 220, X.a) + label(355, 220, X.b);
          if (n === 1) s += beaker(200, 210, 120, 140, { lv: 90 + 0 * t, liq: '#eef6ff', pc: X.col === '#f8f9fa' ? '#e9ecef' : X.col, pa: t }) + label(260, 196, 'precipitate forms');
          if (n >= 2 && n <= 3) s += `<rect x="180" y="150" width="160" height="8" rx="3" fill="#495057"/>` + funnel(260, 158, 1, X.col === '#f8f9fa' ? '#dee2e6' : X.col) + flask(260, 392, { lv: 26 + (n === 2 ? 20 * t : 20), liq: has(e, 'losses') ? mix('#eef6ff', X.col === '#f8f9fa' ? '#adb5bd' : X.col, .4) : '#eef6ff' }) + label(260, 140, n === 2 ? 'residue: ' + X.p : 'filtrate: ' + X.left + '(aq)');
          if (n === 3) s += `<path d="M380 110 q-40 40 -112 80" fill="none" stroke="#a5d8ff" stroke-width="3" stroke-dasharray="4 5" opacity="${t}"/><rect x="380" y="90" width="40" height="70" rx="12" fill="#e7f5ff" stroke="${STROKE}" stroke-width="2"/>` + label(400, 180, 'distilled water');
          if (n >= 4) s += `<rect x="150" y="300" width="220" height="70" rx="6" fill="#fff" stroke="#ced4da" transform="rotate(-3 260 335)"/><ellipse cx="260" cy="334" rx="60" ry="14" fill="${X.col === '#f8f9fa' ? '#f1f3f5' : X.col}" stroke="#adb5bd"/>` + (has(e, 'noWash') ? crystals(260, 334, 8, '#fff', .6) : '') + label(260, 280, `dry ${X.p}`);
          return s;
        };
        SB = stepBench(api, errSteps('precip', steps, e, X.m0, 'dry ' + X.p), drawStage, `Make ${X.p} from 25.0 cm³ of 0.500 mol/dm³ ${X.a} and excess ${X.b}. Choose the right next step.`);
        api.ctl.insertAdjacentHTML('afterbegin', `<label>Salt</label><div class="seg" id="cl-ps"><button data-s="BaSO4">Barium sulfate</button><button data-s="PbI2">Lead(II) iodide</button></div>`);
        api.ctl.querySelectorAll('#cl-ps button').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.s === salt)); b.onclick = () => { if (api.busy) return; salt = b.dataset.s; mk(); api.draw(); }; });
      };
      mk();
      return { draw: () => { api.tab.innerHTML = tableOf(SB.table()); return SB.draw(); }, quiz: saltQuiz };
    },
  };

  P.rate = {
    grp: 'Rates', name: 'Rate: marble chips + acid', aim: 'Measure how the volume of carbon dioxide changes with time, and how concentration, temperature and surface area affect the rate.',
    method: ['Put marble chips (in excess) in a conical flask and connect a gas syringe.', 'Add 20 cm³ of dilute hydrochloric acid, replace the bung and start the stopwatch at once.', 'Read the gas syringe every 30 s until no more gas is given off.', 'Repeat, changing one variable at a time. CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂'],
    safety: 'Wear goggles. Make sure the syringe plunger moves freely.',
    start(api) {
      const R = { conc: 0.2, temp: 30, size: 'large' }, e = api.err; let runs = [], cur = null, tm = 0;
      const curve = () => cl.rateWithErrors(cl.rateCurve(R), e, runs.length);
      const SZ = { large: 'large chips', small: 'small chips', powder: 'powder' };
      api.ctl.innerHTML = `<label>Concentration of HCl</label><div class="seg" id="cl-rc">${[0.1, 0.2, 0.4].map(c => `<button data-v="${c}">${c.toFixed(1)} mol/dm³</button>`).join('')}</div>
        <label>Temperature</label><div class="seg" id="cl-rt">${[20, 30, 40].map(c => `<button data-v="${c}">${c} °C</button>`).join('')}</div>
        <label>Marble</label><div class="seg" id="cl-rs">${Object.entries(SZ).map(([k, v]) => `<button data-v="${k}">${v}</button>`).join('')}</div>
        <div class="row"><button class="pri" id="cl-rgo">Add acid &amp; start stopwatch</button><button id="cl-rclr">Clear graph</button></div><ul class="facts" id="cl-rf"></ul>`;
      const marks = () => {
        api.ctl.querySelectorAll('#cl-rc button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.v === R.conc)));
        api.ctl.querySelectorAll('#cl-rt button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.v === R.temp)));
        api.ctl.querySelectorAll('#cl-rs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === R.size)));
      };
      const COLS = ['#1c7ed6', '#e8590c', '#2f9e44', '#ae3ec9', '#c92a2a'];
      const desc = r => `${r.conc.toFixed(1)} M, ${r.temp} °C, ${SZ[r.size]}`;
      const table = () => {
        const ts = Array.from({ length: 11 }, (_, i) => i * 30);
        api.tab.innerHTML = runs.length ? `<table><tr><th>Time / s</th>${runs.map((r, i) => `<th style="color:${COLS[i % 5]}">Run ${i + 1}<br><small>${desc(r)}</small></th>`).join('')}</tr>${ts.map(t => `<tr><td>${t}</td>${runs.map(r => `<td class="mono">${r.rec[t] != null ? r.rec[t] : ''}</td>`).join('')}</tr>`).join('')}</table>` : '<p class="note">Start a run: the syringe is read every 30 s.</p>';
        const r = runs.at(-1);
        api.$('cl-rf').innerHTML = r ? `<li>Final volume: ${r.c.vmax.toFixed(0)} cm³ (acid is the limiting reactant: 20 cm³ × ${r.conc.toFixed(1)} mol/dm³ = ${(r.conc * 0.02).toFixed(3)} mol HCl → ${(r.conc * 0.01).toFixed(3)} mol CO₂ × 24 000 cm³).</li><li>Initial rate ≈ ${r.c.initialRate.toFixed(2)} cm³/s (gradient at t = 0).</li><li>Higher concentration or temperature, or smaller pieces, make the curve steeper at the start; only the amount of acid changes the final volume.</li>` : '';
      };
      const go = () => {
        if (cur) return; if (runs.length >= 5) runs.shift();
        cur = { ...R, c: curve(), rec: {}, t: 0 }; runs.push(cur); tm = 0; table();
        api.obs(`Run ${runs.length}: ${desc(cur)}. Effervescence; the plunger moves out as CO₂ is collected.`, true);
        if (api.still) { for (let t = 0; t <= 300; t += 30) cur.rec[t] = Math.round(cur.c.v(t)); cur.t = 300; cur = null; table(); api.draw(); return; }
        api.live(dt => {
          if (!cur) return false;
          cur.t = Math.min(300, cur.t + dt * 20); // 20× speed
          for (let t = 0; t <= cur.t; t += 30) if (cur.rec[t] == null) cur.rec[t] = Math.round(cur.c.v(t));
          if (Math.floor(cur.t) % 30 === 0) table();
          if (cur.t >= 300) { table(); cur = null; api.obs('Finished: no more gas after the acid is used up. The curve levels off.', true); return false; }
          return true;
        });
      };
      ['cl-rc', 'cl-rt', 'cl-rs'].forEach(id => api.ctl.querySelectorAll(`#${id} button`).forEach(b => b.onclick = () => { if (cur) return; const k = { 'cl-rc': 'conc', 'cl-rt': 'temp', 'cl-rs': 'size' }[id]; R[k] = k === 'size' ? b.dataset.v : +b.dataset.v; marks(); api.draw(); }));
      api.$('cl-rgo').onclick = go; api.$('cl-rclr').onclick = () => { if (cur) return; runs = []; table(); api.draw(); };
      const GX = 300, GY = 22, GW = 200, GH = 168; // graph box
      const draw = () => {
        const r = cur || runs.at(-1), t = r ? r.t : 0, v = r ? r.c.v(t) : 0, run = !!cur;
        let s = BENCH + flask(90, 392, { lv: 30, liq: '#eef6ff' });
        const ch = R.size === 'powder' ? 1 : R.size === 'small' ? 4 : 7;
        for (let i = 0; i < (R.size === 'powder' ? 40 : 14); i++) s += `<circle cx="${(62 + (i * 37) % 56).toFixed(0)}" cy="${(386 - ((i * 13) % 14)).toFixed(0)}" r="${ch}" fill="#e9ecef" stroke="#adb5bd"/>`;
        if (run) for (let i = 0; i < 6; i++) { const y = 380 - ((t * 40 + i * 37) % 26); s += `<circle cx="${70 + (i * 17) % 44}" cy="${y.toFixed(1)}" r="2.2" fill="#fff" stroke="#74c0fc"/>`; }
        s += stopper(90, 288, 28) + deliv([[90, 280], [90, 250], [150, 250]]);
        // Gas syringe 0–100 cm³: 1.4 px per cm³.
        const px = 1.4, ext = v * px;
        s += `<rect x="150" y="238" width="150" height="24" rx="4" fill="url(#cl-glass)" stroke="${STROKE}" stroke-width="2"/>`;
        for (let i = 0; i <= 100; i += 10) s += `<line x1="${156 + i * px}" x2="${156 + i * px}" y1="238" y2="${i % 50 ? 245 : 250}" stroke="#495057"/>${i % 50 ? '' : `<text x="${156 + i * px}" y="232" style="font-size:10px">${i}</text>`}`;
        s += `<rect x="${154 + ext}" y="241" width="8" height="18" fill="#868e96"/><rect x="${162 + ext}" y="248" width="${130}" height="4" fill="#adb5bd"/><rect x="${290 + ext}" y="238" width="6" height="24" rx="2" fill="#495057"/>`;
        s += label(225, 285, `gas syringe: ${v.toFixed(0)} cm³`);
        // Stopwatch
        s += `<circle cx="90" cy="120" r="40" fill="#fff" stroke="#343a40" stroke-width="5"/><rect x="84" y="72" width="12" height="10" fill="#343a40"/><line x1="90" y1="120" x2="${90 + 30 * Math.sin(t / 60 * 6.283)}" y2="${120 - 30 * Math.cos(t / 60 * 6.283)}" stroke="#e03131" stroke-width="3" stroke-linecap="round"/>${label(90, 180, `${t.toFixed(0)} s`, 'font-size:16px')}`;
        // Graph
        s += `<rect x="${GX}" y="${GY}" width="${GW}" height="${GH}" fill="#fff" stroke="#ced4da"/>`;
        for (let i = 0; i <= 10; i += 2) s += `<line x1="${GX + i * GW / 10}" x2="${GX + i * GW / 10}" y1="${GY}" y2="${GY + GH}" stroke="#f1f3f5"/><text x="${GX + i * GW / 10}" y="${GY + GH + 14}" style="font-size:9px">${i * 30}</text>`;
        for (let i = 0; i <= 100; i += 20) s += `<line x1="${GX}" x2="${GX + GW}" y1="${GY + GH - i / 100 * GH}" y2="${GY + GH - i / 100 * GH}" stroke="#f1f3f5"/><text x="${GX - 4}" y="${GY + GH - i / 100 * GH + 3}" style="font-size:9px;text-anchor:end">${i}</text>`;
        s += label(GX + GW / 2, GY + GH + 30, 'time / s', 'font-size:11px') + `<text transform="translate(${GX - 26} ${GY + GH / 2}) rotate(-90)" style="font-size:11px">volume of CO₂ / cm³</text>`;
        runs.forEach((r, i) => {
          const pts = []; for (let tt = 0; tt <= r.t; tt += 3) pts.push(`${(GX + tt / 300 * GW).toFixed(1)},${(GY + GH - r.c.v(tt) / 100 * GH).toFixed(1)}`);
          s += `<polyline points="${pts.join(' ')}" fill="none" stroke="${COLS[i % 5]}" stroke-width="2.5"/>` + Object.entries(r.rec).map(([tt, vv]) => `<circle cx="${GX + tt / 300 * GW}" cy="${GY + GH - vv / 100 * GH}" r="3" fill="${COLS[i % 5]}"/>`).join('');
        });
        return s;
      };
      marks(); table();
      // Open in a working state: one finished run on the graph.
      cur = { ...R, c: curve(), rec: {}, t: 300 }; for (let t = 0; t <= 300; t += 30) cur.rec[t] = Math.round(cur.c.v(t)); runs.push(cur); cur = null; table();
      api.obs('Run 1 is done (0.2 mol/dm³, 30 °C, large chips). Change one variable and start another run to compare curves.');
      return {
        draw,
        quiz() {
          const Q = [
            ['The marble chips are replaced by the same mass of powder. Compared with large chips, the curve is…', 'steeper at the start, same final volume', 'A larger surface area means more frequent collisions between acid particles and the solid.'],
            ['The acid is warmed from 30 °C to 40 °C. Compared with before, the curve is…', 'steeper at the start, same final volume', 'Particles have more kinetic energy, so more collide with energy ≥ the activation energy, more often.'],
            ['The same volume of acid at half the concentration is used. Compared with before, the curve is…', 'less steep at the start, half the final volume', 'Fewer acid particles per unit volume, so fewer collisions per second; and half the moles of acid gives half the CO₂.'],
            ['Larger marble chips are used (same mass). Compared with before, the curve is…', 'less steep at the start, same final volume', 'Smaller surface area exposed, so fewer collisions per second; the acid is still the limiting reactant.'],
          ];
          const [q, a, why] = TT.pick(Q);
          return { q, a, why, opts: ['steeper at the start, same final volume', 'less steep at the start, same final volume', 'less steep at the start, half the final volume', 'steeper at the start, double the final volume'] };
        },
      };
    },
  };

  P.chroma = {
    grp: 'Separation', name: 'Paper chromatography', aim: 'Find which dyes are in an ink (M) and calculate Rf values.',
    method: ['Draw a baseline in pencil about 2 cm from the bottom of the paper.', 'Put small spots of M and the known dyes A–D on the baseline.', 'Stand the paper in solvent with the solvent level below the baseline.', 'When the solvent nearly reaches the top, remove the paper and mark the solvent front.', 'Rf = distance moved by spot ÷ distance moved by solvent front (both from the baseline).'],
    safety: 'Keep flammable solvents away from flames. Use pencil for the baseline: ink would itself dissolve and run.',
    start(api) {
      const DYES = [['A', '#f2b705', 0.85], ['B', '#d6336c', 0.60], ['C', '#1c7ed6', 0.40], ['D', '#7048e8', 0.20]];
      let F, inM, p = 0, show = false, got = new Set();
      const e = api.err, anyErr = Object.keys(e).length > 0, noFront = has(e, 'noFront'), lid = +e.lid || 0;
      const setup = () => { F = TT.pick([70, 75, 80, 85]); inM = TT.shuffle([0, 1, 2, 3]).slice(0, TT.pick([2, 3])).sort(); p = 0; show = false; got = new Set(); };
      const dist = i => cl.spotDist(DYES[i][2], F, i + 1, e); // dye i runs in lane i + 1 (M is lane 0)
      api.ctl.innerHTML = `<div class="row"><button class="pri" id="cl-cgo">Stand the paper in solvent</button><button id="cl-cnew">New ink</button><button id="cl-cshow">Show distances</button></div>
        <div class="row" style="align-items:end"><label>Spot <select id="cl-csp">${DYES.map(d => `<option>${d[0]}</option>`).join('')}</select></label><label>Rf <input id="cl-crf" class="mono" inputmode="decimal" placeholder="0.00"></label><button id="cl-crc">Check Rf</button></div><p id="cl-crr" aria-live="polite"></p>
        <p style="font-weight:800">Which dyes are in M?</p><div class="row">${DYES.map((d, i) => `<label><input type="checkbox" data-d="${i}"> ${d[0]}</label>`).join('')}<button id="cl-cm">Check</button></div><p id="cl-cmr" aria-live="polite"></p><details class="note tt-teacher"><summary>Answer (teacher)</summary><span id="cl-ct"></span></details>`;
      const table = () => { api.tab.innerHTML = `<table><tr><th>Spot</th><th>Distance from baseline / mm</th><th>Rf</th></tr>${DYES.map((d, i) => `<tr><td>${d[0]}</td><td class="mono">${p >= 1 && show ? dist(i) ?? 'no spot' : ''}</td><td class="mono">${got.has(i) ? cl.rf(dist(i), F).toFixed(2) : ''}</td></tr>`).join('')}<tr><td>solvent front</td><td class="mono">${p >= 1 && show ? (noFront ? 'not marked' : F) : ''}</td><td></td></tr></table>`; api.$('cl-ct').textContent = `M contains ${inM.map(i => DYES[i][0]).join(', ')}.`; };
      const BASE = 340, MM = 3, cols = [120, 165, 210, 255, 300];
      const draw = () => {
        const fr = p * F, frontAt = x => BASE - p * (F - lid * (x - cols[0]) / 180) * MM, above = has(e, 'above');
        let s = BENCH + beaker(80, 150, 280, 244, { lv: above ? 64 : 34, liq: above ? mix('#e7f5ff', '#b197fc', p * .6) : '#e7f5ff', op: .7 });
        s += `<rect x="96" y="60" width="244" height="${BASE + 34 - 60}" fill="#fffdf6" stroke="#ced4da"/><rect x="90" y="54" width="256" height="10" rx="3" fill="#868e96"/>`;
        if (p > 0 && !(p >= 1 && noFront)) s += `<path d="M97 ${frontAt(97).toFixed(1)} L339 ${frontAt(339).toFixed(1)} V${BASE + 34} H97Z" fill="#d0ebff" opacity=".35"/>`;
        const ink = has(e, 'ink');
        if (ink && p > 0) for (let x = 104; x <= 332; x += 12) s += `<line x1="${x}" x2="${x}" y1="${BASE}" y2="${(BASE - fr * .7 * MM).toFixed(1)}" stroke="#4263eb" stroke-width="7" opacity=".18" filter="url(#cl-soft)"/>`;
        s += `<line x1="100" x2="336" y1="${BASE}" y2="${BASE}" stroke="${ink ? '#4263eb' : '#868e96'}" stroke-width="1.5" opacity="${ink ? 1 - p * .6 : 1}"/>${label(318, BASE + 16, ink ? 'baseline' : 'pencil baseline', 'font-size:10px;fill:#495057')}`;
        if (p >= 1 && !noFront) s += `<line x1="100" x2="336" y1="${frontAt(100).toFixed(1)}" y2="${frontAt(336).toFixed(1)}" stroke="#495057" stroke-width="1.5" stroke-dasharray="6 4"/>${label(300, frontAt(300) - 6, 'solvent front', 'font-size:10px;fill:#495057')}`;
        const spot = (x, i, lane) => { const d = above ? 0 : p * DYES[i][2] * (F - lid * lane / 4), y = BASE - d * MM, stretch = 6 + d * .12; return `<ellipse cx="${x}" cy="${y.toFixed(1)}" rx="9" ry="${stretch.toFixed(1)}" fill="${DYES[i][1]}" opacity="${above ? (.85 * (1 - p)).toFixed(2) : .85}" filter="url(#cl-soft)"/>`; };
        inM.forEach(i => s += spot(cols[0], i, 0));
        DYES.forEach((d, i) => s += spot(cols[i + 1], i, i + 1));
        ['M', ...DYES.map(d => d[0])].forEach((n, i) => s += label(cols[i], BASE + 30, n, 'font-size:14px'));
        // Ruler (mm from the baseline)
        s += `<rect x="392" y="${BASE - 95 * MM}" width="34" height="${95 * MM + 4}" fill="#fff8db" stroke="#adb5bd"/>`;
        for (let m = 0; m <= 95; m++) s += `<line x1="392" x2="${392 + (m % 10 ? m % 5 ? 6 : 10 : 16)}" y1="${BASE - m * MM}" y2="${BASE - m * MM}" stroke="#495057" stroke-width="${m % 10 ? .6 : 1.2}"/>${m % 10 ? '' : `<text x="420" y="${BASE - m * MM + 4}" style="font-size:9px">${m}</text>`}`;
        s += label(409, BASE + 20, 'mm', 'font-size:10px');
        return s;
      };
      api.$('cl-cgo').onclick = async () => { if (api.busy || p >= 1) return; api.busy = true; await api.tween(4500, t => p = t); api.busy = false; table(); api.obs(anyErr ? 'The paper has been in the solvent. Look carefully at the chromatogram, then measure from the baseline.' : `The solvent front has moved ${F} mm. The dyes have separated: each travels a different distance. Measure from the baseline.`, true); api.draw(); };
      api.$('cl-cnew').onclick = () => { if (api.busy) return; setup(); table(); api.draw(); api.obs('New ink M. Stand the paper in the solvent.'); ['cl-crr', 'cl-cmr'].forEach(id => api.$(id).textContent = ''); };
      api.$('cl-cshow').onclick = () => { show = true; table(); };
      api.$('cl-crc').onclick = () => {
        const r = api.$('cl-crr'); if (p < 1) { r.className = 'bad'; r.textContent = 'Run the chromatogram first.'; return; }
        if (has(e, 'above') || noFront) { r.className = 'bad'; r.textContent = noFront ? 'The solvent front was not marked, so the Rf value cannot be calculated.' : 'There is no spot to measure.'; return; }
        const i = api.$('cl-csp').selectedIndex, want = cl.rf(dist(i), F), v = +api.$('cl-crf').value, ok = Math.abs(v - want) <= 0.02;
        if (ok) { got.add(i); table(); }
        r.className = ok ? 'ok' : 'bad'; r.textContent = ok ? `Correct: Rf = ${dist(i)} ÷ ${F} = ${want.toFixed(2)}.` : `Not quite. Rf = distance of spot ÷ distance of solvent front = ${dist(i)} ÷ ${F} = ${want.toFixed(2)}.`;
      };
      api.$('cl-cm').onclick = () => {
        const r = api.$('cl-cmr'); if (p < 1) { r.className = 'bad'; r.textContent = 'Run the chromatogram first.'; return; }
        const pick = [...api.ctl.querySelectorAll('[data-d]')].filter(b => b.checked).map(b => +b.dataset.d), ok = pick.join() === inM.join();
        r.className = ok ? 'ok' : 'bad'; r.textContent = ok ? `Correct: M contains ${inM.map(i => DYES[i][0]).join(' and ')}: its spots are level with those dyes (same Rf).` : 'Not quite: a dye is in M if M has a spot at the same height (same Rf) as that dye.';
      };
      setup(); p = 1; table(); api.obs(anyErr ? 'The paper has been in the solvent. Look carefully at the chromatogram, then measure from the baseline, or New ink to run another.' : `The paper has been in the solvent: the solvent front moved ${F} mm. Read the ruler (from the baseline) and find the Rf values, or New ink to run another.`);
      return {
        draw,
        quiz() {
          if (Math.random() < .5) { const f = TT.rint(50, 90), d = TT.rint(5, f - 5), a = cl.rf(d, f).toFixed(2); return { q: `A spot moved ${d} mm and the solvent front moved ${f} mm from the baseline. What is the Rf value?`, a, opts: [a, cl.rf(Math.max(1, d - 7), f).toFixed(2), (f / d).toFixed(2), cl.rf(Math.min(f, d + 9), f).toFixed(2)] }; }
          const Q = [['Why is the baseline drawn in pencil, not ink?', 'pencil does not dissolve in the solvent', ['pencil is easier to see', 'ink would stop the solvent', 'pencil is cheaper']],
            ['Why must the solvent level be below the baseline?', 'otherwise the spots dissolve into the solvent in the beaker', ['so the paper stays dry', 'to make the solvent move faster', 'so the spots do not move']],
            ['A substance gives a single spot in several solvents. What does this show?', 'it is pure', ['it is a mixture', 'it is insoluble', 'it is a dye']]];
          const [q, a, w] = TT.pick(Q); return { q, a, opts: [a, ...w] };
        },
      };
    },
  };

  TT.tools.chemlab = {
    name: 'Chemistry lab', subject: 'Chemistry', level: 'Sec 1–4',
    blurb: 'Do practical experiments on a virtual bench: gas tests, cation and anion tests, titration, making salts, rates and chromatography, with observations, results tables and unknowns to identify.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      DOTS = Array.from({ length: 46 }, () => [Math.random(), Math.random(), (1.4 + Math.random() * 1.4).toFixed(1)]);
      const groups = [...new Set(Object.values(P).map(p => p.grp))];
      el.innerHTML = `<style>
        .cl-wrap .chip{min-height:44px}.cl-wrap button{min-height:44px}
        .cl-pick{display:flex;flex-wrap:wrap;gap:10px 18px;margin-bottom:10px}.cl-pick>div{display:flex;flex-direction:column;gap:4px}
        .cl-pick b{font-size:12px;text-transform:uppercase;letter-spacing:.05em;opacity:.7}
        .cl-svg{width:100%;display:block;background:#fff;border:2px solid var(--line);border-radius:16px}
        .cl-svg text{font:700 12px Nunito,sans-serif;fill:#14161f;text-anchor:middle}
        .cl-obs{min-height:3.2em;margin:8px 0;padding:8px 12px;border-left:6px solid var(--blue);background:var(--soft);border-radius:8px;font-weight:700}
        .cl-obs.cl-new{border-left-color:var(--ok)}.cl-obs.cl-err{border-left-color:var(--bad)}
        .cl-tab table{border-collapse:collapse;width:100%;font-size:14px}.cl-tab th,.cl-tab td{border:1px solid var(--line);padding:6px 8px;text-align:left;vertical-align:top}
        .cl-ams ol{margin:.3em 0 .3em 1.2em;padding:0}.cl-wrap summary{cursor:pointer;font-weight:800;min-height:44px;display:flex;align-items:center}
        .cl-col{display:flex;flex-direction:column;gap:6px}.cl-wrap input.mono{width:7em}
        .cl-erow{display:flex;flex-wrap:wrap;align-items:center;gap:0 12px;border-bottom:1px solid var(--line)}
        .cl-erow label,.cl-wrap select{min-height:44px;display:flex;align-items:center;gap:8px}.cl-erow input[type=checkbox]{width:22px;height:22px}
        .cl-badge{font-weight:800;border-left:6px solid var(--sun);padding:6px 10px}
      </style>
      <div class="cl-wrap">
        <div class="cl-pick" id="cl-pick">${groups.map(g => `<div><b>${g}</b><div class="chips">${Object.entries(P).filter(([, p]) => p.grp === g).map(([k, p]) => `<button class="chip" data-p="${k}">${p.name}</button>`).join('')}</div></div>`).join('')}</div>
        <div class="split">
          <div><svg class="cl-svg" id="cl-pic" viewBox="0 0 520 420" role="img"><defs>
            <linearGradient id="cl-glass" x1="0" x2="1"><stop offset="0" stop-color="#d3e0ee" stop-opacity=".95"/><stop offset=".3" stop-color="#fff" stop-opacity=".2"/><stop offset=".8" stop-color="#eef3f9" stop-opacity=".35"/><stop offset="1" stop-color="#c5d4e5" stop-opacity=".95"/></linearGradient>
            <linearGradient id="cl-sheen" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>
            <linearGradient id="cl-metal" x1="0" x2="1"><stop offset="0" stop-color="#868e96"/><stop offset=".5" stop-color="#f1f3f5"/><stop offset="1" stop-color="#868e96"/></linearGradient>
            <linearGradient id="cl-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9c891"/><stop offset="1" stop-color="#b88a4e"/></linearGradient>
            <radialGradient id="cl-rubber" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#ff8a5c"/><stop offset="1" stop-color="#a63c12"/></radialGradient>
            <radialGradient id="cl-bflame" cx=".5" cy=".9" r=".9"><stop offset="0" stop-color="#e7f5ff"/><stop offset=".45" stop-color="#4dabf7"/><stop offset="1" stop-color="#1864ab" stop-opacity="0"/></radialGradient>
            <radialGradient id="cl-yflame" cx=".5" cy=".85" r=".85"><stop offset="0" stop-color="#fff9db"/><stop offset=".35" stop-color="#ffd43b"/><stop offset=".75" stop-color="#f76707" stop-opacity=".8"/><stop offset="1" stop-color="#f76707" stop-opacity="0"/></radialGradient>
            <radialGradient id="cl-ember"><stop offset="0" stop-color="#fff3bf"/><stop offset=".35" stop-color="#ff922b"/><stop offset="1" stop-color="#e8590c" stop-opacity="0"/></radialGradient>
            <filter id="cl-blur"><feGaussianBlur stdDeviation="3"/></filter><filter id="cl-soft"><feGaussianBlur stdDeviation="1.6"/></filter>
          </defs><g id="cl-g"></g></svg>
          <p class="cl-obs" id="cl-obs" aria-live="polite"></p><p class="note cl-badge" id="cl-badge" hidden>Errors may be switched on — can you spot them?</p></div>
          <div class="panel">
            <h3 id="cl-title" style="margin:0 0 6px"></h3>
            <details class="card cl-ams" id="cl-amsw"><summary>Aim, method &amp; safety</summary><div id="cl-ams"></div></details>
            <details class="card tt-teacher" id="cl-errw"><summary>Set errors (teacher)</summary><p class="note">Switch on mistakes for students to find. Changing them restarts the practical; students only see a badge saying errors may be on.</p><div id="cl-err"></div></details>
            <div id="cl-ctl" class="cl-ctl"></div>
            <div class="scroll cl-tab" id="cl-tab" style="margin-top:8px"></div>
            <div class="card"><b>Challenge</b><p id="cl-q">Press New question.</p><div class="row" id="cl-o"></div><div class="row"><button class="pri" id="cl-new">New question</button>${TT.levelSel('cl')}</div><p id="cl-r" aria-live="polite"></p></div>
            <div class="card"><b>Spot the error</b><p>A mistake is switched on in secret. Do the practical, look at the results and work out what went wrong.</p><div id="cl-sx"></div><button class="pri" id="cl-sgo">New spot the error</button></div>
            <p class="note">For the solubility, reactivity and ion-test rules on one page, see Chemistry rules.</p>
          </div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id);
      // One animation loop per mount: tweens, bubble emitters and an optional live step.
      let tw = [], em = [], bub = [], live = null, raf = 0, last = 0, cur = null, curK = null, hid = null;
      const errs = {}; // teacher's errors per practical: { practical: { id: size } }
      const api = {
        $, still, busy: false, ctl: $('cl-ctl'), tab: $('cl-tab'),
        obs: (t, fresh, err) => { $('cl-obs').textContent = t; $('cl-obs').className = 'cl-obs' + (err ? ' cl-err' : fresh ? ' cl-new' : ''); },
        draw: () => { if (cur) $('cl-g').innerHTML = cur.draw() + bub.map(b => `<circle cx="${b.x.toFixed(1)}" cy="${b.y.toFixed(1)}" r="${b.r.toFixed(1)}" fill="#fff" fill-opacity=".7" stroke="#74a7e6" stroke-width="1"/>`).join(''); },
        tween: (ms, f) => new Promise(res => { if (still) { f(1); api.draw(); res(); return; } tw.push({ ms, f, res }); kick(); }),
        fizz: (x, yb, yt, w, secs) => { if (still) return; em.push({ x, yb, yt, w, left: secs, acc: 0 }); kick(); },
        live: f => { live = f; kick(); },
      };
      const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
      const loop0 = ts => {
        raf = 0; if (!el.isConnected) return;
        const dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
        const fin = [];
        tw = tw.filter(a => { a.t0 ??= ts; const t = Math.min(1, (ts - a.t0) / a.ms); a.f(t); if (t >= 1) { fin.push(a); return false; } return true; });
        em = em.filter(e => (e.left -= dt) > 0);
        for (const e of em) for (e.acc += dt * 14; e.acc >= 1; e.acc--) bub.push({ x: e.x + (Math.random() - .5) * e.w, y: e.yb, top: e.yt, r: 1.5 + Math.random() * 2.5 });
        bub = bub.filter(b => (b.y -= (30 + b.r * 14) * dt) > b.top);
        if (live && !live(dt)) live = null;
        api.draw();
        fin.forEach(a => a.res());
        if (tw.length || em.length || bub.length || live) kick(); else last = 0;
      };
      const loop = TT.frame(loop0);
      // Teacher panel: a toggle (and size) per error, then what each does. Any change restarts the practical.
      const errPanel = k => {
        const T = cl.errorTypes[k], on = errs[k] || {}, box = $('cl-err');
        box.innerHTML = T.list.map(x => `<div class="cl-erow"><label><input type="checkbox" data-e="${x.id}"${has(on, x.id) ? ' checked' : ''}> ${x.name}</label>${x.sizes ? `<label>Size <select data-s="${x.id}">${x.sizes.map((v, i) => `<option value="${v}"${(on[x.id] ?? x.sizes[1]) === v ? ' selected' : ''}>${['small', 'medium', 'large'][i]}: ${v} ${x.unit}</option>`).join('')}</select></label>` : ''}</div>`).join('')
          + `<div class="row"><button id="cl-eoff">Switch all off</button></div><details class="note"><summary>What these errors do</summary><p>Effect on ${T.result}:</p><ul>${T.list.map(x => `<li><b>${x.name}</b>: ${T.dirs[x.dir]}. ${x.effect} <i>Avoid:</i> ${x.avoid}</li>`).join('')}</ul></details>`;
        const set = o => { errs[k] = o; hid = null; open(k); };
        box.querySelectorAll('input,select').forEach(c => c.onchange = () => {
          const o = {}; box.querySelectorAll('[data-e]').forEach(b => { if (b.checked) { const sz = box.querySelector(`[data-s="${b.dataset.e}"]`); o[b.dataset.e] = sz ? +sz.value : true; } }); set(o);
        });
        $('cl-eoff').onclick = () => set({});
      };
      // Spot the error: the hidden error is switched on (instead of the teacher's) until answered away or stopped.
      const spotCard = () => {
        const h = hid && hid.k === curK ? hid : null, box = $('cl-sx');
        box.innerHTML = h ? `<p><b>Clue:</b> ${h.clue}</p><p style="font-weight:800">Which mistake explains the results?</p><div class="cl-col" id="cl-se">${h.opts.map((o, i) => `<button data-i="${i}" aria-pressed="false" style="text-align:left">${o}</button>`).join('')}</div>
          <p style="font-weight:800">Effect on ${cl.errorTypes[curK].result}?</p><div class="cl-col" id="cl-sd">${h.dirOpts.map((o, i) => `<button data-i="${i}" aria-pressed="false" style="text-align:left">${o}</button>`).join('')}</div>
          <div class="row"><button class="pri" id="cl-sck">Check</button><button id="cl-soff">Stop (switch the mistake off)</button></div><p id="cl-sr" aria-live="polite"></p>
          <details class="note tt-teacher"><summary>Answer (teacher)</summary>${h.a}: ${h.dirA}.</details>` : '';
        if (!h) return;
        const ch = { e: null, d: null };
        [['cl-se', 'e'], ['cl-sd', 'd']].forEach(([id, f]) => $(id).querySelectorAll('button').forEach(b => b.onclick = () => { ch[f] = +b.dataset.i; $(id).querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); }));
        $('cl-sck').onclick = () => {
          const r = $('cl-sr'); if (ch.e == null || ch.d == null) { r.className = 'bad'; r.textContent = 'Choose a mistake and its effect.'; return; }
          const okE = h.opts[ch.e] === h.a, okD = h.dirOpts[ch.d] === h.dirA;
          r.className = okE && okD ? 'ok' : 'bad';
          r.textContent = (okE && okD ? 'Correct! ' : okE ? `Right mistake, but the effect is: ${h.dirA}. ` : `No: the mistake was "${h.a}" (${h.dirA}). `) + h.why;
        };
        $('cl-soff').onclick = () => { hid = null; open(curK); };
      };
      const open = k => {
        if (hid && hid.k !== k) hid = null;
        curK = k; api.err = hid ? { [hid.id]: hid.size } : errs[k] || {};
        $('cl-badge').hidden = !Object.keys(api.err).length; errPanel(k); spotCard();
        const p = P[k]; tw = []; em = []; bub = []; live = null; api.busy = false;
        el.querySelectorAll('#cl-pick .chip').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.p === k)));
        $('cl-title').textContent = p.name; $('cl-pic').setAttribute('aria-label', `Lab bench: ${p.name}`);
        $('cl-ams').innerHTML = `<p><b>Aim:</b> ${p.aim}</p><b>Method</b><ol>${p.method.map(m => `<li>${m}</li>`).join('')}</ol><p class="note"><b>Safety:</b> ${p.safety}</p>`;
        $('cl-tab').innerHTML = ''; $('cl-q').textContent = 'Press New question.'; $('cl-o').innerHTML = ''; $('cl-r').textContent = '';
        cur = null; api.obs(''); cur = p.start(api); api.draw();
      };
      el.querySelectorAll('#cl-pick .chip').forEach(b => b.onclick = () => open(b.dataset.p));
      $('cl-sgo').onclick = () => { hid = { k: curK, ...cl.spotChallenge(curK) }; open(curK); };
      $('cl-new').onclick = () => {
        const lv = TT.level('cl'), q = lv === 2 ? cur.quiz() : cl.makeQ(curK, lv), opts = TT.shuffle([...new Set([q.a, ...TT.shuffle(q.opts.filter(o => o !== q.a))])].slice(0, 4));
        $('cl-q').textContent = q.q; $('cl-r').textContent = '';
        $('cl-o').innerHTML = TT.shuffle(opts).map(o => `<button data-o="${TT.esc(o)}" style="text-align:left">${TT.esc(o)}</button>`).join('');
        $('cl-o').querySelectorAll('button').forEach(b => b.onclick = () => { const ok = b.dataset.o === q.a; $('cl-r').className = ok ? 'ok' : 'bad'; $('cl-r').textContent = (ok ? 'Correct!' : `No: ${q.a}.`) + (q.why ? ' ' + q.why : ''); });
      };
      open('gas');
    },
  };
  TT.cl.practicals = P;

  // Printable worksheet question (worksheet.js): multiple choice from a random practical.
  TT.qmakers.chemlab = { make: lv => { const c = TT.cl.makeQ(TT.pick(['gas', 'cation', 'anion', 'titration', 'salt', 'precip', 'rate', 'chroma']), lv); return { q: c.q, a: String(c.a), choices: TT.shuffle([...new Set(c.opts.map(String))]) }; } };
})(globalThis.TT = globalThis.TT || {});
