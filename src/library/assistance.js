// The general library, part five: speaking for the company, and helping the person who runs it.
// Work marked `lvl` is only given to an apprentice the CEO has come to trust.
{
  const LIBRARY = (globalThis.LIBRARY = globalThis.LIBRARY || []);
  const C = "communication", M = "management";
  const add = (id, area, rest) => LIBRARY.push({ id, area, ...rest });

  add("angry-letter", C, { size: 1, title: "Answer this for me",
    brief: "A customer writes: 'Your last update lost two days of my work. I've been with you for four years. I've had three replies from three people, each asking me for the same information. Are you even reading these?' Write my answer. I'll sign it.",
    write: "Six sentences at most.",
    looks: ["says sorry for something precise|sorry|apolog", "shows it's been read|two days|four years|three|same", "one named person|i will|my|direct|name|call|personally", "what happens next, by when|today|tomorrow|by|within|monday|friday"],
    views: { coo: "Some of it can be recovered. Tell them that, but not all.", sales: "Four years! Please be nice." },
    ceo: "No 'we apologize for any inconvenience'. That sentence was written by a machine to annoy people. Say what we did: we lost two days of your work, and then we made you explain it three times. One person has it now, here's their number, and they'll ring by noon. You don't win them back with charm. You win them back by noon.",
    teach: ["Service recovery", "Customer retention", "Empathy"] });

  add("bad-news-staff", C, { fit: (c) => (c.shrinking || c.cutting ? 3 : 0.8), size: 2, critical: 2, title: "No raises this year",
    brief: "I have to tell everybody that there won't be any raises this year. HR's draft begins: 'In light of the evolving macroeconomic landscape...' Write me an opening that people will still believe on Friday.",
    write: "The first four or five sentences.",
    looks: ["the news in the first line|no raise|won't|will not|not be|raises", "the real reason in plain words|because|spent|sales|cost|money|cash", "what the bosses give up|my|own|bonus|executive|myself|heads", "when we'll look again|when|again|review|next|date|july|january"],
    views: { hr: "I'm sorry about 'landscape'. I was frightened.", cfo: "Say when we'll look again. Don't say what we'll find.", sales: "If you smile when you tell them, I'll resign." },
    ceo: "'There will be no raises this year, for anyone, and that begins with me.' First line. Then the reason, in words you'd use at home. Then the date when we'll look again. People can carry bad news. What they can't bear is having to dig for it. Any sentence with 'landscape' in it is hiding something.",
    teach: ["Plain language", "Transparency", "Change management"] });

  add("press-call", C, { q: [2, 20], size: 2, critical: 2, title: "The reporter has a story",
    brief: "A reporter rings: 'I hear that a third of your engineers have quit. Comment?' It's four people out of thirty-one, over a year. They publish at six. What do we do?",
    calc: [["The real share who left", (4 / 31) * 100, "%", 3]],
    pick: [["Ring back within the hour with the true figure", 3, "Give them a better fact than the one they've got."], ["'No comment'", 1, "Readers hear: 'yes'."], ["Threaten to sue", 0, "Now there are two stories."], ["Tell them the true figure 'off the record', so that nobody can quote us", 1, "Then why did you ring?"]],
    looks: ["a true number quickly|true|number|four|31|figure|fact", "one voice|one|spokes|who|only|same", "never lie|lie|honest|truth|never"],
    views: { hr: "Four. I can tell you why each one left. I'd rather not tell them.", sales: "Two customers have already asked me about it." },
    ceo: "Ring back. A reporter with a deadline will print something. The only question is whether you're in it. Give the number, one sentence of context, and stop talking. Silence on the line is their best tool. People will say anything to fill it. And never lie to them: they've a longer memory than customers, and a printing press.",
    teach: ["Media relations", "On the record", "Crisis communication"] });

  add("jargon", C, { q: [1, 12], size: 1, title: "In English, please",
    brief: "This was going to go to customers: 'We're leveraging next-generation synergies to right-size our support offering, empowering users with self-service journeys.' It means that phone support ends in March. Rewrite it so that my mother would understand, and perhaps forgive us.",
    write: "Your version.",
    looks: ["says what's ending|phone|end|stop|close|no longer", "says when|march|from|date|until", "says what to do instead|instead|chat|email|help|can|use", "gives a reason|because|so that|reason|most"],
    views: { coo: "I'd been told that it was a new feature.", sales: "I read it twice and thought we were hiring." },
    ceo: "'From 1 March we'll no longer answer questions by phone. You can write to us, day or night, and a person will answer within two hours. If you can't write, tell us and we'll ring you.' When you find yourself using a grand word, look for what it's covering up. There's usually a body.",
    teach: ["Plain language", "Euphemism", "Stakeholder communication"] });

  add("speech", C, { q: [2, 20], size: 2, title: "Three minutes at a wedding of accountants",
    brief: "I'm giving a talk on Thursday, three minutes, to two hundred owners of small businesses. They've had chicken and wine. Marketing sent 31 slides. Give me an opening line, one story and one thing that they'll remember on the way home.",
    write: "The opening, the story and the one thing.",
    looks: ["opens with something human|you|I|remember|when|imagine|who", "one story, with a person in it|story|customer|owner|told|day|she|he|they", "a single thought to keep|remember|one|only|if you", "no advert|not|about them|help|you"],
    views: { sales: "Mention the discount?", hr: "They'll like you better if you tell them about something that went wrong." },
    ceo: "I'd open with the day that we lost our biggest customer because I didn't ring back. The one thing: 'Ring back.' Two words, and they'll all remember it, because each of them has someone they haven't rung. Thirty-one slides aren't a talk, they're a way of not being looked at.",
    teach: ["Ethos, pathos, logos", "Storytelling", "Audience analysis"] });

  add("investor-q", C, { q: [3, 20], size: 2, critical: 2, title: "Hostile questions",
    brief: (x) => `Tomorrow I'll face the investors. Revenue is ${x.c.yoy >= 0 ? "up" : "down"} ${x.pct(Math.abs(x.c.yoy))} on a year ago, and we ${x.c.net < 0 ? `lost ${x.$(-x.c.net)}` : `made ${x.$(x.c.net)}`} last quarter. Write down the question that I'm dreading, and the answer I should give.`,
    calc: [["Our net result as a share of revenue", (x) => (x.c.net / x.c.lastRev) * 100, "%", 6]],
    write: "The question, then the answer.",
    looks: ["a question that really hurts|\\?|why|when|how", "answers it in the first sentence|yes|no|because|we", "uses a real number|\\d", "no promise that can't be kept|expect|not promise|don't know|can't|if"],
    views: { cfo: "Whatever you tell one investor, you must tell them all. Don't be charming in the corridor.", sales: "Tell them about the pipeline!" },
    ceo: "They'll ask when we'll stop losing money, or why we aren't making more. The answer begins with a date or a number, not 'great question'. If I don't know, I say so and say when I shall. Prepare for the three questions that you hope nobody will ask. Those are the only ones that matter.",
    teach: ["Investor relations", "Regulation FD", "Forward-looking statement"] });

  add("bad-review", C, { size: 1, title: "One star",
    brief: "Someone has left a one-star review: 'Rude, slow and dear. AVOID.' Four hundred people have read it. The support lead wants to reply that the customer was rude first. It's true. Shall we?",
    pick: [["Answer in public, briefly and kindly, and offer to put it right in private", 3, "You aren't writing to them. You're writing to the four hundred."], ["Say that they were rude first", 0, "You'd win the argument, and lose the audience."], ["Ask friends to write good ones", 0, "It's fraud. The cheerful sort."], ["Ignore it: answering only makes more people read it", 1, "The four hundred will wonder what you're hiding."]],
    looks: ["the audience is everyone else|others|reader|everyone|public|400|four hundred", "take it offline|private|call|contact|direct|email", "is there truth in it|true|slow|learn|check"],
    views: { coo: "They were slow. We were slow. Everyone was slow.", sales: "I once got a customer from a bad review. They liked our answer." },
    ceo: "Three lines: sorry it went badly, that isn't how we want to work, here's my direct address. Nobody reads the reviews for the stars. They read them to see how we behave when we're insulted. Then find out if we were slow.",
    teach: ["Reputation management", "Service recovery", "Astroturfing"] });

  add("one-page", C, { q: [2, 20], size: 2, title: "Forty pages into one",
    brief: (x) => `The board pack is forty pages and I'm told that only two directors get beyond page six. Give me the page they'll read. You have these facts: revenue ${x.$(x.c.lastRev)}, ${x.c.yoy >= 0 ? "up" : "down"} ${x.pct(Math.abs(x.c.yoy))} on last year; cash ${x.$(x.c.cash)}; ${x.c.lost > x.c.expanded ? "more revenue leaving than growing among old customers" : "old customers buying more"}; and ${x.c.heads} people.`,
    write: "What's happened, why it matters, and what you want them to decide.",
    looks: ["conclusion first|we are|we're|the company|in short|overall", "figures with a comparison|against|than|up|down|last year|%", "a decision asked for|decide|approve|ask|decision|need", "one risk, said plainly|risk|worry|concern|but|however"],
    views: { cfo: "They'll ask about cash. Put it near the top.", hr: "People are always on page thirty-eight." },
    ceo: "First line: are we all right? Second: what's changed? Third: what I need from you. If a director had one minute in a lift, that's what they'd want. Everything else is an appendix. You've understood something when you can make it shorter without making it false.",
    teach: ["Pyramid principle", "Executive summary", "Board of directors"] });

  add("apology", C, { q: [2, 20], size: 2, critical: 2, title: "How to say sorry",
    brief: "We billed 300 customers twice. The lawyer suggests: 'We regret that some customers may have experienced billing irregularities.' Mark what's wrong with it, and then write a better one.",
    spot: { ask: "Mark the phrases that make it worse.", rows: [["'We regret'", 0, "A little stiff. Survivable."], ["'some customers'", 1, "Three hundred. They can count, and so can we."], ["'may have'", 1, "It happened. They have bank statements."], ["'experienced'", 1, "As one experiences weather."], ["'billing irregularities'", 1, "We took their money twice."]] },
    write: "Your apology.",
    looks: ["says what we did|we|charged|twice|billed|took", "says sorry without conditions|sorry|apolog", "money back, by when|refund|back|today|by|within", "how it won't recur|now|change|check|again"],
    views: { cfo: "It can all be back by tomorrow noon, if someone lets me.", coo: "One line of code. I'd rather not say which." },
    ceo: "'Yesterday we charged you twice. That's our mistake, and we're sorry. Your money will be back by noon tomorrow, and if your bank charged you for it, we'll pay that too.' The lawyer's right that words can cost us. So can the lack of them. An apology with 'may' in it is a second insult.",
    teach: ["Crisis communication", "Passive voice", "Service recovery"] });

  add("inbox", M, { q: [1, 8], size: 1, title: "My inbox, forty minutes",
    brief: "I've forty minutes before the car comes. Put these in the order I should deal with them. One should be answered by somebody else, and one by nobody.",
    rank: { ask: "First dealt with at the top.", items: ["The bank: 'Please ring today about the covenant'", "The largest customer: 'Unhappy. Free at 4?'", "HR: 'Someone's crying in my office and is asking for you'", "Marketing: 'Which blue?'", "A prince with an inheritance"] },
    looks: ["consequence of waiting|wait|consequence|today|cost|late", "who else could take it|someone|else|delegate|marketing", "ring rather than write|call|ring|phone|minutes"],
    views: { hr: "Five minutes would do. It'd mean a lot.", cfo: "The bank. A covenant is a promise, and we may have broken one." },
    ceo: "The bank, because by tomorrow it's a different conversation. Then the customer gets a one-line 'yes, 4 o'clock'. Then I walk to HR, and that needs me and no keyboard. Marketing can choose its own blue. You may put HR first and I'd think no worse of you. The prince I leave to you.",
    teach: ["Loan covenant", "Eisenhower matrix", "Triage"] });

  add("agenda", M, { q: [1, 10], size: 1, title: "A meeting that needn't exist",
    roll: (d) => ({ n: d.int(8, 12), h: 1.5, cost: d.int(80, 110, 5) }),
    brief: (x) => `Every Monday ${x.v.n} people spend an hour and a half telling each other what they did last week. An hour of their time costs about $${x.v.cost} each. What does it cost us in a year of 48 weeks, and what would you put in its place?`,
    calc: [["Yearly cost, in $K", (x) => (x.v.n * x.v.h * x.v.cost * 48) / 1000, "$K", 3]],
    pick: [["Send the news in writing, and meet only for decisions", 3, "Read alone, argue together."], ["Cancel it", 1, "Bliss. For a month. Then nobody knows anything."], ["Keep it, but hold it standing up", 1, "Shorter. Equally pointless."], ["Keep it: people like it, and it's the only time they all see each other", 1, "They like the biscuits."]],
    looks: ["what's the meeting for|decide|decision|purpose|for|why", "who needs to be there|who|need|fewer|invite", "an owner and a next step|owner|action|next|by when"],
    views: { coo: "I do my email in it.", hr: "It's the only time that Support sees Sales. Don't lose that part.", cfo: "Nobody would approve that sum if I sent it as an invoice." },
    ceo: "Half an hour, decisions only, updates in writing the evening before. And HR has a point: some meetings are really about people seeing each other's faces. So we'll do that honestly, with breakfast, and not pretend that it's a status report. No agenda, no meeting. If you see one, you may say so. Tell them I sent you.",
    teach: ["Opportunity cost", "Agenda", "Meeting cost"] });

  add("brief-me", M, { q: [2, 20], size: 2, title: "Fifteen minutes with a banker",
    brief: "I'm meeting someone from a bank tomorrow. All that I know is a name and that they 'wanted to connect'. Prepare me: what do they likely want, what do we want, and what mustn't I say?",
    write: "Three short lists.",
    looks: ["what they gain|fee|sell|deal|loan|they want|business", "what we might get|we want|learn|terms|market|relationship|rate", "what must stay unsaid|not|never|secret|confidential|numbers|results", "a question to ask them|\\?|ask"],
    views: { cfo: "They want us to buy something, sell something or borrow something. They're not fussy.", sales: "They'll pay for lunch. That's something." },
    ceo: "They want a fee, so any advice will have one attached. We want to know what others like us are paying for money. And I don't mention this quarter's numbers or anything that isn't public, because a friendly chat about unpublished results is how friendly people end up in court. A good briefing answers one question: what will I know at the end that I don't know now?",
    teach: ["Material nonpublic information", "Investment bank", "Information asymmetry"] });

  add("decline-gracefully", C, { size: 1, title: "Say no for me",
    brief: "An old friend has asked me to invest in their restaurant, sit on its board and come to the opening. I can do one of the three. Write the note. I'd like to keep the friend.",
    write: "At most five sentences.",
    looks: ["the 'no' is clear|can't|cannot|won't|not able|no", "warmth that sounds real|friend|glad|proud|love|happy|delighted", "says yes to the smallest|opening|come|there|evening", "no invented excuse|because|rule|honest|friends"],
    views: { hr: "Say no early. A slow no is the cruellest sort." },
    ceo: "'I'll be at the opening, and I'll bring people who eat. I won't invest or join the board: I don't do business with friends, because I've few friends and I'd like to keep them.' Clear, true, kind. 'Let me think about it' would have been easier today and unforgivable in March.",
    teach: ["Assertive communication", "Conflict of interest", "Time management"] });

  add("minutes-actions", M, { q: [1, 12], size: 1, title: "What did we actually decide?",
    brief: "From yesterday's meeting, somebody wrote down everything that was said. Mark only what counts as a decision or an action. I'll be sending just those.",
    spot: { ask: "Mark the ones to send round.", rows: [["'We should probably look at pricing at some point.'", 0, "Nobody, sometime, perhaps."], ["'The CFO will send new prices to the heads by Friday.'", 1, "Who, what, when. Beautiful."], ["'Everyone agreed that quality's important.'", 0, "As against?"], ["'We won't open a second office this year.'", 1, "A decision not to is still a decision."], ["'Sales felt that the leads are weak.'", 0, "A feeling. It'll be back next week."], ["'Two engineers move to the setup project on Monday.'", 1, "Somebody's Monday has changed."]] },
    looks: ["who, what and when|who|when|by|owner|date", "ideas aren't commitments|idea|commit|maybe|vague|should", "check at the next meeting|next|check|follow|review"],
    views: { coo: "I didn't know it was my engineers. So I'm glad that you wrote it down." },
    ceo: "Three. Everything else was weather. If you can't write a name and a date next to it, then it hasn't been decided, only mentioned. And begin the next meeting by reading these three aloud. You'd be surprised how much gets done on the evening before.",
    teach: ["Action item", "Accountability", "SMART goals"] });

  add("travel", M, { q: [2, 14], size: 1, title: "Two cities, one day",
    roll: (d) => ({ fly: d.int(700, 1100, 50), hours: d.int(9, 12) }),
    brief: (x) => `I've been asked to fly out for a one-hour meeting with a possible customer worth perhaps $90K a year. The trip costs $${x.v.fly} and ${x.v.hours} hours of my time. Sales says there's a 1 in 3 chance if I go, and 1 in 5 if I ring. Do I go?`,
    calc: [["What the trip adds, on average, in $K a year", (x) => 90 * (1 / 3 - 1 / 5), "$K", 4]],
    pick: [["Go, but fill the day with two more customers", 3, "The flight's paid for once."], ["Ring instead, and spend the day we'd save on customers here", 2, "Fair, if something better needs those hours."], ["Send Sales", 1, "They want to see who they'd be ringing if it goes wrong."], ["Go, and come straight back so that you miss only one day in the office", 2, "The sum's in favour, just."]],
    looks: ["value of the hours, not only the ticket|hours|time|worth|instead", "are Sales's odds believable|odds|chance|1 in|believe|guess|estimate", "make the trip do more|more|other|also|while"],
    views: { sales: "They asked for you by name!", cfo: "The ticket's cheap. You aren't." },
    ceo: "Twelve thousand a year on average, for a day of mine. It's worth it if the odds are honest, and Sales has never quoted me odds that weren't cheerful. So I go and I see three people, not one. Think of cost as what else you could have done with it. The ticket's the smallest part.",
    teach: ["Expected value", "Opportunity cost", "Marginal benefit"] });

  add("gift", M, { q: [2, 20], size: 1, title: "A rather good watch",
    brief: "A supplier whose contract is up for renewal next month has sent me a watch. It's worth more than your bicycle. The card says 'With admiration'. What do I do with it?",
    pick: [["Send it back with thanks, and tell Finance", 3, "The admiration can stay."], ["Keep it: I won't be influenced", 0, "Everybody says that. It's why they send watches."], ["Give it to charity quietly", 1, "Nobly done. They still think you kept it."], ["Keep it, and renew the contract on merit, as we would have done anyway", 0, "Nobody will ever believe the second part."]],
    looks: ["how it looks as well as how it is|look|appear|seem|perception", "a rule for everyone|policy|rule|limit|everyone", "on record|record|tell|declare|write|finance"],
    views: { cfo: "Our rule is fifty dollars. That's rather more than fifty dollars.", sales: "What sort of watch?" },
    ceo: "Back it goes, today, with a warm note. I'd like to think that I can't be bought with a watch, and so does everyone who ever was. The reason we've a rule is that nobody notices when they're being influenced. That's how it works. And if I kept it, on what grounds would I stop anyone else?",
    teach: ["Reciprocity", "Conflict of interest", "Code of conduct"] });

  add("notes-on-people", M, { q: [3, 20], lvl: 1, size: 2, critical: 2, title: "Tell me about my own executives",
    brief: "You see more of the corridors than I do. In confidence: what does each of my four heads do well, and which of them is quietly struggling? I want what you've seen, and not what you've heard.",
    write: "Your observations, and how sure you are.",
    looks: ["something seen, not only gossip|saw|seen|noticed|when|meeting|told me", "fair as well as frank|well|good|strong|but|though", "how sure you are|sure|think|may|might|could be|only", "what might help|help|could|suggest|need"],
    views: { hr: "Be careful with this one. It tells the CEO about you as well." },
    ceo: "Thank you. I was listening for two things: whether you'd separate what you saw from what you'd heard, and whether you'd be fair to the one you like least. Anybody can bring me gossip. I've plenty. It's rare to find someone who'll say, 'I'm not sure, but here's what I saw.' That's the person you start to ask first.",
    teach: ["Direct observation", "Hearsay", "Emotional intelligence"] });

  add("represent-me", C, { q: [4, 20], lvl: 1, size: 2, critical: 3, title: "Go in my place",
    brief: "I'm double-booked. You'll sit in for me at a meeting with a customer who wants to end their contract early. You may offer something, but you can't agree to anything beyond a month's fee. What do you say in the first minute, and what do you do when they ask for three months?",
    write: "The first minute, and your answer to 'three months'.",
    looks: ["listening before offering|listen|ask|why|understand|tell me|hear", "honest about your limits|can't|limit|authority|ceo|check|i'm able", "something other than money|help|fix|support|instead|offer|extend", "when they'll have an answer|today|tomorrow|by|noon|call"],
    views: { sales: "Whatever you do, don't fill the silence.", cfo: "One month. I'll know if it was two." },
    ceo: "Never pretend to more authority than you've got, nor to less. 'I can agree to one month today. Three isn't mine to give. I'll ask, and you'll have an answer by noon tomorrow.' Said calmly, that makes you stronger. Many people leave because they weren't heard, so the first minute's theirs. I wouldn't send you if I didn't think you could do it.",
    teach: ["Apparent authority", "BATNA", "Active listening"] });

  add("choose-for-me", M, { q: [6, 20], lvl: 2, size: 3, critical: 3, title: "You decide",
    roll: (d) => ({ a: d.int(260, 320, 10), pa: d.int(55, 65, 5), b: 140 }),
    brief: (x) => `I'm going to do what you say on this, so think. Project A has a ${x.v.pa}% chance of earning us $${x.v.a}K and otherwise earns nothing. Project B will earn $${x.v.b}K, for certain. We can only do one. It's real money and I won't second-guess you.`,
    calc: [["Expected value of A, in $K", (x) => (x.v.a * x.v.pa) / 100, "$K", 2], ["How much more than B, in $K", (x) => (x.v.a * x.v.pa) / 100 - x.v.b, "$K", 5]],
    pick: [["A: we can afford to lose this one", 3, "The condition matters more than the choice."], ["B, because certainty lets us plan, and a bird in the hand is worth two", 2, "Right for a company that can't miss. Is that us?"], ["Ask you to decide", 0, "I did just explain."]],
    looks: ["can we afford the bad outcome|afford|lose|survive|cash|small", "one bet or many|many|often|repeat|once|portfolio", "who bears it if it fails|responsib|i would|own|my|accept"],
    views: { cfo: "I'd take B. But I'd also wear a helmet in the bath.", sales: "A! Obviously A!" },
    ceo: "Then that's what we'll do. If you chose A: a firm that makes a hundred small bets should take the better average each time, provided no single one can sink it. If you chose B because we couldn't bear to lose, that's reasoning too. What I wanted was for you to feel what it's like when nobody's going to check. That feeling is the job.",
    teach: ["Expected value", "Risk aversion", "Diversification"] });

  add("mentor-new", M, { q: [6, 20], lvl: 1, size: 1, title: "Somebody new, watching you",
    brief: "We've a summer intern who is terrified. I'm giving them to you for a week. What do you teach them on the first day, and what do you let them get wrong?",
    write: "The first day, and one mistake that you'd allow.",
    looks: ["a real piece of work|real|task|work|own|do", "safe mistakes|mistake|wrong|safe|small|learn|let", "asks about them|ask|what|want|they|interest", "how it felt to be new|I|when|remember|first|new"],
    views: { hr: "They've been here since seven. We open at nine." },
    ceo: "Give them something real and small, where being wrong costs an afternoon. Then don't rescue them too quickly. It's the hardest thing in managing: standing by with the answer in your pocket. You might notice that I've been doing it to you for some time.",
    teach: ["Coaching", "Psychological safety", "Learning by doing"] });

  add("succession", M, { q: [8, 20], lvl: 1, size: 2, critical: 2, title: "If I fell under a bus",
    brief: "Suppose I were gone tomorrow. Who takes my chair for the first ninety days, who takes it for good, and what would only I have known? Be practical. I'm not superstitious.",
    write: "Three answers.",
    looks: ["a named role for the short term|cfo|coo|interim|board|acting", "a different answer for the long term|search|long|permanent|outside|train|candidate", "knowledge only in one head|password|relationship|know|write|document|contact", "who decides: the board|board|decide|director"],
    views: { cfo: "I'd do ninety days. Not ninety-one.", hr: "I've been asking for this list since I came.", coo: "I don't want it. Please write that down." },
    ceo: "The CFO for ninety days, because calm matters more than vision when people are frightened. For good, the board decides, not me. And I've made a list of eleven things that only I know. That's eleven failures. A company that depends on one person isn't a company. It's a one-man band with a payroll.",
    teach: ["Succession planning", "Key person risk", "Interim management"] });

  add("ethics-line", M, { q: [4, 20], size: 2, critical: 3, title: "Everybody does it",
    brief: (x) => `Sales has a deal worth ${x.$(x.c.lastRev * 0.03)}. The buyer at the customer has hinted that a 'consulting fee' to his cousin's firm would speed things up. In his country, we're told, everybody does it. We're ${x.c.growing ? "having a fine quarter" : "short of a good quarter"}. What do I say to Sales?`,
    pick: [["No, in writing, and we tell our lawyer today, even if it costs us the deal", 3, "Expensive for a week. Cheap for ever."], ["Pay, but call it marketing", 0, "Now it's bribery and false accounts. They sentence those separately."], ["Let Sales decide", 0, "Nice try. You'd be just as guilty."], ["Ask the buyer's boss if they know, and let them decide how to handle it", 2, "Brave. Ask the lawyer first."]],
    looks: ["bribery is a crime at home|bribe|crime|illegal|FCPA|law", "what it would teach our people|teach|culture|again|example|next", "accept losing the deal|lose|deal|cost|walk|worth"],
    views: { sales: "I didn't say we'd pay. I said I'd ask. I'm asking.", cfo: "I'd have to write it down as something. I won't." },
    ceo: "No. American law follows us abroad, and people go to prison for a cousin. But suppose that it were legal. The day after we pay, everybody here knows what we are, and so does the buyer. He'd be back. I'd rather miss the quarter. You only really have principles on the days when they cost you something.",
    teach: ["Foreign Corrupt Practices Act", "Bribery", "Tone at the top"] });

  add("trade-off-stake", M, { q: [3, 20], size: 2, title: "Whose company is it?",
    roll: (d) => ({ save: d.int(120, 240, 20) }),
    brief: (x) => `Switching to a cheaper cleaning firm saves $${x.v.save}K over five years. Our cleaner has been coming here for nine. The new firm pays its people badly. Investors would never notice either way. Who do I owe what?`,
    pick: [["Look for part of the saving elsewhere, keep the cleaner, and be able to explain it to the owners", 3, "'Able to explain it' is the hinge."], ["Take the saving: it's the owners' money, and my duty's to them", 2, "A respectable answer. Plenty of judges would nod."], ["Keep the cleaner and don't mention it", 1, "It's kind, with other people's money, in secret."], ["Ask the staff to vote", 1, "They'll vote for the cleaner. With the owners' money."]],
    looks: ["duty to the owners|owner|shareholder|investor|duty", "duty to others|staff|people|community|stakeholder|cleaner", "honest about the cost|explain|open|honest|tell|cost"],
    views: { cfo: "It's real money. It's also about what we waste on software that nobody opens.", hr: "Everybody knows the cleaner's name. Not everybody knows the CFO's." },
    ceo: "People will tell you that the law makes me take the cheapest offer. It doesn't. I've a wide discretion, as long as I can say how it serves the company in the long run. I think it does: people work better in a place that behaves decently. But I must be willing to say that out loud to the people whose money it is.",
    teach: ["Stakeholder theory", "Shareholder primacy", "Corporate social responsibility"] });

  add("macro-brief", "finance", { q: [2, 20], size: 2, title: "What does the news mean for us?",
    brief: "The news app on your computer shows what's happened in the world lately. Choose one thing from it. Trace it step by step until it reaches our bank account: this happens, so customers do that, so we see this. Then tell me what we'd do.",
    write: "The event, the chain and our response.",
    looks: ["a real event named|rate|inflation|law|war|virus|election|bank|market|trade|unemploy|fed", "step by step|so|then|because|therefore|which", "ends in our figures|revenue|cash|cost|customer|churn|hire", "a response|we|should|would|could|prepare"],
    views: { cfo: "Follow the money: whose costs rise, and what do they cut first?", sales: "When customers get nervous, their lawyers read more slowly. That's the first sign." },
    ceo: "Most people read the news like weather: it's a pity, and what's for lunch? The trick is to follow it three steps further. Rates rise, so our customers' loans cost more, so they freeze new spending, so our sales take longer, so our cash comes later. By the time it reaches us, everyone calls it a surprise.",
    teach: ["Macroeconomics", "Transmission mechanism", "Second-order effects"] });

  add("lessons", M, { q: [5, 20], size: 1, title: "What have you changed your mind about?",
    brief: "Not a trick. Since you came here, what did you believe about running a company that you no longer believe? I'll tell you mine afterwards.",
    write: "What you thought, what you think now, and what changed it.",
    looks: ["a real earlier belief|thought|believed|used to|assumed", "what changed it|because|when|saw|after|until", "what you'd do differently|now|would|instead|different"],
    views: { hr: "The CEO asks everyone this in the end. There's no right answer. There are several wrong ones." },
    ceo: "Mine: I used to think that my job was to have the answers. Then I noticed that the more I had, the fewer anybody brought me. Now I think it's to notice which question we're all avoiding. If you can't name something that you've changed your mind about, you haven't been paying attention. Or you've been paying attention only to me.",
    teach: ["Intellectual humility", "Double-loop learning", "Confirmation bias"] });

  add("trust-calib", M, { q: [3, 20], size: 1, title: "How sure are you?",
    roll: (d) => ({ said: 90, right: d.int(11, 13) }),
    brief: (x) => `Last year our heads made 20 predictions that they were '${x.v.said}% sure' of. ${x.v.right} came true. So what does '90% sure' mean in this building, and what should I do with the next one I'm told?`,
    calc: [["How often they were right", (x) => (x.v.right / 20) * 100, "%", 1]],
    pick: [["As a bit better than a coin toss, and start keeping score", 3, "Weather forecasters are well calibrated. They're told every day."], ["Trust the head who sounds most sure, since they know their own department best", 0, "Confidence is a personality, not a measurement."], ["Ignore predictions", 1, "You're then left with yours."]],
    looks: ["overconfidence is usual|overconfiden|confident|sure|bias", "keep a record|record|score|track|write|measure", "ask for ranges|range|between|low|high|odds"],
    views: { sales: "I was 100% sure. That's different.", cfo: "I say 70% and I'm usually right. Nobody listens, as it sounds weak." },
    ceo: "It means about sixty. They aren't lying. Nobody's ever shown them the score. From now on we write them down with a number and read them back in six months. The person who says '70%' and is right seven times out of ten is worth more to me than a prophet. Prophets don't publish their failures.",
    teach: ["Overconfidence bias", "Calibration", "Confidence interval"] });
}
