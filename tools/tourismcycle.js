// Tourist area life cycle and tourist types (Topic 2.1). Picture: the approved lifecycle drawing in geo-drawings-2.js.
(TT => {
  const G = () => TT.geoFx;
  const CAPS = [
    'Exploration: few tourists, travelling on their own, natural attractions.',
    'Involvement: locals offer rooms and tours, and ask for public facilities.',
    'Development: numbers rise fast, man-made attractions, advertising, workers from elsewhere.',
    'Consolidation: numbers still rise but more slowly; tourists outnumber locals; the economy depends on tourism.',
    'Stagnation: numbers peak, carrying capacity is reached, and negative impacts appear.',
    'Two ways on: Decline (the area loses its appeal and numbers fall), or Rejuvenation (a new cultural or man-made attraction makes numbers rise again).',
  ];
  const FX = [
    { stage: 0, fn: G().draws('s1') }, { stage: 1, fn: G().draws('s2') }, { stage: 2, fn: G().draws('s3') },
    { stage: 3, fn: G().draws('s4') }, { stage: 4, fn: G().draws('s5') },
    { stage: 5, fn: G().draws('s6a') }, { stage: 5, fn: G().draws('s6b') },
  ];
  const SPECTRUM = 'M20 150 C 110 150, 170 20, 240 20 C 310 20, 370 150, 460 150';
  TT.tools.tourismcycle = {
    name: 'Tourist area life cycle', subject: 'Geography', level: 'Sec 4', blurb: 'How a tourist area grows and changes, and what kinds of tourist there are.',
    mount(el) {
      el.innerHTML = `<div class="split"><div><div class="seg" role="group" aria-label="Tab"><button data-t="cycle" aria-pressed="true">Life cycle</button><button data-t="tourists" aria-pressed="false">Tourists</button></div>
        <div id="tl-cycle"><div id="tl-box"></div>${TT.geoControls('tl')}<p id="tl-cap" aria-live="polite"></p><p class="note">Example data. Tourist numbers against time.</p></div>
        <div id="tl-tourists" hidden><div class="card"><p>Most people sit in the middle of this line, between Dependables and Venturers.</p>
          <svg viewBox="0 0 480 180" role="img" aria-label="Spectrum: most tourists in the middle, between Dependables and Venturers" style="width:100%;height:auto;border:2px solid var(--line);border-radius:16px;background:#fbfaf6"><path d="${SPECTRUM}" fill="none" stroke="#2f6fe0" stroke-width="4"/><text x="20" y="172" font-size="14">Dependables</text><text x="460" y="172" font-size="14" text-anchor="end">Venturers</text></svg>
          <p><b>Sort the feature</b>: <span id="tl-feat"></span></p><div class="row" id="tl-sortbtns"></div><p id="tl-sr" aria-live="polite"></p>
          <div class="row"><button id="tl-nextf">Another feature</button></div></div></div>
        </div><div class="panel"><div class="card"><b>Challenge</b><p id="tl-q">Press New question.</p><div class="row" id="tl-o"></div><div class="row"><button class="pri" id="tl-new">New question</button>${TT.levelSel('tl')}</div><p id="tl-r" aria-live="polite"></p></div></div></div>`;
      const $ = id => el.querySelector('#' + id);
      const scene = TT.geoScene($('tl-box'), TT.geoDrawings2.lifecycle, CAPS.length, FX, { label: 'Tourist area life cycle graph (example data)' });
      const draw = t => { scene(t); $('tl-cap').textContent = t === 0 ? 'Press Play or Step to start.' : CAPS[Math.min(CAPS.length - 1, Math.ceil(t * CAPS.length - 1e-9) - 1)]; };
      const player = TT.geoPlayer(el, 'tl', CAPS.length, draw, 9000);
      el.querySelectorAll('[data-t]').forEach(x => x.onclick = () => {
        el.querySelectorAll('[data-t]').forEach(y => y.setAttribute('aria-pressed', String(y === x)));
        $('tl-cycle').hidden = x.dataset.t !== 'cycle'; $('tl-tourists').hidden = x.dataset.t !== 'tourists';
      });
      // Sorting: the eight features come from the easy set of the bank.
      const feats = TT.geoBank.bank.tourismcycle.easy[0][2];
      const opts = TT.geoBank.bank.tourismcycle.easy[0][1];
      let cur = null;
      const nextFeat = () => {
        cur = feats[Math.floor(Math.random() * feats.length)];
        $('tl-feat').textContent = cur[0];
        $('tl-sortbtns').innerHTML = opts.map((o, i) => `<button data-i="${i}" aria-pressed="false">${TT.esc(o)}</button>`).join('');
        $('tl-sr').textContent = '';
        el.querySelectorAll('#tl-sortbtns [data-i]').forEach(b => b.onclick = () => {
          const i = +b.dataset.i;
          el.querySelectorAll('#tl-sortbtns [data-i]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
          $('tl-sr').textContent = (i === cur[1] ? 'Right. ' : `Not quite. The answer is ${opts[cur[1]]}. `) + cur[2];
        });
      };
      $('tl-nextf').onclick = nextFeat;
      nextFeat();
      TT.geoQuiz(el, 'tl', 'tourismcycle');
    },
  };
})(globalThis.TT = globalThis.TT || {});
