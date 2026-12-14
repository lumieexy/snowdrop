(TT => {
  // Elements 1–118 (copied from tools/ptable.js): symbol, name, Ar, column, row (as in ptable.js: 1–7 = periods,
  // 9 = lanthanides, 10 = actinides), state (s/l/g/u = unknown), configuration with _ for spaces and [Noble] for the core.
  // Ar: O-level data-sheet values for 1–36, whole numbers after that; (n) = mass number of the most stable isotope (no stable isotope).
  const RAW = `
    H Hydrogen 1 1 1 g 1s1, He Helium 4 18 1 g 1s2, Li Lithium 7 1 2 s [He]_2s1, Be Beryllium 9 2 2 s [He]_2s2, B Boron 11 13 2 s [He]_2s2_2p1, C Carbon 12 14 2 s [He]_2s2_2p2, N Nitrogen 14 15 2 g [He]_2s2_2p3, O Oxygen 16 16 2 g [He]_2s2_2p4,
    F Fluorine 19 17 2 g [He]_2s2_2p5, Ne Neon 20 18 2 g [He]_2s2_2p6, Na Sodium 23 1 3 s [Ne]_3s1, Mg Magnesium 24 2 3 s [Ne]_3s2, Al Aluminium 27 13 3 s [Ne]_3s2_3p1, Si Silicon 28 14 3 s [Ne]_3s2_3p2, P Phosphorus 31 15 3 s [Ne]_3s2_3p3, S Sulfur 32 16 3 s [Ne]_3s2_3p4,
    Cl Chlorine 35.5 17 3 g [Ne]_3s2_3p5, Ar Argon 40 18 3 g [Ne]_3s2_3p6, K Potassium 39 1 4 s [Ar]_4s1, Ca Calcium 40 2 4 s [Ar]_4s2, Sc Scandium 45 3 4 s [Ar]_4s2_3d1, Ti Titanium 48 4 4 s [Ar]_4s2_3d2, V Vanadium 51 5 4 s [Ar]_4s2_3d3, Cr Chromium 52 6 4 s [Ar]_4s1_3d5,
    Mn Manganese 55 7 4 s [Ar]_4s2_3d5, Fe Iron 56 8 4 s [Ar]_4s2_3d6, Co Cobalt 59 9 4 s [Ar]_4s2_3d7, Ni Nickel 59 10 4 s [Ar]_4s2_3d8, Cu Copper 64 11 4 s [Ar]_4s1_3d10, Zn Zinc 65 12 4 s [Ar]_4s2_3d10, Ga Gallium 70 13 4 s [Ar]_4s2_3d10_4p1, Ge Germanium 73 14 4 s [Ar]_4s2_3d10_4p2,
    As Arsenic 75 15 4 s [Ar]_4s2_3d10_4p3, Se Selenium 79 16 4 s [Ar]_4s2_3d10_4p4, Br Bromine 80 17 4 l [Ar]_4s2_3d10_4p5, Kr Krypton 84 18 4 g [Ar]_4s2_3d10_4p6, Rb Rubidium 85 1 5 s [Kr]_5s1, Sr Strontium 88 2 5 s [Kr]_5s2, Y Yttrium 89 3 5 s [Kr]_5s2_4d1, Zr Zirconium 91 4 5 s [Kr]_5s2_4d2,
    Nb Niobium 93 5 5 s [Kr]_5s1_4d4, Mo Molybdenum 96 6 5 s [Kr]_5s1_4d5, Tc Technetium (98) 7 5 s [Kr]_5s2_4d5, Ru Ruthenium 101 8 5 s [Kr]_5s1_4d7, Rh Rhodium 103 9 5 s [Kr]_5s1_4d8, Pd Palladium 106 10 5 s [Kr]_4d10, Ag Silver 108 11 5 s [Kr]_5s1_4d10, Cd Cadmium 112 12 5 s [Kr]_5s2_4d10,
    In Indium 115 13 5 s [Kr]_5s2_4d10_5p1, Sn Tin 119 14 5 s [Kr]_5s2_4d10_5p2, Sb Antimony 122 15 5 s [Kr]_5s2_4d10_5p3, Te Tellurium 128 16 5 s [Kr]_5s2_4d10_5p4, I Iodine 127 17 5 s [Kr]_5s2_4d10_5p5, Xe Xenon 131 18 5 g [Kr]_5s2_4d10_5p6, Cs Caesium 133 1 6 s [Xe]_6s1, Ba Barium 137 2 6 s [Xe]_6s2,
    La Lanthanum 139 3 9 s [Xe]_6s2_5d1, Ce Cerium 140 4 9 s [Xe]_6s2_5d1_4f1, Pr Praseodymium 141 5 9 s [Xe]_6s2_4f3, Nd Neodymium 144 6 9 s [Xe]_6s2_4f4, Pm Promethium (145) 7 9 s [Xe]_6s2_4f5, Sm Samarium 150 8 9 s [Xe]_6s2_4f6, Eu Europium 152 9 9 s [Xe]_6s2_4f7, Gd Gadolinium 157 10 9 s [Xe]_6s2_4f7_5d1,
    Tb Terbium 159 11 9 s [Xe]_6s2_4f9, Dy Dysprosium 163 12 9 s [Xe]_6s2_4f10, Ho Holmium 165 13 9 s [Xe]_6s2_4f11, Er Erbium 167 14 9 s [Xe]_6s2_4f12, Tm Thulium 169 15 9 s [Xe]_6s2_4f13, Yb Ytterbium 173 16 9 s [Xe]_6s2_4f14, Lu Lutetium 175 17 9 s [Xe]_6s2_4f14_5d1, Hf Hafnium 178 4 6 s [Xe]_6s2_4f14_5d2,
    Ta Tantalum 181 5 6 s [Xe]_6s2_4f14_5d3, W Tungsten 184 6 6 s [Xe]_6s2_4f14_5d4, Re Rhenium 186 7 6 s [Xe]_6s2_4f14_5d5, Os Osmium 190 8 6 s [Xe]_6s2_4f14_5d6, Ir Iridium 192 9 6 s [Xe]_6s2_4f14_5d7, Pt Platinum 195 10 6 s [Xe]_6s1_4f14_5d9, Au Gold 197 11 6 s [Xe]_6s1_4f14_5d10, Hg Mercury 201 12 6 l [Xe]_6s2_4f14_5d10,
    Tl Thallium 204 13 6 s [Xe]_6s2_4f14_5d10_6p1, Pb Lead 207 14 6 s [Xe]_6s2_4f14_5d10_6p2, Bi Bismuth 209 15 6 s [Xe]_6s2_4f14_5d10_6p3, Po Polonium (209) 16 6 s [Xe]_6s2_4f14_5d10_6p4, At Astatine (210) 17 6 s [Xe]_6s2_4f14_5d10_6p5, Rn Radon (222) 18 6 g [Xe]_6s2_4f14_5d10_6p6, Fr Francium (223) 1 7 s [Rn]_7s1, Ra Radium (226) 2 7 s [Rn]_7s2,
    Ac Actinium (227) 3 10 s [Rn]_7s2_6d1, Th Thorium 232 4 10 s [Rn]_7s2_6d2, Pa Protactinium 231 5 10 s [Rn]_7s2_5f2_6d1, U Uranium 238 6 10 s [Rn]_7s2_5f3_6d1, Np Neptunium (237) 7 10 s [Rn]_7s2_5f4_6d1, Pu Plutonium (244) 8 10 s [Rn]_7s2_5f6, Am Americium (243) 9 10 s [Rn]_7s2_5f7, Cm Curium (247) 10 10 s [Rn]_7s2_5f7_6d1,
    Bk Berkelium (247) 11 10 s [Rn]_7s2_5f9, Cf Californium (251) 12 10 s [Rn]_7s2_5f10, Es Einsteinium (252) 13 10 s [Rn]_7s2_5f11, Fm Fermium (257) 14 10 u [Rn]_7s2_5f12, Md Mendelevium (258) 15 10 u [Rn]_7s2_5f13, No Nobelium (259) 16 10 u [Rn]_7s2_5f14, Lr Lawrencium (266) 17 10 u [Rn]_7s2_5f14_7p1, Rf Rutherfordium (267) 4 7 s [Rn]_7s2_5f14_6d2,
    Db Dubnium (268) 5 7 u [Rn]_7s2_5f14_6d3, Sg Seaborgium (269) 6 7 u [Rn]_7s2_5f14_6d4, Bh Bohrium (270) 7 7 u [Rn]_7s2_5f14_6d5, Hs Hassium (269) 8 7 u [Rn]_7s2_5f14_6d6, Mt Meitnerium (278) 9 7 u [Rn]_7s2_5f14_6d7, Ds Darmstadtium (281) 10 7 u [Rn]_7s2_5f14_6d8, Rg Roentgenium (282) 11 7 u [Rn]_7s2_5f14_6d9, Cn Copernicium (285) 12 7 l [Rn]_7s2_5f14_6d10,
    Nh Nihonium (286) 13 7 s [Rn]_7s2_5f14_6d10_7p1, Fl Flerovium (289) 14 7 s [Rn]_7s2_5f14_6d10_7p2, Mc Moscovium (289) 15 7 s [Rn]_7s2_5f14_6d10_7p3, Lv Livermorium (293) 16 7 s [Rn]_7s2_5f14_6d10_7p4, Ts Tennessine (294) 17 7 s [Rn]_7s2_5f14_6d10_7p5, Og Oganesson (294) 18 7 u [Rn]_7s2_5f14_6d10_7p6`;
  const METALLOID = ['B', 'Si', 'Ge', 'As', 'Sb', 'Te'], NONMETAL = ['H', 'C', 'N', 'O', 'P', 'S', 'Se'], ST = { s: 'solid', l: 'liquid', g: 'gas', u: 'unknown' }, CORE = {};
  TT.ptElements = RAW.trim().split(/,\s*/).map((s, k) => {
    const [sym, name, ar, col, row, st, cf] = s.split(' '), z = k + 1, f = +row > 7;
    const config = cf.replace(/_/g, ' ').replace(/\[(\w+)\]/, (_, c) => CORE[c]); CORE[sym] = config;
    const group = f ? null : +col, period = f ? +row - 3 : +row;
    const cat = f ? (period === 6 ? 'lanthanide' : 'actinide') : NONMETAL.includes(sym) ? 'nonmetal' : METALLOID.includes(sym) ? 'metalloid' : group === 1 ? 'alkali' : group === 2 ? 'alkaline' : group <= 12 ? 'transition' : group === 17 ? 'halogen' : group === 18 ? 'noble' : 'post';
    const metal = !['nonmetal', 'metalloid', 'halogen', 'noble'].includes(cat);
    return { z, sym, name, Ar: +ar.replace(/[()]/g, ''), noStable: ar[0] === '(', group, period, col: +col, row: +row, cat, type: metal ? 'metal' : cat === 'metalloid' ? 'metalloid' : 'non-metal', state: ST[st], config };
  });
  // Shells: add up the electrons in each principal shell n of the full configuration (Fe 4s2 3d6 -> 2.8.14.2).
  TT.ptConfig = z => {
    const sub = TT.ptElements[z - 1].config.split(' ').map(t => [+t[0], 'spdf'.indexOf(t[1]), t.slice(0, 2), +t.slice(2)]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const shells = []; sub.forEach(([n, , , e]) => shells[n - 1] = (shells[n - 1] || 0) + e);
    const sup = n => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
    return { shells, text: shells.join('.'), spdf: sub.map(([, , s, e]) => s + sup(e)).join(' ') };
  };
  TT.ptValence = el => el.group === null ? null : el.group <= 2 ? el.group : el.group >= 13 ? (el.z === 2 ? 2 : el.group - 10) : null;

  // One tap-the-element challenge {q, z, why} at level 1 Easy, 2 Medium (the original), 3 Hard. The right tap is element z.
  TT.ptQ = lv => {
    const E = TT.ptElements, el = z => E[z - 1], cfg = z => TT.ptConfig(z).text, sup = c => String(c).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
    if (lv === 1) { const x = TT.pick(E.slice(0, 20)); return TT.pick([{ q: `Tap ${x.name}.`, z: x.z }, { q: `Tap the element with symbol ${x.sym}.`, z: x.z }, { q: `Tap the element with ${x.z} protons.`, z: x.z }]); }
    if (lv === 2) {
      const x = TT.pick(E.filter(e => e.z <= 20 || ((e.cat === 'halogen' || e.cat === 'noble') && e.z <= 54))), k = TT.rint(0, 2);
      return { q: [`Tap the element with electronic configuration ${cfg(x.z)}.`, `Tap the element in Group ${x.group}, Period ${x.period}.`, `Tap the element with ${x.z} protons.`][k], z: x.z };
    }
    const k = TT.pick(['ion', 'mass', 'formula', 'more', 'trend']);
    if (k === 'ion') {
      const x = TT.pick(E.slice(2, 20).filter(e => [1, 2, 13, 15, 16, 17].includes(e.group) && e.z !== 5 && e.z !== 6)), c = x.group <= 13 ? x.group % 10 : x.group - 18, ion = x.z - c;
      return { q: `Tap the element that forms a ${Math.abs(c)}${c > 0 ? '+' : '−'} ion with electronic configuration ${cfg(ion)}.`, z: x.z,
        why: `${x.sym}${sup(Math.abs(c) > 1 ? Math.abs(c) : '')}${c > 0 ? '⁺' : '⁻'} has ${ion} electrons; ${c > 0 ? `add back the ${c} lost` : `take away the ${-c} gained`} to get ${x.z} protons.` };
    }
    if (k === 'mass') {
      const x = TT.pick(E.slice(1, 20)), A = x.sym === 'Cl' ? TT.pick([35, 37]) : Math.round(x.Ar);
      return { q: `An atom has nucleon (mass) number ${A} and ${A - x.z} neutrons. Tap the element.`, z: x.z, why: `Protons = ${A} − ${A - x.z} = ${x.z}, so it is ${x.name}.` };
    }
    if (k === 'formula') {
      const x = TT.pick([3, 11, 19, 4, 12, 20, 13].map(el)), v = x.group % 10, ox = ['X2O', 'XO', 'X2O3'][v - 1], cl = ['XCl', 'XCl2', 'XCl3'][v - 1], f = TT.pick([[ox, 'oxide'], [cl, 'chloride']]);
      // Period 4 also holds transition metals (FeO, CuCl, ZnCl2...), so rule them out to keep one answer.
      return { q: `Metal X is in Period ${x.period}${x.period === 4 ? ' (X is not a transition metal)' : ''} and forms ${f[1] === 'oxide' ? 'an' : 'a'} ${f[1]} with formula ${f[0]}. Tap X.`, z: x.z, why: `${f[0]} means X forms X${v > 1 ? sup(v) : ''}⁺ ions, so X is in Group ${x.group}; Group ${x.group}, Period ${x.period} is ${x.name}.` };
    }
    if (k === 'more') {
      const n = TT.pick([el(2), el(10), el(18)]), d = TT.pick([1, 2, 3, -1, -2, -3].filter(d => n.z + d > 0)), x = el(n.z + d);
      return { q: `Tap the element whose atoms have ${Math.abs(d)} ${d > 0 ? 'more' : 'fewer'} electron${Math.abs(d) > 1 ? 's' : ''} than an atom of ${n.name}.`, z: x.z, why: `${n.name} has ${n.z}; ${n.z} ${d > 0 ? '+' : '−'} ${Math.abs(d)} = ${x.z}, which is ${x.name} (${cfg(x.z)}).` };
    }
    return TT.pick([{ q: 'Tap the most reactive metal in Group 1 among Periods 2 to 4.', z: 19, why: 'Reactivity of Group 1 rises down the group, so potassium (Period 4) wins.' },
      { q: 'Tap the most reactive halogen.', z: 9, why: 'Halogen reactivity falls down the group, so fluorine is the most reactive.' },
      { q: 'Tap the halogen that is a red-brown liquid at room temperature.', z: 35, why: 'Bromine: the only liquid halogen at room temperature.' },
      { q: 'Tap the halogen that is a grey-black solid and is displaced from its salts by chlorine and bromine.', z: 53, why: 'Iodine is below chlorine and bromine, so both displace it.' },
      { q: 'Tap the Group 2 metal that reacts most vigorously with water among Periods 2 to 4.', z: 20, why: 'Group 2 reactivity rises down the group, so calcium (Period 4) is most reactive.' },
      { q: 'Tap the Period 3 element that is a metalloid used in computer chips.', z: 14, why: 'Silicon is a semiconductor, between metals and non-metals.' }]);
  };

  const CAT = { alkali: ['Alkali metals', '#ffb3a7'], alkaline: ['Alkaline earth metals', '#ffd59e'], transition: ['Transition metals', '#c9d6ff'], post: ['Post-transition metals', '#d5d9e2'], lanthanide: ['Lanthanides', '#ffcfe9'], actinide: ['Actinides', '#f2b8d6'], metalloid: ['Metalloids', '#cfe8c4'], nonmetal: ['Other non-metals', '#fff1a8'], halogen: ['Halogens', '#a8ecd9'], noble: ['Noble gases', '#e3c8ff'] };
  const TREND = {
    alkali: 'Group 1 metals have 1 outer electron, which they lose to form 1+ ions. Down the group they get MORE reactive (the outer electron is further from the nucleus, so it is lost more easily) and their melting points fall. They react with water to give an alkali and hydrogen gas.',
    alkaline: 'Group 2 metals have 2 outer electrons and form 2+ ions. They are less reactive than Group 1, and get more reactive down the group.',
    transition: 'Transition metals have high melting points and densities, form coloured compounds (copper(II) sulfate is blue), can form ions with different charges (Fe²⁺ and Fe³⁺), and are often catalysts (iron in the Haber process).',
    halogen: 'Group 17 halogens have 7 outer electrons and gain 1 to form 1− ions. Down the group they get LESS reactive and darker: fluorine pale yellow gas, chlorine yellow-green gas, bromine red-brown liquid, iodine grey-black solid. A more reactive halogen displaces a less reactive one from its salt.',
    noble: 'Group 18 noble gases have a full outer shell, so they are unreactive and exist as single atoms. Boiling points rise down the group. Uses: helium in balloons, argon in light bulbs, neon in signs.',
    post: 'Post-transition metals such as aluminium, tin and lead sit to the right of the transition metals. They are softer and melt at lower temperatures than transition metals, and their outer electrons follow the group number: aluminium in Group 13 has 3, lead in Group 14 has 4.',
    lanthanide: 'Lanthanides (57–71) are reactive silvery metals that fill the inner 4f sub-shell, so they are all very alike chemically. Neodymium makes the strongest magnets. They belong in Period 6 but are drawn in a row below the table to keep it narrow.',
    actinide: 'Actinides (89–103) fill the inner 5f sub-shell and are all radioactive. Uranium and plutonium are nuclear fuels; most after uranium are made only in laboratories. They belong in Period 7 but are drawn in a row below the table.',
    metalloid: 'Metalloids (boron, silicon, germanium, arsenic, antimony, tellurium) have properties between metals and non-metals. Silicon and germanium are semiconductors used in computer chips.',
    nonmetal: 'Non-metals are usually poor conductors of heat and electricity, and many are gases. They tend to gain or share electrons.',
  };

  TT.tools.periodic = {
    name: 'Periodic table', subject: 'Chemistry', level: 'Sec 3–4', blurb: 'Tap an element for its electron arrangement, group, period and trends. Filter by family.',
    mount(el) {
      const E = TT.ptElements; let sel = 11, filter = 'all', colour = 'cat', target = null;
      const FIL = { all: 'All', alkali: 'Alkali metals', alkaline: 'Alkaline earth metals', transition: 'Transition metals', post: 'Post-transition metals', lanthanide: 'Lanthanides', actinide: 'Actinides', metalloid: 'Metalloids', halogen: 'Halogens', noble: 'Noble gases', metal: 'Metals', nonmetal: 'Non-metals' };
      // The grid scales with its box (container query units); small cells drop the name, then Ar, keeping Z + symbol.
      el.innerHTML = `<style>
        .pt-box{container-type:inline-size}
        .pt-grid{display:grid;grid-template-columns:repeat(18,minmax(0,1fr));gap:clamp(2px,.3cqi,4px);min-width:620px}
        .pt-grid button.pt-c{min-height:clamp(46px,5.4cqi,84px);padding:2px 1px;border-radius:clamp(5px,.6cqi,9px);border:1.5px solid #14161f;color:#14161f;flex-direction:column;gap:0;line-height:1.05;font-weight:800;overflow:hidden}
        .pt-c small{font-size:clamp(9px,.95cqi,14px);opacity:.8}.pt-c b{font:600 clamp(14px,2cqi,28px) Fredoka,sans-serif}
        .pt-c i,.pt-c em{font-size:clamp(8px,.72cqi,12px);font-style:normal;opacity:.8;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        @container (max-width:1050px){.pt-c em{display:none}}
        @container (max-width:820px){.pt-c i{display:none}}
        .pt-grid button.pt-c.pt-dim{opacity:.2}.pt-grid button.pt-c[aria-pressed=true]{outline:4px solid var(--blue);outline-offset:1px}
        .pt-gh{font-size:clamp(10px,.9cqi,14px);font-weight:800;text-align:center;opacity:.7;align-self:end}
        .pt-mk{border:1.5px dashed #14161f;border-radius:clamp(5px,.6cqi,9px);color:#14161f;background:var(--c);display:grid;place-items:center;font-size:clamp(8px,.8cqi,13px);font-weight:800;text-align:center}
        .pt-fl{font-size:clamp(9px,.9cqi,14px);font-weight:800;opacity:.7;align-self:center;text-align:right;padding-right:4px}
        .pt-gap{height:clamp(6px,.8cqi,14px)}
        .pt-key{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:14px;margin:8px 0}.pt-key span::before{content:"";display:inline-block;width:14px;height:14px;border-radius:4px;margin-right:5px;vertical-align:-2px;background:var(--c);border:1px solid #14161f}
        .pt-shell{width:100%;max-width:260px;display:block;margin:auto}
      </style>
      <div class="row chips" role="group" aria-label="Show a family">${Object.entries(FIL).map(([k, v]) => `<button class="chip" data-f="${k}">${v}</button>`).join('')}</div>
      <div class="row"><span>Colour by</span><div class="seg" role="group" aria-label="Colour by"><button data-c="cat">Family</button><button data-c="state">State at room temperature</button></div></div>
      <div class="scroll pt-box"><div class="pt-grid" id="pt-grid"></div></div>
      <div class="pt-key" id="pt-key"></div>
      <div class="split">
        <div class="panel"><div class="tile"><small id="pt-z"></small><b id="pt-sym"></b><span id="pt-name"></span></div><ul class="facts" id="pt-facts"></ul></div>
        <div class="panel"><svg class="pt-shell" id="pt-svg" viewBox="-130 -130 260 260" role="img" aria-label="Electron shells"></svg><p id="pt-trend"></p>
          <div class="card"><b>Challenge</b><p id="pt-q">Press New challenge, then tap the right element in the table.</p><div class="row"><button class="pri" id="pt-new">New challenge</button>${TT.levelSel('pt')}</div><p id="pt-r" aria-live="polite"></p></div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id);
      const STATE = { solid: '#d5d9e2', liquid: '#9fd3ff', gas: '#ffe08a', unknown: '#f4f4f4' };
      const bg = x => colour === 'cat' ? CAT[x.cat][1] : STATE[x.state];
      const ar = x => x.noStable ? `[${x.Ar}]` : x.Ar;
      const shown = x => filter === 'all' || x.cat === filter || (filter === 'metal' && x.type === 'metal') || (filter === 'nonmetal' && x.type === 'non-metal');
      let g = ''; for (let k = 1; k <= 18; k++) g += `<div class="pt-gh" style="grid-row:1;grid-column:${k}">${k}</div>`;
      // Rows 1–7 are periods; a gap row, then lanthanides (9 -> grid row 10) and actinides (10 -> 11), marked in group 3.
      g += `<div class="pt-mk" style="grid-row:7;grid-column:3;--c:${CAT.lanthanide[1]}">57–71</div><div class="pt-mk" style="grid-row:8;grid-column:3;--c:${CAT.actinide[1]}">89–103</div>`
        + `<div class="pt-gap" style="grid-row:9;grid-column:1/-1"></div><div class="pt-fl" style="grid-row:10;grid-column:1/3">Lanthanides</div><div class="pt-fl" style="grid-row:11;grid-column:1/3">Actinides</div>`;
      g += E.map(x => `<button class="pt-c" data-z="${x.z}" style="grid-row:${x.row + 1};grid-column:${x.col}" aria-label="${x.name}, atomic number ${x.z}"><small>${x.z}</small><b>${x.sym}</b><em>${x.name}</em><i>${ar(x)}</i></button>`).join('');
      $('pt-grid').innerHTML = g;
      const draw = () => {
        const x = E[sel - 1], c = TT.ptConfig(x.z), v = TT.ptValence(x);
        el.querySelectorAll('.pt-c').forEach(b => { const e = E[b.dataset.z - 1]; b.style.background = bg(e); b.classList.toggle('pt-dim', !shown(e)); b.setAttribute('aria-pressed', +b.dataset.z === sel); });
        el.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === filter));
        el.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === colour));
        $('pt-key').innerHTML = (colour === 'cat' ? Object.values(CAT) : Object.entries(STATE).map(([k, v]) => [k, v])).map(([n, c]) => `<span style="--c:${c}">${n}</span>`).join('');
        $('pt-z').textContent = x.z; $('pt-sym').textContent = x.sym; $('pt-name').textContent = x.name;
        const n = c.shells.length, p = x.period;
        $('pt-facts').innerHTML = [`Atomic (proton) number <b>${x.z}</b>, relative atomic mass A<sub>r</sub> = <b>${ar(x)}</b>${x.noStable ? ' (no stable isotope: mass number of the longest-lived one)' : ''}`,
          (x.group ? `Group <b>${x.group}</b>${x.group === 18 ? ' (also called Group 0)' : ''}` : `f-block (${CAT[x.cat][0].toLowerCase()}, drawn below the table), no group number`) + `, Period <b>${p}</b>`,
          `<b>${x.type}</b>, ${CAT[x.cat][0].toLowerCase()}; ${x.state === 'unknown' ? 'state at room temperature not known (only a few atoms have been made)' : `<b>${x.state}</b> at room temperature`}`,
          `Electronic configuration <b>${c.text}</b> <small>(${c.spdf})</small>`,
          `${n} occupied shell${n > 1 ? 's' : ''}` + (n === p ? `, so it is in Period ${p}` : `, yet it is in Period ${p}: its outer electrons have dropped into an inner sub-shell (an exception)`)
            + (v ? `; ${v} outer (valence) electron${v > 1 ? 's' : ''}` + (x.z !== 2 ? `, so it is in Group ${x.group}` : '')
              : n !== p ? '' : x.group ? `; transition metals fill an inner sub-shell (${p - 1}d), so the outer shell stays at 1–2 electrons` : `; it fills an inner sub-shell (${p - 2}f), so the outer shell stays at 2–3 electrons`)].map(s => `<li>${s}</li>`).join('');
        // Up to 7 shells and 32 electrons in one shell: squeeze rings and shrink dots for heavy atoms.
        const step = Math.min(26, 92 / Math.max(1, n - 1)), dot = n > 4 ? 3.5 : 5;
        let s = '<circle r="16" fill="#e4002b"/><text class="lbl" y="5" fill="#fff" style="fill:#fff">' + x.sym + '</text>';
        c.shells.forEach((m, i) => {
          const R = 34 + i * step; s += `<circle r="${R}" fill="none" stroke="currentColor" stroke-opacity=".35" stroke-width="2"/>`;
          for (let j = 0; j < m; j++) { const a = j / m * 2 * Math.PI - Math.PI / 2; s += `<circle cx="${(R * Math.cos(a)).toFixed(1)}" cy="${(R * Math.sin(a)).toFixed(1)}" r="${dot}" fill="#2f54eb"/>`; }
        });
        $('pt-svg').innerHTML = s;
        $('pt-trend').textContent = TREND[x.cat] + ` Across Period ${p}, elements change from metals on the left to non-metals on the right${p <= 4 ? `, and every element has ${p} occupied shell${p > 1 ? 's' : ''}` : `, and the outer electrons are in shell ${p}`}.`;
      };
      el.querySelectorAll('.pt-c').forEach(b => b.onclick = () => {
        sel = +b.dataset.z; draw();
        if (target) { const ok = target.z === sel; $('pt-r').textContent = ok ? `Yes! ${E[sel - 1].name} is right.${target.why ? ' ' + target.why : ''}` : `Not ${E[sel - 1].name}. Look at the facts below and try again.`; $('pt-r').className = ok ? 'ok' : 'bad'; if (ok) target = null; }
      });
      el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { filter = b.dataset.f; draw(); });
      el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { colour = b.dataset.c; draw(); });
      $('pt-new').onclick = () => {
        target = TT.ptQ(TT.level('pt')); $('pt-q').textContent = target.q; $('pt-r').textContent = '';
      };
      draw();
    }
  };

  // Printable worksheet question (worksheet.js): "Tap …" becomes "Name …". "Tap Calcium." gives the answer away on paper, so it is skipped.
  TT.qmakers.periodic = { make: lv => { for (let i = 0; i < 20; i++) { const c = TT.ptQ(lv), e = TT.ptElements[c.z - 1]; if (/^Tap [A-Z][a-z]+\.$/.test(c.q)) continue;
    return { q: c.q.replace(/^Tap the /, 'Name the ').replace(/ Tap (X|the element)\.$/, ' Name $1.'), a: `${e.name} (${e.sym})` + (c.why ? ' — ' + c.why : '') }; } return null; } };
})(globalThis.TT = globalThis.TT || {});
