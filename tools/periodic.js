(TT => {
  // Elements 1–36: symbol, name, Ar (O-level data sheet values).
  const RAW = 'H Hydrogen 1,He Helium 4,Li Lithium 7,Be Beryllium 9,B Boron 11,C Carbon 12,N Nitrogen 14,O Oxygen 16,F Fluorine 19,Ne Neon 20,Na Sodium 23,Mg Magnesium 24,Al Aluminium 27,Si Silicon 28,P Phosphorus 31,S Sulfur 32,Cl Chlorine 35.5,Ar Argon 40,K Potassium 39,Ca Calcium 40,' +
    'Sc Scandium 45,Ti Titanium 48,V Vanadium 51,Cr Chromium 52,Mn Manganese 55,Fe Iron 56,Co Cobalt 59,Ni Nickel 59,Cu Copper 64,Zn Zinc 65,Ga Gallium 70,Ge Germanium 73,As Arsenic 75,Se Selenium 79,Br Bromine 80,Kr Krypton 84';
  const METALLOID = ['B', 'Si', 'Ge', 'As'], GAS = ['H', 'He', 'N', 'O', 'F', 'Ne', 'Cl', 'Ar', 'Kr'];
  const pos = z => {
    const [start, period] = z <= 2 ? [1, 1] : z <= 10 ? [3, 2] : z <= 18 ? [11, 3] : [19, 4], i = z - start;
    const group = period === 1 ? (z === 1 ? 1 : 18) : period < 4 ? (i < 2 ? i + 1 : i + 11) : (i < 2 ? i + 1 : i + 1);
    return { period, group };
  };
  TT.ptElements = RAW.split(',').map((s, k) => {
    const [sym, name, Ar] = s.split(' '), z = k + 1, { period, group } = pos(z);
    const cat = sym === 'H' ? 'nonmetal' : group === 1 ? 'alkali' : group === 2 ? 'alkaline' : group >= 3 && group <= 12 ? 'transition' : group === 17 ? 'halogen' : group === 18 ? 'noble' : METALLOID.includes(sym) ? 'metalloid' : ['Al', 'Ga'].includes(sym) ? 'metal' : 'nonmetal';
    const metal = ['alkali', 'alkaline', 'transition', 'metal'].includes(cat);
    return { z, sym, name, Ar: +Ar, group, period, cat, type: metal ? 'metal' : cat === 'metalloid' ? 'metalloid' : 'non-metal', state: GAS.includes(sym) ? 'gas' : sym === 'Br' ? 'liquid' : 'solid' };
  });
  // Shells by real sub-shell filling (1s 2s 2p 3s 3p 4s 3d 4p), with the Cr and Cu exceptions.
  TT.ptConfig = z => {
    const order = [['1s', 2], ['2s', 2], ['2p', 6], ['3s', 2], ['3p', 6], ['4s', 2], ['3d', 10], ['4p', 6]], fill = {};
    let e = z; for (const [s, cap] of order) { if (e <= 0) break; fill[s] = Math.min(cap, e); e -= fill[s]; }
    if (z === 24 || z === 29) { fill['4s'] = 1; fill['3d'] += 1; }
    const shells = []; for (const s in fill) shells[+s[0] - 1] = (shells[+s[0] - 1] || 0) + fill[s];
    const sup = n => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
    const spdf = ['1s', '2s', '2p', '3s', '3p', '3d', '4s', '4p'].filter(s => fill[s]).map(s => s + sup(fill[s])).join(' ');
    return { shells, text: shells.join('.'), spdf };
  };
  TT.ptValence = el => el.group <= 2 ? el.group : el.group >= 13 ? (el.z === 2 ? 2 : el.group - 10) : null;

  const CAT = { alkali: ['Alkali metals', '#ffb3a7'], alkaline: ['Alkaline earth metals', '#ffd59e'], transition: ['Transition metals', '#c9d6ff'], metal: ['Other metals', '#d5d9e2'], metalloid: ['Metalloids', '#cfe8c4'], nonmetal: ['Other non-metals', '#fff1a8'], halogen: ['Halogens', '#a8ecd9'], noble: ['Noble gases', '#e3c8ff'] };
  const TREND = {
    alkali: 'Group 1 metals have 1 outer electron, which they lose to form 1+ ions. Down the group they get MORE reactive (the outer electron is further from the nucleus, so it is lost more easily) and their melting points fall. They react with water to give an alkali and hydrogen gas.',
    alkaline: 'Group 2 metals have 2 outer electrons and form 2+ ions. They are less reactive than Group 1, and get more reactive down the group.',
    transition: 'Transition metals have high melting points and densities, form coloured compounds (copper(II) sulfate is blue), can form ions with different charges (Fe²⁺ and Fe³⁺), and are often catalysts (iron in the Haber process).',
    halogen: 'Group 17 halogens have 7 outer electrons and gain 1 to form 1− ions. Down the group they get LESS reactive and darker: fluorine pale yellow gas, chlorine yellow-green gas, bromine red-brown liquid. A more reactive halogen displaces a less reactive one from its salt.',
    noble: 'Group 18 noble gases have a full outer shell, so they are unreactive and exist as single atoms. Boiling points rise down the group. Uses: helium in balloons, argon in light bulbs, neon in signs.',
    metal: 'Aluminium and gallium are metals in Group 13 with 3 outer electrons.',
    metalloid: 'Metalloids have properties between metals and non-metals. Silicon and germanium are semiconductors used in computer chips.',
    nonmetal: 'Non-metals are usually poor conductors of heat and electricity, and many are gases. They tend to gain or share electrons.',
  };

  TT.tools.periodic = {
    name: 'Periodic table', subject: 'Chemistry', level: 'Sec 3–4', blurb: 'Tap an element for its electron arrangement, group, period and trends. Filter by family.',
    mount(el) {
      const E = TT.ptElements; let sel = 11, filter = 'all', colour = 'cat', target = null;
      const FIL = { all: 'All', alkali: 'Alkali metals', halogen: 'Halogens', noble: 'Noble gases', transition: 'Transition metals', metal: 'Metals', nonmetal: 'Non-metals' };
      el.innerHTML = `<style>
        .pt-grid{display:grid;grid-template-columns:repeat(18,minmax(38px,1fr));gap:3px;min-width:740px}
        .pt-grid button.pt-c{min-height:54px;padding:2px;border-radius:8px;border:1.5px solid #14161f;color:#14161f;flex-direction:column;gap:0;line-height:1.05;font-weight:800}
        .pt-c small{font-size:11px;opacity:.8}.pt-c b{font:600 20px Fredoka,sans-serif}.pt-c i{font-size:10px;font-style:normal;opacity:.8}
        .pt-grid button.pt-c.pt-dim{opacity:.2}.pt-grid button.pt-c[aria-pressed=true]{outline:4px solid var(--blue);outline-offset:1px}
        .pt-gh{font-size:12px;font-weight:800;text-align:center;opacity:.7;align-self:end}
        .pt-key{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:14px;margin:8px 0}.pt-key span::before{content:"";display:inline-block;width:14px;height:14px;border-radius:4px;margin-right:5px;vertical-align:-2px;background:var(--c);border:1px solid #14161f}
        .pt-shell{width:100%;max-width:260px;display:block;margin:auto}
      </style>
      <div class="row chips" role="group" aria-label="Show a family">${Object.entries(FIL).map(([k, v]) => `<button class="chip" data-f="${k}">${v}</button>`).join('')}</div>
      <div class="row"><span>Colour by</span><div class="seg" role="group" aria-label="Colour by"><button data-c="cat">Family</button><button data-c="state">State at room temperature</button></div></div>
      <div class="scroll"><div class="pt-grid" id="pt-grid"></div></div>
      <div class="pt-key" id="pt-key"></div>
      <div class="split">
        <div class="panel"><div class="tile"><small id="pt-z"></small><b id="pt-sym"></b><span id="pt-name"></span></div><ul class="facts" id="pt-facts"></ul></div>
        <div class="panel"><svg class="pt-shell" id="pt-svg" viewBox="-130 -130 260 260" role="img" aria-label="Electron shells"></svg><p id="pt-trend"></p>
          <div class="card"><b>Challenge</b><p id="pt-q">Press New challenge, then tap the right element in the table.</p><button class="pri" id="pt-new">New challenge</button><p id="pt-r" aria-live="polite"></p></div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id);
      const STATE = { solid: '#d5d9e2', liquid: '#9fd3ff', gas: '#ffe08a' };
      const bg = x => colour === 'cat' ? CAT[x.cat][1] : STATE[x.state];
      const shown = x => filter === 'all' || x.cat === filter || (filter === 'metal' && x.type === 'metal') || (filter === 'nonmetal' && x.type === 'non-metal');
      let g = ''; for (let k = 1; k <= 18; k++) g += `<div class="pt-gh" style="grid-row:1;grid-column:${k}">${k}</div>`;
      g += E.map(x => `<button class="pt-c" data-z="${x.z}" style="grid-row:${x.period + 1};grid-column:${x.group}" aria-label="${x.name}, atomic number ${x.z}"><small>${x.z}</small><b>${x.sym}</b><i>${x.Ar}</i></button>`).join('');
      $('pt-grid').innerHTML = g;
      const draw = () => {
        const x = E[sel - 1], c = TT.ptConfig(x.z), v = TT.ptValence(x);
        el.querySelectorAll('.pt-c').forEach(b => { const e = E[b.dataset.z - 1]; b.style.background = bg(e); b.classList.toggle('pt-dim', !shown(e)); b.setAttribute('aria-pressed', +b.dataset.z === sel); });
        el.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === filter));
        el.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === colour));
        $('pt-key').innerHTML = (colour === 'cat' ? Object.values(CAT) : Object.entries(STATE).map(([k, v]) => [k, v])).map(([n, c]) => `<span style="--c:${c}">${n}</span>`).join('');
        $('pt-z').textContent = x.z; $('pt-sym').textContent = x.sym; $('pt-name').textContent = x.name;
        $('pt-facts').innerHTML = [`Atomic (proton) number <b>${x.z}</b>, relative atomic mass A<sub>r</sub> = <b>${x.Ar}</b>`,
          `Group <b>${x.group}</b>${x.group === 18 ? ' (also called Group 0)' : ''}, Period <b>${x.period}</b>`,
          `<b>${x.type}</b>, ${CAT[x.cat][0].toLowerCase()}; <b>${x.state}</b> at room temperature`,
          `Electronic configuration <b>${c.text}</b> <small>(${c.spdf})</small>`,
          `${c.shells.length} occupied shells, so it is in Period ${x.period}` + (v ? `; ${v} outer (valence) electron${v > 1 ? 's' : ''}` + (x.z !== 2 && (x.group >= 13 || x.group <= 2) ? `, so it is in Group ${x.group}` : '') : '; transition metals fill an inner shell (3d), so the outer shell stays at 1–2 electrons')].map(s => `<li>${s}</li>`).join('');
        let s = '<circle r="16" fill="#e4002b"/><text class="lbl" y="5" fill="#fff" style="fill:#fff">' + x.sym + '</text>';
        c.shells.forEach((n, i) => {
          const R = 34 + i * 26; s += `<circle r="${R}" fill="none" stroke="currentColor" stroke-opacity=".35" stroke-width="2"/>`;
          for (let j = 0; j < n; j++) { const a = j / n * 2 * Math.PI - Math.PI / 2; s += `<circle cx="${(R * Math.cos(a)).toFixed(1)}" cy="${(R * Math.sin(a)).toFixed(1)}" r="5" fill="#2f54eb"/>`; }
        });
        $('pt-svg').innerHTML = s;
        $('pt-trend').textContent = TREND[x.cat] + ` Across Period ${x.period}, elements change from metals on the left to non-metals on the right, and every element has ${c.shells.length} occupied shell${c.shells.length > 1 ? 's' : ''}.`;
      };
      el.querySelectorAll('.pt-c').forEach(b => b.onclick = () => {
        sel = +b.dataset.z; draw();
        if (target) { const ok = target(E[sel - 1]); $('pt-r').textContent = ok ? `Yes! ${E[sel - 1].name} is right.` : `Not ${E[sel - 1].name}. Look at the facts below and try again.`; $('pt-r').className = ok ? 'ok' : 'bad'; if (ok) target = null; }
      });
      el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { filter = b.dataset.f; draw(); });
      el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { colour = b.dataset.c; draw(); });
      $('pt-new').onclick = () => {
        const x = TT.pick(E.filter(e => e.z <= 20 || e.cat === 'halogen' || e.cat === 'noble')), k = TT.rint(0, 2);
        const [q, t] = [[`Tap the element with electronic configuration ${TT.ptConfig(x.z).text}.`, e => e.z === x.z],
          [`Tap the element in Group ${x.group}, Period ${x.period}.`, e => e.z === x.z],
          [`Tap the element with ${x.z} protons.`, e => e.z === x.z]][k];
        target = t; $('pt-q').textContent = q; $('pt-r').textContent = '';
      };
      draw();
    }
  };
})(globalThis.TT = globalThis.TT || {});
