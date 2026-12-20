// Greenhouse effect and enhanced greenhouse effect (Topics 3.2 and 3.3). Pictures are the approved drawings in geo-drawings-2.js.
(TT => {
  const G = () => TT.geoFx;
  const SAME = [
    { cap: 'Short-wave radiation from the sun passes through the atmosphere.', fx: [{ stage: 0, fn: G().drift('in', 0, -40) }] },
    { cap: 'The surface absorbs it and warms; some is reflected.', fx: [{ stage: 1, fn: G().fade('reflect') }] },
    { cap: 'The surface gives out long-wave radiation.', fx: [{ stage: 2, fn: G().drift('out', 0, 30) }] },
  ];
  const NAT = [...SAME,
    { cap: 'Greenhouse gases absorb some of it and send some back to the surface.', fx: [{ stage: 3, fn: G().fade('gas') }, { stage: 3, fn: G().drift('back', 0, -20) }] },
    { cap: 'Some escapes to space. Earth stays warm enough for life.', fx: [{ stage: 4, fn: G().drift('escape', 0, 30) }] }];
  const MORE_CAPS = ['With more gases, more long-wave radiation is absorbed and sent back.', 'With more gases, less escapes, so the average temperature rises.'];
  const LESS_CAPS = ['Fewer greenhouse gases absorb less, so less is sent back.', 'More escapes, so Earth is colder.'];
  const ENH = [...SAME,
    { cap: MORE_CAPS[0], fx: NAT[3].fx }, { cap: MORE_CAPS[1], fx: NAT[4].fx }];
  const LESS = [...SAME,
    { cap: LESS_CAPS[0], fx: NAT[3].fx }, { cap: LESS_CAPS[1], fx: NAT[4].fx }];
  const pick = steps => steps.flatMap((s, i) => s.fx);
  // Less gases: two gas dots and the two paths of one returning arrow are hidden.
  const lessen = svg => {
    const gas = svg.querySelector('[data-part="gas"]'), back = svg.querySelector('[data-part="back"]');
    if (gas) [...gas.children].slice(0, 2).forEach(c => c.style.display = 'none');
    if (back) [...back.children].slice(0, 2).forEach(c => c.style.display = 'none');
    // With fewer gases more escapes to space, so the picture's label must say so.
    svg.querySelectorAll('text').forEach(t => { if (/some escapes/.test(t.textContent)) t.textContent = t.textContent.replace('some escapes', 'more escapes'); });
  };
  const ITEMS = () => TT.geoBank.bank.greenhouse.hard[0][2];
  const BOXES = () => TT.geoBank.bank.greenhouse.hard[0][1];
  TT.tools.greenhouse = {
    name: 'Greenhouse effect', subject: 'Geography', level: 'Sec 3', blurb: 'How the greenhouse effect keeps Earth warm, and how extra gases change it.',
    mount(el) {
      let mode = 'nat', sortOpen = false;
      el.innerHTML = `<style>.gh-pair{display:grid;grid-template-columns:1fr;gap:12px}.gh-pair[hidden]{display:none}</style>
        <div class="split"><div><div class="seg" role="group" aria-label="Picture"><button data-g="less" aria-pressed="false">Less gases</button><button data-g="nat" aria-pressed="true">Natural</button><button data-g="more" aria-pressed="false">More gases</button><button data-g="cmp" aria-pressed="false">Compare</button></div>
          <div id="gh-box"></div><div id="gh-pair" class="gh-pair" hidden><div><p class="note"><b>Natural</b></p><div id="gh-nat"></div></div><div><p class="note"><b>Enhanced</b></p><div id="gh-enh"></div></div></div>
          ${TT.geoControls('gh')}<p id="gh-cap" aria-live="polite"></p>
          <div class="row"><button id="gh-sortbtn">Sorting game</button></div>
          <div id="gh-sort" hidden><div class="card"><b>Sorting game</b><p id="gs-info">Choose an item, then choose its box.</p><div class="row" id="gs-items"></div><div class="row" id="gs-boxes"></div><p id="gs-r" aria-live="polite"></p></div></div></div>
        <div class="panel"><div class="card"><b>Challenge</b><p id="gh-q">Press New question.</p><div class="row" id="gh-o"></div><div class="row"><button class="pri" id="gh-new">New question</button>${TT.levelSel('gh')}</div><p id="gh-r" aria-live="polite"></p></div></div></div>`;
      const $ = id => el.querySelector('#' + id);
      const steps = () => (mode === 'more' ? ENH : mode === 'less' ? LESS : NAT);
      let scenes = [];
      const build = () => {
        scenes = [];
        if (mode === 'cmp') {
          $('gh-pair').hidden = false; $('gh-box').hidden = true;
          scenes = [TT.geoScene($('gh-nat'), TT.geoDrawings2.greenhouse, NAT.length, pick(NAT), { label: 'Natural greenhouse effect' }),
            TT.geoScene($('gh-enh'), TT.geoDrawings2.enhanced, ENH.length, pick(ENH), { label: 'Enhanced greenhouse effect' })];
        } else {
          $('gh-pair').hidden = true; $('gh-box').hidden = false;
          const drawing = mode === 'more' ? TT.geoDrawings2.enhanced : TT.geoDrawings2.greenhouse;
          const label = mode === 'more' ? 'Enhanced greenhouse effect' : mode === 'less' ? 'Fewer greenhouse gases' : 'Natural greenhouse effect';
          scenes = [TT.geoScene($('gh-box'), drawing, steps().length, pick(steps()), { label })];
        }
      };
      const draw = t => {
        scenes.forEach(f => f(t));
        if (mode === 'less') $('gh-box').querySelectorAll('svg').forEach(lessen);
        const s = steps(), k = Math.min(s.length - 1, Math.ceil(t * s.length - 1e-9) - 1);
        // Compare: the last two captions are the enhanced ones, true for both pictures.
        // At t = 0 there is no step yet, so the index is never -1.
        if (t === 0) { $('gh-cap').textContent = 'Press Play or Step to start.'; return; }
        $('gh-cap').textContent = mode === 'cmp' && k >= 3 ? MORE_CAPS[k - 3] : s[k].cap;
      };
      build();
      const player = TT.geoPlayer(el, 'gh', 5, draw, 9000);
      el.querySelectorAll('[data-g]').forEach(x => x.onclick = () => {
        mode = x.dataset.g;
        el.querySelectorAll('[data-g]').forEach(y => y.setAttribute('aria-pressed', String(y === x)));
        build(); player.reset();
      });
      // Sorting game: items from the bank. Easy and Medium use the first two boxes. A right answer takes the item away.
      let left = [], right = 0, total = 0, n = 2, pendingItem = null;
      const renderSort = () => {
        const lv = TT.level('gh'); n = lv >= 3 ? 3 : 2;
        left = ITEMS().filter(it => it[1] < n); total = left.length; right = 0; pendingItem = null;
        drawSort();
      };
      const drawSort = () => {
        const boxes = BOXES();
        $('gs-items').innerHTML = left.map((it, k) => `<button data-k="${k}" aria-pressed="${pendingItem === it}">${TT.esc(it[0])}</button>`).join('');
        $('gs-boxes').innerHTML = boxes.slice(0, n).map((b, i) => `<button data-b="${i}">${TT.esc(b)}</button>`).join('');
        $('gs-info').textContent = left.length ? 'Choose an item, then choose its box.' : `${right} of ${total} right.`;
        el.querySelectorAll('#gs-items [data-k]').forEach(b => b.onclick = () => { pendingItem = left[+b.dataset.k]; $('gs-r').textContent = `Now choose a box for "${pendingItem[0]}".`; drawSort(); });
        el.querySelectorAll('#gs-boxes [data-b]').forEach(b => b.onclick = () => {
          if (!pendingItem) { $('gs-r').textContent = 'Choose an item first.'; return; }
          const i = +b.dataset.b, it = pendingItem, ok = i === it[1];
          $('gs-r').textContent = (ok ? 'Right. ' : `Not quite. The answer is ${boxes[it[1]]}. `) + it[2];
          if (ok) { right++; left = left.filter(x => x !== it); pendingItem = null; drawSort(); }
        });
      };
      $('gh-sortbtn').onclick = () => { sortOpen = !sortOpen; $('gh-sort').hidden = !sortOpen; if (sortOpen) renderSort(); };
      el.addEventListener('change', e => { if (e.target.id === 'gh-lvl' && sortOpen) renderSort(); });
      TT.geoQuiz(el, 'gh', 'greenhouse');
    },
  };
})(globalThis.TT = globalThis.TT || {});
