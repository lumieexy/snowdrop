// Expert mode: a fourth level for tools with missions in expert-missions.json. A mission sets the tool up, asks for a
// prediction, runs it, explains why, then asks a what-if. Level 4 is stored with the shared level; TT.level still gives 1 to 3.
(TT => {
  let bankP = null;
  // TT.missions (set by lesson pages) replaces the fetch. A failed fetch is not kept, so the next tool open tries again.
  TT.missionBank = () => {
    if (TT.missions) return Promise.resolve(TT.missions);
    return bankP ||= fetch('expert-missions.json').then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .catch(() => { bankP = null; return null; });
  };
  TT.expertOn = () => TT.store.get('lvl', 2) === 4;
  const delay = ms => new Promise(r => setTimeout(r, ms));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fmt = s => TT.fmt(s);

  // Wraps the tool element in a grid with an Expert mode bar and, when on, the mission panel beside it.
  // titles (a lesson's toolMissions) picks and orders the missions it shows; without them every mission is shown.
  TT.expertMode = (el, id, titles) => TT.missionBank().then(bank => {
    const all = bank?.[id];
    const list = Array.isArray(titles) && titles.length ? titles.map(t => (Array.isArray(all) ? all.find(m => m.title === t) : undefined)).filter(Boolean) : all;
    if (!Array.isArray(list) || !list.length || !el.isConnected || !el.parentNode || el.parentNode.classList?.contains('ex-grid')) return;
    const N = list.length;
    const grid = document.createElement('div'); grid.className = 'ex-grid';
    const bar = document.createElement('div'); bar.className = 'ex-bar';
    bar.innerHTML = '<button type="button" class="ex-btn" aria-pressed="false">Expert mode</button><span class="ex-state" aria-live="polite"></span>';
    const panel = document.createElement('section'); panel.className = 'ex-panel'; panel.setAttribute('aria-label', 'Expert mission'); panel.hidden = true;
    el.before(grid); grid.append(bar, panel, el);
    const btn = bar.querySelector('.ex-btn'), state = bar.querySelector('.ex-state');
    let mi = 0, step = 1, pick = -1, opts = [], token = 0, whyN = 1, moreShown = false, busy = false, failed = false, active = false;

    const selects = () => [...el.querySelectorAll('select.tt-lvl')];
    const setSelects = v => selects().forEach(s => {
      if (!s.querySelector('option[value="4"]')) { const o = document.createElement('option'); o.value = '4'; o.textContent = 'Level: Expert'; s.append(o); }
      s.value = String(v);
    });
    // Runs set / press / drag / wait actions in order. press takes a third value when the same button is there more than once: 0 is the first.
    // set takes an id, or a selector such as [data-v="0"]. drag works on a picture, from one point to another in its own units.
    // key presses Enter on a piece that is not a real button, such as a coin.
    // Anything it cannot find is logged, and the run stops.
    const run = async (acts, tok) => {
      failed = false;
      for (const a of acts) {
        if (tok !== token || !el.isConnected) return false;
        const fail = msg => { console.error(`Expert mission (${id}): ${msg}`); failed = true; return false; };
        if (a[0] === 'press') {
          const same = [...el.querySelectorAll('button')].filter(x => x.textContent.trim() === a[1]), b = same.filter(x => x.getClientRects().length)[a[2] || 0] || same[a[2] || 0];
          if (!b) return fail(`no button "${a[1]}"`);
          if (!b.getClientRects().length) return fail(`button "${a[1]}" is hidden`);
          b.click();
        } else if (a[0] === 'set') {
          const f = el.querySelector(/^\w/.test(a[1]) ? '#' + a[1] : a[1]);
          if (!f) return fail(`no control #${a[1]}`);
          if (!f.getClientRects().length) return fail(`control #${a[1]} is hidden`);
          const box = f.type === 'checkbox';
          if (box) f.checked = !!a[2]; else
          // Compare right after the value is assigned, before any event: the tool's own handler may snap it to a recorded frame.
          f.value = String(a[2]);
          if (!box && String(f.value) !== String(a[2])) return fail(`#${a[1]} would not take ${a[2]}`);
          f.dispatchEvent(new Event('input', { bubbles: true })); f.dispatchEvent(new Event('change', { bubbles: true }));
        } else if (a[0] === 'drag') {
          const f = el.querySelector(a[1]);
          if (!f?.getClientRects().length) return fail(`no picture ${a[1]} to drag on`);
          f.setPointerCapture = () => {}; // a made-up pointer cannot be captured
          for (const [type, at] of [['pointerdown', a[2]], ['pointermove', a[3]], ['pointerup', a[3]]]) {
            const p = new DOMPoint(...at).matrixTransform(f.getScreenCTM());
            f.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: p.x, clientY: p.y, pointerId: 99, isPrimary: true }));
          }
          delete f.setPointerCapture;
        } else if (a[0] === 'key') {
          const f = el.querySelector(a[1]);
          if (!f?.getClientRects().length) return fail(`nothing at ${a[1]}`);
          f.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
        } else if (a[0] === 'wait') await delay(a[1]);
        else return fail(`unknown action ${a[0]}`);
      }
      return true;
    };
    const M = () => list[mi];
    // Every mission starts from a freshly mounted tool, so a state left on by an earlier mission (or the student) cannot leak in.
    // The old host is replaced, not emptied: its loops stop because they check isConnected. The same decorators the site adds run again.
    const remount = () => {
      const d = TT.tools?.[id];
      if (!d?.mount) return;
      const fresh = document.createElement('div'); fresh.className = el.className;
      el.replaceWith(fresh); el = fresh;
      d.mount(el); TT.motion?.(el); TT.ink?.(el); TT.numbers?.(el); setSelects(4);
    };
    const startMission = async () => {
      token++; const tok = token; step = 1; pick = -1; whyN = 1; moreShown = false;
      opts = shuffle(M().opts.map((t, i) => ({ t, ok: i === 0 })));
      busy = true; render(); remount(); await run(M().set, tok); busy = false; if (tok === token) render();
    };
    const enter = () => {
      active = true;
      if (TT.store.get('lvl', 2) !== 4) TT.store.set('lvlPrev', TT.store.get('lvl', 2));
      TT.store.set('lvl', 4); setSelects(4);
      startMission();
    };
    const leave = () => {
      active = false; token++; const prev = TT.store.get('lvlPrev', 2);
      const v = prev === 4 ? 2 : prev; TT.store.set('lvl', v); setSelects(v);
      render();
    };
    const esc = TT.esc;
    const render = () => {
      grid.classList.toggle('ex-on', active); panel.hidden = !active;
      btn.setAttribute('aria-pressed', String(active));
      state.textContent = active ? `Mission ${mi + 1} of ${N}` : '';
      if (!active) return;
      const m = M(), next = mi + 1 < N ? mi + 2 : 1;
      let h = `<p class="ex-count">Mission ${mi + 1} of ${N} · ${esc(m.topic)}</p><h3>${esc(m.title)}</h3>`;
      // The story stays readable: in full at the start, small above the question at Predict, then behind a toggle.
      if (step === 1) h += `<p>${fmt(m.story)}</p>`;
      else if (step === 2) h += `<p class="ex-story">${fmt(m.story)}</p>`;
      else h += `<details class="ex-prob"><summary>Show the problem</summary><p class="ex-story">${fmt(m.story)}</p></details>`;
      if (step === 1) {
        h += `<div class="row"><button type="button" class="pri" data-go="2"${busy ? ' disabled' : ''}>Predict</button></div>`;
      } else if (step === 2) {
        h += `<p class="ex-ask">${fmt(m.ask)}</p><p class="ex-note">Pick one. You will test it next.</p>`;
        h += `<div class="ex-opts" role="group" aria-label="Prediction">${opts.map((o, k) => `<button type="button" class="ex-pick" data-opt="${k}" aria-pressed="${pick === k}">${fmt(o.t)}</button>`).join('')}</div>`;
        h += `<div class="row"><button type="button" class="pri" data-test${pick < 0 || busy ? ' disabled' : ''}>Test it</button></div>`;
      } else if (step === 3) {
        const right = pick >= 0 && opts[pick].ok;
        h += `<p class="ex-verdict"><b>${right ? 'Your prediction was right.' : 'Your prediction was not right.'}</b>${right ? '' : ' The answer is: ' + fmt(opts.find(o => o.ok).t) + '.'}</p>`;
        h += `<p>${fmt(m.see)}</p>`;
        h += `<div class="row"><button type="button" class="pri" data-go="4">Next step</button></div>`;
      } else if (step === 4) {
        h += `<ol class="ex-why">${m.why.slice(0, whyN).map(x => `<li>${fmt(x)}</li>`).join('')}</ol>`;
        h += whyN < m.why.length
          ? `<div class="row"><button type="button" class="pri" data-why>Next step</button><button type="button" data-all>Show all</button></div>`
          : `<div class="row"><button type="button" class="pri" data-go="5">What if?</button></div>`;
      } else {
        h += `<p class="ex-ask"><b>${fmt(m.more[0])}</b></p>`;
        h += moreShown ? `<p>${fmt(m.more[1])}</p>` : `<div class="row"><button type="button" data-show>Show answer</button></div>`;
        h += `<div class="row"><button type="button" class="pri" data-next>Next mission</button><button type="button" data-again>Set it up again</button><button type="button" data-leave>Leave Expert mode</button></div>`;
      }
      if (failed) h += `<p class="ex-note" role="alert">This step did not work. Go to the end and tap Set it up again.</p>`;
      panel.innerHTML = h;
    };
    const go = s => { step = s; render(); };

    btn.onclick = () => (active ? leave() : enter());
    panel.addEventListener('click', async e => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.opt != null) { pick = +t.dataset.opt; render(); }
      else if (t.hasAttribute('data-test')) {
        const tok = token; busy = true; render();
        // Someone may have moved to another part of the tool first: set the mission up afresh and try once more.
        if (!await run(M().do, tok) && tok === token) { remount(); if (await run(M().set, tok)) await run(M().do, tok); }
        busy = false; if (tok === token) go(3);
      }
      else if (t.dataset.go) go(+t.dataset.go);
      else if (t.hasAttribute('data-why')) { whyN++; render(); }
      else if (t.hasAttribute('data-all')) { whyN = M().why.length; render(); }
      else if (t.hasAttribute('data-show')) { moreShown = true; render(); }
      else if (t.hasAttribute('data-next')) { mi = mi + 1 < N ? mi + 1 : 0; startMission(); }
      else if (t.hasAttribute('data-again')) { const tok = ++token; pick = -1; step = 2; whyN = 1; moreShown = false; busy = true; render(); remount(); await run(M().set, tok); busy = false; if (tok === token) render(); }
      else if (t.hasAttribute('data-leave')) leave();
    });
    // A level menu on the tool follows the same state as the bar.
    grid.addEventListener('change', e => {
      if (!e.target.classList?.contains('tt-lvl')) return;
      // The menu's own change is stored by the shared handler, so only the panel needs to close here.
      if (+e.target.value === 4) { if (!active) enter(); } else if (active) { active = false; token++; render(); }
    });
    if (TT.expertOn()) enter(); else render();
  });
})(globalThis.TT = globalThis.TT || {});
