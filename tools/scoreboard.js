(TT => {
  // Pure logic. Competition ranking: 12, 9, 9, 5 → 1st, =2nd, =2nd, 4th.
  TT.sb = {
    rank: scores => scores.map(s => 1 + scores.filter(t => t > s).length),
    // Teams in the lead; nobody leads while every score is equal (e.g. all 0 at the start).
    leaders(scores) {
      if (!scores.length) return [];
      const hi = Math.max(...scores);
      return hi === Math.min(...scores) ? [] : scores.map((s, i) => s === hi ? i : -1).filter(i => i >= 0);
    },
    ordinal: n => n + ((n % 100 >= 11 && n % 100 <= 13) ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th')),
    // Rank labels with "=" for ties: [12, 9, 9, 5] → ['1st', '=2nd', '=2nd', '4th'].
    labels(scores) { const r = TT.sb.rank(scores); return r.map(x => (r.filter(y => y === x).length > 1 ? '=' : '') + TT.sb.ordinal(x)); },
    // Scores never go below 0.
    bump: (score, d) => Math.max(0, score + d)
  };
  const S = TT.sb;
  const NAMES = ['Merlion', 'Orchid', 'Kopi', 'Durian', 'Hornbill', 'Pandan', 'Satay', 'Kaya'];
  const COLS = ['#3653d4', '#d6336c', '#0b7a4b', '#f2a900', '#5f3dc4', '#1971c2', '#f76707', '#0c8599'];

  TT.tools.scoreboard = {
    name: 'Team scoreboard', subject: 'All subjects', level: 'All levels',
    blurb: 'Keep score for 2 to 8 teams with quick +1, +5 and −1 buttons, a live ranking race and the leader highlighted.',
    mount(el) {
      const teams = NAMES.map((n, i) => ({ name: 'Team ' + n, col: COLS[i], score: [12, 9, 9, 5][i] || 0 }));
      const still = !!(globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
      let n = 4;
      el.innerHTML = `
      <style>
        .sb-race{width:100%;display:block}
        .sb-row{transition:transform .55s cubic-bezier(.3,1.3,.5,1)}
        .sb-fill{transform-box:fill-box;transform-origin:left center;transition:transform .5s cubic-bezier(.3,1.2,.5,1)}
        .sb-nm{font:600 15px system-ui,sans-serif;fill:var(--ink)}
        .sb-rk{font:700 14px system-ui,sans-serif;fill:var(--muted)}
        .sb-sc{font:700 18px Fredoka,system-ui,sans-serif;fill:#fff}
        .sb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px;margin-top:12px}
        .sb-card{position:relative;background:#fff;border:1px solid var(--line);border-top:8px solid var(--c);border-radius:16px;padding:12px;box-shadow:0 6px 18px rgba(22,24,31,.07);transition:box-shadow .4s,transform .4s}
        .sb-card.sb-lead{box-shadow:0 0 0 3px var(--c),0 10px 26px rgba(22,24,31,.16);transform:translateY(-2px)}
        .sb-top{display:flex;gap:8px;align-items:end}
        .sb-top label{margin:0;font-size:12px;color:var(--muted)}
        .sb-top input[type=text]{width:100%;font-weight:600}
        .sb-top input[type=color]{width:48px;height:44px;padding:2px;border-radius:10px;border:1.5px solid #c3c8d6;background:#fff}
        .sb-num{position:relative;font:700 56px/1.1 Fredoka,system-ui,sans-serif;text-align:center;color:var(--c);margin:8px 0;font-variant-numeric:tabular-nums}
        .sb-num span{display:inline-block}
        .sb-up span{animation:sb-up .45s cubic-bezier(.3,1.6,.5,1)}
        .sb-dn span{animation:sb-dn .4s ease-out}
        @keyframes sb-up{0%{transform:scale(1)}40%{transform:scale(1.35)}100%{transform:scale(1)}}
        @keyframes sb-dn{0%{transform:translateY(0)}30%{transform:translateY(6px)}100%{transform:none}}
        .sb-fly{position:absolute;left:50%;top:0;font:700 22px Fredoka,system-ui,sans-serif;color:var(--c);pointer-events:none;animation:sb-fly .9s ease-out forwards}
        @keyframes sb-fly{from{opacity:1;transform:translate(-50%,0)}to{opacity:0;transform:translate(-50%,-46px)}}
        .sb-btns{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px}
        .sb-btns button{font-weight:700;font-size:18px}
        .sb-crown{position:absolute;right:10px;top:-26px;width:40px;opacity:0;transform:translateY(8px) scale(.6);transition:opacity .35s,transform .45s cubic-bezier(.3,1.6,.5,1)}
        .sb-lead .sb-crown{opacity:1;transform:none}
        .sb-rank{font-size:13px;color:var(--muted);text-align:center}
        @media (prefers-reduced-motion: reduce){.sb-row,.sb-fill,.sb-card,.sb-crown{transition:none}.sb-up span,.sb-dn span,.sb-fly{animation:none}.sb-fly{display:none}}
      </style>
      <svg class="sb-race" id="sb-race" role="img" aria-label="Ranking race"></svg>
      <div class="row" style="margin-top:8px">
        <div class="stepper"><label for="sb-n">Teams</label><button id="sb-nd" aria-label="Fewer teams">−</button><input id="sb-n" type="number" min="2" max="8" value="4"><button id="sb-nu" aria-label="More teams">+</button></div>
        <button id="sb-rs">Reset scores to 0</button>
      </div>
      <p class="note" id="sb-say" aria-live="polite"></p>
      <div class="sb-grid" id="sb-grid"></div>`;
      const $ = id => el.querySelector('#' + id);
      const crown = `<svg class="sb-crown" viewBox="0 0 40 30" aria-hidden="true"><defs><linearGradient id="sb-g-crown" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe17a"/><stop offset="1" stop-color="#e0a100"/></linearGradient></defs><path d="M3 26 L5 8 L13 16 L20 3 L27 16 L35 8 L37 26 Z" fill="url(#sb-g-crown)" stroke="#9a6d00" stroke-width="1.8" stroke-linejoin="round"/><circle cx="20" cy="3" r="2.6" fill="#d6336c"/><circle cx="5" cy="8" r="2.2" fill="#3653d4"/><circle cx="35" cy="8" r="2.2" fill="#3653d4"/></svg>`;

      const cards = () => {
        $('sb-grid').innerHTML = teams.slice(0, n).map((t, i) => `
          <section class="sb-card" id="sb-c${i}" style="--c:${t.col}">${crown}
            <div class="sb-top">
              <span style="flex:1"><label for="sb-nm${i}">Team name</label><input type="text" id="sb-nm${i}" maxlength="24" value="${TT.esc(t.name)}"></span>
              <span><label for="sb-cl${i}">Colour</label><input type="color" id="sb-cl${i}" value="${t.col}"></span>
            </div>
            <div class="sb-num" id="sb-v${i}" aria-live="polite"><span>${t.score}</span></div>
            <div class="sb-rank" id="sb-r${i}"></div>
            <div class="sb-btns"><button data-i="${i}" data-d="-1" aria-label="Minus 1 for team ${i + 1}">−1</button><button data-i="${i}" data-d="1" aria-label="Plus 1 for team ${i + 1}">+1</button><button class="pri" data-i="${i}" data-d="5" aria-label="Plus 5 for team ${i + 1}">+5</button></div>
          </section>`).join('');
        teams.slice(0, n).forEach((t, i) => {
          $('sb-nm' + i).oninput = e => { t.name = e.target.value.slice(0, 24); update(); };
          $('sb-cl' + i).oninput = e => { t.col = e.target.value; $('sb-c' + i).style.setProperty('--c', t.col); race(); };
        });
        $('sb-grid').querySelectorAll('.sb-btns button').forEach(b => b.onclick = () => add(+b.dataset.i, +b.dataset.d));
        drawRace(); update();
      };
      // The race: one row per team, sorted by rank; rows slide to their new places.
      const RH = 44;
      const drawRace = () => {
        $('sb-race').setAttribute('viewBox', `0 0 600 ${n * RH + 8}`);
        $('sb-race').innerHTML = `<defs><linearGradient id="sb-g-sheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>` +
          teams.slice(0, n).map((t, i) => `<g class="sb-row" id="sb-row${i}">
            <text class="sb-rk" id="sb-rk${i}" x="8" y="${RH / 2 + 5}"></text>
            <rect x="58" y="6" width="400" height="${RH - 12}" rx="10" fill="#eef1f6"/>
            <rect class="sb-fill" id="sb-fill${i}" x="58" y="6" width="400" height="${RH - 12}" rx="10"/>
            <rect x="58" y="6" width="400" height="${(RH - 12) / 2}" rx="10" fill="url(#sb-g-sheen)" pointer-events="none"/>
            <text class="sb-nm" id="sb-tn${i}" x="470" y="${RH / 2 + 5}"></text></g>`).join('');
        race();
      };
      const race = () => {
        const sc = teams.slice(0, n).map(t => t.score), lab = S.labels(sc), hi = Math.max(1, ...sc);
        const order = sc.map((s, i) => i).sort((a, b) => sc[b] - sc[a] || a - b);
        order.forEach((i, pos) => {
          const t = teams[i], f = $('sb-fill' + i);
          $('sb-row' + i).style.transform = `translateY(${pos * RH}px)`;
          f.setAttribute('fill', t.col); f.style.transform = `scaleX(${Math.max(.02, t.score / hi).toFixed(3)})`;
          $('sb-rk' + i).textContent = lab[i];
          $('sb-tn' + i).textContent = (t.name.length > 16 ? t.name.slice(0, 15) + '…' : t.name) + '  ' + t.score;
        });
      };
      const update = () => {
        const sc = teams.slice(0, n).map(t => t.score), lead = S.leaders(sc), lab = S.labels(sc);
        teams.slice(0, n).forEach((t, i) => {
          $('sb-c' + i).classList.toggle('sb-lead', lead.includes(i));
          $('sb-r' + i).textContent = lab[i];
        });
        $('sb-say').textContent = !lead.length ? 'All teams are level.' : lead.length > 1 ? `${lead.map(i => teams[i].name).join(' and ')} are tied for the lead.`
          : (() => { const s = sc.slice().sort((a, b) => b - a); return `${teams[lead[0]].name} lead by ${s[0] - s[1]} point${s[0] - s[1] === 1 ? '' : 's'}.`; })();
        race();
      };
      const add = (i, d) => {
        const t = teams[i], before = t.score;
        t.score = S.bump(t.score, d);
        if (t.score === before) return;
        const v = $('sb-v' + i);
        v.innerHTML = `<span>${t.score}</span>`;
        v.classList.remove('sb-up', 'sb-dn'); v.getBoundingClientRect(); v.classList.add(d > 0 ? 'sb-up' : 'sb-dn');
        if (still) { update(); return; }
        const fly = document.createElement('span');
        fly.className = 'sb-fly'; fly.textContent = (d > 0 ? '+' : '−') + Math.abs(d);
        fly.addEventListener('animationend', () => fly.remove());
        v.appendChild(fly);
        update();
      };
      const setN = v => { n = Math.max(2, Math.min(8, Math.round(v) || 2)); $('sb-n').value = n; cards(); };
      $('sb-nd').onclick = () => setN(n - 1);
      $('sb-nu').onclick = () => setN(n + 1);
      $('sb-n').onchange = () => setN(+$('sb-n').value);
      $('sb-rs').onclick = () => { teams.forEach(t => t.score = 0); cards(); };
      cards();
    }
  };
})(globalThis.TT = globalThis.TT || {});
