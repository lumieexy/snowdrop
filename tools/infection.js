// Infection and immunity (Biology, Sec 4): germs, vaccination, and antibiotic resistance.
// Pictures: the approved germs and antibodies drawings in kit-drawings.js. The resistance model is a simple sketch, not data.
(TT => {
  const G = () => TT.geoFx;
  const VACC_CAPS = ['The vaccine goes in.', 'White blood cells recognise it and make antibodies.', 'Some white blood cells stay as memory cells.', 'The real pathogen enters: more antibodies are made, faster.'];
  const RES_CAPS = ['Give the antibiotic: ordinary bacteria are killed.', 'Wait: the survivors multiply.',
    'The antibiotic did not make them resistant. They were already resistant, so they survived.'];
  const FACTS = {
    viruscoat: 'The virus has a protein coat. It is not a cell.',
    virusgene: 'It carries the instructions for making more viruses. Viruses reproduce only inside living host cells.',
    wall: 'Bacteria have a cell wall. Some antibiotics stop bacteria making it. Viruses have no cell wall.',
    dna: 'A bacterium has DNA but no nucleus.',
  };
  // The resistance model: 20 bacteria, 2 resistant (R). Three steps; the ceil rule picks the step, as in the other tools.
  const resView = t => {
    if (t === 0) return { ordOp: 1, ord: 18, res: 2 };
    const N = RES_CAPS.length, k = Math.min(N - 1, Math.max(0, Math.ceil(t * N - 1e-9) - 1)), f = Math.min(1, Math.max(0, t * N - k));
    if (k === 0) return { ordOp: 1 - f, ord: f < 1 ? 18 : 0, res: 2 };          // ordinary bacteria fade out
    if (k === 1) return { ordOp: 0, ord: 0, res: 2 + Math.floor(f * 6 + 1e-9) }; // new R ones appear one at a time, 2 to 8
    return { ordOp: 0, ord: 0, res: 8 };
  };
  TT.tools.infection = {
    name: 'Infection and immunity', subject: 'Biology', level: 'Sec 4', blurb: 'What germs are, how vaccines prepare the body, and how antibiotic resistance spreads.',
    mount(el) {
      let mode = 'germs', player = null, scene = null;
      el.innerHTML = `<div class="split"><div>
        <div class="seg" role="group" aria-label="Topic"><button data-m="germs" aria-pressed="true">Germs</button><button data-m="vaccine" aria-pressed="false">Vaccine</button><button data-m="resist" aria-pressed="false">Resistance</button></div>
        <div id="if-box"></div>
        <div id="if-germs"><div class="row" id="if-parts"></div><p class="card" id="if-name" aria-live="polite"></p></div>
        <div id="if-dots" hidden><p id="if-count"></p><div id="if-grid" style="display:flex;flex-wrap:wrap;gap:6px;max-width:320px"></div><p class="note">(simple model)</p></div>
        <div id="if-ctl">${TT.geoControls('if')}</div>
        <p id="if-cap" aria-live="polite"></p><p class="note" id="if-note"></p>
      </div>
      <div class="panel"><div class="card"><b>Challenge</b><p id="if-q">Press New question.</p><div class="row" id="if-o"></div><div class="row"><button class="pri" id="if-new">New question</button>${TT.levelSel('if')}</div><p id="if-r" aria-live="polite"></p></div></div></div>`;
      const $ = id => el.querySelector('#' + id);
      const box = $('if-box');
      const steps = () => mode === 'vaccine' ? VACC_CAPS.length : mode === 'resist' ? RES_CAPS.length : 1;
      // Curves draw along their length. The pathogen arrow comes in at step 4, just before the second curve.
      const VFX = [
        { stage: 0, fn: G().drift('vaccine', -40, 0) },
        { stage: 1, fn: G().draws('first') },
        { stage: 3, fn: (svg, p) => G().fade('germ')(svg, TT.geoFx.win(p, 0, 0.3)) },
        { stage: 3, fn: G().draws('second', 0.3, 1) },
      ];
      const paintDots = v => {
        const dots = [];
        for (let i = 0; i < v.res; i++) dots.push('<span style="display:inline-block;width:26px;height:26px;border-radius:50%;background:#fff;border:2px solid var(--line);font-weight:700;text-align:center;line-height:26px">R</span>');
        for (let i = 0; i < v.ord; i++) dots.push(`<span style="display:inline-block;width:26px;height:26px;border-radius:50%;border:2px solid var(--line);text-align:center;line-height:26px;opacity:${v.ordOp.toFixed(2)}">•</span>`);
        $('if-grid').innerHTML = dots.join('');
        $('if-count').textContent = `${v.ord + v.res} bacteria: ${v.res} are resistant (R).`;
      };
      const draw = t => {
        if (mode === 'vaccine') {
          if (!scene) return;
          scene(t);
          const k = t === 0 ? 0 : Math.ceil(t * VACC_CAPS.length - 1e-9);
          $('if-cap').textContent = t === 0 ? 'Press Play or Step to start.' : VACC_CAPS[k - 1];
        } else if (mode === 'resist') {
          paintDots(resView(t));
          const k = t === 0 ? 0 : Math.ceil(t * RES_CAPS.length - 1e-9);
          $('if-cap').textContent = t === 0 ? 'Press Play or Step to start.' : RES_CAPS[k - 1];
        }
      };
      const setMode = m => {
        mode = m;
        el.querySelectorAll('[data-m]').forEach(y => y.setAttribute('aria-pressed', String(y.dataset.m === m)));
        $('if-germs').hidden = m !== 'germs'; $('if-dots').hidden = m !== 'resist'; $('if-ctl').hidden = m === 'germs';
        $('if-cap').textContent = ''; $('if-note').textContent = m === 'vaccine' ? '(sketch, not real data)' : '';
        if (player) player.stop();
        player = null; scene = null;
        if (m === 'germs') { TT.geoScene(box, TT.kitDrawings.germs, 1, [], { label: 'Virus and bacterium' }); buildParts(); return; }
        if (m === 'vaccine') { scene = TT.geoScene(box, TT.kitDrawings.antibodies, VACC_CAPS.length, VFX, { label: 'Vaccination and antibodies (sketch)' }); }
        else { box.innerHTML = ''; }
        player = TT.geoPlayer(el, 'if', steps, draw, 6000);
        if (m === 'resist') paintDots(resView(0));
      };
      // Germs: tap a part (in the picture or the buttons) to see its name and a fact.
      const buildParts = () => {
        const svg = box.querySelector('svg');
        const names = ['viruscoat', 'virusgene', 'wall', 'dna'];
        const label = p => { const g = svg.querySelector(`[data-part="${p}"]`); const tx = g && g.querySelector('text'); return tx ? tx.textContent : p; };
        const show = p => { $('if-name').innerHTML = `<b>${TT.esc(label(p))}</b><br>${TT.esc(FACTS[p])}`; };
        $('if-parts').innerHTML = names.map(p => `<button data-p="${p}">${TT.esc(label(p))}</button>`).join('');
        el.querySelectorAll('#if-parts [data-p]').forEach(b => b.onclick = () => show(b.dataset.p));
        names.forEach(p => { const g = svg.querySelector(`[data-part="${p}"]`); if (g) { g.style.cursor = 'pointer'; g.onclick = () => show(p); } });
        $('if-name').textContent = 'Tap a part for its name and a fact.';
      };
      el.querySelectorAll('[data-m]').forEach(x => x.onclick = () => setMode(x.dataset.m));
      setMode('germs');
      TT.geoQuiz(el, 'if', 'infection', TT.kitBank);
    },
  };
})(globalThis.TT = globalThis.TT || {});
