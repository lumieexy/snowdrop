(TT => {
  const L = TT.lang;
  // radical | name and what it hints at | four characters filed under it | 1 = safe for odd-one-out (rarely hides inside other characters)
  const R = `
氵|三点水: water|河海湖游|1
木|木字旁: trees and wood|树林椅桥|0
口|口字旁: the mouth|吃喝唱叫|0
扌|提手旁: actions with the hand|打拍推拉|1
女|女字旁: women and family|妈姐妹奶|0
亻|单人旁: people|你他住休|0
讠|言字旁: speaking and words|说话语读|1
艹|草字头: plants|花草茶菜|0
火|火字旁: fire and heat|灯烧炒烤|0
钅|金字旁: metal and money|钱银铁铃|1
辶|走之底: walking and moving|过远近送|1
忄|竖心旁: feelings|怕忙快慢|1
日|日字旁: the sun and time|明晚晴时|0
月|月字旁: parts of the body|脚脸肚腿|0
⻊|足字旁: the feet|跑跳踢路|1
目|目字旁: the eyes|看睡眼睛|0
虫|虫字旁: insects and small creatures|虾蚂蛇蝴|0
犭|反犬旁: animals|狗猫猴狮|1
饣|食字旁: food|饭饱饿饼|1
纟|绞丝旁: thread and cloth|红绿线纸|1
衤|衣字旁: clothes|裤裙衫被|1
疒|病字旁: illness|病疼痛瘦|1
⺮|竹字头: bamboo and things made from it|笔筷篮筐|1
雨|雨字头: weather|雪雷雾霜|0`.trim().split('\n').map(l => { const [r, name, ch, odd] = l.split('|'); return { r, zh: name.split(': ')[0], en: name.split(': ')[1], ch: [...ch], odd: odd === '1' }; });
  TT.radicals = R;
  const lab = x => `${x.r} ${x.zh}`;
  const others = (x, n) => TT.shuffle(R.filter(y => y !== x)).slice(0, n);
  const make = level => {
    const x = TT.pick(level === 3 ? R.filter(r => r.odd) : R);
    if (level === 3) { // odd one out: the stranger comes from another group and does not contain this radical
      const y = TT.pick(R.filter(z => z !== x && z.odd)), three = TT.shuffle(x.ch).slice(0, 3), odd = TT.pick(y.ch);
      return { q: '哪一个字的部首和其他三个不同？', a: odd, choices: TT.shuffle([...three, odd]), why: `${three.join('、')} → ${lab(x)} (${x.en})；${odd} → ${lab(y)} (${y.en})` };
    }
    if (level === 1) return { q: `${x.ch.join('  ')}\n这些字有什么相同的部首？`, a: lab(x), choices: TT.shuffle([x, ...others(x, 2)]).map(lab), why: `${x.r} tells you about ${x.en}.` };
    return { q: `${x.ch.join('  ')}\nWhat does the shared 部首 ${x.r} tell you about these words?`, a: x.en, choices: TT.shuffle([x, ...others(x, 3)]).map(y => y.en), why: `${lab(x)}: ${x.en}` };
  };
  TT.tools.radicals = {
    name: '部首 radicals', subject: 'Chinese', level: 'P1–Sec 2', levels: true, words: 'bushou bu shou 部首 偏旁 characters meaning 华文 g1 g2 g3',
    blurb: 'See how 部首 group characters by meaning, so you can guess new words instead of memorising each one.',
    mount(el) {
      const map = document.createElement('div'), drill = document.createElement('div');
      L.drill(drill, 'ra', { zh: true, make, tips: [['部首给你线索', 'The radical hints at the meaning. The rest of the character often hints at the sound.'], ['It is a hint, not a rule', 'Some characters changed meaning over thousands of years, so check new words.']] });
      map.innerHTML = `<div class="lk panel wide"><p class="note">Tap a 部首 to see its family.</p><div class="chips" lang="zh-Hans">${R.map((x, i) => `<button class="chip" data-i="${i}" aria-pressed="${!i}">${x.r}</button>`).join('')}</div><p class="big" lang="zh-Hans" id="ra-fam" aria-live="polite"></p><p id="ra-en"></p></div>`;
      const show = i => { map.querySelector('#ra-fam').textContent = `${R[i].r} → ${R[i].ch.join('  ')}`; map.querySelector('#ra-en').textContent = `${R[i].zh}: ${R[i].en}`; map.querySelectorAll('.chip').forEach((b, j) => b.setAttribute('aria-pressed', j === i)); };
      map.onclick = e => { if (e.target.dataset.i) show(+e.target.dataset.i); }; show(0);
      el.append(map, drill);
    }
  };
  TT.qmakers.radicals = { make: lv => { const q = make(lv); return { q: q.q, a: q.a, choices: q.choices }; } };
})(globalThis.TT = globalThis.TT || {});
