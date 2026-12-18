(TT => {
  const L = TT.lang;
  // band word pinyin-with-tone-numbers meaning. Tones are the dictionary tones; 5 is the neutral tone.
  const words = `
0 朋友 peng2you5 friend|老师 lao3shi1 teacher|学校 xue2xiao4 school|苹果 ping2guo3 apple|妈妈 ma1ma5 mother|小狗 xiao3gou3 puppy|喝水 he1shui3 to drink water|红色 hong2se4 red|月亮 yue4liang5 moon|上课 shang4ke4 to have class|下雨 xia4yu3 to rain|花园 hua1yuan2 garden
1 图书馆 tu2shu1guan3 library|邻居 lin2ju1 neighbour|帮助 bang1zhu4 to help|高兴 gao1xing4 happy|干净 gan1jing4 clean|动物 dong4wu4 animal|天气 tian1qi4 weather|运动 yun4dong4 to exercise|礼物 li3wu4 gift|认真 ren4zhen1 serious, careful|医生 yi1sheng1 doctor|巴士 ba1shi4 bus
2 环境 huan2jing4 environment|困难 kun4nan5 difficulty|鼓励 gu3li4 to encourage|骄傲 jiao1'ao4 proud|后悔 hou4hui3 to regret|节约 jie2yue1 to save, not waste|仔细 zi3xi4 careful, attentive|勇敢 yong3gan3 brave|合作 he2zuo4 to cooperate|安静 an1jing4 quiet|经验 jing1yan4 experience|习惯 xi2guan4 habit
3 食阁 shi2ge2 food court|地铁 di4tie3 MRT, underground train|手机 shou3ji1 mobile phone|打工 da3gong1 to work part-time|排队 pai2dui4 to queue|预约 yu4yue1 to make an appointment|健康 jian4kang1 health|购物 gou4wu4 to shop|组屋 zu3wu1 HDB flat|付钱 fu4qian2 to pay|回复 hui2fu4 to reply|迟到 chi2dao4 to be late
4 沟通 gou1tong1 to communicate|责任 ze2ren4 responsibility|压力 ya1li4 pressure, stress|尊重 zun1zhong4 to respect|选择 xuan3ze2 to choose|影响 ying3xiang3 to influence|坚持 jian1chi2 to persevere|传统 chuan2tong3 tradition|保护 bao3hu4 to protect|科技 ke1ji4 technology|公益 gong1yi4 public good|体谅 ti3liang4 to be understanding
5 多元 duo1yuan2 diverse|包容 bao1rong2 tolerant, inclusive|潜移默化 qian2yi2mo4hua4 to influence without being noticed|忽视 hu1shi4 to neglect|反省 fan3xing3 to reflect on oneself|冲突 chong1tu1 conflict|维持 wei2chi2 to maintain|舆论 yu2lun4 public opinion|创新 chuang4xin1 to innovate|虚拟 xu1ni3 virtual|弊端 bi4duan1 drawback|传承 chuan2cheng2 to pass on and inherit`
    .trim().split('\n').flatMap(l => { const b = +l[0]; return l.slice(2).split('|').map(x => { const [, w, n, en] = x.match(/^(\S+) (\S+) (.+)$/); return { b, w, n, py: L.py(n), en, hint: `${L.py(n)} — ${en}` }; }); });
  TT.zhWords = words;
  // Wrong choices: the same syllables with other tones.
  TT.toneWrongs = n => {
    const out = new Set(), real = L.py(n);
    for (let i = 0; i < 60 && out.size < 3; i++) { const w = L.py(n.replace(/[1-5]/g, t => Math.random() < .6 ? String(TT.rint(1, 4)) : t)); if (w !== real) out.add(w); }
    return [...out];
  };
  const make = level => {
    const x = TT.pick(L.pool(words, level)), n = level === 1 ? 2 : 3;
    if (level === 3) return { q: `“${x.w}”的拼音是什么？ (${x.en})`, a: x.py, why: `${x.w} ${x.py}`, num: x.n };
    return { q: level === 1 ? `哪一个是“${x.w}”的拼音？ (${x.en})` : `哪一个是“${x.w}”的拼音？`, a: x.py, choices: TT.shuffle([x.py, ...TT.toneWrongs(x.n).slice(0, n)]), why: `${x.w} ${x.py}: ${x.en}`, num: x.n };
  };
  // Typed answers may use tone marks or numbers, with or without spaces: péngyou, peng2you5, peng2 you.
  TT.pySame = (v, a) => { const f = s => L.py(s.toLowerCase().replace(/[\s']/g, '')).normalize('NFC'); return f(v) === f(a); };
  const T4 = [['1', 'mā', '妈 mother', 'M10 20H90', 'High and flat'], ['2', 'má', '麻 hemp', 'M10 60L90 18', 'Rises, like asking "What?"'], ['3', 'mǎ', '马 horse', 'M10 40Q45 90 60 66T90 28', 'Dips low, then rises'], ['4', 'mà', '骂 to scold', 'M10 16L90 78', 'Falls sharply, like "No!"']];
  TT.tools.pinyin = {
    name: 'Pinyin and tones', subject: 'Chinese', level: 'P1–Sec 4', levels: true, words: '汉语拼音 拼音 声调 华文 pronunciation tone marks g1 g2 g3',
    blurb: 'Hear the four tones, turn pinyin numbers into tone marks, and test yourself on real words.',
    mount(el) {
      const box = document.createElement('div'), drill = document.createElement('div');
      L.drill(drill, 'py', { zh: true, make, same: TT.pySame, lead: 'At Hard, type the pinyin with numbers for tones, for example peng2you5 (5 is the light, neutral tone).', tips: [
        ['声调写在哪里？ Where does the mark go?', 'On a or e if there is one. In ou, on the o. Otherwise on the last vowel, as in guì and liú.'],
        ['变调 Tone changes', 'These are dictionary tones. In speech, two third tones together sound like 2 + 3 (nǐ hǎo), and 一 and 不 change before some tones.'],
        ['轻声 Neutral tone', 'Light and short, with no mark: māma, péngyou.']] });
      box.innerHTML = `<div class="lk panel wide"><div class="lk-top">${T4.map(([n, s, ex, d, how]) => `<button type="button" data-t="${ex[0]}" style="display:block;flex:1 1 130px;text-align:center;border-radius:16px"><svg viewBox="0 0 100 100" width="70" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/></svg><br><b>${n}. ${s}</b><br><span lang="zh-Hans">${ex}</span><br><small>${how}</small></button>`).join('')}</div>
        <label>Type pinyin with numbers <input id="py-num" value="ni3 hao3" autocapitalize="off" spellcheck="false"></label><p class="big lk-zh" id="py-mk" aria-live="polite"></p></div>`;
      const go = () => { box.querySelector('#py-mk').textContent = L.py(box.querySelector('#py-num').value.toLowerCase()); };
      box.querySelector('#py-num').oninput = go; go();
      box.onclick = e => { const b = e.target.closest('[data-t]'); if (b) L.ui.sayIn(drill, b.dataset.t, true); };
      el.append(box, drill);
    }
  };
  TT.qmakers.pinyin = { make: lv => { const q = make(lv); return { q: q.q, a: q.a, ...(q.choices ? { choices: q.choices } : {}) }; } };
})(globalThis.TT = globalThis.TT || {});
