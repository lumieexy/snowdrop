(TT => {
  // ===== Pure logic (TT.dp), tested by checks/dnaprotein.js =====
  const dp = TT.dp = TT.dp || {};
  const B = 'UCAG';
  // The standard genetic code, codons in UCAG order (first base, then second, then third): UUU UUC UUA UUG UCU …
  dp.CODE = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
  dp.AA = { A: 'Ala', R: 'Arg', N: 'Asn', D: 'Asp', C: 'Cys', Q: 'Gln', E: 'Glu', G: 'Gly', H: 'His', I: 'Ile', L: 'Leu', K: 'Lys', M: 'Met', F: 'Phe', P: 'Pro', S: 'Ser', T: 'Thr', W: 'Trp', Y: 'Tyr', V: 'Val', '*': 'Stop' };
  dp.codons = [...Array(64).keys()].map(i => B[i >> 4] + B[(i >> 2) & 3] + B[i & 3]);
  dp.codon = c => { const i = [...c].reduce((a, x) => a * 4 + B.indexOf(x), 0); return c.length === 3 && /^[UCAG]{3}$/.test(c) ? dp.CODE[i] : null; };
  dp.clean = s => String(s || '').toUpperCase().replace(/[\s\d5′'’-]/g, '');
  dp.valid = s => /^[ATCG]+$/.test(s);
  const PAIR = { A: 'T', T: 'A', C: 'G', G: 'C' };
  dp.complement = s => [...s].map(b => PAIR[b]).join('');           // template strand, read 3′→5′ under the coding strand
  dp.transcribe = coding => coding.replace(/T/g, 'U');              // mRNA = coding strand with U for T = complement of the template
  dp.mrnaFromTemplate = tmpl => [...tmpl].map(b => ({ A: 'U', T: 'A', C: 'G', G: 'C' })[b]).join('');

  // Translate from the first AUG to the first stop codon (in frame).
  dp.translate = mrna => {
    const start = mrna.indexOf('AUG');
    if (start < 0) return { start: -1, codons: [], aas: [], stop: false, end: -1 };
    const codons = [], aas = []; let i = start, stop = false;
    for (; i + 3 <= mrna.length; i += 3) { const c = mrna.slice(i, i + 3), a = dp.codon(c); codons.push(c); aas.push(a); if (a === '*') { stop = true; i += 3; break; } }
    return { start, codons, aas, stop, end: i };
  };
  dp.protein = t => t.aas.filter(a => a !== '*').map(a => dp.AA[a]).join('–');

  // Mutations on the coding strand. pos is 0-based.
  dp.mutate = (s, kind, pos, base = 'A', n = 1) => kind === 'sub' ? s.slice(0, pos) + base + s.slice(pos + 1)
    : kind === 'ins' ? s.slice(0, pos) + base.repeat(n) + s.slice(pos) : s.slice(0, pos) + s.slice(pos + n);
  dp.effect = (orig, kind, pos, base = 'A', n = 1) => {
    const mut = dp.mutate(orig, kind, pos, base, n), T0 = dp.translate(dp.transcribe(orig)), T1 = dp.translate(dp.transcribe(mut));
    const r = (type, why) => ({ type, why, mut, before: T0, after: T1 });
    if (T0.start < 0) return r('no protein', 'There is no AUG start codon, so no protein is made from this sequence.');
    const inORF = pos >= T0.start && pos < T0.end;
    if (mut === orig) return r('no change', 'The new base is the same as the old one.');
    if (!inORF) return dp.protein(T0) === dp.protein(T1)
      ? r('outside the gene', 'The change is outside the coding sequence (before the start codon or after the stop codon), so the protein is unchanged.')
      : r('outside the gene', 'The change is outside the coding sequence, but it alters where translation starts, so the protein changes.');
    const k = Math.floor((pos - T0.start) / 3), c0 = T0.codons[k], a0 = T0.aas[k];
    if (kind !== 'sub') {
      if (n % 3) return r('frameshift', `${kind === 'ins' ? 'Inserting' : 'Deleting'} ${n} base${n > 1 ? 's' : ''} shifts the reading frame from codon ${k + 1} on: every codon after it is read differently, so the amino acids change${T1.aas.length < T0.aas.length ? ' and a stop codon appears early' : ''}. Usually a non-functional protein.`);
      return r(`in-frame ${kind === 'ins' ? 'insertion' : 'deletion'}`, `${n} bases = ${n / 3} whole codon${n > 3 ? 's' : ''}, so the reading frame is kept: amino acids are ${kind === 'ins' ? 'added' : 'lost'} but the rest of the protein is unchanged.`);
    }
    const c1 = dp.transcribe(mut).slice(T0.start + 3 * k, T0.start + 3 * k + 3), a1 = dp.codon(c1);
    if (k === 0 && c1 !== 'AUG') return r('start codon lost', `The start codon AUG becomes ${c1}, so translation cannot start here.`);
    if (a0 === '*' && a1 !== '*') return r('stop codon lost', `The stop codon ${c0} becomes ${c1} (${dp.AA[a1]}), so the ribosome reads on past the end of the gene: a longer protein.`);
    if (a0 === a1) return r('silent', `${c0} → ${c1}: both code for ${dp.AA[a0]} (the code is degenerate), so the protein is unchanged.`);
    if (a1 === '*') return r('nonsense', `${c0} (${dp.AA[a0]}) → ${c1}, a stop codon: translation ends early, giving a shorter protein.`);
    return r('missense', `${c0} (${dp.AA[a0]}) → ${c1} (${dp.AA[a1]}): one amino acid changes. The effect depends on where it is and how different the R groups are.`);
  };

  // Replication fork moving right. A template is described by which end is on the left.
  // The new strand is antiparallel and DNA polymerase adds only to its 3′ end, so it grows towards its own 3′ end.
  dp.newStrand = templateLeft => { const left = templateLeft === '3' ? '5' : '3', grows = left === '3' ? 'left' : 'right'; return { left, grows, kind: grows === 'right' ? 'leading' : 'lagging' }; };
  // Semi-conservative: each daughter duplex keeps one parental strand and pairs it with a new one.
  dp.replicate = coding => [{ old: coding, made: dp.complement(coding), oldIs: 'coding' }, { old: dp.complement(coding), made: coding, oldIs: 'template' }];

  // ===== Challenge questions: dp.makeQ(level 1–3, rng) → {kind, type, text, ans, show, work, choices?}; dp.ok(q, typed) =====
  const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1)), pk = (r, a) => a[Math.floor(r() * a.length)];
  const SENSE = dp.codons.filter(c => dp.codon(c) !== '*' && c !== 'AUG'), STOPS = ['UAA', 'UAG', 'UGA'];
  const rbases = (r, n) => Array.from({ length: n }, () => pk(r, [...B])).join('');
  const orf = (r, n) => 'AUG' + Array.from({ length: n }, () => pk(r, SENSE)).join('') + pk(r, STOPS);   // mRNA reading frame
  const toDNA = m => m.replace(/U/g, 'T'), aaName = m => dp.protein(dp.translate(m));
  dp.KINDS = ['silent', 'missense', 'nonsense', 'frameshift', 'in-frame deletion'];
  dp.makeQ = (lv, r = Math.random) => {
    const Q = (kind, type, text, ans, work, x = {}) => ({ kind, type, text, ans, show: ans, work, ...x });
    const AAQ = ' Use the three-letter names, e.g. Met–Ala–Gly.';
    if (lv === 1) {
      const c = pk(r, SENSE), k = pk(r, ['coding', 'template', 'anticodon']);
      if (k === 'coding') return Q(k, 'seq', `The DNA coding strand reads 5′-${toDNA(c)}-3′. Write the mRNA codon, 5′→3′.`, c, `mRNA has the same sequence as the coding strand with U for T: ${c}.`);
      if (k === 'template') return Q(k, 'seq', `The DNA template strand reads 3′-${dp.complement(toDNA(c))}-5′. Write the mRNA codon, 5′→3′.`, c, `mRNA is complementary to the template (A→U, T→A, C→G, G→C): ${c}.`);
      const a = dp.complement(toDNA(c)).replace(/T/g, 'U');
      return Q(k, 'seq', `An mRNA codon is 5′-${c}-3′. Write the tRNA anticodon that pairs with it, 3′→5′.`, a, `The anticodon is complementary to the codon, with U pairing with A: 3′-${a}-5′.`);
    }
    if (lv === 2) {
      const m = orf(r, ri(r, 2, 3));
      if (r() < 0.5) return Q('translate', 'aa', `Translate this mRNA, 5′-${m}-3′, into a polypeptide.${AAQ}`, aaName(m), `Codons ${m.match(/.../g).join(' ')} → ${aaName(m)}, then the stop codon ${m.slice(-3)} ends translation.`);
      const s = toDNA(m);
      return Q('transcribe', 'seq', `The DNA coding strand is 5′-${s}-3′. Write the mRNA made from this gene, 5′→3′.`, m, `Copy the coding strand and replace every T with U: ${m}.`);
    }
    const k = pk(r, ['template', 'mutation', 'degeneracy', 'meselson']);
    if (k === 'template') {
      let m, lead;
      do { lead = rbases(r, ri(r, 2, 5)); m = lead + orf(r, ri(r, 3, 4)) + rbases(r, ri(r, 2, 4)); } while (dp.translate(m).start !== lead.length);
      const t = dp.complement(toDNA(m));
      return Q(k, 'aa', `A DNA template strand is written 3′→5′: 3′-${t}-5′. Give the polypeptide it codes for.${AAQ}`, aaName(m),
        `mRNA (complementary to the template), 5′→3′: ${m}. Translation starts at the first AUG (base ${lead.length + 1}) and stops at ${dp.translate(m).codons.at(-1)}: ${aaName(m)}.`, { m });
    }
    if (k === 'mutation') {
      const dna = toDNA(rbases(r, 2) + orf(r, 4) + rbases(r, 2)), st = 2; // two leading bases cannot make an earlier ATG
      const kind = pk(r, ['sub', 'sub', 'sub', 'ins', 'del']);
      let n = kind === 'del' ? pk(r, [1, 2, 3, 3]) : 1, pos = st + 3 + (n === 3 ? 3 * ri(r, 0, 3) : ri(r, 0, 12 - n)), // inside codons 2–5, clear of the start and stop codons; a 3-base deletion removes one whole codon
        base = 'A', say;
      if (kind === 'sub') { base = pk(r, [...'ATCG'].filter(b => b !== dna[pos])); say = `Base ${pos + 1} (counting from the 5′ end) changes from ${dna[pos]} to ${base}.`; }
      else if (kind === 'ins') { n = pk(r, [1, 2]); base = pk(r, [...'ATCG']); say = `${n === 1 ? 'One' : 'Two'} extra ${base}${n > 1 ? 's are' : ' is'} inserted after base ${pos}.`; }
      else { say = n === 1 ? `Base ${pos + 1} is deleted.` : `Bases ${pos + 1} to ${pos + n} are deleted.`; }
      const E = dp.effect(dna, kind, pos, base, n);
      return Q(k, 'choice', `The coding strand of a gene is 5′-${dna}-3′. ${say} What type of mutation is this, judged by its effect on the polypeptide?`, E.type,
        `${E.why} Before: ${dp.protein(E.before)}. After: ${dp.protein(E.after) || 'none'}.`, { choices: dp.KINDS, dna, mut: E.mut });
    }
    if (k === 'degeneracy') {
      const aas = Array.from({ length: ri(r, 2, 3) }, () => pk(r, [...new Set(SENSE.map(dp.codon))])), cnt = a => [...dp.CODE].filter(x => x === a).length, tot = aas.reduce((t, a) => t * cnt(a), 1);
      const pep = ['Met', ...aas.map(a => dp.AA[a])].join('–');
      return Q(k, 'num', `A short peptide is ${pep}. Using the genetic code table, how many different mRNA sequences could code for it (from the start codon up to, but not including, the stop codon)?`, String(tot),
        `Codons per amino acid: Met 1, ${aas.map(a => `${dp.AA[a]} ${cnt(a)}`).join(', ')}. Multiply: ${[1, ...aas.map(cnt)].join(' × ')} = ${tot}. The code is degenerate.`, { aas });
    }
    const g = ri(r, 1, 4), light = g > 1 && r() < 0.5, hyb = 2 / 2 ** g, v = light ? 1 - hyb : hyb, frac = light ? `${2 ** g - 2}/${2 ** g}` : `2/${2 ** g}`;
    return Q(k, 'num', `Bacteria grown for many generations in ¹⁵N (heavy) are moved to ¹⁴N (light) and the DNA replicates ${g} time${g > 1 ? 's' : ''}. What fraction of the DNA molecules are ${light ? 'light (¹⁴N/¹⁴N)' : 'hybrid (¹⁵N/¹⁴N)'}? Give a fraction or a decimal.`, String(v),
      `Replication is semi-conservative: after ${g} round${g > 1 ? 's' : ''} there are ${2 ** g} molecules, and the 2 original heavy strands are always in 2 hybrid molecules. ${light ? 'Light' : 'Hybrid'} = ${frac} = ${v}.`, { g, light, show: g > 1 ? frac : '1' });
  };
  const words = s => String(s).toLowerCase().split(/[^a-z]+/).filter(w => w && w !== 'stop').join('-');
  dp.ok = (q, raw) => {
    if (q.type === 'choice') return raw === q.ans;
    if (q.type === 'seq') { const s = String(raw).toUpperCase().replace(/[^ACGTU]/g, ''); return s !== '' && s === q.ans; }
    if (q.type === 'aa') return words(raw) !== '' && words(raw) === words(q.ans);
    const t = String(raw).trim().replace(/\s/g, ''), m = t.match(/^(\d+)\/(\d+)$/), n = m ? m[1] / m[2] : Number(t);
    return t !== '' && isFinite(n) && Math.abs(n - Number(q.ans)) < 0.006;
  };

  // ===== UI =====
  const START = 'GCATGGCTAAATTCGGATGCTGGCACTAAGC';
  // Positions are 0-based in START: ATG GCT AAA TTC GGA TGC TGG CAC TAA starts at index 2.
  const PRESETS = [['Silent', 'sub', 7, 'C'], ['Missense', 'sub', 8, 'G'], ['Nonsense', 'sub', 22, 'A'], ['Frameshift (insert 1)', 'ins', 12, 'G', 1], ['Frameshift (delete 1)', 'del', 10, 'A', 1], ['In-frame deletion (3)', 'del', 8, 'A', 3]];
  const BC = { A: '#2f9e44', T: '#e03131', U: '#e8590c', C: '#1c7ed6', G: '#f59f00' };
  const CSS = `.dp-root .seg button,.dp-root .chip{min-height:44px}.dp-root .chips{margin:4px 0 10px}
    .dp-svg{width:100%;display:block;background:#fff;border:2px solid var(--line);border-radius:16px}.dp-svg text{font:700 13px Nunito,sans-serif;fill:#14161f;text-anchor:middle}
    .dp-seq{font:700 clamp(15px,1.9vw,21px)/1.7 ui-monospace,Consolas,monospace;overflow-x:auto;white-space:nowrap;background:var(--soft);border-radius:12px;padding:8px 12px}
    .dp-seq .lab{display:inline-block;width:12.5em;font:700 14px Nunito,sans-serif;opacity:.8}.dp-seq span.b{display:inline-block;width:1.15em;text-align:center}
    .dp-seq .cod{outline:2px solid #7048e8;border-radius:4px}.dp-seq .hit{background:#ffe066;border-radius:4px}.dp-seq .new{color:#fff;background:#7048e8;border-radius:3px}
    .dp-root input[type=text]{font:700 18px ui-monospace,Consolas,monospace;min-height:44px;flex:1 1 300px}
    .dp-code{display:grid;grid-template-columns:repeat(4,1fr);gap:3px;font:700 14px ui-monospace,Consolas,monospace}.dp-code div{background:var(--soft);border-radius:6px;padding:4px 6px}
    .dp-code .on{background:#ffe066;color:#14161f}.dp-code .st{color:var(--bad)}.dp-aa{font:600 clamp(18px,2.4vw,26px)/1.4 Fredoka,sans-serif}`;

  TT.tools.dnaprotein = {
    name: 'DNA to protein', subject: 'Biology', level: 'JC1–2',
    blurb: 'Edit a DNA sequence and follow it through replication, transcription and translation with the genetic code, then mutate it and see the effect on the protein.',
    mount(el) {
      let seq = START;
      const TABS = [['rep', 'Replication'], ['tx', 'Transcription'], ['tl', 'Translation'], ['mut', 'Mutations']];
      el.innerHTML = `<div class="dp-root"><style>${CSS}</style>
        <div class="row"><label for="dp-in"><b>Coding strand 5′→3′</b></label><input type="text" id="dp-in" value="${START}" autocomplete="off" spellcheck="false" aria-describedby="dp-err"><button id="dp-reset">Reset</button></div><p class="bad" id="dp-err"></p>
        <div class="seg" id="dp-tabs" role="group" aria-label="Choose a stage">${TABS.map(([k, t]) => `<button data-k="${k}" aria-pressed="false">${t}</button>`).join('')}</div><div id="dp-body"></div>
        <div class="card" style="margin-top:12px"><b>Challenge</b><p id="dp-q" style="overflow-wrap:anywhere">Press New challenge.</p><div class="seg" id="dp-ch" role="group" aria-label="Answer choices"></div>
          <div class="row"><label for="dp-a" style="margin:0" id="dp-al">Answer</label><input type="text" id="dp-a" autocomplete="off" spellcheck="false"><button id="dp-chk">Check</button><button class="pri" id="dp-new">New challenge</button>${TT.levelSel('dp')}</div>
          <p id="dp-r" aria-live="polite" style="overflow-wrap:anywhere"></p></div></div>`;
      const $ = id => el.querySelector('#' + id);
      let q = null, pick = null;
      $('dp-new').onclick = () => {
        q = dp.makeQ(TT.level('dp')); pick = null;
        $('dp-q').textContent = q.text; $('dp-a').value = ''; $('dp-r').textContent = '';
        ['dp-a', 'dp-al'].forEach(k => $(k).hidden = !!q.choices);
        $('dp-ch').innerHTML = (q.choices || []).map((c, i) => `<button aria-pressed="false" data-c="${i}">${TT.esc(c)}</button>`).join('');
        $('dp-ch').querySelectorAll('button').forEach(b => b.onclick = () => { pick = q.choices[+b.dataset.c]; $('dp-ch').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); });
      };
      const check = () => {
        if (!q) return;
        const raw = q.choices ? pick : $('dp-a').value;
        if (raw == null || String(raw).trim() === '') { $('dp-r').textContent = q.choices ? 'Pick an answer first.' : 'Type an answer first.'; $('dp-r').className = ''; return; }
        const ok = dp.ok(q, raw);
        $('dp-r').textContent = (ok ? 'Correct! ' : `Not yet. The answer is ${q.show}. `) + q.work; $('dp-r').className = ok ? 'ok' : 'bad';
      };
      $('dp-chk').onclick = check; $('dp-a').onkeydown = e => { if (e.key === 'Enter') check(); };
      const bases = (s, cls = () => '') => [...s].map((b, i) => `<span class="b ${cls(i)}" style="color:${BC[b] || 'inherit'}">${b}</span>`).join('');
      const line = (lab, s, cls) => `<div><span class="lab">${lab}</span>${bases(s, cls)}</div>`;
      let tab = 'tx';

      const repTab = () => {
        const tl = dp.newStrand('3'), bl = dp.newStrand('5'), D = dp.replicate(seq);
        const frag = (x1, x2, y) => `<line x1="${x2}" y1="${y}" x2="${x1}" y2="${y}" stroke="#7048e8" stroke-width="5" marker-end="url(#dp-ah)"/><rect x="${x2 - 10}" y="${y - 4}" width="10" height="8" fill="#f783ac"/>`;
        $('dp-body').innerHTML = `<svg class="dp-svg" viewBox="0 0 620 300" role="img" aria-label="Replication fork: leading strand continuous, lagging strand in Okazaki fragments">
          <defs><marker id="dp-ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#7048e8"/></marker></defs>
          <path d="M20 112H420L560 40" fill="none" stroke="#343a40" stroke-width="6"/><path d="M20 188H420L560 260" fill="none" stroke="#343a40" stroke-width="6"/>
          <text x="20" y="100">${tl.left === '5' ? '3′' : '5′'}</text><text x="575" y="38">${tl.left === '5' ? '5′' : '3′'}</text><text x="20" y="210">${bl.left === '3' ? '5′' : '3′'}</text><text x="575" y="272">${bl.left === '3' ? '3′' : '5′'}</text>
          <line x1="20" y1="128" x2="400" y2="128" stroke="#7048e8" stroke-width="5" marker-end="url(#dp-ah)"/><text x="20" y="146">${tl.left}′</text><text x="215" y="150" style="fill:#7048e8">leading strand: continuous, towards the fork</text>
          ${frag(30, 130, 172)}${frag(150, 250, 172)}${frag(270, 370, 172)}<text x="20" y="164">${bl.left}′</text><text x="215" y="236" style="fill:#7048e8">lagging strand: Okazaki fragments, made away from the fork</text>
          <ellipse cx="430" cy="150" rx="22" ry="40" fill="#ffd43b" stroke="#e67700" stroke-width="2"/><text x="430" y="155">helicase</text><text x="430" y="290">fork moves →</text>
</svg><p class="note">Grey = parent strands, purple = new strands, pink = RNA primer (made by primase). DNA polymerase adds nucleotides to the 3′ end only; DNA ligase joins the fragments.</p>
          <p>Each template is read 3′→5′ and the new strand is made 5′→3′. The leading strand template runs 3′→5′ towards the fork, so its new strand can grow continuously. The other new strand must grow away from the fork, so it is made in short Okazaki fragments, each started by an RNA primer and later joined by DNA ligase.</p>
          <div class="card"><b>Semi-conservative replication of your sequence</b><div class="dp-seq">${line('Parent coding 5′→3′', seq)}${line('Parent template 3′→5′', dp.complement(seq))}</div>
          <p class="note">After replication (purple = new strand):</p><div class="dp-seq">${line('Daughter 1: old 5′→3′', D[0].old)}${line('new 3′→5′', D[0].made, () => 'new')}</div>
          <div class="dp-seq" style="margin-top:6px">${line('Daughter 2: new 5′→3′', D[1].made, () => 'new')}${line('old 3′→5′', D[1].old)}</div>
          <p class="note">Each daughter molecule keeps one strand of the parent and gains one new strand: semi-conservative (Meselson and Stahl).</p></div>`;
      };
      const txTab = () => {
        const m = dp.transcribe(seq), T = dp.translate(m), cod = i => T.start >= 0 && i >= T.start && i < T.end ? ((i - T.start) % 6 < 3 ? 'cod' : '') : '';
        $('dp-body').innerHTML = `<div class="dp-seq">${line('Coding (sense) 5′→3′', seq)}${line('Template (antisense) 3′→5′', dp.complement(seq))}</div>
          <p style="text-align:center;font-size:24px">↓ RNA polymerase reads the template 3′→5′ and joins RNA nucleotides 5′→3′</p>
          <div class="dp-seq">${line('mRNA 5′→3′', m, cod)}</div>
          <ul><li>The mRNA is <b>complementary to the template strand</b>, so it has the same sequence as the coding strand with <b>U instead of T</b>.</li>
          <li>Boxed groups of three are codons, starting at the first AUG ${T.start >= 0 ? `(base ${T.start + 1})` : '(none here)'}.</li>
          <li>In eukaryotes the pre-mRNA is then processed: 5′ cap, poly-A tail, and introns spliced out.</li></ul>`;
      };
      let step = 0;
      const tlTab = () => {
        const m = dp.transcribe(seq), T = dp.translate(m), n = T.codons.length;
        if (step > n) step = n;
        const cur = T.codons[step - 1];
        const codeTable = `<div class="dp-code" role="table" aria-label="The genetic code">${[...Array(16).keys()].map(r => `<div>${[0, 1, 2, 3].map(k => { const c = B[r >> 2] + B[k] + B[r & 3]; const a = dp.codon(c); return `<span class="${c === cur ? 'on' : ''} ${a === '*' ? 'st' : ''}">${c} ${dp.AA[a]}</span>`; }).join('<br>')}</div>`).join('')}</div>`;
        $('dp-body').innerHTML = `<div class="split"><div><div class="dp-seq">${line('mRNA 5′→3′', m, i => { const k = Math.floor((i - T.start) / 3); return T.start >= 0 && i >= T.start && i < T.end ? (k === step - 1 ? 'hit' : k < step ? 'cod' : '') : ''; })}</div>
          <p class="dp-aa" id="dp-chain">${T.start < 0 ? '<span class="bad">No AUG start codon: no protein.</span>' : T.aas.slice(0, step).map(a => dp.AA[a]).join(' – ') || 'Ribosome at the start codon…'}</p>
          <div class="row"><button class="pri" id="dp-next" ${step >= n ? 'disabled' : ''}>Next codon</button><button id="dp-all">Translate all</button><button id="dp-r0">Start again</button></div>
          <p id="dp-say">${step === 0 ? 'The ribosome binds the mRNA and moves to the first AUG. tRNAs with complementary anticodons bring amino acids.' : cur ? `Codon ${step}: ${cur} → anticodon ${dp.complement(cur.replace(/U/g, 'T')).replace(/T/g, 'U')} → ${dp.AA[dp.codon(cur)]}${dp.codon(cur) === '*' ? ': no tRNA matches; release factor ends translation.' : '. A peptide bond joins it to the chain.'}` : ''}</p>
          ${T.start >= 0 && !T.stop ? '<p class="note bad">No in-frame stop codon before the end of the sequence.</p>' : ''}</div><div class="panel">${codeTable}<p class="note">Start: AUG (Met). Stops: UAA, UAG, UGA. The code is degenerate: most amino acids have more than one codon.</p></div></div>`;
        $('dp-next').onclick = () => { step++; tlTab(); }; $('dp-all').onclick = () => { step = n; tlTab(); }; $('dp-r0').onclick = () => { step = 0; tlTab(); };
      };
      let M = { kind: 'sub', pos: 8, base: 'G', n: 1 };
      const mutTab = () => {
        const L = seq.length; M.pos = Math.min(M.pos, L - 1);
        const E = dp.effect(seq, M.kind, M.pos, M.base, M.n), m1 = E.mut;
        const diff = (a, b) => i => a[i] !== b[i] ? 'hit' : '';
        $('dp-body').innerHTML = `<div class="chips seg" id="dp-pre" role="group" aria-label="Examples">${PRESETS.map((p, i) => `<button class="chip" data-v="${i}" aria-pressed="false">${p[0]}</button>`).join('')}</div>
          <div class="row"><label>Type <select id="dp-k"><option value="sub">Substitution</option><option value="ins">Insertion</option><option value="del">Deletion</option></select></label>
          <label>Base number <input type="number" id="dp-pos" min="1" max="${L}" value="${M.pos + 1}" style="width:5em;font-size:18px;min-height:44px"></label>
          <label>${M.kind === 'del' ? 'How many' : 'New base'} ${M.kind === 'del' ? `<input type="number" id="dp-n" min="1" max="6" value="${M.n}" style="width:4em;font-size:18px;min-height:44px">` : `<select id="dp-b">${'ATCG'.split('').map(b => `<option ${b === M.base ? 'selected' : ''}>${b}</option>`).join('')}</select>`}</label>
          ${M.kind === 'ins' ? `<label>How many <input type="number" id="dp-n" min="1" max="6" value="${M.n}" style="width:4em;font-size:18px;min-height:44px"></label>` : ''}</div>
          <div class="dp-seq">${line('Original DNA', seq, i => i === M.pos ? 'hit' : '')}${line('Mutated DNA', m1, M.kind === 'sub' ? diff(seq, m1) : i => i >= M.pos && i < M.pos + (M.kind === 'ins' ? M.n : 0) ? 'hit' : '')}</div>
          <div class="card"><p class="big">${E.type[0].toUpperCase() + E.type.slice(1)}</p><p>${E.why}</p>
          <table><tr><th>Before</th><td class="dp-aa">${dp.protein(E.before) || '—'}</td></tr><tr><th>After</th><td class="dp-aa">${dp.protein(E.after) || '—'}</td></tr></table></div>`;
        $('dp-k').value = M.kind;
        $('dp-k').onchange = e => { M.kind = e.target.value; M.n = 1; mutTab(); };
        $('dp-pos').onchange = e => { M.pos = Math.max(0, Math.min(L - 1, (+e.target.value || 1) - 1)); mutTab(); };
        if ($('dp-b')) $('dp-b').onchange = e => { M.base = e.target.value; mutTab(); };
        if ($('dp-n')) $('dp-n').onchange = e => { M.n = Math.max(1, Math.min(6, +e.target.value || 1)); mutTab(); };
        $('dp-pre').querySelectorAll('button').forEach(b => b.onclick = () => { const p = PRESETS[+b.dataset.v]; seq = START; $('dp-in').value = START; M = { kind: p[1], pos: p[2], base: p[3], n: p[4] || 1 }; mutTab(); });
      };

      const tabs = { rep: repTab, tx: txTab, tl: tlTab, mut: mutTab };
      const go = k => { tab = k; $('dp-tabs').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); tabs[k](); };
      $('dp-tabs').querySelectorAll('button').forEach(b => b.onclick = () => go(b.dataset.k));
      $('dp-in').oninput = () => {
        const s = dp.clean($('dp-in').value);
        if (!dp.valid(s)) { $('dp-err').textContent = 'Use only the DNA bases A, T, C and G.'; return; }
        if (s.length > 60) { $('dp-err').textContent = 'Keep it to 60 bases so it fits on screen.'; return; }
        $('dp-err').textContent = ''; seq = s; step = 0; go(tab);
      };
      $('dp-reset').onclick = () => { $('dp-in').value = seq = START; $('dp-err').textContent = ''; step = 0; go(tab); };
      go('tx');
    }
  };
  // Printable worksheet questions (worksheet.js): the challenge above as plain text.
  TT.qmakers.dnaprotein = { make: lv => { const key = (a, w) => String(typeof a === 'number' && !Number.isInteger(a) ? +a.toPrecision(6) : a) + (w && w.length <= 200 ? ' — ' + w : ''); const Q = TT.dp.makeQ(lv); return Q.choices ? { q: Q.text, a: String(Q.show ?? Q.ans), choices: Q.choices.map(String) } : { q: Q.text, a: key(Q.show ?? Q.ans, Q.work) }; } };
})(globalThis.TT = globalThis.TT || {});
