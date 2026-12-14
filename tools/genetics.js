(TT => {
  // Traits: alleles [first, second]; pheno(genotype) names the phenotype. Genotypes are written with the alleles sorted (A before a).
  TT.TRAITS = {
    height: { name: 'Pea plant height', al: ['T', 't'], pheno: g => g.includes('T') ? 'tall' : 'short', key: 'T = tall (dominant), t = short (recessive)' },
    seed: { name: 'Pea seed colour', al: ['Y', 'y'], pheno: g => g.includes('Y') ? 'yellow' : 'green', key: 'Y = yellow (dominant), y = green (recessive)' },
    cf: { name: 'Cystic fibrosis', al: ['F', 'f'], pheno: g => g === 'ff' ? 'has cystic fibrosis' : g === 'Ff' ? 'healthy carrier' : 'healthy, not a carrier', key: 'F = normal (dominant), f = cystic fibrosis (recessive). Ff people are healthy carriers.' },
    roan: { name: 'Cattle coat (codominance)', al: ['R', 'W'], pheno: g => ({ RR: 'red', WW: 'white', RW: 'roan (red and white hairs)' }[g]), key: 'Codominance: R = red, W = white. Neither allele is dominant, so RW shows BOTH colours: a roan coat.' },
    sex: { name: 'Sex (XX / XY)', al: ['X', 'Y'], pheno: g => g === 'XX' ? 'girl' : 'boy', key: 'Mothers are XX, so every egg has an X. Fathers are XY, so half the sperm carry X and half carry Y.' }
  };
  TT.geno = (a, b) => [a, b].sort().join('');
  TT.gametes = g => [...g];
  // 2 × 2 Punnett square: grid[i][j] = egg/sperm i,j; counts of genotypes and phenotypes out of 4.
  TT.punnett = (p1, p2, pheno) => {
    const g1 = TT.gametes(p1), g2 = TT.gametes(p2), grid = g1.map(a => g2.map(b => TT.geno(a, b))), genos = {}, phenos = {};
    grid.flat().forEach(g => { genos[g] = (genos[g] || 0) + 1; const p = pheno(g); phenos[p] = (phenos[p] || 0) + 1; });
    return { g1, g2, grid, genos, phenos };
  };
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  TT.ratio = ns => { const d = ns.reduce(gcd); return ns.map(n => n / d).join(' : '); };
  // Breed n offspring: each parent gives one allele at random. rng() in [0,1) can be swapped for tests.
  TT.breed = (p1, p2, n, rng = Math.random) => { const c = {}; for (let i = 0; i < n; i++) { const g = TT.geno(p1[rng() < 0.5 ? 0 : 1], p2[rng() < 0.5 ? 0 : 1]); c[g] = (c[g] || 0) + 1; } return c; };

  // Pedigree for a recessive condition (albinism): [id, sex, affected, x, y, genotype, reason]
  const PED = [
    ['I-1', 'm', 0, 110, 45, 'Aa', 'Unaffected, so he has at least one A. His son II-3 is affected (aa) and got one a from him, so he must be Aa.'],
    ['I-2', 'f', 1, 230, 45, 'aa', 'Affected by a recessive condition, so she must have two recessive alleles: aa.'],
    ['II-1', 'f', 0, 170, 140, 'Aa', 'Unaffected, so she has an A. Her mother is aa and can only pass on a, so she is Aa (a carrier).'],
    ['II-2', 'm', 0, 60, 140, 'Aa', 'He married into the family. Unaffected, but his son III-1 is affected (aa), so he passed on an a: Aa.'],
    ['II-3', 'm', 1, 330, 140, 'aa', 'Affected, so aa.'],
    ['III-1', 'm', 1, 60, 235, 'aa', 'Affected, so aa. Both his parents are unaffected: this is the clue that the allele is RECESSIVE. They are both carriers.'],
    ['III-2', 'f', 0, 170, 235, 'AA or Aa', 'Unaffected, so at least one A. From Aa × Aa she could be AA (1 in 3 chance) or Aa (2 in 3), since we know she is not aa. We cannot tell which.']
  ];


  // Challenge questions: makeQ(level 1–3, rng) → { q, ans (a percentage), tol, why }. Medium is the original question.
  const pk = (a, rng) => a[Math.floor(rng() * a.length)];
  const pct = x => +(x * 100).toFixed(2);
  TT.ge = {
    hard: [
      // Unaffected child of two carriers: chance it is a carrier is 2/3.
      rng => {
        const [k, who, carrier] = pk([['cf', 'healthy', 'a carrier (Ff)'], ['height', 'tall', 'heterozygous (Tt)'], ['seed', 'yellow', 'heterozygous (Yy)']], rng), t = TT.TRAITS[k], [A, a] = t.al;
        return { q: `${t.name}: ${t.key.split('.')[0]}. Two ${A}${a} parents have offspring. One offspring is ${who}. What is the chance (as a %) that it is ${carrier}? Give 1 decimal place.`, ans: 66.7, tol: 0.05,
          why: `Punnett square: ${A}${A}, ${A}${a}, ${A}${a}, ${a}${a}. ${who[0].toUpperCase() + who.slice(1)} rules out ${a}${a}, leaving 3 equally likely boxes, 2 of them ${A}${a}: 2/3 = 66.7%.` };
      },
      // Two (or three) children: multiply the chances.
      rng => {
        const [p1, p2, f, fs] = pk([['Ff', 'Ff', 1 / 4, '1/4'], ['Ff', 'ff', 1 / 2, '1/2']], rng), n = pk([2, 3], rng), ans = pct(f ** n);
        return { q: `Cystic fibrosis: F = normal (dominant), f = cystic fibrosis (recessive). Parents ${p1} × ${p2} plan to have ${n} children. What is the chance (as a %) that ALL ${n} have cystic fibrosis?`, ans, tol: 0.05,
          why: `Each child is independent, with a ${fs} chance of ff. Multiply: (${fs})^${n} = ${ans}%.` };
      },
      // Sex and a trait together.
      rng => {
        const [p2, f, fs] = pk([['Ff', 1 / 4, '1/4'], ['ff', 1 / 2, '1/2']], rng), sex = pk(['boy', 'girl'], rng), ans = pct(f / 2);
        return { q: `Cystic fibrosis: F = normal (dominant), f = cystic fibrosis (recessive). An Ff mother and an ${p2} father have a baby. What is the chance (as a %) that it is a ${sex} WITH cystic fibrosis?`, ans, tol: 0.05,
          why: `Chance of ff = ${fs}; chance of a ${sex} = 1/2 (XX × XY). Both must happen: ${fs} × 1/2 = ${ans}%.` };
      },
      // Test cross: find the unknown parent from the offspring, then predict a second cross.
      rng => {
        const k = pk(['height', 'seed'], rng), t = TT.TRAITS[k], [A, a] = t.al, het = rng() < 0.5, dom = t.pheno(A + A), rec = t.pheno(a + a);
        const g = het ? A + a : A + A, self = TT.punnett(g, g, t.pheno), ans = (self.phenos[rec] || 0) * 25;
        return { q: `${t.name}: ${t.key.split('.')[0]}. A ${dom} plant is crossed with a ${rec} plant. ${het ? `About half of the offspring are ${rec}` : `All 60 offspring are ${dom}`}. The same ${dom} parent is now self-pollinated. What percentage of its offspring are expected to be ${rec}?`, ans, tol: 0,
          why: `${het ? `${rec[0].toUpperCase() + rec.slice(1)} offspring (${a}${a}) got an ${a} from the ${dom} parent` : `No ${rec} offspring, so the ${dom} parent has no ${a} to give`}: it is ${g}. ${g} × ${g} gives ${ans}% ${rec}.` };
      },
      // ABO blood groups: codominance and multiple alleles.
      rng => {
        const G = ['IAIA', 'IAIO', 'IBIB', 'IBIO', 'IAIB', 'IOIO'], gr = g => g.includes('IA') && g.includes('IB') ? 'AB' : g.includes('IA') ? 'A' : g.includes('IB') ? 'B' : 'O';
        const m = pk(G, rng), d = pk(G, rng), al = g => [g.slice(0, 2), g.slice(2)], kids = al(m).flatMap(x => al(d).map(y => gr(x + y)));
        const want = rng() < 0.75 ? pk(kids, rng) : pk(['A', 'B', 'AB', 'O'], rng), n = kids.filter(x => x === want).length, sp = g => g.slice(0, 2) + ' ' + g.slice(2);
        return { q: `ABO blood groups: alleles IA and IB are codominant, and both are dominant to IO. A mother with genotype ${sp(m)} and a father with genotype ${sp(d)} have a child. What is the chance (as a %) that the child is blood group ${want}?`, ans: n * 25, tol: 0,
          why: `Gametes ${al(m).join(' or ')} × ${al(d).join(' or ')} give the 4 boxes: ${al(m).flatMap(x => al(d).map(y => `${x} ${y} (${gr(x + y)})`)).join(', ')}. ${n} of 4 are group ${want}: ${n * 25}%.` };
      }
    ],
    makeQ(lv, rng = Math.random, kind) {
      if (lv === 3) return TT.ge.hard[kind ?? Math.floor(rng() * TT.ge.hard.length)](rng);
      const k = pk(lv === 1 ? ['height', 'seed'] : ['height', 'seed', 'cf', 'roan'], rng), t = TT.TRAITS[k], [A, a] = t.al, o = [A + A, A + a, a + a];
      // Easy: one parent is always homozygous, and the hint says how to count.
      const p1 = lv === 1 ? pk([A + A, a + a], rng) : pk(o, rng), p2 = pk(o, rng), r = TT.punnett(p1, p2, t.pheno), want = pk(Object.keys(r.phenos), rng);
      return { q: `${t.name}: ${t.key.split('.')[0]}. A ${p1} parent is crossed with a ${p2} parent. What percentage of the offspring are expected to be ${want}?` + (lv === 1 ? ' (Hint: draw a 2 × 2 Punnett square. Each box is 25%.)' : ''),
        ans: r.phenos[want] * 25, tol: 0, why: '' };
    },
    ok: (Q, v) => Math.abs(parseFloat(v) - Q.ans) <= Q.tol + 1e-9
  };

  TT.tools.genetics = {
    name: 'Genetics lab', subject: 'Biology', level: 'Sec 3–4', blurb: 'Build Punnett squares, see genotype and phenotype ratios, breed thousands of offspring, and read a family pedigree.',
    mount(el) {
      const s = { t: 'height', p1: 'Tt', p2: 'Tt', n: 100, sel: 'III-1', tab: 'cross' };
      el.classList.add('ge-root');
      el.innerHTML = `<style>
        .ge-root [hidden]{display:none!important}
        .ge-sq td,.ge-sq th{text-align:center;font:600 24px Fredoka,sans-serif;border:2px solid var(--line);padding:10px}
        .ge-sq th{background:var(--soft);font-size:20px}.ge-sq td small{display:block;font:600 13px Nunito,sans-serif;opacity:.8}
        .ge-bar{display:grid;grid-template-columns:9em 1fr 4em;gap:6px;align-items:center;margin:4px 0}.ge-bar i{display:block;height:20px;border-radius:5px;background:var(--blue)}.ge-bar i.ge-x{background:var(--sun);height:8px}
        .ge-svg{width:100%;background:var(--soft);border-radius:14px}.ge-svg [data-p]{cursor:pointer}
        .ge-svg rect,.ge-svg circle{stroke:var(--ink);stroke-width:2.5;fill:var(--bg)}.ge-svg .ge-aff{fill:var(--ink)}.ge-svg .ge-on{stroke:var(--red);stroke-width:5}
        .ge-svg line{stroke:var(--ink);stroke-width:2}.ge-svg text{font:700 12px Nunito,sans-serif;fill:var(--ink);text-anchor:middle}
      </style>
      <div class="seg" role="group" aria-label="Section"><button data-tab="cross">Punnett square</button><button data-tab="ped">Pedigree</button></div>
      <div id="ge-cross" class="split" style="margin-top:12px">
        <div>
          <div class="row"><label for="ge-t">Trait</label><select id="ge-t">${Object.entries(TT.TRAITS).map(([k, t]) => `<option value="${k}">${t.name}</option>`).join('')}</select></div>
          <p class="note" id="ge-key"></p>
          <div class="row" id="ge-par"></div>
          <ol class="steps" id="ge-steps"></ol>
          <div class="scroll"><table class="ge-sq" id="ge-sq" style="width:auto"></table></div>
        </div>
        <div>
          <ul class="facts" id="ge-res"></ul>
          <div class="card"><b>Breed lots of offspring</b>
            <p class="note">Which gametes meet is random, like tossing two coins. The ratio is what you EXPECT on average.</p>
            <div class="row"><label for="ge-n">Offspring</label><select id="ge-n">${[4, 10, 100, 1000, 10000].map(n => `<option ${n === 100 ? 'selected' : ''}>${n}</option>`).join('')}</select><button class="pri" id="ge-go">Breed</button></div>
            <div id="ge-sim"></div><p id="ge-simn" class="note"></p></div>
        </div>
      </div>
      <div id="ge-ped" class="split" style="margin-top:12px">
        <div><svg id="ge-svg" class="ge-svg" viewBox="0 0 420 290" role="img" aria-label="Family pedigree. Click a person."></svg>
          <p class="note">□ male, ○ female, filled = has albinism. A horizontal line joins parents; their children hang below. Allele A = normal pigment (dominant), a = albinism (recessive).</p></div>
        <div><p class="big" id="ge-pw"></p><p id="ge-pr"></p>
          <p class="note">How to read a pedigree: (1) If two unaffected parents have an affected child, the allele is recessive and both parents are carriers. (2) Every affected person (recessive) is aa. (3) An unaffected person with an aa parent or an aa child must be Aa.</p></div>
      </div>
      <div class="card"><b>Challenge</b><p id="ge-q"></p>
        <div class="row"><input id="ge-a" aria-label="Your answer" inputmode="decimal" style="width:8em"><span>%</span><button class="pri" id="ge-chk">Check</button><button id="ge-new">New challenge</button>${TT.levelSel('ge')}</div>
        <p id="ge-r" aria-live="polite"></p></div>`;
      const $ = id => el.querySelector('#' + id);
      const T = () => TT.TRAITS[s.t], options = () => { const [A, a] = T().al; return [A + A, TT.geno(A, a), a + a]; };
      const cross = () => {
        const t = T(), sex = s.t === 'sex';
        if (sex) { s.p1 = 'XX'; s.p2 = 'XY'; }
        $('ge-t').value = s.t; $('ge-key').textContent = t.key;
        $('ge-par').innerHTML = sex ? '<b>Mother XX × Father XY</b>' : ['p1', 'p2'].map((k, i) => `<span>Parent ${i + 1}</span><div class="seg" role="group" aria-label="Parent ${i + 1} genotype">${options().map(g => `<button data-k="${k}" data-g="${g}" aria-pressed="${s[k] === g}">${g}</button>`).join('')}</div>`).join('<span style="font-size:24px">×</span>');
        const r = TT.punnett(s.p1, s.p2, t.pheno);
        $('ge-steps').innerHTML = `<li>Parents: ${s.p1} (${t.pheno(s.p1)}) × ${s.p2} (${t.pheno(s.p2)})</li><li>Gametes: each gamete gets ONE allele of each pair. ${sex ? 'Eggs' : 'Parent 1'}: ${[...new Set(r.g1)].join(' or ')}; ${sex ? 'sperm' : 'parent 2'}: ${[...new Set(r.g2)].join(' or ')}.</li><li>Punnett square: combine every gamete from one parent with every gamete from the other.</li>`;
        $('ge-sq').innerHTML = `<tr><th></th>${r.g2.map(g => `<th>${g}</th>`).join('')}</tr>` + r.grid.map((row, i) => `<tr><th>${r.g1[i]}</th>${row.map(g => `<td>${g}<small>${t.pheno(g)}</small></td>`).join('')}</tr>`).join('');
        const gk = Object.keys(r.genos).sort(), pk = Object.keys(r.phenos);
        $('ge-res').innerHTML = `<li>Genotypes: ${gk.map(g => `${r.genos[g]} ${g}`).join(', ')} → ratio <b>${TT.ratio(gk.map(g => r.genos[g]))}</b> (${gk.join(' : ')})</li><li>Phenotypes: ${pk.map(p => `${r.phenos[p]} ${p}`).join(', ')} → ratio <b>${TT.ratio(pk.map(p => r.phenos[p]))}</b></li>` +
          pk.map(p => `<li>Chance of ${p}: ${r.phenos[p]} in 4 = ${r.phenos[p] * 25}%</li>`).join('') +
          `<li>${s.t === 'roan' ? 'With codominance, the heterozygote shows both alleles, so there are 3 phenotypes and the phenotype ratio equals the genotype ratio.' : sex ? 'Each child has a 50% chance of being a boy, whatever the earlier children were: it is the father\'s sperm that decides.' : `Homozygous = two identical alleles (${options()[0]}, ${options()[2]}). Heterozygous = two different alleles (${options()[1]}). The dominant allele hides the recessive one, so ${options()[0]} and ${options()[1]} look the same.`}</li>`;
        $('ge-sim').innerHTML = ''; $('ge-simn').textContent = '';
      };
      $('ge-par').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { s[b.dataset.k] = b.dataset.g; cross(); } };
      $('ge-t').onchange = e => { s.t = e.target.value; const o = options(); s.p1 = s.p2 = o[1]; cross(); };
      $('ge-go').onclick = () => {
        const n = +$('ge-n').value, t = T(), c = TT.breed(s.p1, s.p2, n), r = TT.punnett(s.p1, s.p2, t.pheno), ph = {};
        Object.entries(c).forEach(([g, k]) => { const p = t.pheno(g); ph[p] = (ph[p] || 0) + k; });
        $('ge-sim').innerHTML = Object.keys(r.phenos).map(p => { const got = (ph[p] || 0) / n * 100, exp = r.phenos[p] * 25; return `<div class="ge-bar"><span>${p}</span><div><i style="width:${got}%"></i><i class="ge-x" style="width:${exp}%"></i></div><b>${got.toFixed(1)}%</b></div>`; }).join('') + '<p class="note">Blue = what happened, yellow = expected.</p>';
        $('ge-simn').textContent = `Got ${Object.keys(r.phenos).map(p => `${ph[p] || 0} ${p}`).join(', ')} out of ${n}. ${n < 100 ? 'With only a few offspring the result is often far from the expected ratio, just by chance.' : 'With many offspring, the result gets close to the expected ratio.'}`;
      };

      const ped = () => {
        const P = Object.fromEntries(PED.map(p => [p[0], p])), sh = ([id, sx, af, x, y]) => `<g data-p="${id}" role="button" tabindex="0" aria-label="${id}">${sx === 'm' ? `<rect x="${x - 16}" y="${y - 16}" width="32" height="32" class="${af ? 'ge-aff' : ''}${id === s.sel ? ' ge-on' : ''}"/>` : `<circle cx="${x}" cy="${y}" r="17" class="${af ? 'ge-aff' : ''}${id === s.sel ? ' ge-on' : ''}"/>`}<text x="${x}" y="${y + 32}">${id}</text></g>`;
        const mate = (a, b) => `<line x1="${P[a][3] + 17}" y1="${P[a][4]}" x2="${P[b][3] - 17}" y2="${P[b][4]}"/>`;
        const kids = (a, b, ks) => { const mx = (P[a][3] + P[b][3]) / 2, y = P[a][4], ky = P[ks[0]][4] - 30, xs = ks.map(k => P[k][3]); return `<line x1="${mx}" y1="${y}" x2="${mx}" y2="${ky}"/><line x1="${Math.min(mx, ...xs)}" y1="${ky}" x2="${Math.max(mx, ...xs)}" y2="${ky}"/>` + xs.map(x => `<line x1="${x}" y1="${ky}" x2="${x}" y2="${ky + 13}"/>`).join(''); };
        $('ge-svg').innerHTML = mate('I-1', 'I-2') + kids('I-1', 'I-2', ['II-1', 'II-3']) + mate('II-2', 'II-1') + kids('II-2', 'II-1', ['III-1', 'III-2']) + ['I', 'II', 'III'].map((g, i) => `<text x="16" y="${50 + i * 95}" style="font-size:16px">${g}</text>`).join('') + PED.map(sh).join('');
        const p = P[s.sel]; $('ge-pw').textContent = `${p[0]}: ${p[5]}`; $('ge-pr').textContent = p[6];
      };
      const pp = e => { const g = e.target.closest('[data-p]'); if (g) { s.sel = g.dataset.p; ped(); } };
      $('ge-svg').onclick = pp; $('ge-svg').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pp(e); } };
      const tabs = () => { $('ge-cross').hidden = s.tab !== 'cross'; $('ge-ped').hidden = s.tab !== 'ped'; el.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === s.tab)); };
      el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { s.tab = b.dataset.tab; tabs(); });

      let Q;
      const newQ = () => { Q = TT.ge.makeQ(TT.level('ge')); $('ge-q').textContent = Q.q; $('ge-a').value = ''; $('ge-r').textContent = ''; };
      $('ge-new').onclick = newQ; $('ge-lvl').onchange = newQ;
      $('ge-chk').onclick = () => { const ok = TT.ge.ok(Q, $('ge-a').value); $('ge-r').textContent = ok ? 'Correct, well done!' + (Q.why ? ' ' + Q.why : '') : `Not yet: ${Q.ans}%. ` + (Q.why || 'Draw the Punnett square: each of the 4 boxes is 25%.'); $('ge-r').className = ok ? 'ok' : 'bad'; };
      cross(); ped(); tabs(); newQ();
    }
  };
  // Printable worksheet questions (worksheet.js): the challenge above as plain text.
  TT.qmakers.genetics = { make: lv => { const key = (a, w) => String(typeof a === 'number' && !Number.isInteger(a) ? +a.toPrecision(6) : a) + (w && w.length <= 200 ? ' — ' + w : ''); const Q = TT.ge.makeQ(lv), pc = typeof Q.ans === 'number' ? Q.ans + '%' : Q.ans; return { q: Q.q, a: key(pc, Q.why) }; } };
})(globalThis.TT = globalThis.TT || {});
