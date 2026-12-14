(TT => {
  // ---- Pure logic (TT.trans), tested by checks/transition.js ----
  // Atoms Sc–Zn: [symbol, name, 3d electrons, 4s electrons, common oxidation states (typical)]. Cr and Cu are the exceptions (half-full / full 3d).
  const EL = [['Sc', 'scandium', 1, 2, [3]], ['Ti', 'titanium', 2, 2, [2, 3, 4]], ['V', 'vanadium', 3, 2, [2, 3, 4, 5]], ['Cr', 'chromium', 5, 1, [2, 3, 6]],
    ['Mn', 'manganese', 5, 2, [2, 3, 4, 6, 7]], ['Fe', 'iron', 6, 2, [2, 3]], ['Co', 'cobalt', 7, 2, [2, 3]], ['Ni', 'nickel', 8, 2, [2]], ['Cu', 'copper', 10, 1, [1, 2]], ['Zn', 'zinc', 10, 2, [2]]];
  const SUP = n => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  const tr = TT.trans = {
    EL,
    // Electrons of the ion with charge q: 4s electrons are removed first, then 3d. null if q is impossible.
    ion: (sym, q) => {
      const e = EL.find(x => x[0] === sym); if (!e || q < 0 || q > e[2] + e[3]) return null;
      const s = Math.max(0, e[3] - q), d = e[2] - Math.max(0, q - e[3]); return { d, s };
    },
    config: ({ d, s }, full) => (full ? '1s² 2s² 2p⁶ 3s² 3p⁶' : '[Ar]') + ` 3d${SUP(d)}` + (s ? ` 4s${SUP(s)}` : ''),
    ionName: (sym, q) => sym + (q ? (q > 1 ? SUP(q) : '') + '⁺' : ''),
    // Hund's rule: arrows in the five 3d boxes, e.g. d⁶ → ['↑↓','↑','↑','↑','↑'].
    boxes: d => [0, 1, 2, 3, 4].map(i => (d > i ? '↑' : '') + (d > i + 5 ? '↓' : '')),
    unpaired: d => d <= 5 ? d : 10 - d,
    // Syllabus 13(a): a d-block element whose atom has an incomplete d subshell, or which forms a cation with one.
    isTransition: sym => { const e = EL.find(x => x[0] === sym); return e[2] < 10 || e[4].some(q => { const r = tr.ion(sym, q); return r.d > 0 && r.d < 10; }); },
    // Octahedral splitting (weak-field, high-spin filling): lower set of 3, upper set of 2. Returns [lower3, upper2] electron counts per orbital.
    octFill: d => { const lo = [0, 0, 0], up = [0, 0]; const order = [lo, lo, lo, up, up, lo, lo, lo, up, up], idx = [0, 1, 2, 0, 1, 0, 1, 2, 0, 1]; for (let i = 0; i < d; i++) order[i][idx[i]]++; return [lo, up]; },
    coloured: d => d > 0 && d < 10,   // a d–d transition needs a d electron and a space in the upper set
    // Six-colour wheel; complementary colours sit opposite.
    WHEEL: [['red', '#e8202a'], ['orange', '#f7901e'], ['yellow', '#f5d90a'], ['green', '#2fae4a'], ['blue', '#2f6fe0'], ['violet', '#7a3fb8']],
    complement: c => { const i = tr.WHEEL.findIndex(w => w[0] === c); return tr.WHEEL[(i + 3) % 6][0]; },
  };
  // Complexes: [formula html, ion symbol, charge, shape, colour seen, swatch, colour absorbed (wheel), source]
  const DB = 'Data Booklet', TY = 'typical value';
  const CX = {
    cuaq: ['[Cu(H₂O)₆]²⁺', 'Cu', 2, 'octahedral', 'blue', '#6fb3ea', 'orange', TY],
    cunh3: ['[Cu(NH₃)₄(H₂O)₂]²⁺', 'Cu', 2, 'octahedral', 'dark blue', '#1d3fc4', 'orange', DB],
    cucl: ['[CuCl₄]²⁻', 'Cu', 2, 'tetrahedral', 'yellow (the mixture looks green)', '#d6cf3c', 'violet', TY],
    coaq: ['[Co(H₂O)₆]²⁺', 'Co', 2, 'octahedral', 'pink', '#f2a2bf', 'green', TY],
    cocl: ['[CoCl₄]²⁻', 'Co', 2, 'tetrahedral', 'blue', '#2a55d6', 'orange', TY],
    conh3: ['[Co(NH₃)₆]²⁺', 'Co', 2, 'octahedral', 'pale yellow-brown', '#dcc58c', 'violet', TY],
    tiaq: ['[Ti(H₂O)₆]³⁺', 'Ti', 3, 'octahedral', 'violet', '#8e5bd1', 'yellow', TY],
    feaq: ['[Fe(H₂O)₆]²⁺', 'Fe', 2, 'octahedral', 'pale green', '#b6dea0', 'red', TY],
    niaq: ['[Ni(H₂O)₆]²⁺', 'Ni', 2, 'octahedral', 'green', '#4fb35a', 'red', TY],
    znaq: ['[Zn(H₂O)₆]²⁺', 'Zn', 2, 'octahedral', 'colourless', '#f4f6f8', null, TY],
    scaq: ['[Sc(H₂O)₆]³⁺', 'Sc', 3, 'octahedral', 'colourless', '#f4f6f8', null, TY],
  };
  // Ligand exchange: [from, to, what you add, equation, observation, source]
  const LX = [
    ['cuaq', 'cunh3', 'NH₃(aq), a little then excess', '[Cu(H₂O)₆]²⁺ + 4NH₃ ⇌ [Cu(NH₃)₄(H₂O)₂]²⁺ + 4H₂O', 'A blue ppt. of Cu(OH)₂ forms first; it dissolves in excess NH₃(aq) giving a dark blue solution.', DB],
    ['cuaq', 'cucl', 'concentrated HCl', '[Cu(H₂O)₆]²⁺ + 4Cl⁻ ⇌ [CuCl₄]²⁻ + 6H₂O', 'Blue solution turns green, then yellow-green with more HCl. Adding water reverses it.', TY],
    ['coaq', 'cocl', 'concentrated HCl', '[Co(H₂O)₆]²⁺ + 4Cl⁻ ⇌ [CoCl₄]²⁻ + 6H₂O', 'Pink solution turns blue. Adding water turns it pink again; warming favours blue.', TY],
    ['coaq', 'conh3', 'NH₃(aq), excess', '[Co(H₂O)₆]²⁺ + 6NH₃ ⇌ [Co(NH₃)₆]²⁺ + 6H₂O', 'A blue ppt. forms first, then dissolves in excess NH₃(aq) giving a pale yellow-brown solution that darkens in air (oxidised to Co³⁺).', TY],
  ];
  tr.CX = CX; tr.LX = LX;

  // Challenge {q, a, o, why}, multiple choice. 1 Easy: atoms. 2 Medium: ions. 3 Hard: oxidation state + d count, colour reasoning, definitions.
  const uq = a => [...new Set(a.map(String))];
  const ionsOf = () => EL.flatMap(([x, , , , qs]) => qs.map(q => [x, q]));
  // [formula, metal, oxidation state]: the charge balance gives the state (ligand charges: H₂O, NH₃, CO 0; Cl⁻, CN⁻, OH⁻ −1; O²⁻ −2).
  const CPX = [['MnO₄⁻', 'Mn', 7], ['Cr₂O₇²⁻', 'Cr', 6], ['CrO₄²⁻', 'Cr', 6], ['[Fe(CN)₆]³⁻', 'Fe', 3], ['[Fe(CN)₆]⁴⁻', 'Fe', 2], ['[CuCl₄]²⁻', 'Cu', 2], ['[Co(NH₃)₆]³⁺', 'Co', 3],
    ['[Cr(H₂O)₆]³⁺', 'Cr', 3], ['VO₂⁺', 'V', 5], ['VO²⁺', 'V', 4], ['[Ni(CO)₄]', 'Ni', 0], ['[CoCl₄]²⁻', 'Co', 2], ['[Cu(NH₃)₄(H₂O)₂]²⁺', 'Cu', 2], ['MnO₂', 'Mn', 4], ['[Fe(H₂O)₆]³⁺', 'Fe', 3]];
  tr.CPX = CPX;
  tr.makeQ = lv => {
    if (lv === 1) {
      const [x, nm, d, s4] = TT.pick(EL), k = TT.rint(0, 1);
      if (k) return { q: `How many 3d electrons does a ${nm} atom have?`, a: String(d), o: uq([d, d + 1, d - 1 < 0 ? d + 2 : d - 1, d + s4, 10 - d]).slice(0, 4), why: `${x}: ${tr.config({ d, s: s4 })}${x === 'Cr' || x === 'Cu' ? ' (an exception: a half-full or full 3d is more stable)' : ''}.` };
      const c = TT.pick(Object.values(CX)), col = c[4] !== 'colourless';
      return { q: `Is ${c[0]} coloured or colourless?`, a: col ? 'coloured' : 'colourless', o: ['coloured', 'colourless'], why: `It is ${c[4]}. ${col ? 'The metal ion has a partly filled 3d subshell.' : 'The metal ion has an empty or full 3d subshell, so no d–d transition is possible.'}` };
    }
    if (lv === 2) {
      const [x, q] = TT.pick(ionsOf().filter(([, q]) => q > 0)), r = tr.ion(x, q), a = tr.config(r);
      if (TT.rint(0, 1)) {
        const e = EL.find(y => y[0] === x), wrong = [tr.config({ d: Math.max(0, e[2] - q), s: e[3] }), tr.config({ d: r.d, s: 2 }), tr.config({ d: r.d - 1 >= 0 ? r.d - 1 : r.d + 1, s: r.s })];
        return { q: `What is the electronic configuration of ${tr.ionName(x, q)}?`, a, o: uq([a, ...wrong, tr.config({ d: r.d + 1, s: 0 })]).slice(0, 4), why: `Remove the 4s electrons first, then 3d: ${tr.ionName(x, q)} is ${a}.` };
      }
      const u = tr.unpaired(r.d);
      return { q: `How many unpaired electrons does a free ${tr.ionName(x, q)} ion have?`, a: String(u), o: uq([u, 0, 1, 2, 3, 4, 5]).slice(0, 4).concat(String(u)).filter((v, i, z) => z.indexOf(v) === i), why: `${a}: Hund's rule puts one electron in each 3d orbital before pairing, so ${u} unpaired.` };
    }
    const k = TT.pick(['ox', 'dcount', 'colour', 'def', 'lx']);
    if (k === 'ox' || k === 'dcount') {
      const [f, x, ox] = TT.pick(k === 'ox' ? CPX : CPX.filter(c => c[2] > 0)), sg = v => (v > 0 ? '+' : '') + v;   // Ni(0) in [Ni(CO)₄] is not a simple ion
      if (k === 'ox') return { q: `What is the oxidation state of ${x} in ${f}?`, a: sg(ox), o: uq([ox, ox - 1, ox + 1, ox + 2, ox - 2].filter(v => v >= 0).map(sg)).slice(0, 4), why: `Ligands: H₂O, NH₃, CO are neutral; Cl⁻, CN⁻ −1; O −2. The rest of the charge belongs to ${x}: ${sg(ox)}.` };
      const r = tr.ion(x, ox), d = r.d;
      return { q: `How many 3d electrons does the ${x} ion have in ${f}?`, a: String(d), o: uq([d, d + 1, Math.abs(d - 1), d + 2, 10 - d]).slice(0, 4), why: `${x} is ${sg(ox)} here, so ${tr.ionName(x, ox)} = ${tr.config(r)}: d${SUP(d)}.` };
    }
    if (k === 'colour') {
      const w = TT.pick(tr.WHEEL)[0], rev = TT.rint(0, 1), a = tr.complement(w);
      return rev ? { q: `A solution of a complex looks ${w}. Which colour of light does it mainly absorb?`, a, o: tr.WHEEL.map(z => z[0]).filter(z => z !== w), why: `The colour seen is the complement of the colour absorbed: opposite ${w} on the colour wheel is ${a}.` }
        : { q: `A complex absorbs mainly ${w} light. What colour does it look?`, a, o: tr.WHEEL.map(z => z[0]).filter(z => z !== w), why: `The light that is not absorbed reaches your eye: opposite ${w} on the wheel is ${a}.` };
    }
    if (k === 'def') return TT.pick([
      { q: 'Which of these is NOT a transition element (by the syllabus definition)?', a: 'zinc', o: ['zinc', 'scandium', 'copper', 'iron'], why: 'Zinc is 3d¹⁰ and its only ion Zn²⁺ is also 3d¹⁰: no incomplete d subshell. Scandium’s atom is 3d¹; copper forms Cu²⁺, 3d⁹.' },
      { q: 'Why is [Sc(H₂O)₆]³⁺ colourless?', a: 'Sc³⁺ has no 3d electrons, so no d–d transition can happen', o: ['Sc³⁺ has no 3d electrons, so no d–d transition can happen', 'water ligands do not split the d orbitals', 'Sc³⁺ has a full 3d subshell', 'scandium is not a metal'], why: 'Sc³⁺ is [Ar] 3d⁰.' },
      { q: 'Why does replacing H₂O ligands with NH₃ change the colour of a Cu²⁺ complex?', a: 'the energy gap ΔE between the split d orbitals changes, so a different wavelength is absorbed', o: ['the energy gap ΔE between the split d orbitals changes, so a different wavelength is absorbed', 'the oxidation state of copper changes', 'NH₃ is coloured', 'the number of d electrons changes'], why: 'Different ligands split the d orbitals by different amounts.' },
      { q: 'Why do transition elements show variable oxidation states?', a: 'the 3d and 4s electrons are close in energy, so different numbers can be lost', o: ['the 3d and 4s electrons are close in energy, so different numbers can be lost', 'they have very high ionisation energies', 'their atoms are very large', 'they have full d subshells'], why: 'Successive ionisation energies rise gradually, not in one big jump.' }]);
    const [a0, b0, add, , obs] = TT.pick(LX);
    return { q: `${add[0].toUpperCase() + add.slice(1)} is added to ${CX[a0][0]} (${CX[a0][4]}). What is observed?`, a: obs, o: uq([obs, ...LX.filter(l => l[4] !== obs).map(l => l[4])]).slice(0, 4), why: `Ligand exchange gives ${CX[b0][0]}, ${CX[b0][3]}.` };
  };

  TT.tools.transition = {
    name: 'Transition elements', subject: 'Chemistry', level: 'JC1–2',
    blurb: 'Electronic configurations of Sc–Zn atoms and ions (4s removed first), d-orbital splitting in an octahedral complex, colour as the complement of the light absorbed, and ligand exchange with Cu²⁺ and Co²⁺.',
    mount(el) {
      const s = { view: 'config', el: 'Fe', q: 3, cx: 'cuaq' };
      el.innerHTML = `<style>
        .tx-box{display:inline-grid;grid-auto-flow:column;gap:0;border:2px solid var(--ink);border-radius:6px;overflow:hidden;vertical-align:middle;margin-right:10px}
        .tx-box span{width:40px;height:44px;display:grid;place-items:center;font-size:22px;font-weight:800;border-right:2px solid var(--ink)}.tx-box span:last-child{border-right:0}
        .tx-lab{font-weight:800;font-size:13px;display:block;margin-top:8px}
        .tx-els{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}.tx-els button{min-height:48px;font-size:18px}
        .tx-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:#fff;color:#14161f}.tx-svg text{font:700 12px Nunito,sans-serif;fill:#14161f}
        .tx-sw{display:inline-block;width:48px;height:48px;border-radius:10px;border:2px solid #14161f;vertical-align:middle}
        .tx-lx{display:grid;grid-template-columns:auto 1fr auto;gap:8px;align-items:center;text-align:center}
      </style>
      <div class="seg" role="group" aria-label="Topic" style="margin-bottom:10px"><button data-v="config">Configurations</button><button data-v="colour">Splitting and colour</button><button data-v="lx">Ligand exchange</button></div>
      <div class="split"><div id="tx-pic"></div><div class="panel" id="tx-ctl"></div></div>
      <div class="card"><b>Challenge</b><p id="tx-q">Press New challenge.</p><div class="row" id="tx-o"></div><div class="row"><button class="pri" id="tx-new">New challenge</button>${TT.levelSel('tx')}</div><p id="tx-r" aria-live="polite"></p></div>`;
      const $ = id => el.querySelector('#' + id);
      const boxHtml = (d, s4) => `<span class="tx-lab">3d</span><span class="tx-box">${tr.boxes(d).map(b => `<span>${b}</span>`).join('')}</span><span class="tx-box"><span>${s4 === 2 ? '↑↓' : s4 === 1 ? '↑' : ''}</span></span> <b>4s</b>`;
      const config = () => {
        const e = EL.find(x => x[0] === s.el), q = Math.min(s.q, Math.max(...e[4])), a = tr.ion(s.el, 0), r = tr.ion(s.el, q), nm = tr.ionName(s.el, q);
        const left = q, from4s = Math.min(q, e[3]), from3d = q - from4s;
        $('tx-pic').innerHTML = `<p class="big">${nm}</p><p style="font-size:20px"><b>${tr.config(r)}</b></p><p class="note">${tr.config(r, true)}</p>${boxHtml(r.d, r.s)}
          <ul class="facts" style="margin-top:12px"><li>Unpaired electrons: <b>${tr.unpaired(r.d)}</b></li>
          <li>${tr.coloured(r.d) ? `Partly filled 3d (d${SUP(r.d)}): its complexes are usually coloured.` : `3d${SUP(r.d)}: no d–d transition is possible, so its compounds are colourless (white).`}</li>
          <li>${tr.isTransition(s.el) ? `${e[1][0].toUpperCase() + e[1].slice(1)} is a transition element: ${a.d < 10 ? 'its atom has an incomplete 3d subshell' : 'it forms an ion with an incomplete 3d subshell'}.` : 'Zinc is in the d block but is <b>not</b> a transition element: the atom (3d¹⁰) and its only ion Zn²⁺ (3d¹⁰) both have a full 3d subshell.'}</li></ul>`;
        const steps = q === 0 ? [['Atom: fill 4s before 3d (4s is lower in energy for the empty atom)', tr.config(a)]]
          : [['Atom', tr.config(a)], [`Lose ${left} electron${left > 1 ? 's' : ''}: the 4s electrons go first${from3d ? ', then 3d' : ''}`, `remove ${from4s} from 4s${from3d ? ` and ${from3d} from 3d` : ''}`], [nm, tr.config(r)]];
        if (s.el === 'Cr' || s.el === 'Cu') steps.splice(1, 0, [`${s.el} is an exception: ${s.el === 'Cr' ? 'a half-full 3d⁵' : 'a full 3d¹⁰'} with 4s¹ is more stable`, s.el === 'Cr' ? 'not 3d⁴ 4s²' : 'not 3d⁹ 4s²']);
        $('tx-ctl').innerHTML = `<div class="tx-els" role="group" aria-label="Element">${EL.map(([x]) => `<button data-e="${x}" aria-pressed="${x === s.el}">${x}</button>`).join('')}</div>
          <label class="tx-lab" style="font-size:16px">Charge (common oxidation states, typical)</label>
          <div class="seg" role="group" aria-label="Charge"><button data-q="0" aria-pressed="${q === 0}">atom</button>${e[4].map(n => `<button data-q="${n}" aria-pressed="${q === n}">+${n}</button>`).join('')}</div>
          ${q >= 4 ? `<p class="note">+${q} exists in compounds such as ${{ Ti: 'TiO₂, TiCl₄', V: 'VO²⁺, VO₂⁺', Cr: 'CrO₄²⁻, Cr₂O₇²⁻', Mn: 'MnO₂, MnO₄²⁻, MnO₄⁻' }[s.el]}, not as a free ion.</p>` : ''}
          <ol class="steps">${steps.map(([a, b]) => `<li>${a}<code>${b}</code></li>`).join('')}</ol>
          <p class="note">Ions: remove 4s electrons before 3d. Once 3d is occupied, 4s is higher in energy than 3d.</p>`;
        el.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { s.el = b.dataset.e; const c = EL.find(x => x[0] === s.el)[4]; if (s.q && !c.includes(s.q)) s.q = c[0]; show(); });
        el.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { s.q = +b.dataset.q; show(); });
      };
      const colour = () => {
        const c = CX[s.cx], r = tr.ion(c[1], c[2]), oct = c[3] === 'octahedral', [lo, up] = tr.octFill(r.d), absd = c[6], seen = absd && tr.complement(absd);
        // Splitting diagram
        let g = '';
        const lvl = (x, y, n, lab) => { let t = ''; n.forEach((k, i) => { const cx = x + i * 46; t += `<line x1="${cx}" x2="${cx + 36}" y1="${y}" y2="${y}" stroke="#14161f" stroke-width="3"/>`; if (k) t += `<text x="${cx + 18}" y="${y - 6}" text-anchor="middle" style="font-size:18px">${k === 2 ? '↑↓' : '↑'}</text>`; }); return t + (lab ? `<text x="${x}" y="${y > 100 ? y + 22 : y - 26}">${lab}</text>` : ''); };
        const free = tr.boxes(r.d).map(b => b.length);
        g += `<text x="14" y="20">energy ↑</text>` + lvl(14, 120, free, '') + `<text x="14" y="150">free ion: five d orbitals, same energy</text>`;
        if (oct) {
          g += `<line x1="250" x2="300" y1="120" y2="70" stroke="#999" stroke-dasharray="3 3"/><line x1="250" x2="300" y1="120" y2="170" stroke="#999" stroke-dasharray="3 3"/>`;
          g += lvl(305, 70, up, 'd<tspan dy="4" font-size="9">z²</tspan><tspan dy="-4">, d</tspan><tspan dy="4" font-size="9">x²−y²</tspan>') + lvl(305, 170, lo, 'd<tspan dy="4" font-size="9">xy</tspan><tspan dy="-4">, d</tspan><tspan dy="4" font-size="9">xz</tspan><tspan dy="-4">, d</tspan><tspan dy="4" font-size="9">yz</tspan>');
          g += `<line x1="270" x2="270" y1="70" y2="170" stroke="#14161f"/><text x="264" y="124" text-anchor="end">ΔE</text>`;
          if (tr.coloured(r.d)) g += `<path d="M287 166 L287 80" stroke="${tr.WHEEL.find(w => w[0] === absd)[1]}" stroke-width="4" marker-end="url(#tx-ar)"/><text x="292" y="124" style="fill:#555">d–d</text>`;
          g += `<text x="305" y="220">in an octahedral complex</text>`;
        } else g += `<text x="270" y="110">${c[0]} is tetrahedral:</text><text x="270" y="128">the splitting is different</text><text x="270" y="146">(not covered here)</text>`;
        const W = tr.WHEEL, wcx = 110, wcy = 320, R = 70;
        let wh = '';
        W.forEach(([n, h], i) => { const a0 = (i * 60 - 120) * Math.PI / 180, a1 = ((i + 1) * 60 - 120) * Math.PI / 180, am = (a0 + a1) / 2;
          wh += `<path d="M${wcx} ${wcy} L${(wcx + R * Math.cos(a0)).toFixed(1)} ${(wcy + R * Math.sin(a0)).toFixed(1)} A${R} ${R} 0 0 1 ${(wcx + R * Math.cos(a1)).toFixed(1)} ${(wcy + R * Math.sin(a1)).toFixed(1)}Z" fill="${h}" stroke="#fff" stroke-width="2" opacity="${absd && n !== absd && n !== seen ? .35 : 1}" data-w="${n}" style="cursor:pointer"/>` +
            `<text x="${(wcx + (R + 16) * Math.cos(am)).toFixed(1)}" y="${(wcy + (R + 16) * Math.sin(am) + 4).toFixed(1)}" text-anchor="middle">${n}</text>`; });
        g += wh + `<text x="230" y="262">Colour wheel: opposite colours</text><text x="230" y="278">are complementary.</text>`;
        g += absd ? `<text x="230" y="300">Absorbs <tspan style="font-weight:900">${absd}</tspan> light, so the complex</text><text x="230" y="318">looks <tspan style="font-weight:900">${seen}</tspan> (the light that is left).</text><text x="230" y="350">Seen: ${c[4]}</text>`
          : `<text x="230" y="300">d${SUP(r.d)}: no d–d transition, so no visible</text><text x="230" y="318">light is absorbed: colourless.</text>`;
        $('tx-pic').innerHTML = `<svg class="tx-svg" viewBox="0 0 470 430" role="img" aria-label="d-orbital splitting and colour wheel"><defs><marker id="tx-ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#14161f"/></marker></defs>${g}</svg>`;
        el.querySelectorAll('[data-w]').forEach(p => p.onclick = () => { $('tx-wn').textContent = `A complex that absorbs ${p.dataset.w} light looks ${tr.complement(p.dataset.w)}.`; });
        $('tx-ctl').innerHTML = `<div class="seg" role="group" aria-label="Complex">${Object.entries(CX).map(([k, x]) => `<button data-c="${k}" aria-pressed="${k === s.cx}">${x[0]}</button>`).join('')}</div>
          <p style="margin-top:12px"><span class="tx-sw" style="background:${c[5]}"></span> <b>${c[0]}</b>: ${c[4]} <small>(${c[7]})</small></p>
          <p class="note" id="tx-wn" aria-live="polite">Tap a colour on the wheel to see its complement.</p>
          <ol class="steps"><li>${c[1]}${SUP(c[2])}⁺ is ${tr.config(r)}: d${SUP(r.d)}.</li>
          ${oct ? '<li>Six ligands approach along the x, y and z axes. The d<sub>z²</sub> and d<sub>x²−y²</sub> orbitals point straight at them, so their electrons are repelled more: they rise in energy. The other three point between the axes and are lower. The five d orbitals split into two levels, ΔE apart.</li>' : ''}
          <li>${tr.coloured(r.d) ? 'An electron in the lower level absorbs a photon of energy ΔE = hf and jumps to the upper level (a d–d transition). ΔE falls in the visible range, so one colour is taken out of white light.' : `With d${SUP(r.d)} there is ${r.d ? 'no space in the upper level' : 'no d electron to promote'}, so no d–d transition happens.`}</li>
          <li>${absd ? `The colour we see is the complement of the colour absorbed: absorbs ${absd}, looks ${seen}.` : 'All visible light passes through: colourless.'}</li>
          <li>Different ligands give a different ΔE, so the same ion can have different colours (e.g. Cu²⁺ with H₂O, NH₃ or Cl⁻).</li></ol>
          <p class="note">Colours and absorbed light are typical values unless marked Data Booklet. The colour wheel is a simplified six-colour model.</p>`;
        el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { s.cx = b.dataset.c; show(); });
      };
      const lx = () => {
        const card = ([a, b, add, eq, obs, src], i) => `<div class="card"><div class="tx-lx"><span><span class="tx-sw" style="background:${CX[a][5]}"></span><br><small>${CX[a][0]}<br>${CX[a][4]}</small></span>
          <span style="font-size:15px">add ${add}<br><span style="font-size:28px">⇌</span></span><span><span class="tx-sw" style="background:${CX[b][5]}"></span><br><small>${CX[b][0]}<br>${CX[b][4]}</small></span></div>
          <code style="display:block;margin-top:8px;font-size:16px;padding:6px 10px;background:var(--soft);border-radius:8px">${eq}</code><p style="margin:6px 0 0">${obs} <small>(${src})</small></p>
          <button data-l="${i}" style="margin-top:6px">See ${CX[b][0]} on the colour wheel</button></div>`;
        $('tx-pic').innerHTML = LX.slice(0, 2).map(card).join('');
        $('tx-ctl').innerHTML = LX.slice(2).map((x, i) => card(x, i + 2)).join('') +
          `<ul class="facts" style="margin-top:12px"><li><b>Ligand exchange</b>: one ligand replaces another around the same metal ion. A new ligand gives a different ΔE, so the colour changes.</li>
          <li>The exchange is an equilibrium: adding more of one ligand shifts it (Le Chatelier). Dilute with water and the aqua complex returns.</li>
          <li>Changing from 6 small ligands (H₂O, NH₃) to 4 large Cl⁻ ions also changes the shape from octahedral to tetrahedral.</li>
          <li>In haemoglobin, CO replaces O₂ on Fe²⁺ and binds much more strongly, so the blood carries less O₂: this is why CO is toxic.</li></ul>`;
        el.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { s.cx = LX[+b.dataset.l][1]; s.view = 'colour'; show(); });
      };
      const show = () => { el.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === s.view)); ({ config, colour, lx })[s.view](); };
      el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { s.view = b.dataset.v; show(); });
      $('tx-new').onclick = () => {
        const Q = tr.makeQ(TT.level('tx')); $('tx-q').textContent = Q.q; $('tx-r').textContent = '';
        $('tx-o').innerHTML = TT.shuffle(Q.o).map(x => `<button data-o="${TT.esc(x)}">${TT.esc(x)}</button>`).join('');
        $('tx-o').querySelectorAll('button').forEach(b => b.onclick = () => { const ok = b.dataset.o === Q.a; $('tx-r').textContent = (ok ? 'Correct! ' : `No: ${Q.a}. `) + Q.why; $('tx-r').className = ok ? 'ok' : 'bad'; });
      };
      show();
    }
  };

  // Printable worksheet question (worksheet.js): multiple choice.
  TT.qmakers.transition = { make: lv => { const c = TT.trans.makeQ(lv); return { q: c.q, a: String(c.a), choices: TT.shuffle([...new Set(c.o.map(String))]) }; } };
})(globalThis.TT = globalThis.TT || {});
