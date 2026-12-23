(TT => {
  // First 20 elements: symbol, name, mass number of the most common isotope.
  const EL = 'H Hydrogen 1,He Helium 4,Li Lithium 7,Be Beryllium 9,B Boron 11,C Carbon 12,N Nitrogen 14,O Oxygen 16,F Fluorine 19,Ne Neon 20,Na Sodium 23,Mg Magnesium 24,Al Aluminium 27,Si Silicon 28,P Phosphorus 31,S Sulfur 32,Cl Chlorine 35,Ar Argon 40,K Potassium 39,Ca Calcium 40'
    .split(',').map((s, i) => { const [sym, name, A] = s.split(' '); return { z: i + 1, sym, name, A: +A }; });
  TT.elements = EL;
  // 2, 8, 8, 2 shell filling: correct for Z 1–20, the range the syllabus uses.
  TT.shells = e => { const out = []; for (const cap of [2, 8, 8, 2]) { if (e <= 0) break; out.push(Math.min(cap, e)); e -= cap; } return out; };
  TT.atomInfo = (p, n, e) => {
    const el = EL[p - 1], q = p - e;
    return { el, A: p + n, charge: q, ion: q === 0 ? 'neutral atom' : q > 0 ? `positive ion (${q > 1 ? q : ''}+)` : `negative ion (${-q > 1 ? -q : ''}−)`, shells: TT.shells(e), usual: el && n === el.A - p };
  };

  TT.gens.atom = {
    name: 'Atoms and elements', level: 'Sec 3', make() {
      const el = TT.pick(EL), k = TT.rint(0, 2), cfg = TT.shells(el.z).join('.');
      if (k === 0) return TT.mc(`How many protons are in an atom of ${el.name}?`, el.z, [el.A, el.A - el.z, el.z + 1, el.z + 2]);
      if (k === 1) return TT.mc(`What is the electron arrangement of ${el.name} (${el.z} electrons)?`, cfg, [TT.shells(el.z + 1).join('.'), TT.shells(Math.max(1, el.z - 1)).join('.'), cfg.split('.').reverse().join('.'), '2.' + cfg]);
      return TT.mc(`${el.name} has mass number ${el.A} and ${el.z} protons. How many neutrons?`, el.A - el.z, [el.A, el.z, el.A + el.z, el.A - el.z + 1]);
    }
  };

  // Isotopes: the same protons, different neutrons. Ar = weighted average of the two mass numbers, shown to 1 d.p.
  const ISO = { Boron: { z: 5, l: 10, h: 11, open: 80 }, Chlorine: { z: 17, l: 35, h: 37, open: 25 }, Copper: { z: 29, l: 63, h: 65, open: 31 }, Bromine: { z: 35, l: 79, h: 81, open: 50 } };
  TT.isoAr = (el, p) => { const d = ISO[el]; return Math.round((d.l * (100 - p) + d.h * p) / 10) / 10; };
  // Nucleons spread inside radius 48 (the picture is 120 wide); smaller dots when there are many, so they do not touch.
  const nucleus = (z, n) => { const N = z + n, R = 48, rc = Math.min(5.2, 0.4 * R * Math.sqrt(Math.PI / N)); return Array.from({ length: N }, (_, k) => {
    const r = R * Math.sqrt((k + 0.5) / N), a = k * 2.4;
    return `<circle cx="${(Math.cos(a) * r).toFixed(1)}" cy="${(Math.sin(a) * r).toFixed(1)}" r="${rc.toFixed(2)}" fill="${k < z ? '#d6336c' : '#9aa3b5'}"/>`;
  }).join(''); };
  const isoHTML = () => `
    <div class="split"><div>
      <label for="at-is-el">Element</label>
      <select id="at-is-el">${Object.keys(ISO).map(k => `<option value="${k}">${k} (${ISO[k].l} and ${ISO[k].h})</option>`).join('')}</select>
      ${TT.slide('at-is-p', 'Percent of the heavier isotope (%)', 0, 100, 1, 80)}
      <div class="row"><button type="button" id="at-is-nat">In nature</button></div>
    </div><div>
      <svg id="at-is-box" viewBox="0 0 264 284" role="img" aria-label="100 atoms in two isotopes" style="width:100%;max-width:300px"></svg>
      <div style="display:flex;gap:8px;align-items:flex-start"><svg id="at-is-nl" viewBox="-60 -60 120 120" role="img" aria-label="Lighter isotope nucleus" style="width:45%;max-width:160px"></svg>
      <svg id="at-is-nh" viewBox="-60 -60 120 120" role="img" aria-label="Heavier isotope nucleus" style="width:45%;max-width:160px"></svg></div>
      <ul class="facts" id="at-is-facts"></ul>
      <p class="note">Red = proton, grey = neutron. Purple atoms are the heavier isotope. Simple model: one percentage for each element.</p>
    </div></div>`;
  const isoMount = sec => {
    const $ = id => sec.querySelector('#' + id);
    const draw = () => {
      const el = $('at-is-el').value, d = ISO[el], p = +$('at-is-p').value, ar = TT.isoAr(el, p);
      TT.setOut(sec, 'at-is-p', p + '%');
      let box = '';
      for (let i = 0; i < 100; i++) box += `<rect x="${4 + (i % 10) * 24}" y="${4 + Math.floor(i / 10) * 24}" width="20" height="20" rx="3" fill="${i < p ? '#5f3dc4' : '#9ad0ec'}"/>`;
      $('at-is-box').innerHTML = box + `<text x="132" y="258" text-anchor="middle" font-size="13" font-weight="700">100 atoms: ${p} heavier (${d.h}),</text><text x="132" y="275" text-anchor="middle" font-size="13" font-weight="700">${100 - p} lighter (${d.l})</text>`;
      $('at-is-nl').innerHTML = nucleus(d.z, d.l - d.z);
      $('at-is-nh').innerHTML = nucleus(d.z, d.h - d.z);
      $('at-is-facts').innerHTML = [
        `Ar = (${d.l} × ${100 - p} + ${d.h} × ${p}) ÷ 100 = <span data-num><b>${ar}</b></span>`,
        `Lighter, ${d.l}: <span data-num>${100 - p}%</span> of atoms, with <span data-num>${d.l - d.z}</span> neutrons`,
        `Heavier, ${d.h}: <span data-num>${p}%</span> of atoms, with <span data-num>${d.h - d.z}</span> neutrons`,
        `Both have <span data-num>${d.z}</span> protons, so both are ${el.toLowerCase()}.`
      ].map(x => `<li>${x}</li>`).join('');
    };
    sec.addEventListener('input', e => { if (e.target.id === 'at-is-el') return; draw(); });
    sec.addEventListener('change', e => { if (e.target.id === 'at-is-el') $('at-is-p').value = ISO[e.target.value].open; draw(); });
    $('at-is-nat').onclick = () => { $('at-is-p').value = ISO[$('at-is-el').value].open; draw(); };
    $('at-is-el').value = 'Boron'; $('at-is-p').value = ISO.Boron.open;
    draw();
  };

  TT.tools.atom = {
    name: 'Atom builder', subject: 'Chemistry', level: 'Sec 3', blurb: 'Add protons, neutrons and electrons. See the element, its shells and its charge.',
    mount(el) {
      let p = 6, n = 6, e = 6;
      const ctl = (id, label, max) => `<div class="stepper"><span>${label}</span><button data-k="${id}" data-d="-1" aria-label="Remove one ${label}">−</button><b id="at-${id}"></b><button data-k="${id}" data-d="1" aria-label="Add one ${label}">+</button></div>`;
      el.innerHTML = `
      <div class="split">
        <svg id="at-svg" viewBox="-170 -170 340 340" class="atom" role="img" aria-label="Atom diagram"></svg>
        <div class="panel">
          <div class="tile"><small id="at-z"></small><b id="at-sym"></b><span id="at-name"></span></div>
          ${ctl('p', 'protons')}${ctl('n', 'neutrons')}${ctl('e', 'electrons')}
          <ul class="facts" id="at-facts"></ul>
          <label for="at-pick">Jump to element</label>
          <select id="at-pick">${EL.map(x => `<option value="${x.z}">${x.z} ${x.name}</option>`).join('')}</select>
          <p class="note">Shell filling here (2, 8, 8, 2) holds for the first 20 elements, which is what the syllabus uses.</p>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id);
      const draw = () => {
        const i = TT.atomInfo(p, n, e);
        $('at-p').textContent = p; $('at-n').textContent = n; $('at-e').textContent = e;
        $('at-z').textContent = `Atomic number ${p}`; $('at-sym').textContent = i.el.sym; $('at-name').textContent = i.el.name;
        $('at-pick').value = p;
        $('at-facts').innerHTML = [
          `Mass number = protons + neutrons = <span data-num>${p} + ${n} = <b>${i.A}</b></span>`,
          `Charge = protons − electrons = <span data-num>${p} − ${e} = <b>${i.charge > 0 ? '+' : ''}${i.charge}</b></span>, a ${i.ion}`,
          `Electron arrangement: <b data-num>${i.shells.join('.') || '—'}</b>`,
          i.usual ? 'This is the most common isotope.' : `Most common ${i.el.name} atom has <span data-num>${i.el.A - p}</span> neutrons. This one is an isotope.`
        ].map(x => `<li>${x}</li>`).join('');
        // Nucleus: packed protons and neutrons in a spiral.
        const nuc = [...Array(p).fill('pr'), ...Array(n).fill('ne')];
        for (let k = nuc.length - 1; k > 0; k--) { const j = (k * 7919) % (k + 1);[nuc[k], nuc[j]] = [nuc[j], nuc[k]]; }
        // Each shell turns slowly. The delay keeps it at the same point of its turn when the atom is redrawn.
        let s = TT.shells(e).map((c, k) => `<g class="at-turn" style="animation-duration:${16 + k * 8}s;animation-delay:-${(performance.now() / 1000 % (16 + k * 8)).toFixed(2)}s"><circle r="${80 + k * 32}" class="orbit"/>` + Array.from({ length: c }, (_, j) => { const a = j / c * 2 * Math.PI + k; return `<circle cx="${Math.cos(a) * (80 + k * 32)}" cy="${Math.sin(a) * (80 + k * 32)}" r="7" class="el"/>`; }).join('') + '</g>').join('');
        if (!e) s += '<circle r="80" class="orbit"/>';
        s += nuc.map((c, k) => { const r = 8.5 * Math.sqrt(k), a = k * 2.4; return `<circle cx="${Math.cos(a) * r}" cy="${Math.sin(a) * r}" r="6.2" class="${c}"/>`; }).join('');
        $('at-svg').innerHTML = s + `<text y="160" class="lbl">red = proton · grey = neutron · blue = electron</text>`;
      };
      el.querySelectorAll('.stepper button').forEach(b => b.onclick = () => {
        const d = +b.dataset.d;
        if (b.dataset.k === 'p') p = Math.min(20, Math.max(1, p + d));
        if (b.dataset.k === 'n') n = Math.min(30, Math.max(0, n + d));
        if (b.dataset.k === 'e') e = Math.min(20, Math.max(0, e + d));
        draw();
      });
      $('at-pick').onchange = ev => { p = e = +ev.target.value; n = EL[p - 1].A - p; draw(); };
      draw();
      TT.parts(el, [{ key: 'old', label: 'Build an atom' }, { key: 'iso', label: 'Isotopes and Ar', html: isoHTML(), mount: isoMount }]);
    }
  };
})(globalThis.TT = globalThis.TT || {});
