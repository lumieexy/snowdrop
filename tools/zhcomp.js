(TT => {
  // ---- Pure logic (tested in checks/zhcomp.js) ----
  // A short passage, then four questions: a literal one, an inference, a word meaning and a reference ("它 refers to what?").
  // Each question: choose the answer (choices shuffled), then tap the sentence that proves it (ev = sentence index).
  // Original passages written for this tool. A Chinese teacher should check them before use.
  const K = (kind, q, opts, a, ev) => ({ kind, q, opts, a, ev });
  const BANK = [
    // P3–P4
    { band: 'P3–P4', title: '雨天的早晨', passage: ['今天早上下雨了。', '小美没有带伞，所以妈妈开车送她去学校。', '路上的水很多，车子开得很慢。', '到了学校，小美看见同学都穿着雨衣。', '她觉得今天的早晨很特别。'],
      qs: [K('literal', '小美为什么坐妈妈的车？', ['因为她没有带伞', '因为她生病了', '因为学校很远', '因为她想买东西'], 0, 1), K('inference', '车子为什么开得很慢？', ['车子坏了', '路上的水很多', '妈妈很累', '学校在山上'], 1, 2), K('vocabulary', '文中的“特别”是什么意思？', ['很普通', '很不一样', '很贵', '很大'], 1, 4), K('reference', '第二句中的“她”指的是谁？', ['妈妈', '小美', '同学', '司机'], 1, 1)] },
    { band: 'P3–P4', title: '小狗的新家', passage: ['小明家里新养了一只小狗。', '它的毛是白色的，耳朵是黄色的。', '每天放学以后，小明都会带它去公园散步。', '小狗很喜欢跑，有时候会跑得很快。', '爸爸说，小明要好好照顾它。'],
      qs: [K('literal', '小狗的毛是什么颜色？', ['黑色', '白色', '棕色', '灰色'], 1, 1), K('inference', '小明会照顾小狗吗？', ['不会', '会，他每天带它散步', '他不喜欢它', '爸爸来照顾它'], 1, 2), K('vocabulary', '文中的“照顾”是什么意思？', ['打扫房间', '买玩具', '关心和看顾', '去学校'], 2, 4), K('reference', '第二句中的“它”指的是什么？', ['小明', '爸爸', '小狗', '公园'], 2, 1)] },
    { band: 'P3–P4', title: '去外婆家', passage: ['周末，我们一家人坐火车去外婆家。', '火车开了两个小时才到。', '外婆早就在车站等我们了，她手里拿着一把大伞。', '外婆做了很多好吃的菜，我吃得太饱了。', '回家的时候，我觉得很开心。'],
      qs: [K('literal', '他们是怎么去外婆家的？', ['坐飞机', '坐火车', '骑自行车', '走路'], 1, 0), K('inference', '外婆为什么早就在车站等？', ['她很早就知道我们会来', '她在车站工作', '她没有别的事', '她想买票'], 0, 2), K('vocabulary', '文中的“饱”是什么意思？', ['饿', '吃够了，不想再吃', '很冷', '很渴'], 1, 3), K('reference', '第三句中的“她”指的是谁？', ['妈妈', '我', '外婆', '火车'], 2, 2)] },
    { band: 'P3–P4', title: '图书角', passage: ['我们班有一个图书角。', '里面有很多故事书和科学书。', '每个星期五，大家可以借一本书回家看。', '我借了一本关于动物的书，书里有很多漂亮的图片。', '下个星期，我要把这本书还给老师。'],
      qs: [K('literal', '图书角里有什么书？', ['只有数学书', '故事书和科学书', '只有地图', '字典'], 1, 1), K('inference', '下个星期，“我”会怎么做？', ['继续借这本书', '把书还给老师', '把书卖掉', '把书送给朋友'], 1, 4), K('vocabulary', '文中的“借”是什么意思？', ['买', '拿走以后还回来', '送给别人', '卖掉'], 1, 2), K('reference', '第五句中的“这本书”指的是什么？', ['故事书', '关于动物的书', '数学书', '地图'], 1, 3)] },
    // P5–P6
    { band: 'P5–P6', title: '修车', passage: ['爷爷的老自行车坏了很久，一直没有人修。', '上个星期，爷爷找到一位老师傅，请他帮忙修理。', '老师傅检查以后说，车链已经生锈了，需要换一条新的。', '爷爷一开始有点舍不得花钱，但他想了想，还是同意了。', '修好以后，爷爷骑着车在公园里转了一圈，笑得特别开心。'],
      qs: [K('literal', '老师傅说车子哪里出了问题？', ['车轮坏了', '车链生锈了', '车座断了', '刹车失灵了'], 1, 2), K('inference', '爷爷为什么一开始不想修车？', ['他不喜欢骑车', '他舍不得花钱', '他没有时间', '他想买新车'], 1, 3), K('vocabulary', '文中的“生锈”是什么意思？', ['变得很干净', '因为潮湿而变得不好用、有锈迹', '变得很亮', '被别人偷走'], 1, 2), K('reference', '第二句中的“他”指的是谁？', ['爷爷', '老师傅', '邻居', '公园的人'], 1, 1)] },
    { band: 'P5–P6', title: '图书馆的规则', passage: ['学校图书馆新买了很多书，同学们都很想去看看。', '为了让每个人都能借到书，图书馆规定每人每次最多只能借三本。', '借来的书必须在两个星期内还回去，逾期还书要交罚款。', '有些同学因为忘记还书，被罚了一些钱，他们觉得很后悔。', '其实，只要把还书的日期记在本子上，就能避免这种情况。'],
      qs: [K('literal', '每个人每次最多能借几本书？', ['一本', '两本', '三本', '五本'], 2, 1), K('inference', '为什么有些同学要交罚款？', ['他们借了太多书', '他们没有按时还书', '他们弄坏了书', '他们把书送人了'], 1, 3), K('vocabulary', '文中的“逾期”是什么意思？', ['提前', '超过规定的时间', '很快', '不按顺序'], 1, 2), K('reference', '第五句中的“这种情况”指的是什么？', ['没有书可看', '忘记还书', '借书太少', '图书馆关门'], 1, 3)] },
    { band: 'P5–P6', title: '春节的准备', passage: ['春节快到了，家家户户都忙碌起来。', '妈妈打扫了房子，把所有的窗户都擦得亮亮的。', '爸爸去市场买了鱼、鸡和水果，准备年夜饭。', '我和弟弟负责贴春联，虽然我们贴歪了一张，但大家都没有笑我们。', '晚上，一家人围坐在桌子旁，有说有笑，好不热闹。'],
      qs: [K('literal', '爸爸去市场买了什么？', ['衣服和鞋子', '鱼、鸡和水果', '书和文具', '花和蜡烛'], 1, 2), K('inference', '从文中可以看出，一家人的关系怎么样？', ['很不好', '很融洽', '很少见面', '互相讨厌'], 1, 4), K('vocabulary', '文中的“忙碌”是什么意思？', ['很安静', '很忙', '很冷清', '很懒'], 1, 0), K('reference', '第四句中的“我们”指的是谁？', ['爸爸和妈妈', '我和弟弟', '邻居', '爷爷和奶奶'], 1, 3)] },
    { band: 'P5–P6', title: '寻找失物', passage: ['放学后，小云发现自己的铅笔盒不见了。', '她回到教室，在桌子底下找了很久，都没有找到。', '这时，同学小林走过来，说他把一个铅笔盒放在门口的柜子上。', '小云连忙跑过去，发现果然是自己的，她高兴得差点跳起来。', '她决定以后要把东西放在书包里，不再乱放。'],
      qs: [K('literal', '小林把铅笔盒放在哪里？', ['桌子底下', '门口的柜子上', '书包里', '老师的桌子上'], 1, 2), K('inference', '小云为什么差点跳起来？', ['她很生气', '她很高兴找到了铅笔盒', '她受伤了', '她看见了老师'], 1, 3), K('vocabulary', '文中的“连忙”是什么意思？', ['慢慢地', '马上、赶紧', '不愿意地', '没有目的地'], 1, 3), K('reference', '第五句中的“她”指的是谁？', ['小林', '老师', '小云', '同学'], 2, 0)] },
    // Sec 1–2
    { band: 'Sec 1–2', title: '环保', passage: ['近年来，城市里的塑料垃圾越来越多，给环境带来很大的压力。', '许多人开始自带购物袋，减少使用一次性塑料袋。', '学校也鼓励学生分类回收，把废纸、塑料瓶和旧电池分别放进不同的箱子。', '虽然这些做法看起来很小，但如果每个人都坚持下去，效果就会非常明显。', '因此，保护环境需要的不是大事，而是每天的小习惯。'],
      qs: [K('literal', '许多人为了减少塑料，做了什么？', ['不再买菜', '自带购物袋', '只买纸袋', '不去超市'], 1, 1), K('inference', '作者认为怎样才能保护环境？', ['做很大的事情', '每天养成小习惯', '等政府解决', '减少学习时间'], 1, 4), K('vocabulary', '文中的“压力”在这里是什么意思？', ['一种重量', '给环境造成的负担', '一种压力机器', '心里的紧张'], 1, 0), K('reference', '第四句中的“这些做法”指的是什么？', ['购买新衣服', '自带购物袋和分类回收', '出门旅游', '打扫教室'], 1, 2)] },
    { band: 'Sec 1–2', title: '运动会', passage: ['运动会那天，天气晴朗，操场上挤满了加油的同学。', '在四百米接力赛中，我们班落后了一段距离。', '最后一棒的小杰拼命往前冲，终于在终点前超过了对手。', '他跑过终点时已经筋疲力尽，却还是笑着举起了双手。', '这次比赛让我明白，团队的力量有时候比个人的速度更重要。'],
      qs: [K('literal', '我们班在接力赛中是什么情况？', ['领先', '落后了一段距离', '已经赢了', '没有参加'], 1, 1), K('inference', '小杰为什么笑着举起双手？', ['他觉得很累', '他超过了对手，很开心', '他要退出比赛', '他被老师表扬了'], 1, 2), K('vocabulary', '文中的“筋疲力尽”是什么意思？', ['非常累，没有力气了', '很兴奋', '很饿', '很冷'], 0, 3), K('reference', '第四句中的“他”指的是谁？', ['老师', '小杰', '对手', '我'], 1, 2)] },
    { band: 'Sec 1–2', title: '科学家的发现', passage: ['一位科学家在实验中发现，某些植物会在黑暗中改变叶子的方向。', '起初，许多人认为这只是偶然现象，并没有引起重视。', '但他坚持反复实验，记录了大量的数据，最终证明这种变化与光线有关。', '他的研究告诉我们，科学需要耐心，也需要敢于怀疑已有的结论。', '今天，这项发现已经成为植物学课本中的重要内容。'],
      qs: [K('literal', '最后证明叶子的变化与什么有关？', ['温度', '光线', '水', '泥土'], 1, 2), K('inference', '作者为什么说科学需要耐心？', ['因为实验很快就能成功', '因为他反复实验，才得到结论', '因为课本很长', '因为科学家很多'], 1, 2), K('vocabulary', '文中的“偶然”是什么意思？', ['经常发生的', '不是故意的、碰巧的', '非常重要的', '很难理解的'], 1, 1), K('reference', '第五句中的“这项发现”指的是什么？', ['一本课本', '叶子在黑暗中改变方向的现象', '一次运动会', '一个实验室'], 1, 0)] },
    { band: 'Sec 1–2', title: '社区图书室', passage: ['社区图书室是由一群热心的居民共同筹办的，已经有三年的历史了。', '图书室里的书大多是居民捐赠的，其中有不少已经绝版。', '为了吸引年轻人，管理员还开设了周末读书会，邀请作家来和大家交流。', '不过，由于场地有限，许多人只能站着听讲座，这让管理员有些为难。', '于是，居民们提议把隔壁的空房子改成阅览室，让图书室可以容纳更多的人。'],
      qs: [K('literal', '图书室里的书主要从哪里来？', ['从书店购买', '居民捐赠', '政府发放', '从学校借来'], 1, 1), K('inference', '管理员为什么感到为难？', ['书太多没地方放', '场地有限，许多人只能站着听', '作家没有来', '居民不愿意捐书'], 1, 3), K('vocabulary', '文中的“绝版”是什么意思？', ['书的价格很高', '不再出版，很难买到', '书的内容很精彩', '书很厚'], 1, 1), K('reference', '第四句中的“这”指的是什么？', ['许多人只能站着听讲座', '图书室很大', '居民很多', '读书会很成功'], 0, 3)] }
  ];
  const BANDS = ['P3–P4', 'P5–P6', 'Sec 1–2'];
  const KIND = { literal: '找一找 Find it', inference: '想一想 Work it out', vocabulary: '词语 Word meaning', reference: '指代 Who or what?' };
  TT.zhComp = {
    bank: BANK, bands: BANDS, kinds: KIND,
    // A random passage from a band, with each question's choices shuffled (the right one is tracked by index).
    make: (band = 'P3–P4', rnd = Math.random) => {
      const list = BANK.filter(p => p.band === band);
      const base = list[Math.floor(rnd() * list.length)];
      return { ...base, qs: base.qs.map(q => {
        const order = q.opts.map((o, j) => ({ o, j })).sort(() => rnd() - 0.5);
        return { ...q, opts: order.map(x => x.o), a: order.findIndex(x => x.j === q.a) };
      }) };
    },
    // Right only when the answer and the evidence sentence are both right.
    check: (q, choice, sentence) => choice === q.a && sentence === q.ev
  };

  // ---- Interface ----
  TT.tools.zhcomp = {
    name: '阅读理解 Reading comprehension', subject: 'Chinese', level: 'P3–Sec 2',
    blurb: '读一读短文，选出答案，再点一点能证明答案的句子。Read a short passage, choose the answer, then tap the sentence that proves it.',
    mount(el) {
      let band = 'P3–P4', p = TT.zhComp.make(band), k = 0, wrong = 0;
      el.innerHTML = `<style>.zc-chip{min-height:40px;margin:2px}.zc-ok{color:var(--ok);font-weight:700}.zc-no{color:var(--bad);font-weight:700}</style>
        <div role="group" aria-label="Level" id="zc-band"></div>
        <div id="zc-p" lang="zh-Hans" style="font:18px/1.9 'Noto Sans SC',sans-serif;background:var(--soft);border-radius:14px;padding:14px 16px;margin-top:10px"></div>
        <p class="note" id="zc-kind" style="margin-top:10px"></p>
        <h3 id="zc-q" lang="zh-Hans" style="margin-top:4px"></h3>
        <div id="zc-opts" role="group" aria-label="Answers" style="display:flex;flex-direction:column;gap:8px;margin-top:8px"></div>
        <div id="zc-ev" hidden><p class="note" style="margin-top:12px">现在点一点能证明答案的句子。Now tap the sentence that proves your answer.</p><div id="zc-es"></div></div>
        <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
          <button id="zc-hint" type="button">Give me a hint</button>
          <button id="zc-show" type="button" hidden>Show the sentence</button>
          <button id="zc-next" type="button">下一题 Next question</button>
          <button id="zc-new" type="button">换一篇 Another passage</button>
        </div>
        <p id="zc-hi" class="note" style="margin-top:8px"></p>
        <p id="zc-r" aria-live="polite" style="margin-top:10px"></p>`;
      const $ = id => el.querySelector('#' + id);
      const chips = () => {
        $('zc-band').innerHTML = BANDS.map(b => `<button type="button" class="zc-chip" data-k="${b}" aria-pressed="${b === band}">${b}</button>`).join('');
        $('zc-band').querySelectorAll('button').forEach(b => b.onclick = () => { band = b.dataset.k; p = TT.zhComp.make(band); k = 0; draw(); chips(); });
      };
      const showEvidence = () => {
        $('zc-ev').hidden = false;
        $('zc-es').innerHTML = p.passage.map((s, n) => `<span class="zc-s" data-n="${n}" role="button" tabindex="0" style="cursor:pointer;border-radius:6px;padding:0 2px">${s}</span>`).join(' ');
        $('zc-es').querySelectorAll('.zc-s').forEach(s => s.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); s.click(); } });
        $('zc-es').querySelectorAll('.zc-s').forEach(s => s.onclick = () => {
          const cur = p.qs[k], ok = TT.zhComp.check(cur, +cur.picked, +s.dataset.n);
          $('zc-es').querySelectorAll('.zc-s').forEach(x => x.style.background = '');
          s.style.background = ok ? '#cdeccd' : '#f6cfcf';
          $('zc-r').className = ok ? 'zc-ok' : 'zc-no';
          $('zc-r').textContent = ok ? '对！That sentence proves it.' : '不是这一句。Not that sentence.';
          if (!ok) { wrong++; if (wrong >= 2) $('zc-show').hidden = false; }
        });
      };
      const draw = () => {
        const cur = p.qs[k];
        $('zc-p').innerHTML = p.passage.map(s => `<span>${s}</span>`).join(' ');
        $('zc-kind').textContent = `${KIND[cur.kind]} · ${k + 1} of ${p.qs.length} · ${p.title}`;
        $('zc-q').textContent = cur.q; $('zc-r').textContent = ''; $('zc-r').className = ''; $('zc-hi').textContent = ''; $('zc-ev').hidden = true; $('zc-show').hidden = true; $('zc-hint').disabled = false; wrong = 0; cur.picked = -1;
        $('zc-opts').innerHTML = cur.opts.map((o, i) => `<button type="button" data-i="${i}" lang="zh-Hans" style="text-align:left;min-height:44px">${o}</button>`).join('');
        $('zc-opts').querySelectorAll('button').forEach(b => b.onclick = () => {
          const ok = +b.dataset.i === cur.a;
          if (ok) { cur.picked = +b.dataset.i; $('zc-r').className = 'zc-ok'; $('zc-r').textContent = '对！Now tap the sentence that proves it.'; showEvidence(); }
          else { $('zc-r').className = 'zc-no'; $('zc-r').textContent = '不是这个。Not that one. Read the question again.'; wrong++; if (wrong >= 2) $('zc-show').hidden = false; }
        });
      };
      $('zc-hint').onclick = () => { $('zc-hi').textContent = '找到问题里的词，再回到短文里找它。Find the key word in the question, then find it in the passage.'; $('zc-hint').disabled = true; };
      $('zc-show').onclick = () => { const cur = p.qs[k]; $('zc-opts').querySelectorAll('button')[cur.a].style.outline = '3px solid var(--ok)'; cur.picked = cur.a; showEvidence(); $('zc-r').className = 'zc-ok'; $('zc-r').textContent = '答案已经标出。The answer is marked. Now tap the sentence that proves it.'; };
      $('zc-next').onclick = () => { k = (k + 1) % p.qs.length; draw(); };
      $('zc-new').onclick = () => { p = TT.zhComp.make(band); k = 0; draw(); };
      chips(); draw();
    }
  };
})(globalThis.TT = globalThis.TT || {});
