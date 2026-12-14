(TT => {
  // ---- Pure logic. Masses in u. Atomic masses: typical values to 6 d.p. (as in AME2020 tables), not from a syllabus data list. Energy uses the data-list u = 1.66 × 10⁻²⁷ kg, c = 3.00 × 10⁸ m s⁻¹, e = 1.60 × 10⁻¹⁹ C. ----
  const SYM = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm'.split(' ');
  const bd = TT.binding = {
    mp: 1.007276, mn: 1.008665, me: 0.000549, u: 1.66e-27, c: 3.00e8, e: 1.60e-19,
    // [symbol, Z, A, atomic mass / u]
    data: [['H', 1, 2, 2.014102], ['H', 1, 3, 3.016049], ['He', 2, 3, 3.016029], ['He', 2, 4, 4.002603], ['Li', 3, 6, 6.015123], ['Li', 3, 7, 7.016003], ['Be', 4, 9, 9.012183], ['B', 5, 11, 11.009305],
      ['C', 6, 12, 12.000000], ['N', 7, 14, 14.003074], ['O', 8, 16, 15.994915], ['Ne', 10, 20, 19.992440], ['Mg', 12, 24, 23.985042], ['Si', 14, 28, 27.976927], ['S', 16, 32, 31.972071], ['Ca', 20, 40, 39.962591],
      ['Ti', 22, 48, 47.947942], ['Cr', 24, 52, 51.940506], ['Fe', 26, 56, 55.934936], ['Ni', 28, 62, 61.928345], ['Cu', 29, 63, 62.929598], ['Zn', 30, 64, 63.929142], ['Kr', 36, 84, 83.911498], ['Sr', 38, 90, 89.907728],
      ['Kr', 36, 92, 91.926173], ['Zr', 40, 90, 89.904698], ['Mo', 42, 98, 97.905405], ['Ag', 47, 107, 106.905092], ['Sn', 50, 120, 119.902202], ['Xe', 54, 132, 131.904155], ['Ba', 56, 138, 137.905247], ['Ba', 56, 141, 140.914403],
      ['Nd', 60, 142, 141.907729], ['Gd', 64, 158, 157.924112], ['W', 74, 184, 183.950931], ['Pt', 78, 195, 194.964792], ['Au', 79, 197, 196.966569], ['Pb', 82, 208, 207.976652], ['Bi', 83, 209, 208.980399],
      ['Ra', 88, 226, 226.025410], ['Th', 90, 232, 232.038056], ['U', 92, 235, 235.043928], ['U', 92, 238, 238.050788], ['Pu', 94, 239, 239.052163]],
    sym: Z => SYM[Z - 1] || '?',
    find: (s, A) => bd.data.find(d => d[0] === s && d[2] === A),
    nuclear: (atomic, Z) => atomic - Z * bd.me,
    defect: (Z, A, atomic) => Z * bd.mp + (A - Z) * bd.mn - bd.nuclear(atomic, Z),        // u
    MeV: du => du * bd.u * bd.c * bd.c / (bd.e * 1e6),                                     // 1 u ≈ 934 MeV with these constants
    BE: (Z, A, atomic) => bd.MeV(bd.defect(Z, A, atomic)),
    perNucleon: (Z, A, atomic) => bd.BE(Z, A, atomic) / A,
    // Energy released = total binding energy after − before. Items are [symbol, A, count]; 'n' is a free neutron (no binding energy).
    released(before, after) { const tot = l => l.reduce((t, [s, A, k]) => t + (s === 'n' ? 0 : k * bd.BE(bd.find(s, A)[1], A, bd.find(s, A)[3])), 0); return tot(after) - tot(before); },
    // Conservation of nucleon number A and proton number Z: the missing particle on 'side' ('L' or 'R'). Items are [A, Z, count] or null.
    missing(L, R, side) {
      const sum = (l, i) => l.reduce((t, p) => t + (p ? p[i] * (p[2] ?? 1) : 0), 0);
      const [have, other] = side === 'R' ? [R, L] : [L, R];
      return { A: sum(other, 0) - sum(have, 0), Z: sum(other, 1) - sum(have, 1) };
    },
    particle(A, Z) {
      const k = { '4,2': 'an alpha particle', '0,-1': 'a beta-minus particle (electron)', '0,1': 'a beta-plus particle (positron)', '1,0': 'a neutron', '1,1': 'a proton', '0,0': 'a gamma ray' }[A + ',' + Z];
      if (k) return k;
      if (!Number.isInteger(A) || !Number.isInteger(Z) || A < 1 || Z < 1 || Z > A || Z > SYM.length) return null;
      return `a ${bd.sym(Z)}-${A} nucleus`;
    },
  };
  const n3 = v => { if (!isFinite(v)) return '—'; const x = +(+v).toPrecision(3); return (x < 0 ? '−' : '') + Math.abs(x); };
  const sup = n => String(n).replace(/./g, c => c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]);
  const sci = v => { if (!isFinite(v) || v === 0) return n3(v); let x = Math.floor(Math.log10(Math.abs(v))), m = +(Math.abs(v) / 10 ** x).toPrecision(3); if (m >= 10) { m = +(m / 10).toPrecision(3); x++; } return (v < 0 ? '−' : '') + m + ' × 10' + sup(x); };
  const f6 = v => (v < 0 ? '−' : '') + Math.abs(v).toFixed(6);
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', SUB = '₀₁₂₃₄₅₆₇₈₉';
  const nuc = (A, Z, s) => String(A).replace(/\d/g, d => SUP[d]) + String(Z).replace(/-/, '₋').replace(/\d/g, d => SUB[d]) + s;
  const P = { a: [4, 2, 'He'], b: [0, -1, 'e'], bp: [0, 1, 'e'], n: [1, 0, 'n'], p: [1, 1, 'p'] };
  const X = (s, A) => { const d = bd.find(s, A); return d ? [A, d[1], s] : [A, SYM.indexOf(s) + 1, s]; };
  // Each: left items, right items, [side, index] of the unknown. Item: [A, Z, symbol, count].
  const EQS = [
    [[X('U', 238)], [X('Th', 234), P.a], 1, 'Alpha decay'], [[X('C', 14)], [X('N', 14), P.b], 1, 'Beta-minus decay'], [[X('Sr', 90)], [X('Y', 90), P.b], 0, 'Beta-minus decay'],
    [[X('Ra', 226)], [X('Rn', 222), P.a], 0, 'Alpha decay'], [[X('Na', 22)], [X('Ne', 22), P.bp], 1, 'Beta-plus decay'], [[X('Pu', 239)], [X('U', 235), P.a], 1, 'Alpha decay'],
    [[P.n, X('U', 235)], [X('Ba', 141), X('Kr', 92), [1, 0, 'n', 3]], 1, 'Fission'], [[X('H', 2), X('H', 3)], [X('He', 4), P.n], 1, 'Fusion'],
    [[X('N', 14), P.a], [X('O', 17), P.p], 1, 'Rutherford, 1919'], [[X('Be', 9), P.a], [X('C', 12), P.n], 1, 'Chadwick finds the neutron, 1932'], [[X('N', 14), P.n], [X('C', 14), P.p], 1, 'How carbon-14 forms in the air'],
  ];
  const RX = { fission: { before: [['n', 1, 1], ['U', 235, 1]], after: [['Ba', 141, 1], ['Kr', 92, 1], ['n', 1, 3]], t: 'Fission: ¹₀n + ²³⁵₉₂U → ¹⁴¹₅₆Ba + ⁹²₃₆Kr + 3 ¹₀n' },
    fusion: { before: [['H', 2, 1], ['H', 3, 1]], after: [['He', 4, 1], ['n', 1, 1]], t: 'Fusion: ²₁H + ³₁H → ⁴₂He + ¹₀n' } };
  // 1% also accepts 931.5 MeV per u; takes 3.2e19 or 3.2 × 10^19.
  bd.check = (ch, str) => { const x = parseFloat(String(str).replace(/[−–]/g, '-').replace(/\s*[x×]\s*10\^?/i, 'e')); return isFinite(x) && Math.abs(x - ch.ans) <= Math.abs(ch.ans) * 0.01; };
  // Question maker: 1 Easy (one step), 2 Medium (the original), 3 Hard (reactions and power).
  bd.makeQ = (lvl = 2) => {
    const U = '(1 u = 1.66 × 10⁻²⁷ kg, c = 3.00 × 10⁸ m s⁻¹, e = 1.60 × 10⁻¹⁹ C)';
    if (lvl === 1) {
      const k = TT.rint(0, 2), d = TT.pick(bd.data.filter(d => d[2] > 2 && d[2] <= 60)), [sy, Z, A] = d, nm = bd.nuclear(d[3], Z);
      if (k === 0) { const dm = bd.defect(Z, A, d[3]); return { q: `A ${nuc(A, Z, sy)} nucleus (${Z} protons, ${A - Z} neutrons) has mass ${f6(nm)} u. A proton is ${bd.mp} u and a neutron ${bd.mn} u. Find its mass defect in u.`, ans: dm, how: `Δm = ${Z} × ${bd.mp} + ${A - Z} × ${bd.mn} − ${f6(nm)} = ${f6(dm)} u`, hint: 'Mass defect = mass of the separate protons and neutrons − mass of the nucleus.' }; }
      if (k === 1) { const dm = TT.rint(10, 600) / 1000; return { q: `A nucleus has a mass defect of ${dm} u. Find its binding energy in MeV ${U}.`, ans: bd.MeV(dm), how: `E = Δm c² = ${dm} × 1.66 × 10⁻²⁷ × (3.00 × 10⁸)² J = ${sci(bd.MeV(dm) * 1.6e-13)} J = ${n3(bd.MeV(dm))} MeV`, hint: 'Change u to kg, use E = mc², then divide by 1.60 × 10⁻¹³ J per MeV.' }; }
      const BE = +bd.BE(Z, A, d[3]).toFixed(1); return { q: `The binding energy of ${nuc(A, Z, sy)} is ${BE} MeV. Find its binding energy per nucleon in MeV.`, ans: BE / A, how: `Per nucleon = ${BE} ÷ ${A} nucleons = ${n3(BE / A)} MeV`, hint: `Divide by the nucleon number A = ${A}.` };
    }
    if (lvl === 3) {
      const k = TT.rint(0, 2);
      if (k === 0) {
        const r = TT.pick([[[['H', 2], ['H', 3]], [['He', 4]], 1, '²₁H + ³₁H → ⁴₂He + ¹₀n'], [[['U', 235]], [['Ba', 141], ['Kr', 92]], 2, '¹₀n + ²³⁵₉₂U → ¹⁴¹₅₆Ba + ⁹²₃₆Kr + 3 ¹₀n'], [[['Pu', 239]], [['U', 235], ['He', 4]], 0, '²³⁹₉₄Pu → ²³⁵₉₂U + ⁴₂He']]);
        const [bef, aft, nn, eq] = r, m = l => l.map(([s, A]) => bd.find(s, A)[3]), mb = m(bef), ma = m(aft), dm = mb.reduce((a, b) => a + b, 0) - ma.reduce((a, b) => a + b, 0) - nn * bd.mn, Q = bd.MeV(dm);
        const list = (l, ms) => l.map(([s, A], i) => `${s}-${A} ${f6(ms[i])} u`).join(', ');
        return { q: `For the reaction ${eq}, the atomic masses are ${list(bef, mb)}, ${list(aft, ma)}; a neutron is ${bd.mn} u. Find the energy released in MeV ${U}.`, ans: Q, how: `Δm = mass before − mass after = ${f6(dm)} u (${nn ? `this takes off ${nn} × ${bd.mn} u for the extra neutron${nn > 1 ? 's' : ''} after; ` : ''}the electron masses cancel), E = Δm c² = ${n3(Q)} MeV`, hint: 'Add the masses on each side, subtract after from before, then E = Δm c². Count the neutrons on both sides.' };
      }
      if (k === 1) {
        const b = (s, A) => { const d = bd.find(s, A); return +bd.perNucleon(d[1], A, d[3]).toFixed(3); };
        if (TT.rint(0, 1)) { const [h2, h3, he] = [b('H', 2), b('H', 3), b('He', 4)], Q = 4 * he - 2 * h2 - 3 * h3; return { q: `Binding energies per nucleon: ²₁H ${h2} MeV, ³₁H ${h3} MeV, ⁴₂He ${he} MeV. Find the energy released in the fusion ²₁H + ³₁H → ⁴₂He + ¹₀n, in MeV.`, ans: Q, how: `Energy released = BE after − BE before = 4 × ${he} − (2 × ${h2} + 3 × ${h3}) = ${n3(Q)} MeV (a free neutron has no binding energy)`, hint: 'Total BE = A × BE per nucleon. Energy released = total BE after − total BE before.' }; }
        const [ba, kr, u] = [b('Ba', 141), b('Kr', 92), b('U', 235)], Q = 141 * ba + 92 * kr - 235 * u;
        return { q: `Binding energies per nucleon: ²³⁵₉₂U ${u} MeV, ¹⁴¹₅₆Ba ${ba} MeV, ⁹²₃₆Kr ${kr} MeV. Find the energy released in the fission ¹₀n + ²³⁵₉₂U → ¹⁴¹₅₆Ba + ⁹²₃₆Kr + 3 ¹₀n, in MeV.`, ans: Q, how: `Energy released = 141 × ${ba} + 92 × ${kr} − 235 × ${u} = ${n3(Q)} MeV`, hint: 'Total BE = A × BE per nucleon. Energy released = total BE after − total BE before.' };
      }
      const P = TT.rint(5, 30) * 100, E = TT.rint(18, 21) * 10, eff = TT.pick([25, 30, 35, 40]), N = P * 1e6 / (eff / 100) / (E * 1.6e-13);
      return { q: `A nuclear power station gives an electrical output of ${P} MW at ${eff}% efficiency. Each U-235 fission releases ${E} MeV. How many fissions happen each second? (1 MeV = 1.60 × 10⁻¹³ J) Type 3.2e19 for 3.2 × 10¹⁹.`, ans: N, how: `Reactor power = ${P} MW ÷ ${eff / 100} = ${sci(P * 1e6 / (eff / 100))} W; energy per fission = ${E} × 1.60 × 10⁻¹³ = ${sci(E * 1.6e-13)} J; N = ${sci(N)} per second`, hint: 'First find the reactor\'s total power (output ÷ efficiency), then divide by the energy of one fission in joules.' };
    }
    const d = TT.pick(bd.data.filter(d => d[2] > 2)), [sy, Z, A] = d, nm = bd.nuclear(d[3], Z), k = TT.rint(0, 1), BE = bd.BE(Z, A, d[3]);
    return { q: `A ${nuc(A, Z, sy)} nucleus has mass ${f6(nm)} u. A proton is ${bd.mp} u and a neutron ${bd.mn} u. Find its binding energy${k ? ' per nucleon' : ''} in MeV (1 u = 1.66 × 10⁻²⁷ kg).`, ans: k ? BE / A : BE, how: `Δm = ${Z} × ${bd.mp} + ${A - Z} × ${bd.mn} − ${f6(nm)} = ${f6(bd.defect(Z, A, d[3]))} u, E = Δm c² = ${n3(BE)} MeV${k ? `, ÷ ${A} = ${n3(BE / A)} MeV` : ''}` };
  };

  TT.tools.binding = {
    name: 'Binding energy', subject: 'Physics', level: 'JC1–2',
    blurb: 'Tap nuclides on the binding energy per nucleon curve, work out mass defect and binding energy step by step, see why fission and fusion both release energy, and balance nuclear equations.',
    mount(el) {
      const s = { view: 'curve', pick: ['Fe', 56], rx: 'fission', eq: 6 };
      el.innerHTML = `<style>
        .bnd-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:var(--bg);color:var(--ink);aspect-ratio:4/3}
        .bnd-svg .ax{stroke:currentColor;stroke-width:1.5;opacity:.6}.bnd-svg [data-k]{cursor:pointer}
        .bnd-eq{font-size:26px;font-weight:700;text-align:center;margin:10px 0;line-height:1.6}.bnd-eq .bnd-u{color:var(--blue)}
        .bnd-in{display:grid;grid-template-columns:1fr 1fr;gap:10px}.bnd-in input{width:100%;font-size:20px}
      </style>
      <div class="split"><div><svg id="bnd-s" class="bnd-svg" viewBox="0 0 400 300" role="img" aria-label="Binding energy per nucleon against nucleon number"></svg><p class="note" id="bnd-cap"></p></div>
      <div class="panel">
        <div class="seg" role="group" aria-label="What to show">${[['curve', 'The curve'], ['rx', 'Fission and fusion'], ['eq', 'Balance equations']].map(([k, t]) => `<button data-v="${k}">${t}</button>`).join('')}</div>
        <div id="bnd-ctl"></div>
        <ol class="steps" id="bnd-w"></ol>
        <div class="card" id="bnd-card"><b>Try a question</b><p id="bnd-q">Press New question.</p><label for="bnd-a">Answer (3 s.f.)</label><input id="bnd-a" inputmode="decimal" autocomplete="off">
          <div class="row"><button class="pri" id="bnd-new">New question</button>${TT.levelSel('bnd')}<button id="bnd-chk">Check</button></div><p id="bnd-r" aria-live="polite"></p><p class="note tt-teacher" id="bnd-t"></p></div>
      </div></div>`;
      const $ = id => el.querySelector('#' + id), svg = $('bnd-s');
      const XA = A => 40 + A / 250 * 345, YB = b => 265 - b / 9.5 * 240;
      const curve = (hl = [], arrows = []) => {
        let g = `<rect x="${XA(50)}" y="20" width="${XA(70) - XA(50)}" height="245" style="fill:var(--sun);opacity:.18"/><text class="lbl" x="${XA(60)}" y="258" style="font-size:11px">most stable</text>`;
        g += `<line class="ax" x1="40" x2="390" y1="265" y2="265"/><line class="ax" x1="40" x2="40" y1="15" y2="265"/>`;
        for (let b = 0; b <= 9; b += 3) g += `<text class="lbl" x="28" y="${YB(b) + 4}" style="font-size:11px">${b}</text>`;
        for (let A = 0; A <= 250; A += 50) g += `<text class="lbl" x="${XA(A)}" y="281" style="font-size:11px">${A}</text>`;
        g += `<text class="lbl" x="215" y="296" style="font-size:12px">nucleon number A</text><text class="lbl" x="14" y="150" style="font-size:12px" transform="rotate(-90 14 150)">B.E. per nucleon / MeV</text>`;
        const pts = bd.data.map(d => [d, bd.perNucleon(d[1], d[2], d[3])]).sort((a, b) => a[0][2] - b[0][2]);
        g += `<path d="M${pts.filter(([d]) => !(d[0] === 'He' && d[2] === 3) && !(d[0] === 'Li')).map(([d, b]) => XA(d[2]).toFixed(1) + ' ' + YB(b).toFixed(1)).join('L')}" style="fill:none;stroke:currentColor;stroke-width:1.5;opacity:.35"/>`;
        arrows.forEach(([a, b]) => { const x1 = XA(a[0]), y1 = YB(a[1]), x2 = XA(b[0]), y2 = YB(b[1]), t = Math.atan2(y2 - y1, x2 - x1), h = 10; g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:var(--red);stroke-width:3"/><path d="M${x2} ${y2}L${x2 - h * Math.cos(t - .45)} ${y2 - h * Math.sin(t - .45)}L${x2 - h * Math.cos(t + .45)} ${y2 - h * Math.sin(t + .45)}Z" style="fill:var(--red)"/>`; });
        pts.forEach(([d, b]) => { const on = hl.some(([sy, A]) => sy === d[0] && A === d[2]); g += `<g data-k="${d[0]}-${d[2]}"><circle cx="${XA(d[2])}" cy="${YB(b)}" r="12" style="fill:transparent"/><circle cx="${XA(d[2])}" cy="${YB(b)}" r="${on ? 7 : 4.5}" style="fill:${on ? 'var(--sun)' : 'var(--blue)'};stroke:#14161f;stroke-width:${on ? 2 : 1}"/></g>`; });
        hl.forEach(([sy, A]) => { const d = bd.find(sy, A), b = bd.perNucleon(d[1], A, d[3]), x = XA(A); g += `<text class="lbl" x="${Math.max(60, Math.min(370, x))}" y="${YB(b) + (b < 5 ? -12 : 24)}" style="font-size:13px">${sy}-${A}</text>`; });
        svg.innerHTML = g;
      };
      const work = (sy, A) => {
        const d = bd.find(sy, A), Z = d[1], N = A - Z, sep = Z * bd.mp + N * bd.mn, nm = bd.nuclear(d[3], Z), dm = sep - nm, kg = dm * bd.u, J = kg * bd.c * bd.c, MeV = J / bd.e / 1e6;
        return [[`${nuc(A, Z, sy)}: ${Z} protons and ${N} neutrons`, ''],
          ['Mass of the separate nucleons', `${Z} × ${bd.mp} + ${N} × ${bd.mn} = ${f6(sep)} u`],
          ['Mass of the nucleus (atomic mass minus the electrons)', `${f6(d[3])} − ${Z} × ${bd.me} = ${f6(nm)} u`],
          ['Mass defect: the nucleus is lighter than its parts', `Δm = ${f6(sep)} − ${f6(nm)} = ${f6(dm)} u = ${sci(kg)} kg`],
          ['Binding energy: the energy needed to pull it completely apart', `E = Δm c² = ${sci(kg)} × (3.00 × 10⁸)² = ${sci(J)} J = ${n3(MeV)} MeV`],
          ['Binding energy per nucleon: higher means more stable', `${n3(MeV)} / ${A} = ${n3(MeV / A)} MeV`]];
      };
      const ctl = () => {
        el.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === s.view));
        $('bnd-card').style.display = s.view === 'eq' ? 'none' : '';
        if (s.view === 'curve') {
          $('bnd-ctl').innerHTML = `<label for="bnd-pk">Nuclide (or tap a dot)</label><select id="bnd-pk">${bd.data.map(d => `<option value="${d[0]}-${d[2]}"${d[0] === s.pick[0] && d[2] === s.pick[1] ? ' selected' : ''}>${d[0]}-${d[2]}</option>`).join('')}</select>`;
          $('bnd-pk').onchange = e => { const [sy, A] = e.target.value.split('-'); s.pick = [sy, +A]; info(); };
        } else if (s.view === 'rx') {
          $('bnd-ctl').innerHTML = `<div class="seg" role="group" aria-label="Reaction">${[['fission', 'Fission'], ['fusion', 'Fusion']].map(([k, t]) => `<button data-r="${k}" aria-pressed="${k === s.rx}">${t}</button>`).join('')}</div>`;
          el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { s.rx = b.dataset.r; ctl(); info(); });
        } else {
          $('bnd-ctl').innerHTML = `<div class="row"><button id="bnd-prev" aria-label="Previous equation">◀</button><button class="pri" id="bnd-next">Next equation</button></div>
            <p class="bnd-eq" id="bnd-e"></p><p class="note" id="bnd-tt"></p><div class="bnd-in"><div><label for="bnd-A">Nucleon number A (top)</label><input id="bnd-A" inputmode="numeric" autocomplete="off"></div><div><label for="bnd-Z">Proton number Z (bottom)</label><input id="bnd-Z" inputmode="numeric" autocomplete="off"></div></div>
            <div class="row"><button class="pri" id="bnd-ck">Check</button><button id="bnd-show">Show me</button></div><p id="bnd-fb" aria-live="polite"></p>`;
          $('bnd-next').onclick = () => { s.eq = (s.eq + 1) % EQS.length; ctl(); info(); };
          $('bnd-prev').onclick = () => { s.eq = (s.eq + EQS.length - 1) % EQS.length; ctl(); info(); };
          const [L, R, ui] = EQS[s.eq], ans = bd.missing(L.map(p => [p[0], p[1], p[3] ?? 1]), R.map((p, i) => i === ui ? null : [p[0], p[1], p[3] ?? 1]), 'R');
          const v = x => x < 0 ? `(−${-x})` : x, sumTxt = (k, nm) => `${nm}: ${L.map(p => (p[3] > 1 ? p[3] + '×' : '') + v(p[k])).join(' + ')} = ${R.map((p, i) => i === ui ? '?' : (p[3] > 1 ? p[3] + '×' : '') + v(p[k])).join(' + ')}, so ? = ${String(k ? ans.Z : ans.A).replace('-', '−')}`;
          $('bnd-ck').onclick = () => {
            const A = $('bnd-A').value.trim(), Z = $('bnd-Z').value.replace(/[−–]/g, '-').trim(), a = Number(A), z = Number(Z), fb = $('bnd-fb');
            if (A === '' || Z === '' || !Number.isInteger(a) || !Number.isInteger(z)) { fb.className = 'bad'; fb.textContent = 'Type a whole number in each box.'; return; }
            const ok = a === ans.A && z === ans.Z;
            fb.className = ok ? 'ok' : 'bad';
            fb.textContent = ok ? `Correct! It is ${bd.particle(a, z)}: ${nuc(a, z, R[ui][2])}.` : `Not yet. ${a !== ans.A ? 'The top numbers (A) must add up the same on both sides. ' : ''}${z !== ans.Z ? 'The bottom numbers (Z) must add up the same on both sides. ' : ''}`;
          };
          $('bnd-show').onclick = () => { $('bnd-fb').className = ''; $('bnd-fb').textContent = `${sumTxt(0, 'Nucleon numbers A')}. ${sumTxt(1, 'Proton numbers Z')}. So it is ${bd.particle(ans.A, ans.Z)}.`; };
        }
      };
      const info = () => {
        let st = [];
        if (s.view === 'curve') {
          curve([s.pick]); st = work(...s.pick);
          st.push(['Near A ≈ 56–62 (iron, nickel) the curve is highest: these nuclei are the most tightly bound', 'Light nuclei gain by joining (fusion); heavy nuclei gain by splitting (fission)']);
          $('bnd-cap').textContent = 'Binding energy per nucleon against A. Tap a dot. Atomic masses: typical values. Proton 1.007276 u, neutron 1.008665 u, electron 0.000549 u.';
        } else if (s.view === 'rx') {
          const r = RX[s.rx], E = bd.released(r.before, r.after), pt = ([sy, A]) => { const d = bd.find(sy, A); return [A, bd.perNucleon(d[1], A, d[3])]; };
          const heavy = r.before.filter(p => p[0] !== 'n'), light = r.after.filter(p => p[0] !== 'n');
          curve([...heavy, ...light].map(([sy, A]) => [sy, A]), s.rx === 'fission' ? light.map(p => [pt(heavy[0]), pt(p)]) : heavy.map(p => [pt(p), pt(light[0])]));
          st.push([r.t, '']);
          st.push(['Binding energy of each nucleus (B.E. per nucleon × A); free neutrons have none', [...r.before, ...r.after].filter(p => p[0] !== 'n').map(([sy, A]) => { const d = bd.find(sy, A); return `${sy}-${A}: ${n3(bd.BE(d[1], A, d[3]))} MeV`; }).join(',  ')]);
          st.push(['Energy released = total binding energy after − total before', `Q = ${n3(E)} MeV = ${sci(E * 1.6e-13)} J`]);
          st.push([s.rx === 'fission' ? 'The products sit higher on the curve (nearer iron) than uranium: each nucleon is more tightly bound, so energy is given out' : 'Helium-4 sits far higher on the curve than hydrogen-2 and -3: each nucleon is more tightly bound, so energy is given out', '']);
          st.push([s.rx === 'fission' ? 'Per nucleon the gain is under 1 MeV, but there are 235 nucleons' : 'Per nucleon the gain is bigger than in fission: fusion releases more energy per kilogram of fuel', `${n3(E / (s.rx === 'fission' ? 236 : 5))} MeV per nucleon taking part`]);
          st.push(['Same answer from mass: the products are lighter, Q = (mass before − mass after) c²', '']);
          $('bnd-cap').textContent = 'Red arrows: both fission and fusion move towards the iron peak. 1 u ≡ 934 MeV with the data-list constants (the accurate value is 931.5 MeV).';
        } else {
          const [L, R, ui, title] = EQS[s.eq], side = l => l.map((p, i) => l === R && i === ui ? '<span class="bnd-u">?</span>' : (p[3] > 1 ? p[3] + ' ' : '') + nuc(p[0], p[1], p[2])).join(' + ');
          $('bnd-e').innerHTML = side(L) + ' → ' + side(R); $('bnd-tt').textContent = `${title} (${s.eq + 1} of ${EQS.length}). Find the missing particle.`;
          curve([]);
          st = [['Nucleon number A (top) is conserved: add the top numbers on each side', ''], ['Proton number Z (bottom) is conserved: add the bottom numbers. A beta-minus particle counts as Z = −1', ''], ['Useful particles', 'α = ⁴₂He,  β⁻ = ⁰₋₁e,  β⁺ = ⁰₁e,  n = ¹₀n,  p = ¹₁p,  γ = ⁰₀γ']];
          $('bnd-cap').textContent = 'The curve, for reference. Balance the equation on the right.';
        }
        $('bnd-w').innerHTML = st.map(([t, x]) => `<li>${TT.esc(t)}${x ? `<code>${TT.esc(x)}</code>` : ''}</li>`).join('');
      };
      svg.onclick = e => { const g = e.target.closest('[data-k]'); if (!g) return; const [sy, A] = g.dataset.k.split('-'); s.pick = [sy, +A]; if (s.view !== 'curve') s.view = 'curve'; ctl(); info(); };
      el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { s.view = b.dataset.v; ctl(); info(); });
      let ch = null;
      $('bnd-new').onclick = () => {
        ch = bd.makeQ(TT.level('bnd'));
        $('bnd-q').textContent = ch.q; $('bnd-r').textContent = ''; $('bnd-a').value = ''; $('bnd-t').textContent = 'Teacher: ' + ch.how;
      };
      $('bnd-chk').onclick = () => {
        if (!ch) return; const ok = bd.check(ch, $('bnd-a').value);
        $('bnd-r').className = ok ? 'ok' : 'bad'; $('bnd-r').textContent = ok ? 'Correct! ' + ch.how : 'Not yet. ' + (ch.hint || 'Mass defect = (protons + neutrons) − nucleus, then E = Δm c² with Δm in kg, then ÷ 1.60 × 10⁻¹³ for MeV.');
      };
      ctl(); info();
    }
  };

  // Printable worksheet question (worksheet.js): the key shows the result, then the working. On paper, drop the "Type 3.2e19 for …" typing tip.
  TT.qmakers.binding = { make: lv => { const c = TT.binding.makeQ(lv), t = c.how.split(' = ').pop().replace(/\.$/, ''); return { q: c.q.replace(/\s*Type \S+ for .*$/, ''), a: t !== c.how && t.length < 30 ? `${t} — ${c.how}` : c.how }; } };
})(globalThis.TT = globalThis.TT || {});
