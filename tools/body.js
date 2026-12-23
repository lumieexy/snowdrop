(TT => {
  // Organ data: [name, function, other accepted names]. Words from both the primary and the secondary syllabus are accepted.
  TT.BY_ORGANS = {
    mouth: ['Mouth', 'Teeth cut and grind food into smaller pieces (physical digestion). Saliva moistens the food, and its salivary amylase starts digesting starch into maltose.', ['buccal cavity']],
    oesophagus: ['Oesophagus', 'A muscular tube from the mouth to the stomach. Waves of muscle contraction (peristalsis) push the food down. No digestion happens here.', ['gullet', 'esophagus', 'food pipe', 'foodpipe']],
    stomach: ['Stomach', 'A muscular bag that churns food with gastric juice. Its hydrochloric acid kills most germs and gives the acidic pH that protease (pepsin) needs to start digesting proteins.', []],
    liver: ['Liver', 'Makes bile, which is stored in the gall bladder. Food does NOT pass through the liver. It also stores glycogen and breaks down excess amino acids and alcohol.', []],
    gallbladder: ['Gall bladder', 'Stores bile from the liver and releases it into the small intestine. Bile emulsifies fats into tiny droplets, giving lipase a larger surface area to work on.', ['gallbladder']],
    pancreas: ['Pancreas', 'Makes pancreatic juice containing amylase, protease and lipase, which flows into the small intestine. Food does NOT pass through it. It also makes the hormones insulin and glucagon.', []],
    smallint: ['Small intestine', 'Digestion is completed here: starch to glucose, proteins to amino acids, fats to fatty acids and glycerol. These small, soluble molecules are absorbed into the blood through millions of finger-like villi, which give a huge surface area.', ['small intestines', 'ileum', 'duodenum', 'small bowel']],
    largeint: ['Large intestine', 'Absorbs most of the remaining water and mineral salts from the undigested food, which forms solid faeces.', ['large intestines', 'colon', 'large bowel']],
    rectum: ['Rectum', 'Stores faeces until they are passed out.', []],
    anus: ['Anus', 'A ring of muscle through which faeces leave the body (egestion).', []],
    heart: ['Heart', 'A muscular pump. Its right side pumps deoxygenated blood to the lungs; its left side pumps oxygenated blood to the rest of the body.', []],
    ra: ['Right atrium', 'Receives deoxygenated blood from the body through the vena cava, then pushes it into the right ventricle.', ['right auricle']],
    rv: ['Right ventricle', 'Pumps deoxygenated blood to the lungs through the pulmonary artery. Its wall is thinner than the left ventricle\'s because the lungs are close by.', []],
    la: ['Left atrium', 'Receives oxygenated blood from the lungs through the pulmonary veins, then pushes it into the left ventricle.', ['left auricle']],
    lv: ['Left ventricle', 'Pumps oxygenated blood out through the aorta to the whole body. It has the thickest, most muscular wall because it pumps blood at high pressure over a long distance.', []],
    septum: ['Septum', 'The muscular wall between the left and right sides of the heart. It stops oxygenated and deoxygenated blood from mixing.', []],
    tricuspid: ['Tricuspid valve', 'Between the right atrium and right ventricle. It closes when the ventricle contracts, so blood cannot flow back into the atrium.', ['atrioventricular valve', 'valve']],
    bicuspid: ['Bicuspid valve', 'Also called the mitral valve. Between the left atrium and left ventricle; it stops blood flowing back into the atrium when the ventricle contracts.', ['mitral valve', 'atrioventricular valve', 'valve']],
    semilunar: ['Semilunar valves', 'At the bases of the aorta and the pulmonary artery. They stop blood flowing back into the ventricles when the ventricles relax.', ['semilunar valve', 'valve']],
    aorta: ['Aorta', 'The largest artery. It carries oxygenated blood at high pressure from the left ventricle to all parts of the body.', []],
    venacava: ['Vena cava', 'The largest vein. It brings deoxygenated blood from the body back to the right atrium.', ['venae cavae', 'vena cavae']],
    pulmart: ['Pulmonary artery', 'Carries deoxygenated blood from the right ventricle to the lungs. It is the only artery that carries deoxygenated blood.', ['pulmonary arteries']],
    pulmvein: ['Pulmonary vein', 'Carries oxygenated blood from the lungs to the left atrium. It is the only vein that carries oxygenated blood.', ['pulmonary veins']],
    arteries: ['Arteries', 'Carry blood away from the heart. Thick, muscular, elastic walls withstand the high pressure.', ['artery', 'blood vessel', 'blood vessels']],
    veins: ['Veins', 'Carry blood back to the heart. Thinner walls, a wide lumen, and valves that stop the low-pressure blood flowing backwards.', ['vein', 'blood vessel', 'blood vessels']],
    capillaries: ['Capillaries', 'Tiny vessels with walls one cell thick, linking arteries to veins. Oxygen and digested food diffuse out to the cells; carbon dioxide and wastes diffuse in.', ['capillary', 'capillary bed']],
    nose: ['Nasal cavity', 'Air enters through the nostrils. Hairs and mucus trap dust and germs, and the air is warmed and moistened.', ['nose', 'nostrils', 'nasal passage']],
    trachea: ['Trachea', 'The windpipe. C-shaped rings of cartilage keep it open. Mucus traps dust and germs, and cilia sweep them up, away from the lungs.', ['windpipe', 'wind pipe']],
    bronchi: ['Bronchi', 'The trachea divides into two branches, one leading into each lung.', ['bronchus']],
    bronchioles: ['Bronchioles', 'Smaller and smaller branching tubes inside the lungs. Each ends in a cluster of alveoli.', ['bronchiole']],
    lungs: ['Lungs', 'Spongy organs where gas exchange happens: oxygen diffuses into the blood and carbon dioxide diffuses out of it.', ['lung']],
    alveoli: ['Alveoli', 'Tiny air sacs. Walls one cell thick, a moist lining, a huge total surface area and a dense network of capillaries make the diffusion of oxygen into the blood, and carbon dioxide out of it, fast.', ['alveolus', 'air sacs', 'air sac']],
    diaphragm: ['Diaphragm', 'A dome-shaped sheet of muscle under the lungs. Breathing in: it contracts and flattens. Breathing out: it relaxes and domes upwards again.', []],
    ribs: ['Ribs and intercostal muscles', 'Breathing in: the external intercostal muscles contract and pull the ribs upwards and outwards, so the chest volume increases. Breathing out: they relax and the ribs move down and in.', ['ribs', 'rib cage', 'ribcage', 'intercostal muscles', 'intercostals']]
  };
  TT.byOrgan = id => { const o = TT.BY_ORGANS[id]; return o ? { id, name: o[0], fn: o[1], alts: o[2] } : null; };
  // Case, spaces, punctuation, "the" and a final plural s are ignored: "the Gall-bladder", "LUNG" and "windpipe" all count.
  const norm = s => String(s).toLowerCase().replace(/\b(the|a|an)\b/g, '').replace(/[^a-z]/g, '').replace(/s$/, '');
  TT.byCheck = (id, text) => { const o = TT.byOrgan(id), t = norm(text); return !!o && !!t && [o.name, ...o.alts].some(n => norm(n) === t); };

  // Challenge questions: {text, id, glow}. Easy/Medium: name the glowing organ (Medium is the original question).
  // Hard: no glow; a pathway gap or an exam-style question whose answer is one organ, checked with TT.byCheck.
  const PATHS = [
    ['Food passes', ['mouth', 'oesophagus', 'stomach', 'smallint', 'largeint', 'rectum', 'anus']],
    ['Blood flows', ['venacava', 'ra', 'rv', 'pulmart', 'lungs', 'pulmvein', 'la', 'lv', 'aorta']],
    ['Air passes', ['trachea', 'bronchi', 'bronchioles', 'alveoli']]
  ];
  const BY_HARD = {
    lv: 'Which chamber of the heart has the thickest, most muscular wall?',
    liver: 'Which organ breaks down excess amino acids (deamination) and makes bile?',
    gallbladder: 'Where is bile stored before it is released into the small intestine?',
    pancreas: 'Which organ makes a juice containing amylase, protease and lipase and releases it into the small intestine?',
    stomach: 'In which organ is protein digested in acidic conditions, with hydrochloric acid that also kills bacteria?',
    smallint: 'Where are most digested food molecules absorbed into the blood, through villi?',
    largeint: 'Where is most of the remaining water absorbed from undigested food?',
    bicuspid: 'Which valve stops blood flowing back from the left ventricle into the left atrium?',
    tricuspid: 'Which valve stops blood flowing back from the right ventricle into the right atrium?',
    semilunar: 'Which valves, at the bases of the aorta and the pulmonary artery, stop blood flowing back into the ventricles?',
    pulmart: 'Which blood vessel is the only artery that carries deoxygenated blood?',
    pulmvein: 'Which blood vessel is the only vein that carries oxygenated blood?',
    aorta: 'A clot blocks the large artery that leaves the left ventricle. Name the blocked vessel.',
    venacava: 'Which large vein brings deoxygenated blood from the body back into the right atrium?',
    septum: 'Which wall of muscle stops oxygenated and deoxygenated blood mixing inside the heart?',
    capillaries: 'Which blood vessels have walls only one cell thick, so substances diffuse between the blood and the tissues?',
    veins: 'Which type of blood vessel carries blood at low pressure and has valves to stop it flowing backwards?',
    arteries: 'Which type of blood vessel has thick, elastic, muscular walls to withstand high pressure?',
    diaphragm: 'Which dome-shaped sheet of muscle contracts and flattens when you breathe in?',
    alveoli: 'Name the tiny structures in the lungs where oxygen diffuses into the blood.',
    trachea: 'Which tube is held open by C-shaped rings of cartilage and lined with cilia that sweep mucus away from the lungs?'
  };
  TT.byMakeQ = (lv = 2, parts = Object.keys(TT.BY_ORGANS), prev = null, rng = Math.random) => {
    const pick = a => a[Math.floor(rng() * a.length)];
    if (lv === 3) {
      if (rng() < 0.4) {
        const [verb, path] = pick(PATHS), i = 1 + Math.floor(rng() * (path.length - 2)), n = j => TT.BY_ORGANS[path[j]][0].toLowerCase();
        if (path[i] !== prev) return { text: `${verb}: ${n(i - 1)} → ? → ${n(i + 1)}. Type the name of the missing part.`, id: path[i], glow: false };
      }
      const id = pick(Object.keys(BY_HARD).filter(k => k !== prev));
      return { text: BY_HARD[id] + ' Type its name.', id, glow: false };
    }
    const id = pick(parts.filter(p => p !== prev)), name = TT.BY_ORGANS[id][0], w = name.split(' ').length;
    const text = 'One organ is glowing orange (labels are hidden). Type its name.';
    return { text: lv === 1 ? `${text} Hint: it starts with “${name[0]}” and is ${w} word${w > 1 ? 's' : ''}, ${name.replace(/ /g, '').length} letters long.` : text, id, glow: true };
  };

  // Body outline: the left half as cubic segments, mirrored for the right half.
  const START = [186, 86], SEGS = [[186, 112, 178, 124, 156, 130], [130, 134, 110, 140, 103, 160], [97, 176, 96, 200, 94, 228], [92, 258, 88, 290, 84, 320], [80, 350, 76, 380, 74, 404], [72, 416, 70, 430, 76, 438], [82, 446, 92, 444, 94, 432], [96, 420, 96, 410, 98, 400], [102, 370, 108, 340, 114, 312], [118, 280, 120, 250, 124, 212], [128, 240, 136, 280, 138, 318], [138, 340, 128, 365, 130, 392], [132, 430, 140, 480, 146, 520], [150, 550, 150, 570, 150, 582], [148, 590, 150, 598, 160, 598], [176, 598, 186, 596, 186, 588], [186, 560, 190, 520, 192, 480], [194, 450, 196, 420, 200, 402]];
  const outline = () => {
    let d = `M${START}`; SEGS.forEach(s => { d += ` C${s.join(' ')}`; });
    for (let k = SEGS.length; k >= 1; k--) { const s = SEGS[k - 1], p = k > 1 ? SEGS[k - 2].slice(4) : START; d += ` C${400 - s[2]} ${s[3]} ${400 - s[0]} ${s[1]} ${400 - p[0]} ${p[1]}`; }
    return d + 'Z';
  };
  const lab = (o, t, x, y, tx, ty) => { const L = tx < 200; return `<g class="by-lab" data-o="${o}"><line x1="${x}" y1="${y}" x2="${tx + (L ? 4 : -4)}" y2="${ty}"/><circle cx="${x}" cy="${y}" r="2.4"/><text x="${tx}" y="${ty + 4}" text-anchor="${L ? 'end' : 'start'}">${t}</text></g>`; };
  // Bronchiole tree, deterministic so it looks the same every time.
  const tree = (x, y, a, len, d, out) => {
    const x2 = +(x + Math.cos(a) * len).toFixed(1), y2 = +(y + Math.sin(a) * len).toFixed(1);
    out.p.push(`M${x.toFixed(1)} ${y.toFixed(1)} L${x2} ${y2}`);
    if (d === 0) { out.t.push([x2, y2]); return; }
    tree(x2, y2, a - 0.42 - d * 0.03, len * 0.74, d - 1, out); tree(x2, y2, a + 0.4 + d * 0.02, len * 0.7, d - 1, out);
  };

  // Food's journey: each stage path starts where the last one ends.
  const FOOD = [
    ['mouth', 'M200 80 L200 92', 1.2, 'Mouth: teeth chew the food into small pieces and saliva starts digesting starch. The tongue rolls it into a ball (bolus) and swallows it.'],
    ['oesophagus', 'M200 92 C200 140 203 200 214 242', 2, 'Oesophagus: muscles squeeze behind the bolus in waves (peristalsis), pushing it down to the stomach in a few seconds.'],
    ['stomach', 'M214 242 C230 250 244 258 236 270 C228 282 210 284 198 296', 3.6, 'Stomach: the food is churned with acid and protease for a few hours, until it becomes a thick liquid (chyme).'],
    ['smallint', 'M198 296 C186 304 186 314 196 318 C214 322 236 316 238 326 C240 336 172 330 168 340 C164 350 236 344 234 354 C232 364 176 356 172 366 C170 372 162 374 158 372', 4.2, 'Small intestine: bile and pancreatic juice arrive. Digestion is completed and the small, soluble food molecules are absorbed into the blood through the villi. The food ball shrinks!'],
    ['largeint', 'M158 372 L154 312 Q154 304 162 304 L240 304 Q248 304 248 312 L248 362 Q248 382 226 386', 3.4, 'Large intestine: water and mineral salts are absorbed from what is left, forming faeces.'],
    ['rectum', 'M226 386 Q204 388 200 396 L200 402', 1.4, 'Rectum and anus: faeces are stored in the rectum, then pass out through the anus (egestion).']
  ];

  // Heart pressures (its own tab in body). One beat, a simple model, pressures in kPa. Each curve is joined through the points
  // below (phase 0 to 1 of the beat), with eased joins. Valve states come only from the pressures, never from a separate rule.
  const HP = {
    Left: { atr: [[0, 0.9], [0.10, 1.5], [0.20, 0.9], [0.35, 0.7], [0.60, 0.5], [0.80, 0.6], [1, 0.9]],
      ven: [[0, 0.4], [0.12, 0.3], [0.144, 1.26], [0.22, 7.0], [0.29, 10.62], [0.33, 16], [0.38, 12.2], [0.46, 3.2], [0.52, 1.04], [0.55, 0.46], [0.62, 0.4], [1, 0.4]],
      art: [[0, 11.2], [0.29, 10.6], [0.33, 15.77], [0.40, 14], [0.60, 12], [0.90, 10.8], [1, 11.2]],
      av: 'bicuspid', sv: 'semilunar', vessel: 'aorta', max: 18 },
    Right: { atr: [[0, 0.4], [0.10, 0.6], [0.20, 0.4], [0.35, 0.35], [0.60, 0.3], [0.80, 0.35], [1, 0.4]],
      ven: [[0, 0.1], [0.12, 0.1], [0.141, 0.52], [0.2, 1.56], [0.26, 2.4], [0.33, 3.3], [0.40, 1.71], [0.46, 0.7], [0.52, 0.308], [0.62, 0.1], [1, 0.1]],
      art: [[0, 1.4], [0.183, 1.28], [0.26, 2.0], [0.33, 2.9], [0.38, 2.3], [0.60, 1.7], [0.90, 1.4], [1, 1.4]],
      av: 'tricuspid', sv: 'semilunar', vessel: 'pulmonary artery', max: 4 },
  };
  const hpEase = (pts, p) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [t0, v0] = pts[i], [t1, v1] = pts[i + 1];
      if (p <= t1) { const k = Math.min(1, Math.max(0, (p - t0) / (t1 - t0))); return v0 + (v1 - v0) * (1 - Math.cos(Math.PI * k)) / 2; }
    }
    return pts[pts.length - 1][1];
  };
  // Monotone cubic (Fritsch-Carlson): passes through the knots with no overshoot, a rounded top at each peak and no flat shoulders.
  const hpSmooth = (pts, p) => {
    const n = pts.length, h = [], d = [], m = [];
    for (let i = 0; i < n - 1; i++) { h.push(pts[i + 1][0] - pts[i][0]); d.push((pts[i + 1][1] - pts[i][1]) / h[i]); }
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) {
      if (d[i - 1] * d[i] <= 0) m[i] = 0;
      else { const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1]; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); }
    }
    if (p <= pts[0][0]) return pts[0][1];
    for (let i = 0; i < n - 1; i++) {
      const [t0, y0] = pts[i], [t1, y1] = pts[i + 1];
      if (p <= t1) {
        const s = (p - t0) / h[i], s2 = s * s, s3 = s2 * s;
        return (2 * s3 - 3 * s2 + 1) * y0 + (s3 - 2 * s2 + s) * h[i] * m[i] + (-2 * s3 + 3 * s2) * y1 + (s3 - s2) * h[i] * m[i + 1];
      }
    }
    return pts[n - 1][1];
  };
  // Pressures (kPa) at phase p of one beat. The atrium keeps its easing; the ventricle and aorta use the smooth curve.
  TT.hpAt = (side, p) => { const H = HP[side]; return { atr: hpEase(H.atr, p), ven: hpSmooth(H.ven, p), art: hpSmooth(H.art, p) }; };
  // AV = atrium valve, open when the atrium is higher than the ventricle. SV = artery valve, open when the ventricle is higher than the artery.
  TT.hpValves = (side, p) => { const v = TT.hpAt(side, p); return { av: v.atr > v.ven, sv: v.ven > v.art }; };
  // The valve changes in one beat, found from the curves in steps of 0.1 %.
  TT.hpEvents = side => {
    const out = []; let prev = TT.hpValves(side, 0);
    for (let i = 1; i <= 1000; i++) {
      const p = i / 1000, cur = TT.hpValves(side, p);
      if (cur.av !== prev.av) out.push({ p, what: cur.av ? 'AV opens' : 'AV shuts' });
      if (cur.sv !== prev.sv) out.push({ p, what: cur.sv ? 'SV opens' : 'SV shuts' });
      prev = cur;
    }
    return out;
  };
  const HP_HTML = `<div class="split">
        <div style="order:2"><svg id="hp-g" style="width:100%;max-width:620px;height:auto;display:block" viewBox="0 -16 560 346" role="img" aria-label="Pressure against time for one heartbeat, with three lines: atrium, ventricle and artery"></svg>
          <svg id="hp-h" style="width:100%;max-width:300px;height:auto;display:block;margin-top:8px" viewBox="0 0 410 200" role="img" aria-label="A simple heart: the atrium, the ventricle and the artery, with each valve open or shut"></svg>
          <p class="note">Simple model. Pressures are in kPa. Each valve opens only when the pressure behind it is higher.</p></div>
        <div class="panel">
          <div class="chips" role="group" aria-label="Moments in one beat">${['Atrium contracts', 'First valve shuts', 'Artery valve opens', 'Highest pressure', 'Artery valve shuts', 'Ventricle refills'].map(t => `<button type="button" class="chip" data-hp="${t}">${t}</button>`).join('')}</div>
          <label for="by-hp-side">Side of the heart</label><select id="by-hp-side"><option value="Left">Left</option><option value="Right">Right</option></select>
          <label for="by-hp-t">Time in the beat (% of one beat)</label><div class="row"><input type="range" id="by-hp-t" min="0" max="100" step="1" value="0"><span data-num id="by-hp-tv"></span></div>
          <label for="by-hp-rate">Heart rate (beats a minute)</label><div class="row"><input type="range" id="by-hp-rate" min="40" max="180" step="5" value="75"><span data-num id="by-hp-rv"></span></div>
          <label for="by-hp-sv">Blood pumped at each beat (cm³)</label><div class="row"><input type="range" id="by-hp-sv" min="40" max="140" step="1" value="70"><span data-num id="by-hp-sv2"></span></div>
          <p class="big" id="by-hp-now" aria-live="polite" style="font-size:clamp(18px,2.2vw,24px);line-height:1.25"></p>
          <ul class="facts" id="by-hp-f"></ul>
        </div>
      </div>`;
  TT.hpMount = root => {
    const q = id => root.querySelector('#' + id);
    const side = q('by-hp-side'), tt = q('by-hp-t'), rate = q('by-hp-rate'), sv = q('by-hp-sv'), G = q('hp-g'), H = q('hp-h');
    const X = p => 50 + p * 490, Yv = (v, m) => 260 - v / m * 240;
    const tBtn = name => {
      const S = side.value, ev = TT.hpEvents(S), top = key => { let b = 0; for (let i = 0; i <= 100; i++) if (TT.hpAt(S, i / 100)[key] > TT.hpAt(S, b / 100)[key]) b = i; return b; };
      const f = w => ceilPct(ev.find(e => e.what === w).p);
      return { 'Atrium contracts': top('atr'), 'First valve shuts': f('AV shuts'), 'Artery valve opens': f('SV opens'), 'Highest pressure': top('ven'), 'Artery valve shuts': f('SV shuts'), 'Ventricle refills': f('AV opens') }[name];
    };
    const ceilPct = p => Math.ceil(p * 100 - 1e-9);
    const draw = () => {
      const S = side.value, M = HP[S], t = +tt.value, p = t / 100, rt = +rate.value, vol = +sv.value, now = TT.hpAt(S, p), vs = TT.hpValves(S, p);
      q('by-hp-tv').textContent = t + ' %'; q('by-hp-rv').textContent = rt; q('by-hp-sv2').textContent = vol + ' cm³';
      // graph
      const line = (k, col, name) => { let d = ''; for (let i = 0; i <= 100; i++) { const pp = i / 100; d += (i ? 'L' : 'M') + X(pp).toFixed(1) + ' ' + Yv((k === 'atr' ? hpEase : hpSmooth)(M[k], pp), M.max).toFixed(1); } return `<path d="${d}" fill="none" stroke="${col}" stroke-width="3"/>`; };
      let g = `<rect x="50" y="20" width="490" height="240" fill="none" stroke="#8c96ad"/>`;
      g += `<text x="46" y="24" text-anchor="end">${M.max}</text><text x="46" y="264" text-anchor="end">0</text><text x="50" y="312">Start of beat</text><text x="540" y="312" text-anchor="end">End of beat</text><text x="295" y="282" text-anchor="middle">Time in one beat (% of the beat)</text>`;
      g += line('atr', '#3653d4') + line('ven', '#d6336c') + line('art', '#5f3dc4');
      g += `<text x="56" y="6" fill="#3653d4">Atrium</text><text x="128" y="6" fill="#d6336c">Ventricle</text><text x="250" y="6" fill="#5f3dc4">${M.vessel[0].toUpperCase() + M.vessel.slice(1)}</text>`;
      g += `<line x1="${X(p)}" y1="20" x2="${X(p)}" y2="260" stroke="#16181f" stroke-dasharray="4 4"/>`;
      [['atr', '#3653d4'], ['ven', '#d6336c'], ['art', '#5f3dc4']].forEach(([k, c]) => g += `<circle cx="${X(p)}" cy="${Yv(now[k], M.max)}" r="5" fill="${c}"/>`);
      G.innerHTML = g;
      // heart
      const bar = (y, open, label) => `<rect x="62" y="${y}" width="96" height="10" rx="4" fill="${open ? '#0b7a4b' : '#16181f'}"/><text x="170" y="${y + 9}" font-size="12">${label}: ${open ? 'open' : 'shut'}</text>`;
      const av = vs.av ? 'open' : 'shut', sv2 = vs.sv ? 'open' : 'shut';
      H.innerHTML = `<rect x="70" y="12" width="110" height="44" rx="10" fill="#f6d7d9" stroke="#8c2d3c"/><text x="125" y="38" text-anchor="middle">Atrium</text>`
        + `<text x="125" y="68" text-anchor="middle" font-size="12">${M.av} valve: ${av}</text><rect x="70" y="74" width="110" height="8" rx="3" fill="${vs.av ? '#0b7a4b' : '#16181f'}"/>`
        + `<rect x="70" y="92" width="110" height="60" rx="10" fill="#f0b8c0" stroke="#8c2d3c"/><text x="125" y="128" text-anchor="middle">Ventricle</text>`
        + `<text x="240" y="70" font-size="11">${M.sv} valve:</text><text x="240" y="100" font-size="11">${sv2}</text><rect x="180" y="106" width="70" height="8" rx="3" fill="${vs.sv ? '#0b7a4b' : '#16181f'}"/>`
        + `<rect x="182" y="120" width="68" height="10" rx="4" fill="#5f3dc4"/><text x="250" y="145" text-anchor="end" font-size="11">${M.vessel}</text>`;
      // readouts
      const sec = 60 / rt;
      q('by-hp-now').textContent = `Atrium ${now.atr.toFixed(1)} kPa · Ventricle ${now.ven.toFixed(1)} kPa · ${M.vessel[0].toUpperCase() + M.vessel.slice(1)} ${now.art.toFixed(1)} kPa`;
      const facts = [];
      facts.push(`${M.av[0].toUpperCase() + M.av.slice(1)} valve (atrium to ventricle): ${vs.av ? 'open' : 'shut'}. ${M.sv[0].toUpperCase() + M.sv.slice(1)} valve (ventricle to ${M.vessel}): ${vs.sv ? 'open' : 'shut'}.`);
      if (!vs.av && !vs.sv) facts.push('Both valves are shut: the muscle squeezes and the pressure changes, but no blood moves.');
      facts.push(`One beat takes 60 ÷ <span data-num>${rt}</span> = <span data-num>${sec.toFixed(2)}</span> s.`);
      facts.push(`Blood each minute = <span data-num>${rt} × ${vol} = ${rt * vol}</span> cm³ = <span data-num>${String(+(rt * vol / 1000).toFixed(3))}</span> dm³ (1000 cm³ = 1 dm³).`);
      q('by-hp-f').innerHTML = facts.map(x => `<li>${x}</li>`).join('');
    };
    side.onchange = draw;
    [tt, rate, sv].forEach(s => s.addEventListener('input', draw));
    root.querySelectorAll('[data-hp]').forEach(b => b.onclick = () => { tt.value = String(tBtn(b.dataset.hp)); draw(); });
    draw();
  };

  TT.tools.body = {
    name: 'Human body systems', subject: 'Biology', level: 'P5–Sec 4',
    blurb: 'Switch between the digestive, circulatory and respiratory systems: watch food move, blood flow through the heart and the lungs breathe, click any organ, and label organs in a challenge.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const s = { layer: 'dig', sel: 'stomach', labels: true, playing: !still, t: 0, target: null };
      el.classList.add('by-root');
      const bronch = { p: [], t: [] };
      tree(178, 166, 2.05, 22, 4, bronch); tree(222, 166, 1.09, 22, 4, bronch);
      const ribs = [150, 168, 186, 204].map(y => `<path d="M200 ${y} C182 ${y - 7} 152 ${y - 4} 138 ${y + 14}"/><path d="M200 ${y} C218 ${y - 7} 248 ${y - 4} 262 ${y + 14}"/>`).join('');
      const lungR = 'M196 146 C190 136 176 132 164 140 C148 152 140 184 140 212 C140 224 150 230 164 228 C178 226 190 224 196 222 Z';
      const lungL = 'M204 146 C210 136 224 132 236 140 C252 152 260 184 260 212 C260 224 250 230 236 228 C224 226 214 224 210 220 C214 208 214 198 207 192 C204 178 204 162 204 146 Z';
      const ART = ['M214 172 C214 140 212 110 210 74', 'M226 160 C256 150 288 166 294 214 C300 270 304 340 310 410', 'M210 168 C170 150 116 166 106 214 C100 270 96 340 90 410', 'M222 380 C230 430 236 500 234 575', 'M222 380 C200 400 168 470 166 575', 'M226 300 C216 312 208 322 203 332'];
      const VEIN = ['M190 74 C190 90 191 100 192 110', 'M318 410 C312 340 306 270 300 214 C294 172 252 162 206 180', 'M82 410 C88 340 94 270 98 214 C106 168 150 160 196 178', 'M176 575 C174 500 190 430 197 384', 'M226 575 C228 500 208 430 201 384', 'M206 338 C204 350 200 362 198 372'];
      const vessel = (d, c, o) => `<g data-o="${o}"><path d="${d}" style="fill:none;stroke:${c};stroke-width:4.5;stroke-linecap:round"/><path class="by-flow" d="${d}"/></g>`;
      const capil = (x, y) => `<g data-o="capillaries" transform="translate(${x},${y})"><circle r="7.5" style="fill:#b46cc0;opacity:.35"/><path d="M-6 -2 q3 -5 6 0 t6 0 M-6 3 q3 -5 6 0 t6 0" style="fill:none;stroke:#8e3fa0;stroke-width:1.2"/></g>`;
      const heartSmall = 'M206 206 C186 196 184 176 195 173 C201 172 205 177 206 182 C207 177 212 171 219 173 C229 177 227 196 206 206Z';

      el.innerHTML = `<style>
        .by-root [hidden]{display:none!important}
        .by-svg{width:100%;height:auto;display:block;background:#fff;border:1px solid var(--line);border-radius:16px;touch-action:manipulation}
        .by-svg [data-o]{cursor:pointer}
        .by-svg [data-o]:hover{filter:brightness(1.08)}
        .by-svg .by-sel{filter:drop-shadow(0 0 2px #e4002b) drop-shadow(0 0 5px rgba(228,0,43,.55))}
        .by-svg .by-tgt{filter:drop-shadow(0 0 3px #f57c00) drop-shadow(0 0 7px #f57c00);animation:by-pulse 1.1s ease-in-out infinite}
        .by-svg .by-on{filter:drop-shadow(0 0 4px rgba(255,193,7,.95))}
        @keyframes by-pulse{50%{opacity:.5}}
        .by-lab text{font:700 12.5px Nunito,system-ui,sans-serif;fill:#1f2633}
        .by-lab line{stroke:#8a94a6;stroke-width:1}.by-lab circle{fill:#4b5567}
        .by-root.by-nolab .by-lab{display:none}
        .by-lab .by-t,.by-t{font:700 11px Nunito,system-ui,sans-serif;fill:#fff;text-anchor:middle;pointer-events:none}
        .by-d{font:600 11.5px Nunito,system-ui,sans-serif;fill:#1f2633}
        .by-flow{fill:none;stroke:rgba(255,255,255,.9);stroke-width:1.6;stroke-dasharray:3 9;stroke-linecap:round;animation:by-dash .9s linear infinite;pointer-events:none}
        @keyframes by-dash{to{stroke-dashoffset:-12}}
        .by-beat{transform-box:fill-box;transform-origin:center;animation:by-beat 1s ease-in-out infinite}
        @keyframes by-beat{0%,45%,100%{transform:scale(1)}18%{transform:scale(1.14)}}
        .by-paused .by-flow,.by-paused .by-beat{animation-play-state:paused}
        @media (prefers-reduced-motion:reduce){.by-root .by-flow,.by-root .by-beat,.by-root .by-tgt{animation:none}}
        .by-key{display:inline-block;width:14px;height:14px;border-radius:50%;vertical-align:-2px;margin-right:4px}
        .by-root .steps li.by-now{font-weight:800;color:var(--blue)}
      </style>
      <div class="seg" role="group" aria-label="Section"><button type="button" data-tab="body" aria-pressed="true">Body systems</button><button type="button" data-tab="heart" aria-pressed="false">Heart pressures</button></div>
      <div id="by-sec-body"><div class="seg" role="group" aria-label="Body system">${[['dig', 'Digestive'], ['circ', 'Circulatory'], ['resp', 'Respiratory']].map(([k, t]) => `<button data-l="${k}">${t}</button>`).join('')}</div>
      <div class="split" style="margin-top:12px">
        <div>
          <svg id="by-svg" class="by-svg" viewBox="-60 0 520 612" role="img" aria-label="Human body. Click an organ.">
            <defs>
              <radialGradient id="by-skin" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="#fdeee4"/><stop offset=".7" stop-color="#f6d9c6"/><stop offset="1" stop-color="#ecc2a6"/></radialGradient>
              <filter id="by-sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="2.2" flood-color="#5a2d1a" flood-opacity=".22"/></filter>
              <filter id="by-shb" x="-10%" y="-5%" width="120%" height="110%"><feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#3b2a20" flood-opacity=".18"/></filter>
              <linearGradient id="by-liver" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b5524b"/><stop offset="1" stop-color="#7d2d29"/></linearGradient>
              <linearGradient id="by-stom" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4b6b0"/><stop offset="1" stop-color="#d77f7a"/></linearGradient>
              <radialGradient id="by-lung" cx="45%" cy="40%" r="70%"><stop offset="0" stop-color="#fbd3d8"/><stop offset="1" stop-color="#e9939f"/></radialGradient>
              <radialGradient id="by-hrt" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#e86a6a"/><stop offset="1" stop-color="#a3242b"/></radialGradient>
            </defs>
            <path d="${outline()}" style="fill:url(#by-skin);stroke:#c99178;stroke-width:2" filter="url(#by-shb)"/>
            <ellipse cx="200" cy="56" rx="33" ry="40" style="fill:url(#by-skin);stroke:#c99178;stroke-width:2"/>
            <path d="M178 46 q8 -5 14 0 M208 46 q8 -5 14 0" style="fill:none;stroke:#a07462;stroke-width:1.6;stroke-linecap:round"/>
            <g id="by-L-dig">
              <path d="M158 372 L154 312 Q154 304 162 304 L240 304 Q248 304 248 312 L248 362 Q248 382 226 386" data-o="largeint" style="fill:none;stroke:#c98a5f;stroke-width:15;stroke-linecap:round;stroke-linejoin:round" filter="url(#by-sh)"/>
              <path d="M158 372 L154 312 Q154 304 162 304 L240 304 Q248 304 248 312 L248 362" style="fill:none;stroke:#a96b44;stroke-width:13;stroke-dasharray:1.5 7;pointer-events:none"/>
              <path d="M155 374 q-5 9 1 15" data-o="largeint" style="fill:none;stroke:#c98a5f;stroke-width:4;stroke-linecap:round"/>
              <path d="M204 294 C220 287 240 290 254 285 C259 290 254 299 240 299 C226 301 214 301 204 298Z" data-o="pancreas" style="fill:#f1c27a;stroke:#b98a3c;stroke-width:1.5" filter="url(#by-sh)"/>
              <path d="M200 92 C200 140 203 200 214 242" data-o="oesophagus" style="fill:none;stroke:#d98a86;stroke-width:8;stroke-linecap:round"/>
              <path d="M200 92 C200 140 203 200 214 242" style="fill:none;stroke:#f2b9b4;stroke-width:3;stroke-linecap:round;pointer-events:none"/>
              <path d="M210 240 C228 230 258 236 258 258 C258 281 236 293 216 289 C206 287 201 291 199 297 L192 293 C194 281 204 275 216 273 C228 271 233 259 225 252 C219 248 212 250 210 246Z" data-o="stomach" style="fill:url(#by-stom);stroke:#b0605c;stroke-width:1.8" filter="url(#by-sh)"/>
              <path d="M222 258 q10 -6 20 2 M220 268 q12 -4 22 4" style="fill:none;stroke:#c9706b;stroke-width:1;opacity:.7;pointer-events:none"/>
              <g data-o="smallint" filter="url(#by-sh)">
                <path d="${FOOD[3][1]}" style="fill:none;stroke:#c56f68;stroke-width:12;stroke-linecap:round;stroke-linejoin:round"/>
                <path d="${FOOD[3][1]}" style="fill:none;stroke:#f3b3ab;stroke-width:8.5;stroke-linecap:round;stroke-linejoin:round"/>
              </g>
              <path d="M140 238 C152 226 200 226 224 236 C230 246 214 263 190 271 C170 277 147 271 141 259 C138 252 137 244 140 238Z" data-o="liver" style="fill:url(#by-liver);stroke:#64211e;stroke-width:1.5" filter="url(#by-sh)"/>
              <path d="M186 232 C184 248 186 262 192 270" style="fill:none;stroke:#64211e;stroke-width:1;opacity:.5;pointer-events:none"/>
              <ellipse cx="190" cy="273" rx="7.5" ry="5.5" data-o="gallbladder" style="fill:#6fae55;stroke:#3f7a2c;stroke-width:1.4"/>
              <path d="M226 386 Q204 388 200 396" data-o="rectum" style="fill:none;stroke:#b5774f;stroke-width:11;stroke-linecap:round"/>
              <circle cx="200" cy="401" r="4.5" data-o="anus" style="fill:#7a3b2b"/>
              <path d="M190 80 Q200 86 210 80 Q200 90 190 80Z" data-o="mouth" style="fill:#c0505a;stroke:#8a2f38;stroke-width:1"/>
              ${FOOD.map((f, i) => `<path id="by-f${i}" d="${f[1]}" style="fill:none;stroke:none"/>`).join('')}
              <circle id="by-bolus" r="6" cx="200" cy="80" style="fill:#8d5a2b;stroke:#fff;stroke-width:1.6;pointer-events:none"/>
              ${lab('mouth', 'Mouth', 196, 83, 46, 83)}${lab('oesophagus', 'Oesophagus', 201, 150, 46, 140)}${lab('liver', 'Liver', 162, 250, 46, 232)}${lab('gallbladder', 'Gall bladder', 186, 275, 46, 270)}${lab('largeint', 'Large intestine', 154, 340, 46, 330)}${lab('rectum', 'Rectum', 212, 389, 46, 384)}
              ${lab('stomach', 'Stomach', 244, 256, 354, 250)}${lab('pancreas', 'Pancreas', 246, 292, 354, 288)}${lab('smallint', 'Small intestine', 232, 342, 354, 336)}${lab('anus', 'Anus', 203, 402, 354, 408)}
            </g>
            <g id="by-L-circ">
              <path d="${lungR}" style="fill:#fbe3e6;stroke:#efb7bf;stroke-width:1;pointer-events:none"/><path d="${lungL}" style="fill:#fbe3e6;stroke:#efb7bf;stroke-width:1;pointer-events:none"/>
              ${ART.map(d => vessel(d, '#d83a3a', 'arteries')).join('')}${VEIN.map(d => vessel(d, '#3a64c8', 'veins')).join('')}
              ${vessel('M196 380 C198 300 198 240 200 200', '#2f56b8', 'venacava').replace('4.5', '7')}${vessel('M192 110 C192 150 194 168 198 184', '#2f56b8', 'venacava').replace('4.5', '7')}
              ${vessel('M212 178 C214 160 224 154 228 166 C230 200 228 300 222 380', '#c62828', 'aorta').replace('4.5', '7')}
              ${vessel('M204 186 C190 176 176 174 162 180', '#3a64c8', 'pulmart')}${vessel('M208 184 C222 172 234 172 244 178', '#3a64c8', 'pulmart')}
              ${vessel('M162 190 C176 196 190 198 202 196', '#d83a3a', 'pulmvein')}${vessel('M244 190 C232 196 220 198 210 196', '#d83a3a', 'pulmvein')}
              ${[[200, 70], [88, 414], [312, 414], [170, 578], [230, 578], [204, 336], [158, 185], [246, 185]].map(p => capil(...p)).join('')}
              <path class="by-beat" d="${heartSmall}" data-o="heart" style="fill:url(#by-hrt);stroke:#7a1a1f;stroke-width:1.5" filter="url(#by-sh)"/>
              ${lab('heart', 'Heart', 214, 192, 354, 196)}${lab('aorta', 'Aorta', 229, 250, 354, 240)}${lab('veins', 'Vein (blue)', 307, 330, 354, 350)}${lab('capillaries', 'Capillaries', 236, 580, 354, 560)}${lab('pulmvein', 'Pulmonary vein', 240, 192, 354, 150)}
              ${lab('pulmart', 'Pulmonary artery', 170, 177, 46, 160)}${lab('venacava', 'Vena cava', 197, 300, 46, 290)}${lab('arteries', 'Artery (red)', 97, 330, 46, 350)}
            </g>
            <g id="by-L-resp">
              <g id="by-ribs" data-o="ribs" style="fill:none;stroke:#d9c7b0;stroke-width:4;stroke-linecap:round">${ribs}</g>
              <path d="M188 46 C186 58 192 66 200 70 C208 66 214 58 212 46 C206 42 194 42 188 46Z" data-o="nose" style="fill:#f2b8b8;stroke:#c27777;stroke-width:1.2"/>
              <path d="M200 70 L200 96" data-o="nose" style="fill:none;stroke:#e9a7a7;stroke-width:6;stroke-linecap:round"/>
              <g id="by-lungs">
                <path d="${lungR}" data-o="lungs" style="fill:url(#by-lung);stroke:#c66a78;stroke-width:1.6" filter="url(#by-sh)"/>
                <path d="${lungL}" data-o="lungs" style="fill:url(#by-lung);stroke:#c66a78;stroke-width:1.6" filter="url(#by-sh)"/>
                <path d="M146 176 C160 172 176 176 190 186 M148 204 C164 196 180 198 194 204 M254 190 C240 188 226 194 214 204" style="fill:none;stroke:#d18592;stroke-width:1;pointer-events:none"/>
                <g data-o="bronchioles"><path d="${bronch.p.join(' ')}" style="fill:none;stroke:#b9505f;stroke-width:1.6;stroke-linecap:round"/></g>
                <g data-o="alveoli">${bronch.t.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" style="fill:#f7c0c8;stroke:#b9505f;stroke-width:.8"/>`).join('')}</g>
                <path d="M200 150 C194 156 186 160 178 166 M200 150 C206 156 214 160 222 166" data-o="bronchi" style="fill:none;stroke:#cfd8dc;stroke-width:7;stroke-linecap:round"/>
                <path d="M200 150 C194 156 186 160 178 166 M200 150 C206 156 214 160 222 166" style="fill:none;stroke:#90a4ae;stroke-width:7;stroke-dasharray:1.4 3;pointer-events:none"/>
              </g>
              <path d="M200 96 L200 151" data-o="trachea" style="fill:none;stroke:#cfd8dc;stroke-width:10;stroke-linecap:round"/>
              <path d="M200 98 L200 150" style="fill:none;stroke:#90a4ae;stroke-width:10;stroke-dasharray:1.6 4;pointer-events:none"/>
              <path id="by-dia" data-o="diaphragm" d="" style="fill:none;stroke:#b5655a;stroke-width:5;stroke-linecap:round"/>
              <g id="by-air" style="fill:#4fa3e0;pointer-events:none"></g>
              ${lab('nose', 'Nasal cavity', 194, 56, 46, 56)}${lab('trachea', 'Trachea', 200, 118, 46, 118)}${lab('bronchi', 'Bronchus', 186, 160, 46, 154)}${lab('lungs', 'Lung', 150, 200, 46, 200)}${lab('diaphragm', 'Diaphragm', 152, 226, 46, 246)}
              ${lab('ribs', 'Ribs', 258, 176, 354, 160)}${lab('bronchioles', 'Bronchioles', 240, 196, 354, 200)}${lab('alveoli', 'Alveoli', 252, 214, 354, 236)}
            </g>
          </svg>
          <svg id="by-in" class="by-svg" viewBox="0 0 400 300" role="img" style="margin-top:10px"></svg>
          <div class="chips row" id="by-parts" aria-label="Organs in this system" style="margin-top:8px"></div>
        </div>
        <div>
          <div class="row"><button id="by-play" class="pri"></button>${TT.speedRow()}<label class="chk" style="margin-top:0"><input type="checkbox" id="by-lb" checked> Show labels</label></div>
          <h3 id="by-name"></h3><p id="by-fn"></p>
          <div id="by-live" aria-live="polite"></div>
          <div class="card"><b>Challenge: label the organ</b><p id="by-q"></p>
            <div class="row"><label for="by-a" style="margin-top:0;flex:1">Name of the glowing organ<input id="by-a" autocomplete="off"></label><button class="pri" id="by-chk">Check</button></div>
            <div class="row"><button id="by-new">New organ</button><button id="by-show">Show answer</button>${TT.levelSel('by')}</div><p id="by-r" aria-live="polite"></p></div>
        </div>
      </div></div>
      <div id="by-sec-heart" hidden>${HP_HTML}</div>`;
      el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { el.querySelectorAll('[data-tab]').forEach(o => o.setAttribute('aria-pressed', String(o === b))); el.querySelector('#by-sec-body').hidden = b.dataset.tab !== 'body'; el.querySelector('#by-sec-heart').hidden = b.dataset.tab !== 'heart'; });
      TT.hpMount(el.querySelector('#by-sec-heart'));
      const $ = id => el.querySelector('#' + id), svg = $('by-svg'), ins = $('by-in');
      const INSET = {
        circ: `<defs><linearGradient id="by-musc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d36b62"/><stop offset="1" stop-color="#9c3a35"/></linearGradient></defs>
          <path d="M190 50 C230 42 330 36 386 34" data-o="pulmart" style="fill:none;stroke:#4a6fd0;stroke-width:14;stroke-linecap:round"/>
          <path d="M392 98 L284 102 M392 124 L284 122" data-o="pulmvein" style="fill:none;stroke:#d64545;stroke-width:12;stroke-linecap:round"/>
          <path d="M224 160 C225 100 230 40 262 24 C290 14 318 30 330 64 L330 292" data-o="aorta" style="fill:none;stroke:#d64545;stroke-width:20;stroke-linecap:round"/>
          <path d="M250 30 L246 4 M266 22 L268 2 M284 22 L292 4" data-o="aorta" style="fill:none;stroke:#d64545;stroke-width:7;stroke-linecap:round"/>
          <path d="M100 112 C100 70 150 62 200 70 C250 62 300 70 300 112 C300 180 262 240 215 284 C160 252 100 182 100 112Z" data-o="heart" style="fill:url(#by-musc);stroke:#7a2420;stroke-width:2" filter="url(#by-sh)"/>
          <path d="M192 150 L208 150 L208 262 L198 258Z" data-o="septum" style="fill:#8c302c"/>
          <path d="M112 112 C112 84 150 78 192 86 L192 146 L118 146 C113 136 112 124 112 112Z" data-o="ra" style="fill:#6f8fdc;stroke:#3a55a8;stroke-width:1.5"/>
          <path d="M120 156 L192 156 L195 250 C160 228 128 196 120 156Z" data-o="rv" style="fill:#5a7ad0;stroke:#3a55a8;stroke-width:1.5"/>
          <path d="M208 86 C250 78 288 84 288 112 C288 124 286 136 282 146 L208 146Z" data-o="la" style="fill:#ec7a7a;stroke:#b33a3a;stroke-width:1.5"/>
          <path d="M208 156 L270 156 C266 196 246 230 212 258Z" data-o="lv" style="fill:#e05e5e;stroke:#b33a3a;stroke-width:1.5"/>
          <path d="M132 145 L146 166 L154 145Z M166 145 L176 166 L186 145Z" data-o="tricuspid" style="fill:#fff;stroke:#7b8794;stroke-width:1"/>
          <path d="M222 145 L236 166 L244 145Z M254 145 L264 166 L276 145Z" data-o="bicuspid" style="fill:#fff;stroke:#7b8794;stroke-width:1"/>
          <path d="M92 300 C96 240 104 182 120 140" data-o="venacava" style="fill:none;stroke:#3f63c4;stroke-width:20;stroke-linecap:round"/>
          <path d="M128 0 L130 96" data-o="venacava" style="fill:none;stroke:#3f63c4;stroke-width:20"/>
          <path d="M188 162 C192 120 198 90 190 50 C160 40 60 40 22 40" data-o="pulmart" style="fill:none;stroke:#4a6fd0;stroke-width:18;stroke-linecap:round"/>
          <path d="M181 158 q7 8 14 0 M216 154 q7 8 14 0" data-o="semilunar" style="fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round"/>
          <path id="by-pd" d="M128 0 L130 100 C134 120 148 136 152 152 C156 180 158 210 172 212 C186 212 188 185 188 160 C192 120 198 90 190 50 C160 40 60 40 22 40" style="fill:none;stroke:none"/>
          <path id="by-po" d="M392 110 L290 110 C268 112 252 126 246 152 C242 180 238 206 226 210 C218 210 222 180 224 158 C225 100 230 40 262 24 C290 14 318 30 330 64 L330 292" style="fill:none;stroke:none"/>
          <g id="by-dots"></g>
          <g class="by-lab"><text class="by-t" x="152" y="122">right atrium</text><text class="by-t" x="160" y="196">right</text><text class="by-t" x="160" y="209">ventricle</text>
          <text class="by-t" x="248" y="122">left atrium</text><text class="by-t" x="236" y="190">left</text><text class="by-t" x="236" y="203">ventricle</text></g>
          <g class="by-lab"><text x="24" y="28" class="by-d" style="font-weight:800">to lungs</text><text x="372" y="22" class="by-d" text-anchor="end" style="font-weight:800">to lungs</text>
          <text x="100" y="14" class="by-d" style="text-anchor:start">vena cava (from head and arms)</text><text x="22" y="292" class="by-d">vena cava</text><text x="22" y="276" class="by-d">from body</text><text x="40" y="66" class="by-d" style="fill:#3a55a8">pulmonary artery</text>
          <text x="396" y="146" class="by-d" text-anchor="end" style="fill:#b33a3a">pulmonary veins</text><text x="396" y="160" class="by-d" text-anchor="end">from lungs</text>
          <text x="340" y="250" class="by-d" style="fill:#b33a3a">aorta</text><text x="340" y="264" class="by-d">to body</text></g>
          <text x="200" y="296" class="by-d" text-anchor="middle" style="font-style:italic">Seen from the front: the heart's right side is on your left</text>`,
        resp: `<defs><linearGradient id="by-cap" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3f63c4"/><stop offset=".5" stop-color="#9a4fb0"/><stop offset="1" stop-color="#d83a3a"/></linearGradient>
            <radialGradient id="by-alv" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fde3e7"/></radialGradient></defs>
          <circle cx="104" cy="54" r="42" style="fill:#fdeef0;stroke:#e5a9b3;stroke-width:2"/><circle cx="296" cy="54" r="42" style="fill:#fdeef0;stroke:#e5a9b3;stroke-width:2"/>
          <path d="M200 0 L200 44" data-o="bronchioles" style="fill:none;stroke:#e5a9b3;stroke-width:30"/><path d="M200 0 L200 46" style="fill:none;stroke:#fff;stroke-width:24;pointer-events:none"/>
          <circle cx="200" cy="118" r="72" data-o="alveoli" style="fill:url(#by-alv);stroke:#d27a8a;stroke-width:3"/>
          <circle cx="200" cy="118" r="67" style="fill:none;stroke:#8fd0f2;stroke-width:3;opacity:.7;pointer-events:none"/>
          <path id="by-cp" d="M24 118 L118 118 A82 82 0 0 0 282 118 L376 118" data-o="capillaries" style="fill:none;stroke:url(#by-cap);stroke-width:18;stroke-linecap:round"/>
          <g id="by-gas"></g>
          <g class="by-lab"><text x="8" y="108" class="by-d" style="fill:#3a55a8">deoxygenated blood in</text><text x="392" y="108" class="by-d" text-anchor="end" style="fill:#b33a3a">oxygenated blood out</text>
          <text x="210" y="14" class="by-d">air in and out</text><text x="200" y="98" class="by-d" text-anchor="middle">alveolus (air sac)</text>
          <text x="200" y="232" class="by-d" text-anchor="middle">capillary: wall one cell thick</text>
          <text x="8" y="250" class="by-d"><tspan style="fill:#d83a3a;font-weight:800">●</tspan> oxygen diffuses from the air into the blood</text>
          <text x="8" y="268" class="by-d"><tspan style="fill:#6b7280;font-weight:800">●</tspan> carbon dioxide diffuses from the blood into the air</text>
          <text x="8" y="286" class="by-d">Moist lining (blue) dissolves the gases first.</text></g>`
      };
      const FACTS = {
        dig: () => `<ol class="steps" id="by-steps">${FOOD.map(f => `<li>${f[3]}</li>`).join('')}</ol><p class="note">Digestion breaks large, insoluble food molecules into small, soluble ones that can be absorbed into the blood. The liver, gall bladder and pancreas help, but food never passes through them.</p>`,
        circ: () => `<ul class="facts"><li><span class="by-key" style="background:#d83a3a"></span>Red: oxygenated blood. <span class="by-key" style="background:#3a64c8;margin-left:8px"></span>Blue: deoxygenated blood.</li><li><b>Double circulation:</b> blood passes through the heart twice on each full trip: heart → lungs → heart → body → heart.</li><li>Right side: vena cava → right atrium → right ventricle → pulmonary artery → lungs.</li><li>Left side: pulmonary vein → left atrium → left ventricle → aorta → body.</li><li>The left ventricle has the thickest wall: it pumps blood all round the body. Valves stop blood flowing backwards.</li></ul>`,
        resp: () => `<p class="big" id="by-br" style="font-size:clamp(20px,2.6vw,28px)"></p><p id="by-bx"></p><div class="scroll"><table><tr><th>Gas</th><th>Inhaled air</th><th>Exhaled air</th></tr><tr><td>Oxygen</td><td>21%</td><td>16%</td></tr><tr><td>Carbon dioxide</td><td>0.04%</td><td>4%</td></tr><tr><td>Water vapour</td><td>varies</td><td>saturated</td></tr></table></div>`
      };
      const DEF = { dig: 'stomach', circ: 'heart', resp: 'lungs' };
      let lens = {}, lastStage = -1;

      const visibleParts = () => [...new Set([...svg.querySelectorAll(`#by-L-${s.layer} [data-o]`), ...ins.querySelectorAll('[data-o]')].map(e => e.dataset.o))];
      const mark = () => el.querySelectorAll('[data-o]').forEach(g => { g.classList.toggle('by-sel', g.dataset.o === s.sel && !g.classList.contains('by-lab')); g.classList.toggle('by-tgt', g.dataset.o === s.target && !g.classList.contains('by-lab')); });
      const info = () => {
        const o = TT.byOrgan(s.sel), hide = s.sel === s.target;
        $('by-name').textContent = hide ? 'Which organ is this?' : o.name; $('by-fn').textContent = hide ? 'Type its name in the Challenge box below.' : o.fn;
        $('by-parts').querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', !hide && b.dataset.p === s.sel));
        mark();
      };
      const pick = p => { s.sel = p; info(); };
      svg.onclick = ins.onclick = e => { const g = e.target.closest('[data-o]'); if (g) pick(g.dataset.o); };
      $('by-parts').onclick = e => { const b = e.target.closest('[data-p]'); if (b) pick(b.dataset.p); };

      const layer = () => {
        ['dig', 'circ', 'resp'].forEach(k => { $('by-L-' + k).style.display = k === s.layer ? '' : 'none'; });
        el.querySelectorAll('[data-l]').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === s.layer));
        ins.innerHTML = INSET[s.layer] || ''; ins.hidden = !INSET[s.layer]; ins.style.display = INSET[s.layer] ? '' : 'none';
        ins.setAttribute('aria-label', s.layer === 'circ' ? 'Close-up of the heart, seen from the front, with blood flowing through it' : 'Close-up of one alveolus and its capillary: gas exchange');
        $('by-live').innerHTML = FACTS[s.layer]();
        const parts = visibleParts();
        if (!parts.includes(s.sel)) s.sel = DEF[s.layer];
        $('by-parts').innerHTML = parts.map(p => `<button class="chip" data-p="${p}">${TT.byOrgan(p).name}</button>`).join('');
        lens = {}; lastStage = -1;
        if (s.target) newQ(); else info();
        frame();
      };
      el.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { s.layer = b.dataset.l; layer(); });

      // ---- Animation: one frame function per system ----
      const at = (id, f) => { const p = $(id); if (!p) return { x: 0, y: 0 }; const L = lens[id] || (lens[id] = p.getTotalLength()); return L ? p.getPointAtLength(((f % 1) + 1) % 1 * L) : { x: 0, y: 0 }; };
      const TOTAL = FOOD.reduce((a, f) => a + f[2], 0) + 1;
      const frame = () => {
        const t = s.t;
        if (s.layer === 'dig') {
          let u = t % TOTAL, i = 0;
          while (i < FOOD.length && u > FOOD[i][2]) { u -= FOOD[i][2]; i++; }
          const done = i >= FOOD.length, k = done ? FOOD.length - 1 : i, f = done ? 1 : u / FOOD[k][2];
          const p = at('by-f' + k, Math.min(f, 0.9999)), b = $('by-bolus');
          const r = k < 3 ? 6.5 : k === 3 ? 6.5 - 3 * f : 3.6;
          b.setAttribute('cx', p.x.toFixed(1)); b.setAttribute('cy', p.y.toFixed(1)); b.setAttribute('r', r.toFixed(2));
          b.style.fill = k < 2 ? '#a8743c' : k === 2 ? '#d1a24a' : k === 3 ? '#c99a40' : '#6d4425'; b.style.opacity = done ? 0 : 1;
          if (k !== lastStage) {
            lastStage = k;
            svg.querySelectorAll('#by-L-dig [data-o]').forEach(g => g.classList.toggle('by-on', g.dataset.o === FOOD[k][0] && !g.classList.contains('by-lab')));
            el.querySelectorAll('#by-steps li').forEach((li, j) => li.classList.toggle('by-now', j === k));
          }
        } else if (s.layer === 'circ') {
          const n = 7, sp = t * 0.09;
          $('by-dots').innerHTML = [...Array(n)].map((_, j) => { const a = at('by-pd', sp + j / n), b = at('by-po', sp + j / n);
            return `<circle cx="${a.x.toFixed(1)}" cy="${a.y.toFixed(1)}" r="5" style="fill:#2e4fb0;stroke:#fff;stroke-width:1.5"/><circle cx="${b.x.toFixed(1)}" cy="${b.y.toFixed(1)}" r="5" style="fill:#c62828;stroke:#fff;stroke-width:1.5"/>`; }).join('');
        } else {
          const T = 4.5, ph = (t % T) / T, p = (1 - Math.cos(2 * Math.PI * ph)) / 2, inn = ph < 0.5;
          $('by-lungs').setAttribute('transform', `translate(200 150) scale(${(1 + 0.07 * p).toFixed(4)} ${(1 + 0.09 * p).toFixed(4)}) translate(-200 -150)`);
          $('by-ribs').setAttribute('transform', `translate(200 140) scale(${(1 + 0.05 * p).toFixed(4)}) translate(-200 ${(-140 - 4 * p).toFixed(2)})`);
          const dome = (212 + 14 * p).toFixed(1), ends = (232 + 6 * p).toFixed(1);
          $('by-dia').setAttribute('d', `M134 ${ends} C158 ${dome} 186 ${dome} 200 ${(+dome + 8).toFixed(1)} C214 ${dome} 242 ${dome} 266 ${ends}`);
          $('by-air').innerHTML = [0, 1, 2, 3].map(j => { const v = ((ph * 2 + j / 4) % 1), y = inn ? 70 + v * 80 : 150 - v * 80; return `<circle cx="200" cy="${y.toFixed(1)}" r="2.6" opacity="${(Math.sin(Math.PI * v)).toFixed(2)}"/>`; }).join('');
          const br = $('by-br');
          if (br && br.dataset.st !== String(inn)) {
            br.dataset.st = String(inn); br.textContent = inn ? 'Breathing in (inhalation)' : 'Breathing out (exhalation)';
            $('by-bx').textContent = inn ? 'The diaphragm contracts and flattens. The external intercostal muscles contract, pulling the ribs up and out. The chest volume increases, so the pressure in the lungs falls below air pressure and air rushes in.'
              : 'The diaphragm relaxes and domes upwards. The intercostal muscles relax and the ribs move down and in. The chest volume decreases, so the pressure in the lungs rises above air pressure and air is pushed out.';
          }
          // Gas exchange: O2 from the middle of the alveolus out to the capillary, CO2 the other way.
          const g = [];
          for (let j = 0; j < 9; j++) {
            const a = Math.PI * (0.18 + 0.64 * (j / 8)), v = (t * 0.35 + j * 0.37) % 1, cx = 200, cy = 118;
            const ro = 18 + 66 * v, rc = 84 - 60 * ((v + 0.5) % 1), op = Math.sin(Math.PI * v).toFixed(2), opc = Math.sin(Math.PI * ((v + 0.5) % 1)).toFixed(2);
            g.push(`<circle cx="${(cx + Math.cos(a) * ro).toFixed(1)}" cy="${(cy + Math.sin(a) * ro).toFixed(1)}" r="4" style="fill:#d83a3a" opacity="${op}"/>`);
            g.push(`<circle cx="${(cx + Math.cos(a + 0.17) * rc).toFixed(1)}" cy="${(cy + Math.sin(a + 0.17) * rc).toFixed(1)}" r="4" style="fill:#6b7280" opacity="${opc}"/>`);
          }
          for (let j = 0; j < 6; j++) { const q = at('by-cp', t * 0.07 + j / 6), red = Math.max(0, Math.min(1, (q.x - 118) / 164)); g.push(`<ellipse cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" rx="6" ry="4" style="fill:rgb(${(63 + 153 * red) | 0},${(99 - 41 * red) | 0},${(196 - 138 * red) | 0});stroke:#fff;stroke-width:1"/>`); }
          $('by-gas').innerHTML = g.join('');
        }
      };
      let running = false, last = 0;
      const tick = now => { if (!el.isConnected || !s.playing) { running = false; return; } s.t += Math.min(0.05, (now - last) / 1000) * (TT.speed || 1); last = now; frame(); requestAnimationFrame(tick); };
      const play = () => {
        $('by-play').textContent = s.playing ? 'Pause' : 'Play'; el.classList.toggle('by-paused', !s.playing);
        if (s.playing && !running) { running = true; last = performance.now(); requestAnimationFrame(tick); }
      };
      $('by-play').onclick = () => { s.playing = !s.playing; play(); };
      $('by-lb').onchange = e => { s.labels = e.target.checked; el.classList.toggle('by-nolab', !s.labels || !!s.target); };

      // ---- Challenge: name the glowing organ ----
      const newQ = () => {
        s.q = TT.byMakeQ(TT.level('by'), visibleParts(), s.q ? s.q.id : null);
        if (s.q.glow) { s.target = s.q.id; s.sel = s.target; } else s.target = null;
        $('by-q').textContent = s.q.text;
        $('by-a').value = ''; $('by-r').textContent = ''; $('by-r').className = '';
        el.classList.add('by-nolab'); info();
      };
      const endQ = () => { s.target = null; s.q = null; el.classList.toggle('by-nolab', !s.labels); info(); };
      $('by-new').onclick = newQ; $('by-lvl').onchange = newQ;
      $('by-show').onclick = () => { if (!s.q) return; const o = TT.byOrgan(s.q.id); $('by-r').textContent = `It is the ${o.name.toLowerCase()}. ${o.fn}`; $('by-r').className = 'bad'; endQ(); };
      const check = () => {
        if (!s.q) { newQ(); return; }
        const typed = $('by-a').value, o = TT.byOrgan(s.q.id);
        if (!typed.trim()) return;
        if (TT.byCheck(s.q.id, typed)) { $('by-r').textContent = `Correct: the ${o.name.toLowerCase()}. ${o.fn}`; $('by-r').className = 'ok'; endQ(); }
        else { $('by-r').textContent = `“${typed.trim().slice(0, 40)}” is not right. ${s.q.glow ? 'Look at where it is and what it is joined to, then try again.' : 'Think it through again, or press Show answer.'}`; $('by-r').className = 'bad'; }
      };
      $('by-chk').onclick = check;
      $('by-a').onkeydown = e => { if (e.key === 'Enter') check(); };

      layer(); el.classList.toggle('by-nolab', !s.labels); s.sel = DEF.dig; info();
      $('by-q').textContent = 'Press “New organ”: one organ will glow, and you type its name.';
      s.t = still ? 5 : 0; frame(); play();
    }
  };
  // Printable worksheet questions (worksheet.js): the challenge above as plain text.
  // On paper nothing can glow, so Easy and Medium describe the organ instead.
  TT.qmakers.body = { make: lv => {
    const Q = TT.byMakeQ(lv), [name, about] = TT.BY_ORGANS[Q.id]; if (!Q.glow) return { q: Q.text.replace(/Type/g, 'Write'), a: name };
    const q = `Name this part of the body. ${about.replace(new RegExp('(the )?' + name, 'gi'), 'it')}`, others = TT.shuffle(Object.values(TT.BY_ORGANS).map(o => o[0]).filter(n => n !== name));
    return lv === 1 ? { q, a: name, choices: TT.shuffle([name, ...others.slice(0, 3)]) } : { q, a: name };
  } };
})(globalThis.TT = globalThis.TT || {});
