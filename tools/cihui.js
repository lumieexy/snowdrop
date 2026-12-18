(TT => {
  const L = TT.lang;
  const bank = L.parse(`
0|天黑了，月亮___来了。|出|去;吃;坐|出来: to come out.
0|我口渴了，想喝___。|水|书;花;笔|口渴 means thirsty.
0|“大”的反义词是___。|小|多;高;好|反义词 means opposite.
0|弟弟跌倒了，他___了。|哭|唱;飞;买|跌倒 is to fall down, so he cried.
0|我用___看书。|眼睛|耳朵;鼻子;嘴巴|We see with our eyes.
0|早上见到老师，我们说：“老师___！”|早|再见;晚安;对不起|A morning greeting.
1|外面下雨了，___你要带雨伞。|所以|但是;可是;虽然|所以 gives the result.
1|他___生病了，还是来上学。|虽然|因为;所以;如果|虽然 … 还是 … : although … still.
1|教室里很___，大家都在看书。|安静|热闹;吵闹;危险|Everyone is reading, so it is quiet.
1|请你把窗户___上。|关|穿;戴;吃|关上: to close.
1|“快乐”的近义词是___。|高兴|难过;生气;害怕|近义词 means a word with a similar meaning.
1|我每天早上都___牙。|刷|洗;扫;擦|刷牙: teeth are brushed, not 洗.
2|只有认真复习，___能考得好。|才|就;也;还|只有 … 才 … is a fixed pair. 只要 goes with 就.
2|他不但会唱歌，___会跳舞。|而且|但是;因为;所以|不但 … 而且 … : not only … but also.
2|做事不能半途而废，意思是不能___。|做到一半就放弃|走错路;做得太快;忘记带东西|半途而废: to give up halfway.
2|她___地听老师讲解，一个字也不放过。|专心|粗心;伤心;随便|专心 means paying full attention.
2|我们要___环境，不要乱丢垃圾。|爱护|保存;打扮;参观|爱护环境: to take care of the environment.
2|听到这个好消息，大家都___。|兴高采烈|垂头丧气;愁眉苦脸;提心吊胆|兴高采烈: in high spirits.
3|我要___一杯咖啡，不要糖。|点|打;开;拿走|点 is to order food or drinks.
3|巴士快到站了，请你___铃。|按|打开;关;拉手|按铃: press the bell.
3|对不起，我今天不___，想请假。|舒服|方便面;便宜;好看|不舒服: feeling unwell. 请假: to ask for leave.
3|这件衣服太贵了，可以___一点吗？|便宜|漂亮;干净;健康|便宜一点: a little cheaper.
3|我迟到了，___路上堵车。|因为|所以;但是;如果|因为 gives the reason.
3|到了以后，请给我___一条短信。|发|买;吃;走|发短信: to send a message.
4|手机给生活带来方便，___也带来了问题。|同时|否则;以免;除非|同时 here means at the same time.
4|我们应该___别人的意见，不要随便打断。|尊重|忽视;拒绝;责怪|Not interrupting shows respect.
4|___困难有多大，他都不放弃。|无论|因为;即使;既然|无论 … 都 … : no matter.
4|他说话做事总是三心二意，所以___。|什么都做不好|人人都佩服他;很快就成功;非常专心|三心二意: not putting your heart into one thing.
4|这项活动能___学生的团队精神。|培养|种植;生产;制造|培养…精神: to develop a spirit of.
4|看到老人需要帮忙，他___地走上前去。|毫不犹豫|犹豫不决;漫不经心;无可奈何|毫不犹豫: without hesitation.
5|网络信息真假难辨，我们不能___。|人云亦云|实事求是;深思熟虑;精益求精|人云亦云: to repeat what others say without thinking.
5|父母的一言一行，对孩子有___的影响。|潜移默化|一目了然;一成不变;微不足道|潜移默化: influence that works slowly and unnoticed.
5|___眼前的利益，破坏了自然环境，实在得不偿失。|为了|除了;经过;随着|为了 gives the purpose. 得不偿失: the loss is greater than the gain.
5|保留老建筑___是为了怀旧，更是为了传承历史。|不仅|不管;不如;不料|不仅 … 更 … : not only … but even more.
5|面对失败，他没有一蹶不振，反而___。|越挫越勇|自暴自弃;怨天尤人;知难而退|反而 shows the opposite of giving up.
5|文章结尾与开头互相___，使结构更完整。|呼应|冲突;代替;抵消|首尾呼应: the ending echoes the opening.`);
  TT.cihuiBank = bank;
  const make = lv => L.stretch(bank, lv);
  TT.tools.cihui = {
    name: '词语运用 words and idioms', subject: 'Chinese', level: 'P1–Sec 4', levels: true, words: 'cihui ciyu 词语 成语 关联词 近义词 反义词 vocabulary idioms chengyu connectives 华文 g1 g2 g3',
    blurb: 'Choose the 词语, 关联词 or 成语 that fits the sentence, with the meaning explained in English.',
    mount: el => L.drill(el, 'ch', { zh: true, make, tips: [
      ['找线索', 'Read the whole sentence. Words such as 因为, 但是 and 所以 tell you which way it turns.'], ['关联词要配对', '只有…才, 只要…就, 虽然…但是, 不但…而且, 无论…都'], ['成语看褒贬', 'Is the 成语 praise (褒义) or criticism (贬义)? It must match the sentence.']] })
  };
  TT.qmakers.cihui = L.qmaker(bank, '选择正确的答案：', L.stretch);
})(globalThis.TT = globalThis.TT || {});
