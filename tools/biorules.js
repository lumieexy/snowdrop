(TT => {
  // ---- Pure logic (tested in checks/biorules.js) ----
  const PAIR = { A: 'T', T: 'A', C: 'G', G: 'C' };
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const ratio = pairs => {
    const nz = pairs.filter(p => p[0]);
    if (nz.length === 1) return 'all ' + nz[0][1];
    const g = nz.reduce((a, p) => gcd(a, p[0]), 0);
    return nz.map(p => p[0] / g + ' ' + p[1]).join(' : ');
  };
  const geno = g => { g = String(g).trim(); return /^[Aa]{2}$/.test(g) ? [...g].sort().join('') : null; }; // 'aA' -> 'Aa'

  TT.br = {
    PAIR,
    // Complementary strand of a DNA strand. rna = true gives the mRNA copy (A pairs with U). null if not a DNA strand.
    complement(strand, rna) {
      const s = String(strand ?? '').toUpperCase().replace(/[\s-]/g, '');
      if (!s || /[^ACGT]/.test(s)) return null;
      return [...s].map(b => rna && b === 'A' ? 'U' : PAIR[b]).join('');
    },
    // Chargaff: in double-stranded DNA, %A = %T and %C = %G.
    baseShares(pA) {
      if (typeof pA !== 'number' || !(pA >= 0 && pA <= 50)) return null;
      const c = (100 - 2 * pA) / 2;
      return { A: pA, T: pA, C: c, G: c };
    },
    saToV(side) { return side > 0 ? { sa: 6 * side * side, v: side ** 3, ratio: 6 / side } : null; },
    // a, b: solute concentrations on sides A and B. Water moves (net) towards the more concentrated side.
    osmosisDirection(a, b) {
      if (!(a >= 0 && b >= 0)) return null;
      return a < b ? 'AtoB' : a > b ? 'BtoA' : 'none';
    },
    // Energy at each trophic level, about 10% passed on each time. e0 / 10**i avoids 0.1 float drift.
    energyChain(e0, levels) {
      if (!(e0 > 0) || !Number.isInteger(levels) || levels < 1) return null;
      return Array.from({ length: levels }, (_, i) => e0 / 10 ** i);
    },
    // Monohybrid cross with complete dominance. Counts are out of 4 (expected, not guaranteed).
    crossRatios(p1, p2) {
      const a = geno(p1), b = geno(p2);
      if (!a || !b) return null;
      const kids = [];
      for (const x of a) for (const y of b) kids.push([x, y].sort().join(''));
      const n = k => kids.filter(g => g === k).length, AA = n('AA'), Aa = n('Aa'), aa = n('aa');
      return { parents: [a, b], kids, AA, Aa, aa, dominant: AA + Aa, recessive: aa,
        genotypeRatio: ratio([[AA, 'AA'], [Aa, 'Aa'], [aa, 'aa']]),
        phenotypeRatio: ratio([[AA + Aa, 'dominant'], [aa, 'recessive']]) };
    },
    // Relative rate (1 at the optimum): doubles every 10 °C below it, falls to 0 about 23 °C above it.
    enzymeRate(t, opt = 37) { return t <= opt ? 2 ** ((t - opt) / 10) : Math.max(0, 1 - ((t - opt) / 23) ** 2); }
  };

  const BC = { A: '#e4572e', T: '#2f7fd8', C: '#e8a817', G: '#2a9d5c', U: '#8e5bd6' };
  const LEVELS = [['Producer', 'grass'], ['Primary consumer', 'grasshopper'], ['Secondary consumer', 'frog'], ['Tertiary consumer', 'snake'], ['Quaternary consumer', 'eagle']];
  const LCOL = ['#2a9d5c', '#e8a817', '#e4572e', '#8e5bd6', '#2f7fd8'];
  const RULES = [['dna', 'DNA base pairing'], ['sav', 'Surface area : volume'], ['osm', 'Osmosis direction'], ['energy', 'Energy in food chains'], ['cross', 'Inheritance ratios'], ['enz', 'Enzymes & temperature']];
  const num = x => (+(+x).toPrecision(6)).toLocaleString('en-GB', { maximumFractionDigits: 4 });
  const randStrand = n => Array.from({ length: n }, () => TT.pick(['A', 'T', 'C', 'G'])).join('');

  // ---------- Challenge questions (pure, so checks can call TT.br.makeQ) ----------
  // Medium: the original questions, unchanged.
  const QS = {
    dna() {
      if (TT.rint(0, 1)) { const st = randStrand(6), rna = !!TT.rint(0, 1); return { q: `Write the ${rna ? 'mRNA' : 'complementary DNA'} strand for the DNA strand ${st}.`, ans: TT.br.complement(st, rna), kind: 'text', why: rna ? 'For mRNA: A → U, T → A, C → G, G → C. RNA has U instead of T.' : 'A pairs with T and C pairs with G.' }; }
      const b = TT.pick(['A', 'T', 'C', 'G']), p = TT.pick([15, 20, 22, 26, 30, 35, 40]), tgt = TT.pick(['A', 'T', 'C', 'G'].filter(x => x !== b));
      const sh = TT.br.baseShares('AT'.includes(b) ? p : (100 - 2 * p) / 2);
      return { q: `A sample of double-stranded DNA is ${p}% ${b}. What percentage is ${tgt}?`, ans: sh[tgt], kind: 'num',
        why: PAIR[b] === tgt ? `${b} always pairs with ${tgt}, so they are equal: ${p}%.` : `${b} pairs with ${PAIR[b]}, so ${PAIR[b]} is also ${p}%. That leaves 100 − ${2 * p} = ${100 - 2 * p}%, shared equally by the other pair: ${num(sh[tgt])}% each.` };
    },
    sav() {
      if (TT.rint(0, 1)) { const n = TT.rint(1, 6), r = TT.br.saToV(n); return { q: `A cube has sides of ${n} cm. What is its surface area : volume ratio? (Give x in x : 1.)`, ans: r.ratio, kind: 'num', why: `SA = 6 × ${n} × ${n} = ${r.sa} cm², V = ${n}³ = ${r.v} cm³, so SA : V = ${r.sa} ÷ ${r.v} = ${num(r.ratio)} : 1.` }; }
      const [a, b] = TT.shuffle([1, 2, 3, 4, 5, 6]).slice(0, 2), big = Math.max(a, b), sm = Math.min(a, b);
      return { q: `Which has the larger surface area : volume ratio: a ${a} cm cube or a ${b} cm cube?`, choices: [`${a} cm cube`, `${b} cm cube`], ans: `${sm} cm cube`, kind: 'choice', why: `The smaller cube: ${num(6 / sm)} : 1 against ${num(6 / big)} : 1. Smaller objects have a larger SA : V ratio.` };
    },
    osm() {
      if (TT.rint(0, 2)) {
        const a = TT.pick([0, 5, 10, 20, 30]), b = TT.rint(0, 3) ? TT.pick([0, 5, 10, 20, 30]) : a, d = TT.br.osmosisDirection(a, b), lab = { AtoB: 'A → B', BtoA: 'B → A', none: 'No net movement' };
        return { q: `Side A has ${a}% sugar solution and side B has ${b}% sugar solution, separated by a partially permeable membrane. Which way does water move overall?`, choices: Object.values(lab), ans: lab[d], kind: 'choice',
          why: d === 'none' ? 'Equal concentrations mean equal water potential: water crosses both ways at the same rate.' : `Water moves from higher water potential (the more dilute ${d === 'AtoB' ? 'A' : 'B'}) to lower water potential (the more concentrated ${d === 'AtoB' ? 'B' : 'A'}).` };
      }
      const c = TT.pick([['A plant cell is put into a concentrated salt solution. What happens?', 'It becomes plasmolysed', 'Water leaves by osmosis; the cell membrane pulls away from the cell wall.'],
        ['A plant cell is put into distilled water. What happens?', 'It becomes turgid', 'Water enters by osmosis; the cell wall stops the cell from bursting.'],
        ['A red blood cell is put into distilled water. What happens?', 'It bursts', 'Water enters by osmosis and an animal cell has no cell wall to stop it bursting.'],
        ['A red blood cell is put into a concentrated salt solution. What happens?', 'It becomes crenated', 'Water leaves by osmosis, so the cell shrinks and wrinkles.']]);
      return { q: c[0], choices: ['It becomes turgid', 'It becomes plasmolysed', 'It bursts', 'It becomes crenated'], ans: c[1], kind: 'choice', why: c[2] };
    },
    energy() {
      const e0 = TT.pick([10000, 20000, 25000, 50000, 80000, 150000]), i = TT.rint(1, 3), e = TT.br.energyChain(e0, i + 1);
      return { q: `In the chain grass → grasshopper → frog → snake, the grass traps ${num(e0)} kJ. About how much energy (kJ) reaches the ${LEVELS[i][1]} (the ${LEVELS[i][0].toLowerCase()})?`, ans: e[i], kind: 'num',
        why: `About 10% passes on at each step: ${e.map(num).join(' → ')} kJ. The rest is lost, mostly as heat from respiration.` };
    },
    cross() {
      const [p1, p2] = TT.pick([['Aa', 'Aa'], ['Aa', 'aa'], ['AA', 'aa'], ['AA', 'Aa'], ['aa', 'aa']]), r = TT.br.crossRatios(p1, p2);
      return { q: `Purple (A) is dominant to white (a). In the cross ${p1} × ${p2}, what percentage of offspring are expected to be white?`, ans: r.recessive * 25, kind: 'num',
        why: `Offspring genotypes: ${r.genotypeRatio}. Only aa plants are white: ${r.recessive} in 4 = ${r.recessive * 25}%.` };
    },
    enz() {
      if (TT.rint(0, 2)) { const t = TT.pick([5, 10, 15]), d = TT.pick([10, 20]), r = TT.pick([2, 3, 4, 5]); return { q: `Below its optimum, an enzyme makes ${r} cm³ of product per minute at ${t} °C. Using the rule of thumb, estimate the rate at ${t + d} °C (cm³ per minute).`, ans: r * 2 ** (d / 10), kind: 'num', why: `The rate roughly doubles for each 10 °C rise: ${d === 10 ? `${r} × 2 = ${r * 2}` : `${r} × 2 × 2 = ${r * 4}`}.` }; }
      const hot = !!TT.rint(0, 1);
      return { q: `A human enzyme is kept at ${hot ? 70 : 2} °C. What is true about it?`, choices: ['It is denatured', 'It is inactive but not denatured', 'It works at its fastest rate'], ans: hot ? 'It is denatured' : 'It is inactive but not denatured', kind: 'choice',
        why: hot ? 'Far above the optimum, the active site changes shape permanently, so the substrate no longer fits.' : 'In the cold, molecules move slowly and collide less often, but the active site keeps its shape. It works again when warmed.' };
    }
  };

  // Easy: one step, small friendly numbers.
  const EASY = {
    dna() {
      if (TT.rint(0, 1)) { const st = randStrand(4); return { q: `Write the complementary DNA strand for ${st}. (A pairs with T, C pairs with G.)`, ans: TT.br.complement(st), kind: 'text', why: 'A pairs with T and C pairs with G.' }; }
      const b = TT.pick(['A', 'T', 'C', 'G']), p = TT.pick([10, 20, 30, 40]);
      return { q: `A sample of DNA is ${p}% ${b}. ${b} pairs with ${PAIR[b]}. What percentage is ${PAIR[b]}?`, ans: p, kind: 'num', why: `${b} always pairs with ${PAIR[b]}, so there is the same amount of each: ${p}%.` };
    },
    sav() {
      const n = TT.rint(1, 5);
      return { q: `A cube has sides of ${n} cm. It has 6 square faces. What is its total surface area in cm²?`, ans: 6 * n * n, kind: 'num', why: `Each face is ${n} × ${n} = ${n * n} cm², and there are 6 faces: 6 × ${n * n} = ${6 * n * n} cm².` };
    },
    osm() {
      const [a, b] = TT.shuffle([0, 5, 10, 20, 30]).slice(0, 2), d = TT.br.osmosisDirection(a, b), lab = { AtoB: 'A → B', BtoA: 'B → A' };
      return { q: `Side A has ${a}% sugar solution and side B has ${b}% sugar solution. Water moves towards the more concentrated side. Which way does water move overall?`, choices: Object.values(lab), ans: lab[d], kind: 'choice',
        why: `The more concentrated side is ${d === 'AtoB' ? 'B' : 'A'} (${Math.max(a, b)}%), so water moves ${lab[d]}.` };
    },
    energy() {
      const e0 = TT.pick([1000, 2000, 5000, 10000, 20000]);
      return { q: `About 10% of the energy passes from one level to the next. Grass traps ${num(e0)} kJ. About how much energy (kJ) reaches the grasshopper that eats it?`, ans: e0 / 10, kind: 'num', why: `10% of ${num(e0)} = ${num(e0)} ÷ 10 = ${num(e0 / 10)} kJ.` };
    },
    cross() {
      const [p1, p2] = TT.pick([['AA', 'aa'], ['aa', 'aa'], ['AA', 'AA'], ['AA', 'Aa']]), r = TT.br.crossRatios(p1, p2);
      return { q: `Purple (A) is dominant to white (a). A plant needs aa to be white. In the cross ${p1} × ${p2}, what percentage of offspring are expected to be white?`, ans: r.recessive * 25, kind: 'num',
        why: `Offspring genotypes: ${r.genotypeRatio}. ${r.recessive ? 'Every offspring is aa, so 100% are white.' : 'No offspring can be aa, so 0% are white.'}` };
    },
    enz() {
      if (TT.rint(0, 1)) { const t = TT.pick([10, 20]), r = TT.pick([2, 3, 4, 5]); return { q: `Below its optimum, an enzyme's rate roughly doubles for each 10 °C rise. At ${t} °C it makes ${r} cm³ per minute. Estimate the rate at ${t + 10} °C (cm³ per minute).`, ans: r * 2, kind: 'num', why: `Double it: ${r} × 2 = ${r * 2}.` }; }
      const hot = !!TT.rint(0, 1);
      return { q: `A human enzyme is put at ${hot ? 37 : 80} °C. Will it work well?`, choices: ['Yes, this is about its optimum', 'No, it is denatured'], ans: hot ? 'Yes, this is about its optimum' : 'No, it is denatured', kind: 'choice',
        why: hot ? 'Human enzymes work best at about body temperature, 37 °C.' : 'Very high temperatures change the shape of the active site for good.' };
    }
  };

  // Hard: multi-step, reverse and explain questions at the top of O-level. Several kinds per rule.
  const r2 = x => Math.round(x * 100) / 100;
  const HARD = {
    dna: [
      () => { // mRNA back to the template strand
        const coding = randStrand(9), m = coding.replace(/T/g, 'U'), tpl = TT.br.complement(coding);
        return { q: `An mRNA strand reads ${m}. Write the DNA template strand it was transcribed from.`, ans: tpl, kind: 'text', why: `The template is complementary to the mRNA, with T in place of U: U → A, A → T, C → G, G → C. So ${m} came from ${tpl}.` };
      },
      () => { // count of a base in a whole molecule
        const n = TT.pick([1200, 1600, 2000, 2400, 3000, 4800]), b = TT.pick(['A', 'T', 'C', 'G']), p = TT.pick([15, 20, 24, 30, 35]), tgt = TT.pick(['C', 'G', 'A', 'T'].filter(x => x !== b && x !== PAIR[b]));
        const pt = (100 - 2 * p) / 2, ans = n * pt / 100;
        return { q: `A double-stranded DNA molecule has ${num(n)} bases in total, and ${p}% of them are ${b}. How many ${tgt} bases does it have?`, ans, kind: 'num',
          why: `${PAIR[b]} = ${b} = ${p}%, so ${tgt} and ${PAIR[tgt]} share 100 − ${2 * p} = ${100 - 2 * p}%: ${num(pt)}% each. ${num(pt)}% of ${num(n)} = ${num(ans)}.` };
      },
      () => { // A + T from G
        const g = TT.pick([12, 18, 21, 27, 32, 38]), b = TT.pick(['C', 'G']);
        return { q: `In a DNA sample, ${g}% of the bases are ${b}. What percentage of the bases are A or T (A + T together)?`, ans: 100 - 2 * g, kind: 'num', why: `${b} = ${PAIR[b]} = ${g}%, so C + G = ${2 * g}% and A + T = 100 − ${2 * g} = ${100 - 2 * g}%.` };
      },
      () => { // triplet code
        const aa = TT.rint(40, 150), bases = 3 * aa;
        return { q: `A gene's coding strand has ${bases} bases (ignore start and stop codons). Each amino acid is coded by three bases. How many amino acids can it code for at most?`, ans: aa, kind: 'num', why: `The code is a triplet code: ${bases} ÷ 3 = ${aa} amino acids.` };
      },
    ],
    sav: [
      () => { // cuboid SA:V
        const [a, b, c] = [TT.rint(1, 4), TT.rint(2, 5), TT.rint(3, 8)], sa = 2 * (a * b + b * c + a * c), v = a * b * c;
        return { q: `A cuboid cell model measures ${a} cm × ${b} cm × ${c} cm. What is its surface area : volume ratio? (Give x in x : 1, to 2 d.p.)`, ans: r2(sa / v), tol: 0.011, kind: 'num',
          why: `SA = 2(${a}×${b} + ${b}×${c} + ${a}×${c}) = ${sa} cm², V = ${a}×${b}×${c} = ${v} cm³, so SA : V = ${sa} ÷ ${v} = ${r2(sa / v)} : 1.` };
      },
      () => { // cut a cube into smaller cubes
        const k = TT.pick([1, 2]), m = TT.pick([2, 3, 4]), n = k * m, pieces = m ** 3;
        return { q: `A ${n} cm cube of agar is cut into ${pieces} equal cubes of side ${k} cm. How many times larger is the total surface area now?`, ans: m, kind: 'num',
          why: `Before: 6 × ${n}² = ${6 * n * n} cm². After: ${pieces} × 6 × ${k}² = ${pieces * 6 * k * k} cm². ${pieces * 6 * k * k} ÷ ${6 * n * n} = ${m}. The volume is the same, so SA : V is also ${m} times larger: diffusion into the agar is faster.` };
      },
      () => { // reverse: ratio to side
        const side = TT.pick([0.5, 1.5, 2, 3, 4, 5]), x = 6 / side;
        return { q: `A cube has a surface area : volume ratio of ${num(x)} : 1. What is the length of its side in cm?`, ans: side, kind: 'num', why: `For a cube of side L, SA : V = 6L² ÷ L³ = 6 ÷ L. So L = 6 ÷ ${num(x)} = ${num(side)} cm.` };
      },
    ],
    osm: [
      () => { // % change in mass
        const m0 = TT.rint(180, 320) / 100, pc = TT.pick([-1, 1]) * TT.rint(4, 18), m1 = Math.round(m0 * (1 + pc / 100) * 100) / 100, ans = Math.round((m1 - m0) / m0 * 1000) / 10;
        return { q: `A potato strip had a mass of ${m0.toFixed(2)} g. After 30 min in a sucrose solution its mass was ${m1.toFixed(2)} g. What is the percentage change in mass? (1 d.p., use − for a loss)`, ans, tol: 0.051, kind: 'num',
          why: `% change = (${m1.toFixed(2)} − ${m0.toFixed(2)}) ÷ ${m0.toFixed(2)} × 100 = ${ans}%. ${ans < 0 ? 'It lost water: the solution had a lower water potential than the cell sap.' : 'It gained water: the solution had a higher water potential than the cell sap.'}` };
      },
      () => { // three cells in a row
        const [a, b, c] = TT.shuffle([0.2, 0.3, 0.4, 0.5]).slice(0, 3), n = (b > a) + (b > c);
        const ch = ['Y gains water from both X and Z', 'Y loses water to both X and Z', 'Y gains water from one neighbour and loses it to the other'];
        return { q: `Three plant cells sit in a row: X (sap ${a} mol/dm³) – Y (sap ${b} mol/dm³) – Z (sap ${c} mol/dm³). What happens to the middle cell Y by osmosis?`, choices: ch, ans: ch[n === 2 ? 0 : n === 0 ? 1 : 2], kind: 'choice',
          why: `Water moves from the more dilute sap (higher water potential) to the more concentrated sap. Y (${b}) is ${b > a ? 'more' : 'less'} concentrated than X (${a}) and ${b > c ? 'more' : 'less'} concentrated than Z (${c}).` };
      },
      () => { // combine plant and animal cells
        const c = TT.pick([
          ['Red blood cells burst in solution P. What happens to plant cells put in solution P?', 'They become turgid', 'P has a higher water potential than the cells, so water enters. The plant cell wall stops the cell bursting.'],
          ['Red blood cells become crenated in solution Q. What happens to plant cells put in solution Q?', 'They become plasmolysed', 'Q has a lower water potential than the cells, so water leaves. The membrane pulls away from the cell wall.'],
          ['A potato strip in solution R has no change in mass. What is true about solution R?', 'It has the same water potential as the cell sap', 'No net movement of water means equal water potential on both sides of the membrane.'],
        ]);
        return { q: c[0], choices: ['They become turgid', 'They become plasmolysed', 'They burst', 'It has the same water potential as the cell sap'], ans: c[1], kind: 'choice', why: c[2] };
      },
    ],
    energy: [
      () => { // reverse: back to the producer
        const i = TT.rint(2, 3), e = TT.pick([15, 20, 30, 45, 80]), e0 = e * 10 ** i;
        return { q: `In the chain grass → grasshopper → frog → snake, about 10% of the energy passes on at each step. The ${LEVELS[i][1]} receives ${e} kJ. About how much energy (kJ) did the grass trap?`, ans: e0, kind: 'num', why: `Work backwards, × 10 for each of the ${i} steps: ${e} × ${10 ** i} = ${num(e0)} kJ.` };
      },
      () => { // efficiency from data
        const x = TT.pick([12000, 16000, 24000, 30000, 45000]), p = TT.pick([6, 8, 9, 11, 12, 15]), y = x * p / 100;
        return { q: `Grass traps ${num(x)} kJ and the grasshoppers that eat it gain ${num(y)} kJ. What percentage of the energy was transferred?`, ans: p, kind: 'num', why: `${num(y)} ÷ ${num(x)} × 100 = ${p}%. The rest is lost as heat from respiration, in faeces and in parts not eaten.` };
      },
      () => { // two different efficiencies
        const e0 = TT.pick([20000, 50000, 60000, 80000]), p1 = TT.pick([5, 8, 10, 12]), p2 = TT.pick([10, 15, 20]), ans = e0 * p1 * p2 / 10000;
        return { q: `A producer traps ${num(e0)} kJ. ${p1}% passes to the primary consumer and ${p2}% of that passes to the secondary consumer. How much energy (kJ) reaches the secondary consumer?`, ans, kind: 'num', why: `${num(e0)} × ${p1 / 100} = ${num(e0 * p1 / 100)} kJ, then × ${p2 / 100} = ${num(ans)} kJ.` };
      },
    ],
    cross: [
      () => { // expected numbers
        const [p1, p2] = TT.pick([['Aa', 'Aa'], ['Aa', 'aa']]), r = TT.br.crossRatios(p1, p2), n = TT.pick([120, 240, 360, 400, 480, 800]), k = TT.pick(['white', 'heterozygous (Aa)', 'purple']);
        const c = k === 'white' ? r.recessive : k === 'purple' ? r.dominant : r.Aa;
        return { q: `Purple (A) is dominant to white (a). The cross ${p1} × ${p2} gives ${n} seeds. How many are expected to be ${k}?`, ans: n * c / 4, kind: 'num',
          why: `Offspring genotypes: ${r.genotypeRatio}. ${k[0].toUpperCase() + k.slice(1)}: ${c} in 4, so ${c} ÷ 4 × ${n} = ${n * c / 4}. Real numbers are close to this, not exact.` };
      },
      () => { // test cross reasoning
        const het = !!TT.rint(0, 1), n = TT.pick([12, 20, 24, 30]);
        return { q: `Black fur (B) is dominant to white (b). A black mouse is crossed with a white mouse and has ${n} young: ${het ? `${n / 2} black and ${n / 2} white` : `all ${n} black`}. What is the genotype of the black parent?`, choices: ['BB', 'Bb', 'bb'], ans: het ? 'Bb' : 'BB', kind: 'choice',
          why: het ? 'White young are bb and must get a b from each parent, so the black parent carries b: Bb. Bb × bb gives 1 black : 1 white.' : 'If the black parent were Bb, about half the young would be white. All black means it is almost certainly BB (BB × bb gives all Bb).' };
      },
      () => { // reverse: parents from a ratio
        const c = TT.pick([['3 purple : 1 white', 'Aa × Aa', 'Aa × Aa gives AA : Aa : aa = 1 : 2 : 1, so 3 purple : 1 white.'],
          ['1 purple : 1 white', 'Aa × aa', 'Aa × aa gives Aa : aa = 1 : 1.'],
          ['all white', 'aa × aa', 'White is recessive, so white plants are aa; only aa × aa gives all white.']]);
        return { q: `Purple (A) is dominant to white (a). A cross gives offspring in the ratio ${c[0]}. What were the parents' genotypes?`, choices: ['Aa × Aa', 'Aa × aa', 'AA × aa', 'aa × aa'], ans: c[1], kind: 'choice', why: c[2] };
      },
    ],
    enz: [
      () => { // time doubles as rate halves
        const t0 = TT.pick([20, 30, 40, 50]), T = TT.pick([27, 30, 35]), d = TT.pick([10, 20]), ans = t0 * 2 ** (d / 10);
        return { q: `Below its optimum, an enzyme's rate roughly doubles for each 10 °C rise. A reaction takes ${t0} s at ${T} °C. Estimate how long it takes at ${T - d} °C (s).`, ans, kind: 'num',
          why: `${d} °C cooler, so the rate is ${d === 10 ? 'halved' : 'a quarter'}. Time = 1 ÷ rate, so the time is ${d === 10 ? 'doubled' : '× 4'}: ${t0} × ${2 ** (d / 10)} = ${ans} s.` };
      },
      () => { // reverse: temperature for a target rate
        const t = TT.pick([5, 10, 12, 15]), r = TT.pick([1.5, 2, 3]), f = TT.pick([2, 4]);
        return { q: `Below its optimum, an enzyme's rate roughly doubles for each 10 °C rise. At ${t} °C its rate is ${r} units per minute. At about what temperature (°C) would the rate be ${num(r * f)} units per minute?`, ans: t + 10 * Math.log2(f), kind: 'num',
          why: `${num(r * f)} ÷ ${r} = ${f} = ${f === 2 ? '2' : '2 × 2'}, which is ${Math.log2(f)} doubling${f === 4 ? 's' : ''}: ${t} + ${10 * Math.log2(f)} = ${t + 10 * Math.log2(f)} °C.` };
      },
      () => { // predict after a temperature change
        const c = TT.pick([['A human enzyme is kept at 70 °C for 10 min, then cooled to 37 °C. What happens to its activity?', 'It stays inactive: denaturing is permanent', 'At 70 °C the active site changed shape for good. Cooling cannot reform it.'],
          ['A human enzyme is kept at 5 °C for 10 min, then warmed to 37 °C. What happens to its activity?', 'It works at its normal rate again', 'Cold only slows the molecules; the active site keeps its shape.'],
          ['A human enzyme is moved from 37 °C to 45 °C. What happens to the rate of reaction?', 'It falls, as some enzyme molecules start to denature', 'Above the optimum, more and more active sites lose their shape.']]);
        return { q: c[0], choices: ['It stays inactive: denaturing is permanent', 'It works at its normal rate again', 'It falls, as some enzyme molecules start to denature', 'It works faster than before'], ans: c[1], kind: 'choice', why: c[2] };
      },
    ],
  };

  // level 1 Easy, 2 Medium (the original questions), 3 Hard.
  TT.br.makeQ = (rule, level = 2) => level === 1 ? EASY[rule]() : level === 3 ? TT.pick(HARD[rule])() : QS[rule]();
  TT.br.RULE_IDS = RULES.map(r => r[0]);
  TT.br.HARD = HARD;
  // Is the raw answer right? true / false, or a string telling the student what to type.
  TT.br.isRight = (q, raw) => {
    if (q.kind === 'choice') return raw == null ? 'Pick an answer first.' : raw === q.ans;
    if (q.kind === 'text') { const v = String(raw ?? '').toUpperCase().replace(/[^A-Z]/g, ''); return v ? v === q.ans : 'Type the strand of letters.'; }
    const v = parseFloat(String(raw ?? '').replace(/[,\s]/g, '').replace(/^[−–]/, '-'));
    if (Number.isNaN(v)) return 'Type a number.';
    return Math.abs(v - q.ans) <= (q.tol ?? 1e-6 * Math.max(1, Math.abs(q.ans)));
  };

  TT.tools.biorules = {
    name: 'Biology rules', subject: 'Biology', level: 'Sec 1–4',
    blurb: 'Six key biology rules, each with a picture that moves and a quick challenge: DNA base pairing, surface area : volume, osmosis direction, the 10% energy rule, inheritance ratios and enzymes with temperature.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const s = { rule: 'dna', strand: 'ATGCCGTAAT', rna: false, pA: 30, side: 3, split: false, cA: 5, cB: 20, cell: 'hypo', e0: 20000, lv: 4, p1: 'Aa', p2: 'Aa', t: 25, q: null, pick: null };
      let anim = 0;
      el.classList.add('br-root');
      el.innerHTML = `<style>
        .br-root [hidden]{display:none!important}
        .br-root button{min-height:44px}.br-root .chips .chip{min-height:44px}
        .br-svg{width:100%;height:auto;display:block;background:#fff;border:1px solid var(--line);border-radius:16px}
        .br-svg text{font-family:Nunito,system-ui,sans-serif}
        .br-rule{border-left:8px solid var(--sun)}.br-rule .big{margin:.15em 0}.br-rule p{margin:.4em 0}
        .br-tag{font-weight:800;font-size:13px;letter-spacing:.06em;text-transform:uppercase;opacity:.7}
        .br-zip{opacity:0;transform:translateY(46px);transition:transform .5s cubic-bezier(.3,1.4,.5,1),opacity .3s}
        .br-on .br-zip{opacity:1;transform:none}
        .br-cube{transition:transform .9s cubic-bezier(.3,.8,.2,1)}
        .br-grow{transform-box:fill-box;transform-origin:center;transform:scaleX(0);transition:transform .7s cubic-bezier(.3,.8,.2,1)}
        .br-on .br-grow{transform:none}
        .br-fade{opacity:0;transition:opacity .5s}.br-on .br-fade{opacity:1}
        .br-stack{display:flex;height:44px;border-radius:10px;overflow:hidden;margin:8px 0;box-shadow:0 2px 6px rgba(0,0,0,.15)}
        .br-stack span{display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;white-space:nowrap;overflow:hidden;transition:flex-basis .5s ease}
        .br-proto,.br-wall,.br-rbc,.br-cren{transform-box:fill-box;transform-origin:center;transition:transform 1s ease,opacity .6s}
        .br-hypo .br-wall{transform:scale(1.035)}.br-hyper .br-proto{transform:scale(.6)}
        .br-hypo .br-rbc{opacity:0;animation:br-pop 1.6s ease-in}
        .br-cren,.br-frag{opacity:0}.br-hyper .br-rbc{opacity:0}.br-hyper .br-cren{opacity:1;transform:scale(.88)}
        .br-hypo .br-frag{opacity:1;transition:opacity .4s 1.2s}
        @keyframes br-pop{0%{opacity:1;transform:scale(1)}75%{opacity:1;transform:scale(1.32)}100%{opacity:0;transform:scale(1.45)}}
        .br-kid{transform-box:fill-box;transform-origin:center;animation:br-in .5s cubic-bezier(.3,1.5,.5,1) both}
        @keyframes br-in{from{transform:scale(0)}to{transform:none}}
        .br-mark{transition:transform .35s ease}.br-enzA,.br-enzB{transition:opacity .4s}
        .br-osmarr{transition:opacity .4s}
        .br-root table{border-collapse:collapse}.br-root td,.br-root th{padding:4px 10px;border-bottom:1px solid var(--line);text-align:center}
        .br-root tr.br-cur{background:var(--soft);font-weight:800}
        @media (prefers-reduced-motion:reduce){.br-root *{transition:none!important;animation:none!important}}
      </style>
      <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
        <filter id="br-sh" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity=".2"/></filter>
        <linearGradient id="br-bb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a7b1c2"/><stop offset="1" stop-color="#566074"/></linearGradient>
        <linearGradient id="br-rnab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c4a5f0"/><stop offset="1" stop-color="#6b3fb3"/></linearGradient>
        <linearGradient id="br-gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <linearGradient id="br-ct" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d6efff"/><stop offset="1" stop-color="#9ccfff"/></linearGradient>
        <linearGradient id="br-cr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3f8fd6"/><stop offset="1" stop-color="#2a6aa8"/></linearGradient>
        <linearGradient id="br-cl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6fb4ee"/><stop offset="1" stop-color="#4b95d6"/></linearGradient>
        <linearGradient id="br-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9efff"/><stop offset="1" stop-color="#9fd0f5"/></linearGradient>
        <radialGradient id="br-rbcg" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#ff8f8f"/><stop offset="1" stop-color="#b3122a"/></radialGradient>
        <radialGradient id="br-sol" cx="35%" cy="35%" r="70%"><stop offset="0" stop-color="#ffd27a"/><stop offset="1" stop-color="#d9820b"/></radialGradient>
        <linearGradient id="br-curve" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2f7fd8"/><stop offset=".52" stop-color="#2a9d5c"/><stop offset=".62" stop-color="#e4572e"/></linearGradient>
      </defs></svg>
      <div class="chips row" id="br-rules" role="group" aria-label="Choose a rule">${RULES.map(([k, v], i) => `<button class="chip" data-r="${k}">${i + 1}. ${v}</button>`).join('')}</div>
      <div id="br-pane"></div>
      <div class="card"><b>Challenge</b><p id="br-q"></p>
        <div class="seg" id="br-ch" role="group" aria-label="Choices"></div>
        <div class="row" id="br-arow"><label for="br-a" style="margin-top:0;flex:1">Your answer<input id="br-a" autocomplete="off" spellcheck="false"></label></div>
        <div class="row"><button class="pri" id="br-chk">Check</button><button id="br-new">New challenge</button>${TT.levelSel('br')}</div>
        <p id="br-r" aria-live="polite"></p></div>`;
      const $ = id => el.querySelector('#' + id);
      const replay = svg => { svg.classList.remove('br-on'); svg.getBoundingClientRect(); svg.classList.add('br-on'); };
      const segSet = (id, v) => el.querySelectorAll('#' + id + ' button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(v)));
      const segOn = (id, f) => { $(id).onclick = e => { const b = e.target.closest('button'); if (b) f(b.dataset.v); }; };
      const ruleCard = (n, big, more) => `<div class="card br-rule"><div class="br-tag">Rule ${n}</div><p class="big">${big}</p>${more}</div>`;

      // ---------- 1. DNA base pairing ----------
      const P = {};
      P.dna = {
        html: ruleCard(1, 'A pairs with T &nbsp;·&nbsp; C pairs with G', '<p>The two strands of DNA are <b>complementary</b>: each base always pairs with the same partner. When DNA is copied into mRNA there is no T: <b>A pairs with U</b> (uracil).</p>') + `
        <div class="split"><div>
          <svg id="br-dna" class="br-svg" viewBox="0 0 520 200" role="img" aria-label="DNA ladder: your strand on top, the complementary strand zipping on below"></svg>
          <ul class="facts" id="br-dna-c"></ul></div>
          <div><label for="br-dna-in">Type a DNA strand (A, T, C, G, up to 16 bases)</label>
            <input id="br-dna-in" class="mono" maxlength="24" autocomplete="off" spellcheck="false" autocapitalize="characters">
            <p id="br-dna-m" aria-live="polite"></p>
            <div class="seg" id="br-dna-mode" role="group" aria-label="Build" style="margin-top:8px"><button data-v="0">DNA partner strand</button><button data-v="1">mRNA copy</button></div>
            <div class="row"><button class="pri" id="br-dna-zip">Zip it up</button><button id="br-dna-rnd">Random strand</button></div>
            <div class="card"><b>Chargaff's rule: counting bases</b>
              <label for="br-pa">Percentage of A in a DNA sample: <b id="br-pa-v"></b></label><input type="range" id="br-pa" min="0" max="50" step="1">
              <div class="br-stack" id="br-stack">${'ATCG'.split('').map(b => `<span data-b="${b}" style="background:${BC[b]}"></span>`).join('')}</div>
              <ul class="facts" id="br-chg"></ul>
              <p class="note">This only works for double-stranded DNA. Single-stranded mRNA does not follow it.</p></div>
          </div></div>`,
        init() {
          const draw = () => {
            const top = s.strand, bot = TT.br.complement(top, s.rna), n = top.length, w = Math.min(34, 480 / n), x0 = 260 - n * w / 2, fs = Math.min(19, w * .62);
            const box = (b, x, y, cls, i) => `<g${cls ? ` class="${cls}" style="transition-delay:${i * 90}ms"` : ''}><rect x="${x + 2}" y="${y}" width="${w - 4}" height="40" rx="6" fill="${BC[b]}" filter="url(#br-sh)"/><rect x="${x + 2}" y="${y}" width="${w - 4}" height="40" rx="6" fill="url(#br-gl)"/><text x="${x + w / 2}" y="${y + 27}" text-anchor="middle" style="font-weight:800;font-size:${fs}px;fill:#fff">${b}</text></g>`;
            let h = `<text x="${x0}" y="30" style="font-weight:800;font-size:13px;fill:#1f2633">Your DNA strand</text><rect x="${x0 - 6}" y="38" width="${n * w + 12}" height="14" rx="7" fill="url(#br-bb)"/>`;
            [...top].forEach((b, i) => { const x = x0 + i * w; h += `<line x1="${x + w / 2}" y1="50" x2="${x + w / 2}" y2="60" stroke="#566074" stroke-width="3"/>` + box(b, x, 58); });
            [...bot].forEach((b, i) => { const x = x0 + i * w; h += `<g class="br-zip" style="transition-delay:${i * 90}ms"><line x1="${x + w / 2 - 4}" y1="98" x2="${x + w / 2 - 4}" y2="104" stroke="#1f2633" stroke-width="2" stroke-dasharray="2 2"/><line x1="${x + w / 2 + 4}" y1="98" x2="${x + w / 2 + 4}" y2="104" stroke="#1f2633" stroke-width="2" stroke-dasharray="2 2"/>${box(b, x, 104)}<line x1="${x + w / 2}" y1="144" x2="${x + w / 2}" y2="152" stroke="#566074" stroke-width="3"/></g>`; });
            h += `<g class="br-zip" style="transition-delay:${n * 90}ms"><rect x="${x0 - 6}" y="150" width="${n * w + 12}" height="14" rx="7" fill="url(#${s.rna ? 'br-rnab' : 'br-bb'})"/><text x="${x0}" y="184" style="font-weight:800;font-size:13px;fill:#1f2633">${s.rna ? 'mRNA copy (single strand, U instead of T)' : 'Complementary DNA strand'}</text></g>`;
            $('br-dna').innerHTML = h; replay($('br-dna'));
            const cnt = str => b => [...str].filter(x => x === b).length;
            if (s.rna) { const c = cnt(bot); $('br-dna-c').innerHTML = `<li>mRNA: <b class="mono">${bot}</b></li><li>${'AUCG'.split('').map(b => `${b}: ${c(b)}`).join(', ')}. RNA is single-stranded, so A need not equal U.</li><li>Each A on the DNA strand gives U on the mRNA; T gives A; C gives G; G gives C.</li>`; }
            else { const both = top + bot, c = cnt(both), L = both.length; $('br-dna-c').innerHTML = `<li>Partner strand: <b class="mono">${bot}</b></li><li>Both strands together (${L} bases): ${'ATCG'.split('').map(b => `${b} ${c(b)} (${num(100 * c(b) / L)}%)`).join(', ')}.</li><li class="ok">A = T and C = G, because every A is paired with a T and every C with a G.</li>`; }
          };
          const read = () => {
            const raw = $('br-dna-in').value, clean = raw.toUpperCase().replace(/[\s-]/g, '');
            if (!clean) { $('br-dna-m').textContent = 'Type some bases, e.g. ATGC.'; $('br-dna-m').className = 'bad'; return; }
            if (!TT.br.complement(clean)) { const badL = [...new Set(clean.replace(/[ACGT]/g, ''))].join(', '); $('br-dna-m').innerHTML = `DNA only has A, T, C and G. Remove: <b>${TT.esc(badL)}</b>${/U/.test(badL) ? ' (U is only found in RNA)' : ''}.`; $('br-dna-m').className = 'bad'; return; }
            if (clean.length > 16) { $('br-dna-m').textContent = 'Up to 16 bases, please.'; $('br-dna-m').className = 'bad'; return; }
            $('br-dna-m').textContent = ''; s.strand = clean; draw();
          };
          const chg = () => {
            const sh = TT.br.baseShares(s.pA); $('br-pa-v').textContent = s.pA + '%';
            el.querySelectorAll('#br-stack span').forEach(sp => { const v = sh[sp.dataset.b]; sp.style.flexBasis = v + '%'; sp.textContent = v >= 8 ? `${sp.dataset.b} ${num(v)}%` : ''; });
            $('br-chg').innerHTML = `<li>A pairs with T, so T = A = <b>${s.pA}%</b></li><li>A + T = ${2 * s.pA}%, so C + G = 100 − ${2 * s.pA} = ${100 - 2 * s.pA}%</li><li>C pairs with G, so C = G = ${100 - 2 * s.pA} ÷ 2 = <b>${num(sh.C)}%</b> each</li>`;
          };
          $('br-dna-in').value = s.strand; $('br-dna-in').oninput = read;
          segOn('br-dna-mode', v => { s.rna = v === '1'; segSet('br-dna-mode', v); draw(); }); segSet('br-dna-mode', s.rna ? 1 : 0);
          $('br-dna-zip').onclick = () => replay($('br-dna'));
          $('br-dna-rnd').onclick = () => { s.strand = randStrand(TT.rint(6, 12)); $('br-dna-in').value = s.strand; $('br-dna-m').textContent = ''; draw(); };
          $('br-pa').value = s.pA; $('br-pa').oninput = e => { s.pA = +e.target.value; chg(); };
          draw(); chg();
        }
      };

      // ---------- 2. Surface area : volume ----------
      P.sav = {
        html: ruleCard(2, 'Bigger organism → smaller SA : V ratio', '<p>For a cube of side <i>s</i>: surface area = 6<i>s</i>², volume = <i>s</i>³, so SA : V = 6 ÷ <i>s</i> : 1. As size goes up, volume grows faster than surface area.</p>') + `
        <div class="split"><div>
          <svg id="br-cube" class="br-svg" viewBox="0 0 400 350" role="img" aria-label="A cube built from 1 cm cubes"></svg></div>
          <div><div class="stepper"><span>Side of cube</span><button id="br-s-dn" aria-label="Smaller cube">−</button><b id="br-s-v"></b><button id="br-s-up" aria-label="Bigger cube">+</button></div>
            <div class="row"><button class="pri" id="br-split"></button></div>
            <ul class="facts" id="br-sav-f"></ul>
            <div class="scroll"><table><thead><tr><th>Side (cm)</th><th>SA (cm²)</th><th>V (cm³)</th><th>SA : V</th></tr></thead><tbody id="br-sav-t"></tbody></table></div>
          </div></div>
        <div class="card"><b>Why it matters</b><ul class="facts">
          <li>Small organisms such as <i>Amoeba</i> have a large SA : V ratio. Diffusion across their surface is fast enough to supply the whole body with oxygen and remove waste.</li>
          <li>Large organisms have a small SA : V ratio and longer distances inside, so diffusion through the body surface is too slow. They need transport systems and specialised exchange surfaces.</li>
          <li>Exchange surfaces increase surface area: <b>villi</b> in the small intestine (absorbing food), <b>alveoli</b> in the lungs (gas exchange), <b>root hair cells</b> (water and mineral uptake). See the <a href="#t/body">Human body systems</a> and <a href="#t/plants">Plant parts &amp; transport</a> tools.</li></ul></div>`,
        init() {
          const draw = () => {
            const n = s.side, u = 100 / n, c = .866, g = n > 1 ? .55 : 0;
            const cubes = [];
            for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) cubes.push([i, j, k]);
            cubes.sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]));
            // the cube's centre (n/2, n/2, n/2) projects to (200, 170)
            const pt = (x, y, z) => `${(200 + (x - y) * c * u).toFixed(1)},${(170 + (x + y) * .5 * u - z * u).toFixed(1)}`;
            const face = (pts, f) => `<polygon points="${pts.map(p => pt(...p)).join(' ')}" fill="url(#${f})" stroke="#1d4f7c" stroke-width="${n > 4 ? .6 : 1}" stroke-linejoin="round"/>`;
            $('br-cube').innerHTML = `<ellipse cx="200" cy="285" rx="${130 + (s.split ? 40 : 0)}" ry="14" fill="#000" opacity=".1"/>` + cubes.map(([i, j, k]) => {
              const d = v => (v + .5 - n / 2) * g, di = d(i), dj = d(j), dk = d(k);
              const dx = (di - dj) * c * u, dy = (di + dj) * .5 * u - dk * u;
              return `<g class="br-cube" data-t="translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)">${face([[i, j, k + 1], [i + 1, j, k + 1], [i + 1, j + 1, k + 1], [i, j + 1, k + 1]], 'br-ct')}${face([[i + 1, j, k], [i + 1, j + 1, k], [i + 1, j + 1, k + 1], [i + 1, j, k + 1]], 'br-cr')}${face([[i, j + 1, k], [i + 1, j + 1, k], [i + 1, j + 1, k + 1], [i, j + 1, k + 1]], 'br-cl')}</g>`;
            }).join('') + `<text x="200" y="342" text-anchor="middle" style="font-weight:800;font-size:15px;fill:#1f2633">${s.split ? `${n ** 3} cubes, each 1 cm` : `One cube, side ${n} cm`}</text>`;
          };
          const place = () => el.querySelectorAll('#br-cube .br-cube').forEach(g => { g.style.transform = s.split ? g.dataset.t : 'none'; });
          const facts = () => {
            const n = s.side, r = TT.br.saToV(n);
            $('br-s-v').textContent = n + ' cm';
            $('br-split').textContent = n === 1 ? 'Already a 1 cm cube' : s.split ? 'Put it back together' : 'Cut into 1 cm cubes';
            $('br-split').disabled = n === 1;
            $('br-sav-f').innerHTML = s.split
              ? `<li>${n ** 3} cubes × 6 cm² each = <b>${6 * n ** 3} cm²</b> of surface (was ${r.sa} cm²)</li><li>Volume is still <b>${r.v} cm³</b></li><li class="ok">SA : V = ${6 * n ** 3} ÷ ${r.v} = <b>6 : 1</b>. Same volume, ${n}× the surface: that is why cutting food small or having many villi helps.</li>`
              : `<li>Surface area = 6 × ${n} × ${n} = <b>${r.sa} cm²</b></li><li>Volume = ${n} × ${n} × ${n} = <b>${r.v} cm³</b></li><li>SA : V = ${r.sa} ÷ ${r.v} = <b>${num(r.ratio)} : 1</b></li>`;
            $('br-sav-t').innerHTML = [1, 2, 3, 4, 5, 6].map(x => { const q = TT.br.saToV(x); return `<tr class="${x === n ? 'br-cur' : ''}"><td>${x}</td><td>${q.sa}</td><td>${q.v}</td><td>${num(q.ratio)} : 1</td></tr>`; }).join('');
          };
          const set = n => { s.side = Math.max(1, Math.min(6, n)); s.split = false; draw(); facts(); };
          $('br-s-dn').onclick = () => set(s.side - 1); $('br-s-up').onclick = () => set(s.side + 1);
          $('br-split').onclick = () => { s.split = !s.split; place(); facts(); $('br-cube').querySelector('text').textContent = s.split ? `${s.side ** 3} cubes, each 1 cm` : `One cube, side ${s.side} cm`; };
          draw(); place(); facts();
        }
      };

      // ---------- 3. Osmosis direction ----------
      P.osm = {
        html: ruleCard(3, 'Water moves from higher to lower water potential', '<p><b>Osmosis</b> is the net movement of water molecules from a region of <b>higher water potential</b> (a more dilute solution) to a region of <b>lower water potential</b> (a more concentrated solution), through a <b>partially permeable membrane</b>. For osmosis in potato strips, see the <a href="#t/cells">Cells lab</a>.</p>') + `
        <div class="split"><div>
          <svg id="br-osm" class="br-svg" viewBox="0 0 400 280" role="img" aria-label="Two sugar solutions separated by a partially permeable membrane. Blue dots are water molecules, orange dots are sugar molecules.">
            <rect x="26" y="18" width="348" height="218" rx="12" fill="#f8fafc" stroke="#64748b" stroke-width="3"/>
            <rect id="br-wA" x="29" width="170" fill="url(#br-water)"/><rect id="br-wB" x="201" width="170" fill="url(#br-water)"/>
            <g id="br-dots"></g>
            <line x1="200" y1="20" x2="200" y2="234" stroke="#a16207" stroke-width="3.5" stroke-dasharray="7 5"/>
            <g id="br-arr" class="br-osmarr" style="opacity:0"></g>
            <text x="200" y="14" text-anchor="middle" style="font-weight:800;font-size:12px;fill:#a16207">partially permeable membrane</text>
            <text id="br-lA" x="113" y="256" text-anchor="middle" style="font-weight:800;font-size:14px;fill:#1f2633"></text><text id="br-lB" x="287" y="256" text-anchor="middle" style="font-weight:800;font-size:14px;fill:#1f2633"></text>
            <text id="br-pA" x="113" y="273" text-anchor="middle" style="font-size:12px;fill:#475569"></text><text id="br-pB" x="287" y="273" text-anchor="middle" style="font-size:12px;fill:#475569"></text>
          </svg>
          <p class="note"><span style="color:#2f7fd8">●</span> water molecule &nbsp; <span style="color:#d9820b">●</span> sugar molecule (too big to pass through the membrane)</p></div>
          <div><label for="br-cA">Side A: <b id="br-cA-v"></b> sugar solution</label><input type="range" id="br-cA" min="0" max="30" step="5">
            <label for="br-cB">Side B: <b id="br-cB-v"></b> sugar solution</label><input type="range" id="br-cB" min="0" max="30" step="5">
            <p><b>Predict:</b> which way will water move overall?</p>
            <div class="seg" id="br-pred" role="group" aria-label="Your prediction"><button data-v="AtoB">A → B</button><button data-v="BtoA">B → A</button><button data-v="none">No net movement</button></div>
            <p id="br-pred-r" aria-live="polite"></p>
            <div class="row"><button id="br-run">Run again</button></div></div></div>
        <div class="split" style="margin-top:12px"><div>
          <svg id="br-cell" class="br-svg br-hypo" viewBox="0 0 400 210" role="img" aria-label="A plant cell and a red blood cell in a solution">
            <g class="br-wall"><rect x="25" y="22" width="160" height="150" rx="16" fill="#eef7e4" stroke="#4d7c2a" stroke-width="7" filter="url(#br-sh)"/></g>
            <g class="br-proto"><rect x="32" y="29" width="146" height="136" rx="11" fill="#b9dd96" stroke="#2f6b14" stroke-width="2"/>
              <rect x="54" y="48" width="102" height="98" rx="38" fill="#dcefff" stroke="#7fa9c9" stroke-width="1.5"/>
              ${[[42, 40], [160, 46], [44, 150], [164, 152], [104, 38], [100, 156]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="4" fill="#2e8b3a"/>`).join('')}<circle cx="150" cy="100" r="11" fill="#7b5ea7" opacity=".85"/></g>
            <text x="105" y="196" text-anchor="middle" style="font-weight:800;font-size:14px;fill:#1f2633">Plant cell</text>
            <g class="br-rbc"><circle cx="300" cy="97" r="46" fill="url(#br-rbcg)" stroke="#8a1020" stroke-width="2" filter="url(#br-sh)"/><circle cx="300" cy="97" r="20" fill="#ff9b9b" opacity=".55"/></g>
            <path class="br-cren" fill="url(#br-rbcg)" stroke="#8a1020" stroke-width="2" d="${Array.from({ length: 56 }, (_, i) => { const a = i / 56 * 2 * Math.PI, r = 40 + (i % 4 === 0 ? 6 : i % 4 === 2 ? -3 : 1.5); return (i ? 'L' : 'M') + (300 + r * Math.cos(a)).toFixed(1) + ' ' + (97 + r * Math.sin(a)).toFixed(1); }).join('')}Z"/>
            <g class="br-frag" fill="#c81d32">${[[250, 60, 20], [345, 70, -30], [262, 135, 60], [338, 132, 140], [300, 42, 0]].map(([x, y, r]) => `<path transform="rotate(${r} ${x} ${y})" d="M${x - 12} ${y} q12 -9 24 0 q-12 5 -24 0Z"/>`).join('')}</g>
            <text x="300" y="196" text-anchor="middle" style="font-weight:800;font-size:14px;fill:#1f2633">Red blood cell (animal cell)</text>
          </svg></div>
          <div><p><b>Put the cells in:</b></p>
            <div class="seg" id="br-cellsel" role="group" aria-label="Solution outside the cells"><button data-v="hypo">Distilled water</button><button data-v="iso">Same water potential as the cell</button><button data-v="hyper">Concentrated sugar solution</button></div>
            <ul class="facts" id="br-cell-f"></ul></div></div>`,
        init() {
          const sim = { dots: [], cnt: [30, 30], sm: [30, 30], sol: [0, 0], frame: 0 }, lev = sd => 232 - Math.min(205, sim.sm[sd] * 4); // smoothed count: levels drift, not jitter
          const circles = () => $('br-dots').children;
          const start = () => {
            sim.cnt = [30, 30]; sim.sm = [30, 30]; sim.sol = [Math.round(s.cA / 5) * 3, Math.round(s.cB / 5) * 3]; sim.frame = 0; sim.dots = [];
            const add = (sd, water) => { const a = Math.random() * 2 * Math.PI, sp = water ? 1.8 : .7; sim.dots.push({ sd, water, x: (sd ? 208 : 34) + Math.random() * 156, y: lev(sd) + 6 + Math.random() * (226 - lev(sd) - 6), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp }); };
            for (const sd of [0, 1]) { for (let i = 0; i < 30; i++) add(sd, true); for (let i = 0; i < sim.sol[sd]; i++) add(sd, false); }
            $('br-dots').innerHTML = sim.dots.map(d => d.water ? '<circle r="3.2" fill="#2f7fd8" opacity=".85"/>' : '<circle r="6" fill="url(#br-sol)" stroke="#b45309" stroke-width="1"/>').join('');
          };
          // Crossing chance falls with more solute (lower water potential) and rises a little with a higher level (pressure), so it settles.
          // Tuned by simulation: correct side higher in about 99% of frames for a 10% gap, 90% for a 5% gap.
          const pX = sd => .6 * .82 ** sim.sol[sd] * (1 + .04 * (sim.cnt[sd] - 30));
          const step = () => {
            sim.frame++; sim.sm = sim.sm.map((v, i) => v + (sim.cnt[i] - v) * .01);
            for (const d of sim.dots) {
              d.vx += (Math.random() - .5) * .25; d.vy += (Math.random() - .5) * .25;
              const sp = Math.hypot(d.vx, d.vy), want = d.water ? 1.8 : .7; d.vx *= want / sp; d.vy *= want / sp;
              d.x += d.vx; d.y += d.vy;
              const lo = d.sd ? 206 : 33, hi = d.sd ? 367 : 194, top = lev(d.sd) + 5;
              if (d.x < lo || d.x > hi) {
                const atMem = d.sd ? d.x < lo : d.x > hi, o = 1 - d.sd;
                if (atMem && d.water && sim.cnt[o] < 50 && Math.random() < pX(d.sd)) { sim.cnt[d.sd]--; sim.cnt[o]++; d.sd = o; d.x = o ? 208 : 192; }
                else { d.x = Math.max(lo, Math.min(hi, d.x)); d.vx = -d.vx; }
              }
              if (d.y < top) { d.y = top; d.vy = Math.abs(d.vy); } else if (d.y > 228) { d.y = 228; d.vy = -Math.abs(d.vy); }
            }
          };
          const drawSim = () => {
            const cs = circles();
            sim.dots.forEach((d, i) => { cs[i].setAttribute('cx', d.x.toFixed(1)); cs[i].setAttribute('cy', d.y.toFixed(1)); });
            [0, 1].forEach(sd => { const y = lev(sd), r = $(sd ? 'br-wB' : 'br-wA'); r.setAttribute('y', y); r.setAttribute('height', 234 - y); });
          };
          const run = () => {
            start(); const my = ++anim;
            if (still) { for (let i = 0; i < 1500; i++) step(); drawSim(); return; }
            const tick = () => { if (!el.isConnected || my !== anim) return; step(); step(); drawSim(); if (sim.frame < 3600) requestAnimationFrame(tick); };
            requestAnimationFrame(tick);
          };
          const labels = () => {
            $('br-cA-v').textContent = s.cA + '%'; $('br-cB-v').textContent = s.cB + '%';
            $('br-lA').textContent = `A: ${s.cA}% sugar`; $('br-lB').textContent = `B: ${s.cB}% sugar`;
            const d = TT.br.osmosisDirection(s.cA, s.cB), hi = 'higher water potential', lo = 'lower water potential';
            $('br-pA').textContent = d === 'none' ? 'equal water potential' : d === 'AtoB' ? hi : lo; $('br-pB').textContent = d === 'none' ? 'equal water potential' : d === 'AtoB' ? lo : hi;
            const arrow = d === 'none' ? '<path d="M160 120 L240 120" stroke="#1f2633" stroke-width="5" fill="none"/><path d="M160 120 l12 -9 v18Z M240 120 l-12 -9 v18Z" fill="#1f2633"/>'
              : `<g transform="${d === 'BtoA' ? 'translate(400 0) scale(-1 1)' : ''}"><path d="M150 120 H236" stroke="#fff" stroke-width="13" stroke-linecap="round"/><path d="M150 120 H232" stroke="#2f7fd8" stroke-width="7" stroke-linecap="round"/><path d="M252 120 l-22 -15 v30Z" fill="#2f7fd8" stroke="#fff" stroke-width="2"/></g>`;
            $('br-arr').innerHTML = arrow;
          };
          const pred = v => {
            segSet('br-pred', v); const d = TT.br.osmosisDirection(s.cA, s.cB), ok = v === d;
            const why = d === 'none' ? 'Both solutions have the same water potential, so water molecules cross both ways at the same rate: no net movement.'
              : `Side ${d === 'AtoB' ? 'A' : 'B'} is more dilute (higher water potential), so overall water moves into side ${d === 'AtoB' ? 'B' : 'A'}, the more concentrated solution. The sugar cannot cross the membrane.`;
            $('br-pred-r').textContent = (ok ? 'Correct! ' : 'Not quite. ') + why; $('br-pred-r').className = ok ? 'ok' : 'bad';
            $('br-arr').style.opacity = 1;
          };
          const change = () => { labels(); segSet('br-pred', ''); $('br-pred-r').textContent = 'Make your prediction, then watch the water levels.'; $('br-pred-r').className = ''; $('br-arr').style.opacity = 0; run(); };
          $('br-cA').value = s.cA; $('br-cB').value = s.cB;
          $('br-cA').oninput = e => { s.cA = +e.target.value; change(); }; $('br-cB').oninput = e => { s.cB = +e.target.value; change(); };
          segOn('br-pred', pred); $('br-run').onclick = run;
          const CELL = {
            hypo: ['The solution outside has a higher water potential than the cell contents, so water enters the cells by osmosis.', 'Plant cell: the vacuole swells and pushes the cytoplasm against the cell wall. The cell becomes <b>turgid</b>. The strong cell wall stops it bursting.', 'Red blood cell: it swells and, with no cell wall, it <b>bursts</b> (lysis; for red blood cells this is called haemolysis).'],
            iso: ['The water potential is the same inside and outside the cells.', 'Water molecules move in and out at the same rate: <b>no net movement</b>, so neither cell changes size.', 'This is why cells in the body are bathed in tissue fluid with about the same water potential as the cells.'],
            hyper: ['The solution outside has a lower water potential than the cell contents, so water leaves the cells by osmosis.', 'Plant cell: the vacuole shrinks and the cell becomes <b>flaccid</b>. Then the cell membrane pulls away from the cell wall: the cell is <b>plasmolysed</b>.', 'Red blood cell: it shrinks and its surface becomes wrinkled and spiky: it is <b>crenated</b>.']
          };
          const cell = v => { s.cell = v; segSet('br-cellsel', v); $('br-cell').classList.remove('br-hypo', 'br-iso', 'br-hyper'); $('br-cell').getBoundingClientRect(); $('br-cell').classList.add('br-' + v); $('br-cell-f').innerHTML = CELL[v].map(x => `<li>${x}</li>`).join(''); };
          segOn('br-cellsel', cell); cell(s.cell);
          change();
        }
      };

      // ---------- 4. Energy in food chains ----------
      P.energy = {
        html: ruleCard(4, 'Only about 10% of energy passes to the next level', '<p>At each step of a food chain about <b>90% of the energy is lost</b>, so each trophic level has about one tenth of the energy of the level below. That is why food chains rarely have more than four or five levels, and why a pyramid of energy is never upside down.</p>') + `
        <div class="split"><div>
          <svg id="br-pyr" class="br-svg" viewBox="0 0 440 300" role="img" aria-label="Pyramid of energy, drawn to scale"></svg>
          <p class="note">Bars are drawn to scale. Very thin bars are widened to 4 pixels so you can still see them.</p></div>
          <div><label for="br-e0">Energy trapped by producers (kJ per m² per year)</label><input id="br-e0" type="number" inputmode="numeric" min="1" step="any">
            <div class="stepper"><span>Trophic levels</span><button id="br-lv-dn" aria-label="Fewer levels">−</button><b id="br-lv"></b><button id="br-lv-up" aria-label="More levels">+</button></div>
            <div class="row"><button class="pri" id="br-build">Build the pyramid</button></div>
            <ol class="steps" id="br-chain"></ol></div></div>
        <div class="card"><b>Where does the other 90% go?</b><ul class="facts">
          <li>Used in <b>respiration</b> and lost to the surroundings as <b>heat</b> (the biggest loss).</li>
          <li>Parts of the organism are <b>not eaten</b>, such as roots, bones, fur and shells.</li>
          <li>Some food is <b>not digested</b> and is egested as faeces; some energy is lost in <b>excretory</b> products such as urea.</li>
          <li>Energy in dead organisms, faeces and wastes passes to <b>decomposers</b>.</li></ul>
          <p class="note">Build food chains and webs from Singapore habitats in the <a href="#t/foodweb">Food web builder</a>.</p></div>`,
        init() {
          const draw = (grow = true) => {
            const e = TT.br.energyChain(s.e0, s.lv), H = 44, gap = 8, base = 270;
            $('br-pyr').innerHTML = e.map((v, i) => {
              const w = Math.max(4, 260 * v / s.e0), y = base - (i + 1) * H - i * gap, inside = w > 120, [role, ex] = LEVELS[i];
              return `<text x="10" y="${y + 19}" style="font-weight:800;font-size:13px;fill:#1f2633">${role}</text><text x="10" y="${y + 35}" style="font-size:12px;fill:#475569">e.g. ${ex}</text>
                <g class="br-grow" style="transition-delay:${i * 450}ms"><rect x="${300 - w / 2}" y="${y}" width="${w}" height="${H}" rx="${Math.min(6, w / 2)}" fill="${LCOL[i]}" filter="url(#br-sh)"/><rect x="${300 - w / 2}" y="${y}" width="${w}" height="${H}" rx="${Math.min(6, w / 2)}" fill="url(#br-gl)"/></g>
                <text class="br-fade" style="transition-delay:${i * 450 + 400}ms;font-weight:800;font-size:14px;fill:${inside ? '#fff' : '#1f2633'}" x="${inside ? 300 : 300 + w / 2 + 6}" y="${y + 27}" text-anchor="${inside ? 'middle' : 'start'}">${num(v)} kJ</text>`;
            }).join('') + `<line x1="160" y1="${base + 2}" x2="440" y2="${base + 2}" stroke="#94a3b8" stroke-width="2"/>`;
            if (grow) replay($('br-pyr')); else $('br-pyr').classList.add('br-on');
            $('br-lv').textContent = s.lv;
            $('br-chain').innerHTML = e.map((v, i) => i === 0 ? `<li>${LEVELS[0][0]} (${LEVELS[0][1]}): <b>${num(v)} kJ</b></li>` : `<li>${LEVELS[i][0]} (${LEVELS[i][1]}): ${num(e[i - 1])} × 10% = <b>${num(v)} kJ</b>. Lost: ${num(e[i - 1] - v)} kJ (90%).</li>`).join('')
              + `<li>Only ${num(100 / 10 ** (s.lv - 1))}% of the producers' energy reaches the ${LEVELS[s.lv - 1][0].toLowerCase()}.</li>`;
          };
          $('br-e0').value = s.e0;
          $('br-e0').oninput = e => { const v = +e.target.value; if (v > 0 && v <= 1e9) { s.e0 = v; draw(false); } };
          $('br-lv-dn').onclick = () => { s.lv = Math.max(2, s.lv - 1); draw(); }; $('br-lv-up').onclick = () => { s.lv = Math.min(5, s.lv + 1); draw(); };
          $('br-build').onclick = () => replay($('br-pyr'));
          draw();
        }
      };

      // ---------- 5. Inheritance ratios ----------
      P.cross = {
        html: ruleCard(5, 'Aa × Aa → 3 : 1 &nbsp;·&nbsp; Aa × aa → 1 : 1', '<p>For one gene with a dominant allele (A) and a recessive allele (a): two heterozygous parents give a <b>3 : 1</b> phenotype ratio and a <b>1 AA : 2 Aa : 1 aa</b> genotype ratio. Crossing with a homozygous recessive (aa) gives <b>1 : 1</b>. These are expected ratios; real numbers of offspring vary by chance. For full Punnett squares and family trees, use the <a href="#t/genetics">Genetics lab</a>.</p>') + `
        <div class="split"><div>
          <svg id="br-x" class="br-svg" viewBox="0 0 420 250" role="img" aria-label="Two parent pea plants and four expected offspring"></svg></div>
          <div><p style="margin-bottom:4px"><b>Pea flowers:</b> purple (A) is dominant to white (a).</p>
            <p style="margin:8px 0 4px">Parent 1</p><div class="seg" id="br-p1" role="group" aria-label="Parent 1 genotype">${['AA', 'Aa', 'aa'].map(g => `<button data-v="${g}">${g}</button>`).join('')}</div>
            <p style="margin:8px 0 4px">Parent 2</p><div class="seg" id="br-p2" role="group" aria-label="Parent 2 genotype">${['AA', 'Aa', 'aa'].map(g => `<button data-v="${g}">${g}</button>`).join('')}</div>
            <ul class="facts" id="br-x-f"></ul></div></div>
        <div class="card"><b>Test cross</b><p>To find out if a purple plant is AA or Aa, cross it with a white (aa) plant. If <b>any</b> offspring are white, the parent must be <b>Aa</b> (expected 1 : 1). If all offspring are purple, the parent is probably <b>AA</b>.</p></div>`,
        init() {
          const flower = (x, y, g, r, cls, i) => {
            const col = g.includes('A') ? '#7b3fa0' : '#ffffff', st = g.includes('A') ? '#4b1f6b' : '#9aa3ae';
            return `<g${cls ? ` class="${cls}" style="animation-delay:${i * 180}ms"` : ''}>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="${x}" cy="${y - r * .55}" rx="${r * .42}" ry="${r * .58}" fill="${col}" stroke="${st}" stroke-width="1.5" transform="rotate(${a} ${x} ${y})" filter="url(#br-sh)"/>`).join('')}<circle cx="${x}" cy="${y}" r="${r * .26}" fill="#f2c230"/><text x="${x}" y="${y + r + 20}" text-anchor="middle" style="font-weight:800;font-size:15px;fill:#1f2633">${g}</text></g>`;
          };
          const draw = () => {
            const r = TT.br.crossRatios(s.p1, s.p2); segSet('br-p1', s.p1); segSet('br-p2', s.p2);
            $('br-x').innerHTML = flower(120, 50, r.parents[0], 26) + `<text x="210" y="58" text-anchor="middle" style="font-weight:800;font-size:26px;fill:#1f2633">×</text>` + flower(300, 50, r.parents[1], 26)
              + `<text x="210" y="120" text-anchor="middle" style="font-size:13px;fill:#475569">gametes: ${[...new Set(r.parents[0])].join(' or ')} × ${[...new Set(r.parents[1])].join(' or ')}</text>`
              + `<path d="M210 128 v14" stroke="#94a3b8" stroke-width="2"/><path d="M60 146 H360" stroke="#94a3b8" stroke-width="2"/>`
              + r.kids.map((g, i) => flower(60 + i * 100, 190, g, 22, 'br-kid', i)).join('');
            $('br-x-f').innerHTML = `<li>Genotypes: <b>${r.genotypeRatio}</b></li><li>Phenotypes: <b>${r.phenotypeRatio.replace('dominant', 'purple').replace('recessive', 'white')}</b></li><li>Expected: ${r.dominant} in 4 purple (${r.dominant * 25}%), ${r.recessive} in 4 white (${r.recessive * 25}%).</li>`
              + (s.p1 === 'Aa' && s.p2 === 'Aa' ? '<li>Both parents are carriers: each passes on a in half of its gametes, so 1 in 4 offspring is aa.</li>' : s.p1 === 'aa' || s.p2 === 'aa' ? '<li>One parent is aa: this is a test cross.</li>' : '');
          };
          segOn('br-p1', v => { s.p1 = v; draw(); }); segOn('br-p2', v => { s.p2 = v; draw(); });
          draw();
        }
      };

      // ---------- 6. Enzymes and temperature ----------
      const X = t => 60 + t * 5, Y = r => 232 - r * 180;
      P.enz = {
        html: ruleCard(6, 'Rate about doubles for every 10 °C rise, up to the optimum', '<p>Warmer means faster-moving molecules and more collisions between enzyme and substrate. Above the <b>optimum</b> (about 37 °C for human enzymes) the active site changes shape: the enzyme is <b>denatured</b> and the rate falls quickly. In the cold, enzymes are <b>inactive</b>, not denatured: they work again when warmed. Explore pH and substrate too in the <a href="#t/enzymes">Enzyme lab</a>.</p>') + `
        <div class="split"><div>
          <svg id="br-enz" class="br-svg" viewBox="0 0 420 280" role="img" aria-label="Graph of rate of reaction against temperature for a human enzyme">
            <line x1="60" y1="232" x2="410" y2="232" stroke="#475569" stroke-width="2"/><line x1="60" y1="232" x2="60" y2="30" stroke="#475569" stroke-width="2"/>
            ${[0, 10, 20, 30, 40, 50, 60, 70].map(t => `<text x="${X(t)}" y="250" text-anchor="middle" style="font-size:12px;fill:#475569">${t}</text>`).join('')}
            <text x="235" y="272" text-anchor="middle" style="font-weight:800;font-size:13px;fill:#1f2633">Temperature / °C</text>
            <text transform="translate(22 132) rotate(-90)" text-anchor="middle" style="font-weight:800;font-size:13px;fill:#1f2633">Rate of reaction</text>
            <path d="M${X(0)} ${Y(TT.br.enzymeRate(0))}${Array.from({ length: 71 }, (_, t) => ` L${X(t)} ${Y(TT.br.enzymeRate(t)).toFixed(1)}`).join('')} L${X(70)} 232 L${X(0)} 232Z" fill="url(#br-curve)" opacity=".12"/>
            <path d="M${X(0)} ${Y(TT.br.enzymeRate(0))}${Array.from({ length: 71 }, (_, t) => ` L${X(t)} ${Y(TT.br.enzymeRate(t)).toFixed(1)}`).join('')}" fill="none" stroke="url(#br-curve)" stroke-width="4" stroke-linejoin="round"/>
            ${[7, 17, 27, 37].map(t => `<circle cx="${X(t)}" cy="${Y(TT.br.enzymeRate(t))}" r="4" fill="#1f2633"/>`).join('')}
            ${[17, 27, 37].map(t => `<text x="${X(t) - 14}" y="${Y(TT.br.enzymeRate(t)) - 10}" style="font-weight:800;font-size:12px;fill:#2a9d5c">×2</text>`).join('')}
            <text x="${X(37)}" y="22" text-anchor="middle" style="font-weight:800;font-size:12px;fill:#2a9d5c">optimum 37 °C</text><line x1="${X(37)}" y1="26" x2="${X(37)}" y2="232" stroke="#2a9d5c" stroke-dasharray="4 4"/>
            <g class="br-enzA"><path d="M300 60 q-30 0 -30 -22 q0 -22 30 -22 h28 q22 0 22 22 q0 22 -22 22 h-6 v-14 h-16 v14Z" fill="#2f7fd8" filter="url(#br-sh)"/><rect x="314" y="40" width="12" height="12" rx="2" fill="#e8a817"/></g>
            <g class="br-enzB" style="opacity:0"><path d="M296 60 q-26 4 -28 -18 q-2 -20 22 -26 q14 8 24 -2 q26 2 30 20 q-4 10 4 18 q-18 12 -30 4 q-10 8 -22 4Z" fill="#e4572e" filter="url(#br-sh)"/><rect x="356" y="18" width="12" height="12" rx="2" fill="#e8a817"/></g>
            <g class="br-mark" id="br-mk"><circle r="9" fill="#fff" stroke="#1f2633" stroke-width="3"/><circle r="4" fill="#1f2633"/></g>
          </svg></div>
          <div><label for="br-t">Temperature: <b id="br-t-v"></b></label><input type="range" id="br-t" min="0" max="70" step="1">
            <ul class="facts" id="br-enz-f"></ul></div></div>`,
        init() {
          const draw = () => {
            const t = s.t, r = TT.br.enzymeRate(t);
            $('br-t-v').textContent = t + ' °C';
            $('br-mk').style.transform = `translate(${X(t)}px,${Y(r).toFixed(1)}px)`;
            const den = t > 45; el.querySelector('.br-enzA').style.opacity = den ? 0 : 1; el.querySelector('.br-enzB').style.opacity = den ? 1 : 0;
            $('br-enz-f').innerHTML = `<li>Rate is about <b>${Math.round(r * 100)}%</b> of the rate at the optimum.</li>` + (t < 37
              ? `<li>Below the optimum: 10 °C warmer would roughly double the rate (to about ${Math.round(Math.min(1, TT.br.enzymeRate(t + 10)) * 100)}%${t + 10 > 37 ? ', capped by the optimum' : ''}).</li><li>${t < 10 ? 'Very cold: the enzyme is <b>inactive</b> but not denatured. It works again when warmed.' : 'Molecules gain kinetic energy, so enzyme and substrate collide more often.'}</li>`
              : t === 37 ? '<li class="ok">At the <b>optimum temperature</b>: the fastest rate.</li>'
                : `<li class="bad">Above the optimum: the active site is changing shape, so fewer substrate molecules fit. ${t > 55 ? 'The enzyme is <b>denatured</b>: the change is permanent.' : 'The enzyme is being <b>denatured</b>.'}</li>`);
          };
          $('br-t').value = s.t; $('br-t').oninput = e => { s.t = +e.target.value; draw(); };
          draw();
        }
      };

      // ---------- Challenge ----------
      const newQ = () => {
        const q = s.q = TT.br.makeQ(s.rule, TT.level('br')); s.pick = null;
        $('br-q').textContent = q.q; $('br-r').textContent = ''; $('br-r').className = ''; $('br-a').value = '';
        $('br-arow').hidden = q.kind === 'choice';
        $('br-ch').innerHTML = q.kind === 'choice' ? q.choices.map(c => `<button data-v="${TT.esc(c)}">${TT.esc(c)}</button>`).join('') : '';
      };
      segOn('br-ch', v => { s.pick = v; segSet('br-ch', v); });
      const check = () => {
        const q = s.q; if (!q) return;
        const ok = TT.br.isRight(q, q.kind === 'choice' ? s.pick : $('br-a').value);
        if (typeof ok === 'string') { $('br-r').textContent = ok; $('br-r').className = 'bad'; return; }
        $('br-r').textContent = (ok ? 'Correct! ' : `Not yet: the answer is ${q.kind === 'num' ? num(q.ans) : q.ans}. `) + q.why;
        $('br-r').className = ok ? 'ok' : 'bad';
      };
      $('br-chk').onclick = check; $('br-new').onclick = newQ; $('br-lvl').onchange = newQ; $('br-a').onkeydown = e => { if (e.key === 'Enter') check(); };

      const show = r => {
        s.rule = r; anim++;
        el.querySelectorAll('#br-rules button').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === r));
        $('br-pane').innerHTML = P[r].html; P[r].init(); newQ();
      };
      $('br-rules').onclick = e => { const b = e.target.closest('[data-r]'); if (b) show(b.dataset.r); };
      show(s.rule);
    }
  };
  // Printable worksheet questions (worksheet.js): the challenge above as plain text.
  TT.qmakers.biorules = { make: lv => { const key = (a, w) => String(typeof a === 'number' && !Number.isInteger(a) ? +a.toPrecision(6) : a) + (w && w.length <= 200 ? ' — ' + w : ''); const Q = TT.br.makeQ(TT.pick(TT.br.RULE_IDS), lv); return Q.choices ? { q: Q.q, a: String(Q.ans), choices: Q.choices.map(String) } : { q: Q.q, a: key(Q.ans, Q.why) }; } };
})(globalThis.TT = globalThis.TT || {});
