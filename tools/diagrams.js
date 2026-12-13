(TT => {
  // Drawings use a 400 × 400 frame shifted 60 right; labels sit in the margins. Label: [name, anchor x, anchor y, label y, what it does].
  const SK = 'fill="#fde7d6" stroke="#c9967a" stroke-width="2"', TORSO = `<circle cx="200" cy="45" r="32" ${SK}/><path d="M120 100 Q200 80 280 100 L290 370 Q200 390 110 370 Z" ${SK}/>`;
  const coil = 'M222 238 Q200 262 178 268 h64 q8 0 8 8 t-8 8 h-64 q-8 0 -8 8 t8 8 h64 q8 0 8 8 t-8 8 h-64 q-8 0 -8 8 t8 8 h64';
  TT.dgDiagrams = {
    digestive: { name: 'Digestive system', svg: TORSO + `<path d="M200 66 V100 Q202 140 228 166" stroke="#e98a7a" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M135 150 Q190 135 232 152 Q215 200 150 205 Q128 190 135 150Z" fill="#8b3a3a"/><path d="M226 158 Q276 148 272 200 Q268 242 222 240 Q200 232 214 214 Q244 216 240 192 Q236 176 222 176 Z" fill="#f2a08f" stroke="#b5655a"/>
      <path d="M160 330 V258 Q160 250 168 250 H258 Q266 250 266 258 V330 Q266 342 250 345 H212 V372" stroke="#d98c5f" stroke-width="16" fill="none" stroke-linejoin="round"/>
      <path d="${coil}" stroke="#f7b59c" stroke-width="7" fill="none"/><path d="M190 66 q10 6 20 0" stroke="#b5655a" stroke-width="3" fill="none"/>`,
      labels: [['Mouth', 200, 66, 62, 'Teeth cut and grind food into smaller pieces; saliva starts to digest starch.'], ['Gullet (oesophagus)', 204, 112, 110, 'A tube that carries food from the mouth to the stomach. No digestion happens here.'],
        ['Liver', 165, 175, 170, 'Makes bile, which helps the digestion of fats.'], ['Stomach', 258, 196, 190, 'Churns food and mixes it with digestive juices.'],
        ['Small intestine', 236, 292, 292, 'Digestion is completed here and digested food is absorbed into the blood.'], ['Large intestine', 160, 300, 300, 'Water is absorbed from the undigested food.'], ['Anus', 212, 372, 372, 'Undigested food leaves the body as faeces.']] },
    respiratory: { name: 'Respiratory system', svg: TORSO + `<path d="M200 38 l-7 16 h14 z" fill="#e8b49a"/>
      <path d="M185 150 Q118 140 120 262 Q150 292 190 270 Z" fill="#f49c9c" stroke="#b55b5b"/><path d="M215 150 Q282 140 280 262 Q250 292 210 270 Z" fill="#f49c9c" stroke="#b55b5b"/>
      <rect x="192" y="78" width="16" height="84" fill="#f6c9b8" stroke="#b5655a"/>${[90, 102, 114, 126, 138, 150].map(y => `<path d="M192 ${y} h16" stroke="#b5655a"/>`).join('')}
      <path d="M200 160 L165 195 M200 160 L235 195" stroke="#f6c9b8" stroke-width="10" stroke-linecap="round"/><path d="M165 195 l-12 20 M165 195 l-2 24 M235 195 l12 20 M235 195 l2 24" stroke="#f6c9b8" stroke-width="4"/>
      <path d="M110 300 Q200 255 290 300" stroke="#b85c5c" stroke-width="7" fill="none"/>
      <circle cx="250" cy="340" r="24" fill="#fff" stroke="#14161f"/>${[[244, 334], [256, 334], [250, 345], [240, 346], [260, 346]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#f9c0c0" stroke="#b55b5b"/>`).join('')}`,
      labels: [['Nose', 200, 48, 48, 'Air is breathed in; hairs and mucus trap dust and germs.'], ['Windpipe (trachea)', 200, 110, 105, 'Carries air to the lungs. Rings of cartilage keep it open.'],
        ['Bronchus', 227, 186, 170, 'Each bronchus carries air into one lung.'], ['Lung', 145, 225, 220, 'Oxygen passes into the blood and carbon dioxide passes out.'],
        ['Diaphragm', 200, 278, 290, 'A sheet of muscle. It flattens when you breathe in, making the chest bigger.'], ['Air sacs (alveoli)', 250, 340, 345, 'Millions of tiny sacs with thin walls and many capillaries, for gas exchange.']] },
    circulatory: { name: 'Circulatory system', svg: `<circle cx="200" cy="40" r="28" ${SK}/><path d="M140 75 H260 L270 250 H130 Z" ${SK}/><path d="M142 82 L95 200 M258 82 L305 200" stroke="#fde7d6" stroke-width="20" stroke-linecap="round"/><path d="M172 250 L165 380 M228 250 L235 380" stroke="#fde7d6" stroke-width="26" stroke-linecap="round"/>
      <ellipse cx="174" cy="135" rx="22" ry="38" fill="#f9c0c0"/><ellipse cx="236" cy="135" rx="22" ry="38" fill="#f9c0c0"/>
      <g fill="none" stroke-width="3"><path d="M198 150 V28 M205 160 L262 95 L302 196 M200 170 L190 250 L163 376 M210 170 L215 250 L236 376" stroke="#d62828"/><path d="M206 150 V28 M210 166 L256 101 L296 199 M206 172 L184 250 L157 376 M214 172 L221 250 L242 376" stroke="#2f54eb"/></g>
      <path d="M205 178 C172 156 184 128 205 144 C226 128 238 156 205 178Z" fill="#c1121f" stroke="#7a0b14"/>`,
      labels: [['Heart', 205, 160, 170, 'A muscular pump that pushes blood around the body.'], ['Lungs', 172, 125, 125, 'Blood picks up oxygen here and gets rid of carbon dioxide.'],
        ['Artery (red)', 175, 320, 320, 'Carries blood away from the heart. This blood is rich in oxygen (except the pulmonary artery).'], ['Vein (blue)', 236, 320, 320, 'Carries blood back to the heart. This blood is low in oxygen (except the pulmonary vein).'],
        ['Blood vessels to the head', 202, 60, 60, 'Blood carries oxygen and digested food to every part of the body, and takes away carbon dioxide.']] },
    heart: { name: 'Heart', svg: `<rect x="112" y="128" width="84" height="74" rx="22" fill="#6d8fd6"/><rect x="108" y="206" width="90" height="120" rx="26" fill="#5a7cc4"/>
      <rect x="204" y="128" width="84" height="74" rx="22" fill="#e86a6a"/><rect x="202" y="206" width="96" height="130" rx="28" fill="#d84a4a"/><rect x="194" y="135" width="12" height="195" fill="#7a3b3b"/>
      <rect x="120" y="20" width="24" height="120" fill="#3c62b8"/><rect x="160" y="40" width="22" height="180" fill="#2e57a8" opacity=".9"/><rect x="216" y="20" width="24" height="200" fill="#c22f2f" opacity=".9"/><rect x="262" y="40" width="20" height="100" fill="#e25b5b"/>
      <path d="M140 196 l12 14 l12 -14z M236 196 l12 14 l12 -14z" fill="#fff"/><text x="152" y="122" style="font-size:10px">right side</text><text x="248" y="122" style="font-size:10px">left side</text>`,
      labels: [['Vena cava', 132, 60, 60, 'Brings deoxygenated blood from the body into the right atrium.'], ['Pulmonary artery', 171, 95, 105, 'Carries deoxygenated blood from the right ventricle to the lungs.'],
        ['Right atrium', 130, 165, 165, 'Receives blood from the body.'], ['Valve', 152, 202, 215, 'Valves stop blood flowing backwards.'], ['Right ventricle', 140, 280, 280, 'Pumps blood to the lungs.'],
        ['Aorta', 228, 50, 45, 'The largest artery: carries oxygenated blood from the left ventricle to the body.'], ['Pulmonary vein', 272, 80, 95, 'Brings oxygenated blood from the lungs into the left atrium.'],
        ['Left atrium', 262, 165, 165, 'Receives blood from the lungs.'], ['Septum', 200, 250, 235, 'A wall that keeps oxygenated and deoxygenated blood apart.'], ['Left ventricle', 262, 290, 295, 'Has the thickest wall because it pumps blood all around the body.']] },
    plant: { name: 'Plant parts', svg: `<rect x="60" y="290" width="280" height="100" fill="#d9b98c"/><path d="M200 290 q-30 30 -50 80 M200 290 q5 40 -5 95 M200 290 q30 30 55 75 M175 330 l-25 10 M225 330 l20 15" stroke="#8a5a2b" stroke-width="4" fill="none"/>
      <path d="M200 290 V90" stroke="#4e9a3d" stroke-width="7"/><path d="M200 215 q30 0 50 20" stroke="#4e9a3d" stroke-width="3" fill="none"/>
      <ellipse cx="160" cy="200" rx="38" ry="14" fill="#7cc46a" stroke="#3f7f2f" transform="rotate(-25 160 200)"/><ellipse cx="240" cy="160" rx="38" ry="14" fill="#7cc46a" stroke="#3f7f2f" transform="rotate(25 240 160)"/>
      ${[0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="200" cy="58" rx="11" ry="18" fill="#ff7ab0" transform="rotate(${a} 200 76)"/>`).join('')}<circle cx="200" cy="76" r="10" fill="#ffcc29"/><circle cx="254" cy="242" r="14" fill="#e4572e" stroke="#14161f"/>`,
      labels: [['Flower', 200, 70, 70, 'Makes seeds for reproduction. After pollination and fertilisation it develops into a fruit.'], ['Leaf', 160, 200, 200, 'Makes food by photosynthesis, using light, water and carbon dioxide.'],
        ['Stem', 199, 255, 255, 'Holds the plant up and carries water up and food to all parts.'], ['Roots', 178, 335, 335, 'Hold the plant firmly in the soil and take in water and mineral salts.'], ['Fruit', 254, 242, 240, 'Protects the seeds and helps them to be dispersed.']] },
    transport: { name: 'Plant transport', svg: `<defs><marker id="dg-a" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>
      <rect x="60" y="300" width="280" height="90" fill="#d9b98c"/><rect x="184" y="80" width="32" height="230" rx="8" fill="#a8d08d" stroke="#3f7f2f"/>
      <path d="M190 330 q-40 20 -60 50 M210 330 q40 20 60 50" stroke="#8a5a2b" stroke-width="6" fill="none"/>${[[150, 352], [140, 362], [250, 352], [262, 364]].map(([x, y]) => `<path d="M${x} ${y} l-8 10 M${x} ${y} l8 10" stroke="#8a5a2b" stroke-width="1.5"/>`).join('')}
      <path d="M200 300 V320" stroke="#8a5a2b" stroke-width="8"/>
      <ellipse cx="140" cy="140" rx="50" ry="18" fill="#7cc46a" stroke="#3f7f2f" transform="rotate(-20 140 140)"/><ellipse cx="260" cy="110" rx="50" ry="18" fill="#7cc46a" stroke="#3f7f2f" transform="rotate(20 260 110)"/>
      <path d="M193 330 V90" stroke="#2f6fe0" stroke-width="4" stroke-dasharray="14 8" marker-end="url(#dg-a)"/><path d="M193 130 L130 150" stroke="#2f6fe0" stroke-width="3" marker-end="url(#dg-a)"/>
      <path d="M207 100 V290" stroke="#f7901e" stroke-width="4" stroke-dasharray="14 8" marker-end="url(#dg-a)"/><path d="M255 112 L209 128" stroke="#f7901e" stroke-width="3" marker-end="url(#dg-a)"/>`,
      labels: [['Leaf', 140, 140, 140, 'Food (sugar) is made here by photosynthesis and carried away in the phloem.'], ['Xylem (water tubes)', 193, 230, 230, 'Carry water and mineral salts up from the roots to the leaves.'],
        ['Phloem (food tubes)', 207, 230, 230, 'Carry food made in the leaves to all parts of the plant.'], ['Root hairs', 256, 358, 355, 'Tiny hairs that give a large surface area to take in water from the soil.']] },
    plantcell: { name: 'Plant cell', svg: `<rect x="110" y="60" width="180" height="280" rx="12" fill="#e9f7e3" stroke="#2f8f3a" stroke-width="8"/><rect x="120" y="70" width="160" height="260" rx="8" fill="none" stroke="#6bbf59" stroke-width="2"/>
      <ellipse cx="205" cy="215" rx="48" ry="95" fill="#cfe9ff" stroke="#6aa8d8"/><circle cx="148" cy="106" r="22" fill="#b58adf" stroke="#7a4fb0"/><circle cx="148" cy="106" r="7" fill="#7a4fb0"/>
      ${[[138, 175], [136, 255], [150, 310], [255, 98], [266, 175], [264, 258], [242, 318]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="6" fill="#3fa34d" stroke="#1f6b2a"/>`).join('')}`,
      labels: [['Nucleus', 148, 106, 90, 'Controls the activities of the cell and contains genetic material.'], ['Cell membrane', 120, 150, 150, 'Controls what substances enter and leave the cell.'],
        ['Cytoplasm', 140, 215, 225, 'Jelly-like substance where most chemical reactions take place.'], ['Cell wall', 110, 300, 305, 'A tough layer that gives the plant cell a fixed, regular shape and support.'],
        ['Chloroplast', 266, 175, 175, 'Contains chlorophyll, which traps light energy for photosynthesis.'], ['Vacuole', 215, 250, 260, 'A large space filled with cell sap; it keeps the cell firm.']] },
    animalcell: { name: 'Animal cell', svg: `<path d="M200 70 C290 60 335 140 325 210 C318 290 250 335 185 328 C110 322 75 260 80 195 C85 125 130 75 200 70Z" fill="#fde3d6" stroke="#d07a5a" stroke-width="3"/>
      <circle cx="180" cy="180" r="32" fill="#b58adf" stroke="#7a4fb0"/><circle cx="180" cy="180" r="10" fill="#7a4fb0"/>
      ${[[262, 148, 20], [150, 280, -30], [252, 270, 50]].map(([x, y, a]) => `<g transform="rotate(${a} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="18" ry="9" fill="#f7a35c" stroke="#b5652a"/><path d="M${x - 12} ${y} q4 -6 8 0 t8 0 t8 0" stroke="#b5652a" fill="none"/></g>`).join('')}`,
      labels: [['Nucleus', 180, 180, 180, 'Controls the activities of the cell and contains genetic material.'], ['Cytoplasm', 130, 235, 250, 'Jelly-like substance where most chemical reactions take place.'],
        ['Cell membrane', 324, 215, 215, 'Controls what substances enter and leave the cell. Animal cells have no cell wall, so their shape is not fixed.'], ['Mitochondrion', 262, 148, 135, 'Where respiration releases energy from food.']] },
    flower: { name: 'Flower (reproduction)', svg: `<rect x="195" y="330" width="10" height="60" fill="#4e9a3d"/><ellipse cx="200" cy="330" rx="32" ry="10" fill="#4e9a3d"/>
      <path d="M176 328 Q150 330 128 350 Q160 345 182 336Z M224 328 Q250 330 272 350 Q240 345 218 336Z" fill="#6bbf59" stroke="#3f7f2f"/>
      <path d="M182 322 Q88 260 118 148 Q160 220 188 300Z M218 322 Q312 260 282 148 Q240 220 212 300Z" fill="#ff9cc4" stroke="#c94f86"/>
      <path d="M186 322 L160 205 M214 322 L240 205" stroke="#c9a227" stroke-width="3"/><ellipse cx="160" cy="196" rx="7" ry="13" fill="#ffcc29" stroke="#a07c10"/><ellipse cx="240" cy="196" rx="7" ry="13" fill="#ffcc29" stroke="#a07c10"/>
      <ellipse cx="200" cy="296" rx="22" ry="30" fill="#a8d08d" stroke="#3f7f2f"/><circle cx="195" cy="284" r="5" fill="#fff6c9" stroke="#3f7f2f"/><circle cx="205" cy="298" r="5" fill="#fff6c9" stroke="#3f7f2f"/><circle cx="195" cy="311" r="5" fill="#fff6c9" stroke="#3f7f2f"/>
      <path d="M200 266 V186" stroke="#7fb069" stroke-width="6"/><ellipse cx="200" cy="181" rx="13" ry="7" fill="#c9a227"/>`,
      labels: [['Anther', 160, 196, 180, 'Makes pollen grains (the male part, with the filament it forms the stamen).'], ['Petal', 128, 200, 230, 'Often brightly coloured and scented to attract insects for pollination.'],
        ['Ovary', 186, 286, 280, 'Contains the ovules. After fertilisation it becomes the fruit.'], ['Sepal', 140, 342, 340, 'Protects the flower when it is still a bud.'],
        ['Stigma', 200, 181, 150, 'Sticky top of the female part that receives pollen grains.'], ['Style', 200, 230, 215, 'Holds up the stigma; the pollen tube grows down it to the ovary.'],
        ['Filament', 230, 262, 265, 'A stalk that holds up the anther.'], ['Ovule', 205, 298, 320, 'Contains the female sex cell. After fertilisation it becomes the seed.']] },
  };
  // Quiz scoring: placed is { labelIndex: name }.
  TT.dgScore = (key, placed) => TT.dgDiagrams[key].labels.reduce((n, l, i) => n + (placed[i] === l[0]), 0);

  TT.tools.diagrams = {
    name: 'Labelled diagrams', subject: 'Science', level: 'P3–Sec 2', blurb: 'Label the digestive, respiratory and circulatory systems, the heart, plants, cells and flowers.',
    mount(el) {
      let key = 'digestive', mode = 'show', placed = {}, picked = null, info = null, marks = null;
      el.innerHTML = `<style>.dg-svg{width:100%;display:block;background:#fff;border:2px solid var(--line);border-radius:16px;touch-action:none}.dg-svg text{font:700 13px Nunito,sans-serif;fill:#14161f}
        .dg-svg .dg-d{cursor:pointer}.dg-chip{touch-action:none}.dg-chip.dg-used{opacity:.35}</style>
      <div class="row chips" role="group" aria-label="Diagram">${Object.entries(TT.dgDiagrams).map(([k, d]) => `<button class="chip" data-k="${k}">${d.name}</button>`).join('')}</div>
      <div class="split"><svg class="dg-svg" id="dg-svg" viewBox="-10 0 550 400" role="img"></svg>
        <div class="panel"><div class="seg" role="group" aria-label="Mode"><button data-m="show">Show labels</button><button data-m="hide">Hide labels</button><button data-m="quiz">Label it yourself</button></div>
          <div class="row chips" id="dg-chips"></div><div class="row" id="dg-qb"><button class="pri" id="dg-chk">Check</button><button id="dg-clr">Start again</button></div>
          <p class="big" id="dg-big" aria-live="polite"></p><p id="dg-info"></p><p class="note" id="dg-note"></p></div></div>`;
      const $ = id => el.querySelector('#' + id), D = () => TT.dgDiagrams[key];
      const draw = () => {
        const d = D(); let s = `<g transform="translate(60 0)">${d.svg}</g>`;
        el.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === key));
        el.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode));
        d.labels.forEach(([name, ax, ay, ly], i) => {
          const L = ax < 200, x = ax + 60, tx = L ? 118 : 402, text = mode === 'show' || (mode === 'hide' && info === i) ? name : mode === 'quiz' ? placed[i] || '?' : String(i + 1);
          const col = marks ? (marks[i] ? '#0a8754' : '#c4001f') : '#14161f';
          s += `<g class="dg-d" data-d="${i}" role="button" aria-label="Label ${i + 1}"><line x1="${L ? 122 : 398}" y1="${ly}" x2="${x}" y2="${ay}" stroke="#14161f" stroke-width="1.2"/><circle cx="${x}" cy="${ay}" r="5" fill="#ffcc29" stroke="#14161f"/>
            <rect x="${L ? 4 : 398}" y="${ly - 14}" width="118" height="26" fill="transparent"/><text x="${tx}" y="${ly + 5}" text-anchor="${L ? 'end' : 'start'}" style="fill:${col}">${TT.esc(text)}</text></g>`;
        });
        $('dg-svg').innerHTML = s; $('dg-svg').setAttribute('aria-label', d.name + ' diagram');
        $('dg-chips').style.display = $('dg-qb').style.display = mode === 'quiz' ? '' : 'none';
        const used = Object.values(placed);
        $('dg-chips').innerHTML = d.labels.map(l => l[0]).sort().map(n => `<button class="chip dg-chip${used.includes(n) ? ' dg-used' : ''}" data-n="${TT.esc(n)}" aria-pressed="${picked === n}">${TT.esc(n)}</button>`).join('');
        $('dg-note').textContent = key === 'heart' ? 'The heart is drawn as if you are facing the person, so their right side is on your left. Blue: deoxygenated blood; red: oxygenated blood.' : key === 'circulatory' ? 'Every part of the body has both arteries and veins; capillaries join them.' : '';
        if (mode === 'quiz' && !marks) { $('dg-big').textContent = picked ? `Now tap where "${picked}" goes` : 'Tap a label, then tap its place'; }
      };
      const show = i => { const l = D().labels[i]; $('dg-big').textContent = l[0]; $('dg-info').textContent = l[4]; };
      const put = (n, i) => { Object.keys(placed).forEach(k => placed[k] === n && delete placed[k]); placed[i] = n; picked = null; marks = null; draw(); };
      let drag = null;
      el.addEventListener('pointerdown', e => {
        const c = e.target.closest('.dg-chip'); if (c) { drag = { n: c.dataset.n, node: c, x: e.clientX, y: e.clientY }; c.setPointerCapture(e.pointerId); return; }
        const g = e.target.closest('.dg-d'); if (!g) return; const i = +g.dataset.d;
        if (mode === 'quiz') { if (picked) put(picked, i); else if (placed[i]) show(i); }
        else { info = info === i && mode === 'hide' ? null : i; draw(); show(i); }
      });
      el.addEventListener('pointermove', e => { if (drag) drag.node.style.transform = `translate(${e.clientX - drag.x}px,${e.clientY - drag.y}px)`; });
      el.addEventListener('pointerup', e => {
        if (!drag) return; const d = drag; drag = null; d.node.style.transform = '';
        const g = document.elementsFromPoint(e.clientX, e.clientY).map(n => n.closest && n.closest('.dg-d')).find(Boolean);
        if (g && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8) put(d.n, +g.dataset.d); else { picked = picked === d.n ? null : d.n; draw(); }
      });
      el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { key = b.dataset.k; placed = {}; picked = info = marks = null; $('dg-info').textContent = ''; $('dg-big').textContent = D().name; draw(); });
      el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; placed = {}; picked = info = marks = null; $('dg-info').textContent = mode === 'hide' ? 'Say each numbered part out loud, then tap it to check.' : ''; $('dg-big').textContent = D().name; draw(); });
      $('dg-chk').onclick = () => {
        const L = D().labels; marks = L.map((l, i) => placed[i] === l[0]); const n = TT.dgScore(key, placed); draw();
        $('dg-big').textContent = n === L.length ? 'All correct!' : `${n} of ${L.length} correct`; $('dg-big').className = 'big ' + (n === L.length ? 'ok' : 'bad');
        $('dg-info').textContent = n === L.length ? 'Tap any label to read what that part does.' : 'Red labels are in the wrong place. Tap a label from the list, then its correct place.';
      };
      $('dg-clr').onclick = () => { placed = {}; marks = picked = null; $('dg-big').className = 'big'; draw(); };
      $('dg-big').textContent = D().name; $('dg-info').textContent = 'Tap any label to read what that part does.';
      draw();
    }
  };
})(globalThis.TT = globalThis.TT || {});
