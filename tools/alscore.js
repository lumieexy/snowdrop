(TT => {
  // MOE PSLE Achievement Levels. Standard: lowest mark for AL1 to AL8. Foundation grades A, B, C count as AL6, AL7, AL8.
  const STD = [90, 85, 80, 75, 65, 45, 20, 0], FDN = [[75, 6], [30, 7], [0, 8]];
  TT.alOf = (mark, fdn) => fdn ? FDN.find(([m]) => mark >= m)[1] : STD.findIndex(m => mark >= m) + 1;
  // Marks needed for the next better level, or null at the top.
  TT.alNext = (mark, fdn) => { const up = fdn ? FDN.map(x => x[0]).reverse() : STD.slice().reverse(), n = up.find(m => m > mark); return n == null ? null : n - mark; };
  // subs: [{name, mark, fdn}] with English first and Maths second.
  TT.alPosting = subs => {
    const al = subs.map(s => TT.alOf(s.mark, s.fdn)), score = al.reduce((a, b) => a + b, 0);
    const group = score <= 20 ? 'Posting Group 3' : score <= 22 ? 'Posting Group 2 or 3' : score <= 24 ? 'Posting Group 2' : score === 25 ? 'Posting Group 1 or 2' :
      score <= 30 && al[0] <= 7 && al[1] <= 7 ? 'Posting Group 1' : 'Below the usual posting range. Talk to the school about the options.';
    return { al, score, group };
  };
  const SUB = ['English', 'Maths', 'Science', 'Mother Tongue'];
  TT.tools.alscore = {
    name: 'PSLE score planner', subject: 'Study skills', level: 'P5–P6', words: 'psle al score achievement level posting group g1 g2 g3 calculator target',
    blurb: 'Enter marks to see each AL, the PSLE score and Posting Group, and which subject is closest to moving up.',
    mount(el) {
      el.innerHTML = `<div class="panel wide"><p class="note">Use practice marks to set a target. This is a planning guide, not an official result.</p>${SUB.map((s, i) => `<div class="row"><label class="grow">${s} mark<input type="number" min="0" max="100" inputmode="numeric" id="al-m${i}" value="${[78, 84, 72, 66][i]}"></label><label><input type="checkbox" id="al-f${i}" style="width:auto"> Foundation</label><b id="al-r${i}" style="min-width:60px"></b></div>`).join('')}
        <p class="big" id="al-score" aria-live="polite"></p><p id="al-group"></p><div class="card" id="al-tip"></div><details><summary>How the score works</summary><p>AL1 90 and above · AL2 85–89 · AL3 80–84 · AL4 75–79 · AL5 65–74 · AL6 45–64 · AL7 20–44 · AL8 below 20. Add the four ALs. The lowest, and best, total is 4.</p><p>Foundation: 75 and above counts as AL6, 30–74 as AL7, below 30 as AL8.</p><p>Posting Group 1 also needs AL7 or better in English and Maths. Check the latest rules on MOE's website.</p></details></div>`;
      const $ = i => el.querySelector('#al-' + i);
      const go = () => {
        const subs = SUB.map((name, i) => ({ name, mark: Math.max(0, Math.min(100, Math.round(+$('m' + i).value) || 0)), fdn: $('f' + i).checked })), r = TT.alPosting(subs);
        r.al.forEach((a, i) => { $('r' + i).textContent = 'AL' + a; });
        $('score').textContent = `PSLE score: ${r.score}`; $('group').textContent = r.group;
        const near = subs.map(s => ({ ...s, need: TT.alNext(s.mark, s.fdn) })).filter(s => s.need != null).sort((a, b) => a.need - b.need);
        $('tip').innerHTML = near.length ? `<b>Closest to moving up</b><ul>${near.slice(0, 2).map(s => `<li>${s.name}: ${s.need} more ${s.need === 1 ? 'mark' : 'marks'} improves it by one AL.</li>`).join('')}</ul>` : '<b>Every subject is already at its best level.</b>';
      };
      el.oninput = go; go();
    }
  };
})(globalThis.TT = globalThis.TT || {});
