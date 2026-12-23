(TT => {
  TT.spMethods = {
    filtration: { name: 'Filtration', uses: 'Filtration separates an insoluble solid from a liquid' },
    evaporation: { name: 'Evaporation to dryness', uses: 'Evaporation to dryness removes the solvent to leave a dissolved solid that does not decompose on heating' },
    crystallisation: { name: 'Crystallisation', uses: 'Crystallisation gets crystals of a dissolved solid: heat to a saturated solution, then cool' },
    simple: { name: 'Simple distillation', uses: 'Simple distillation collects the pure solvent from a solution' },
    fractional: { name: 'Fractional distillation', uses: 'Fractional distillation separates miscible liquids with different boiling points' },
    chroma: { name: 'Paper chromatography', uses: 'Paper chromatography separates dissolved substances (such as dyes) that travel at different speeds up the paper' },
    magnet: { name: 'Magnet', uses: 'A magnet pulls out a magnetic solid (iron, nickel, cobalt, steel) from a mixture of solids' },
    funnel: { name: 'Separating funnel', uses: 'A separating funnel separates immiscible liquids that form two layers' },
  };
  // Each mixture: what it is, picture colours, and verdicts that differ from "unsuitable". Missing method = unsuitable, explained by m.nature.
  TT.spMixes = {
    sandWater: { name: 'Sand and water', nature: 'Sand is an insoluble solid in water.', liq: '#d4e9ff', sand: '#c79a5b',
      v: { filtration: ['best', 'Sand is insoluble, so it is trapped on the filter paper as the residue. Water passes through as the filtrate.'],
        evaporation: ['works', 'The sand is left behind, but all the water is lost and it wastes energy. Filtration is quicker and keeps both.'],
        simple: ['works', 'You would collect pure water and leave the sand, but filtration does the job without heating.'],
        funnel: ['no', 'Sand is a solid, not a second liquid layer. It would clog the tap.'] } },
    sandSalt: { name: 'Sand and salt', nature: 'Both are solids; salt dissolves in water but sand does not.', liq: '#d4e9ff', sand: '#c79a5b', salt: '#ffffff',
      v: { filtration: ['best', 'Step 1: add water and stir so the salt dissolves. Step 2: filter, so the sand stays on the paper as the residue. Step 3: evaporate the filtrate to dryness to get the salt.'],
        evaporation: ['works', 'Only as the last step: first dissolve the salt in water and filter off the sand, then evaporate the filtrate to get the salt.'],
        magnet: ['no', 'Neither sand nor salt is magnetic.'] } },
    saltSol: { name: 'Salt solution', nature: 'The salt (sodium chloride) is dissolved in the water.', liq: '#d4e9ff', salt: '#ffffff',
      v: { evaporation: ['best', 'To get the salt: sodium chloride does not decompose on heating, so the water can be boiled off completely to leave the solid.'],
        simple: ['best', 'To get pure water: water boils at 100 °C, is cooled in the condenser and collected as the distillate. The salt stays in the flask.'],
        crystallisation: ['works', 'Possible, but the solubility of salt hardly changes as it cools, so few crystals form. Evaporation to dryness is used for salt.'],
        filtration: ['no', 'The salt is dissolved: its particles are small enough to pass through the filter paper, so nothing is left on the paper.'] } },
    cuso4: { name: 'Copper(II) sulfate solution', nature: 'Copper(II) sulfate is dissolved in water and forms hydrated blue crystals.', liq: '#4aa3df', salt: '#1c6fcf',
      v: { crystallisation: ['best', 'Heat until saturated, then cool: the solubility falls, so blue hydrated crystals form. Filter, wash with a little cold water and dry between filter papers.'],
        simple: ['works', 'Collects pure water as the distillate, but leaves the copper(II) sulfate as a damaged solid in the flask.'],
        evaporation: ['no', 'Heating to dryness drives off the water of crystallisation, leaving white anhydrous powder instead of blue crystals.'],
        filtration: ['no', 'The copper(II) sulfate is dissolved, so it passes straight through the filter paper.'] } },
    ink: { name: 'Ink (mixture of dyes)', nature: 'The ink is several soluble dyes mixed together.', liq: '#2f2f6b', dyes: [['#e03131', 0.78], ['#1c7ed6', 0.52], ['#f2b705', 0.24]],
      v: { chroma: ['best', 'Each dye has a different solubility in the solvent and attraction to the paper, so they travel different distances and separate into spots.'],
        simple: ['no', 'You would collect the solvent, but the dyes stay mixed together in the flask.'],
        evaporation: ['no', 'Evaporating leaves all the dyes mixed together as one solid.'] } },
    ethanolWater: { name: 'Ethanol and water', nature: 'Ethanol and water are miscible liquids (they mix completely); ethanol boils at 78 °C, water at 100 °C.', liq: '#eef6ff',
      v: { fractional: ['best', 'Ethanol (boiling point 78 °C) reaches the top of the fractionating column first and distils over while the thermometer reads 78 °C. Water condenses in the column and runs back.'],
        simple: ['no', 'The boiling points are too close: both liquids boil off together, so the distillate is still a mixture.'],
        funnel: ['no', 'Ethanol and water are miscible, so they do not form two layers.'] } },
    ironSulfur: { name: 'Iron and sulfur', nature: 'This is a mixture of two solids: iron filings (magnetic) and sulfur powder (not magnetic).', iron: '#5b6068', sulfur: '#f2d21b',
      v: { magnet: ['best', 'Iron is magnetic, so the iron filings are pulled onto the magnet and the yellow sulfur is left behind. This works because it is a mixture; iron(II) sulfide (a compound) is not attracted.'] } },
    oilWater: { name: 'Oil and water', nature: 'Oil and water are immiscible: they form two layers, with the less dense oil on top.', liq: '#d4e9ff', oil: '#f0c75e',
      v: { funnel: ['best', 'The liquids are immiscible. Water is denser, so it forms the bottom layer: open the tap to run the water out, close it when the oil reaches the tap.'],
        filtration: ['no', 'Both liquids pass through the filter paper.'] } },
  };
  // Verdict for a method on a mixture: best, works or unsuitable, with a reason.
  TT.spSuit = (mix, method) => {
    const M = TT.spMixes[mix], X = TT.spMethods[method], v = M.v[method];
    if (v && v[0] !== 'no') return { verdict: v[0], why: v[1] };
    return { verdict: 'unsuitable', why: v ? v[1] : `${X.uses}. ${M.nature}` };
  };
  TT.spBest = mix => Object.keys(TT.spMethods).filter(k => TT.spSuit(mix, k).verdict === 'best');
  // Rf = distance moved by the spot ÷ distance moved by the solvent front, both measured from the pencil baseline.
  TT.spRf = (spot, front) => {
    spot = +spot; front = +front;
    if (!(front > 0)) return { error: 'The solvent front distance must be more than 0.' };
    if (!(spot >= 0)) return { error: 'The spot distance cannot be negative.' };
    if (spot > front) return { error: 'A spot cannot travel further than the solvent front.' };
    return { rf: +(spot / front).toFixed(2) };
  };

  // ---------- Drawing helpers (fixed colours on a white board) ----------
  const DEFS = `<defs>
    <linearGradient id="sp-glass" x1="0" x2="1"><stop offset="0" stop-color="#e3edf7" stop-opacity=".9"/><stop offset=".45" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#d5e2ef" stop-opacity=".9"/></linearGradient>
    <linearGradient id="sp-metal" x1="0" x2="1"><stop offset="0" stop-color="#6b7380"/><stop offset=".5" stop-color="#c9ced6"/><stop offset="1" stop-color="#5b626e"/></linearGradient>
    <radialGradient id="sp-flame" cx=".5" cy=".8" r=".8"><stop offset="0" stop-color="#e7f5ff"/><stop offset=".35" stop-color="#4dabf7"/><stop offset="1" stop-color="#1864ab" stop-opacity="0"/></radialGradient>
    <linearGradient id="sp-paper" x1="0" x2="1"><stop offset="0" stop-color="#fbfbf7"/><stop offset="1" stop-color="#eeeee6"/></linearGradient>
    <filter id="sp-blur"><feGaussianBlur stdDeviation="4"/></filter>
    <filter id="sp-sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-opacity=".18"/></filter></defs>`;
  const G = 'fill="url(#sp-glass)" stroke="#7d8da1" stroke-width="2.5" stroke-linejoin="round"';
  const shadow = (x, y, w) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="7" fill="#14161f" opacity=".18" filter="url(#sp-blur)"/>`;
  const label = (x, y, tx, ty, t, anchor = 'start') => `<g class="sp-lab"><line x1="${x}" y1="${y}" x2="${tx}" y2="${ty}" stroke="#4a5060" stroke-width="1"/><circle cx="${x}" cy="${y}" r="2.5" fill="#4a5060"/><text x="${tx + (anchor === 'start' ? 4 : -4)}" y="${ty + 4}" text-anchor="${anchor}">${t}</text></g>`;
  const burner = (x, y, on = true) => `<g filter="url(#sp-sh)"><rect x="${x - 26}" y="${y + 58}" width="52" height="10" rx="3" fill="url(#sp-metal)"/><rect x="${x - 9}" y="${y + 12}" width="18" height="48" rx="2" fill="url(#sp-metal)"/><rect x="${x - 11}" y="${y + 40}" width="22" height="6" rx="1" fill="#495057"/></g>`
    + (on ? `<path class="sp-flick" d="M${x} ${y - 30} C${x + 14} ${y - 10} ${x + 10} ${y + 10} ${x} ${y + 12} C${x - 10} ${y + 10} ${x - 14} ${y - 10} ${x} ${y - 30}Z" fill="url(#sp-flame)"/>` : '');
  const tripod = (x, y, w = 110) => `<g stroke="#495057" stroke-width="4" stroke-linecap="round"><line x1="${x - w / 2 + 8}" y1="${y}" x2="${x - w / 2 - 6}" y2="${y + 96}"/><line x1="${x + w / 2 - 8}" y1="${y}" x2="${x + w / 2 + 6}" y2="${y + 96}"/></g>
    <rect x="${x - w / 2 - 4}" y="${y - 5}" width="${w + 8}" height="6" rx="2" fill="#868e96"/><path d="M${x - w / 2} ${y - 2}h${w}" stroke="#ced4da" stroke-width="2" stroke-dasharray="3 3"/>`;
  const steam = (x, y, n = 3) => Array.from({ length: n }, (_, i) => `<path class="sp-rise" style="animation-delay:${i * 0.7}s" d="M${x - 14 + i * 14} ${y} q-6 -10 0 -20 q6 -10 0 -20" fill="none" stroke="#adb5bd" stroke-width="3" stroke-linecap="round"/>`).join('');
  const drips = (x, y, col, dy = 40) => [0, 0.6].map(d => `<ellipse class="sp-drip" style="--dy:${dy}px;animation-delay:${d}s" cx="${x}" cy="${y}" rx="3" ry="4.5" fill="${col}" stroke="#7d8da1" stroke-width=".8"/>`).join('');
  const D = 6; // seconds for the main process
  const beaker = (x, y, w, h, col, level, cls = '') => `${shadow(x + w / 2, y + h + 3, w / 2)}<path d="M${x} ${y} v${h - 8} q0 8 8 8 h${w - 16} q8 0 8 -8 v-${h}" ${G}/>`
    + (col ? `<rect class="${cls}" x="${x + 3}" y="${y + h - level}" width="${w - 6}" height="${level - 2}" rx="5" fill="${col}" opacity=".85"/>` : '')
    + `<path d="M${x + 7} ${y + 8} v${h - 22}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/>`;
  const specks = (x, y, w, h, col, n, seed = 1) => { let r = seed, out = ''; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < n; i++) out += `<circle cx="${(x + rnd() * w).toFixed(1)}" cy="${(y + rnd() * h).toFixed(1)}" r="${(1.6 + rnd() * 1.6).toFixed(1)}" fill="${col}" stroke="#00000026" stroke-width=".6"/>`; return out; };

  const DRAW = {
    filtration(m, ok) {
      // The filtrate keeps the solution's own colour: copper(II) sulfate filtrate is blue, salt water is colourless.
      const solid = m.sand, filtrate = m.oil ? '#e6dca7' : m.liq || '#d4e9ff';
      return `${shadow(240, 312, 70)}
        <rect x="96" y="28" width="8" height="288" rx="3" fill="url(#sp-metal)"/><rect x="60" y="310" width="110" height="10" rx="3" fill="url(#sp-metal)"/><rect x="100" y="104" width="100" height="7" rx="3" fill="#868e96"/>
        <path d="M168 62 L312 62 L246 148 L234 148 Z" fill="url(#sp-paper)" stroke="#c8c8bc" stroke-width="1.5"/>
        <g class="sp-drain" style="--to:.25"><path d="M190 86 L290 86 L246 144 L234 144 Z" fill="${m.oil ? m.oil : m.liq || '#d4e9ff'}" opacity=".85"/>${solid ? specks(205, 90, 70, 14, solid, 26, 3) : ''}</g>
        ${solid ? `<path class="sp-in" style="animation-delay:${D * 0.5}s" d="M222 128 L258 128 L247 146 L233 146 Z" fill="${solid}"/>${specks(226, 128, 28, 14, '#8d6a3a', 14, 7)}` : ''}
        <path d="M160 58 L320 58 L252 150 L252 196 L228 196 L228 150 Z" ${G}/><path d="M174 64 L232 142" stroke="#fff" stroke-width="3" opacity=".8"/>
        ${drips(240, 202, filtrate, 70)}
        ${beaker(190, 230, 100, 80, filtrate, 44, 'sp-fill')}
        ${label(300, 86, 360, 70, 'filter paper')}${label(310, 62, 360, 40, 'filter funnel')}${solid ? label(244, 138, 360, 130, 'residue (sand)') : ''}${label(280, 290, 360, 280, 'filtrate')}
        ${!ok ? `<text x="240" y="22" class="sp-warn">${m.liq ? 'Nothing useful is left on the filter paper' : 'There is no liquid to filter'}</text>` : ''}`;
    },
    evaporation(m, ok, cryst) {
      const sol = m.liq || '#d4e9ff', crys = m.salt || m.sand || (m.dyes && m.liq), anhyd = !cryst && m.salt === '#1c6fcf';
      return `${shadow(240, 318, 80)}${tripod(240, 196)}${burner(240, 240, true)}
        <g class="sp-drain" style="--to:${cryst ? .45 : .05}"><path d="M172 150 Q240 220 308 150 Z" fill="${sol}" opacity=".9"/></g>
        <g class="sp-in" style="animation-delay:${D * (cryst ? 0.7 : 0.85)}s">${cryst ? (crys ? [0, 1, 2, 3, 4, 5].map(i => `<path d="M${206 + i * 13} ${176 + (i % 2) * 4} l6 -12 l8 3 l2 11 l-8 5Z" fill="${crys}" stroke="${crys === '#1c6fcf' ? '#0b4f9c' : '#868e96'}" stroke-width="1"/>`).join('') : '') : crys ? specks(200, 168, 80, 12, anhyd ? '#f4f4f0' : crys, 40, 5) : ''}</g>
        <path d="M164 146 Q240 228 316 146" fill="none" stroke="#b9bcc4" stroke-width="7" stroke-linecap="round"/><path d="M164 146 Q240 222 316 146" fill="none" stroke="#f1f3f5" stroke-width="3"/>
        ${steam(240, 130, 3)}
        ${label(312, 150, 370, 110, 'evaporating dish')}${label(275, 190, 370, 190, 'wire gauze')}${label(220, 270, 120, 280, 'Bunsen burner', 'end')}${label(290, 210, 370, 236, 'tripod')}
        ${label(214, 132, 120, 100, 'steam', 'end')}${cryst ? `<text x="240" y="30" class="sp-cap">1. Heat until saturated  →  2. Leave to cool: crystals form</text>` : ''}
        ${anhyd ? '<text x="240" y="30" class="sp-warn">White anhydrous powder, not blue crystals</text>' : !ok && !cryst ? '<text x="240" y="30" class="sp-warn">The mixture is not separated</text>' : ''}`;
    },
    crystallisation(m, ok) { return DRAW.evaporation(m, ok, true); },
    simple(m, ok, frac) {
      const sol = m.liq || '#d4e9ff', dist = '#e7f3ff'; // the distillate is always a colourless pure liquid
      const top = frac ? 40 : 118, temp = m.liq === '#eef6ff' ? (frac ? 78 : '78–100') : 100;
      return `${shadow(160, 318, 80)}${shadow(410, 318, 40)}${tripod(150, 214)}${burner(150, 254)}
        <rect x="40" y="30" width="8" height="286" rx="3" fill="url(#sp-metal)"/><rect x="30" y="310" width="60" height="10" rx="3" fill="url(#sp-metal)"/>
        <path d="M111 180 A40 40 0 0 0 189 180 Z" fill="${sol}" opacity=".9"/>
        ${frac ? `<rect x="140" y="${top}" width="20" height="98" ${G}/>${Array.from({ length: 16 }, (_, i) => `<circle cx="${145 + (i % 2) * 10}" cy="${top + 10 + i * 5.6}" r="3.6" fill="#fff" stroke="#9aa7b6"/>`).join('')}` : ''}
        <path d="M140 ${top} V134 A40 40 0 1 0 160 134 V${top}" ${G}/>
        <path d="M118 150 a34 34 0 0 0 10 36" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/>
        <rect x="146" y="${top - 30}" width="8" height="${frac ? 66 : 60}" rx="4" fill="#fff" stroke="#7d8da1" stroke-width="1.5"/><rect x="148.5" y="${top - 6}" width="3" height="${frac ? 34 : 28}" fill="#e03131"/><circle cx="150" cy="${top + (frac ? 38 : 32)}" r="5" fill="#e03131"/>
        <text x="${frac ? 96 : 90}" y="${top - 14}" class="sp-read">${temp} °C</text>
        <path d="M160 ${top + 30} L380 ${top + 120}" stroke="#7d8da1" stroke-width="11" stroke-linecap="round"/><path d="M160 ${top + 30} L380 ${top + 120}" stroke="#f8fbff" stroke-width="7" stroke-linecap="round"/>
         <path d="M200 ${top + 31} L360 ${top + 97} L360 ${top + 127} L200 ${top + 61} Z" fill="#cfe8ff" opacity=".55" stroke="#7d8da1" stroke-width="2"/>
        <path d="M208 ${top + 34} v-16 M352 ${top + 124} v18" stroke="#7d8da1" stroke-width="5" stroke-linecap="round"/>
        ${[0, 1, 2].map(i => `<circle class="sp-vap" style="--dx:200px;--dy:${82}px;animation-delay:${i * 0.5}s" cx="170" cy="${top + 34}" r="3" fill="#74c0fc"/>`).join('')}
        ${drips(383, top + 128, dist, 300 - top - 160)}
        ${beaker(370, 250, 70, 62, dist, 26, 'sp-fill')}
        ${label(208, top + 20, 232, top + 4, 'water out')}${label(352, top + 140, 320, top + 165, 'water in (bottom)', 'end')}${label(270, top + 64, 300, top + 30, 'Liebig condenser')}
        ${label(154, top + (frac ? 38 : 32), 262, top - 18, 'bulb level with the side arm')}${label(118, 180, 60, 210, 'flask', 'end')}${label(410, 268, 452, 236, 'distillate', 'end')}
        ${frac ? label(160, top + 70, 230, top + 140, 'fractionating column (glass beads)') : ''}
        ${!ok ? `<text x="240" y="22" class="sp-warn">${m.liq === '#eef6ff' ? 'Distillate is still a mixture' : 'This does not separate what you want'}</text>` : ''}`;
    },
    fractional(m, ok) { return DRAW.simple(m, ok, true); },
    chroma(m, ok) {
      const dyes = m.dyes || [[m.sulfur || m.salt || m.liq || '#888', 0]], base = 262, front = 70, run = base - front;
      return `${shadow(240, 318, 80)}<rect x="150" y="30" width="180" height="8" rx="3" fill="#868e96"/>
        <rect x="190" y="38" width="100" height="262" fill="url(#sp-paper)" stroke="#c8c8bc"/>
        <rect class="sp-wet" x="190" y="${front}" width="100" height="${300 - front}" fill="#cfe3f7" opacity=".55"/>
        <line x1="190" y1="${base}" x2="290" y2="${base}" stroke="#6c6c6c" stroke-width="1.6"/>
        ${dyes.map(([c, rf], i) => `<circle class="sp-spot" style="--dy:${-rf * run}px" cx="240" cy="${base}" r="${m.dyes ? 7 : 6}" fill="${c}" opacity="${i ? .9 : 1}"/>`).join('')}
        <line class="sp-in" style="animation-delay:${D}s" x1="190" y1="${front}" x2="290" y2="${front}" stroke="#1971c2" stroke-width="1.5" stroke-dasharray="5 4"/>
        <path d="M150 120 V306 q0 8 8 8 h164 q8 0 8 -8 V120" ${G}/><rect x="153" y="286" width="174" height="24" rx="5" fill="#cfe3f7" opacity=".8"/>
        ${label(290, front, 350, front - 10, 'solvent front')}${label(290, base, 350, base - 16, 'pencil baseline')}${label(320, 298, 350, 300, 'solvent')}${label(190, 160, 230, 150, 'chromatography paper')}
        ${m.dyes ? `<g class="sp-in" style="animation-delay:${D}s">${dyes.map(([c, rf]) => `<text x="176" y="${base - rf * run + 4}" class="sp-rf" fill="${c}">Rf</text><text data-num x="180" y="${base - rf * run + 4}" class="sp-rf" fill="${c}" style="text-anchor:start">${rf.toFixed(2)}</text>`).join('')}</g>` : '<text x="240" y="22" class="sp-warn">Nothing separates on the paper</text>'}`;
    },
    magnet(m, ok) {
      const parts = m.iron ? [['iron', m.iron], ['sulfur', m.sulfur]] : [['solid', m.sand || m.salt || m.liq || '#ccc']];
      let r = 3, rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280, dots = '';
      for (let i = 0; i < 70; i++) { const [k, c] = parts[i % parts.length], x = 170 + rnd() * 140, y = 266 + rnd() * 16, up = k === 'iron';
        dots += up ? `<rect class="sp-jump" style="--dx:${(190 + rnd() * 100 - x).toFixed(0)}px;--dy:${(118 + rnd() * 6 - y).toFixed(0)}px;animation-delay:${(1 + rnd() * 2.5).toFixed(2)}s" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="5" height="2" rx="1"  fill="${c}"/>`
          : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.8" fill="${c}"/>`; }
      return `${shadow(240, 300, 100)}<path d="M150 262 Q240 304 330 262" fill="url(#sp-glass)" stroke="#7d8da1" stroke-width="2.5"/>${dots}
        <g class="sp-lower"><rect x="180" y="${80}" width="120" height="40" rx="6" fill="#e03131" filter="url(#sp-sh)"/><rect x="180" y="80" width="60" height="40" rx="6" fill="#1c7ed6"/><rect x="236" y="80" width="10" height="40" fill="#1c7ed6"/>
          <text x="210" y="106" fill="#fff" class="sp-mag">N</text><text x="270" y="106" fill="#fff" class="sp-mag">S</text><path d="M188 86 h104" stroke="#fff" stroke-width="3" opacity=".35" stroke-linecap="round"/></g>
        ${label(300, 100, 360, 80, 'magnet')}${label(320, 270, 370, 280, m.iron ? 'sulfur stays behind' : 'mixture')}
        ${!ok ? '<text x="240" y="30" class="sp-warn">Nothing is attracted to the magnet</text>' : ''}`;
    },
    funnel(m, ok) {
      const two = m.oil, low = m.liq || '#d4e9ff';
      return `${shadow(240, 318, 70)}<rect x="96" y="28" width="8" height="288" rx="3" fill="url(#sp-metal)"/><rect x="60" y="310" width="110" height="10" rx="3" fill="url(#sp-metal)"/><rect x="100" y="150" width="104" height="7" rx="3" fill="#868e96"/>
        <clipPath id="sp-fc"><path d="M240 40 C200 70 186 140 230 196 L250 196 C294 140 280 70 240 40Z"/></clipPath>
        <g clip-path="url(#sp-fc)">${two ? `<rect class="sp-sink" style="--dy:60px" x="180" y="96" width="120" height="44" fill="${m.oil}"/>` : ''}
          <rect class="sp-drain" style="--to:${two ? .1 : .4}" x="180" y="${two ? 138 : 100}" width="120" height="${two ? 60 : 98}" fill="${low}"/>${m.sand ? specks(214, 170, 50, 22, m.sand, 30, 4) : ''}</g>
        <path d="M240 40 C200 70 186 140 230 196 L250 196 C294 140 280 70 240 40Z" ${G}/><rect x="232" y="28" width="16" height="14" rx="3" fill="#495057"/>
        <path d="M232 196 h16 v42 h-16Z" ${G}/><rect x="222" y="206" width="36" height="9" rx="4" fill="#495057"/><path d="M218 80 C206 110 206 140 222 170" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/>
        ${drips(240, 244, low, 40)}${beaker(205, 262, 70, 50, low, 30, 'sp-fill')}
        ${two ? label(270, 120, 330, 100, 'oil (less dense, top)') + label(262, 170, 330, 160, 'water (denser, bottom)') : ''}${label(258, 210, 330, 220, 'tap')}${label(232, 36, 170, 36, 'stopper', 'end')}
        ${!ok ? `<text x="240" y="22" class="sp-warn">${m.liq === '#eef6ff' ? 'Only one layer: the liquids are miscible' : 'No two layers to separate'}</text>` : ''}`;
    },
  };

  // One challenge {q, a, o, why?} at level 1 Easy, 2 Medium (the original), 3 Hard. The right button is the option equal to a.
  const uniq = a => a.map(String).filter((x, i, o) => o.indexOf(x) === i);
  const bestQ = keys => {
    const mix = TT.pick(keys), best = TT.spBest(mix), a = TT.spMethods[TT.pick(best)].name;
    const others = TT.shuffle(Object.keys(TT.spMethods).filter(k => !best.includes(k) && TT.spSuit(mix, k).verdict === 'unsuitable')).slice(0, 3).map(k => TT.spMethods[k].name);
    return { q: `Which method is best to separate ${TT.spMixes[mix].name.charAt(0).toLowerCase() + TT.spMixes[mix].name.slice(1)}?`, a, o: uniq([a, ...others]) };
  };
  TT.spQ = lv => {
    if (lv === 1) {
      if (Math.random() < 0.35) { const d = TT.rint(1, 9), a = TT.spRf(d, 10).rf; return { q: `A dye moves ${d} cm and the solvent front moves 10 cm from the baseline. What is the Rf value?`, a: String(a), o: uniq([a, +(10 / d).toFixed(2), 10 - d, d]).slice(0, 4), why: `Rf = ${d} ÷ 10 = ${a}.` }; }
      return bestQ(['sandWater', 'ironSulfur', 'oilWater', 'ink']);
    }
    if (lv === 2) {
      if (Math.random() < 0.35) {
        const f = TT.pick([5, 6, 8, 10]), d = +(f * TT.pick([0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8])).toFixed(1), a = TT.spRf(d, f).rf;
        return { q: `A dye moves ${d} cm and the solvent front moves ${f} cm from the baseline. What is the Rf value?`, a: String(a), o: uniq([a, +(f / d).toFixed(2), +(f - d).toFixed(1), +(d * f).toFixed(1), +(a / 2).toFixed(2)]).slice(0, 4) };
      }
      return bestQ(Object.keys(TT.spMixes).filter(k => k !== 'sandSalt'));
    }
    const k = TT.pick(['dist', 'match', 'order', 'pure', 'purpose']);
    if (k === 'dist') {
      const f = TT.pick([6.0, 8.0, 9.0, 12.0]), rf = TT.pick([0.15, 0.25, 0.35, 0.45, 0.55, 0.65, 0.85]), d = +(rf * f).toFixed(2), u = x => +(+x).toFixed(2) + ' cm';
      return { q: `A dye has an Rf value of ${rf} in this solvent. The solvent front moved ${f.toFixed(1)} cm from the baseline. How far did the dye move?`, a: u(d), o: uniq([u(d), u(f / rf), u(f - d), u(rf + f)]), why: `Distance = Rf × front = ${rf} × ${f.toFixed(1)} = ${u(d)}.` };
    }
    if (k === 'match') {
      const R = TT.shuffle([0.2, 0.35, 0.5, 0.65, 0.8]).slice(0, 3).sort((x, y) => x - y), L = ['A', 'B', 'C'], i = TT.rint(0, 2), f = TT.pick([4, 5, 8, 10]), d = +(R[i] * f).toFixed(2);
      return { q: `An unknown dye moves ${d} cm when the solvent front moves ${f} cm. Pure dyes in the same solvent have Rf values A = ${R[0]}, B = ${R[1]}, C = ${R[2]}. Which dye is it?`, a: 'dye ' + L[i], o: L.map(x => 'dye ' + x).concat('none of them'), why: `Rf = ${d} ÷ ${f} = ${R[i]}, which matches dye ${L[i]}.` };
    }
    if (k === 'order') {
      const [q, a, w, why] = TT.pick([['How do you get pure, dry salt from a mixture of sand and salt?', 'add water and stir, filter, evaporate the filtrate', ['filter, add water and stir, evaporate the residue', 'add water and stir, evaporate, then filter', 'heat the mixture until the salt melts, then filter'], 'Salt must be dissolved first so the sand can be filtered off; the salt is in the filtrate.'],
        ['How do you get pure blue crystals of copper(II) sulfate from its solution?', 'heat to a saturated solution, cool, filter, dry between filter papers', ['evaporate to dryness', 'filter the solution, then dry the filter paper', 'heat to a saturated solution, cool, then heat the crystals strongly to dry them'], 'Heating to dryness or strongly drives off the water of crystallisation and the crystals turn white.'],
        ['How do you get pure water from a mixture of sand and seawater?', 'filter, then simple distillation of the filtrate', ['simple distillation, then filter the distillate', 'evaporate the filtrate to dryness', 'use a separating funnel, then filter'], 'Filtration removes the sand; distilling the filtrate collects pure water and leaves the salt behind.']]);
      return { q, a, o: [a, ...w], why };
    }
    if (k === 'pure') {
      const [q, a, w, why] = TT.pick([['Pure aspirin melts at 136 °C. A sample melts over the range 128–133 °C. What does this show?', 'it is impure', ['it is pure', 'it is impure', 'it has been overheated'], 'Impurities lower the melting point and make it melt over a range of temperatures.'],
        ['A liquid boils at exactly 100 °C at standard pressure, and its boiling point does not change as it boils. It is most likely…', 'pure water', ['pure water', 'salt solution', 'a mixture of ethanol and water'], 'A pure substance has a fixed boiling point; dissolved salt would raise it.'],
        ['A food colouring gives a single spot in three different solvents. What can you conclude?', 'it is most likely a pure substance', ['it is most likely a pure substance', 'it is a mixture of three dyes', 'it is insoluble in all three solvents'], 'A mixture would usually split into several spots in at least one solvent.'],
        ['Amino acids are colourless. How can their spots on a chromatogram be seen?', 'spray the paper with a locating agent', ['spray the paper with a locating agent', 'use a longer piece of paper', 'draw the baseline in ink'], 'A locating agent reacts with the colourless spots to make them visible.']]);
      return { q, a, o: w.includes(a) ? w.slice() : [a, ...w], why };
    }
    const [q, a, w, why] = TT.pick([['Which method separates petrol from crude oil?', 'Fractional distillation', ['Simple distillation', 'Filtration', 'Separating funnel'], 'Crude oil is a mixture of miscible liquids with different boiling points.'],
      ['Which method gets pure water from seawater?', 'Simple distillation', ['Filtration', 'Evaporation to dryness', 'Paper chromatography'], 'Water boils off and is condensed; the dissolved salts stay behind.'],
      ['Which method separates paraffin from water? (Paraffin is less dense and does not mix with water.)', 'Separating funnel', ['Filtration', 'Fractional distillation', 'Magnet'], 'Immiscible liquids form two layers; run off the bottom (water) layer and the paraffin stays in the funnel.'],
      ['Which method checks whether a sweet contains a banned food dye?', 'Paper chromatography', ['Filtration', 'Crystallisation', 'Simple distillation'], 'Compare spots and Rf values with the pure banned dye.'],
      ['Which method removes iron filings from a mixture of iron filings and sand?', 'Magnet', ['Filtration', 'Separating funnel', 'Evaporation to dryness'], 'Iron is magnetic; sand is not.']]);
    return { q, a, o: [a, ...w], why };
  };

  // Solubility curves (its own tab in separation). Grams that dissolve in 100 g of water at each temperature, joined by straight lines.
  const SOL = {
    KNO3: { name: 'KNO₃', pts: [13, 21, 32, 46, 64, 85, 110, 138, 169], col: '#d6336c' },
    NaCl: { name: 'NaCl', pts: [35.7, 35.8, 35.9, 36.1, 36.4, 36.7, 37.0, 37.5, 38.0], col: '#3653d4' },
    KCl: { name: 'KCl', pts: [28.0, 31.2, 34.2, 37.2, 40.1, 42.6, 45.8, 48.3, 51.3], col: '#0b7a4b' },
  };
  const r1s = x => Math.round(x * 10) / 10;
  // g that dissolve in 100 g of water at T °C (0 to 80), straight between the points.
  TT.solAt = (k, T) => { const v = SOL[k].pts, i = Math.min(7, Math.floor(T / 10)), f = (T - i * 10) / 10; return v[i] + (v[i + 1] - v[i]) * f; };
  // Solid left out of the water: mass − solubility × water / 100, never below 0, to 0.1 g. Decided from the rounded value, so 0.0 g is never shown as solid.
  TT.solSolid = (mass, S, water) => Math.max(0, r1s(mass - S * water / 100));
  const SOL_HTML = `<div>
        <div><div class="sc-pair"><svg id="sc-g"style="width:100%;max-width:620px;height:auto;display:block" viewBox="0 0 560 346" role="img" aria-label="Solubility graph: grams that dissolve in 100 g of water against temperature, for KNO3, NaCl and KCl, with a dot for each solid in the beaker"></svg>
          <svg id="sc-b" style="width:100%;max-width:360px;height:auto;display:block;margin-top:8px" viewBox="0 0 360 318" role="img" aria-label="A beaker of water with the solids that have come out of solution at the bottom"></svg></div>
          <p class="note">Simple model: each solid dissolves as if it were alone.</p></div>
        <div class="panel">
          <label for="sp-sc-w">Water</label><select id="sp-sc-w"><option value="50">50 g</option><option value="100" selected>100 g</option><option value="200">200 g</option></select>
          <label for="sp-sc-k">KNO₃ added (g)</label><div class="row"><input type="range" id="sp-sc-k" min="0" max="180" step="1" value="0"><span data-num id="sp-sc-kv"></span></div>
          <label for="sp-sc-n">NaCl added (g)</label><div class="row"><input type="range" id="sp-sc-n" min="0" max="60" step="1" value="0"><span data-num id="sp-sc-nv"></span></div>
          <label for="sp-sc-c">KCl added (g)</label><div class="row"><input type="range" id="sp-sc-c" min="0" max="60" step="1" value="0"><span data-num id="sp-sc-cv"></span></div>
          <label for="sp-sc-t">Temperature (°C)</label><div class="row"><input type="range" id="sp-sc-t" min="0" max="80" step="1" value="60"><span data-num id="sp-sc-tv"></span></div>
          <ul class="facts" id="sp-sc-f" aria-live="polite"></ul>
        </div>
      </div>`;
  TT.spSolMount = root => {
    const q = id => root.querySelector('#' + id);
    const water = q('sp-sc-w'), mass = { KNO3: q('sp-sc-k'), NaCl: q('sp-sc-n'), KCl: q('sp-sc-c') }, tt = q('sp-sc-t');
    const X = T => 60 + T / 80 * 460, Y = g => 290 - Math.min(g, 200) / 200 * 250, MAXG = 200;
    const draw = () => {
      const w = +water.value, T = +tt.value, rows = [];
      q('sp-sc-kv').textContent = mass.KNO3.value + ' g'; q('sp-sc-nv').textContent = mass.NaCl.value + ' g'; q('sp-sc-cv').textContent = mass.KCl.value + ' g'; q('sp-sc-tv').textContent = T + ' °C';
      // graph
      let g = `<rect x="60" y="40" width="460" height="250" fill="none" stroke="#8c96ad"/>`;
      for (let v = 0; v <= 200; v += 50) g += `<line x1="60" x2="520" y1="${Y(v)}" y2="${Y(v)}" stroke="#d5d9e3"/><text x="54" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
      for (let t = 0; t <= 80; t += 20) g += `<text x="${X(t)}" y="308" text-anchor="middle">${t}</text>`;
      g += `<text x="290" y="340" text-anchor="middle">Temperature (°C)</text><text x="21" y="165" transform="rotate(-90 21 165)" text-anchor="middle">g per 100 g of water</text>`;
      for (const k of Object.keys(SOL)) {
        const pts = SOL[k].pts.map((v, i) => `${X(i * 10)},${Y(v)}`).join(' ');
        g += `<polyline points="${pts}" fill="none" stroke="${SOL[k].col}" stroke-width="3"/>`;
        const per = +mass[k].value * 100 / w, ox = Y(Math.min(per, MAXG));
        g += `<circle cx="${X(T)}" cy="${ox}" r="6" fill="${SOL[k].col}" stroke="#16181f"/>`;
        if (per > MAXG) g += `<text x="${X(T) + 10}" y="${Y(MAXG) + 14}" fill="${SOL[k].col}">${SOL[k].name} off scale: <tspan data-num>${r1s(per)}</tspan> g</text>`;
      }
      g += `<line x1="${X(T)}" x2="${X(T)}" y1="40" y2="290" stroke="#16181f" stroke-dasharray="4 4"/>`;
      g += `<text x="66" y="50" fill="#d6336c">KNO₃</text><text x="66" y="74" fill="#3653d4">NaCl</text><text x="66" y="98" fill="#0b7a4b">KCl</text>`;
      q('sc-g') && (q('sc-g').innerHTML = g);
      // beaker: water level, then one heap of each solid that has come out
      let b = `<rect x="110" y="40" width="200" height="250" rx="10" fill="none" stroke="#8c96ad" stroke-width="3"/>`;
      const fill = 250 * Math.min(w, 200) / 200 + 20;
      b += `<rect x="112" y="${290 - fill}" width="196" height="${fill - 2}" fill="#bfe3f5"/>`;
      let x = 130;
      for (const k of Object.keys(SOL)) {
        const S = TT.solAt(k, T), solid = TT.solSolid(+mass[k].value, S, w);
        if (solid > 0) { const h = Math.min(90, solid * 0.6); b += `<rect x="${x}" y="${290 - h}" width="50" height="${h}" fill="${SOL[k].col}" opacity=".85"/><text x="${x + 25}" y="${290 + 16}" text-anchor="middle">${SOL[k].name}</text>`; x += 60; }
        rows.push(`<li><b>${SOL[k].name}</b>: ${+mass[k].value} g added, ${r1s(S * w / 100)} g dissolves in ${w} g of water at ${T} °C${solid > 0 ? ` → <span data-num>${solid}</span> g is solid` : (+mass[k].value === 0 ? ' → none added' : ' → all dissolved')}.</li>`);
      }
      q('sc-b') && (q('sc-b').innerHTML = b);
      q('sp-sc-f').innerHTML = rows.join('');
    };
    [water, tt, ...Object.values(mass)].forEach(s => s.addEventListener('input', draw));
    draw();
  };

  TT.tools.separation = {
    name: 'Separation techniques', subject: 'Chemistry', level: 'Sec 1–4',
    blurb: 'Pick a mixture and a method, watch the apparatus work and find out whether the method suits the mixture; work out Rf values.',
    mount(el) {
      const s = { mix: 'sandWater', method: 'filtration' }; let quiz = null;
      el.innerHTML = `<style>
        .sp-svg{width:100%;display:block;background:#fff;border:2px solid var(--line);border-radius:16px}
        .sp-svg text{font:700 11.5px Nunito,sans-serif;fill:#14161f}.sp-svg .sp-warn{fill:#c92a2a;text-anchor:middle;font-size:13px}.sp-svg .sp-cap{text-anchor:middle;font-size:12px;fill:#1864ab}
        .sp-svg .sp-read{font-size:13px;fill:#c92a2a}.sp-svg .sp-mag{font-size:18px;fill:#fff;text-anchor:middle}.sp-svg .sp-rf{text-anchor:end;font-size:11px}
        .sp-svg *{transform-box:fill-box}
        .sp-drip{animation:sp-drip 1.2s ease-in infinite;opacity:0}@keyframes sp-drip{0%{opacity:0;transform:translateY(0)}15%{opacity:1}85%{opacity:1}100%{opacity:0;transform:translateY(var(--dy))}}
        .sp-rise{animation:sp-rise 2.1s ease-out infinite;opacity:0}@keyframes sp-rise{0%{opacity:0;transform:translateY(0)}30%{opacity:.8}100%{opacity:0;transform:translateY(-34px)}}
        .sp-drain{transform-origin:50% 100%;animation:sp-drain ${D}s ease-in-out forwards}@keyframes sp-drain{to{transform:scaleY(var(--to))}}
        .sp-fill{transform-origin:50% 100%;animation:sp-fill ${D}s ease-in-out forwards;transform:scaleY(.05)}@keyframes sp-fill{to{transform:scaleY(1)}}
        .sp-in{opacity:0;animation:sp-in 1s ease forwards}@keyframes sp-in{to{opacity:1}}
        .sp-out{animation:sp-out 1s ease forwards}@keyframes sp-out{to{opacity:0}}
        .sp-flick{transform-origin:50% 100%;animation:sp-flick .35s ease-in-out infinite alternate}@keyframes sp-flick{to{transform:scale(.92,1.06)}}
        .sp-wet{transform-origin:50% 100%;animation:sp-fill ${D}s ease-out forwards;transform:scaleY(.05)}
        .sp-spot{animation:sp-move ${D}s ease-out forwards}@keyframes sp-move{to{transform:translate(var(--dx,0),var(--dy,0))}}
        .sp-jump{animation:sp-move .5s ease-in forwards}.sp-lower{animation:sp-lower 1s ease-out forwards;transform:translateY(-40px)}@keyframes sp-lower{to{transform:translateY(0)}}
        .sp-sink{animation:sp-move ${D}s ease-in-out forwards}
        .sp-vap{animation:sp-vap 1.5s linear infinite;opacity:0}@keyframes sp-vap{0%{opacity:0;transform:translate(0,0)}15%{opacity:1}85%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy))}}
        @media (prefers-reduced-motion:reduce){.sp-svg *{animation-duration:.01s!important;animation-delay:0s!important;animation-iteration-count:1!important}}
        .sp-v{font-weight:800;padding:2px 10px;border-radius:999px;color:#fff;display:inline-block}
      </style>
      <div class="seg" role="group" aria-label="Section"><button type="button" data-tab="methods" aria-pressed="true">Separating methods</button><button type="button" data-tab="sol" aria-pressed="false">Solubility curves</button></div>
      <div id="sp-sec-methods"><div class="split">
        <div><svg class="sp-svg" id="sp-pic" viewBox="0 0 480 330" role="img"></svg><p class="note" id="sp-cap"></p></div>
        <div class="panel">
          <label for="sp-mix">Mixture</label><select id="sp-mix">${Object.entries(TT.spMixes).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('')}</select>
          <p style="margin:10px 0 4px;font-weight:700">Method</p>
          <div class="chips" id="sp-meth" role="group" aria-label="Method">${Object.entries(TT.spMethods).map(([k, v]) => `<button class="chip" data-k="${k}">${v.name}</button>`).join('')}</div>
          <div class="row"><button class="pri" id="sp-run">Run again</button></div>
          <div class="card" aria-live="polite"><span class="sp-v" id="sp-v"></span><p id="sp-why"></p><p class="note" id="sp-best"></p></div>
          <div class="card"><b>Rf calculator</b>
            <label for="sp-d">Distance moved by the spot (cm)</label><input type="number" id="sp-d" min="0" step="0.1" value="3.9">
            <label for="sp-f">Distance moved by the solvent front (cm)</label><input type="number" id="sp-f" min="0" step="0.1" value="5.0">
            <p class="big" id="sp-rf"></p><p class="note">Measure both from the pencil baseline. Rf is always between 0 and 1 and has no units. The same substance has the same Rf in the same solvent.</p></div>
          <div class="card"><b>Challenge</b><p id="sp-q">Press New question.</p><div class="row" id="sp-o"></div><div class="row"><button class="pri" id="sp-new">New question</button>${TT.levelSel('sp')}</div><p id="sp-r" aria-live="polite"></p></div>
        </div>
      </div></div>
      <div id="sp-sec-sol" hidden>${SOL_HTML}</div>`;
      el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { el.querySelectorAll('[data-tab]').forEach(o => o.setAttribute('aria-pressed', String(o === b))); el.querySelector('#sp-sec-methods').hidden = b.dataset.tab !== 'methods'; el.querySelector('#sp-sec-sol').hidden = b.dataset.tab !== 'sol'; });
      TT.spSolMount(el.querySelector('#sp-sec-sol'));
      const $ = id => el.querySelector('#' + id);
      const COL = { best: '#2b8a3e', works: '#e67700', unsuitable: '#c92a2a' };
      const draw = () => {
        const m = TT.spMixes[s.mix], v = TT.spSuit(s.mix, s.method), M = TT.spMethods[s.method];
        $('sp-pic').innerHTML = DEFS + DRAW[s.method](m, v.verdict !== 'unsuitable');
        $('sp-pic').setAttribute('aria-label', `${M.name} apparatus with ${m.name}`);
        el.querySelectorAll('#sp-meth button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === s.method));
        $('sp-v').textContent = { best: 'Best choice', works: 'Works, but not the best', unsuitable: 'Not suitable' }[v.verdict]; $('sp-v').style.background = COL[v.verdict];
        $('sp-why').textContent = v.why; $('sp-cap').textContent = M.uses + '.';
        const b = TT.spBest(s.mix).map(k => TT.spMethods[k].name);
        $('sp-best').textContent = v.verdict === 'best' ? '' : `Best for ${m.name.charAt(0).toLowerCase() + m.name.slice(1)}: ${b.join(' or ')}.`;
      };
      const rf = () => { const r = TT.spRf($('sp-d').value, $('sp-f').value); $('sp-rf').innerHTML = r.error ? TT.esc(r.error) : `Rf = ${TT.esc($('sp-d').value)} ÷ ${TT.esc($('sp-f').value)} = <span data-num>${r.rf}</span>`; $('sp-rf').className = r.error ? 'bad' : 'big'; };
      $('sp-mix').onchange = e => { s.mix = e.target.value; draw(); };
      el.querySelectorAll('#sp-meth button').forEach(b => b.onclick = () => { s.method = b.dataset.k; draw(); });
      $('sp-run').onclick = draw; $('sp-d').oninput = rf; $('sp-f').oninput = rf;
      $('sp-new').onclick = () => {
        quiz = TT.spQ(TT.level('sp')); $('sp-q').textContent = quiz.q; $('sp-r').textContent = '';
        $('sp-o').innerHTML = TT.shuffle(quiz.o).map(x => `<button data-o="${TT.esc(x)}">${TT.esc(x)}</button>`).join('');
        $('sp-o').querySelectorAll('button').forEach(b => b.onclick = () => { const ok = b.dataset.o === quiz.a; $('sp-r').textContent = (ok ? 'Correct!' : `No: ${quiz.a}.`) + (quiz.why ? ' ' + quiz.why : ''); $('sp-r').className = ok ? 'ok' : 'bad'; });
      };
      draw(); rf();
    }
  };

  // Printable worksheet question (worksheet.js): multiple choice.
  TT.qmakers.separation = { make: lv => { const c = TT.spQ(lv); return { q: c.q, a: String(c.a), choices: TT.shuffle([...new Set(c.o.map(String))]) }; } };
})(globalThis.TT = globalThis.TT || {});
