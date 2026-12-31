// What the heads of department are really after. None of them says it. It shows in small things
// that somebody saw, in an email that's slightly too reasonable, and in what keeps happening.
//
// How far they'd go depends on their integrity: `straight` people want the same things and say
// so, `grey` ones arrange them, and `crooked` ones cheat. Each step is something done. `tell`
// is who noticed and what they'd say: "mate" works for them, "rival" is another head, and the
// others are jobs. A second text is how it sounds third hand. `mail` is all that the player gets
// without asking. In the words, r.a is the head, r.b the rival, r.c their best person, and r.o
// the CEO. The company's results never depend on any of it.
{
  const he = (p) => (p.sex === "woman" ? "she" : "he");
  const his = (p) => (p.sex === "woman" ? "her" : "his");
  const him = (p) => (p.sex === "woman" ? "her" : "him");
  const over = (value, middle) => Math.max(0.1, 1 + (value - middle) / 40);

  globalThis.AMBITIONS = [
    {
      id: "empire", label: "More people under them", terms: ["Parkinson's law", "Empire building"],
      weight: (p) => over(p.traits.extraversion, 50) * over(60, p.traits.competence),
      lesson: "Parkinson's law: work swells to fill the people there are to do it. An official wants to multiply subordinates and not rivals, and officials make work for each other. So don't ask whether a team is busy. Everybody's busy. Ask what would stop if it were half the size.",
      truth: { straight: (r) => `${r.a.name} wanted a bigger department, thought that it was needed, and said so with figures.`, grey: (r) => `${r.a.name} wanted a bigger department, because in ${his(r.a)} experience nobody has ever been promoted for running a small one well.`, crooked: (r) => `${r.a.name} wanted the biggest department in the building, and had been paying for a contractor who didn't exist to make the workload look right.` },
      straight: [
        { tell: [["controller", (r) => `${r.a.name} has asked for two more people, with a page of figures, and a line at the end saying what'll be dropped if the answer's no. I've never seen that line before.`]] },
        { tell: [["mate", (r) => `${r.a.name} was told no about the extra people. ${he(r.a) === "she" ? "She" : "He"} told us the same afternoon, and what we'd stop doing.`]] },
      ],
      grey: [
        { tell: [["controller", (r) => `${r.a.name} asked for two more people the week after the workload fell. The form says "growing demand".`, (r) => `${r.a.name} wants to double the department.`]] },
        { mail: (r) => ["A small change in our department", `Hello all,\n\nTo serve you better, we've moved from one team with a lead to two teams with a lead each, a deputy lead to help the leads agree, and a weekly meeting for the three of them.\n\nNothing changes for you. If you used to ask one person, please now ask both.\n\n${r.a.first}`], tell: [["mate", (r) => `I used to do one job. Now I do half of it, and spend the rest telling ${r.a.first}'s two deputies what I've done.`]] },
        { ask: "mention", tell: [["hr", (r) => `Every job advert that ${r.a.name} sends me has the word "strategic" in it. The last one was for somebody to update a spreadsheet.`]] },
      ],
      crooked: [
        { tell: [["controller", (r) => `${r.a.name}'s department pays a contractor whom nobody has met. The invoices are always for the same amount, and they're always one page.`, (r) => `Half of ${r.a.name}'s department doesn't exist.`]] },
        { tell: [["mate", (r) => `I was asked to add the contractor's hours to my own report. I've never had an email from this contractor. I asked ${r.a.first} what they look like, and ${he(r.a)} said, "Busy."`]] },
      ],
    },
    {
      id: "credit", label: "The credit for things", terms: ["Impression management", "Self-serving bias"],
      weight: (p) => over(p.traits.extraversion, 45) * over(55, p.traits.agreeableness),
      lesson: "Credit moves upward and blame moves down, unless somebody stops it. The cure is dull: names on documents, and thanking people in front of others. Someone who says \u201cwe\u201d about successes and \u201cthey\u201d about failures is telling you everything.",
      truth: { straight: (r) => `${r.a.name} wanted to be thought well of, and went about it by naming whoever had done the work.`, grey: (r) => `${r.a.name} wanted the credit, whoever's it was, and mostly got it by being in the room when the work arrived.`, crooked: (r) => `${r.a.name} wanted the credit, and had been taking other people's names off their work before sending it up.` },
      straight: [
        { tell: [["mate", (r) => `${r.a.name} put my name on the front of the report. I had to look twice.`]] },
        { tell: [["mate", (r) => `${r.o} praised ${r.a.name} for something, and ${he(r.a)} said, "That was ${r.c.first}." Just like that, in front of everybody.`]] },
      ],
      grey: [
        { mail: (r) => ["A good result", `All,\n\nYou'll have heard that the new process has saved everyone about a day a week. It's something I've believed in for a long time.\n\nMany people were involved, and I'd like to thank them.\n\n${r.a.first}`], tell: [["mate", (r) => `That process that ${r.a.name} wrote to everybody about was ${r.c.name}'s. ${r.a.first} was against it until it worked.`]] },
        { tell: [["rival", (r) => `Watch ${r.a.name} in meetings. When it went well it's "we", and when it didn't it's "they".`]] },
        { ask: "forward", tell: [["mate", (r) => `${r.a.name} likes to "present things upward" for us. That's the last we hear of them.`]] },
      ],
      crooked: [
        { tell: [["mate", (r) => `The file that ${r.a.name} sent to ${r.o} is mine. My name was in the footer on Tuesday, and on Wednesday it wasn't.`, (r) => `${r.a.name} steals everything ${he(r.a)} signs.`]] },
        { tell: [["it", (r) => `I'm not supposed to look at these things, but the document history says that ${r.a.name} opened that file, deleted the author, and closed it. The whole visit took forty seconds.`]] },
      ],
    },
    {
      id: "chair", label: "The CEO's job", terms: ["Machiavellianism", "Succession planning"],
      weight: (p, crew, boss) => over(p.traits.competence, 50) * over(55, p.traits.agreeableness) * (crew.isEnemy(p, boss) ? 2 : 1),
      lesson: "Nobody who wants the throne attacks the king. They're loyal in public, sorry in private, and always on hand when something goes wrong. Machiavelli would have told you to watch who gets thanked for bad news. Wanting the job isn't a sin, and every company needs somebody who does. How they go about it is the interview.",
      truth: { straight: (r) => `${r.a.name} wanted to run a company one day, had told ${r.o} so, and was trying to deserve it.`, grey: (r) => `${r.a.name} wanted ${r.o}'s job, and was making sure that when the board thought of a replacement they'd think of ${him(r.a)}.`, crooked: (r) => `${r.a.name} wanted ${r.o}'s job, and had been feeding one of the directors private figures to help it along.` },
      straight: [
        { tell: [["hr", (r) => `${r.a.name} asked me what ${he(r.a)}'d need to learn to run a company. Not hinting. ${r.o} knows, too.`]] },
        { tell: [["rival", (r) => `${r.a.name} disagreed with ${r.o} to ${r.boss.sex === "woman" ? "her" : "his"} face today, and then went out and backed the decision. I'd vote for that.`]] },
      ],
      grey: [
        { tell: [["desk", (r) => `${r.a.name} had lunch with one of the directors on Thursday. The diary said "dentist".`, (r) => `${r.a.name} is taking over in the spring. The board has already decided.`]] },
        { tell: [["rival", (r) => `${r.a.name} is always so sorry about ${r.o}'s mistakes. ${he(r.a) === "she" ? "She" : "He"} brings them up specially, to be sorry about them.`]] },
        { ask: "opinion", mail: (r) => ["Supporting the CEO", `Friends,\n\n${r.o} has a great deal to carry just now, and I think that we ought to protect ${r.boss.sex === "woman" ? "her" : "him"} from the detail. If something's going wrong, do bring it to me first, and I'll choose the moment.\n\nWe're lucky to have a leader with so much vision.\n\n${r.a.first}`] },
      ],
      crooked: [
        { tell: [["controller", (r) => `One of the directors rang me to ask about a figure that isn't out yet. I've shown it to two people. One was ${r.o}, and the other was ${r.a.name}.`, (r) => `${r.a.name} is selling our figures to the board.`]] },
        { tell: [["it", (r) => `${r.a.name}'s account sent the draft board papers to a private address at eleven at night. I noticed because of the size.`]] },
      ],
    },
    {
      id: "budget", label: "To keep their budget", terms: ["Use-it-or-lose-it spending", "Budgetary slack"],
      weight: (p) => over(p.traits.conscientiousness, 45),
      lesson: "If what you don't spend is taken away, only a fool saves. That isn't greed, it's the rule doing what rules do. Look at spending in the last month of the year, and at budgets that are met exactly. Nobody's that good. Somebody padded it, and then somebody spent the padding.",
      truth: { straight: (r) => `${r.a.name} wanted to keep a budget that ${he(r.a)} thought was right, and argued for every line of it in the open.`, grey: (r) => `${r.a.name} wanted next year's budget to be no smaller than this year's, and spent what was left over to prove that it was needed.`, crooked: (r) => `${r.a.name} wanted to keep the budget, and had been paying a supplier early for work that hadn't been done, so as to have the money waiting there next year.` },
      straight: [
        { tell: [["controller", (r) => `${r.a.name} handed back money before the end of the year. I rang to ask whether it was a mistake.`]] },
        { tell: [["rival", (r) => `${r.a.name} fought me for an hour about the budget, and showed me every line. I lost. I didn't even mind.`]] },
      ],
      grey: [
        { mail: (r) => ["Before the year closes", `Team, and anyone who can help,\n\nWe have a little left to spend and three weeks to spend it in. If there's a chair, a screen, a course or a subscription that you've been too modest to ask for, this is the moment for immodesty.\n\nPlease don't reply to all.\n\n${r.a.first}`], tell: [["controller", (r) => `${r.a.name}'s department spends nearly a fifth of its year in the last month of it. It isn't the season for anything.`]] },
        { tell: [["mate", (r) => `We've got eleven new screens in a cupboard. We're nine people.`, (r) => `${r.a.name} has a secret room full of computers.`]] },
        { ask: "needed", tell: [["controller", (r) => `I asked ${r.a.name} what would happen with ten percent less. ${he(r.a) === "she" ? "She" : "He"} named the one thing that ${r.o} loves most. They always do.`]] },
      ],
      crooked: [
        { tell: [["billing", (r) => `I've paid one of ${r.a.name}'s suppliers for work dated next March. When I asked, I was told that it was "a timing matter".`, (r) => `${r.a.name} pays people for nothing.`]] },
        { tell: [["controller", (r) => `One of ${r.a.name}'s suppliers rang to ask what we'd like them to do with the money they're holding for us. I hadn't known that anybody was holding any.`]] },
      ],
    },
    {
      id: "quiet", label: "To keep something from coming out", terms: ["Normalization of deviance", "Bad-news filter"],
      weight: (p) => over(p.traits.neuroticism, 45) * over(60, p.traits.competence),
      lesson: "Bad news loses something at every desk it passes on the way up. \u201cIt's failing\u201d becomes \u201cthere are concerns\u201d and arrives as \u201con track\u201d. When a report has no problems in it, the problem is the report. Go down two floors and ask whoever does the work.",
      truth: { straight: (r) => `${r.a.name} had a failure on ${his(r.a)} hands, was ashamed of it, and told ${r.o} all the same.`, grey: (r) => `${r.a.name} had a piece of work that was failing, and wanted nobody to notice until it either worked or belonged to somebody else.`, crooked: (r) => `${r.a.name} had a failure to hide, and had changed the dates on a report to hide it.` },
      straight: [
        { tell: [["mate", (r) => `${r.a.name} looked awful on Monday, went in to see ${r.o}, and came out looking better. ${he(r.a) === "she" ? "She" : "He"} had owned up to something, I think.`]] },
        { tell: [["rival", (r) => `${r.a.name} put ${his(r.a)} own late project at the top of the list this week, in red. I nearly dropped my cup.`]] },
      ],
      grey: [
        { mail: (r) => ["Our monthly update", `All,\n\nEverything's on track.\n\nOne or two dates have been brought into line with where we are.\n\n${r.a.first}`], tell: [["mate", (r) => `That update from ${r.a.name}, with everything on track? They moved the track.`, (r) => `Nothing in ${r.a.name}'s department works at all.`]] },
        { tell: [["mate", (r) => `I've been asked not to talk about the late project outside the team. Not told. Asked, very nicely, twice.`]] },
        { ask: "redirect", tell: [["rival", (r) => `I asked ${r.a.name} a plain question about dates, and got a ten-minute answer. I counted the dates in it. None.`]] },
      ],
      crooked: [
        { tell: [["legal", (r) => `Two copies of one of ${r.a.name}'s reports have reached me. Same report, same signature, and a different date on it.`, (r) => `${r.a.name} forges documents.`]] },
        { tell: [["mate", (r) => `${r.a.first} asked me to resend a warning that I sent in the spring, "with today's date, for the file". I sent it. I shouldn't have.`]] },
      ],
    },
    {
      id: "pet", label: "To save a favourite project", terms: ["Sunk cost fallacy", "Escalation of commitment"],
      weight: (p) => over(p.traits.openness, 45) * over(p.traits.conscientiousness, 40),
      lesson: "People defend what they've begun, and more so once others can see it failing. Each further month is cheap beside what's been spent, and that's the trap. Before a project starts, write down what would make you stop it. Nobody can write that sentence halfway through.",
      truth: { straight: (r) => `${r.a.name} loved a project that wasn't working, and in the end stopped it ${r.a.sex === "woman" ? "herself" : "himself"}.`, grey: (r) => `${r.a.name} had a project that ought to have been stopped a year ago, and was keeping it alive under other names.`, crooked: (r) => `${r.a.name} had a project that ought to have been stopped, and was charging its costs to somebody else's budget so that nobody would see the total.` },
      straight: [
        { tell: [["mate", (r) => `${r.a.name} has written on the wall what would make ${him(r.a)} give up on the project. There's a date on it.`]] },
        { tell: [["controller", (r) => `${r.a.name} has stopped that project of ${his(r.a)}. The date on the wall came, and that was that. We had cake.`]] },
      ],
      grey: [
        { tell: [["mate", (r) => `The project that was cancelled in the spring is still going. It's called "exploration" now.`]] },
        { mail: (r) => ["Introducing Project Phoenix", `All,\n\nI'm pleased to announce Project Phoenix. Some of you may notice a likeness to Project Horizon, and to the Lighthouse programme before it. It has the same team, the same aim and the same room.\n\nWhat's different is the energy.\n\n${r.a.first}`], tell: [["controller", (r) => `Every report on ${r.a.name}'s project says that it needs one more quarter. I've got five of them.`]] },
        { ask: "backing", tell: [["rival", (r) => `Ask ${r.a.name} what the project has cost so far, and you'll hear what it would cost to stop. It isn't the same question.`]] },
      ],
      crooked: [
        { tell: [["billing", (r) => `Some of the hours on ${r.a.name}'s project are being charged to ${r.b.name}'s department. ${r.b.first} has no idea.`, (r) => `${r.a.name} is spending ${r.b.name}'s money.`]] },
        { tell: [["rival", (r) => `My budget's over, and I haven't bought anything. Half of what's in it belongs to a project I've never been asked about. The code on it is ${r.a.name}'s.`]] },
      ],
    },
    {
      id: "friends", label: "To look after their friends", terms: ["Cronyism", "Kickback"],
      weight: (p) => over(p.traits.agreeableness, 45) * over(p.traits.gossip, 45),
      lesson: "Favouritism seldom feels like corruption to the one doing it. It feels like loyalty. The signs are dull: one supplier who's never compared with another, invoices a little under the limit that needs a second signature, and jobs filled before they're advertised. The rule for it is dull too. Whoever chooses mustn't be whoever pays.",
      truth: { straight: (r) => `${r.a.name} was asked to do a favour for a friend, wrote it down where everybody could see it, and left the choice to somebody else.`, grey: (r) => `${r.a.name} was filling the place with ${his(r.a)} own people, because friends don't ask questions.`, crooked: (r) => `${r.a.name} was sending work to a firm that belonged to ${his(r.a)} brother-in-law, and part of what we paid came back to ${him(r.a)}.` },
      straight: [
        { tell: [["legal", (r) => `${r.a.name} came to tell me that a cousin of ${his(r.a)} had put in for a contract, and to ask to be kept out of it. I've waited nine years for somebody to do that unasked.`]] },
        { tell: [["controller", (r) => `${r.a.name}'s cousin didn't get the contract. ${he(r.a) === "she" ? "She" : "He"} found out when the rest of us did.`]] },
      ],
      grey: [
        { tell: [["hr", (r) => `The last three people that ${r.a.name} wanted to see for a job had all worked with ${him(r.a)} before. The advert went up after the interview.`]] },
        { tell: [["mate", (r) => `There are two kinds of people in our department: those who were at ${r.a.name}'s wedding, and those who do the late shifts.`]] },
        { ask: "vouch", mail: (r) => ["A warm welcome", `All,\n\nPlease welcome an old friend of mine, who'll be helping us for a while in a role that we're still putting a name to.\n\nI've known them for fifteen years, so there was no need for the usual formalities.\n\n${r.a.first}`] },
      ],
      crooked: [
        { tell: [["billing", (r) => `One of ${r.a.name}'s suppliers always bills us for just under the amount that needs a second signature. Nine times now. I can do sums.`, (r) => `${r.a.name} is on the take.`]] },
        { tell: [["desk", (r) => `The man who runs that supplier signed the visitors' book on Friday. He put "family" under the reason for his visit, crossed it out, and wrote "meeting" with ${r.a.name}.`]] },
      ],
    },
    {
      id: "bonus", label: "To hit the number on their bonus", terms: ["Goodhart's law", "Side letter"],
      weight: (p) => over(p.traits.conscientiousness, 45) * (p.job.dept === "sales" ? 2.4 : 1) * (p.job.dept === "cfo" ? 1.5 : 1),
      lesson: "When a measure becomes a target, it stops being a good measure. People aren't wicked. They do what they're paid for, including the parts that nobody meant. So before you set a target, spend five minutes thinking how you'd cheat it. Somebody else will spend longer.",
      truth: { straight: (r) => `${r.a.name} had a bonus tied to one figure, thought that it was a silly figure, and asked for it to be changed.`, grey: (r) => `${r.a.name} had a bonus tied to one figure, and was seeing to that figure and nothing else.`, crooked: (r) => `${r.a.name} had a bonus tied to one figure, and had signed a private letter letting a customer out of the contract that made it. Finance found it before the quarter was closed, so the published figures were right.` },
      straight: [
        { tell: [["hr", (r) => `${r.a.name} asked me to change ${his(r.a)} own bonus. Not to raise it. ${he(r.a) === "she" ? "She" : "He"} said that it was teaching ${him(r.a)} to do the wrong thing.`]] },
        { tell: [["mate", (r) => `We missed the target by a hair, and we could have fudged it. ${r.a.name} said to write down what it was.`]] },
      ],
      grey: [
        { tell: [["mate", (r) => `In the last week of every quarter ${r.a.name} has us doing three weeks' work, and the week after that we do nothing at all.`]] },
        { mail: (r) => ["What counts this quarter", `Team,\n\nA reminder of what counts this quarter. It's the number. If you're doing something that doesn't move the number, ask yourself whether it could wait until the first of next month.\n\nCustomers with problems can also wait until the first of next month.\n\n${r.a.first}`], tell: [["controller", (r) => `${r.a.name}'s number has come in within half a percent of the bonus line four times running. Nature isn't that tidy.`]] },
        { ask: "round", tell: [["rival", (r) => `Ask ${r.a.name} about anything that isn't in ${his(r.a)} bonus. Go on. Watch ${his(r.a)} eyes.`]] },
      ],
      crooked: [
        { tell: [["legal", (r) => `A customer of ours has quoted a letter to me that says they may leave whenever they like. It isn't in our files. The signature on it is ${r.a.name}'s.`, (r) => `${r.a.name}'s customers aren't real.`]] },
        { tell: [["controller", (r) => `One of the contracts behind ${r.a.name}'s number has a second page that ${he(r.a)} asked me not to file. I've kept a copy. I haven't slept.`]] },
      ],
    },
    {
      // It looks like a plot, and it's a kindness.
      id: "duty", label: "Nothing for themselves", terms: ["Fundamental attribution error", "Discretion"],
      weight: (p) => over(p.traits.integrity, 60) * over(p.traits.agreeableness, 45),
      lesson: "Not everybody who shuts a door is plotting behind it. We explain our own oddities by our circumstances, and other people's by their character. Before you decide what somebody's up to, look for the dull explanation, and then for the kind one.",
      truth: Object.fromEntries(["straight", "grey", "crooked"].map((way) => [way, (r) => `${r.a.name} wasn't after anything. Somebody in the department was very ill, had asked for it to be kept quiet, and ${r.a.first} was covering the work without telling anybody why.`])),
      grey: [
        { tell: [["mate", (r) => `${r.a.name} keeps shutting the door and taking calls. The rota has been changed three times, and nobody will say why.`, (r) => `${r.a.name} is planning to sack somebody.`]] },
        { mail: (r) => ["Some changes to who does what", `All,\n\nI'm taking on some of the team's work myself for the next few months. I can't go into the reason, and I'd be grateful if people didn't guess at it aloud.\n\nIf something of yours is late, blame me.\n\n${r.a.first}`], tell: [["controller", (r) => `${r.a.name} has moved some hours about, and won't tell me what for. ${he(r.a) === "she" ? "She" : "He"} asked me to trust ${him(r.a)}. It's an odd thing to put on a form.`]] },
        { tell: [["hr", (r) => `I know what ${r.a.name} is doing, and I can't tell you. I'll say this: I hope that somebody does it for me one day.`]] },
      ],
    },
  ];
  // Who can afford to be plain about it is plain in the same way.
  const duty = globalThis.AMBITIONS.at(-1);
  duty.straight = duty.grey;

  /** A small favour that would help it along. It always sounds harmless. `what` is what it was for. */
  globalThis.FAVOURS = {
    mention: { subject: "If it comes up", text: (r) => `You're in and out of ${r.o}'s office, so I wondered. If it comes up, would you mention how stretched we are down here? No need to say that I asked. It'd sound better from somebody neutral.`, done: (r) => `You told ${r.o} how stretched they were. They weren't.` },
    forward: { subject: "Send it my way first?", text: (r) => `I hear good things about what you're writing for ${r.o}. When it touches my area, would you send it to me first? I'll make sure that it lands well. I'm good at that.`, done: (r) => `You sent your work through ${r.a.first}, and some of it arrived with ${r.a.first}'s name on it.` },
    opinion: { subject: "Between ourselves", text: (r) => `You see ${r.o} closer than any of us. How's ${r.boss.sex === "woman" ? "she" : "he"} holding up? I only ask because I worry. Anything that struck you, however small. It goes no further, of course.`, done: (r) => `You told ${r.a.first} how ${r.o} was holding up. It went a good deal further.` },
    needed: { subject: "A line from you", text: (r) => `Could you drop me a line saying that what we do is useful to the CEO's office? Two sentences. It's for my own file, more or less.`, done: (r) => `Your two sentences were on the first page of ${r.a.first}'s budget request, in bold.` },
    redirect: { subject: "Questions about our dates", text: (r) => `If ${r.o} asks you about our dates, would you send the question on to me, and say that it's being looked at? It saves everybody a muddle. We're bringing a few things into line.`, done: (r) => `You sent the questions back to ${r.a.first}, so ${r.o} heard about the delay two months later than ${r.boss.sex === "woman" ? "she" : "he"} might have.` },
    backing: { subject: "You've got a good eye", text: (r) => `You've got a good eye, so you'll have seen what our project could become. It needs one more quarter. If you happened to say something of the kind to ${r.o}, I wouldn't forget it.`, done: (r) => `You spoke up for one more quarter. It got two.` },
    vouch: { subject: "A friend of mine", text: (r) => `There's somebody I'd love to bring in. You'd like them. Would you say to ${r.o} that you've met them, and that they seem sound? You will meet them, so it's only a matter of the order.`, done: (r) => `You vouched for somebody you'd never met, because ${r.a.first} asked.` },
    round: { subject: "How you put it", text: (r) => `When you write up our figures for ${r.o}, would you give the total and leave out the breakdown? It only confuses people, and it's a very good total.`, done: (r) => `You left out the breakdown. It was the only interesting part.` },
  };
  /** What the player may answer. */
  globalThis.FAVOUR_REPLIES = [
    ["along", "Of course. Happy to help."],
    ["ask", "I might. What's it for?"],
    ["no", "I'd rather stay out of it. I hope that you'll understand."],
  ];
}
