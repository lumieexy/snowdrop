(TT => {
  const L = TT.lang;
  const bank = L.parse(`
0|It was raining, so Sara opened her ___.|umbrella|pillow;spoon;ladder|Raining is the clue. An umbrella keeps you dry.
0|The soup was too ___, so I blew on it before eating.|hot|cold;sweet;small|You blow on food to cool it down.
0|The opposite of "noisy" is ___.|quiet|loud;busy;big|Noisy means making a lot of sound. Quiet is the opposite.
0|A baby dog is called a ___.|puppy|kitten;calf;chick|A kitten is a cat, a calf is a cow and a chick is a young bird.
0|Ben was ___ because he lost his favourite toy.|sad|happy;sleepy;hungry|Losing something you love makes you sad.
0|We borrow books from the ___.|library|bakery;clinic;market|A library lends books.
1|The old bridge was ___, so the workers closed it at once.|unsafe|modern;sturdy;famous|They closed it at once, so something must be dangerous.
1|Ravi ___ the fragile vase down slowly and gently.|placed|threw;kicked;dropped|Slowly and gently tell you he was careful.
1|Add a prefix: something that is not possible is ___.|impossible|unpossible;dispossible;nonpossible|Before p we often use im-: impossible, impolite, impatient.
1|She was so ___ that she shared her lunch with everyone.|generous|selfish;greedy;fussy|A person who shares is generous.
1|The detective looked for ___ that would help her solve the case.|clues|meals;tickets;medals|Clues point to the answer.
1|Choose the stronger word for "very tired".|exhausted|sleepy;bored;lazy|Exhausted means having no energy left.
2|Despite the heavy rain, the team ___ with their training.|persisted|paused;quarrelled;hesitated|Despite tells you they carried on when it was hard.
2|The shopkeeper was ___ of the boy who kept glancing at the exit.|suspicious|fond;proud;envious|Glancing at the exit looks as if he may run off.
2|His ___ answer left us more confused than before.|vague|precise;honest;clear|A vague answer is unclear.
2|The scientist made a ___ that later saved many lives.|breakthrough|breakdown;outbreak;breakup|A breakthrough is an important discovery. The others mean failure, sudden spread and parting.
2|Change the word to fit: His ___ (brave) impressed the whole town.|bravery|bravely;braver;bravest|After His we need a noun: bravery.
2|The villagers were ___ to leave, for they had loved living there.|reluctant|eager;thrilled;quick|For means because: they loved the place, so they did not want to go.
3|The shop gave me my money back, so I got a full ___.|refund|receipt;discount;deposit|A refund is your money back. A receipt only proves you paid.
3|Please ___ your work before you hand it in, so you can catch mistakes.|check|chase;charge;change|Catching mistakes means looking carefully.
3|You need to give two weeks' ___ before you leave the job.|notice|note;news;advice|Notice is a formal warning that you are leaving.
3|The bus is ___ by ten minutes because of an accident.|delayed|cancelled;arrived;booked|By ten minutes tells you it is late but still coming.
3|Keep the medicine out of ___ of young children.|reach|touch;finger;hold|Out of reach means they cannot get to it.
3|The job is ___, so you will work only on weekends.|part-time|full-time;overtime;lifetime|Only a few days a week is part-time.
4|The new policy drew ___ from residents, who called it unfair.|criticism|praise;approval;applause|Calling something unfair is criticism.
4|Her explanation was ___: short, clear and complete.|concise|lengthy;ambiguous;repetitive|Concise means saying much in few words.
4|Cheap flights have made travel more ___ to ordinary families.|accessible|exclusive;restricted;remote|Accessible means easy to obtain or reach.
4|The two accounts ___ each other, so one witness must be wrong.|contradict|support;repeat;confirm|If both cannot be true, they contradict.
4|He was ___ by the loss, but he returned to training the next day.|disheartened|delighted;unmoved;reassured|But shows that the loss did hurt him.
4|The company took ___ to cut waste, such as reusing boxes.|measures|chances;turns;sides|Take measures means to act in order to achieve something.
5|The minister's reply was ___; it avoided the question entirely.|evasive|candid;exhaustive;forthright|Avoiding the question is being evasive.
5|Far from solving the problem, the ban merely ___ it.|exacerbated|alleviated;resolved;curbed|Far from solving tells you it became worse.
5|Her ___ attention to detail meant that no error slipped through.|meticulous|cursory;erratic;perfunctory|No error slipped through, so she was extremely careful.
5|The evidence is ___ at best and would not convince a court.|tenuous|compelling;conclusive;irrefutable|At best and would not convince point to something weak.
5|The festival is a ___ of cultures, each adding its own flavour.|fusion|rivalry;hierarchy;monopoly|Each adding something suggests blending together.
5|The tone of "Oh, brilliant. Another three-hour meeting." is best described as ___.|sarcastic|grateful;solemn;nostalgic|The words praise but the speaker means the opposite.`);
  TT.vocabBank = bank;
  const make = lv => L.stretch(bank, lv);
  TT.tools.vocab = {
    name: 'Words in context', subject: 'English', level: 'P1–Sec 4', levels: true, words: 'vocabulary cloze prefix suffix synonyms meaning g1 g2 g3',
    blurb: 'Use the clues in a sentence to work out the missing word, and see which clue gives it away.',
    mount: el => L.drill(el, 'vo', { bank, make, tips: [
      ['Hunt for the clue', 'The answer is nearly always explained somewhere nearby. Look for because, so, but and despite.'],
      ['Positive or negative?', 'Decide whether the missing word should feel good or bad before you look at the choices.'],
      ['Check the word type', 'After his or the you often need a noun. Before a noun you often need an adjective.'],
      ['Use word parts', 'un-, im- and dis- often mean not. -ful means full of. -less means without.']] })
  };
  TT.qmakers.vocab = L.qmaker(bank, '', L.stretch);
})(globalThis.TT = globalThis.TT || {});
