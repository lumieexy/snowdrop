(TT => {
  const L = TT.lang;
  const bank = L.orderBank(`
0|我/喜欢/吃/苹果。|谁 + 喜欢 + 做什么。
0|妹妹/在/公园/玩。|在 + 地方 comes before the action.
0|妈妈/送给我/一本/书。|送给 + 谁 + 什么。
0|这/是/我的/书包。|我的 comes before the thing it describes.
0|小猫/在桌子/下面/睡觉。|The place 在桌子下面 comes before the action 睡觉.
1|我们明天/去/动物园/参观。|Time comes before the action in Chinese.
1|弟弟/把/牛奶/喝完了。|把 + thing + what was done to it.
1|她/跑得/比我/快。|谁 + 跑得 + 比 + 谁 + 快。|她比我跑得快。
1|老师/正在教室里/改/作业。|正在 shows the action is happening now.
1|你为什么/没有/交功课？|为什么 comes after the person.
2|那本书/被/同学/借走了。|被 shows that something was done to the subject.
2|虽然/下着大雨，/他/还是/准时到了。|虽然 … 还是 … join two opposite ideas.
2|小明/高兴地/向大家挥手。|高兴地 describes how, so it comes before the action.
2|只要/努力练习，/你/就/一定会/进步。|只要 … 就 … gives a condition and its result.|你只要努力练习，就一定会进步。
2|这位/热心的/邻居/经常/帮助/别人。|Describing words come before the person.
3|请问/去/地铁站/怎么走？|请问 is a polite way to begin a question.
3|我/想/预约/明天的/时间。|想 + action + what.
3|这家/食阁的/鸡饭/又便宜/又好吃。|又 … 又 … lists two good points.
3|你/可以/帮我/拍/一张照片/吗？|吗 at the end turns it into a question.
4|与其/整天抱怨，/不如/想办法/解决问题。|与其 … 不如 … prefers the second choice.
4|即使/遇到困难，/我们也/不应该/放弃。|即使 … 也 … means even if.
4|科技/的发展/改变了/人们的/生活方式。|The whole subject is 科技的发展.
4|尊重/不同的/文化/是/每个人的/责任。|An action, 尊重不同的文化, can be the subject.
5|能否/保持冷静，/往往/决定了/事情的/结果。|能否 means whether or not.
5|除非大家/齐心协力，/否则/很难/成功。|除非 … 否则 … means unless … otherwise.
5|人与人之间/最可贵的/莫过于/真诚。|莫过于 means nothing is more … than.
5|传统文化/之所以/珍贵，/是因为/它/凝聚了/前人的智慧。|之所以 … 是因为 … puts the result before the reason.`, true);
  TT.orderZh = bank;
  TT.tools.duanju = {
    name: '排列成句 sentence order', subject: 'Chinese', level: 'P1–Sec 4', levels: true, words: 'duanju 句子 排列 造句 关联词 word order 华文 g1 g2 g3',
    blurb: 'Tap the words in order to build a Chinese sentence, and learn where time, place and 把/被 go.',
    mount: el => L.order(el, 'dj', { zh: true, bank, tips: [
      ['谁 + 什么时候 + 在哪里 + 做什么', 'Time and place come before the action: 我明天在家看书。'], ['“把”和“被”', '弟弟把牛奶喝完了。牛奶被弟弟喝完了。'], ['关联词是一对', '虽然…但是/还是, 因为…所以, 只要…就, 即使…也']] })
  };
  TT.qmakers.duanju = L.orderQmaker(bank, true);
})(globalThis.TT = globalThis.TT || {});
