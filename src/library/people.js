// The general library, part two: running people, and the trouble they get into.
{
  const LIBRARY = (globalThis.LIBRARY = globalThis.LIBRARY || []);
  const M = "management", P = "people";
  const add = (id, area, rest) => LIBRARY.push({ id, area, ...rest });

  add("week", M, { q: [1, 6], size: 1, title: "My week, please",
    brief: "I've eleven requests for my time and room for five. Put them in order. I'd like to see how you think, so don't be polite.",
    rank: { ask: "Most deserving of my time first.", items: ["A large customer who is thinking of leaving", "A head of department who has asked to talk privately", "Preparing for the board meeting", "Interviewing the final candidate for a senior job", "Checking the new product with real users", "A supplier who wants to take me to lunch", "A panel on 'The Future of Work'"] },
    looks: ["only the CEO can do it|only|nobody else|you|delegate", "urgent against important|urgent|important|wait|deadline", "who could take the rest|someone|delegate|instead|send"],
    views: { hr: "'Privately' usually means they've an offer elsewhere. I'd put that second. Or first.", sales: "My customer first, or there'll be no board to prepare for." },
    ceo: "Customer, the private word, board, candidate, users. The test isn't how urgent it is, or who's shouting. It's whether anyone else could do it. If someone else can do it nearly as well, my doing it is a kind of theft. Panels about the future are how people avoid it.",
    teach: ["Delegation", "Eisenhower matrix", "Comparative advantage"] });

  add("span", M, { q: [2, 20], fit: (c) => (c.hiring ? 2 : 0.6), size: 1, title: "Twelve people, one boss",
    roll: (d) => ({ n: d.int(11, 14) }),
    brief: (x) => `Our engineering lead now has ${x.v.n} people reporting directly. The lead says it's fine. Two of the team have told HR they haven't had a proper conversation in two months. What do you propose?`,
    calc: [["If each needs an hour a week and the lead has 10 hours for it, how many people is that", 10, "people", 0]],
    pick: [["Split the team in two, with a second lead from inside", 3, "You promote someone, and two people get noticed."], ["Tell the lead to work harder", 0, "On what? They've run out of hours, not effort."], ["Hire an experienced manager from outside to stand between them and the lead", 2, "Slower. Sometimes necessary."], ["Do nothing: they said it's fine", 0, "The ones it isn't fine for told somebody else. That's how you know."]],
    looks: ["span of control|span|many|reports|direct|time", "growing leaders from within|inside|promot|within|develop", "listening to those who complained|quiet|listen|told|hr|feedback"],
    views: { coo: "Good engineers make reluctant managers. Ask before you promote.", hr: "People don't leave companies. They leave a boss who hasn't got time for them." },
    ceo: "Two teams, and the second lead comes from inside, on a six-month trial with an honourable way back. Most people can look after seven or so properly. Beyond that, a boss is just an address. And notice that the lead said it was fine. They always do. They're the last to feel it.",
    teach: ["Span of control", "Organizational structure", "Management layer"] });

  add("no-owner", M, { size: 1, title: "Everybody's job",
    brief: "Our product went down for an hour, and nobody told customers. Support thought Engineering would. Engineering thought Marketing would. Marketing found out from a customer. What one thing would you change?",
    pick: [["Name one person, by role, who must tell customers within fifteen minutes", 3, "One name. Two names is no names."], ["Set up a committee on communication", 0, "Its first meeting is in three weeks."], ["Remind everyone it's everyone's responsibility", 0, "It was. That's how it happened."], ["Buy a tool that does it automatically, so that nobody has to remember", 2, "Good. Who checks that the tool worked?"]],
    looks: ["a single owner|one|owner|single|accountab|name", "a time limit|minute|time|deadline|within", "a rehearsal|practice|test|drill|rehears|try"],
    views: { coo: "In fairness, we were rather busy being on fire.", sales: "I learned it from a client. On speakerphone." },
    ceo: "One role, one name on the rota, fifteen minutes. When something belongs to everybody it belongs to nobody. And we'll practise it once, on a dull Tuesday. A plan you've never tried is a rumour.",
    teach: ["Accountability", "RACI matrix", "Incident response"] });

  add("star", P, { size: 2, critical: 2, title: "Our best performer is a horror",
    roll: (d) => ({ share: d.int(24, 38, 2) }),
    brief: (x) => `One salesperson brings in ${x.v.share}% of new business. They also shout, take credit for others' work and have made two people cry this month. Three colleagues have asked to be moved. What do I do?`,
    pick: [["Tell them plainly what must change, and by when", 3, "And mean it. That's the part people leave out."], ["Leave them alone: look at the numbers", 0, "Everyone else is looking at them, too. And at you."], ["Dismiss them today", 2, "Sometimes right. They're owed one clear warning."], ["Move them to an office of their own, where they'll sell and annoy nobody", 1, "A kennel. The barking carries."]],
    looks: ["the hidden cost of others leaving|leave|others|team|cost|morale", "culture is what you tolerate|tolerat|culture|example|standard|allow", "a clear warning first|warn|clear|chance|deadline|specific"],
    views: { sales: "Lose them and I miss the year. Keep them and I may miss three others. I've done that sum at night.", hr: "I've two written statements. The next one goes to a lawyer.", cfo: "Nobody's costed the people who've already left." },
    ceo: "I have the conversation myself, this week, with examples. They get sixty days. If they can't be brilliant and civil, they can be brilliant elsewhere. Whatever a boss tolerates becomes the rule. And in my experience, when such people go, the others mysteriously start selling more.",
    teach: ["Organizational culture", "Performance improvement plan", "Toxic high performer"] });

  add("two-candidates", P, { size: 2, title: "Two good candidates",
    brief: "Two finalists to run Customer Success. One has done the same job at a firm ten times our size and wants a team of twenty. The other has never held the title, but built a team from two people to nine. We've six. Who, and what would you ask each before deciding?",
    pick: [["The builder", 3, "It's the question that tells you if they were really in charge."], ["The veteran: they've seen what's coming, and they've done it at three firms", 2, "If they can still make their own coffee."], ["Whichever I liked better", 0, "You liked the one who resembles you. We all do."], ["Neither: look for both in one person", 1, "Many jobs stay empty this way for a year."]],
    looks: ["fit to our size and stage|stage|size|build|small|now", "evidence of what they did|example|did|evidence|past|result", "a question for each|ask|\\?|question"],
    views: { hr: "Ask them both the same questions in the same order. Otherwise you're comparing moods.", coo: "I need somebody who'll answer a ticket on their first day.", cfo: "One of them costs forty percent more, before the twenty people." },
    ceo: "The builder. We don't need someone to run what we'll be in five years. We need someone to get us there. The veteran would arrive expecting a department and find six people and a kettle. I'd ask the builder what broke when they went from four to nine. If the answer's 'nothing', I'd hire the other one.",
    teach: ["Structured interview", "Halo effect", "Stage fit"] });

  add("pay-gap", P, { q: [2, 20], size: 2, critical: 2, title: "She found out what he earns",
    roll: (d) => ({ a: d.int(88, 98, 2), gap: d.int(9, 15) }),
    brief: (x) => `Two people do the same job. She earns $${x.v.a}K. He, hired last year, earns $${x.v.a + x.v.gap}K. She has found out and asked HR why. Her reviews are better than his. What do we do?`,
    calc: [["How much more he earns than her", (x) => (x.v.gap / x.v.a) * 100, "%", 3]],
    pick: [["Correct hers now, then check everyone else's", 3, "The second half is the expensive half, and the important one."], ["Match hers, and ask her to keep quiet about it until the yearly round", 0, "In most places you may not even ask that. And she wouldn't."], ["Explain that he negotiated better", 0, "True, and you've just told a judge why."], ["Wait for the yearly review", 1, "She'll wait too. For another employer's letter."]],
    looks: ["fairness and law|equal|law|legal|discriminat|fair", "check everybody|everyone|audit|others|all|review", "why it happened|market|hired|negotiat|new|why"],
    views: { hr: "People may discuss their pay. That's the law, not a courtesy.", cfo: "Fixing hers is small change. Fixing everyone's is a budget line. Fixing neither is a lawsuit." },
    ceo: "We fix it today, from the day he was hired, and I apologize without explaining. New people cost what the market asks. Loyal ones cost what we last remembered to pay them. So every firm slowly learns to punish loyalty. We'll check every salary this month, and I expect I won't enjoy it.",
    teach: ["Pay equity", "Salary compression", "Equal Pay Act"] });

  add("resign", P, { q: [2, 20], fit: (c) => 0.6 + c.turnover / 15, size: 1, title: "An envelope on my desk",
    brief: "Our best developer has resigned. The other firm offers 25% more. The team lead begs me to match it. What do I do?",
    pick: [["Ask why they started looking", 3, "People take the call for one reason and quote another."], ["Match it: replacing them would cost far more than the difference", 1, "Most who accept a counter-offer are gone within a year anyway. Now they cost more."], ["Beat it", 0, "Everyone else will bring an envelope on Monday."], ["Shake hands, and let them go well", 2, "Dignified. People do come back, if the door closes softly."]],
    looks: ["the reason behind it|why|reason|looking|unhappy|boss", "what others will learn|others|precedent|team|everyone|signal", "keep the door open|door|return|come back|well|good terms"],
    views: { hr: "I'd like to see them before you do. They tell me things.", coo: "They hold the whole billing system in their head. I've been meaning to have that written down.", cfo: "25% on one salary is cheap. On thirty it isn't." },
    ceo: "I ask what made them pick up the phone. If it's something I can fix for everyone, I fix it whether or not they stay. If it's only money, I shake their hand. A counter-offer buys six months and teaches the whole floor how to get a rise. And get the billing system out of that head before Friday.",
    teach: ["Retention", "Counter-offer", "Key person risk"] });

  add("feedback", P, { size: 1, title: "How to say it",
    brief: "A new manager has to tell someone that their reports are late and full of errors. They've written: 'You've a bad attitude and need to step up.' Rewrite it. Two or three sentences.",
    write: "Your version.",
    looks: ["a specific example|report|late|friday|error|last|week|\\d", "the effect it had|meant|because|so that|result|had to|effect", "what's needed next|by|next|would like|need|please|from now", "an open door|help|what|how|anything|\\?"],
    views: { hr: "Say what they did. Not what they are.", cfo: "Say it the same week. Not in December." },
    ceo: "Mine: 'The last three reports came two days late, and I found errors in two. I had to correct them in front of the board. From now on I need them by Thursday noon, checked. Is something getting in the way?' Behaviour, effect, request, question. Attitude is something you guess at. Thursday noon is something they can do.",
    teach: ["Constructive feedback", "SBI model", "Fundamental attribution error"] });

  add("promote-who", P, { q: [3, 20], size: 2, title: "The obvious choice",
    brief: "The Sales Manager's job is open. The obvious choice is our best seller. A quieter colleague sells two thirds as much, but trained half the team. The best seller expects it. Whom do I promote?",
    pick: [["The one who trained the team", 3, "Different job, different gift."], ["The best seller: they've earned it, and the others will want to copy them", 1, "You'd lose your best seller and gain a poor manager. Two losses, one promotion."], ["Both, as joint managers", 0, "Two hands on one wheel."], ["Someone from outside", 1, "Then you'll disappoint both at once."]],
    looks: ["managing is a different skill|different|skill|manag|teach|coach", "losing their selling|lose|sell|revenue|best", "keeping the one passed over|reward|keep|pay|title|explain|tell"],
    views: { sales: "Don't take my best gun and make it a paperweight.", hr: "Tell the other one first, in person. Before the announcement, not after." },
    ceo: "The teacher. We make this mistake so often that it has a name: people are promoted for being good at their job, until they land in one they're bad at. The best seller gets more money, the best accounts and my thanks in person. Not everyone who's excellent should be in charge. It ought to be possible to win without managing.",
    teach: ["Peter principle", "Dual career ladder", "Succession planning"] });

  add("bias-review", P, { q: [4, 20], size: 2, title: "Something odd about these reviews",
    brief: "Here are comments from last year's reviews. I'm told there's nothing wrong with them. Mark the ones that describe a person and not their work.",
    spot: { ask: "Mark the comments that shouldn't be in a review.", rows: [["'Closed 14 accounts against a target of 12.'", 0, "A fact with a number in it. Lovely."], ["'Abrasive. Should smile more.'", 1, "Guess whether that one was about a man."], ["'Missed two deadlines in March; met all since.'", 0, "Fair, dated and complete."], ["'Not really a culture fit.'", 1, "It usually means 'not like me'."], ["'Has young children, so may lack commitment.'", 1, "An employment lawyer has just felt a warmth in the chest."], ["'Two customers named her in their thank-you letters.'", 0, "Evidence from somebody who didn't have to give it."], ["'A natural leader. Tall.'", 1, "I promise you, it's in the file."]] },
    looks: ["evidence, not adjectives|evidence|example|fact|number|specific", "legal risk|law|legal|discriminat|protected|sue", "the same standard for all|same|standard|consistent|all|compare"],
    views: { hr: "I'd like you to know that I flagged the tall one." },
    ceo: "Every bad one describes the writer. A review should let someone who's never met the person see what they did. The one about children could cost us a year in court. 'Culture fit' is subtler, and worse, since it sounds like a reason. From now on: no adjective without an example.",
    teach: ["Unconscious bias", "Protected class", "Management by objectives"] });

  add("complaint", P, { q: [2, 20], size: 2, critical: 3, title: "She asked me not to tell anyone",
    brief: "Someone in Marketing has told you, in confidence, that a senior colleague keeps touching her arm and commenting on her clothes. She asks you to do nothing. She only wanted to tell someone. What do you do?",
    pick: [["Tell her I can't keep it to myself, and go with her", 3, "The kindest 'no' you'll ever have to say."], ["Respect her wish and say nothing: it's her story, and she asked me not to", 0, "It feels loyal. The company now knows, through you, and has done nothing."], ["Have a quiet word with him", 0, "He now knows who told, and you've warned him to be careful."], ["Tell HR without telling her", 1, "Right place, wrong way. She'll never trust anyone here again."]],
    looks: ["a duty to act|duty|must|have to|law|know", "her safety from revenge|retaliat|revenge|protect|safe", "not judging before it's looked into|investigat|both|fair|evidence|look into"],
    views: { hr: "Once anyone in authority knows, the company knows. You sit next to the CEO. That's close enough." },
    ceo: "You did right if you told her that you couldn't keep it. A firm that knows and does nothing has chosen a side. HR looks into it, fairly and quickly, and nobody is punished for speaking. He gets a hearing as well. If it's true, it doesn't matter how senior he is. If I ever hesitate at that point, remind me of this conversation.",
    teach: ["Hostile work environment", "Duty to act", "Retaliation"] });

  add("whistle", P, { q: [4, 20], size: 2, critical: 3, lvl: 1, title: "No name at the bottom",
    brief: "An unsigned letter says that a manager is giving contracts to a company owned by his brother-in-law. It has two dates and one amount. He's popular. It may be spite. What happens now?",
    pick: [["Have someone outside his department check the dates and the amount, quietly", 3, "Two dates and a sum. That can be checked in an afternoon."], ["Ask him about it openly: he deserves the chance to clear his name", 1, "If it's true, by tonight there'll be nothing to find."], ["Ignore it: it's not signed", 0, "Would you have signed it?"], ["Find out who wrote it", 0, "It's the wrong question, and in many places against the law."]],
    looks: ["check facts before people|check|fact|date|evidence|verify|quiet", "fair to him as well|fair|innocent|presum|may|spite", "protect whoever wrote it|protect|anonym|retaliat|safe|writer"],
    views: { cfo: "Give me the amount and an hour.", hr: "And tell nobody. Not even that there's a letter." },
    ceo: "Finance checks the supplier's owners and those two dates. If there's nothing in it, he never needs to know there was a letter. If there is, we talk to him with paper on the table. The sin isn't using his brother-in-law, who may be the cheapest in town. It's not telling us. Undeclared is what makes it a scandal.",
    teach: ["Conflict of interest", "Whistleblower", "Due process"] });

  add("remote-rule", P, { fit: (c) => (c.key > "2020-06" ? 3 : 0.4), size: 2, title: "Back to the office?",
    brief: "Half the company wants to work from home for ever. A quarter wants everybody back. A quarter wants whatever the others don't. I need one rule. What's it for, and what is it?",
    pick: [["Each team picks two fixed days together", 3, "The rule serves the work. For once."], ["Everybody back, five days, as it's the only rule that's the same for all", 1, "The best will leave first, because they can."], ["Everyone decides for themselves", 1, "They'll come in on different days, to sit alone in a different building."], ["Everyone at home, sell the chairs", 2, "Clear, cheap and hard on the new ones."]],
    looks: ["what needs people together|together|train|new|creative|collab", "fairness between jobs|fair|job|team|role|same", "how we'd know it worked|measure|result|output|review|know"],
    views: { hr: "Three have told me they'll resign if we say yes. Three if we say no.", coo: "My developers have never worked better. My trainees have never been so lost.", sales: "I miss the gong." },
    ceo: "Teams choose two days, the same two for everyone in the team, and use them for training, arguing and planning. The rest is their own affair, and I'll judge them on what they finish. I can't prove it's right. So we'll try it for six months and count: who left, who learned, what shipped.",
    teach: ["Hybrid work", "Tacit knowledge", "Output versus input"] });

  add("motivate", P, { size: 1, title: "Why the bonus didn't work",
    brief: "We raised everyone in Support's bonus by 10% in the spring. Morale rose for six weeks and sank below where it began. The lead asks for another 10%. What do you suspect?",
    pick: [["Something in the work itself is wrong: rotas, tools, no thanks. Ask them", 3, "Money can remove a complaint. It rarely supplies a reason."], ["It was too small: nobody changes how they work for that sort of money", 1, "It always is, six weeks later."], ["They're ungrateful", 0, "They answer angry strangers for a living. Be careful."], ["Pay per ticket instead", 0, "You'll get many tickets. Closed very fast. Several times each."]],
    looks: ["pay stops pain but doesn't inspire|hygiene|pay|money|motivat|temporary", "asking them|ask|listen|talk|survey|find out", "autonomy, progress or thanks|recogni|control|progress|purpose|tool|autonomy"],
    views: { coo: "They've been asking for a better search box since last year. It's on the list.", hr: "'Below where it began.' People get used to money in about six weeks. Everyone does." },
    ceo: "We ask them what a bad day looks like, and I'd bet a month's pay it's not about pay. Herzberg put it well: poor pay makes people unhappy, but good pay doesn't make them happy. For that you need work that gets somewhere, and somebody who notices. Start with the search box.",
    teach: ["Hygiene factors", "Intrinsic motivation", "Hedonic adaptation"] });

  add("goal-trap", M, { q: [2, 20], size: 2, title: "They hit the target",
    brief: "I told Support to halve the time it takes to close a ticket. They did, in a month. Complaints have doubled. Nobody lied to me. What happened, and what should I have asked for?",
    pick: [["They closed tickets without solving them. Measure problems solved and not reopened", 3, "Ask for what you want, not for what's easy to count."], ["They cheated: somebody told them to, and we should find out who", 0, "They did precisely what you asked. You're cross with your own sentence."], ["The target was too hard", 1, "It was the wrong target. Harder or softer wouldn't help."], ["Stop using targets", 1, "Then you'll steer by who talks loudest."]],
    looks: ["measures get gamed|gam|target|measure|goodhart|close", "pair two measures|two|pair|also|balance|reopen|satisf", "own the mistake|my|your|own|leader|asked"],
    views: { coo: "They marked it 'closed' and the customer opened another. On paper it's a triumph.", hr: "Please don't tell them off. They'll conclude that obeying you is dangerous." },
    ceo: "My fault. I asked for speed and I got speed. When a measure becomes a target, people serve the measure. Next time I'd set two that pull against each other: how fast, and how many come back. You can cheat one number. It's very hard to cheat two that disagree.",
    teach: ["Goodhart's law", "Balanced scorecard", "Perverse incentive"] });

  add("quiet-meeting", M, { size: 1, title: "Nobody disagreed",
    brief: "I put a plan to the heads yesterday. Everyone nodded. I found out later that three of them think it's mad. What did I do wrong, and how do I run it next time?",
    pick: [["Have each write down their view before I give mine", 3, "Once the boss has spoken, you're only taking attendance."], ["Tell them to be braver", 0, "You have ordered them to disagree. They'll agree to."], ["Speak to each of them alone, when nobody else can hear what they say", 2, "Good. You'll hear the truth, and they won't hear each other."], ["Take the nod as a yes", 0, "Then the plan will fail quietly, with everybody's full support."]],
    looks: ["the boss speaking first|first|boss|rank|before|last|anchor", "making dissent a duty|devil|assign|argue|challenge|against", "safety after disagreeing|safe|punish|thank|trust|fear"],
    views: { hr: "Last time someone disagreed, you were charming to them. For a week they thought they were being fired.", cfo: "I nodded because I'd have been fourth to object, and lunch was there." },
    ceo: "I spoke first. After that nobody was discussing the plan, they were discussing me. Next time they write first, then the most junior speaks first and I speak last. And one person is given the job of attacking it, so that it's work and not rudeness. Silence isn't agreement. It's a bill that comes later.",
    teach: ["Groupthink", "Psychological safety", "Devil's advocate"] });

  add("two-heads", M, { q: [2, 20], size: 2, critical: 2, title: "They've stopped speaking",
    brief: "Two of my department heads no longer speak. Their teams have noticed and now copy me on everything. Each has come to me separately to explain that the other is impossible. How do I end this?",
    pick: [["Both in one room: what each needs from the other, one shared goal, and a date to check", 3, "No verdict, no history lesson. Just Thursday."], ["Listen to both sides, decide who's right, and tell them so", 1, "You'd win a day's peace and one enemy."], ["Let them work it out", 0, "They've been trying. This is what it looks like."], ["Tell them both off by email", 0, "Now they've something in common."]],
    looks: ["the cause may be the structure|goal|incentive|structure|conflict|target", "together, not separately|together|both|same room|one room", "what it costs their teams|team|staff|slow|cost|work"],
    views: { sales: "I'm perfectly reasonable. Ask anyone. Not them.", coo: "I've nothing to say about it. I've written it down, though. It's four pages.", hr: "They're each being judged on something the other one controls. I'd begin there." },
    ceo: "I see them together. I don't want to know who began it. One's paid for selling fast and the other for delivering well, so they were always going to collide. I built that. They'll share one target from now on: customers live and happy after ninety days. When good people fight, look at what they're each being paid for.",
    teach: ["Conflict resolution", "Goal alignment", "Functional silo"] });

  add("culture-slogan", M, { size: 1, title: "Values for the wall",
    brief: "A consultant has given us five values for the wall: Integrity, Excellence, Innovation, Passion, Teamwork. It cost $18K. What would you put there instead, or would you?",
    write: "Your suggestion, in your own words.",
    looks: ["a value should rule something out|not|refuse|even if|cost|choose|rather", "tied to what people do|do|behav|hire|fire|reward|example", "something true of us|we|our|us"],
    views: { hr: "Nobody's ever been against integrity. That's how you know it says nothing.", cfo: "$3,600 a word.", sales: "I'd have gone with 'Winning'." },
    ceo: "I'd leave the wall bare. A value only means something if a sensible company might choose the opposite. 'We tell customers bad news the same day' costs us something, so it's worth writing down. The real values are visible anyway: they're who got promoted last year, and who was allowed to stay.",
    teach: ["Organizational culture", "Espoused values", "Mission statement"] });

  add("onboarding", P, { fit: (c) => (c.hiring ? 2 : 0.7), size: 1, title: "Their first ninety days",
    brief: "Four people started last month. One has already gone. In the exit talk they said that nobody seemed to be expecting them. Plan someone's first ninety days: what must have happened by when?",
    write: "By the end of day one, week one, month one and month three.",
    looks: ["ready on day one|day one|first day|laptop|desk|account", "a person to ask|buddy|mentor|person|meet|manager", "a real piece of work early|task|project|own|finish|deliver", "a check on both sides|feedback|review|check|ask|how"],
    views: { hr: "Their laptop came on day nine.", coo: "I'm told I was meant to have lunch with them. I was told on day eleven." },
    ceo: "Day one: a working machine, a lunch and a name to ask. Week one: something small, finished. Month one: they can explain what we do to a customer. Month three: they own something, and we ask each other honestly whether this was a good idea. Losing someone in a month costs months. A laptop costs a phone call.",
    teach: ["Onboarding", "Replacement cost", "Time to productivity"] });

  add("layoff-list", P, { fit: (c) => (c.cutting ? 4 : 0), q: [2, 20], size: 2, critical: 3, title: "Checking the list",
    brief: "HR has a draft list of eight people to be let go. Before I look at the names I want to know that it's fair. What do you check for?",
    spot: { ask: "Mark the reasons that must not be used.", rows: [["The job no longer exists", 0, "The one honest reason."], ["Lowest rated over two years' reviews", 0, "Fair, if the reviews were."], ["On parental leave, so nobody would notice", 1, "The judge would."], ["Complained about safety in the spring", 1, "Now it's retaliation."], ["Skills we won't need after the change", 0, "Fine, if written down before the names were."], ["Nearly sixty and highly paid", 1, "The age is illegal. The pay is a proxy for the age."], ["The manager doesn't like them", 1, "An honest reason. Not a lawful one, half the time."]] },
    looks: ["criteria before names|criteria|before|names|written|first", "look at the pattern of the group|pattern|group|age|sex|race|dispropor", "legal notice and pay|notice|severance|law|legal"],
    views: { hr: "Choose the jobs first and the people second. If you do it the other way round, it shows.", cfo: "Two of the most expensive are also the only two who understand the billing." },
    ceo: "Jobs first, reasons second, names last. Then look at the list as a stranger would. If everyone on it is over fifty, or a woman, or has complained, then something's wrong even if each line has an excuse. And whoever wrote the list should be able to read it aloud to the people on it.",
    teach: ["Reduction in force", "Disparate impact", "Retaliation"] });

  add("friend-hire", P, { size: 1, title: "My nephew needs a job",
    brief: "One of our directors has a nephew. He's just finished university and is, I'm told, 'very keen'. We do have a junior opening. The director hasn't pushed. He has only mentioned it three times. What do I do?",
    pick: [["He applies like anyone else", 3, "If he's good, he'll want it that way too."], ["Hire him: it's only a junior job, and the director will remember it", 0, "Everyone will know by Tuesday. They'll be polite about it for years."], ["Refuse him outright", 1, "Unfair to a nephew. It's not a crime to have an uncle."], ["Give him an unpaid internship", 0, "Now it's a favour and possibly illegal."]],
    looks: ["the same process for all|same|process|apply|fair|other candidates", "how staff would see it|staff|see|look|morale|trust", "the director's position|director|board|conflict|recuse"],
    views: { hr: "I've 140 applications for it. 139 of them don't have an uncle." },
    ceo: "He applies, by the front door, and somebody who doesn't know his name reads it. I tell the director why: if he's hired, I'd like him to be able to believe he earned it. Most favours are asked for kindly. That's what makes them expensive to refuse, and dearer still to grant.",
    teach: ["Nepotism", "Conflict of interest", "Procedural justice"] });

  add("burnout", P, { size: 1, title: "Emails at two in the morning",
    brief: "The Controller has been sending emails at two in the morning for a month. The work is perfect. Everybody admires it. Should I?",
    pick: [["No. Take something off them this week", 3, "Perfection at 2 a.m. is a warning light with good handwriting."], ["Yes: praise them publicly, so that others see what commitment looks like", 0, "By Friday, six more people will be doing it."], ["Tell them to rest", 1, "They'd love to. When?"], ["It's their own choice", 0, "Everything is, until they collapse."]],
    looks: ["the load, not the person|load|work|too much|remove|hire|share", "risk if they break|risk|break|sick|leave|only one|depend", "the example it sets|example|others|culture|expect"],
    views: { cfo: "I asked them if they were all right. They said yes. At 2:14.", hr: "They've used one day of leave since last summer." },
    ceo: "I don't admire it, I'm worried by it. Either the job is two jobs, or something's wrong at home, or we've taught people that suffering is how one gets on. I ask, I move work off that desk, and I send no email after eight myself. People don't do what you say. They do what you do at night.",
    teach: ["Burnout", "Key person risk", "Role modelling"] });

  add("delegation", M, { q: [1, 10], size: 1, title: "What should I stop doing?",
    brief: "Here's what I did last week. Divide my hundred points of time as you'd like to see it next month. Be brave. I can take it.",
    split: { ask: "Share out my hundred points.", buckets: [["Customers", 20, 40, "Everything I know that's true, I heard from one."], ["Hiring and developing people", 20, 40, "The only part that keeps working when I go home."], ["Choosing what we do and don't do", 15, 35, "Nobody else can."], ["Approving expenses and small contracts", 0, 5, "I spent a day on it last week. I'm ashamed."], ["Answering email", 0, 15, "It's a to-do list written by other people."]] },
    looks: ["what only the CEO can do|only|ceo|nobody else|strategy", "handing over with authority|authority|delegate|trust|limit|approve", "what it costs to hold on|slow|bottleneck|wait|time"],
    views: { hr: "Your approval takes nine days. Some people have started asking for forgiveness instead.", cfo: "Give managers a limit and give me a report. I'll shout if it's needed." },
    ceo: "Customers, people, choices. That's the job, and the rest is comfort: I approve expenses because I'm good at it and nobody argues. From Monday the heads sign anything under five thousand. You can hand over the authority. You can't hand over the blame. That part stays here.",
    teach: ["Delegation", "Span of control", "Accountability"] });

  add("change-resist", M, { q: [3, 20], size: 2, title: "They hate the new system",
    brief: "We changed the customer system six weeks ago. A third of the staff have quietly gone back to their spreadsheets. The project team calls them dinosaurs. What do you do?",
    pick: [["Sit with three of them, find out what the spreadsheet does better, and fix it", 3, "Dinosaurs lasted a hundred and sixty million years. They may know something."], ["Forbid spreadsheets", 1, "You'll never see another. They'll still have them."], ["Go back to the old system", 1, "Then the next change is already dead."], ["Send everybody on another training course, and make this one compulsory", 1, "They know how. They'd rather not."]],
    looks: ["resistance carries information|why|reason|listen|learn|better", "what they lose|lose|time|control|habit|status|fear", "early allies and quick wins|win|champion|example|show|help"],
    views: { coo: "The new one takes eleven clicks to do what took two.", hr: "Nobody asked them before. They were told, with a cake.", cfo: "We've paid for it twice now: once to buy it, once to not use it." },
    ceo: "I go and watch. Eleven clicks isn't stubbornness, it's evidence. We fix the three worst things in a fortnight and let the loudest critic announce it. People don't hate change. They hate being changed, by someone who never asked and never has to use the thing.",
    teach: ["Change management", "User adoption", "Kotter's eight steps"] });

  add("politics-work", P, { q: [3, 20], fit: (c) => (["2016", "2020"].includes(c.key.slice(0, 4)) ? 2.5 : 0.8), size: 1, title: "The election is in the kitchen",
    brief: "Two people had a loud argument about the election by the coffee machine. One has asked HR to stop politics at work. Another says that would be censorship. I must send something to everybody. What does it say?",
    write: "At most five sentences.",
    looks: ["behaviour, not opinions|behav|respect|treat|how|conduct", "applies to all sides|every|all|any|side|whoever", "customers and work come first|work|customer|meeting|job", "where to go if it goes wrong|hr|manager|tell|speak|come"],
    views: { hr: "Private employers may set limits. Limits on talk about pay and conditions, they may not. Please don't mix the two.", sales: "Half my customers vote one way and half the other. I agree with every one of them." },
    ceo: "Mine: 'You may think what you like, and so may the person next to you. Nobody has to discuss it at work, and if someone asks you to stop, stop. We don't use company channels for campaigning, for any side. We're here to serve people who disagree with each other.' Police the conduct and leave the opinions alone. The moment I rule on opinions, I've joined one.",
    teach: ["Code of conduct", "Protected concerted activity", "Viewpoint neutrality"] });

  add("rumour", M, { q: [2, 20], size: 1, title: "Everyone's heard we're being sold",
    brief: "There's a rumour that we're being sold. It isn't true. It began because someone saw three people in suits in the lobby. They were from the photocopier company. What do I say, and how?",
    pick: [["Tell everybody today that it's false, and who the suits were", 3, "A rumour fills a gap. Fill it first."], ["Ignore it", 0, "Silence. The rumour's favourite food."], ["Tell the managers to deny it if anyone asks, and let it die down by itself", 1, "Now it's a denial, in twelve versions."], ["Find who began it", 0, "And confirm to all that there's something to hide."]],
    looks: ["speed|today|now|quick|soon|once", "everyone hears the same|everyone|all|same|together", "never deny what may one day be true|never|careful|one day|future|always"],
    views: { hr: "Two people have already updated their CVs. I could hear the printer.", cfo: "Say 'we aren't for sale'. Don't say 'we never will be'. You may want that sentence back." },
    ceo: "Today, in person, with the photocopier story, because a laugh travels faster than a rumour. But I say only what's true now. If I promise we'll never be sold and one day we are, I've lied to them in writing. People can live with uncertainty. They can't live with finding out you knew.",
    teach: ["Grapevine", "Internal communication", "Transparency"] });

  add("peer-boss", P, { q: [2, 20], size: 1, title: "Yesterday a friend, today the boss",
    brief: "We've promoted someone to lead the team they sat in. In their first week, one of their friends came in late every day. They've asked me what to do. What's the advice?",
    pick: [["Speak to the friend this week, privately, as they would to anyone", 3, "Everyone's watching. The friend most of all."], ["Let it go: it's the first week, and there'll be a better moment", 0, "It's the first week. It's the one they'll remember."], ["Make an example in front of the team", 0, "They'd lose a friend and a team in one go."], ["Ask me to do it", 0, "Then I'm the boss, and they're the postman."]],
    looks: ["the same rule for friends|same|friend|fair|everyone|others", "naming the new situation|changed|role|now|different|boss", "private and early|private|early|now|soon|quiet"],
    views: { hr: "Say it out loud: 'This is odd for both of us.' It halves the oddness." },
    ceo: "Do it now, in private, and begin with the truth: 'This is strange for me as well. But I can't ask the others to be on time if I don't ask you.' A real friend will understand, perhaps by Friday. You can still be friendly with everybody. You can't have favourites and authority. One always eats the other.",
    teach: ["Formal authority", "Role transition", "Procedural justice"] });

  add("union-drive", P, { q: [6, 20], size: 2, lvl: 1, critical: 2, title: "Leaflets in the break room",
    brief: "Some of the support team have been talking about forming a union. A manager asks me for the names and permission to 'have a word'. What do I tell the manager?",
    pick: [["No names, no threats, no promises, and find out what they're unhappy about by lawful means", 3, "And do it with a lawyer beside you."], ["Get the names", 0, "It's illegal, and it's how you lose the vote."], ["Offer them a rise if they drop it: it's money that they want, after all", 0, "Also illegal. It has a name and a case number."], ["Close the support team and hire a contractor", 0, "Spectacularly illegal."]],
    looks: ["their legal right|right|law|legal|protected|illegal", "no threats, spying or promises|threat|promise|spy|interrogat|names", "what's behind it|why|pay|hours|listen|cause|unhappy"],
    views: { hr: "Tell every manager today: no threats, no questions, no promises, no spying. Then ring the lawyer.", coo: "They've had the same three complaints for two years. I passed them on." },
    ceo: "The manager is to do nothing. They have a right to talk about it, and I've no right to know who. What I may do is run a company where the complaints get answered. If they've waited two years, I'm not surprised about the leaflets. People organize when asking has stopped working.",
    teach: ["National Labor Relations Act", "Collective bargaining", "Unfair labour practice"] });

  add("diversity-panel", P, { q: [3, 20], size: 2, title: "They all look alike",
    brief: "Of our last twelve hires, ten came through friends of staff. They're good. They're also all from three universities and one squash club. HR wants to change how we hire. The heads say, 'We hire the best.' Do we?",
    pick: [["Keep referrals, but look wider first", 3, "The best of three universities isn't the best. It's the nearest."], ["Stop referrals altogether: friends hire friends, and it'll never change", 1, "They do stay longer. Don't throw that away."], ["Set quotas", 0, "In America that's mostly unlawful, and it insults the people you hire."], ["Change nothing: they're good", 1, "They are. You've no idea who else was."]],
    looks: ["a small pool|pool|wider|network|same|source", "a fair test for all|same|test|task|criteria|blind", "why difference helps|different|perspective|groupthink|customers|blind spot"],
    views: { hr: "I can widen the pool. I can't widen the interviewers.", coo: "I hire who can code. It isn't my fault if they all play squash.", cfo: "Referrals cost me nothing. Adverts cost me a great deal." },
    ceo: "We say we hire the best, and we've met nine percent of them. So: advertise more widely, give everyone the same piece of work to do, and hide the names while it's marked. Then hire whoever wins. I'm not after a photograph for the brochure. I'm after the person none of us happens to know.",
    teach: ["Referral hiring", "Work sample test", "Equal employment opportunity"] });

  add("pip-or-exit", P, { q: [3, 20], size: 2, title: "Nice, loyal and not good enough",
    brief: "Someone who's been here since the beginning can't do the job it has grown into. Everyone loves them. Their team does the work around them. We've all known it for a year. What's the decent thing?",
    pick: [["Tell them the truth, and look for a job here that they'd be good at. If there's none, part generously", 3, "Truth first. Everything decent comes after that."], ["Leave them be: loyalty matters, and the others would be frightened", 0, "It does. Their team has some as well, and it's running out."], ["Give them a grand title with nothing to do", 0, "They'll know. So will everybody."], ["Dismiss them with a month's pay", 1, "Clean, and everyone who remembers the early days will remember this."]],
    looks: ["honesty is overdue|truth|honest|tell|year|should have", "the cost to their team|team|others|carry|work around", "dignity|dignity|respect|generous|thank|help"],
    views: { hr: "Nobody's ever told them. Look at their reviews: 'Great attitude', six years running.", coo: "I've two people doing the job. Neither has the title." },
    ceo: "I tell them myself, and I start by apologizing, because we've been kind to ourselves for a year and called it kindness to them. The company outgrew the job. It happens to nearly everyone, and it will happen to me. If there's a place where they'd shine, we find it. If not, they leave with real money and the true story.",
    teach: ["Performance management", "Severance", "Scaling pains"] });
}
