(TT => {
  const L = TT.lang;
  // Capitals and full stops mark the ends, so most sets of tiles have one sensible order. A 4th part lists other right orders.
  const bank = L.orderBank(`
0|My little sister can swim.|Little describes sister, so it comes first. Can comes before swim.
0|The boy is kicking a ball.|Who, then the action, then what.
0|We can see ten ducks.|Can comes before see.
0|She put her books on the desk.|The place comes after the thing.|She put the books on her desk.
0|Where is my blue bag?|A question can start with a question word, then is.
1|The hungry cat quickly drank all the milk.|Quickly tells how, so it sits beside the verb drank.
1|Father bought me a pair of shoes.|Bought + person + thing.
1|Nobody knew where the old key was hidden.|Inside a statement, where is followed by the subject, not the verb.
1|Have you ever eaten a durian before?|A question with have puts have before you.
1|The tallest boy in my class plays basketball.|In my class describes the boy, so it follows boy.
2|The injured bird was carried to the vet.|Was + past participle. Injured describes the bird.
2|Although he was nervous, Haziq spoke very clearly.|The although part ends at the comma.|Although Haziq was nervous, he spoke very clearly.
2|She asked me whether I had finished the project.|Whether is followed by subject, then verb.
2|The man who owns this shop is very kind.|Who owns this shop describes the man.
2|Never have I seen such a beautiful sunset.|After Never at the front, have comes before I.
3|Please tell me what time the shift starts.|Inside a request, the subject comes before the verb: the shift starts.
3|You should wash your hands before handling food.|Before is followed by an -ing word here.
3|Could you show me how this machine works?|How is followed by subject, then verb: this machine works.
3|I would like to apply for the job.|Would like is followed by to + verb.
4|What surprised everyone was how calmly she replied.|What surprised everyone is the whole subject.
4|Not only did he win, he broke the record.|Not only at the front is followed by did he.
4|The results, which were released yesterday, shocked everyone.|The part between the commas adds extra information.
4|Having missed the train, we decided to walk home.|The Having part must describe we.
5|Rarely does a single speech change so many minds.|Rarely at the front is followed by does + subject.
5|Were it not for her help, we would have failed.|Were it not for means if it were not for.
5|It was his honesty that impressed us most.|It was … that puts weight on honesty.
5|Only by listening carefully can we understand other people.|Only by … at the front puts can before we.`);
  TT.orderEn = bank;
  TT.tools.wordorder = {
    name: 'Sentence builder', subject: 'English', level: 'P1–Sec 4', levels: true, words: 'word order grammar jumbled sentences g1 g2 g3',
    blurb: 'Tap jumbled words into the right order to build a sentence, then hear it read aloud.',
    mount: el => L.order(el, 'wo', { bank, tips: [
      ['Start with who or what', 'The word with a capital letter comes first. The word with the full stop or question mark comes last.'],
      ['Then the action', 'Find the verb. Helping words such as can, was and have come just before it.'],
      ['Then the rest', 'What, how, where, when is a safe order for most sentences.']] })
  };
  TT.qmakers.wordorder = L.orderQmaker(bank);
})(globalThis.TT = globalThis.TT || {});
