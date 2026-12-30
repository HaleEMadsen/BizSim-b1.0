// The CEO's blind spot. Each run's CEO has one real weakness, which nobody names. It shows in
// what they do (`post`, in their own words) and in what colleagues let slip (`tell`). `words`
// recognise it when the player raises it without Claude. `draw` says whom it suits: by style
// and by trait. `n` holds the heads' names. The verdict tells the player which one it was.
{
  const off = (p, trait) => (p.traits[trait] - 50) / 50;

  globalThis.FLAWS = [
    {
      id: "conflict", name: "They avoided conflict", words: "conflict|confront|avoid|awkward|difficult conversation|hard conversation|put(ting)? (it )?off|postpon|tell (him|her|them) (straight|directly|plainly)|dodg",
      draw: (p, style) => 1 + off(p, "agreeableness") * 1.5 + (style === "mentor" ? 0.8 : style === "hawk" ? -5 : 0),
      manner: "You can't bear open conflict. You put off telling people unwelcome things, soften them until nobody hears them, or send someone else to say them",
      what: "The CEO put off every unpleasant conversation until it had grown teeth. People weren't told where they stood, and found out from somebody else.",
      mend: "say the hard thing the same week, in person",
      signs: [
        { knows: "cfo", tell: (n) => `The CEO agreed with ${n.sales} in the morning and with ${n.coo} in the afternoon. They wanted opposite things. Neither has been told.` },
        { knows: "hr", tell: (n) => `The CEO was going to have a word with ${n.sales} about the way they talk to people. That was seven weeks ago. The word is still being chosen.`, post: ["A small favour", (n) => `${n.coo} and ${n.sales} aren't seeing eye to eye over who gets the engineers. I'm sure it'll settle down. If either of them asks you, I haven't decided. Best not to say that I know about it.`] },
        { knows: "coo", tell: () => "One of our suppliers has let us down three times. The CEO says that they'll raise it at the right moment. I've stopped asking when that is." },
        { knows: "hr", tell: () => "I was asked to tell somebody that they weren't getting the job. It was the CEO's decision and the CEO's friend. The CEO went for a walk.", post: ["Next Thursday", () => "I was meant to give somebody some bad news on Thursday. I've moved it to the week after, because they seemed cheerful, and it would have been a pity. You'd have done the same, I expect."] },
        { knows: "sales", tell: (n) => `Everyone in the heads' meeting could see that ${n.cfo} and ${n.coo} were furious. The CEO said 'good discussion' and closed the folder.` },
      ],
    },
    {
      id: "charm", name: "They fell for charm", words: "charm|charisma|flatter|smooth|confiden(t|ce)|polish|impress(ed|ive)|taken in|likeable|good talker|presentation|personality over",
      draw: (p, style) => 1 + off(p, "extraversion") + (style === "showman" ? 1.5 : style === "operator" ? -0.6 : 0),
      manner: "You're easily won by charm, confidence and a good story, and you check charming people's facts less than you check dull people's",
      what: "The CEO believed whoever was best company. Dull people with the right figures had to say everything twice, and delightful people weren't asked for figures at all.",
      mend: "ask charming people for the same proof as everybody else",
      signs: [
        { knows: "cfo", tell: () => "A consultant took the CEO to lunch. We're now paying for a study of something that we already know. He had a very good handshake." },
        { knows: "coo", tell: () => "The CEO met two suppliers. One brought references, and the other brought stories. Guess who's coming back on Monday.", post: ["Remarkable person", () => "I've just met somebody quite remarkable. Forty minutes, and I hardly looked at the clock. I didn't get round to asking what they've actually done, but you can tell, can't you? I'd like us to find something for them."] },
        { knows: "hr", tell: () => "We had two good people for one job. The CEO chose the one who made them laugh. The other one had done the work before." },
        { knows: "cfo", tell: (n) => `When I say that a number's wrong, I'm asked for a memo. When ${n.sales} says that a number's 'about to turn', I'm asked to be more positive.`, post: ["On presentation", (n) => `${n.cfo} brought me nine pages and a frown this morning. ${n.sales} brought me one idea and a smile. I know which one I remember. There's a lesson for you there.`] },
        { knows: "coo", tell: () => "That new partner the CEO's so taken with has missed two dates. The CEO says that he apologised beautifully." },
      ],
    },
    {
      id: "favourites", name: "They played favourites", words: "favou?rit|favou?r|bias|partial|same people|inner circle|always (listen|side|back)|unfair|equal|special treatment|protect",
      draw: (p) => 1 - off(p, "integrity") * 1.2,
      manner: "You have a favourite among the heads, the head of Sales & Marketing. You hear their side first, forgive in them what you'd punish in others, and honestly think that you're being fair",
      what: "The CEO had one favourite. That person's mistakes were bad luck, and everybody else's were a pattern. The others noticed, and stopped bringing news.",
      mend: "hear the others out before their favourite",
      signs: [
        { knows: "coo", tell: (n) => `${n.sales} missed a date, and it was 'the market'. I missed one, and it was a meeting with three people in it.` },
        { knows: "cfo", tell: (n) => `I wouldn't let anyone spend that without a signature. ${n.sales} did. The CEO signed it afterwards, with a joke.`, post: ["Expenses", (n) => `${n.cfo} will tell you that ${n.sales} went over the travel budget. I know. Leave it. They've got a lot on. By the way, please remind ${n.coo}'s people that the rules on travel are the rules.`] },
        { knows: "hr", tell: (n) => `If you want something from the CEO, ask ${n.sales} to ask. It saves about a fortnight.` },
        { knows: "coo", tell: () => "I've stopped raising it in the heads' meeting. It was decided at breakfast, by two people, and I wasn't one of them.", post: ["Before the meeting", (n) => `I've already talked this one through with ${n.sales}, so the meeting should be quick. The others can have their say, of course.`] },
        { knows: "hr", tell: (n) => `Two people complained about the same behaviour. One complained about ${n.sales}. Only the other complaint went anywhere.` },
      ],
    },
    {
      id: "novelty", name: "They chased whatever was new", words: "new (idea|thing|project|toy)|novel|shiny|focus|distract|chang(e|ing) (your |of )?(mind|direction|course)|priorit|too many|finish|half.finished|start(ing)? things|follow.through",
      draw: (p, style) => 1 + off(p, "openness") - off(p, "conscientiousness") + (style === "showman" ? 0.8 : style === "operator" ? -0.8 : 0),
      manner: "You love whatever is new. You start things faster than anyone can finish them, and lose interest in last month's great idea without telling the people still working on it",
      what: "The CEO began things and didn't end them. The company always had one more priority than it had people, and nobody dared to say which one was dead.",
      mend: "finish or bury one thing before starting the next",
      signs: [
        { knows: "coo", tell: () => "We've eleven top priorities. I asked which one goes first, and we now have twelve." },
        { knows: "coo", tell: () => "Three engineers spent a month on the CEO's big idea from the spring. When they showed it, the CEO asked what it was for.", post: ["Forget what I said", () => "Forget what I told you on Monday about where the year's effort goes. I read something on the train, and I think that it changes everything. I'll explain. It's very exciting. Could you let people know? Gently."] },
        { knows: "cfo", tell: () => "I keep a list of things that we started and never closed. We're still paying for six of them." },
        { knows: "sales", tell: () => "My people have learnt to wait a fortnight before acting on anything the CEO is excited about. It's usually gone by then.", post: ["One more thing", () => "I know that we said no new projects until the last lot are finished. This one's different, though. It's small. It only needs four people."] },
        { knows: "hr", tell: () => "The last away day ended with nine promises on a whiteboard. Somebody photographed it. I believe that's all anybody did." },
      ],
    },
    {
      id: "pride", name: "They couldn't admit a mistake", words: "admit|mistake|wrong|proud|pride|blame|own (it|up)|apolog|sorry|defensive|stubborn|sunk|justify",
      draw: (p, style) => 1 - off(p, "agreeableness") * 0.8 + (style === "hawk" ? 1.8 : style === "professor" ? 0.4 : style === "mentor" ? -0.8 : 0),
      manner: "You can't admit that you were wrong. You explain, or remember it differently, or defend a bad decision long after it has failed, and you get cold when someone keeps the receipts",
      what: "The CEO never admitted a mistake. Bad decisions were defended for months after they'd failed, because ending them would have meant saying so. People learned not to keep the evidence.",
      mend: "say 'I was wrong' before anyone else has to",
      signs: [
        { knows: "cfo", tell: () => "The old forecast was the CEO's own. It's now called 'the forecast that Finance prepared'. I've still got the email." },
        { knows: "coo", tell: () => "Everyone knows that the reorganisation didn't work. We aren't undoing it. We're 'giving it time to settle'. It's been a year.", post: ["For the record", () => "Somebody said in passing that last year's reorganisation was my idea, and that it hadn't worked. I'd like it understood that the idea was sound, and that it was carried out badly. There's a difference. I'd rather it didn't come up again."] },
        { knows: "hr", tell: () => "I once said 'as we got it wrong last time' in a meeting. The CEO asked me who 'we' was. I was there for a while." },
        { knows: "sales", tell: () => "The CEO lost us that customer with one phone call. The official reason is price. I wrote the official reason.", post: ["That supplier", () => "I hear people are asking why we're still with a supplier who's always late. I chose them, and I had good reasons. We'll see it through. I don't want a discussion about it."] },
        { knows: "cfo", tell: (n) => `${n.coo} showed that the CEO's figure was out by half. The CEO thanked them, and hasn't asked them for a figure since.` },
      ],
    },
    {
      id: "meddling", name: "They couldn't let go", words: "micro.?manag|delegat|let(ting)? go|trust (people|them|others|your)|meddl|control|interfer|every detail|step back|over.?rul|bottleneck|yourself",
      draw: (p, style) => 1 + off(p, "conscientiousness") + off(p, "neuroticism") * 0.7 + (style === "operator" ? 0.8 : 0),
      manner: "You can't let go. You hand work over and then redo it, want to approve small things, and don't see that everything waits for you",
      what: "The CEO handed work over and then took it back. Everything important waited for one pair of hands, and able people stopped deciding things that would only be decided again.",
      mend: "hand a job over and leave it there",
      signs: [
        { knows: "coo", tell: () => "The CEO rewrote the notice about the car park. Twice. The second time was to change it back." },
        { knows: "sales", tell: () => "I was told that the price list was mine to decide. I decided. It's now on the CEO's desk with corrections in the margin.", post: ["The brochure", () => "I gave Marketing a free hand with the brochure, and I meant it. I've just moved a few things: the order, the pictures and most of the words. They seemed quiet about it. I expect they were relieved."] },
        { knows: "cfo", tell: () => "Nothing over $500 moves without the CEO's initials. There are forty of them waiting, and the CEO's away until Thursday." },
        { knows: "hr", tell: () => "A good manager left us last year. The exit form said that they'd had nothing to manage.", post: ["Holiday", () => "I'm taking two days off, and everybody's in charge of their own patch. Just send me anything that needs deciding. And copy me on the rest, so that I needn't worry."] },
        { knows: "coo", tell: () => "Engineering has stopped choosing. They draw up three options, and wait to be told which one the CEO would have drawn." },
      ],
    },
    {
      id: "goodnews", name: "They only heard good news", words: "good news|bad news|negativ|optimis|pessimis|warning|messenger|hear(ing)? (what|the bad)|ignore|wishful|rosy|dismiss|afraid to tell|don't tell you|denial|denies",
      draw: (p, style) => 1 + off(p, "extraversion") * 0.6 + (style === "coach" ? 1.2 : style === "showman" ? 0.6 : style === "hawk" ? -0.5 : 0),
      manner: "You only really hear good news. You call warnings 'negativity', cheer up whoever brings one, and don't notice that people have stopped bringing them",
      what: "The CEO heard good news and waved off the rest. In time people brought only the good, and the CEO was the last person in the building to learn anything that mattered.",
      mend: "thank whoever brings the bad news, and ask for the rest of it",
      signs: [
        { knows: "cfo", tell: () => "I took the CEO three risks. I came out with a pat on the shoulder and none of them written down." },
        { knows: "coo", tell: () => "We draw the status lights amber now. When we drew them red, we were asked to 'look at it again in a better mood'.", post: ["Attitude", (n) => `${n.cfo} was in here with a long face again. There's always a reason why something can't work, if you go looking. I'd like you to be somebody who brings me solutions. We've enough weather forecasters.`] },
        { knows: "sales", tell: () => "Between ourselves, I've stopped telling the CEO about deals that are wobbling. I tell them when they're won or lost. It's better for everyone's lunch." },
        { knows: "hr", tell: () => "The staff survey came back rather bad. The summary that went upstairs has the good page in it.", post: ["The survey", () => "Did you see the staff survey? Seven out of ten would recommend us to a friend! I didn't read the comments. There are always a few grumblers, and they always write the most."] },
        { knows: "coo", tell: () => "Two people knew for a month that the release would be late. Each asked me if the CEO knew. Each hoped that the other had said it." },
      ],
    },
    {
      id: "promises", name: "They promised too much", words: "promis|overpromis|commit|say(ing)? (yes|no)|can't say no|raise expectations|expectation|keep your word|deliver on|word to (people|customers)|agree(ing)? to everything",
      draw: (p, style) => 1 + off(p, "agreeableness") * 0.6 - off(p, "conscientiousness") * 0.8 + (style === "showman" ? 0.7 : style === "coach" ? 0.4 : 0),
      manner: "You say yes to whoever is in front of you. You promise dates, raises and features, mean it at the time, and leave others to explain why it won't happen",
      what: "The CEO said yes to whoever was in the room. Others found out later what they'd been signed up for. Each promise was kindly meant, and together they cost the CEO's word its value.",
      mend: "check before saying yes, and say no out loud",
      signs: [
        { knows: "coo", tell: () => "The CEO's promised a customer something by the end of the quarter. I heard about it from the customer." },
        { knows: "hr", tell: () => "Three people have told me that the CEO as good as promised them the same job.", post: ["A kindness", (n) => `Someone asked me in the lift if there'd be raises this spring. They looked tired, so I said that I didn't see why not. I haven't mentioned it to ${n.cfo}. You might, if the moment comes up.`] },
        { knows: "sales", tell: () => "I'd love to say that it was Sales who promised that feature. For once it wasn't. The CEO was at the dinner." },
        { knows: "cfo", tell: () => "I add up what the CEO has said yes to. This year's comes to about one and a half times the money.", post: ["Friday", (n) => `I told the customer in the north that we'd be ready by the first of the month. ${n.coo} says that we won't. It'd be awkward to go back on it now, so let's all assume that we shall.`] },
        { knows: "hr", tell: () => "People have worked out that a yes from the CEO lasts until the next person comes in." },
      ],
    },
  ];
}
