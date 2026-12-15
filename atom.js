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
          `Mass number = protons + neutrons = ${p} + ${n} = <b>${i.A}</b>`,
          `Charge = protons − electrons = ${p} − ${e} = <b>${i.charge > 0 ? '+' : ''}${i.charge}</b>, a ${i.ion}`,
          `Electron arrangement: <b>${i.shells.join('.') || '—'}</b>`,
          i.usual ? 'This is the most common isotope.' : `Most common ${i.el.name} atom has ${i.el.A - p} neutrons. This one is an isotope.`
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
    }
  };
})(globalThis.TT = globalThis.TT || {});
