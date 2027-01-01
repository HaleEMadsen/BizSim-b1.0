// Words for everyday friction: instructions that weren't clear, figures that somebody else has,
// people who only want a second, and two meetings at the same hour. What becomes of them is
// decided in friction.js.
{
  /** What the boss sends when they're thinking of something else, by assignment, and what they were really after. */
  const VAGUE = {
    // the CEO's
    "two-numbers": ["The customer number. There seem to be two of them. Can you sort that out?", "one customer figure that can be said aloud on Thursday, and a rule so that there's never a second one"],
    "rate-rise": ["Could you do me something on interest rates? You know. The usual.", "an answer for a director who asked why rates matter to a firm with hardly any debt"],
    "cost-cuts": ["We need to look at costs. Have a look at costs.", "a tenth off the monthly bill, without a customer noticing"],
    insurance: ["The insurance thing's come round again. Thoughts?", "whether to pay for cover against a breach that will probably never happen"],
    moat: ["I keep thinking about what would happen if somebody just copied us. Can you write something?", "honest reasons why a customer would stay, to see if we've got any"],
    "say-no": ["Too many ideas, not enough of us. Have a think and come back to me.", "one project to do properly this year, and what to say to those who lose"],
    scenario: ["Next year. What's going to happen? Put something together.", "the early signs to watch for, not a prediction"],
    "first-mover": ["You've seen what they launched. So?", "whether to rush our own version out, finish it properly, or drop it"],
    "why-buy": ["The website isn't right. Can you look at the top bit?", "why customers really buy, so that the first line says it"],
    segments: ["Can you do some work on our customers? The different sorts.", "which one sort of customer to chase next year"],
    "survey-trap": ["Marketing's got a number for the poster. Is it all right?", "whether the survey proves what the poster would claim"],
    bundle: ["Pricing page. Three of them, apparently. What do you think?", "whether a third plan that nobody buys would help to sell the second"],
    "brand-sponsor": ["There's a boat. I'll need something on the boat.", "a kind way to judge if a sponsorship is worth the money, before the director rings again"],
    "data-breach-plan": ["We ought to have a plan. For the bad thing. Could you start one?", "the first five things to do on the night of a data leak"],
    "no-again": ["The report on Tuesday is no good. Fix it, would you?", "a report that finds why the mistake was possible, not who made it"],
    bottleneck: ["Everybody's asking me for people. Can you look into it?", "where one new hire would make the whole line go faster"],
    automate: ["Somebody told me that we could get a machine to do that. Can we?", "when the program would pay for itself, and what to ask first"],
    "no-owner": ["Communication was a mess when we went down. We need to do something about communication.", "one change, so that somebody always tells the customers"],
    motivate: ["Support. Morale. The bonus didn't do it. Ideas?", "why more pay didn't help, before paying even more"],
    "quiet-meeting": ["That meeting yesterday. Hm. Tell me what you think.", "how to get people to disagree in the room and not afterwards"],
    "culture-slogan": ["I've got the values back from the consultant. Can you do something with them?", "whether to put anything on the wall at all, and what"],
    onboarding: ["We're bad at new people. Could you put a page together?", "what must have happened to a new starter, and by when"],
    "change-resist": ["They're not using the system. Get them to use the system.", "why a third of the staff went back to spreadsheets, and what would bring them along"],
    rumour: ["You'll have heard what's going round. Draft me something.", "what to say to everybody about a sale that isn't happening"],
    "remote-rule": ["Home, office, home, office. I need this to go away. Write something.", "one rule about where people work, and the reason for it"],
    "board-deck": ["The board pack's too long. Make it better?", "which six pages the board should read first"],
    // the CFO's
    "f-variance": ["Some things are over budget. Have a look before lunch, would you?", "which one of three overspends deserves the only hour we've got"],
    "f-covenant": ["Can you check that we're all right with the bank?", "how close to breaking its promises a borrower is, and how bad a year would do it"],
    "f-dso": ["We seem to be waiting for a lot of money. How much is a lot?", "how many days of sales customers are holding, and what faster payment would free"],
    "f-bridge": ["They say that it grew nicely. Did it?", "how much of the growth came from more customers, and how much from price"],
    "f-board": ["The board. Three numbers. You choose.", "the three figures that an owner would lie awake about"],
    "f-board-five": ["That board page has got out of hand. Tidy it up for me?", "five numbers that warn us early, and none that only flatter us"],
    "f-mix": ["Sales went up and the money didn't. Look into that.", "how selling more of the poor plan can lower what we keep"],
    "f-lease": ["The server room needs things. Work out the thing with the things.", "whether buying or renting the machines is cheaper in today's money"],
    "f-plan": ["There's a new pay plan for sales. Let me know what you think.", "what the plan would cost, and what it would tempt people to do"],
    "f-insure": ["The broker's written. Can you deal with the broker?", "which losses we could shrug off, and which would finish us"],
    "f-impair": ["Remember that thing we bought? No, before your time. Is it still all right?", "what an old purchase is worth today, and what we have to admit in the books"],
    "f-spare": ["Suppose that we had too much money. What then?", "where spare cash would do most for the owners"],
    "f-letter": ["I need to write something to everybody. Could you write something to everybody?", "a letter that tells the staff, without jargon, if they're all right"],
    "f-raise": ["When do you go out and raise money? Not us. Somebody. Do me a note.", "the last safe month to begin, given what's in the bank"],
  };

  /** How each sort of boss answers when they're asked, and what they say if they notice by themselves. */
  const CLEARED = {
    mentor: { good: "That's the right thing to ask, and I ought to have said. Here's what I had in mind.", poor: "I'm not sure what you're asking me, and that's my fault for beginning it. What would you need to know before you could start? Try me again.", late: "Let me stop being mysterious. Here it is in full.", self: "I've just read what I sent you. I wouldn't have known what to do with it either. Forgive me. Here's what I meant." },
    coach: { good: "Good! Ask that every time. Here's the picture.", poor: "Help me help you. What do you need from me? What for, what does done look like? Go again.", late: "Right, time out. My pass was bad. Here's all of it.", self: "Hang on. That last message was rubbish. Mine, not yours. Try this." },
    professor: { good: "Quite so. One ought to begin with the purpose, and I began in the middle.", poor: "That question has no handle on it. Ask me what the answer would be used for.", late: "I see that we're circling. Permit me to state the problem properly.", self: "On reflection, my instruction contained a verb and very little else. Here is the rest of it." },
    operator: { good: "Fair. This is what it's for.", poor: "Don't know what you mean. Ask properly.", late: "Quicker if I write it out.", self: "That was too short, even for me. Full version." },
    showman: { good: "Oh, you want the PLOT. Yes. Naturally. Here's the plot.", poor: "Darling, I've no idea what you're asking, and I had no idea what I was asking either. Once more?", late: "Enough suspense. Here's the whole story.", self: "It's just struck me, in the lift, that I told you the title and none of the film. Here." },
    hawk: { good: "At last, somebody who asks. Here.", poor: "If I have to work out your question, I may as well do your job.", late: "I'll spell it out. Once.", self: "It has been pointed out to me that I was unclear. I doubt it. Here it is in small words." },
  };

  /**
   * A figure that somebody else has: whose it is, what it is, and the words in the brief that
   * hold it. In `find`, what stands between the bars is the figure.
   */
  const WAITS = {
    receivables: { who: "Accountant", what: "how much is more than ninety days late", find: (x) => `we've |$${x.v.over}K| more than ninety days late` },
    "lease-or-buy": { who: "IT Support", what: "the rent for the servers", find: (x) => `rent the same capacity for |$${x.v.rent}K a month|` },
    breakeven: { who: "Customer Success Lead", what: "what a customer costs us to serve each month", find: (x) => `each customer costs |$${x.v.cost}| a month to serve` },
    funnel: { who: "Growth Specialist", what: "the share of those people who ended up paying", find: (x) => `Of those, |${x.v.b}%| paid` },
    "incident-credit": { who: "Legal Counsel", what: "what the contract gives them", find: (x) => `The contract gives them |${x.v.pct}% of one month's fee|` },
    queue: { who: "Support Representative", what: "how many questions come in on a Monday", find: (x) => `Support gets |${x.v.in}| questions each Monday` },
    "inventory-laptops": { who: "Office Manager", what: "how many laptops we get through", find: (x) => `We use |about ${x.v.need} a month|` },
    "market-size": { who: "Sales Manager", what: "the share of those firms that have the problem", find: (x) => `|About ${x.v.fit}%| have the problem` },
    "roi-shootout": { who: "Product Manager", what: "what the redesign would earn", find: (x) => `earns |$${x.v.b}K|. A partner` },
    "f-breakeven": { who: "HR Lead", what: "what each seat costs us", find: (x) => `costs us |$${x.v.each}| in lunch` },
    "f-prepay": { who: "Sales Manager", what: "the discount that Sales has in mind", find: (x) => `offer customers |${x.v.off}% off|` },
    "f-units": { who: "Customer Success Lead", what: "how many customers leave each month", find: (x) => `each month, |${x.v.churn}% of our customers| leave` },
    "f-capital": { who: "IT Support", what: "the price of the equipment", find: (x) => `We're spending |$${x.v.cost}K| on new equipment` },
    "f-three": null, // the first one is for finding your feet
    "f-insure": { who: "Office Manager", what: "how many laptops we lose", find: (x, brief) => { const hit = /We lose (about \d+ a year)/.exec(brief); return hit && `We lose |${hit[1]}|`; } },
    "f-makebuy": { who: "Support Representative", what: "how many questions we get", find: (x, brief) => { const hit = /We get (about [\d,]+ a year)/.exec(brief); return hit && `We get |${hit[1]}|`; } },
    "f-split": { who: "Customer Success Lead", what: "how many questions they expect next month", find: (x, brief) => { const hit = /if they get ([\d,]+ questions)/.exec(brief); return hit && `if they get |${hit[1]}|`; } },
  };

  // How they answer a reminder, by what stands out in them.
  const CHASED = {
    soon: { "conscientiousness+": "It's next on my list. I keep a list.", "conscientiousness-": "Oh, THAT. Yes! Was that this week? Give me a minute.", "agreeableness+": "I'm so sorry, it went clean out of my head. You'll have it in a moment.", "agreeableness-": "Fine. You could have said that you were in a hurry.", "neuroticism+": "Oh no. Are you waiting for me? Is everybody waiting for me? Doing it now.", "extraversion+": "You should've come by! On its way.", other: "Right. I'll send it over in a minute." },
    slow: { "conscientiousness+": "I've got three things in front of it. I don't jump queues, not even for myself.", "conscientiousness-": "Yep. Yep. On it. Nearly on it.", "agreeableness+": "Of course! As soon as I can, I promise.", "agreeableness-": "I saw it the first time.", "neuroticism+": "I know, I know. It's been one of those days. Please don't ask me about today.", "extraversion+": "Ha, you and everybody else! Soon.", other: "I'll get to it." },
    again: { "agreeableness+": "Still on my list. I haven't forgotten, honestly.", "agreeableness-": "Asking twice in a minute doesn't make it twice as quick.", "neuroticism+": "I can't do it any faster if you keep asking me!", other: "You've only just asked me." },
    boss: { "agreeableness+": "Goodness, there was no need to copy anybody in. It's coming.", "agreeableness-": "I see that we're copying people in now. Noted. You'll have it.", "neuroticism+": "You told {boss}? You TOLD {boss}? It's coming. It's coming now.", "conscientiousness+": "I had it down for this afternoon, and it said so in my calendar. You'll get it now.", other: "Message received. All of them. It's coming." },
  };
  const SENT = ["Here's what you were waiting for.", "Sorry for the wait.", "You asked for this.", "As promised, more or less when promised."];

  /** People who only want a second. `fits` is how much it's like somebody. */
  const SECONDS = [
    { kind: "chat", fits: (t) => (t.extraversion - 52) / 20, ask: ["Got a sec? You'll like this.", "Quick one! Well. Quickish.", "Are you busy? You don't look busy."], now: ["It was about a wedding, a caterer and a goose. There was no question in it anywhere.", "They'd found a new place for lunch. You've now heard the whole menu, and the prices.", "They told you about their weekend, asked about yours, and answered for you."] },
    { kind: "fret", fits: (t) => (t.neuroticism - 58) / 16, ask: ["Sorry. Sorry. Have you got a second? It's probably nothing.", "Can I ask you something? You won't tell anybody?", "Does this email sound angry to you? Be honest."], now: ["They'd replied to everybody, by mistake, with a thumbs-up. You told them that nobody had noticed. Several people had noticed.", "Somebody senior had said \u201cwe should talk\u201d. You worked out together that it was about parking.", "You read an email aloud in a friendly voice, and it became a friendly email. They thanked you twice."] },
    { kind: "gossip", fits: (t) => (t.gossip - 58) / 16, ask: ["Got a sec? Shut the door. There isn't a door. Lean in.", "You didn't hear this from me.", "Have you heard? You haven't heard."], now: ["It turned out to be about who'd been using whose mug. There are factions.", "It was mostly eyebrows. You're fairly sure that something is going on somewhere.", "They told you what they'd heard, and then watched your face to see what you knew."] },
    { kind: "favour", fits: (t) => (50 - t.conscientiousness) / 16, ask: ["Quick favour. Tiny. Do you know how to make a chart?", "You're good at this sort of thing. Got a second?", "Have you got a minute? I've lost a file, and I think it was the only one."], now: ["You showed them how to do it. They watched your face and not the screen, so you'll be showing them again.", "You found the file. It was called \u201cfinal FINAL use this one\u201d. There were four of those.", "It was tiny, for the first quarter of an hour. They were truly grateful, and they've told others."] },
    { kind: "idea", fits: (t) => (t.openness - 60) / 18, ask: ["Can I try something out on you? It'll take a second.", "What if we didn't have departments? Have you got a moment?", "Strange question. Are you free?"], now: ["They wanted to know what you'd do if email had never been invented. You still don't know, and it's going to bother you all day.", "It was a bad idea with a good one inside it. You told them so. They wrote it down.", "They drew you a diagram. It had an arrow in it that pointed at itself."] },
    { kind: "moan", fits: (t) => (44 - t.agreeableness) / 16, ask: ["Can you explain something to me? Because nobody else can.", "Got a second? I'd like a witness.", "Who do I see about the thermostat?"], now: ["It was the thermostat. It's been the thermostat since last winter.", "They told you exactly what's wrong with the third floor. We haven't got a third floor, and that was part of the complaint.", "You nodded for a while. That seems to have been what was needed."] },
    { kind: "useful", fits: (t, p) => (t.conscientiousness - 58) / 20 + p.regard / 50, ask: ["Have you got a second? It's about something you're working on.", "I'll be quick, I promise. I thought that you'd want to know this."], now: [] },
  ];
  const REPLIES = {
    later: { "conscientiousness+": "\u201cTen minutes. I'll put it in the calendar.\u201d They do.", "agreeableness+": "\u201cOf course! No rush at all.\u201d", "agreeableness-": "\u201cTen of yours, or ten of mine?\u201d", "neuroticism+": "\u201cOh. Yes. It's fine. It's fine.\u201d It isn't altogether fine.", "extraversion+": "\u201cI'll hold you to it!\u201d They're already telling somebody else.", other: "\u201cSure. Ten minutes.\u201d" },
    no: { "conscientiousness+": "\u201cFair enough. I wish that I could say that to people.\u201d", "agreeableness+": "\u201cNo, no, my fault. You're in the middle of something.\u201d", "agreeableness-": "\u201cSuit yourself.\u201d They will, too.", "neuroticism+": "\u201cRight. Sorry. Never mind. Sorry.\u201d You hear them apologize to the printer on the way.", "extraversion+": "\u201cYour loss! It was a good one.\u201d", other: "\u201cAnother time, then.\u201d" },
    ignored: { "agreeableness+": "They waited, and tiptoed off.", "agreeableness-": "They waited. \u201cCharming,\u201d said somebody, to nobody.", "neuroticism+": "They stood there for a while, and then they weren't there.", other: "They waited a little, and went away again." },
    back: { "neuroticism+": "It's been ten minutes. Is it still a bad time?", "agreeableness-": "That's ten. I counted.", "extraversion+": "Knock knock! Ten minutes!", other: "You said ten minutes. Is now all right?" },
  };
  const FORGOTTEN = { "agreeableness+": "You said ten minutes, and I expect that you got buried. It's sorted itself out, so don't worry.", "agreeableness-": "You said ten minutes. I've dealt with it. I'll know for next time.", "neuroticism+": "I didn't like to come back, in case I was bothering you. Was I bothering you? It doesn't matter now.", other: "You said ten minutes earlier. No matter, I've worked it out." };

  /**
   * Two things at the same hour. `a` and `b` are who's holding them: a job title, or "boss".
   * `ways` are [words, worth 0 to 3, what a makes of it, what b makes of it, what happened].
   * The words may use {a}, {b} and {boss}.
   */
  const CLASHES = [
    {
      id: "listen-in", title: "Thursday at two, twice", a: "Product Manager", b: "boss",
      note: { a: "Showing the new version to four people, before anybody else sees it. You said yes last week.", b: "\u201cSit in on my call with the hosting people. You'd only be listening.\u201d It arrived this morning." },
      ways: [
        ["Go to the call. Tell {a} now, and ask for ten minutes of the new version afterwards", 3, 1, 2, "{a} had time to give your chair to somebody from Support, who found two mistakes. You got your ten minutes at four, with nobody else in the room, and asked better questions than you would have at two."],
        ["Ask {boss} if you're needed, as you'd only be listening and you've already said yes to {a}", 2, 3, 0, "\u201cNo, go. I'll tell you about it.\u201d {boss} did tell you about it, in one sentence. It was a call that had something in it, and you'll never quite know what."],
        ["Go to the call. {a} will notice that you're not there", 1, -4, 1, "{a} waited five minutes for you before starting, with four people watching the door. It wasn't mentioned afterwards. That's how you know."],
        ["Half of each", 0, -3, -3, "You left one just before the point and joined the other just after it. You can now describe two meetings and tell nobody what was decided in either."],
      ],
      lesson: "When two things clash, go where you're needed or where it can't be repeated, and tell the other one at once. People forgive a no. They don't forgive an empty chair. Half of each is the only way to miss both.",
    },
    {
      id: "moved", moved: true, title: "\u201cWe've had to move it\u201d", a: "HR Lead", b: "Sales Manager",
      note: { a: "Ten o'clock, half an hour, about how new people are settling in. It's been in the diary for three weeks.", b: "The pipeline review, moved from yesterday to ten o'clock today. The message came at twenty past nine." },
      ways: [
        ["Keep your word to {a}. Tell {b} that you can't at forty minutes' notice, and ask for the two figures you need", 3, 2, 0, "{b} sent the figures before lunch, with a shrug in writing. {a} told you why two of the last four newcomers are thinking of leaving. Nobody else has been told that yet."],
        ["Go to the review, and tell {a} on the way past", 1, -3, 2, "The review was mostly about whose fault it was that it had moved. {a} said that it was quite all right. The next free half hour is in three weeks."],
        ["Ask both of them to move", 1, -2, -2, "Now three people are looking for a slot, and it's twenty past ten."],
        ["Go to neither, and use the time to work", 0, -4, -4, "It was a wonderful hour. You'll be paying for it until spring."],
      ],
      lesson: "Whoever moves a meeting late has no claim on the hour. Be polite about it, and ask for what you'd have got out of the room. Often it was two figures. And if you always give way to whoever moved last, they'll all learn to move last.",
    },
    {
      id: "goodbye", title: "The books, or the goodbye", a: "Controller", b: "Support Representative",
      note: { a: "Four o'clock. Going through the month's figures, with your part in the middle of the list.", b: "Four o'clock, in the break room. Somebody from the team downstairs is leaving after nine years. There's a card, and {b} is collecting." },
      ways: [
        ["Ask {a} today if your part can go first or wait until morning, and go to the goodbye", 3, 1, 3, "{a} took your part at five to four, in four minutes. In the break room somebody who'd been here for nine years told you where three old mistakes are buried. You couldn't have got that from a file."],
        ["Go to the figures, and find the one who's leaving before four to say it properly", 2, 2, 1, "You said it at half past three, at their desk, with nobody else there. They liked it better than the speech. The figures were the figures."],
        ["Go to the goodbye, and tell {a} afterwards", 1, -4, 3, "{a} had stopped at your part and waited. Everybody looked at the line with your name on it for quite some time."],
        ["Sign the card, and get on with something else", 0, -3, -2, "Your signature was next to somebody who'd drawn a little boat. You weren't at either, and both of them noticed."],
      ],
      lesson: "Ask which of the two can be had again. Figures will still be there in the morning. A last afternoon won't. But ask before, not after. It cost one sentence, and it saved a roomful of people from looking at an empty line.",
    },
    {
      id: "last-session", title: "The last session, or lunch", a: "Legal Counsel", b: "boss",
      note: { a: "The yearly training on handling people's data, at noon. It's the last session. Whoever hasn't done it by Friday goes on a list.", b: "\u201cCome to lunch. There's somebody I'd like you to meet.\u201d Noon." },
      ways: [
        ["Tell {boss} that it's the last session and there's a list, and ask which they'd rather have you do", 3, 1, 2, "\u201cA list? With my office on it? Go, go. Come for coffee at one.\u201d You did both. {boss} hadn't known, and would have been the one to explain it."],
        ["Go to the training, and send your apologies for lunch", 2, 3, -1, "You're now fully trained. The person at lunch was interesting, says {boss}, and won't be back until autumn."],
        ["Go to lunch, and hope that the list is a manner of speaking", 1, -4, 2, "It wasn't. It was a table with four columns, and it went to {boss} on Monday with one name on it."],
        ["Join the training on your phone, under the table", 0, -4, -4, "It asked you a question aloud. In the restaurant. The whole table learned that a customer's birthday counts as personal data."],
      ],
      lesson: "If two of your masters want the same hour, don't decide it alone and in silence. Tell the senior one what it costs, in one sentence, and let them choose. They can't weigh what they haven't been told. Half the time they'd no idea.",
    },
    {
      id: "own-fault", title: "You've said yes twice", a: "Marketing Lead", b: "Engineering Lead",
      note: { a: "Three o'clock. You said yes on Monday.", b: "Three o'clock. You said yes on Tuesday, from memory." },
      ways: [
        ["Tell {b} straight away that you'd double-booked yourself, and offer two other times", 3, 1, 1, "\u201cI do that every week,\u201d said {b}, and took the second one. It was over in a minute. You kept the promise that you'd made first."],
        ["Tell {b} that something urgent has come up", 1, 1, -3, "It works until about ten past three, when {b} walks past the glass and sees the something urgent eating biscuits with {a}."],
        ["Put them both in the same meeting", 1, -2, -2, "They were polite. {a} talked about colours to somebody who thinks in dependencies. Neither got what they'd come for, and each thinks that the other one asked for it."],
        ["See who turns up", 0, -3, -4, "Both. At once. From opposite ends of the corridor."],
      ],
      lesson: "It was your own mistake, so say so, early and in one line. The first promise stands, and the second gets a choice of times. An excuse has to be remembered. The truth doesn't. And check the calendar before you say yes, not after. Everybody learns that one with witnesses.",
    },
    {
      id: "dentist", moved: true, title: "The dentist, or the meeting that moved", a: "boss", b: "Office Coordinator",
      note: { a: "The heads' weekly meeting has jumped from Tuesday to today at four. You had one point to make in it.", b: "Your dentist, at four. {b} squeezed you in as a favour, through a cousin, after you'd spent a week chewing on one side." },
      ways: [
        ["Tell {boss} now that you can't, and send your point in two lines", 3, 1, 1, "{boss} read your two lines out, and they were agreed in less time than it would have taken you to say them. The tooth has been dealt with."],
        ["Move the dentist, and go", 2, 1, -2, "Your point came up last and took a minute. The next appointment is in nineteen days. {b}'s cousin would like it known that this was a favour."],
        ["Go to the meeting for ten minutes, and then run", 1, -1, 0, "You made your point standing up with your coat on. It was agreed, largely so that you'd sit down or leave."],
        ["Go to the dentist, and say nothing", 0, -4, 1, "\u201cWe'll come to your point,\u201d said {boss}, to an empty chair, and then everybody looked at the chair."],
      ],
      lesson: "You're allowed to have teeth. What a meeting needs from you is nearly always smaller than you: a figure, a yes, two lines. Send that, and say plainly that you can't come. A clear no at noon beats a mystery at four.",
    },
  ];
  // How whoever was stood up takes it, beyond what the case says.
  const STOOD_UP = { "agreeableness+": "{x} says that it doesn't matter, and probably means it.", "agreeableness-": "{x} hasn't said anything. {x} usually says something.", "neuroticism+": "{x} has been wondering all day what they'd done to offend you.", "conscientiousness+": "{x} wrote it down.", "conscientiousness-": "{x} was late to it as well, so it may pass." };

  Object.assign(globalThis, { VAGUE, CLEARED, WAITS, CHASED, WAIT_SENT: SENT, SECONDS, SECOND_REPLIES: REPLIES, FORGOTTEN, CLASHES, STOOD_UP });
}
