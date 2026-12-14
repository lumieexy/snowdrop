(TT => {
  // Formula sheets. Each card: [name, formula, what the letters mean, example]. Values follow the lessons (g = 10 N/kg).
  const SHEETS = [
    { key: 'pm', label: 'Primary Maths', subj: 'Maths', items: [
      ['Area of a rectangle', 'Area = length × width', 'Count squares inside the shape', 'A 6 cm by 4 cm rectangle: 6 × 4 = 24 cm²'],
      ['Area of a square', 'Area = side × side', 'Each side is the same length', 'Side 5 cm: 5 × 5 = 25 cm²'],
      ['Area of a triangle', 'Area = ½ × base × height', 'Height is straight up from the base', 'Base 8 cm, height 3 cm: ½ × 8 × 3 = 12 cm²'],
      ['Area of a parallelogram', 'Area = base × height', 'Height is straight across, not the slanted side', 'Base 10 cm, height 4 cm: 40 cm²'],
      ['Area of a trapezium', 'Area = ½ × (a + b) × height', 'a and b are the two parallel sides', 'a = 5, b = 9, height 4: ½ × 14 × 4 = 28 cm²'],
      ['Perimeter of a rectangle', 'Perimeter = 2 × (length + width)', 'Add all four sides', '7 cm by 3 cm: 2 × 10 = 20 cm'],
      ['Volume of a cuboid', 'Volume = length × width × height', 'Count the unit cubes that fill it', '4 × 3 × 2 = 24 cm³'],
      ['Volume of a cube', 'Volume = side × side × side', 'All sides are equal', 'Side 3 cm: 27 cm³'],
      ['Circumference of a circle', 'Circumference = π × d', 'd is the diameter; π ≈ 3.14 or 22/7', 'd = 10 cm: 3.14 × 10 = 31.4 cm'],
      ['Area of a circle', 'Area = π × r × r', 'r is the radius (half the diameter)', 'r = 7 cm: 22/7 × 7 × 7 = 154 cm²'],
      ['Average', 'Average = total ÷ number of items', 'Share the total equally', 'Scores 4, 6, 8: (4 + 6 + 8) ÷ 3 = 6'],
      ['Percentage', 'Percentage = (part ÷ whole) × 100%', 'Compare the part with the whole', '12 out of 40: 12 ÷ 40 × 100 = 30%'],
      ['Percentage of a quantity', 'Amount = (percentage ÷ 100) × quantity', 'Turn the percentage into a fraction of 100', '20% of $50: 0.2 × 50 = $10'],
      ['Percentage change', 'Change % = (change ÷ original) × 100%', 'Change = new − original (ignore the sign for the size)', 'From 40 to 50: 10 ÷ 40 × 100 = 25% increase'],
      ['Fraction of a quantity', 'Part = (numerator ÷ denominator) × quantity', 'Divide into equal parts, then take the number asked', '3/4 of 20: 20 ÷ 4 × 3 = 15'],
      ['Ratio (unit method)', 'One unit = total ÷ total units', 'Each share is a number of units', 'Share 60 in 2 : 3: 60 ÷ 5 = 12; shares 24 and 36'],
      ['Angles on a straight line', 'Angles add up to 180°', 'Use for a missing angle on a line', '70° and x on a line: x = 110°'],
      ['Angles at a point', 'Angles add up to 360°', 'Use for a full turn around one point', 'Three angles 120°, 100°, x: x = 140°'],
      ['Angles in a triangle', 'Angles add up to 180°', 'Use for a missing angle in any triangle', '50° and 60°: third angle 70°'],
      ['Units of length', '1 m = 100 cm, 1 km = 1000 m', 'Multiply to go to a smaller unit', '2.5 m = 250 cm'],
      ['Units of mass and volume', '1 kg = 1000 g, 1 ℓ = 1000 mℓ', 'Multiply to go to a smaller unit', '3 ℓ = 3000 mℓ'],
      ['Money', 'Total cost = price × quantity', 'Use cents or dollars consistently', '4 pens at $1.25: $5.00'],
    ]},
    { key: 'sm', label: 'Secondary Maths', subj: 'Maths', items: [
      ['Pythagoras', 'a² + b² = c²', 'c is the longest side (the hypotenuse)', 'Legs 3 and 4: c = 5'],
      ['Trigonometry (right angle)', 'sin θ = opp ÷ hyp, cos θ = adj ÷ hyp, tan θ = opp ÷ adj', 'SOH CAH TOA', 'Hyp 10, angle 30°: opp = 10 sin 30° = 5'],
      ['Sine rule', 'a ÷ sin A = b ÷ sin B = c ÷ sin C', 'Use with an angle and its opposite side', 'Find a side when two angles are known'],
      ['Cosine rule', 'a² = b² + c² − 2bc cos A', 'Use when two sides and the angle between them are known', 'Find the third side'],
      ['Area of a triangle', 'Area = ½ × a × b × sin C', 'C is the angle between sides a and b', 'a = 6, b = 8, C = 30°: area = 12 units²'],
      ['Quadratic formula', 'x = (−b ± √(b² − 4ac)) ÷ 2a', 'For ax² + bx + c = 0', 'x² − 5x + 6 = 0: x = 2 or 3'],
      ['Gradient', 'm = (y₂ − y₁) ÷ (x₂ − x₁)', 'Rise over run between two points', '(1, 2) to (3, 8): m = 3'],
      ['Straight line', 'y = mx + c', 'm is the gradient, c is the y-intercept', 'y = 2x + 1 crosses y-axis at 1'],
      ['Distance between two points', 'd = √((x₂ − x₁)² + (y₂ − y₁)²)', 'Pythagoras on the coordinates', '(0, 0) to (3, 4): d = 5'],
      ['Midpoint', 'M = ((x₁ + x₂) ÷ 2, (y₁ + y₂) ÷ 2)', 'Average of the x and y coordinates', '(1, 2) and (5, 8): (3, 5)'],
      ['Simple interest', 'I = P × r × t ÷ 100', 'P principal, r % per year, t years', '$1000 at 3% for 2 years: $60'],
      ['Compound interest', 'A = P(1 + r ÷ 100)ⁿ', 'A amount, n number of periods', '$1000 at 2% for 3 years: $1061.21'],
      ['Arc length', 'Arc = (θ ÷ 360) × 2πr', 'θ is the angle at the centre', 'θ = 90°, r = 4 cm: 2π cm'],
      ['Sector area', 'Area = (θ ÷ 360) × πr²', 'θ is the angle at the centre', 'θ = 90°, r = 4 cm: 4π cm²'],
      ['Volume of a cylinder', 'V = πr²h', 'r radius, h height', 'r = 3, h = 10: 90π cm³'],
      ['Volume of a cone', 'V = ⅓πr²h', 'Cone is one third of a cylinder with the same base and height', 'r = 3, h = 4: 12π cm³'],
      ['Volume of a sphere', 'V = ⁴⁄₃πr³', 'r is the radius', 'r = 3: 36π cm³'],
      ['Sum of interior angles', 'Sum = (n − 2) × 180°', 'n is the number of sides', 'Hexagon (n = 6): 720°'],
      ['Mean', 'Mean = Σx ÷ n', 'Σx is the sum of all values, n is the count', 'Values 2, 4, 9: mean = 5'],
      ['Average speed', 'Average speed = total distance ÷ total time', 'Do not average the two speeds', '100 km in 2 h, then 60 km in 1 h: 160 ÷ 3 ≈ 53.3 km/h'],
      ['Index laws', 'aᵐ × aⁿ = aᵐ⁺ⁿ, aᵐ ÷ aⁿ = aᵐ⁻ⁿ, a⁰ = 1', 'Same base, add or subtract the powers', '2³ × 2² = 2⁵ = 32'],
      ['Differentiation', 'd/dx (xⁿ) = nxⁿ⁻¹', 'Bring the power down, reduce it by 1', 'x³ → 3x²'],
      ['Integration', '∫xⁿ dx = xⁿ⁺¹ ÷ (n + 1) + c (n ≠ −1)', 'Add 1 to the power, divide by the new power', '∫x² dx = x³ ÷ 3 + c'],
      ['Trig identity', 'sin²θ + cos²θ = 1, tan θ = sin θ ÷ cos θ', 'Use to simplify and prove', 'sin θ = 0.6 → cos θ = 0.8 (acute)'],
    ]},
    { key: 'ph', label: 'Physics', subj: 'Science', items: [
      ['Weight', 'W = mg', 'g = 10 N/kg in the lessons', '2 kg: W = 20 N'],
      ['Resultant force', 'F = ma', 'F in N, m in kg, a in m/s²', '5 kg, 2 m/s²: F = 10 N'],
      ['Equations of motion', 'v = u + at, s = ut + ½at², v² = u² + 2as', 'u start speed, v final speed, a acceleration', 'u = 0, a = 2, t = 5: v = 10 m/s'],
      ['Speed', 'Speed = distance ÷ time', 'Speed in m/s when distance is in m and time in s', '100 m in 20 s: 5 m/s'],
      ['Density', 'ρ = m ÷ V', 'ρ in g/cm³ or kg/m³', '50 g in 10 cm³: 5 g/cm³'],
      ['Pressure', 'P = F ÷ A', 'Pa = N/m²; a smaller area gives more pressure', '40 N on 0.5 m²: 80 Pa'],
      ['Pressure in a liquid', 'p = h × ρ × g', 'h is the depth in metres', '2 m deep, ρ = 1000 kg/m³: 20 000 Pa'],
      ['Moment (turning effect)', 'Moment = F × d', 'd is the distance from the pivot, perpendicular to F', '20 N at 0.5 m: 10 N m'],
      ['Work done', 'W = F × s', 'Force in the direction of motion', '20 N over 5 m: 100 J'],
      ['Power', 'P = W ÷ t', 'P in watts (W), W in joules, t in seconds', '100 J in 4 s: 25 W'],
      ['Efficiency', 'Efficiency = (useful output ÷ total input) × 100%', 'Useful output is never more than the input', '40 J useful from 100 J: 40%'],
      ['Gravitational potential energy', 'Ep = mgh', 'h is the height gained', '2 kg lifted 3 m: 60 J'],
      ['Kinetic energy', 'Ek = ½mv²', 'v is the speed', '2 kg at 3 m/s: 9 J'],
      ['Ohm’s law', 'V = I × R', 'V volts, I amps, R ohms', '2 A through 5 Ω: 10 V'],
      ['Electrical power', 'P = V × I = I² × R', 'Use either form', '12 V, 2 A: 24 W'],
      ['Energy used by an appliance', 'E = P × t', 'Energy in kWh = power (kW) × time (h)', '1 kW for 3 h: 3 kWh'],
      ['Series resistors', 'R = R₁ + R₂', 'Resistances add up', '3 Ω and 6 Ω: 9 Ω'],
      ['Parallel resistors', '1 ÷ R = 1 ÷ R₁ + 1 ÷ R₂', 'Total is less than the smallest resistor', '6 Ω and 6 Ω: 3 Ω'],
      ['Wave speed', 'v = f × λ', 'v m/s, f Hz, λ m', 'f = 5 Hz, λ = 2 m: v = 10 m/s'],
      ['Period', 'T = 1 ÷ f', 'T in seconds, f in hertz', 'f = 4 Hz: T = 0.25 s'],
      ['Refractive index', 'n = sin i ÷ sin r', 'i angle in air, r angle in glass', 'Use with Snell’s law'],
      ['Lens equation', '1 ÷ f = 1 ÷ u + 1 ÷ v; magnification m = v ÷ u', 'u object distance, v image distance', 'f = 10 cm, u = 30 cm: v = 15 cm'],
      ['Heat energy', 'Q = m × c × Δθ', 'c specific heat capacity (water 4200 J/(kg °C))', '1 kg water warmed by 10 °C: 42 000 J'],
      ['Latent heat', 'Q = m × L', 'L latent heat of fusion or vaporisation', '2 kg, L = 3.3 × 10⁵: 6.6 × 10⁵ J'],
      ['Magnetic force on a wire', 'F = B × I × L', 'Fleming’s left-hand rule gives direction', 'B = 0.5 T, I = 2 A, L = 0.1 m: 0.1 N'],
      ['Transformer', 'Vₚ ÷ Vₛ = Nₚ ÷ Nₛ', 'p primary, s secondary', '240 V to 12 V with 2000 turns: 100 turns'],
    ]},
    { key: 'ch', label: 'Chemistry', subj: 'Science', items: [
      ['Number of moles', 'n = m ÷ M', 'M is the molar mass (relative formula mass in g/mol)', '18 g of H₂O (M = 18): 1 mol'],
      ['Concentration', 'c = n ÷ V', 'c in mol/dm³, V in dm³ (cm³ ÷ 1000)', '0.5 mol in 2 dm³: 0.25 mol/dm³'],
      ['Gas volume at r.t.p.', 'Volume (dm³) = moles × 24', '1 mol of any gas occupies 24 dm³ at r.t.p.', '0.5 mol: 12 dm³'],
      ['Percentage yield', '(actual ÷ theoretical) × 100%', 'Theoretical comes from the balanced equation', '8 g from 10 g expected: 80%'],
      ['Percentage purity', '(mass of pure ÷ mass of sample) × 100%', 'Impure sample mass includes impurities', '9 g pure from 10 g: 90%'],
      ['Relative formula mass', 'Mr = sum of the Ar values', 'Use the Periodic Table values', 'CO₂: 12 + 2 × 16 = 44'],
      ['Mass from moles', 'm = n × M', 'Opposite of n = m ÷ M', '2 mol CO₂ (M = 44): 88 g'],
      ['Energy change', 'ΔH = (bonds broken) − (bonds formed)', 'Positive means energy taken in (endothermic)', 'Use bond energies from the data sheet'],
      ['Rate of reaction', 'Rate = amount of product ÷ time', 'Or change in concentration ÷ time', '40 cm³ in 20 s: 2 cm³/s'],
      ['Ratio of moles in an equation', 'Use the coefficients', 'Moles of A : moles of B = coefficient of A : coefficient of B', '2H₂ + O₂ → 2H₂O: 2 mol H₂ gives 2 mol H₂O'],
      ['Avogadro constant', '1 mol = 6.02 × 10²³ particles', 'Number of particles = moles × 6.02 × 10²³', '0.5 mol: 3.01 × 10²³ particles'],
    ]},
    { key: 'bio', label: 'Biology', subj: 'Science', items: [
      ['Magnification', 'Magnification = image size ÷ actual size', 'Use the same units for both', 'Image 5 mm, actual 0.5 mm: ×10'],
      ['Actual size', 'Actual size = image size ÷ magnification', 'Convert mm to µm (× 1000) when needed', 'Image 6 mm at ×100: 0.06 mm'],
      ['Percentage change', '(change ÷ original) × 100%', 'Mass change in osmosis, for example', '2 g to 3 g: +50%'],
      ['Photosynthesis', 'carbon dioxide + water → glucose + oxygen (light, chlorophyll)', 'Word equation', ''],
      ['Aerobic respiration', 'glucose + oxygen → carbon dioxide + water (+ energy)', 'Word equation', ''],
      ['Surface area to volume', 'Ratio = surface area ÷ volume', 'Smaller cells have a larger ratio', 'A cube of side 1 vs 2: ratios 6 and 3'],
    ]},
  ];

  TT.formulaSheets = SHEETS;

  // ---- Challenge on the open sheet: lvl 1 Easy (put in small numbers), 2 Medium (bigger or decimal numbers),
  // 3 Hard (rearrange, convert units, or join two formulas). { q, ans, why, hint, kind, p }
  // Product formulas: [name, [P, unit], [A, unit], [B, unit], k] meaning P = k × A × B.
  const PROD = {
    pm: [['Area of a rectangle = length × width', ['area', 'cm²'], ['length', 'cm'], ['width', 'cm'], 1], ['Area of a triangle = ½ × base × height', ['area', 'cm²'], ['base', 'cm'], ['height', 'cm'], .5], ['Distance = speed × time', ['distance', 'km'], ['speed', 'km/h'], ['time', 'h'], 1]],
    sm: [['Area of a parallelogram = base × height', ['area', 'cm²'], ['base', 'cm'], ['height', 'cm'], 1], ['Distance = speed × time', ['distance', 'm'], ['speed', 'm/s'], ['time', 's'], 1], ['Area of a triangle = ½ × base × height', ['area', 'cm²'], ['base', 'cm'], ['height', 'cm'], .5]],
    ph: [['V = I × R', ['voltage V', 'V'], ['current I', 'A'], ['resistance R', 'Ω'], 1], ['F = m × a', ['force F', 'N'], ['mass m', 'kg'], ['acceleration a', 'm/s²'], 1], ['P = V × I', ['power P', 'W'], ['voltage V', 'V'], ['current I', 'A'], 1]],
    ch: [['mass = moles × Mr', ['mass', 'g'], ['amount', 'mol'], ['Mr', 'g/mol'], 1], ['moles = concentration × volume', ['amount', 'mol'], ['concentration', 'mol/dm³'], ['volume', 'dm³'], 1]],
    bio: [['image size = magnification × actual size', ['image size', 'mm'], ['magnification', '×'], ['actual size', 'mm'], 1]]
  };
  const r6 = v => +v.toFixed(6), u = x => x[1] === '×' ? '' : ' ' + x[1], val = (x, v) => x[1] === '×' ? `×${v}` : `${v}${u(x)}`;
  const dec = (lo, hi) => TT.rint(lo * 10, hi * 10) / 10;
  TT.formulaQ = {
    sheets: Object.keys(PROD),
    make(sheet, lvl) {
      const F = PROD[sheet] || PROD.pm;
      if (lvl !== 3) {
        const [nm, P, A, B, k] = TT.pick(F), a = lvl === 1 ? TT.rint(2, 9) : TT.pick([dec(1, 20), TT.rint(11, 60)]), b = lvl === 1 ? (k === .5 ? 2 * TT.rint(1, 5) : TT.rint(2, 9)) : dec(1, 15), ans = r6(k * a * b);
        return { kind: 'sub', p: { k, a, b }, q: `Use ${nm}. Find the ${P[0]} when the ${A[0]} is ${val(A, a)} and the ${B[0]} is ${val(B, b)}.${lvl === 1 ? '' : ' (Give 2 d.p. if needed.)'}`, ans,
          why: `${k === .5 ? '½ × ' : ''}${a} × ${b} = ${ans}${u(P)}.`, hint: 'Write the formula, put each number in place of its letter, then work it out.' };
      }
      const kind = TT.pick(['rearrange', 'rearrange', 'special']);
      if (kind === 'rearrange') {
        const [nm, P, A, B, k] = TT.pick(F), a = dec(1, 12), b = TT.pick([dec(1, 9), TT.rint(2, 40)]), pv = r6(k * a * b), findA = Math.random() < .5;
        const [want, other, ov, ans] = findA ? [A, B, b, a] : [B, A, a, b];
        return { kind, p: { k, P: pv, other: ov }, q: `Use ${nm}. The ${P[0]} is ${val(P, pv)} and the ${other[0]} is ${val(other, ov)}. Find the ${want[0]}${u(want) ? ' in' + u(want) : ''}. (Give 2 d.p. if needed.)`, ans,
          why: `Rearrange: ${want[0]} = ${P[0]} ÷ (${k === .5 ? '½ × ' : ''}${other[0]}) = ${pv} ÷ ${k === .5 ? `(½ × ${ov})` : ov} = ${ans}${u(want)}.`, hint: `Make the ${want[0]} the subject: divide the ${P[0]} by everything else it is multiplied by.` };
      }
      const S = {
        pm() { const r = 7 * TT.rint(1, 4), A = r6(22 / 7 * r * r);
          return { kind: 'circle', p: { A }, q: `A circle has an area of ${A} cm². Using π = 22/7, find its radius in cm.`, ans: r, why: `r × r = ${A} ÷ 22/7 = ${r * r}, so r = ${r} cm.`, hint: 'Area = π × r × r. Divide the area by π, then find the number that times itself gives that.' }; },
        sm() { const [x, y, z] = TT.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15]]), m = TT.rint(1, 3);
          return { kind: 'pythag', p: { c: z * m, a: y * m }, q: `A right-angled triangle has a hypotenuse of ${z * m} cm and one shorter side of ${y * m} cm. Find the other side in cm.`, ans: x * m, why: `√(${z * m}² − ${y * m}²) = √${(z * z - y * y) * m * m} = ${x * m} cm.`, hint: 'a² + b² = c², so the shorter side is √(c² − b²).' }; },
        ph() { const I = dec(0.5, 5), R = TT.rint(2, 30), P = r6(I * I * R);
          return { kind: 'chain', p: { I, R }, q: `A current of ${I} A flows through a ${R} Ω resistor. Using V = IR and P = VI, find the power in W. (Give 2 d.p. if needed.)`, ans: P, why: `V = ${I} × ${R} = ${r6(I * R)} V, then P = ${r6(I * R)} × ${I} = ${P} W.`, hint: 'Find the voltage first with V = IR, then use P = VI.' }; },
        ch() { const c = TT.pick([0.1, 0.2, 0.5, 1, 2]), V = TT.pick([20, 50, 100, 150, 200, 250]), n = r6(c * V / 1000);
          return { kind: 'units', p: { c, V }, tol: 0.0005, q: `How many moles are in ${V} cm³ of a ${c} mol/dm³ solution? (Give your answer to 3 d.p.)`, ans: n, why: `${V} cm³ = ${V / 1000} dm³, so n = ${c} × ${V / 1000} = ${n} mol.`, hint: 'Change cm³ to dm³ first (÷ 1000), then moles = concentration × volume.' }; },
        bio() { const act = TT.pick([20, 25, 40, 50, 80, 100, 200]), M = TT.pick([50, 100, 200, 400, 500]), img = act * M / 1000;
          return { kind: 'micro', p: { act, M }, q: `A cell is ${act} µm across. It is viewed at ×${M}. How big is the image, in mm?`, ans: r6(img), why: `${act} µm × ${M} = ${act * M} µm = ${r6(img)} mm (1 mm = 1000 µm).`, hint: 'Image size = magnification × actual size, then change µm to mm (÷ 1000).' }; }
      };
      return (S[sheet] || S.pm)();
    },
    // Numbers within 0.005 (or q.tol), so answers rounded as asked pass; a trailing unit is ignored.
    isRight: (ch, s) => { s = String(s).trim().replace(/[a-zµΩ²³/]+$/i, '').trim(); return s !== '' && Number.isFinite(+s) && Math.abs(+s - ch.ans) <= (ch.tol || 0.005) + 1e-9; }
  };

  TT.tools.formulas = {
    name: 'Formula sheets', subject: 'Science', level: 'P1–Sec 4',
    blurb: 'Formula sheets for primary maths and secondary maths, physics, chemistry and biology, with what each letter means and a worked example.',
    mount(el) {
      let cur = 'pm', q = '';
      const esc = s => TT.esc(s);
      el.innerHTML = `
      <style>
        .fs-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}
        .fs-tabs button[aria-pressed=true]{background:var(--sun);color:#14161f}
        .fs-q{width:100%;max-width:420px;margin-bottom:12px}
        .fs-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:12px}
        .fs-card{border:2px solid var(--line);border-radius:14px;padding:12px 14px;background:var(--bg)}
        .fs-card b{font:600 18px Fredoka,sans-serif;display:block}
        .fs-f{font:700 19px/1.3 Nunito,sans-serif;margin:6px 0;color:var(--blue)}
        .fs-n{font-size:14px;margin:2px 0}.fs-e{font-size:14px;opacity:.85;margin:0}
        .fs-none{opacity:.7}
        @media print{.fs-tabs,.fs-q{display:none}.fs-card{break-inside:avoid}}
      </style>
      <p class="fs-n">Tap a sheet. The formulas here are the ones students use in class and in exams; the lessons show them in use.</p>
      <div class="fs-tabs" id="fs-tabs"></div>
      <input id="fs-q" class="fs-q" placeholder="Search, e.g. area, power, moles" aria-label="Search formulas">
      <div id="fs-out"></div>
      <div class="card" style="margin-top:14px"><b>Challenge</b> <span class="fs-n">(uses the sheet you are on)</span><p id="fs-cq">Press New challenge.</p>
        <label for="fs-a">Your answer</label><input id="fs-a" inputmode="decimal" autocomplete="off">
        <div class="row"><button class="pri" id="fs-new">New challenge</button>${TT.levelSel('fs')}<button id="fs-chk">Check</button></div>
        <p id="fs-r" aria-live="polite"></p></div>`;
      const draw = () => {
        el.querySelector('#fs-tabs').innerHTML = SHEETS.map(s => `<button aria-pressed="${s.key === cur}" data-k="${s.key}">${esc(s.label)}</button>`).join('');
        const sheet = SHEETS.find(s => s.key === cur);
        const ql = q.trim().toLowerCase();
        const items = sheet.items.filter(it => !ql || (it[0] + ' ' + it[1] + ' ' + it[2]).toLowerCase().includes(ql));
        el.querySelector('#fs-out').innerHTML = items.length ? `<div class="fs-grid">${items.map(([n, f, note, ex]) => `
          <div class="fs-card"><b>${esc(n)}</b><div class="fs-f">${esc(f)}</div><p class="fs-n">${esc(note)}</p>${ex ? `<p class="fs-e">Example: ${esc(ex)}</p>` : ''}</div>`).join('')}</div>`
          : `<p class="fs-none">No formula matches “${esc(q)}” on this sheet. Try another sheet.</p>`;
      };
      el.querySelector('#fs-tabs').onclick = e => { const b = e.target.closest('button[data-k]'); if (b) { cur = b.dataset.k; draw(); } };
      el.querySelector('#fs-q').oninput = e => { q = e.target.value; draw(); };
      let ch = null; const $ = id => el.querySelector('#' + id);
      $('fs-new').onclick = () => { ch = TT.formulaQ.make(cur, TT.level('fs')); $('fs-cq').textContent = ch.q; $('fs-a').value = ''; $('fs-r').textContent = ''; };
      $('fs-chk').onclick = () => {
        if (!ch) return; const ok = TT.formulaQ.isRight(ch, $('fs-a').value);
        $('fs-r').className = ok ? 'ok' : 'bad'; $('fs-r').textContent = ok ? 'Correct! ' + ch.why : 'Not yet. ' + ch.hint;
      };
      draw();
    }
  };
  // Printable worksheet: a challenge from any formula sheet, with the working as the answer key.
  TT.qmakers.formulas = {
    make(level) {
      const ch = TT.formulaQ.make(TT.pick(TT.formulaQ.sheets), level);
      return { q: ch.q, a: `${ch.tol ? ch.ans.toFixed(3) : +ch.ans.toFixed(2)} — ${ch.why}` };
    }
  };
})(globalThis.TT = globalThis.TT || {});
