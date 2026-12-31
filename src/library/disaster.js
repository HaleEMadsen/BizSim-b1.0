// The worst morning in the company's life, which one career in fifteen or so has in it: which
// kind it is depends on the season. It is all made up, and the verdict says so. What it does to
// the money is in ledger.js, under strike().
//
// `x` in the words: o is the boss, om the office manager, coo, cfo and hr are first names, firm
// the company. `stories` take the place of the quarter's big question: see story-winner.js for
// the fields. "%what%" in them is what happened, in a word or two.
{
  const F = "finance", S = "strategy", P = "people", O = "operations", C = "communication", L = "law";

  globalThis.DISASTERS = [
    {
      id: "ice", months: [12, 1, 2], what: "the roof", title: "The roof", left: "snow", over: "The night the roof came in",
      scenes: [
        (x) => `It snowed for three days, and on the fourth night it rained on top. At ten to four in the morning the roof over Operations gave up. It took the ceiling with it, and the ceiling took the server room.`,
        (x) => `Nobody was in the building. ${x.om} says so for the third time, to nobody in particular, holding the clipboard from the fire drill. It's the only thing that anybody thought to bring.`,
        (x) => `The backups were in the building too. There's a copy elsewhere. It's nineteen days old, and it has never been tested. ${x.coo} says this very quietly.`,
      ],
    },
    {
      id: "flood", months: [3, 4, 5], what: "the flood", title: "The river", left: "mud", over: "The week the river came in",
      scenes: [
        (x) => `The river hasn't come over the road since 1962, and there's a plaque to say so. The plaque is under water.`,
        (x) => `It came in by the front door, like everybody else. It went through the lobby, down into the basement, and put out the server room at twenty past five. ${x.om} drove in when the alarm rang, and stood in the yard up to the knees with a mop. The mop was a gesture.`,
        (x) => `The service is down for every customer that ${x.firm} has. ${x.coo} has found a copy of the data in another city. It's nineteen days old, and nobody has ever tried to start the company from it.`,
      ],
    },
    {
      id: "tornado", months: [6, 7, 8], what: "the tornado", title: "Four minutes", left: "glass", over: "The day of the tornado",
      scenes: [
        (x) => `It was on the ground for four minutes. It crossed a car park, two fields and the corner of our building, and left the café next door without a scratch. The café is open. It's giving away coffee, which nobody can taste.`,
        (x) => `It came at a quarter to seven in the evening, and there were two people in the building. Both were in the stairwell, because ${x.om} makes everybody practise. They're fine. One of them had gone back for a charger, and has been told what ${x.om} thinks of that.`,
        (x) => `The Operations side has no windows, no power and rather more sky than it had on Monday. The servers were on that side. ${x.coo} has a copy that's nineteen days old, and a look that nobody has seen before.`,
      ],
    },
    {
      id: "storm", months: [9, 10, 11], what: "the hurricane", title: "The tail of a hurricane", left: "leaves", over: "The night of the hurricane",
      scenes: [
        (x) => `They'd said that it would turn out to sea. Sixty miles off, it changed its mind. By midnight it had taken the power from half the county, and one of the trees in the yard had come to work through the wall of Operations.`,
        (x) => `Nobody was hurt. Everybody had been sent home at noon, and some of them had complained about it. ${x.om} hasn't mentioned that yet, and will.`,
        (x) => `The generator ran for six hours, as promised, and then stopped, as promised. The rain found the server room at about seven. There's a copy of the data in another state. ${x.coo} says it's nineteen days old. Then ${x.coo} says it again, more slowly.`,
      ],
    },
  ];

  /** Around the table in the one dry room, a few hours later. [who, words] */
  globalThis.DISASTER_TABLE = {
    lines: (x) => [
      ["hr", "Everybody's accounted for. I've rung all of them. Two cried, and one asked whether the deadline still stood."],
      ["coo", "The service is down for everyone. I can start it again from the old copy, and customers lose nineteen days of their work. Or I can try to dry out the disks, and it might take a week, or for ever."],
      ["sales", "The phones haven't stopped. I've told people that it's a brief interruption."],
      ["cfo", `There's ${x.$(x.c.cash)} in the bank. We're insured. The insurer has sent a form, and it wants the serial numbers of things that no longer have any numbers on them.`],
      ["o", "Thank you. One thing at a time, then. I'd like to hear it from somebody who hasn't been up all night."],
    ],
    ask: "Customers have been ringing since six. What's the first thing that we do?",
    pick: [
      ["Tell every customer the truth this morning: what's lost, what isn't, and when they'll hear from us next", 3, "They can plan around bad news. They can't plan around silence. The time of the next call is worth more than the apology."],
      ["Get the service running first, and tell them once there's something good to say", 1, "It's what everybody wants to do. It'll take days, and by then they've heard it from somebody else, with extra water in it."],
      ["Say that it's a brief interruption, until we know more", 0, "We know enough. When \u201cbrief\u201d reaches Thursday, nobody believes the next thing either."],
      ["Ring the insurer, and touch nothing until they've been", 1, "Take photographs of everything, certainly. But customers leave faster than insurers arrive."],
    ],
    looks: ["the people first, then customers", "telling the truth early", "saying when you'll speak again"],
    ceo: "People first, and that's done. Then the truth, early, with a time on it. \u201cWe've lost up to nineteen days of your work. Here's what we know. You'll hear from me again at four.\u201d Then ring at four, even if there's nothing new. In a disaster you can't give people their data back by noon. You can give them somebody who does what they said, at the hour that they said it.",
    silent: "Nobody blames you. It's been a long night, and it's only nine o'clock.",
  };

  // What arrives in the weeks after. `k` counts months from the day itself. `who` is a job title,
  // or "o" for the boss.
  globalThis.DISASTER_POST = [
    { k: 0, who: "Office Manager", subject: "Where to sit", text: (x) => `Good morning, everybody.\n\nThe building has been declared safe, by a man with a ladder and a tie. Operations is roped off. Whoever's desk was there will share with whoever they've been avoiding.\n\nHelmets are by the front door. They're all the same size. So, it turns out, are none of you.` },
    { k: 0, who: "o", subject: "What we owe people", text: (x) => `I've told the board. I've told the bank. I'd like you to hear it from me and not from the lift.\n\nWe've lost something like a third of our revenue, in one night. Some of it will come back. We can pay everybody this month and next. After that it depends on what we do between now and then.\n\nI don't want bravery. I want lists.\n\n${x.o}` },
    { k: 1, who: "VP of People & Legal", subject: "Who's still here", text: (x) => `Some people are leaving, and I can't blame them. Two have said that they'll stay without pay until the summer. I've said no, and written down their names.\n\nIf somebody at the next desk goes quiet, ask them how it is at home. For some of us it wasn't only the office.` },
    { k: 2, who: "Chief Financial Officer", subject: "The insurer", text: (x) => `The insurer has been. He was very sorry. He photographed a chair for eleven minutes.\n\nThey'll pay about a third of a quarter's revenue, and they'll pay it when they've finished their questions, and that's in about nine months. The policy covers \u201csudden\u201d and not \u201cgradual\u201d. I've sent him a photograph of Tuesday and a photograph of Wednesday.` },
    { k: 4, who: "Customer Success Lead", subject: "One of them came back", text: (x) => `A customer who left in the first week rang today. The other firm answers the phone on the ninth ring and doesn't know their name.\n\nThey said: \u201cYou told us the truth when it cost you.\u201d I've printed it out. It's on the fridge.` },
    { k: 9, who: "Chief Financial Officer", subject: "It's here", text: (x) => `The insurance money arrived this morning. I looked at it for some time.\n\nIt doesn't make us whole. It makes us solvent, and I'll never again be rude about solvent.` },
    { k: 12, who: "Office Manager", subject: "A year ago today", text: (x) => `It's a year. There'll be a cake at four, and a fire drill at some point that I shan't mention.\n\nThe backup was tested this morning, as it is every Monday. It's nineteen minutes old.` },
  ];

  /** The big questions of the quarters after. The third to the fifth take the place of others that no longer make sense. */
  globalThis.DISASTER_STORIES = [
    { area: O, place: 1, critical: 3, title: "What do we save first?",
      brief: (x) => `You know what the building looks like, so I'll skip that. We've people and money enough to do two of these things properly this month, and not five: bring the service back from the old copy, ring every customer by hand, find somewhere to sit, chase the insurer, and keep building the new version.\n\nRevenue was ${x.$(x.q(Math.max(1, x.c.n - 1)).revenue)} last quarter. We expect ${x.$(x.q(x.c.n).revenue)} in this one. What do we do first, what waits, and who tells the ones who wait?`,
      calc: [["How much of last quarter's revenue is gone, in percent", (x) => (1 - x.q(x.c.n).revenue / x.q(Math.max(1, x.c.n - 1)).revenue) * 100, "%"]],
      pick: [["The service and the customers. Everything else waits, and is told so", 3, "The two that stop the bleeding. A thing that's been told it must wait is already half organised."], ["All five, with a smaller team on each", 0, "Five things half done is the same as none, with more meetings."], ["The insurer first, since that's where the money is", 1, "It's money in nine months. The customers are leaving this week."], ["The new version: it's our future", 0, "There has to be somebody left to sell it to."]],
      looks: ["what stops the losses first|customer|service|back up|restore|bleed", "saying what waits|wait|later|not now|stop|postpone|pause", "a person's name on each|who|name|owner|responsib|in charge|one person"],
      views: { coo: "I can bring it back from the old copy in two days. Then somebody has to tell people that their last nineteen days didn't happen.", sales: "The big ones will wait a week if somebody rings them. Not an email. A voice.", cfo: "Every week that we're down costs more than the roof did.", hr: "Nobody has slept. Whatever you choose, choose it by lunch, and send half of them home." },
      ceo: "The service, and the customers. I've put one name on each. Everything else has been told that it's waiting, by me, in person, and it took a quarter of an hour. When everything's urgent, the job is to decide what isn't. The insurer can photograph things without us, and the new version will keep. It has kept for a year already.",
      teach: ["Triage", "Business continuity"], basis: "invented" },
    { area: F, place: 1, critical: 3, title: "Thirteen weeks",
      brief: (x) => `There's ${x.$(x.c.cash)} in the bank${x.c.debt > 0 ? `, and we owe ${x.$(x.c.debt)}` : ""}. The insurer pays in the autumn of never. The bank says that it might lend us more, and would like to know how we'll live until then, week by week, for the next thirteen.\n\nTell me what goes on that page, what we stop paying, and whom we go on paying whatever happens.`,
      pick: [["Every payment in and out by week, wages first, and a call to each supplier before we're late", 3, "The bank lends to people who know their own Thursdays. And a supplier who has been rung will usually wait."], ["The yearly budget, updated", 1, "It says that we're fine in December. The trouble is in March."], ["Stop paying suppliers, and see who complains", 0, "They all do, on the same day, and then nobody delivers."], ["Cut every department by a fifth", 1, "Quick, and fair in the way that rain is fair. We need some of them more than before."]],
      looks: ["week by week|week|thirteen|13|daily|timing|when", "wages first|wage|salar|payroll|staff|people", "ringing creditors before it's late|supplier|landlord|call|ring|terms|ask|bank"],
      views: { cfo: "Profit is an opinion this quarter. I look at the bank balance every morning, before coffee.", coo: "There are four suppliers I can't live without. I'd pay those four and write to the rest by hand.", hr: "If the wages are a day late, we'll lose the ones who could go anywhere. They're the ones we need.", sales: "Two customers have offered to pay the year in advance. I nearly hugged them. One of them, I did." },
      ceo: "Thirteen weeks on one page: what comes in, what goes out, and on which day. Wages first, always, and the tax people second. They've no sense of humour. Then I rang each supplier myself, before we were late. Of nineteen, seventeen gave us longer. Nobody had ever rung them before. A company doesn't die of losses. It dies on the day that it can't pay for something.",
      teach: ["Runway", "Liquidity"], basis: "invented" },
    { area: S, place: 2, title: "Never again, but how much?",
      brief: () => "The insurer will cover us again, at three times the price. Operations wants a second set of everything in another state, running all the time. It would've saved us. It costs as much every year as nine people. How much should a company pay for something that'll probably never happen twice?",
      pick: [["A tested copy in another place, and insurance for what we couldn't survive", 3, "Pay to survive it, not to not notice it."], ["Everything double: we've seen what it costs", 1, "We'd be ready for the last disaster, and too poor for the next."], ["Nothing: it's one in a hundred years", 0, "So was the last one. The river hasn't read the statistics."], ["The insurance alone", 1, "It pays for the building. Nobody insures nineteen days of somebody else's work."]],
      looks: ["how likely times how bad|likel|chance|probab|risk|odds|expected", "what we couldn't survive|surviv|ruin|fatal|worst|afford", "testing the backup|test|practi|drill|backup|copy|recover"],
      views: { coo: "It isn't the copy that costs money. It's knowing that the copy works.", cfo: "I can pay for one big thing or five small ones. I'd like to know which of them keeps me awake.", sales: "Customers ask about it now, in the first meeting. There's a right answer, and it isn't 'trust us'.", hr: "Practise it. People remembered the stairwell because we'd made them stand in it." },
      ceo: "There are two sorts of risk: the ones that hurt and the ones that finish you. Pay for the second and live with the first. So: a copy in another state, started up from cold every Monday, and insurance for whatever would ruin us. Not two of everything. We could've had that for the price of a printer, and I'd been told so. I had it on a list.",
      teach: ["Expected value", "Risk of ruin"], basis: "invented" },
    { area: P, place: 2, title: "Those who stayed",
      brief: (x) => `There are ${x.c.heads} of us now. Some of those who stayed did three people's jobs for a year. Others kept their heads down and did one, a bit slowly. There's money for something, though not for much. Do I give everybody the same, reward the ones who carried us, or keep it for the rainy day we've just had?`,
      pick: [["Something small for everyone, and something real for those who carried it, with the reason said aloud", 3, "People can bear unequal. What they can't bear is unexplained."], ["The same for all: we were in it together", 1, "It's kind, and three people will notice what it says about their year."], ["Nothing yet. They have jobs, after all", 0, "They'll have them elsewhere by spring."], ["A bonus for the heads, who'll share it out as they see fit", 0, "It'll be seen as fit to keep."]],
      looks: ["fairness and saying why|fair|explain|why|reason|transparen|openly", "who'd be hard to replace|replace|lose|leave|keep|retain|key", "thanks beyond money|thank|time off|holiday|recogni|name"],
      views: { hr: "I kept a list of who did what. I started it the first morning. Nobody else has seen it.", cfo: "I can find a week's wages for everybody, or two months' for six people. Not both.", coo: "One of mine slept here for eleven nights. He hasn't mentioned it. I'm mentioning it.", sales: "Don't call it a bonus. Call it what it is." },
      ceo: "A week's pay for everybody, and for seven people a good deal more, with a letter from me that says thank you, and what for. I couldn't have replaced any of them. I told the whole company that I'd done it, and why. Two people were cross, and came to ask. After that they weren't cross any more, or not with me. Secrets about money last about a fortnight, and then they come out with interest.",
      teach: ["Retention", "Procedural justice"], basis: "invented" },
    { area: C, place: 2, title: "The story we tell",
      brief: () => "A newspaper wants to write about us: the little company that came back. Sales wants it on the front page of everything. The lawyer would like us never to mention it again. What do we say about it from now on, and what don't we say?",
      pick: [["What happened, what we got wrong, and what we changed, in that order", 3, "The middle one is what makes them believe the other two."], ["That we came through it stronger than ever", 1, "Everybody says so. It's what a firm says when it's weaker."], ["Nothing at all, on legal advice", 1, "Then somebody else tells it, and they weren't here."], ["That it could have happened to anyone", 0, "It happened to us, and our copy was nineteen days old."]],
      looks: ["admitting the mistake|mistake|wrong|admit|should have|fault|backup|copy", "what's different now|change|now|test|since|different|learn", "the customer's side|customer|they lost|their|people"],
      views: { sales: "It's the best story we've ever had. It was a bit expensive.", hr: "Ask the people who are in it before you print their names.", cfo: "Stick to figures that are in the report. I'd not want to be braver in the paper than in the accounts.", coo: "If you tell it without the nineteen days, I'll write in." },
      ceo: "We told it with the nineteen days in it, and said whose mistake that was: mine. The lawyer went pale. But every customer who reads it is asking one thing: would they tell me? Now they know. Nobody ever trusted a company because it had no accidents. They trust it because of what it said the morning after.",
      teach: ["Crisis communication", "Transparency"], basis: "invented" },
  ];

  /** Big questions that make no sense for a company that's lately lost a third of itself. */
  globalThis.DISASTER_MOOT = ["The expensive party", "Money left over", "Borrowing money we don't need", "Selling shares at the top", "Paying it back early"];
}
