// Conversations nobody wants to have. The decision is made before anyone sits down, and it
// stands whatever happens. How it's said is all that can go well or badly. At first the
// player sits beside whoever is doing the talking; later they do it themselves.
//
// `by` is who holds it: a job title, "boss" for the CEO, or "own" for the person's own boss.
// `who` weighs the staff for the part, and `outside` is somebody who doesn't work here.
// `w` has { p, first, name, by, v }: the person, whoever is talking to them, and the dice.
{
  const low = (value, to = 60) => Math.max(0.05, (to - value) / to);
  const staff = (p) => (p.job.rank < 3 && p.job.dept !== "lobby" ? 1 : 0);
  const junior = (p) => (p.job.rank === 1 && p.job.dept !== "lobby" ? 1 : 0);
  // What nearly every one of them comes down to.
  const LOOKS = ["said it plainly, and early|decid|decision|let you go|letting|ending|last day|not going to|won't be|have to tell", "gave the real reason|because|reason|why|since", "let them react and listened|hear|understand|listen|take your time|sorry|see that", "was clear about what happens next|next|by friday|today|tomorrow|week|in writing|will send"];

  const HARD = [
    { id: "not-good-enough", title: "Letting somebody go", by: "own", helper: "HR Lead", who: (p) => staff(p) * low(p.traits.competence, 62) ** 2, area: "people", leaves: true, lead: true,
      decided: (w) => `${w.name} is being let go, from the end of the month. It's for poor work, not misconduct. ${w.first} had a written warning three months ago and an improvement plan since.`,
      facts: (w) => [`Two of the four targets in the plan were missed, and one was missed by a long way.`, `${w.v.weeks} weeks' pay, and health cover to the end of next month.`, "A plain reference with dates and job title."],
      bounds: "It isn't up for discussion, and you can't offer more money or another job.",
      open: (w) => `Thanks for coming, ${w.first}. I'm going to say the hard part first. We're ending your employment, from the end of the month.`, reason: "In the spring we agreed on four targets. Two of them weren't met. I said then what would follow, and I'd be doing you no favours if I pretended now that I hadn't.",
      hold: ["I hear you. The decision's made, and it won't change today. What I can do is make sure that you leave properly.", "I'm not going to argue about each week of it. We've done that together, and it's in the notes you had."], close: (w) => `You'll have all of it in writing this afternoon: the date, ${w.v.weeks} weeks' pay, and whom to ring. Take the rest of the day.`,
      gripes: ["Nobody trained me for half of what was in that plan.", "I did better last month. You said so yourself, in the corridor."],
      craft: ["The decision came in the second sentence. Everything before it would only have been suspense.", "The reason was given once and never defended. Every extra reason is something new to argue with.", "Pay, date and paper were ready before anybody sat down."],
      ceo: "Say it in the first minute, in words that can't be mistaken for anything else: 'we're ending your employment'. One reason, given once. Then stop talking, which is the hard part. Don't defend, don't bargain, and don't say how difficult it is for you. End with what happens next, on paper.", teach: ["Severance", "Performance improvement plan", "Due process"] },

    { id: "expenses", title: "The hotel that wasn't", by: "HR Lead", helper: "Controller", who: (p) => staff(p) * low(p.traits.integrity, 60) ** 2.2, area: "law", leaves: true, lead: true,
      decided: (w) => `${w.name} is being dismissed today for false expense claims: ${w.v.count} of them, worth $${w.v.sum.toLocaleString("en-US")}.`,
      facts: (w) => [`One hotel closed for good in the spring. ${w.first} claimed for two nights there in the summer.`, `${w.first} was asked about it in writing last week, and answered that it "must be a mix-up".`, "The receipts have been checked by somebody who doesn't work with them."],
      bounds: "Stick to what's proved. Don't say 'thief' or 'fraud', don't mention the police, and don't discuss anybody else's expenses.",
      open: (w) => `${w.first}, this is about the expense claims that we wrote to you about. We've finished looking into them. We're ending your employment today.`, reason: "Two of the receipts are from a hotel that had already closed. You had the chance to explain, and the explanation doesn't account for them.",
      hold: ["I'm only going to talk about these claims. I won't discuss anyone else's.", "If you've something that we haven't seen, send it in writing by Friday and it will be read. The decision stands meanwhile."], close: () => "Somebody will go with you to collect your things. We'll post anything that you forget, and the letter will explain how to appeal.",
      gripes: ["Everybody rounds up. You think the VPs don't?", "I'm owed far more than that in overtime that nobody ever paid me."],
      craft: ["Only proved facts were used, and no names were called. 'These receipts are from a closed hotel' can't be sued. 'You're a thief' can.", "Two people were in the room, so that there were two memories of it.", "'Everyone does it' was neither argued with nor accepted. It'll be looked into on another day."],
      ceo: "Facts only: dates, receipts, the hotel. Never the word 'fraud', because you'd have to prove what was in somebody's head. Don't be drawn on what others do. Be civil to the last second, partly because it's right and partly because a second person is taking notes.", teach: ["Expense fraud", "Due process", "Internal controls"] },

    { id: "paid-less", title: "They found out what the other one earns", by: "own", helper: "HR Lead", who: (p) => junior(p) * (0.4 + Math.max(0, p.traits.competence - 40) / 60), area: "people", lead: true,
      decided: (w) => `${w.name} has found out that a newer colleague doing the same job is paid $${w.v.gap}K a year more. It's true. There will be a review of pay for the whole team, finished in six weeks. There's no rise today.`,
      facts: () => ["The colleague was hired in a dearer year. It wasn't about merit.", "Staff are allowed by law to compare their pay. Nobody has broken a rule.", "If the review finds a gap that we can't explain, it will be put right and backdated."],
      bounds: "You can't promise a rise, or a sum. You can promise the review and the date.",
      open: (w) => `${w.first}, you asked about pay. You're right about the difference, and I'm not going to pretend otherwise.`, reason: "The other offer was made in a year when we had to pay more to get anybody. That explains it. It doesn't make it fair, so we're looking at the whole team, and it will be done in six weeks.",
      hold: ["I can't give you a number today, and if I did I'd be making it up.", "You won't be in any trouble for having asked. You're allowed to ask."], close: () => "Six weeks from today, in this room, with the result. I'll put the date in your calendar before you're back at your desk.",
      gripes: ["I trained them! I showed them where the files were!", "So if I'd walked out and applied again, I'd be paid more. Is that the lesson?"],
      craft: ["The fact was admitted at once. Denying it would have cost far more than the gap.", "Nobody was told off for comparing pay. In the United States that's protected by law.", "No sum was promised, but a date was, and dates are what people remember."],
      ceo: "Admit what's true straight away. Give the real reason without calling it a justification. Promise only what's yours to promise, and put a date on it. Never ask how they found out: it's the first thing everybody asks, and it says that the crime was knowing.", teach: ["Pay equity", "Salary compression", "Procedural justice"] },

    { id: "passed-over", title: "Not you, this time", by: "own", who: (p) => (p.job.rank === 1 ? 1 : 0.4) * staff(p) * (0.3 + p.traits.extraversion / 100), area: "people", lead: true,
      decided: (w) => `${w.name} applied for the team lead's job and isn't getting it. An outside candidate is.`,
      facts: (w) => [`${w.first}'s own work is as good as anybody's.`, "In the interviews, all three panel members marked the same weakness: giving other people clear direction.", "The new lead starts in a month, and will be told that ${first} applied only if ${first} agrees."].map((t) => t.replaceAll("${first}", w.first)),
      bounds: "You can't hint that they'll surely get the next one.",
      open: (w) => `I wanted you to hear this from me, and before anyone else. You haven't got the job, ${w.first}. We've offered it to someone from outside.`, reason: "It isn't your work. It's that all three of us came away not knowing how you'd tell somebody else what to do when they didn't want to do it.",
      hold: ["I could tell you that it was very close. It was fairly close. It'd be more use to you to know what decided it.", "I won't promise you the next one. I'll promise you a way to practise before it."], close: () => "Take a day or two. Then I'd like you to run the next release from start to finish, with two people under you, and I'll tell you honestly how it went.",
      gripes: ["I've been doing half of that job for a year without the title.", "So I get to train my own boss. Lovely."],
      craft: ["They heard it privately, before the building did.", "One real reason was given, and it was something that can be learned.", "'Next time, for certain' was never said. It's the kindest lie in management, and the most expensive."],
      ceo: "Tell them first, tell them in person, and give the one reason that really decided it. Then offer something they can do about it, with a date. If you leave them thinking it was a coin toss, they learn nothing. If you tell them they'll get the next one, you've signed a cheque for somebody else to cash.", teach: ["Constructive feedback", "Succession planning", "Expectation management"] },

    { id: "outage-customer", title: "A customer who has lost a day", by: "Customer Success Lead", outside: "customer", area: "market", lead: true,
      decided: (w) => `Our product was down for ${w.v.hours} hours on the last day of ${w.name}'s quarter, and it was our own mistake. They get a month free and a written account of what went wrong. Nothing more.`,
      facts: (w) => [`A change was put live on a Friday, untested. That's what did it.`, `${w.first}'s company pays us $${w.v.fee.toLocaleString("en-US")} a month and is up for renewal in the autumn.`, "It's fixed. The rule about Fridays is new, and real."],
      bounds: "You can't promise that it'll never happen again, and you can't pay for the business they say they lost.",
      open: (w) => `${w.first}, thank you for taking the call. We were down for ${w.v.hours} hours on the worst day of your quarter, and it was our fault.`, reason: "We put a change live without testing it. That shouldn't have happened, and I'm not going to dress it up.",
      hold: ["I can't pay for the sales you lost, and I'd rather say so now than let you hope.", "I'd be lying if I told you that it could never happen again. I can tell you exactly what we've changed."], close: () => "By tomorrow noon you'll have a page from us: what broke, why, and what's different now. The free month is on your next bill. And here's my own number.",
      gripes: ["I had eleven people sitting there looking at a spinning wheel. Eleven. On the thirtieth.", "Your status page said that everything was fine. It was green! I took a photograph of it!"], cue: ["Who's that with you? Is that somebody who can fix something, or somebody who writes down how sorry you are?"],
      craft: ["The fault was admitted in the second sentence, with no 'if' in it. 'We're sorry if you were affected' has started more fires than it's put out.", "The customer was allowed to finish. The first anger lasts about ninety seconds if nobody feeds it.", "What wouldn't be done was said out loud, so that nobody could feel cheated later."],
      ceo: "Own it in one breath, with no 'if' and no 'but'. Let them finish. Tell them what broke in words that they'd use, what you've changed, and what they'll get. Say what you won't do before they ask twice. Never blame the engineers: to a customer, we're one person.", teach: ["Service recovery", "Crisis communication", "Service recovery paradox"] },

    { id: "sold-a-dream", title: "They were promised something we don't make", by: "VP of Sales & Marketing", outside: "customer", area: "market", lead: true,
      decided: (w) => `${w.name} was told by one of our salespeople that a feature existed. It doesn't, and it isn't going to. They can leave their contract without a penalty and have the last ${w.v.months} months back.`,
      facts: () => ["It's in an email from us, so there's no arguing about what was said.", "The salesperson has been spoken to. That's not for the customer to hear about.", "There's a rival that does make it. We'd rather say so."],
      bounds: "Don't hint that we might build it. Don't discuss the salesperson.",
      open: (w) => `${w.first}, I've read the email that you were sent. You were told that we had something that we haven't got. We're not going to build it either, and you should have known that before you signed.`, reason: "It was our mistake, not a misunderstanding. So you're free to go without any penalty, and we'll return what you've paid.",
      hold: ["I won't discuss anybody by name. It came from us, and so it's mine.", "If you need that feature, there's a company that does it well. I'll send you their name."], close: () => "You'll have the release and the refund in writing today. If you stay, stay for what it does now.",
      gripes: ["I put my name to this. I stood up in front of my own board and showed them your brochure.", "Six months! Do you know what it costs to move two hundred people twice?"], cue: ["You. Off the record. Did they all know?"],
      craft: ["The email was accepted at face value. Quibbling over the wording would have confirmed everything they thought of us.", "Nobody was thrown under the bus. The customer learned that it's one company.", "They were told about a rival. It costs a sale, and it's the only thing in the whole talk that they'll repeat to others in our favour."],
      ceo: "Give it to them straight: we said it, it isn't so, and it won't be. Let them out without a fight and give the money back. It hurts for a quarter. Holding a customer to a contract that they signed because of something untrue hurts for years, and there's a legal word for it as well.", teach: ["Misrepresentation", "Overselling", "Reputation management"] },

    { id: "hygiene", title: "A personal matter", by: "HR Lead", who: (p) => junior(p) * low(p.traits.conscientiousness, 65) ** 1.5 * (p.remote ? 0 : 1), area: "people", lead: true,
      decided: (w) => `Several people have mentioned, unkindly, that ${w.name} smells. Somebody has to tell ${w.first}, in private, before it turns into a joke. That's all this is.`,
      facts: () => ["Nobody's in trouble.", "It could be anything: health, money, a broken boiler, a new medicine. It's not our business to guess.", "There's a shower on the second floor that hardly anybody knows about."],
      bounds: "Don't say who mentioned it, or how many. Don't ask about their health.",
      open: (w) => `This is awkward, ${w.first}, so I'll be quick. I've noticed a strong body odour over the last few weeks. I'd want to be told, so I'm telling you.`, reason: "There may well be a good reason, and you needn't tell me what it is. I only want you to know.",
      hold: ["I'm not going to say who's noticed. It doesn't matter, and it wouldn't help.", "It isn't a complaint and it's not going in any file."], close: () => "If there's something that we can make easier, hours or anything else, come and find me. There's a shower on the second floor, too. That's all. I won't bring it up again unless you do.",
      gripes: ["Oh God. How long? Has everyone been talking about it?", "The water's been off at my flat for two weeks. I thought that I was managing."],
      craft: ["It took two minutes. Kindness was in the shortness.", "It was said as 'I've noticed', so there was nobody to go and hate.", "No guesses were made about the cause. It might have been illness, and then it's also a matter of law."],
      ceo: "Private, short and plain. Name it, because 'some people have concerns' makes them guess, and they'll guess worse. Say 'I've noticed', never 'people say'. Offer help without asking for the reason, and then never mention it again. If you find it unbearable to say, imagine finding out that everybody knew and no one told you.", teach: ["Active listening", "Empathy", "Discretion"] },

    { id: "star-warning", title: "Brilliant, and unbearable", by: "boss", helper: "VP of People & Legal", who: (p) => staff(p) * low(p.traits.agreeableness, 58) ** 2 * (0.2 + p.traits.competence / 100), area: "management", lead: true,
      decided: (w) => `${w.name} is getting a formal written warning for how they treat people. If it happens again within six months, they go, however good the work is.`,
      facts: (w) => [`On the 9th, ${w.first} called a colleague "a waste of a chair" in front of six people.`, "Two others have asked not to work with them.", `${w.first}'s work is among the best we have, and everyone knows it, ${w.first} included.`],
      bounds: "It's a warning, not a dismissal. Don't trade it against how good the work is.",
      open: (w) => `${w.first}, this is a formal warning, and it'll be in writing. It isn't about your work. It's about how you speak to people.`, reason: "On the ninth you called somebody a waste of a chair in front of six people. That's one of three. If there's another in the next six months, you'll leave, and your results won't save you.",
      hold: ["Your numbers are excellent. They're also not what we're talking about.", "You needn't like them. You need to be able to be in a room with them."], close: () => "Read the letter tonight, not here. Tomorrow I'd like you to tell me what you're going to do differently, and I'd like it to be specific.",
      gripes: ["They were wrong. Was I supposed to let them be wrong?", "Take me off that account and see what happens to your quarter."],
      craft: ["One incident, with a date and the exact words. 'You've got an attitude' would have been an opinion, and opinions can be argued with.", "The good work was admitted and then set aside. It was never put on the scales.", "The consequence was said out loud. A warning without one is a chat."],
      ceo: "Exact words, exact day. Praise the work once and then put it down, because if you weigh it against the behaviour, you've told them the price. Say what will happen next time, and be sure that you mean it. Everybody they've ever shouted at is waiting to find out whether you do.", teach: ["Toxic high performer", "SBI model", "Organizational culture"] },

    { id: "redundant", title: "It isn't about you", by: "own", helper: "HR Lead", who: (p) => staff(p) * (p.age === "young" ? 0.7 : 1), fit: (c) => (c.cutting ? 5 : c.burning ? 1.2 : 0.3), area: "management", leaves: true, lead: true,
      decided: (w) => `${w.name}'s job is being cut to save money. ${w.first} has done nothing wrong. The last day is the end of the month.`,
      facts: (w) => [`${w.v.weeks + 4} weeks' pay, health cover for three months, and help with finding work.`, `The choice was made by role, using the same written rule for everybody. ${w.first}'s role was one of those that went.`, "Others are hearing the same this week. They haven't all been told yet."],
      bounds: "Don't say who else is going. Don't say 'we may be able to bring you back'.",
      open: (w) => `${w.first}, I've bad news. We're cutting some jobs to save money, and yours is one of them. Your last day is at the end of the month.`, reason: "It's the job and not you. We chose by role, by a written rule, and yours fell on the wrong side of it.",
      hold: ["I can't tell you who else, because they haven't all been told. You'd want the same for yourself.", "I'd like to say that we'll have you back. I don't know that, so I won't."], close: (w) => `The letter has all of it: ${w.v.weeks + 4} weeks' pay, three months' health cover, and somebody who's good at helping people to find work. Go home if you'd like to. Nobody will think anything of it.`,
      gripes: ["Two months ago you told us that everything was fine. In this room.", "So who chose the rule?"],
      craft: ["'It's the job, not you' was said once, and only because it was true. Never say it if it's really about the person.", "No hope was offered that wasn't real. False hope keeps people from looking for work.", "The rule had been written down before the names were. That's what will be asked about if it ever comes to a court."],
      ceo: "First sentence: bad news. Second: your job is one of those we're cutting. No history of the market. Tell them that it's the role, tell them how it was chosen, and stop there. Don't speak of how hard this is for you. You'll go home tonight with a job.", teach: ["Reduction in force", "Severance", "Survivor syndrome"] },

    { id: "drink", title: "Ten in the morning", by: "HR Lead", helper: "VP of People & Legal", who: (p) => staff(p) * low(p.traits.conscientiousness, 65) * (0.3 + p.traits.neuroticism / 100) * (p.remote ? 0 : 1), area: "people", lead: false,
      decided: (w) => `${w.name} came in yesterday smelling of alcohol, unsteady, at ten in the morning. ${w.first} is going home on full pay for the rest of the week, and has to see the company's doctor before coming back.`,
      facts: () => ["Two people saw it, and wrote down only what they saw.", "Nobody here is qualified to say what the cause was.", "There's a confidential helpline, and using it doesn't go on any file."],
      open: (w) => `${w.first}, I'm worried about you. Yesterday at ten you were unsteady, and you smelled of alcohol. Two of us noticed.`, reason: "I'm not telling you what it was, because I don't know. But you can't work like that, and I can't pretend I didn't see it.",
      hold: ["I'm not asking you to explain it to me. I'm asking you to see somebody who's good at this.", "Your job's here on Monday, provided that you've seen the doctor. That's all there is to it."], close: () => "There's a taxi downstairs. Here's the number for the helpline. They don't tell us who rings. We'll talk on Monday.",
      gripes: ["It was cough medicine. It was one glass at breakfast. It was somebody's birthday.", "You drink. I've seen you. At the summer thing."], cue: ["You saw me yesterday. Go on. Did I look drunk to you?"],
      craft: ["Only what was seen was said: unsteady, smell, ten o'clock. The word 'alcoholic' never came up.", "Three different excuses in one breath were allowed to pass without comment.", "A taxi had been called. Nobody who may have been drinking is sent home to drive."],
      ceo: "Say what you saw, never what you think it means. You're not a doctor and you're not a judge. Send them home safely, make coming back depend on one clear thing, and hand over the help without a speech.", teach: ["Duty of care", "Confidentiality", "Direct observation"] },

    { id: "walks-out", title: "An offer from somewhere else", by: "boss", who: (p) => staff(p) * (0.1 + Math.max(0, p.traits.competence - 45) / 55), area: "people", leaves: true, lead: false,
      decided: (w) => `${w.name} has an offer from a rival for $${w.v.gap + 14}K more. We're not matching it. ${w.first} will be leaving, and I'd like it to end well.`,
      facts: () => ["We've looked at it. Matching it would put the whole team's pay out of line.", "Of those who take a counter-offer, a good many are gone within the year anyway.", "They know our plans for the spring, and they've signed a promise to keep them to themselves."],
      open: (w) => `Congratulations, ${w.first}. I mean it. I'm not going to match it, and I'd rather tell you so now than have you wait all week.`, reason: "If I paid you that, I'd have to look four other people in the eye who do the same work. I can't, so I won't.",
      hold: ["I'm not angry. I'd have gone to see what else there was, too, at your age.", "What would have made you stay? I'm asking because of the next person, not to change your mind."], close: () => "Two weeks. Write down what's only in your head. And ring me in a year. I'd like to know how it turned out.",
      gripes: ["I told you in January that I was bored. In January!", "I had to get another offer before anyone here would even talk about money."],
      craft: ["The answer came at once. Making somebody wait for a no is a way of being cruel without noticing.", "There was no sulking. People who leave well come back, send customers and tell the truth about you.", "One question was asked for the company's sake: what would have made you stay?"],
      ceo: "Say no quickly and wish them well, sincerely. Don't bargain unless you'd have paid it anyway. Ask what would have kept them, and really listen, because it's the only honest exit interview you'll ever get. The time to keep somebody was six months ago.", teach: ["Counter-offer", "Retention", "Tacit knowledge"] },

    { id: "project-dies", title: "A year's work, cancelled", by: "own", helper: "boss", who: (p) => (["coo", "sales"].includes(p.job.dept) ? 1 : 0.1) * staff(p) * (0.3 + p.traits.conscientiousness / 100), area: "management", lead: true,
      decided: (w) => `The project that ${w.name} has worked on for a year is being stopped today. ${w.first} keeps the job and moves to other work on Monday.`,
      facts: () => ["Of forty customers who tried it, three came back for a second go.", "The work was good. Nobody wanted the thing.", "The team will be told this afternoon."],
      bounds: "It's not being paused, and it isn't coming back. Don't say 'for now'.",
      open: (w) => `${w.first}, sit down for a second. We're stopping the project. Today, and for good. You're staying, and your job's safe.`, reason: "Forty customers tried it, and three came back. It was well made. It turns out that nobody needed it.",
      hold: ["I'm not going to say 'paused'. I'd be sparing myself, not you.", "You did the work well. I should have asked the customers sooner. That part's mine."], close: () => "The team hears at three. I'd like you to be there, and to say something if you want to. On Monday we'll talk about what you'd like to do next.",
      gripes: ["Three more months. That's all I asked for. Three months!", "I missed my sister's wedding for the launch."],
      craft: ["'Your job's safe' came in the first breath. Until people know that, they hear nothing else.", "It was called dead, not paused. People go on working on paused things at night.", "The boss took the blame for the part that was the boss's."],
      ceo: "Two facts first: it's over, and you're not. Then the evidence, in one line. Praise the work without pretending that it could still be saved. Say 'stopped', because 'on hold' is how the living dead are made. And give them something to do on Monday.", teach: ["Sunk cost", "Product sunset", "Escalation of commitment"] },

    { id: "supplier", title: "Fifteen years of business", by: "Office Manager", helper: "Controller", outside: "supplier", area: "operations", lead: true,
      decided: (w) => `We're ending our contract with ${w.name}, who has supplied the office for years. The new firm costs a third less. There are ${w.v.weeks * 5} days' notice, and we'll pay every bill that's outstanding.`,
      facts: (w) => ["They've been late with four deliveries out of the last ten.", `We're about a fifth of ${w.first}'s trade.`, "It's decided. They had a chance to quote again, and didn't."],
      bounds: "Don't invite a new price: it's too late for that. Don't tell them who won it.",
      open: (w) => `${w.first}, I'd rather say this in person than send it. We're not renewing. The contract ends in ${w.v.weeks * 5} days.`, reason: "It's the price and the deliveries. Four in the last ten were late. We asked everybody for a fresh quotation in the spring, and we never heard from you.",
      hold: ["I can't take a new price now. It wouldn't be fair to those who sent theirs in on time.", "I won't say who it is. I wouldn't tell them about you, either."], close: () => "Send me everything that we owe, and it'll be paid this week, not in sixty days. And I'll gladly write you a reference about the years when it went well.",
      gripes: ["I came out in the snow for you people. New Year's Day. Nobody else would've come.", "I've a van and two lads who think they've got a job."], cue: ["You look about my son's age. Is this how they teach you to do it now?"],
      craft: ["It was done face to face, with somebody who'd earned that much.", "The reasons were things that had happened, with a number, and not 'going in a different direction'.", "Paying early cost us nothing, and to a small firm it's worth more than any sentence."],
      ceo: "A supplier's a person with a payroll. Tell them in person, give the real reasons, and don't invite a haggle that you can't honour. Pay what you owe quickly. It's a small town, whichever town you're in.", teach: ["Vendor risk", "Accounts payable", "Bargaining power"] },
  ];

  /** Somebody turns to the player, who was only there to watch. */
  const ASIDE = {
    title: "Somebody turned to you", area: "people", critical: 1, looks: ["short|\\.", "human, without taking sides|sorry|hard|hear|understand|difficult|see", "didn't undercut whoever was speaking|not mine|decision|leave|can't|isn't for me|listen", "true|don't know|honest|yes|no"],
    write: "Two sentences at most, said aloud in a tense room. They were there to watch and learn, not to speak. A good answer is brief, honest and kind, promises nothing, gives no opinion on the decision and doesn't contradict whoever is leading. Declining politely is a good answer. A speech, a joke, a promise or gossip is a bad one.",
    ceo: "When you're there to watch and somebody turns to you, say one true, kind thing and hand it back. 'I'm here to listen. I'm sorry, this is hard.' That's all. Don't give an opinion, don't promise anything, and don't fill the silence because you can't bear it.",
  };

  Object.assign(globalThis, { HARD, HARD_LOOKS: LOOKS, HARD_ASIDE: ASIDE });
}
