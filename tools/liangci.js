(TT => {
  const L = TT.lang;
  // 个 is never offered as a wrong answer, because people often say it loosely.
  const bank = L.parse(`
0|一___书|本|条;只;张|本 is for books and other bound things.
0|两___小鸟|只|本;条;件|只 is for most animals and birds.
0|三___铅笔|支 / 枝|张;只;本|支 is for long, thin, stiff things such as pens.
0|一___纸|张|朵;只;件|张 is for flat things: paper, tables, photos.
0|一___鱼|条|本;张;把|条 is for long, bendy things: fish, roads, trousers.
0|一___衣服|件|条;张;本|件 is for clothes worn on top, and for matters.
1|一___雨伞|把|张;条;件|把 is for things you hold by a handle: umbrellas, knives, chairs.
1|一___汽车|辆|架;把;条|辆 is for vehicles with wheels on roads.
1|一___飞机|架|辆;条;把|架 is for aeroplanes and some large machines.
1|一___花|朵|架;条;本|朵 is for a single flower or cloud.
1|一___大树|棵|朵;条;把|棵 is for trees and plants.
1|一___裤子|条|件;张;把|Trousers and skirts take 条, but shirts take 件.
2|一___医院|家 / 所 / 间|把;层;幅|家 and 所 are for hospitals and similar places.
2|一___大山|座|栋;层;把|座 is for large, fixed things: mountains, bridges.
2|一___画|幅|副;把;件|幅 is for paintings. 副 is for sets, such as glasses.
2|一___眼镜|副|幅;双;把|副 is for things that work as a set.
2|一___筷子|双|条;张;本|双 is for pairs: chopsticks, shoes, socks, hands.
2|一___电影|部|把;张;首|部 is for films, novels and some machines.
3|一___咖啡|杯|碗;盘;把|Use the container as the measure word: 一杯咖啡.
3|一___鸡饭|盘 / 碟|杯;瓶;把|A plate of rice: 一盘 or, very often in Singapore, 一碟.
3|一___短信|条|张;本;件|Messages and news items take 条.
3|一___工作|份|把;条;张|份 is for jobs, newspapers and portions.
3|一___车票|张|条;把;件|Tickets are flat: 张.
3|一___地铁|列|把;张;架|列 is for trains, because the cars run in a line.
4|一___歌|首|幅;部;把|首 is for songs and poems.
4|一___文章|篇|幅;首;把|篇 is for pieces of writing.
4|一___建议|项|幅;位;棵|项 is for items on a list: suggestions, plans, projects.
4|一___老师|位|只;条;项|位 is the polite word for people.
4|一___比赛|场|幅;首;把|场 is for events that take place over a time: matches, films, rain.
4|一___大雨|场|幅;篇;把|Rain that falls for a while takes 场.
5|一___希望|线|座;篇;匹|一线希望 is a ray of hope: thin, like a line.
5|一___马|匹|头;尾;篇|匹 is only for horses and cloth.
5|一___彩虹|道|匹;篇;座|道 is for beams, rainbows, walls and dishes in a meal.
5|一___好奇心|份 / 颗|匹;篇;座|份 or 颗 is used for feelings and the heart.
5|一___社会风气|股 / 种|匹;篇;座|股 is for something that flows or spreads.
5|一___学者|批 / 群 / 位 / 名|匹;篇;座|批 and 群 are for groups. 位 and 名 are for one person.`);
  TT.liangciBank = bank;
  const one = s => s.split(' / ')[0];
  const make = lv => { const q = L.stretch(bank, lv); return { ...q, a: one(q.a), choices: q.choices.map(one) }; };
  TT.tools.liangci = {
    name: '量词 measure words', subject: 'Chinese', level: 'P1–Sec 4', levels: true, words: 'liangci liang ci 量词 measure words classifiers 华文 g1 g2 g3',
    blurb: '一本书, 一条鱼, 一把伞: choose the right 量词 and learn the idea behind each one.',
    mount: el => L.drill(el, 'lc', { zh: true, make, lead: '填上正确的量词。 Fill in the right measure word.', tips: [
      ['看形状 Look at the shape', '条: long and bendy. 张: flat. 支: long and stiff. 颗: small and round.'],
      ['看用法 How is it used?', '把: held by a handle. 件: clothes on top, matters. 辆: road vehicles.'],
      ['容器 Containers', '杯、碗、盘、瓶 can all be measure words: 一杯水, 一碗汤.']] })
  };
  TT.qmakers.liangci = { make: lv => { const q = make(lv); return { q: '填上正确的量词：' + q.q, a: q.a, choices: q.choices }; } };
})(globalThis.TT = globalThis.TT || {});
