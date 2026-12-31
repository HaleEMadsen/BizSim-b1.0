// People from outside: on the telephone, or in the CEO's visitor's chair. They come seldom. On a
// call the player hears only one end of it, and is asked what the other end really wanted. With
// a visitor there's a moment when everybody turns to the player.
//
// `lines` are [who, words]: "o" is the CEO, "x" the visitor, "note" something that happens, and
// "cfo" and the like the head of that department. `pick` is [words, points, why]. `chance` is
// how well it suits the company's position. Figures come from the books. Whatever is said, the
// company's results stay as they are.
{
  globalThis.OUTSIDE = [
    // ---- one end of a telephone call
    {
      id: "renewal", kind: "call", who: ["Desmond Achebe", "man", "Head of Procurement at a large customer"], title: "The CEO is on the telephone", area: "market", chance: () => 1,
      place: (x) => `${x.o} waves you in, points at a chair, and goes on listening. It's a big customer. You can hear that somebody's talking, but not what's said.`,
      lines: () => [["o", "No, no, it's a good time."], ["o", "\u2026"], ["o", "Thirty percent. I see. And that's come from your side of the house, or from the people who use it?"], ["o", "\u2026"], ["o", "Right. And when does your own budget have to be in?"], ["o", "\u2026 Friday. This Friday. Well, that's a coincidence."], ["o", "And if I found something that wasn't the price? \u2026 Such as who answers when you ring. \u2026 Yes. Yes, I thought that it might be."], ["o", "I'll ring you back tomorrow. Give my best to your team."]],
      ask: "They asked for thirty percent off. What did they really want?",
      pick: [["Something to show their boss by Friday. The complaint is about the service", 3, "The date gave away the first half, and the pause after \u201cwho answers when you ring\u201d the second. A named person to ring costs us almost nothing."], ["Thirty percent off. They said so", 0, "It's what they asked for. People ask for what they know how to ask for."], ["To leave. They're only being polite about it", 1, "People who are leaving don't ring. They let the date go by."], ["To find out how desperate we are", 1, "Perhaps a little. But then they'd not have told us about Friday."]],
      ceo: "Listen for what they answer fastest. They took their time over the price, and none at all over who picks up the phone. A demand is a solution that somebody has already thought of. Ask about the problem, and there's usually a cheaper one.",
      after: (x) => `I gave ${x.x} a name to ring, and two percent off, so that there'd be something to put on a page by Friday. They've signed.`, terms: ["Interests, not positions"],
    },
    {
      id: "analyst", kind: "call", who: ["Alma Lindgren", "woman", "Investor"], title: "Only a quick question", area: "finance", chance: (c) => (c.slowing || c.net < 0 ? 1.4 : 0.8),
      place: (x) => `${x.o} is standing up, as people do when they'd like a call to be short. An investor has \u201conly a quick question\u201d.`,
      lines: (x) => [["o", "Always happy to talk. Within limits, as you know."], ["o", "\u2026"], ["o", `What we've said is what's in the last report. Revenue was ${x.$(x.c.rev)}. I can read you the page number.`], ["o", "\u2026"], ["o", "I can't comment on how this quarter's going. \u2026 No, that isn't a hint. \u2026 No, that isn't either."], ["o", "\u2026 Well, you may read what you like into my tone of voice. I've had a cold."], ["o", "If there's something to say, we'll say it to everyone on the same morning. Goodbye."]],
      ask: "What was that about? And why was I so rude?",
      pick: [["They wanted a hint about this quarter, and telling one investor before the others is against the law", 3, "Even \u201cwe feel good\u201d can be a leak, if one person hears it first."], ["They were checking a figure in the report", 0, "The figure's on page nine. Nobody rings a CEO for page nine."], ["They're about to sell, and wanted to warn us", 1, "Nobody warns you."], ["You were rude because we've got something to hide", 1, "I'd have said the same words in our best quarter. That's what makes it work: if I only went quiet when things were bad, quiet would be the hint."]],
      ceo: "It's called fair disclosure. What matters to the share price goes to everybody at once, or to nobody. The trick is to be equally dull in good times and in bad, so that nobody can read anything into it. I've worked for years on being dull.",
      after: () => "Three days later they put the same question to the CFO, in a friendlier voice. The CFO read them page nine.", terms: ["Fair disclosure", "Material information"],
    },
    {
      id: "banker", kind: "call", who: ["Rupert Hale", "man", "Investment banker"], title: "Somebody the CEO met once", area: "strategy", chance: (c) => (c.thriving || c.slowing ? 1.2 : 0.8),
      place: (x) => `${x.o} has put the call on the desk speaker by mistake, and turned it off again. All that you heard was, \u201c\u2026 purely exploratory\u2026\u201d`,
      lines: () => [["o", "That's kind of you to say."], ["o", "\u2026"], ["o", "You have a client. I see. And your client admires us. \u2026 From a distance. \u2026 Does your client have a name?"], ["o", "\u2026 No, of course. Not at this stage."], ["o", "And would you be paid by your client, or by us? \u2026 If something happens. \u2026 I see. By whoever's left."], ["o", "We aren't for sale. I'd have to tell the board that you rang, though, and I will. \u2026 No, not a formality. It's their company."]],
      ask: "So. Does somebody want to buy us?",
      pick: [["Perhaps nobody yet. A banker is paid when something happens, and is seeing whether we'd let it", 3, "\u201cA client who admires you\u201d is often a wish. Asking who pays him was the only question that mattered."], ["Yes. A client who admires us has asked for a price", 1, "It's possible. But a serious buyer has a name by the second call."], ["No, and there's no need to trouble the board with it", 0, "The board has to hear it. If an offer came later, and I'd kept the first call to myself, I'd be explaining it to a judge."], ["It's a rival, fishing for our figures", 1, "It happens. He didn't ask for any, though."]],
      ceo: "Always ask how the person on the phone gets paid. It's not an insult, it's a map. And notice that I said no and am still telling the board. Whether we're for sale isn't mine to decide. It only feels like it.",
      after: () => "The board was told. One director asked what the number was. There wasn't one. I saw disappointment, and that told me something too.", terms: ["Fiduciary duty", "Principal-agent problem"],
    },
    {
      id: "press", kind: "call", who: ["Saskia Bruun", "woman", "Reporter, a trade paper"], title: "Off the record", area: "communication", chance: () => 1,
      place: (x) => `${x.o} mouths one word at you: \u201cPress.\u201d`,
      lines: () => [["o", "I haven't read it, no. Is it kind?"], ["o", "\u2026"], ["o", "Who told you that? \u2026 No, I don't suppose that you can."], ["o", "What do you mean by off the record? \u2026 And we'd agree on that before I say anything, and not after? \u2026 Good. Then we haven't agreed."], ["o", "\u2026 I'm not denying it. I'm not confirming it. I'm telling you that I'd like to know what the story says before I say what I think of it. When do you print?"], ["o", "Six o'clock. You'll have an answer by five, in writing."]],
      ask: "I gave them nothing. Was that right?",
      pick: [["Yes, for now. But promise them an answer by five, and send one, or \u201cno comment\u201d is our quote", 3, "She'll print either way. The only thing we choose is whether we're in it."], ["No. A friendly word off the record would've made her like us", 0, "It's off the record only if both sides agree before it's said. And she isn't paid to like us."], ["Yes. If we say nothing, the story goes away", 0, "It has a deadline. Things with a deadline don't go away."], ["No. You should have denied it at once", 1, "I don't know yet whether it's true. Imagine denying it, and then finding out."]],
      ceo: "You never have to answer at once. You do have to answer. Ask what the story is, who else is in it and when it closes. Then go and find out what's true, and write down two sentences you'd be glad to see on a wall.",
      after: () => "It ran on page eleven, with our two sentences in it. The headline was unkind to somebody else.", terms: ["Off the record", "Media relations"],
    },
    {
      id: "bank", kind: "call", who: ["Gordon Pell", "man", "Our man at the bank"], title: "The bank, being friendly", area: "finance", chance: (c) => (c.burning || c.debt > 0 ? 1.8 : 0.3),
      place: (x) => `It's the bank. ${x.o} has begun to draw boxes on a pad, and that's never a good sign.`,
      lines: (x) => [["o", "Very well, thank you. And your daughter? \u2026 Good. Good."], ["o", "\u2026"], ["o", `It's in the report. There's ${x.$(x.c.cash)}. \u2026 Yes, I expect you do have the report.`], ["o", "\u2026 Monthly? We send it to you every quarter. \u2026 No, no trouble. I only wondered what had changed."], ["o", "\u2026 New people in your credit department. I see. And they'd like to meet us. \u2026 No, I'd like that. Bring them."], ["o", "Thursday, then. Goodbye."]],
      ask: "He was very friendly. Should I be worried?",
      pick: [["A little: they've begun to watch us more closely. Go to them first, with the figures and a plan", 3, "They asked for the figures more often, and there are new people in Credit. Banks don't do that out of curiosity."], ["No. He asked after your daughter", 0, "He asked after his own bonus. And I asked after his daughter."], ["Yes. Move all the money to another bank today", 1, "Not today. But knowing which bank we'd go to next is a good afternoon's work."], ["No. Banks have to be told by law, every month", 1, "They don't. That's why I asked what had changed."]],
      ceo: "A lender who's worried gets more polite and asks for more paper. Tell them your bad news before they work it out. The bank can forgive a poor quarter. What it can't forgive is being surprised, because then its own boss asks why.",
      after: () => "I rang him before Thursday and gave him next quarter's figures with the ugly part first. The new people from Credit stayed for twenty minutes, and one of them had two biscuits.", terms: ["Covenant", "Relationship banking"],
    },
    {
      id: "reference", kind: "call", who: ["Imelda Frost", "woman", "Head of People at another firm"], title: "About somebody who used to work here", area: "law", chance: () => 0.8,
      place: (x) => `Another firm wants to hire somebody who used to be here, and has rung ${x.o} for a reference. ${x.o} looks at the ceiling a good deal.`,
      lines: () => [["o", "Yes, I remember. \u2026 From the spring of one year to the autumn of the next."], ["o", "\u2026"], ["o", "I can confirm the dates, and the title. \u2026 That's what we give for everybody."], ["o", "\u2026 No, I wouldn't read anything into that. It's what we give for everybody."], ["o", "\u2026 Would I hire them again? \u2026 I can confirm the dates, and the title."], ["o", "\u2026 I'm sure you'll do well, too. Goodbye."]],
      ask: "What did they ask me at the end, and why didn't I answer?",
      pick: [["Whether you'd hire them again. Anything beyond the plain facts can end in court, whichever way you say it", 3, "Say something bad, and one may be sued by the person. Say something good that isn't so, and it may be the new employer."], ["Whether they'd stolen anything, and you didn't want to say", 0, "Then I'd have asked the lawyer what I had to say. That's another matter."], ["What they were paid, and it's private", 1, "In many places they mayn't even ask. But that isn't what I ducked."], ["You did answer. The silence was the answer", 1, "She'll have heard it so. That's why we say the same for everybody: so that it means nothing."]],
      ceo: "Dates and title, for the good and the bad alike. It's cowardly, and it's wise. If somebody was wonderful, I'll say so in a letter that they've asked me for, with my name under it. You might bear that in mind.",
      after: () => "They hired them. I hear that it's going well. People are often better somewhere else. So are companies.", terms: ["Defamation", "Reference check"],
    },
    // ---- somebody in the visitor's chair
    {
      id: "auditor", kind: "visit", who: ["Marjorie Lund", "woman", "Partner at our auditors"], title: "The auditor would like a word", area: "law", chance: () => 1.1, finds: true,
      place: (x) => `There's a coat on the stand that you don't know, and a woman in the visitor's chair with one sheet of paper on her knee. The auditors have finished for the year. ${x.o} asks you to sit in.`,
      lines: (x) => [["x", "It's a clean opinion. I wanted to say that first, as people stop listening otherwise."], ["o", "And second?"], ["x", "Second, there's the letter that nobody reads. One person here can set up a supplier, approve the bill and send the money. I'm not saying that anybody has. I'm saying that I wouldn't know."], ["cfo", "We're a small company. We trust each other."], ["x", "Everybody I've ever met in court trusted each other."]],
      ask: ["x", "You're the one who's new. If you had one afternoon to make that safer, what would you do?"],
      looks: ["splitting it between people|two|second|split|separat|different|another person|both", "starting with the money going out|payment|supplier|bill|approve|limit|over|sign", "without accusing anybody|trust|nobody|not accus|protect|honest|also", "checking that it works|check|review|month|list|random|sample"],
      ceo: "Whoever sets up a supplier mustn't pay it. If there are too few people for that, somebody else reads the list of payments once a month, and says so aloud. It protects the honest most of all, because it means that nobody has to wonder about them.",
      after: () => "We've split it between two people. One of them thanked me. They'd been holding all three keys for years, and hadn't slept well.", terms: ["Segregation of duties", "Management letter"],
    },
    {
      id: "angry", kind: "visit", who: ["Conrad Voss", "man", "Founder of a long-standing customer"], title: "A customer who came in person", area: "market", chance: () => 1,
      place: (x) => `He didn't make an appointment. He was in reception with his arms folded, and now he's in ${x.o}'s visitor's chair with them still folded.`,
      lines: () => [["x", "Six years. I was one of your first. I used to ring, and somebody would say, \u201cHello, Conrad.\u201d"], ["o", "And now?"], ["x", "Now I press two. Then I press four. Then a voice tells me that I matter."], ["coo", "We've answered every ticket within the agreed time. I checked."], ["x", "I'm sure you have. (He looks at you.) What about you? Do you think that they've answered me?"]],
      ask: ["x", "Go on. You've been listening. What would you do, if you were me?"],
      looks: ["taking his side of it seriously|understand|right|sorry|see why|fair|I'd be|you're", "the target was met and he wasn't helped|time|target|ticket|answer|measure|number", "one concrete thing for him|name|person|call|ring|today|week|number|direct", "no promise that can't be kept|can't|ask|check|find out|not promise|would"],
      ceo: "He wasn't angry about the tickets. He was sad about them, and it comes out the same. We measured how quickly we answered, and never whether he'd been helped. When somebody comes in person they still want to stay. The ones who've made up their minds don't take a day off for it.",
      after: (x) => `${x.x} has a name to ring now, and rings it about once a month, mostly to talk. He's sent us two customers.`, terms: ["Service recovery", "Vanity metric"],
    },
    {
      id: "director", kind: "visit", director: 1, title: "A director drops in", area: "strategy", chance: (c) => (c.slowing || c.burning ? 1.3 : 0.9),
      place: (x) => `${x.x}, one of the directors, \u201chappened to be passing\u201d. Nobody happens to pass here. ${x.o} has sent out for the good coffee.`,
      lines: (x) => [["x", "I've been reading. Everybody's buying somebody. Why aren't we buying somebody?"], ["o", "Whom did you have in mind?"], ["x", "I don't mind whom. My other companies are all doing it."], ["cfo", `We've got ${x.$(x.c.cash)}. It'd have to be somebody small.`], ["x", "Small's fine. I only want to be able to say that we looked."]],
      ask: ["x", "You're the apprentice, aren't you? Fresh eyes. Should we be buying?"],
      looks: ["what problem it would solve|why|problem|what for|need|solve|reason", "everybody doing it isn't a reason|everybody|others|fashion|because|not a reason|different", "what it would cost, besides the price|cost|price|cash|integrat|time|attention|people|join", "respectful, and still an answer|would|could|if|depends|look"],
      ceo: "\u201cEverybody's doing it\u201d is how companies buy things in the year when they're dearest. You can say no to a director if you give them something to carry home. \u201cHere's what we'd buy, here's the price at which we'd do it, and here's why it isn't today\u201d will do nicely.",
      after: () => "The director got a page with three names and three prices on it, and has told the other boards that we're \u201cdisciplined\u201d. It cost us one afternoon.", terms: ["Herding", "Board of directors"],
    },
    {
      id: "investor", kind: "visit", who: ["Beatrix Onslow", "woman", "Fund manager, a shareholder"], title: "Somebody who owns four percent of us", area: "finance", chance: (c) => (c.net < 0 ? 1.3 : 0.7),
      place: () => "She owns four percent of the company. She has brought no papers and no colleague, and she's had a look at the ceiling, the carpet and the CEO's shoes.",
      lines: (x) => [["x", `You ${x.c.net < 0 ? `lost ${x.$(-x.c.net)}` : `made ${x.$(x.c.net)}`} last quarter. I'm not cross. I'd like to know if you meant to.`], ["o", "Most of it."], ["x", "Which part didn't you mean?"], ["cfo", "I can send you a schedule."], ["x", "I'm sure that you can. (She turns to you.) They'll both tell me something true and useless. You try."]],
      ask: ["x", "In your own words. What does this company spend its money on, and is it worth it?"],
      looks: ["what the biggest cost is, plainly|sales|selling|people|salar|engineer|customers|biggest|most", "what comes back for it|return|customers|stay|grow|worth|back|later", "what isn't known yet|don't know|not sure|depends|if|risk|honest", "short, and no jargon|because|so|we"],
      ceo: "She didn't want a figure. She wanted to know whether anybody here could explain us to a neighbour. We spend most of it on people: some build the thing, more of them sell it, and it pays if those we sell to stay for years. Then say which part you aren't sure of, before she does.",
      after: () => "She bought a little more. She said that it wasn't because of the figures.", terms: ["Investor relations", "Operating leverage"],
    },
    {
      id: "inspector", kind: "visit", who: ["Neville Strand", "man", "Inspector, state labor department"], title: "A man with a lanyard", area: "people", chance: () => 0.8,
      place: (x) => `He's shown reception a card, and then shown it to you. He's from the labor department, he's perfectly pleasant, and he'd like to see how we record people's hours. ${x.o} and ${x.hr} are there. Nobody's touching the biscuits.`,
      lines: () => [["x", "It's routine. Somebody gets picked, and this time it's you."], ["hr", "May I ask whether there's been a complaint?"], ["x", "You may ask."], ["o", "(To nobody in particular.) Right."], ["x", "I'd like to talk to a few people. On their own, if it's all the same to you."]],
      ask: ["o", "Before he starts: is there anything you think that we should do, or not do?"],
      looks: ["be straight with him|honest|truth|open|help|answer|show|cooperat", "let people talk freely|alone|free|speak|talk|no coach|not tell|pressure|worr", "ask the lawyer|lawyer|legal|counsel", "change nothing now|delete|change|touch|keep|record|destroy|nothing"],
      ceo: "Be polite, be truthful, answer what's asked and stop. Ring the lawyer, because that's what lawyers are for, and it isn't a confession. Don't touch a single record, however untidy. And don't tell anybody what to say to him. A small fine for bad records becomes a very large one for tidied records.",
      after: () => "He found two forms with the wrong date, and a kettle that he didn't like the look of. There had been a complaint. It was about the kettle.", terms: ["Fair Labor Standards Act", "Obstruction of justice"],
    },
    {
      id: "founder", kind: "visit", who: ["Tobias Wren", "man", "Founder of a small rival"], title: "A rival comes to lunch", area: "strategy", chance: () => 0.8,
      place: (x) => `He runs a small firm that does what we do, a bit better in one place and worse in nine. He's brought ${x.o} a plant. You're asked to join them for coffee.`,
      lines: () => [["x", "We're the little ones, so I'll say it. It's daft, both of us cutting prices for the same forty customers."], ["o", "Go on."], ["x", "I'm only thinking aloud. You leave me the small ones, and I'd leave you the big ones. Nothing on paper. We'd both sleep."], ["o", "(Puts the cup down very gently.)"], ["x", "It's only sense, isn't it?"]],
      ask: ["o", "I'd like my apprentice's view of that, before I give mine."],
      looks: ["it's against the law|law|illegal|antitrust|cartel|allowed|crime|collu", "stop the talk now|stop|end|can't|won't|not discuss|leave|no", "tell the lawyer, and write it down|lawyer|legal|counsel|write|note|record|tell", "a lawful alternative|buy|merge|partner|licen|compete|instead|better"],
      ceo: "Sharing out customers with a rival is a crime, for him, for me and for whoever nods. It doesn't matter that nothing's on paper. Say no aloud, say it so that he can't mistake it, end the lunch and write down what was said. If he'd asked whether we'd like to buy him, we could have had dessert.",
      after: () => "I told him no, and rang the lawyer from the corridor. He sent an apology. He'd honestly thought that it was only a crime for big companies. We've kept the plant.", terms: ["Market allocation", "Sherman Antitrust Act"],
    },
  ];
}
