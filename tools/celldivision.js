(TT => {
  // ===== Pure logic (TT.cd), tested by checks/celldivision.js =====
  const cd = TT.cd = TT.cd || {};
  // Convention: chromosome number = number of centromeres in one cell; DNA in units of C (the DNA in one haploid set, G1 diploid cell = 2C).
  // c: chromosomes as a multiple of n; d: DNA in C; cells: cells at the end of the stage.
  const st = (id, name, c, d, cells, desc) => ({ id, name, c, d, cells, desc });
  const INTER = [
    st('g1', 'Interphase (G1)', 2, 2, 1, 'The cell grows and makes proteins and organelles. Chromosomes are long, thin chromatin and cannot be seen. Each chromosome is one DNA molecule.'),
    st('s', 'Interphase (S)', 2, 4, 1, 'DNA replication (semi-conservative): each chromosome is copied, giving two identical sister chromatids joined at the centromere. DNA content doubles, chromosome number does not.'),
    st('g2', 'Interphase (G2)', 2, 4, 1, 'The cell keeps growing and checks the copied DNA before division.'),
  ];
  cd.stages = {
    mitosis: [...INTER,
      st('pro', 'Prophase', 2, 4, 1, 'Chromosomes condense and become visible, each as two sister chromatids. Centrioles move to opposite poles and the spindle forms. The nucleolus disappears and the nuclear envelope breaks down.'),
      st('meta', 'Metaphase', 2, 4, 1, 'Chromosomes line up singly on the metaphase plate (equator). Spindle fibres from opposite poles attach to the kinetochore at each centromere.'),
      st('ana', 'Anaphase', 4, 4, 1, 'Centromeres split and the sister chromatids are pulled to opposite poles, centromere first, as the spindle fibres shorten. Each chromatid is now a chromosome, so the cell briefly holds 4n chromosomes.'),
      st('telo', 'Telophase and cytokinesis', 2, 2, 2, 'Chromosomes reach the poles and decondense; a nuclear envelope reforms around each set. Cytokinesis splits the cytoplasm: two genetically identical diploid cells.'),
    ],
    meiosis: [...INTER,
      st('pro1', 'Prophase I', 2, 4, 1, 'Homologous chromosomes pair up (synapsis) to form bivalents. Non-sister chromatids cross over at chiasmata and swap equal pieces: new combinations of alleles.'),
      st('meta1', 'Metaphase I', 2, 4, 1, 'Bivalents line up in pairs on the equator. Each pair lines up independently of the others (independent assortment): which homologue faces which pole is random.'),
      st('ana1', 'Anaphase I', 2, 4, 1, 'Homologous chromosomes separate to opposite poles. Centromeres do not split: each chromosome still has two chromatids.'),
      st('telo1', 'Telophase I', 1, 2, 2, 'Two cells, each with one chromosome from each homologous pair: haploid (n). Each chromosome still has two chromatids, which are no longer identical after crossing over.'),
      st('pro2', 'Prophase II', 1, 2, 2, 'In each cell a new spindle forms and the nuclear envelope breaks down. There is no DNA replication before meiosis II.'),
      st('meta2', 'Metaphase II', 1, 2, 2, 'Chromosomes line up singly on the equator of each cell, at right angles to the first spindle.'),
      st('ana2', 'Anaphase II', 2, 2, 2, 'Centromeres split and sister chromatids separate to opposite poles. Because of crossing over the chromatids differ, so this is a second round of assortment.'),
      st('telo2', 'Telophase II', 1, 1, 4, 'Four haploid cells, each genetically different, with half the chromosome number and a quarter of the DNA of the G2 cell.'),
    ],
  };
  // Row of the chromosome/DNA table for a species with diploid number twoN.
  cd.row = (s, twoN) => ({ chr: s.c * twoN / 2, ploidy: s.c === 1 ? 'n' : s.c === 2 ? '2n' : '4n', dna: s.d, cells: s.cells });
  cd.combos = n => 2 ** n; // independent assortment alone, before crossing over

  // ---- Drawing data for the 2n = 4 model: two homologous pairs (A long, B short), maternal 'm' and paternal 'p'. ----
  // An item is a chromosome: {x, y, len, cts: chromatids [{par, tip}], rot}. Positions relative to the cell centre.
  const LEN = { A: 58, B: 34 };
  const chromatids = (h, n, crossed) => {
    const par = h[1], other = par === 'm' ? 'p' : 'm';
    if (!crossed || h[0] !== 'A') return Array(n).fill(0).map(() => ({ par }));
    // Crossing over in pair A between the two inner (non-sister) chromatids.
    const two = par === 'm' ? [{ par }, { par, tip: other }] : [{ par, tip: other }, { par }];
    return n === 2 ? two : null;
  };
  const it = (h, x, y, n, crossed, rot = 0, k = 1) => ({ h, x, y, len: LEN[h[0]] * k, cts: chromatids(h, n, crossed), rot });
  const one = (h, x, y, which, crossed, k = 1) => ({ h, x, y, len: LEN[h[0]] * k, cts: [chromatids(h, 2, crossed)[which]], rot: 0 });
  const HS = ['Am', 'Ap', 'Bm', 'Bp'];
  const cell = (cx, cy, r, items, o = {}) => ({ cx, cy, r, items, ...o });
  // orient: [pair A maternal on the left?, pair B maternal on the left?]
  cd.scene = (proc, id, orient = [true, true]) => {
    if (['g1', 's', 'g2'].includes(id)) return [cell(260, 170, 150, [], { nucleus: true, chromatin: true })];
    if (proc === 'mitosis') {
      const ys = [-105, -40, 20, 65];
      if (id === 'pro') return [cell(260, 170, 150, [it('Am', -60, -30, 2, 0, 20), it('Ap', 50, 30, 2, 0, -30), it('Bm', -30, 50, 2, 0, 60), it('Bp', 40, -50, 2, 0, -10)], { nucleus: 'broken' })];
      if (id === 'meta') return [cell(260, 170, 150, HS.map((h, i) => it(h, 0, ys[i], 2)), { spindle: true })];
      if (id === 'ana') return [cell(260, 170, 150, HS.flatMap((h, i) => [one(h, -80, ys[i], 0), one(h, 80, ys[i], 1)]), { spindle: true })];
      return [-1, 1].map((s, w) => cell(260 + s * 120, 170, 105, HS.map((h, i) => one(h, -45 + i * 30, 0, w)), { nucleus: true }));
    }
    const left = [orient[0] ? 'Am' : 'Ap', orient[1] ? 'Bm' : 'Bp'], right = [orient[0] ? 'Ap' : 'Am', orient[1] ? 'Bp' : 'Bm'], ys = [-50, 50];
    if (id === 'pro1') return [cell(260, 170, 150, [it('Am', -55, 0, 2, 1), it('Ap', -33, 0, 2, 1), it('Bm', 35, 0, 2, 1), it('Bp', 57, 0, 2, 1)], { nucleus: 'broken', chiasma: [-44, 0] })];
    if (id === 'meta1') return [cell(260, 170, 150, [0, 1].flatMap(p => [it(left[p], -16, ys[p], 2, 1), it(right[p], 16, ys[p], 2, 1)]), { spindle: true })];
    if (id === 'ana1') return [cell(260, 170, 150, [0, 1].flatMap(p => [it(left[p], -95, ys[p], 2, 1), it(right[p], 95, ys[p], 2, 1)]), { spindle: true })];
    const halves = [left, right];
    if (id === 'telo1' || id === 'pro2') return halves.map((hs, w) => cell(140 + w * 240, 170, 105, hs.map((h, i) => it(h, -25 + i * 50, 0, 2, 1, id === 'pro2' ? 25 : 0)), { nucleus: id === 'telo1' ? true : 'broken' }));
    if (id === 'meta2') return halves.map((hs, w) => cell(140 + w * 240, 170, 105, hs.map((h, i) => it(h, 0, -35 + i * 70, 2, 1)), { spindle: true }));
    if (id === 'ana2') return halves.map((hs, w) => cell(140 + w * 240, 170, 105, hs.flatMap((h, i) => [one(h, -55, -35 + i * 70, 0, 1), one(h, 55, -35 + i * 70, 1, 1)]), { spindle: true }));
    return halves.flatMap((hs, w) => [0, 1].map(c => cell(140 + w * 240, 92 + c * 160, 72, hs.map((h, i) => one(h, -16 + i * 32, 0, c, 1, 0.75)), { nucleus: true })));
  };
  // The four gametes' chromatids, as strings like "Am Bp" with "*" on a recombinant chromatid.
  cd.gametes = orient => cd.scene('meiosis', 'telo2', orient).map(c => c.items.map(i => i.h + (i.cts[0].tip ? '*' : '')).join(' '));

  // ===== UI =====
  const COL = { m: '#e03131', p: '#1c7ed6' };
  const CSS = `.cd-root .seg button,.cd-root .chip{min-height:44px}.cd-root .chips{margin:4px 0 10px}
    .cd-svg{width:100%;display:block;background:#fff;border:2px solid var(--line);border-radius:16px}
    .cd-svg text{font:700 14px Nunito,sans-serif;fill:#14161f;text-anchor:middle}
    .cd-root h3{margin:6px 0;font:600 clamp(22px,3vw,30px)/1.2 Fredoka,sans-serif}.cd-root p.cd-d{font-size:clamp(16px,1.8vw,19px)}
    .cd-key span{display:inline-block;width:14px;height:14px;border-radius:3px;vertical-align:-2px;margin:0 4px 0 10px}`;
  const drawItem = i => {
    const n = i.cts.length, w = 9;
    const g = i.cts.map((c, k) => {
      const x = n === 2 ? (k ? 1.5 : -w - 1.5) : -w / 2, top = -i.len / 2;
      return `<rect x="${x}" y="${top}" width="${w}" height="${i.len}" rx="4.5" fill="${COL[c.par]}" stroke="#212529" stroke-width="1"/>` +
        (c.tip ? `<rect x="${x}" y="${top + i.len * 0.62}" width="${w}" height="${i.len * 0.38}" rx="4.5" fill="${COL[c.tip]}" stroke="#212529" stroke-width="1"/>` : '');
    }).join('');
    return `<g transform="translate(${i.x} ${i.y}) rotate(${i.rot})">${g}<circle r="${n === 2 ? 4.5 : 3}" fill="#fff" stroke="#212529" stroke-width="1.2"/></g>`;
  };
  const CHROMATIN = 'M-40 -10c10-25 30 5 45-15s25 20 5 30-30-5-40 15 25 20 35 0M-30 25c15 5 10-20 30-15M10 -35c15 0 5 20 25 15';
  const drawScene = cells => cells.map(c => {
    let g = `<g transform="translate(${c.cx} ${c.cy})"><ellipse rx="${c.r}" ry="${c.r * 0.82}" fill="#fff4e6" stroke="#d9480f" stroke-width="2.5"/>`;
    if (c.spindle) {
      const px = c.r * 0.85;
      g += `<line x1="0" y1="${-c.r * 0.7}" x2="0" y2="${c.r * 0.7}" stroke="#adb5bd" stroke-dasharray="5 5"/>`;
      c.items.forEach(i => [-px, px].forEach(p => { if (Math.abs(i.x) > 30 && Math.sign(i.x) !== Math.sign(p)) return; g += `<line x1="${p}" y1="0" x2="${i.x}" y2="${i.y}" stroke="#74b816" stroke-width="1.2" opacity=".8"/>`; }));
      g += `<circle cx="${-px}" r="5" fill="#74b816"/><circle cx="${px}" r="5" fill="#74b816"/>`;
    }
    if (c.nucleus) g += `<circle r="${c.r * 0.55}" fill="${c.nucleus === 'broken' ? 'none' : '#fff9db'}" stroke="#868e96" stroke-width="2" ${c.nucleus === 'broken' ? 'stroke-dasharray="10 8"' : ''}/>`;
    if (c.chromatin) g += `<path d="${CHROMATIN}" fill="none" stroke="${COL.m}" stroke-width="2"/><path d="${CHROMATIN}" transform="rotate(150) scale(.9)" fill="none" stroke="${COL.p}" stroke-width="2"/>`;
    g += c.items.map(drawItem).join('');
    if (c.chiasma) g += `<circle cx="${c.chiasma[0]}" cy="${c.chiasma[1] + 10}" r="13" fill="none" stroke="#f59f00" stroke-width="3"/><text x="${c.chiasma[0]}" y="${c.chiasma[1] + 62}">chiasma</text>`;
    return g + '</g>';
  }).join('');

  TT.tools.celldivision = {
    name: 'Mitosis and meiosis', subject: 'Biology', level: 'JC1–2',
    blurb: 'Step through mitosis and meiosis with homologous pairs coloured, crossing over and independent assortment, chromosome number and DNA content per cell, and a which-stage quiz.',
    mount(el) {
      const TABS = [['mitosis', 'Mitosis'], ['meiosis', 'Meiosis'], ['graph', 'Chromosomes and DNA'], ['quiz', 'Which stage?']];
      el.innerHTML = `<div class="cd-root"><style>${CSS}</style>
        <div class="seg" id="cd-tabs" role="group" aria-label="Choose a view">${TABS.map(([k, t]) => `<button data-k="${k}" aria-pressed="false">${t}</button>`).join('')}</div><div id="cd-body"></div>
        <p class="note cd-key">Model cell with 2n = 4:<span style="background:${COL.m}"></span>from the mother<span style="background:${COL.p}"></span>from the father. Long and short chromosomes are the two homologous pairs.</p></div>`;
      const $ = id => el.querySelector('#' + id);
      let orient = [true, true];

      const stepTab = proc => {
        const S = cd.stages[proc]; let i = 0;
        $('cd-body').innerHTML = `<div class="split"><div><svg class="cd-svg" id="cd-pic" viewBox="0 0 520 340" role="img"></svg></div>
          <div class="panel"><div class="row"><button id="cd-prev">◀ Back</button><button class="pri" id="cd-next">Next ▶</button>${proc === 'meiosis' ? '<button id="cd-or">Shuffle the line-up</button>' : ''}</div>
          <div class="chips seg" id="cd-st" role="group" aria-label="Stage">${S.map((s, k) => `<button class="chip" data-v="${k}" aria-pressed="${k === 0}">${s.name}</button>`).join('')}</div>
          <h3 id="cd-name"></h3><p class="cd-d" id="cd-desc"></p><table><tr><th>Chromosomes per cell</th><td id="cd-chr"></td></tr><tr><th>DNA per cell</th><td id="cd-dna"></td></tr><tr><th>Cells</th><td id="cd-cells"></td></tr></table>
          <p class="note" id="cd-extra"></p></div></div>`;
        const show = () => {
          const s = S[i], r = cd.row(s, 4);
          $('cd-pic').innerHTML = drawScene(cd.scene(proc, s.id, orient)); $('cd-pic').setAttribute('aria-label', s.name);
          $('cd-name').textContent = s.name; $('cd-desc').textContent = s.desc;
          $('cd-chr').textContent = `${r.chr} (${r.ploidy})`; $('cd-dna').textContent = s.id === 's' ? '2C → 4C' : r.dna + 'C'; $('cd-cells').textContent = r.cells;
          $('cd-st').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === i));
          $('cd-prev').disabled = i === 0; $('cd-next').disabled = i === S.length - 1;
          $('cd-extra').textContent = proc === 'meiosis' ? `Independent assortment alone gives 2ⁿ combinations: ${cd.combos(2)} for n = 2, ${cd.combos(23).toLocaleString()} for humans (n = 23). Crossing over adds many more. Gametes now: ${cd.gametes(orient).join(' | ').replace(/\*/g, '′')} (′ = recombinant).` : 'Mitosis keeps the chromosome number: the two daughter cells are genetically identical to the parent cell.';
        };
        $('cd-prev').onclick = () => { i--; show(); }; $('cd-next').onclick = () => { i++; show(); };
        $('cd-st').querySelectorAll('button').forEach(b => b.onclick = () => { i = +b.dataset.v; show(); });
        if ($('cd-or')) $('cd-or').onclick = () => { orient = [Math.random() < .5, Math.random() < .5]; if (i < S.findIndex(s => s.id === 'meta1')) i = S.findIndex(s => s.id === 'meta1'); show(); };
        show();
      };

      const graphTab = () => {
        let proc = 'meiosis', twoN = 46;
        $('cd-body').innerHTML = `<div class="panel wide"><div class="row"><div class="seg" id="cd-p" role="group" aria-label="Process"><button data-v="mitosis" aria-pressed="false">Mitosis</button><button data-v="meiosis" aria-pressed="true">Meiosis</button></div>
          <div class="seg" id="cd-n" role="group" aria-label="Species">${[[46, 'Human 2n = 46'], [8, 'Fruit fly 2n = 8'], [4, 'Model 2n = 4']].map(([v, t]) => `<button data-v="${v}" aria-pressed="${v === twoN}">${t}</button>`).join('')}</div></div>
          <svg class="cd-svg" id="cd-pic" viewBox="0 0 640 300" role="img" aria-label="DNA content per cell through the cell cycle"></svg><div class="scroll"><table id="cd-tab"></table></div>
          <p class="note">Chromosome number counts centromeres, so it doubles briefly in anaphase (mitosis) and anaphase II. DNA content is in C, the DNA of one haploid set: a G1 cell has 2C.</p></div>`;
        const draw = () => {
          const S = cd.stages[proc], W = 560 / S.length, Y = v => 250 - v * 50;
          let g = `<line x1="60" y1="250" x2="625" y2="250" stroke="#14161f" stroke-width="2"/><line x1="60" y1="250" x2="60" y2="30" stroke="#14161f" stroke-width="2"/><text x="24" y="140" transform="rotate(-90 24 140)">DNA per cell</text>`;
          [1, 2, 4].forEach(v => g += `<text x="48" y="${Y(v) + 5}" style="text-anchor:end">${v}C</text><line x1="60" y1="${Y(v)}" x2="625" y2="${Y(v)}" stroke="#e9ecef"/>`);
          let d = `M60 ${Y(2)}`;
          S.forEach((s, k) => { const x0 = 60 + k * W; d += s.id === 's' ? `L${x0 + W} ${Y(4)}` : `L${x0} ${Y(s.d)}L${x0 + W} ${Y(s.d)}`;
            g += `<text x="${x0 + W / 2}" y="${270 + (k % 2) * 16}" style="font-size:11px">${s.name.replace(/Interphase \((\w+)\)/, '$1').replace(' and cytokinesis', '')}</text>`; });
          g += `<path d="${d}" fill="none" stroke="#7048e8" stroke-width="4" stroke-linejoin="round"/>`;
          $('cd-pic').innerHTML = g;
          $('cd-tab').innerHTML = `<tr><th>Stage</th><th>Chromosomes per cell</th><th>DNA per cell</th><th>Cells</th></tr>` + S.map(s => { const r = cd.row(s, twoN); return `<tr><td>${s.name}</td><td>${r.chr} (${r.ploidy})</td><td>${s.id === 's' ? '2C → 4C' : r.dna + 'C'}</td><td>${r.cells}</td></tr>`; }).join('');
        };
        const seg = (id, fn) => $(id).querySelectorAll('button').forEach(b => b.onclick = () => { $(id).querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); fn(b.dataset.v); draw(); });
        seg('cd-p', v => proc = v); seg('cd-n', v => twoN = +v); draw();
      };

      const quizTab = () => {
        const pool = [...cd.stages.mitosis.filter(s => !['g1', 's', 'g2'].includes(s.id)).map(s => ['mitosis', s]), ...cd.stages.meiosis.filter(s => !['g1', 's', 'g2'].includes(s.id)).map(s => ['meiosis', s]), ['mitosis', cd.stages.mitosis[0]]];
        const label = ([p, s]) => s.id === 'g1' ? 'Interphase' : p === 'mitosis' ? s.name + ' (mitosis)' : s.name;
        let Q, pick, score = 0, n = 0;
        $('cd-body').innerHTML = `<div class="split"><div><svg class="cd-svg" id="cd-pic" viewBox="0 0 520 340" role="img" aria-label="A dividing cell"></svg></div>
          <div class="panel"><div class="card"><b>Which stage is this?</b><div class="seg" id="cd-o" role="group" aria-label="Answer choices" style="margin-top:8px"></div>
          <div class="row"><button class="pri" id="cd-chk">Check</button><button id="cd-new">Next cell</button></div><p id="cd-r" aria-live="polite"></p><p class="note" id="cd-sc"></p></div></div></div>`;
        const newQ = () => {
          Q = TT.pick(pool); pick = null; const a = label(Q);
          $('cd-pic').innerHTML = drawScene(cd.scene(Q[0], Q[1].id, [Math.random() < .5, Math.random() < .5]));
          const opts = TT.shuffle([a, ...TT.shuffle([...new Set(pool.map(label))].filter(x => x !== a)).slice(0, 3)]);
          $('cd-o').innerHTML = opts.map(o => `<button aria-pressed="false" data-o="${o}">${o}</button>`).join(''); $('cd-r').textContent = ''; $('cd-r').className = '';
          $('cd-o').querySelectorAll('button').forEach(b => b.onclick = () => { pick = b.dataset.o; $('cd-o').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); });
        };
        $('cd-chk').onclick = () => {
          if (!pick) { $('cd-r').textContent = 'Pick an answer first.'; return; }
          const a = label(Q), ok = pick === a; n++; if (ok) score++;
          $('cd-r').textContent = (ok ? 'Correct! ' : `Not quite: this is ${a}. `) + Q[1].desc; $('cd-r').className = ok ? 'ok' : 'bad'; $('cd-sc').textContent = `Score: ${score} / ${n}`;
        };
        $('cd-new').onclick = newQ; newQ();
      };

      const tabs = { mitosis: () => stepTab('mitosis'), meiosis: () => stepTab('meiosis'), graph: graphTab, quiz: quizTab };
      const go = k => { $('cd-tabs').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); tabs[k](); };
      $('cd-tabs').querySelectorAll('button').forEach(b => b.onclick = () => go(b.dataset.k));
      go('mitosis');
    }
  };
})(globalThis.TT = globalThis.TT || {});
