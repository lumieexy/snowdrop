(TT => {
  const L = TT.lang;
  const bank = L.parse(`
0|The cat ___ on the mat every afternoon.|sleeps|sleep;sleeping;are sleeping|One cat: add s to the verb.
0|Yesterday, we ___ to the zoo.|went|go;goes;going|Yesterday tells you it is past. Go becomes went.
0|My brothers ___ playing in the park now.|are|is;am;was|Brothers is more than one, so use are.
0|She has ___ umbrella in her bag.|an|a;some;many|Umbrella starts with a vowel sound, so use an.
0|The ball rolled ___ the table and out the other side.|under|on;at;of|It went below the table, so it rolled under it.
0|Tom lost ___ pencil, so he borrowed mine.|his|her;their;its|The pencil belongs to Tom, who is "he" here: his.
0|There are three ___ in the garden.|butterflies|butterfly;butterflys;butterflyes|Change y to i and add es.
0|I ___ a new bicycle for my birthday last week.|got|get;gets;getting|Last week is past: get becomes got.
1|Neither the cake nor the biscuits ___ left when we arrived.|were|was;is;has been|The verb follows the nearer noun, biscuits, and the story is in the past.
1|Mei Ling is ___ than her sister.|taller|tall;tallest;more tall|Comparing two people: add er.
1|We have lived in this flat ___ 2019.|since|for;from;during|Since goes with a starting point. For goes with a length of time.
1|The boy ___ won the race is my cousin.|who|which;whose;whom|Who refers to the person doing the action.
1|While Father ___ dinner, the lights went out.|was cooking|cooks;is cooking;has cooked|A longer past action that was interrupted uses was + -ing.
1|Everyone in the class ___ a library card.|has|have;are having;were having|Everyone counts as one, so use has.
1|He ran quickly, ___ he still missed the bus.|but|so;because;or|But joins two ideas that go against each other.
1|The children have already ___ their lunch.|eaten|ate;eat;eating|Have is followed by the past participle: eaten.
2|Each of the players ___ given a medal after the match yesterday.|was|were;are;have been|Each is singular and yesterday makes it past.
2|If I ___ you, I would apologise at once.|were|am;be;will be|Imagined situations use were: If I were you.
2|By the time we reached the station, the train ___.|had left|has left;leaves;will leave|The earlier of two past actions uses had + past participle.
2|She is not used to ___ up so early.|waking|wake;woke;woken|Used to here means accustomed to, so an -ing word follows.
2|The bag, together with the books inside it, ___ stolen last night.|was|were;are;have been|The subject is the bag. Together with … does not change it.
2|He asked me where I ___ the day before.|had been|have been;am;will be|Reported speech moves the verb one step back in time.
2|Not only ___ late, but he also forgot his homework.|was he|he was;he is;he had|After Not only at the start, the verb comes before the subject.
2|The teacher insisted ___ checking every answer twice.|on|in;for;to|Insist on is a fixed pair.
3|Please send the form ___ Friday, or you will lose your place.|by|until;since;during|By means no later than.
3|I ___ at the bakery since March.|have been working|am working;work;was working|It began in March and is still going on.
3|The instructions ___ clear, so nobody asked for help.|were|was;is;be|Instructions is plural, and asked shows the past.
3|You ___ wear a helmet on the site. It is the law.|must|may;might;could|A law is compulsory: must.
3|My manager asked me ___ early tomorrow.|to come|come;coming;came|Ask someone to do something.
3|There ___ a lot of traffic on the expressway this morning.|was|were;are;have been|Traffic cannot be counted, so it takes a singular verb.
3|The parcel ___ to the wrong address yesterday.|was sent|sent;is sending;has sending|The parcel did not send itself, so use was + past participle.
3|I am writing to ___ about the job you advertised.|ask|asking;asked;asks|To is followed by the base verb here.
4|The number of cyclists ___ risen sharply in recent years.|has|have;are;were|The number of is singular. A number of is plural.
4|Had I known about the delay, I ___ a different route.|would have taken|will take;would take;had taken|An unreal past condition needs would have + past participle.
4|She would rather ___ at home than join the crowd.|stay|staying;to stay;stayed|Would rather is followed by the base verb.
4|The committee recommended that the rule ___ reviewed.|be|is;was;being|After recommend that, formal English uses the base form: be.
4|Having ___ the report, he went straight to bed.|finished|finish;finishing;finishes|Having is followed by the past participle.
4|This is the school ___ reputation for music is well known.|whose|which;who's;that|Whose shows that the reputation belongs to the school.
4|Hardly had we sat down ___ the alarm rang.|when|then;until;while|Hardly … when is a pair. No sooner … than is the other.
4|He denied ___ the window.|breaking|to break;break;broke|Deny is followed by an -ing form.
5|Scarcely a week ___ without another complaint being lodged.|passes|pass;have passed;are passing|The subject is a week, which is singular.
5|The findings, if ___, would overturn decades of research.|confirmed|confirming;confirm;to confirm|Short for if they are confirmed.
5|It is high time the authorities ___ the matter seriously.|took|taking;will take;have taken|It is high time takes the past form even though it is about now.
5|Were the proposal ___, hundreds would lose their homes.|to be approved|approving;approve;be approving|Were … to is a formal way to say if … were to.
5|Little ___ that the letter would change her life.|did she realise|she realised;she did realise;has she realise|A negative word at the front puts the helping verb before the subject.
5|The speaker objected to ___ as an activist.|being labelled|be labelled;label;have labelled|To is a preposition after object, so an -ing form follows.
5|Neither of the explanations ___ entirely convincing.|is|are;were;have been|In formal writing, neither of takes a singular verb.
5|He spoke as though he ___ the only witness, which he was not.|were|is;be;has been|As though with something untrue takes were.`);
  TT.grammarBank = bank;
  TT.tools.grammar = {
    name: 'Grammar coach', subject: 'English', level: 'P1–Sec 4', levels: true, words: 'tenses agreement prepositions pronouns connectors verbs singular plural g1 g2 g3',
    blurb: 'Pick the right tense, verb, pronoun or connector, and see the rule behind it each time.',
    mount: el => L.drill(el, 'gr', { bank, make: lv => L.stretch(bank, lv), lead: 'Fill in the blank.', tips: [
      ['Find the real subject', 'Cross out words between the subject and the verb. In "The box of pens is here", the subject is box.'],
      ['Look for time words', 'Yesterday and last week need the past. Since and for often need have or has. Now needs is or are with -ing.'],
      ['One or many?', 'Each, everyone and nobody count as one.'],
      ['Read it aloud', 'After choosing, read the whole sentence again. Check that it makes sense, not only the blank.']] })
  };
  TT.qmakers.grammar = L.qmaker(bank, 'Fill in the blank.', L.stretch);
})(globalThis.TT = globalThis.TT || {});
