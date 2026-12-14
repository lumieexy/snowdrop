(TT => {
  TT.ENZYMES = {
    amylase: { name: 'Amylase', pH: 7, sub: 'starch', prod: 'maltose', where: 'Made in the salivary glands and pancreas; works in the mouth and small intestine (about pH 7).' },
    pepsin: { name: 'Protease (pepsin)', pH: 2, sub: 'protein', prod: 'polypeptides (then amino acids)', where: 'Made in the stomach wall; works in the stomach, where hydrochloric acid keeps the pH at about 2.' },
    lipase: { name: 'Lipase', pH: 8, sub: 'fats (lipids)', prod: 'fatty acids and glycerol', where: 'Made in the pancreas; works in the small intestine, where bile makes it slightly alkaline (about pH 8).' }
  };
  TT.ENZ_OPT_T = 37;
  // Fraction of maximum activity. Below the optimum the rate about doubles every 10 °C; above it the enzyme denatures (about 12% left at 50 °C, near 0 by 60 °C).
  TT.tempFactor = T => T <= 37 ? Math.pow(2, (T - 37) / 10) : Math.exp(-(((T - 37) / 9) ** 2));
  TT.pHFactor = (pH, opt) => Math.exp(-(((pH - opt) / 1.5) ** 2));
  TT.subFactor = S => S / (1 + S); // S in % substrate; levels off when every active site is busy
  TT.enzymeRate = (k, T, pH, S) => 100 * TT.tempFactor(T) * TT.pHFactor(pH, TT.ENZYMES[k].pH) * TT.subFactor(S) / TT.subFactor(5);
  TT.denatured = (k, T, pH) => T > 50 || Math.abs(pH - TT.ENZYMES[k].pH) > 3;

  // Challenge questions. makeQ(level 1–3, rng) → { q, opts, ans, why }; Medium is the original set.
  const pk = (a, rng) => a[Math.floor(rng() * a.length)];
  // Answer first, then distinct wrong options (as strings), at most n in all.
  const opts = (ans, wrong, n = 4) => [...new Set([ans, ...wrong].map(String))].slice(0, n);
  const E = TT.ENZYMES, nm = k => E[k].name;
  TT.enz = {
    easy: [
      ['Enzymes are made of which kind of molecule?', ['Protein', 'Starch', 'Fat'], 'Protein', 'Enzymes are proteins, so heat and the wrong pH can change their shape.'],
      ['Enzymes are biological ___ : they speed up reactions without being used up.', ['catalysts', 'substrates', 'products'], 'catalysts', 'A catalyst speeds up a reaction and is not used up, so one enzyme molecule can be used again and again.'],
      ['What is the part of the enzyme where the substrate fits called?', ['The active site', 'The product', 'The cell wall'], 'The active site', 'The substrate fits into the active site, like a key into a lock.'],
      ['At about what temperature do most human enzymes work best?', ['37 °C', '0 °C', '100 °C'], '37 °C', 'Body temperature, 37 °C, is the optimum for most human enzymes.'],
      ['Which enzyme breaks down starch?', ['Amylase', 'Protease (pepsin)', 'Lipase'], 'Amylase', 'Amylase breaks starch down into maltose.']
    ],
    medium: [
      rng => { const k = pk(Object.keys(E), rng); return [`Which enzyme works best at pH ${E[k].pH}?`, Object.values(E).map(e => e.name), E[k].name]; },
      rng => { const k = pk(Object.keys(E), rng); return [`What does ${E[k].name.toLowerCase()} break down?`, Object.values(E).map(e => e.sub), E[k].sub]; },
      () => ['Amylase is kept at 70 °C, then cooled to 37 °C. What happens?', ['It works at its fastest', 'It stays denatured and does not work', 'It works faster than before'], 'It stays denatured and does not work'],
      () => ['Amylase is kept at 5 °C, then warmed to 37 °C. What happens?', ['It stays denatured', 'It starts working well again', 'It never worked'], 'It starts working well again'],
      () => ['Why does pepsin stop working when it reaches the small intestine?', ['The pH is too high (alkaline)', 'It is too cold', 'There is no protein'], 'The pH is too high (alkaline)'],
      () => ['A graph of rate against substrate concentration levels off. What is limiting the rate now?', ['Substrate concentration', 'Enzyme concentration (all active sites busy)', 'The pH'], 'Enzyme concentration (all active sites busy)']
    ],
    hard: [
      // Rate doubles for every 10 °C rise up to the optimum (TT.tempFactor below 37 °C).
      rng => {
        const n = pk([1, 2, 3], rng), m = 2 ** n, lo = 37 - 10 * n, up = rng() < 0.5, r = pk([1.5, 2, 2.5, 3, 4, 5, 6], rng), hi = r * m;
        const [given, gT, wT, ans] = up ? [r, lo, 37, hi] : [hi, 37, lo, r];
        const w = up ? [r * (n + 1), r + 10 * n, hi * 2, hi / 2] : [hi / 2, hi * 2, r / 2, hi / (n + 1)], f = x => +x.toFixed(2) + ' cm³/min';
        return [`Below its optimum the rate of an enzyme reaction doubles for every 10 °C rise. At ${gT} °C the enzyme makes ${given} cm³ of product per minute. What rate do you expect at ${wT} °C?`,
          opts(f(ans), w.map(f)), f(ans), `${37 - lo} °C is ${n} lots of 10 °C, so the rate changes by 2${n > 1 ? '^' + n : ''} = ${m} times: ${up ? `${r} × ${m} = ${hi}` : `${hi} ÷ ${m} = ${r}`} cm³/min.`];
      },
      // Food tests on tubes of starch + amylase after 10 minutes.
      rng => {
        const [tube, left] = pk([['amylase kept at 37 °C', false], ['amylase that was boiled and then cooled to 37 °C', true], ['amylase kept at 37 °C in a pH 2 buffer', true]], rng), iod = rng() < 0.5;
        const ans = iod ? (left ? 'Blue-black' : 'Stays yellow-brown') : (left ? 'Stays blue' : 'Brick-red precipitate');
        return [`Starch solution is mixed with ${tube}. After 10 minutes a sample is tested with ${iod ? 'iodine solution' : "Benedict's solution (heated)"}. What is the result?`,
          iod ? ['Blue-black', 'Stays yellow-brown', 'Brick-red precipitate'] : ['Brick-red precipitate', 'Stays blue', 'Blue-black'], ans,
          left ? 'The amylase was denatured (by boiling or by the very low pH), so the starch was not digested and no maltose (a reducing sugar) was made.' : 'Active amylase digests the starch into maltose: no starch is left for iodine, and maltose is a reducing sugar that turns Benedict\'s brick-red.'];
      },
      // Enzyme concentration vs substrate concentration as the limiting factor.
      rng => pk([
        ['Substrate is in excess and the rate has levelled off. The enzyme concentration is doubled. What happens to the maximum rate?', ['It about doubles', 'It stays the same', 'It halves'], 'It about doubles', 'Every active site was busy, so enzyme was limiting. Twice the active sites can work on twice as much substrate at once.'],
        ['Only a trace of substrate is present and the enzyme is in excess. The enzyme concentration is doubled. What happens to the rate?', ['It barely changes', 'It about doubles', 'It falls to zero'], 'It barely changes', 'Most active sites are already empty, so substrate is the limiting factor. Extra enzyme just adds more empty active sites.'],
        ['Amylase is added to a fixed amount of starch at 37 °C. The volume of product levels off after 5 minutes. Why does it stop rising?', ['All the substrate has been used up', 'The enzyme has been used up', 'The enzyme has denatured at 37 °C'], 'All the substrate has been used up', 'Enzymes are not used up and 37 °C does not denature them. The reaction stops when there is no substrate left to turn into product.']
      ], rng),
      // pH change caused by the products, and where each enzyme works.
      rng => pk([
        ['Lipase is added to milk with a few drops of an indicator. What happens to the pH of the mixture as the fat is digested?', ['It falls', 'It rises', 'It stays at 7'], 'It falls', 'Lipase breaks fats into fatty acids and glycerol. The fatty acids make the mixture more acidic, so the pH falls.'],
        ['Pepsin from the stomach passes into the small intestine with the food. Why can it no longer digest protein there?', ['The alkaline pH changes the shape of its active site', 'It is too cold in the small intestine', 'There is no protein left by then'], 'The alkaline pH changes the shape of its active site', `Pepsin's optimum is about pH ${E.pepsin.pH}. At about pH ${E.lipase.pH} its active site changes shape, so protein no longer fits.`],
        ['A student says: "At 60 °C the enzyme molecules are killed." What should she have said?', ['The enzyme is denatured: its active site permanently changes shape', 'The enzyme is inactive and works again when cooled', 'The enzyme is used up in the reaction'], 'The enzyme is denatured: its active site permanently changes shape', 'Enzymes are proteins, not living things, so they cannot be killed. High temperature breaks the bonds holding their shape: they are denatured.']
      ], rng)
    ],
    makeQ(lv, rng = Math.random, kind) {
      const r = lv === 1 ? pk(TT.enz.easy, rng) : lv === 3 ? TT.enz.hard[kind ?? Math.floor(rng() * TT.enz.hard.length)](rng) : pk(TT.enz.medium, rng)(rng);
      return { q: r[0], opts: r[1], ans: r[2], why: r[3] || '' };
    },
    ok: (Q, a) => a === Q.ans
  };

  TT.tools.enzymes = {
    name: 'Enzyme lab', subject: 'Biology', level: 'Sec 3–4', blurb: 'Change temperature, pH and substrate for amylase, pepsin and lipase, and see the active site and the rate graph change.',
    mount(el) {
      const s = { k: 'amylase', T: 37, pH: 7, S: 3 };
      const sl = (k, label, min, max, step, unit) => `<label for="en-${k}">${label} <b id="en-${k}v"></b> ${unit}</label><input type="range" id="en-${k}" min="${min}" max="${max}" step="${step}" value="${s[k]}">`;
      el.classList.add('en-root');
      el.innerHTML = `<style>
        .en-root [hidden]{display:none!important}
        .en-svg{width:100%;background:var(--soft);border-radius:12px}
        .en-svg .ax{stroke:var(--ink);stroke-width:1.5}.en-svg .cv{fill:none;stroke:var(--blue);stroke-width:3}.en-svg .cv2{fill:none;stroke:var(--ink);stroke-width:1.5;opacity:.3}
        .en-svg text{font:700 11px Nunito,sans-serif;fill:var(--ink);text-anchor:middle}.en-svg .pt{fill:var(--red)}
        .en-graphs{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px}
      </style>
      <div class="chips row" id="en-k">${Object.entries(TT.ENZYMES).map(([k, e]) => `<button class="chip" data-k="${k}">${e.name}</button>`).join('')}</div>
      <div class="split">
        <div>
          <svg id="en-pic" class="en-svg" viewBox="0 0 400 200" role="img" aria-label="Lock and key model of the enzyme"></svg>
          <p class="big" id="en-rate"></p>
          ${sl('T', 'Temperature', 0, 70, 1, '°C')}${sl('pH', 'pH', 1, 12, 0.5, '')}${sl('S', 'Substrate concentration', 0, 5, 0.25, '%')}
        </div>
        <div>
          <p id="en-eq" class="mono"></p><p class="note" id="en-where"></p>
          <ul class="facts" id="en-why"></ul>
          <div class="card"><b>Challenge</b><p id="en-q"></p><div class="row" id="en-opts"></div><p id="en-r" aria-live="polite"></p><div class="row"><button id="en-new">New challenge</button>${TT.levelSel('en')}</div></div>
        </div>
      </div>
      <div class="en-graphs">
        <svg id="en-gT" class="en-svg" viewBox="0 0 300 170" role="img" aria-label="Rate against temperature"></svg>
        <svg id="en-gP" class="en-svg" viewBox="0 0 300 170" role="img" aria-label="Rate against pH"></svg>
        <svg id="en-gS" class="en-svg" viewBox="0 0 300 170" role="img" aria-label="Rate against substrate concentration"></svg>
      </div>`;
      const $ = id => el.querySelector('#' + id);
      const graph = (id, x0, x1, f, cur, lab, others = []) => {
        const X = x => 30 + (x - x0) / (x1 - x0) * 260, Y = r => 140 - r * 1.2, pts = f => Array.from({ length: 121 }, (_, i) => { const x = x0 + (x1 - x0) * i / 120; return `${X(x).toFixed(1)},${Y(f(x)).toFixed(1)}`; }).join(' ');
        const ticks = Array.from({ length: 6 }, (_, i) => x0 + (x1 - x0) * i / 5).map(x => `<text x="${X(x)}" y="154">${+x.toFixed(1)}</text>`).join('');
        $(id).innerHTML = `<line class="ax" x1="30" y1="140" x2="292" y2="140"/><line class="ax" x1="30" y1="10" x2="30" y2="140"/>${ticks}<text x="160" y="168">${lab}</text><text x="14" y="75" transform="rotate(-90 14 75)">rate</text>` +
          others.map(o => `<polyline class="cv2" points="${pts(o)}"/>`).join('') + `<polyline class="cv" points="${pts(f)}"/><circle class="pt" cx="${X(cur)}" cy="${Y(f(cur))}" r="6"/>`;
      };
      const pic = (den, S) => {
        // Enzyme with a rectangular active-site pocket; denatured = pocket bent out of shape.
        const site = den ? 'Q175 70 185 95 Q200 60 220 80 Q215 60 225 50' : 'V95 H220 V50';
        const fit = !den && S > 0;
        return `<path d="M55 75 Q55 50 80 50 H160 ${site} H320 Q345 50 345 75 V160 Q345 185 320 185 H80 Q55 185 55 160 Z" style="fill:#7fb2ff;stroke:#1d3f8a;stroke-width:3"/>` +
          `<text x="200" y="135" style="font-size:16px;fill:#14161f">${den ? 'DENATURED enzyme' : 'enzyme'}</text><text x="200" y="155" style="fill:#14161f">${den ? 'active site has lost its shape' : '↑ active site'}</text>` +
          (S > 0 ? (fit ? `<rect x="163" y="38" width="54" height="55" rx="4" style="fill:#ffcc29;stroke:#8a6d00;stroke-width:2.5"/><text x="190" y="30">substrate</text>`
            : `<rect x="263" y="-8" width="54" height="50" rx="4" transform="rotate(20 290 17)" style="fill:#ffcc29;stroke:#8a6d00;stroke-width:2.5"/><text x="250" y="45">substrate</text>`) : '<text x="190" y="30">no substrate</text>') +
          `<text x="200" y="175" style="fill:#14161f">${den ? 'substrate no longer fits' : fit ? 'substrate fits the active site' : ''}</text>`;
      };
      const draw = () => {
        const e = TT.ENZYMES[s.k], r = TT.enzymeRate(s.k, s.T, s.pH, s.S), den = TT.denatured(s.k, s.T, s.pH);
        ['T', 'pH', 'S'].forEach(k => { $('en-' + k + 'v').textContent = s[k]; $('en-' + k).value = s[k]; });
        el.querySelectorAll('#en-k .chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === s.k));
        $('en-pic').innerHTML = pic(den, s.S);
        $('en-rate').innerHTML = `Rate: <span class="${r > 60 ? 'ok' : r < 10 ? 'bad' : ''}">${r.toFixed(0)}%</span> of the maximum`;
        $('en-eq').textContent = `${e.sub} —(${e.name.replace(/ \(.*/, '').toLowerCase()})→ ${e.prod}`;
        $('en-where').textContent = e.where + ` Optimum: about ${TT.ENZ_OPT_T} °C and pH ${e.pH}.`;
        const tT = s.T < 30 ? `At ${s.T} °C the molecules have little kinetic energy, so the enzyme and substrate collide less often. The enzyme is inactive, NOT denatured: warm it up and it works again.`
          : s.T <= 40 ? `${s.T} °C is close to the optimum (37 °C, body temperature): the most frequent successful collisions while the active site keeps its shape.`
            : s.T <= 50 ? `Above 40 °C the bonds holding the enzyme's shape start to break. The active site changes shape, so fewer substrates fit: the rate falls fast.`
              : `At ${s.T} °C the enzyme is DENATURED: its active site has permanently lost its shape, so the substrate cannot fit. Cooling it down does not bring it back.`;
        const d = Math.abs(s.pH - e.pH), tP = d < 1 ? `pH ${s.pH} is at or near the optimum for ${e.name.toLowerCase()} (pH ${e.pH}).` : d <= 3 ? `pH ${s.pH} is away from the optimum (pH ${e.pH}), so the shape of the active site changes and the rate drops.` : `pH ${s.pH} is far from the optimum (pH ${e.pH}): the enzyme is denatured.`;
        const tS = s.S === 0 ? 'No substrate, so no reaction.' : s.S < 2 ? 'More substrate means more collisions with active sites, so the rate goes up. Substrate concentration is the limiting factor here.' : 'At high substrate concentration almost every active site is busy, so the graph levels off. Now the amount of ENZYME limits the rate.';
        $('en-why').innerHTML = [tT, tP, tS, 'Lock and key: only a substrate with the matching shape fits the active site (enzymes are specific). Induced fit: the active site changes shape slightly as the substrate binds, gripping it more tightly.'].map(x => `<li>${x}</li>`).join('');
        graph('en-gT', 0, 70, T => TT.enzymeRate(s.k, T, s.pH, s.S), s.T, 'temperature (°C)');
        graph('en-gP', 1, 12, p => TT.enzymeRate(s.k, s.T, p, s.S), s.pH, 'pH (grey = the other enzymes)', Object.keys(TT.ENZYMES).filter(k => k !== s.k).map(k => p => TT.enzymeRate(k, s.T, p, s.S)));
        graph('en-gS', 0, 5, S => TT.enzymeRate(s.k, s.T, s.pH, S), s.S, 'substrate concentration (%)');
      };
      el.querySelectorAll('#en-k .chip').forEach(b => b.onclick = () => { s.k = b.dataset.k; s.pH = TT.ENZYMES[s.k].pH; draw(); });
      ['T', 'pH', 'S'].forEach(k => $('en-' + k).oninput = e => { s[k] = +e.target.value; draw(); });

      const newQ = () => {
        const Q = TT.enz.makeQ(TT.level('en'));
        $('en-q').textContent = Q.q; $('en-r').textContent = '';
        $('en-opts').innerHTML = TT.shuffle(Q.opts).map(o => `<button data-a="${TT.esc(o)}">${TT.esc(o)}</button>`).join('');
        $('en-opts').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; const ok = TT.enz.ok(Q, b.dataset.a); $('en-r').textContent = (ok ? 'Correct, well done!' : `Not yet. Answer: ${Q.ans}.`) + (Q.why ? ' ' + Q.why : ''); $('en-r').className = ok ? 'ok' : 'bad'; };
      };
      $('en-lvl').onchange = newQ;
      $('en-new').onclick = newQ;
      draw(); newQ();
    }
  };
  // Printable worksheet questions (worksheet.js): the challenge above as plain text.
  TT.qmakers.enzymes = { make: lv => { const Q = TT.enz.makeQ(lv); return { q: Q.q, a: Q.ans, choices: Q.opts }; } };
})(globalThis.TT = globalThis.TT || {});
