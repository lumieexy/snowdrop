(TT => {
  const L = TT.lang;
  // Uses the word list in tools/pinyin.js (loaded before this file).
  TT.tools.tingxie = {
    name: '听写 coach', subject: 'Chinese', level: 'P1–Sec 4', levels: true, words: 'tingxie ting xie dictation spelling 听写 华文 词语 writing characters g1 g2 g3',
    blurb: 'Hear a word, write it on the grid, check yourself, and practise the ones you missed. Add your own 听写 list.',
    mount: el => L.dictation(el, 'tx', { zh: true, words: TT.zhWords })
  };
  TT.qmakers.tingxie = { make: lv => { const x = TT.pick(L.pool(TT.zhWords, lv)); return { q: lv === 3 ? `看拼音写词语：${x.py}` : `看拼音写词语：${x.py} (${x.en})`, a: x.w }; } };
})(globalThis.TT = globalThis.TT || {});
