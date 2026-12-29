// The general library, part four: the law, and keeping the thing running.
{
  const LIBRARY = (globalThis.LIBRARY = globalThis.LIBRARY || []);
  const L = "law", O = "operations";
  const add = (id, area, rest) => LIBRARY.push({ id, area, ...rest });

  add("contract-read", L, { q: [1, 20], size: 2, critical: 2, title: "Read this before I sign it",
    brief: "A supplier has sent what they call a 'standard' contract. In all my life I've never met one. Mark the clauses that I shouldn't sign as they stand.",
    spot: { ask: "Mark the dangerous clauses.", rows: [["Renews for three years unless cancelled in writing 180 days before the end", 1, "Nobody has ever remembered on day 180."], ["Payment within 30 days of the invoice", 0, "Ordinary."], ["We cover all their losses, without limit, whatever the cause", 1, "'Without limit' has ended companies."], ["Either side may end it if the other breaks it and doesn't mend it in 30 days", 0, "Fair to both."], ["They may change prices by posting it on their website", 1, "Then it isn't a price. It's a mood."], ["Both sides keep the other's secrets", 0, "Good manners, in writing."], ["Anything we build with their tool belongs to them", 1, "You'd be paying to work for them."]] },
    looks: ["limits on liability|limit|liab|cap|loss", "a reminder or a shorter renewal|renew|cancel|remind|shorter", "what we'd ask for instead|instead|propose|change|ask|mutual"],
    views: { cfo: "I set a reminder for the last one. It was for the wrong year.", coo: "Look at who owns what we make. I missed that once." },
    ceo: "Four. The unlimited one is the killer: a contract worth fifty thousand shouldn't be able to cost us everything. Notice that each one sounds reasonable when read quickly. That's workmanship. Send it back with our changes. They'll say it's standard. Then they'll accept three of the four.",
    teach: ["Indemnity", "Limitation of liability", "Evergreen clause"] });

  add("ip-leak", L, { q: [2, 20], size: 2, critical: 2, title: "He brought it with him",
    brief: "A new engineer has come from a rival. In his first week he's been a marvel. Today I learn that he has a folder of his old employer's code on his laptop. 'Just for reference.' What do we do?",
    pick: [["Stop him using it, and call our lawyer", 3, "Stop, preserve, ask, check. In that order."], ["Tell him to delete everything today and sign something to say that he has", 0, "That's destroying evidence. It now has two crimes in it."], ["Say nothing: nobody knows", 0, "He does. And now you do. That's what a court would call knowing."], ["Dismiss him at once", 1, "Perhaps later. First find out what he put where."]],
    looks: ["don't destroy it|evidence|preserve|delete|keep|destroy", "has it touched our product|product|our code|mixed|check|used", "a rule for new people|onboard|new hire|sign|policy|train"],
    views: { coo: "He's very quick. I did wonder.", hr: "He signed our paper about this on day one. Nobody reads that paper." },
    ceo: "The lawyer, now. People go to prison for this, and companies pay hundreds of millions. He may keep what's in his head. He may not keep what's in the folder. The dreadful part is that he meant well. Next time, somebody says it out loud on the first morning: 'Bring your skill. Leave their files.'",
    teach: ["Trade secret", "Defend Trade Secrets Act", "Litigation hold"] });

  add("patent-troll", L, { q: [3, 20], size: 2, title: "A letter from Delaware",
    roll: (d) => ({ ask: d.int(60, 120, 10), fight: d.int(400, 900, 50) }),
    brief: (x) => `A firm we've never heard of says that we infringe its patent on 'a method for showing a list'. It'll go away for $${x.v.ask}K. Our lawyer says that fighting costs about $${x.v.fight}K and we'd probably win. What's the wise thing?`,
    calc: [["Cost of paying, as a share of the cost of fighting", (x) => (x.v.ask / x.v.fight) * 100, "%", 4]],
    pick: [["Neither yet: answer through a lawyer, ask for details, and look for others who got the letter", 3, "Bullies hate paperwork and company."], ["Pay: it's cheaper than a year of lawyers, and it'll be forgotten by the spring", 1, "This time. They sell lists of those who pay."], ["Fight to the end on principle", 1, "Principle, at that price, needs a budget line."], ["Throw it away", 0, "It has a date on it. The date is real."]],
    looks: ["the price is set to be just under the fight|cheaper|cost|less|price|fight", "paying invites more|again|others|more|reputation|precedent", "act within the deadline|deadline|answer|reply|lawyer|date"],
    views: { cfo: "They've done that sum too. That's how they chose the number.", coo: "We show lists. I can't deny it." },
    ceo: "We answer, politely, through counsel: which claim, which feature, what evidence? Many of these letters go quiet when somebody writes back. If there are twenty of us we can share a lawyer and attack the patent itself. Paying is the sensible choice for one company, once. That's precisely the business they're in.",
    teach: ["Patent infringement", "Settlement", "Precedent"] });

  add("contractor", L, { q: [2, 20], size: 2, critical: 2, title: "Employees in disguise",
    brief: "We've six 'contractors' who've worked here full-time for two years. They've desks, company email and a manager who approves their holidays. We pay them by invoice, without benefits or payroll tax. Any trouble?",
    pick: [["Yes: they're employees in all but name, so put it right before someone does it for us", 3, "The name on the paper isn't what counts."], ["No: they signed a contract that says they aren't, and they were glad to", 0, "You can't sign away the law."], ["Take their desks away", 0, "It hides the evidence and hurts their backs."], ["End all six contracts", 1, "Six people with a grievance and a very good case."]],
    looks: ["control over how and when|control|manager|hours|how|when", "tax and benefits owed|tax|benefit|owe|penalt|back", "the decent side|fair|people|treat|right"],
    views: { hr: "They came to the summer party. In company shirts.", cfo: "I can estimate what we'd owe. I'd rather sit down first." },
    ceo: "We control when they come, how they work and whether they may go to the beach. That's an employee. We offer all six proper jobs, and we ask a lawyer how to settle the past. It'll cost something. It costs far less when you go to them than when they come to you.",
    teach: ["Employee misclassification", "Independent contractor", "Payroll tax"] });

  add("data-breach-plan", L, { q: [2, 20], size: 2, critical: 2, title: "Write it while it's quiet",
    brief: "We've never had a serious data leak. That's exactly when to plan for one. If it happened tonight, what are the first five things, in order?",
    rank: { ask: "First hour first.", items: ["Stop it spreading, without destroying the evidence", "Get the lawyer and one person in charge on the phone", "Find out what was taken and whose it was", "Tell those affected, and the authorities, within the legal time", "Publish what went wrong and what's changed"] },
    looks: ["one person in charge|one|charge|lead|who|name", "legal clock|72|hours|law|deadline|notify", "tell the truth early|truth|honest|early|admit|tell"],
    views: { coo: "Everyone's instinct is to switch everything off. Please don't. It erases the footprints.", sales: "Let my customers hear it from me. Before the news." },
    ceo: "Contain, call, find out, tell, explain. The two mistakes I've seen are erasing the evidence out of panic, and saying 'only a few customers' on day one and 'everyone' on day nine. People forgive a burglary. They don't forgive being lied to about it. Print this. If we're ever hacked, we won't be able to open the file.",
    teach: ["Incident response", "Breach notification", "Data breach"] });

  add("claims-law", L, { size: 1, title: "May we say that?",
    brief: "Here's Marketing's new page. The law says that a claim must be true and that we must be able to prove it. Mark the ones that would get us a letter.",
    spot: { ask: "Mark the lines we couldn't defend.", rows: [["'Used by over 600 companies'", 0, "Countable, and true if we count."], ["'The most secure platform in the world'", 1, "Measured by whom? Tuesday?"], ["'Customers say they save five hours a week'", 0, "If they did, and we kept the letters."], ["'100% guaranteed never to fail'", 1, "It failed in March."], ["'Free' (card charged after 14 days, in grey text)", 1, "The regulator collects these."], ["'We think you'll love it'", 0, "An opinion. Rather a sweet one."], ["'Clinically proven to raise morale'", 1, "By which clinic?"]] },
    looks: ["evidence on file before we say it|evidence|prove|proof|file|before", "opinion against fact|opinion|fact|puff|claim", "hidden terms|hidden|clear|small|terms|charge"],
    views: { sales: "I said 'most secure in the world' in a meeting. Is that all right?", cfo: "It's only expensive if someone believes you." },
    ceo: "'We think you'll love it' is puffery: nobody could be deceived. 'Most secure in the world' is a statement of fact, and we'd have to prove it. The free trial is the one that would really hurt us. If it needs grey text, we already know that it's wrong.",
    teach: ["False advertising", "Puffery", "Federal Trade Commission"] });

  add("antitrust-lunch", L, { q: [3, 20], size: 1, critical: 2, title: "A friendly lunch",
    brief: "The CEO of our main rival has invited me to lunch. 'We're both being killed on price,' says the message. 'Let's talk about not doing that.' I like them. What do I do?",
    pick: [["Decline in writing, and tell our lawyer", 3, "Boring lunch, excellent decision."], ["Go, but don't discuss prices, and leave if anybody else does", 1, "Then why did you go? That's what they'll ask."], ["Go and listen", 0, "Listening is how one joins."], ["Agree a small rise together", 0, "It's a crime. Personally yours, with a cell."]],
    looks: ["price fixing is a crime|crime|illegal|price fixing|antitrust|jail|prison", "a record of refusing|writing|record|email|lawyer", "customers are the victims|customer|compet|pay more|harm"],
    views: { sales: "They do pay for a good lunch.", cfo: "I've seen people pay for that lunch for ten years." },
    ceo: "I'm not hungry. Two rivals agreeing on prices is a crime even if it's done over soup and nothing's signed, and people really do go to prison for it. I write back: 'We set our prices alone, and I can't discuss them.' That one sentence, with a date on it, may be the most valuable thing I write all year.",
    teach: ["Price fixing", "Sherman Antitrust Act", "Collusion"] });

  add("ada-access", L, { q: [2, 20], size: 1, title: "She can't use our website",
    brief: "A blind customer writes that our new design doesn't work with her screen reader. She's polite. She mentions that other companies have been sued for this. Engineering says fixing it would take three weeks. Priorities?",
    pick: [["Fix it now, and ask her to test it", 3, "She's offered free expertise and good manners."], ["Send it to the lawyers, and say nothing to her that we might regret", 1, "They'll tell you to fix it. By the hour."], ["Put it on next year's list", 0, "She has kept using us so far. Notice the 'so far'."], ["Offer her a refund", 0, "She wanted in, not out."]],
    looks: ["it's the law|law|ADA|legal|sue|required", "it helps many others|others|many|everyone|better|also", "involve her|her|test|ask|thank"],
    views: { coo: "We broke it in the redesign. It used to work. I'm not proud.", sales: "One in six or so people has some disability. I'd call that a market." },
    ceo: "Now, and I'll write to her myself. We put up a building and forgot the door. It's the law, it's decent, and it's good business. That's rare enough that I'd enjoy it. Things made easier for one person usually turn out easier for everybody. Ask anyone who's pushed a pram up a wheelchair ramp.",
    teach: ["Americans with Disabilities Act", "Accessibility", "Curb-cut effect"] });

  add("noncompete", L, { q: [2, 20], size: 1, title: "Forbidden to work for anyone",
    brief: "Our contracts say that anyone who leaves may not work for a rival for two years. A receptionist has asked if it applies to her. HR says that it applies to everyone. Should it?",
    pick: [["No: protect secrets with a secrecy clause, and drop this for nearly everyone", 3, "Guard the recipe, not the cook."], ["Yes: rules are rules, and they read it before they signed", 0, "She knows where the good biscuits are. That's the secret."], ["Keep it but don't enforce it", 1, "It frightens the honest and stops nobody else."], ["Six months, for those with real secrets, and pay them for it", 2, "Defensible, where the law allows it at all."]],
    looks: ["what we're protecting|secret|protect|customer|why", "some states forbid it|state|california|law|enforce|void", "effect on hiring and goodwill|hire|fair|trust|leave|join"],
    views: { hr: "It was copied from a template. By someone who's since joined a rival.", coo: "Engineers read that clause and stop reading." },
    ceo: "We drop it. Several states won't enforce it anyway. If the only thing keeping people here is a paragraph, we've a bigger problem than rivals. Secrets are covered by another clause, and that one I'd defend to the last lawyer. Tell the receptionist she's free to go, and that we hope she won't.",
    teach: ["Non-compete agreement", "Non-disclosure agreement", "Consideration"] });

  add("board-minutes", L, { q: [2, 20], size: 1, title: "What goes in the minutes?",
    brief: "You're taking the minutes on Thursday. Minutes can be read out in court one day. Mark what doesn't belong there.",
    spot: { ask: "Mark the lines to leave out.", rows: [["'The board approved the budget, with one against.'", 0, "A decision and a count."], ["'Mr. Hale said the CFO was \"out of their depth\".'", 1, "Now it lives forever."], ["'The board asked about the risk and reviewed three alternatives.'", 0, "Shows that they did their job. Gold."], ["'Everyone laughed.'", 1, "At what? asks the judge."], ["'A director left the room for the vote on his own firm.'", 0, "Precisely what it's for."], ["'I thought the plan sounded risky.'", 1, "It isn't your diary."]] },
    looks: ["decisions, not conversation|decision|decid|approve|vote", "proof that they were careful|careful|consider|duty|proof|question", "approve and store them|approve|sign|store|next|copy"],
    views: { cfo: "Short. Then shorter.", hr: "Never write a joke down. They don't keep." },
    ceo: "Who was there, what was decided, what they looked at before deciding. Minutes aren't a story. They're the proof that sensible people thought about it. If a decision turns out badly, no court will punish us for being wrong. They might for not having asked.",
    teach: ["Business judgment rule", "Fiduciary duty", "Corporate minutes"] });

  add("expense-fraud", L, { q: [3, 20], size: 2, critical: 2, title: "Four dinners in one evening",
    roll: (d) => ({ n: d.int(3, 5), each: d.int(140, 220, 20) }),
    brief: (x) => `Finance found that one salesperson claimed ${x.v.n} client dinners on the same evening, about $${x.v.each} each, in two different cities. They're popular and close to their target. How do we handle it?`,
    calc: [["What the claims come to", (x) => x.v.n * x.v.each, "$", 1]],
    pick: [["Check a year of claims, and hear them out with HR present", 3, "Fair, complete and dull. That's the ideal."], ["Ask for the money back, give them a fright, and never speak of it again", 1, "You've put a price on lying. It's a low one."], ["Dismiss them today", 1, "There may be an explanation. There won't be, but there may."], ["Let it pass until the target's met", 0, "Now it's your fraud as well."]],
    looks: ["the amount isn't the point|trust|amount|small|lie|principle", "a fair hearing|hear|ask|explain|fair|both", "how it got through|control|approv|check|how|missed"],
    views: { cfo: "Someone approved these. I'd like to know if they can count.", sales: "I'll be honest, I signed them. I sign a lot of things.", hr: "Me in the room, please. And notes." },
    ceo: "The sum's trivial, and that's the lesson: someone who'll lie for a few hundred dollars will lie for a lot more. We check the year, hear them, and then I'd expect to part. And there's a second fault. Two signatures were on those claims. A control nobody uses isn't a control. It's a decoration.",
    teach: ["Internal controls", "Segregation of duties", "Expense fraud"] });

  add("hiring-questions", L, { q: [1, 16], size: 1, title: "You can't ask that",
    brief: "Before you sit in on interviews, mark the questions that you must not ask. In America some of these can cost us a lawsuit.",
    spot: { ask: "Mark the forbidden questions.", rows: [["'Do you plan to have children?'", 1, "Never. Not even as small talk."], ["'Tell me about a time you missed a deadline.'", 0, "Excellent, and they'll squirm."], ["'What year did you leave school?'", 1, "You've just asked their age."], ["'May you legally work in this country?'", 0, "Allowed, if you ask everybody."], ["'That's an unusual name. Where's it from?'", 1, "You meant it kindly. So did the last one."], ["'This job means lifting boxes. Can you do it?'", 0, "It's about the job. Fine."], ["'Do you go to church on Sundays?'", 1, "Ask if they can work Sundays, if the job needs it."]] },
    looks: ["ask about the job|job|work|task|relevant", "ask everyone the same|same|everyone|all|consistent", "even small talk counts|small talk|chat|friendly|casual"],
    views: { hr: "Print it. Put it on the table. Look at it while you talk." },
    ceo: "The test's simple: does the answer tell me if they can do the job? If not, I've no business knowing. Most illegal questions are asked by pleasant people making conversation, and it doesn't help. Ask every candidate the same things. It's safer, and you'll hire better too.",
    teach: ["Protected class", "Title VII", "Structured interview"] });

  add("no-again", O, { q: [1, 12], size: 2, critical: 2, title: "Stop it happening again",
    roll: (d) => ({ hours: d.int(2, 5) }),
    brief: (x) => `We were down for ${x.v.hours} hours on Tuesday. An engineer changed a setting on the wrong machine. The report concludes: 'Human error. The engineer has been reminded to be careful.' I threw it away. Why? And what should it say?`,
    pick: [["Change the system so that one slip can't do that", 3, "People slip. That isn't news."], ["Give the engineer a written warning, so that everybody takes more care", 0, "The next one to break something will hide it."], ["Stop all changes for a month", 1, "And all improvement."], ["Accept the report", 0, "I did throw it away."]],
    looks: ["ask why several times|why|root|cause|behind", "make the mistake hard to make|prevent|check|system|second|confirm|design", "safe to report|blame|safe|report|honest|hide"],
    views: { coo: "The two machines have almost the same name. I've mentioned it.", hr: "The engineer hasn't slept. They told us themselves, within a minute. I'd reward that." },
    ceo: "'Be careful' isn't a plan, it's a prayer. Why could one person do it alone? Why do both machines have the same name? Why did it take us an hour to notice? Rename them, require a second pair of eyes, and set an alarm. And thank the engineer for owning up in a minute. That minute saved us more than the report did.",
    teach: ["Root cause analysis", "Blameless post-mortem", "Five whys"] });

  add("bottleneck", O, { size: 2, title: "Everyone's busy, nothing comes out",
    roll: (d) => ({ a: d.int(18, 24), b: d.int(8, 11), c: d.int(16, 22) }),
    brief: (x) => `New customers go through three steps. Sales hands over ${x.v.a} a week, Setup can manage ${x.v.b}, and Training can manage ${x.v.c}. The heads want two more people in each department. Where do you put the next hire, and why?`,
    calc: [["New customers who can finish each week", (x) => x.v.b, "", 0], ["The queue in front of Setup after 4 weeks", (x) => (x.v.a - x.v.b) * 4, "", 0]],
    pick: [["Setup, only Setup", 3, "The chain's as fast as its slowest link."], ["Two in each, to be fair", 0, "You'd lengthen the queue at three times the cost."], ["Sales, for growth", 0, "To pour faster into a blocked funnel."], ["Training, because they asked first and they've waited longest", 0, "They're waiting for work. Politely."]],
    looks: ["the slowest step decides all|slow|limit|bottleneck|constraint", "the next bottleneck|next|then|training|move", "relieve before hiring|simplif|remove|help|before|move"],
    views: { sales: "I could bring thirty. Easily.", coo: "Please don't." },
    ceo: "Setup. Improving anything else is worth precisely nothing until that's done. And before hiring I'd ask what Setup does that somebody else could, or nobody need. When you've fixed it, the bottleneck moves, so look again. Busy departments aren't the goal. Finished customers are.",
    teach: ["Theory of constraints", "Bottleneck", "Throughput"] });

  add("uptime", O, { size: 1, title: "What does 99.9 mean?",
    roll: (d) => ({ ask: d.pick([99.99, 99.95]) }),
    brief: (x) => `Our contracts promise 99.9% uptime. A large customer wants ${x.v.ask}%. Sales has all but agreed. Before I sign: how many minutes a month may we be down under each?`,
    calc: [["Minutes a month at 99.9% (30 days)", 43.2, "", 2], ["Minutes a month at what they ask", (x) => 43200 * (1 - x.v.ask / 100), "", 3]],
    pick: [["Find out what an hour of downtime costs them, then price it", 3, "Perhaps they need it. Perhaps a consultant wrote it."], ["Sign: we're rarely down, and they'd hardly ever claim it", 0, "'Rarely' was two hours, in March."], ["Refuse", 1, "Honest. You might have sold it instead."]],
    looks: ["each nine costs far more|cost|expens|more|each|nine", "a promise needs a remedy|credit|refund|penalt|remedy|breach", "what they really need|need|why|really|hours"],
    views: { coo: "At that level nobody may sleep. I'd need people on three continents.", sales: "I said 'shouldn't be a problem'. I meant spiritually.", cfo: "Whatever we refund when we miss it, assume that we'll miss it." },
    ceo: "One small digit, and four minutes instead of forty. It means a second everything. Each extra nine costs about as much as all the ones before. So I ask what an hour down would cost them. If the answer's a fortune, they'll gladly pay for it. If it's nothing much, they'll take 99.9 and be happy.",
    teach: ["Service level agreement", "Uptime", "Redundancy"] });

  add("tech-debt", O, { q: [3, 20], size: 2, critical: 2, title: "The bit held together with string",
    roll: (d) => ({ slow: d.int(25, 40, 5) }),
    brief: (x) => `Engineering says that ${x.v.slow}% of its time goes on patching old code. They want three months without new features to rebuild it. Sales says that three months without news is death. Judge between them.`,
    pick: [["A fifth of the team's time on it all year, starting with what breaks most", 3, "Pay the debt off monthly, like an adult."], ["The full three months, so that it's done once and done properly", 1, "Rebuilds take twice as long as promised. Then you've had six months without news."], ["Refuse: customers don't see it", 0, "They see it every time it falls over."], ["Hire more engineers", 1, "To patch faster. In each other's way."]],
    looks: ["interest on the debt|debt|interest|slow|cost|grow", "the worst first|worst|most|first|priorit|breaks", "keep something visible coming|customer|visible|feature|sales|news"],
    views: { coo: "Every feature is built on top of it. You're adding floors to a shed.", sales: "Name me one customer who has ever thanked us for tidying.", cfo: "I understand debt. What's the interest rate?" },
    ceo: "A fifth of their time, every week, for good. When you hurry you borrow, and it's perfectly sensible to borrow. It's not sensible to forget that you did. Grand rebuilds nearly always disappoint: the old thing was ugly because it had learned a great deal. Mend the worst part first, and show me each month.",
    teach: ["Technical debt", "Opportunity cost", "Refactoring"] });

  add("queue", O, { size: 1, title: "The Monday mountain",
    roll: (d) => ({ in: d.int(110, 140, 5), cap: 100, rest: d.int(82, 90) }),
    brief: (x) => `Support gets ${x.v.in} questions each Monday, and about ${x.v.rest} on every other weekday. The team can answer ${x.v.cap} a day. On average it's fine. Customers say we're slow. How can both be true?`,
    calc: [["Left over on Monday evening", (x) => x.v.in - x.v.cap, "", 0], ["Average questions per weekday", (x) => (x.v.in + 4 * x.v.rest) / 5, "", 2]],
    pick: [["Move people's hours, and quiet work, around Monday", 3, "No one hired. Nobody waits until Wednesday."], ["Hire for Monday's peak, so that no customer ever has to wait again", 1, "And pay them to sit still on Thursday."], ["Nothing: the average is fine", 0, "The river's three feet deep on average. Don't wade."], ["Ask customers to write on Tuesdays", 0, "Charming. No."]],
    looks: ["averages hide peaks|average|peak|monday|hide|vary", "smooth the demand or shift the staff|shift|move|schedule|spread|part-time", "what causes Mondays|why|weekend|cause|prevent"],
    views: { coo: "Half of Monday's are 'I forgot my password'.", cfo: "On average I'm comfortable. My head's in the oven and my feet are in the freezer." },
    ceo: "Averages don't answer the phone. People do, and on Monday there aren't enough of them. No training, no holidays and no meetings on Mondays, and Thursday for everything else. Then look at what they're asking. If half have forgotten their password over the weekend, that isn't a staffing problem. It's a button.",
    teach: ["Capacity planning", "Flaw of averages", "Queueing"] });

  add("supplier-single", O, { q: [2, 20], size: 2, title: "Only one place to buy it",
    roll: (d) => ({ more: d.int(8, 15) }),
    brief: (x) => `One small company sends all our customers' emails. It's cheap and good. It has five employees, and one of them is its founder's cat. A second supplier costs ${x.v.more}% more. What do we do about it, if anything?`,
    pick: [["Keep it, and send a tenth through a second one so that we could switch in a day", 3, "Insurance that you've tested."], ["Leave it alone: it's never let us down, and moving is a risk as well", 1, "It'll be fine until the founder has flu."], ["Move to the larger one", 1, "Large ones fail too. With a longer hold tune."], ["Buy the company", 0, "Now it's your cat."]],
    looks: ["how bad if it failed|fail|stop|risk|happen|down", "a tested second route|second|backup|test|switch|alternative", "cost against peace of mind|cost|worth|cheap|insurance"],
    views: { coo: "If they stopped, no customer could reset a password. For days.", cfo: "I'm fond of them. They send handwritten invoices." },
    ceo: "A tenth goes through someone else, all the time. A spare that you've never used isn't a spare, it's a hope. Ask three things about any supplier: what happens if they vanish, how soon would we know, and how long to replace them? We only spend money on those where the answers are 'a lot', 'at once' and 'weeks'.",
    teach: ["Single point of failure", "Dual sourcing", "Supply chain risk"] });

  add("security-basics", O, { q: [1, 20], size: 1, title: "Password123",
    brief: "An outside tester tried to break in and was inside within an hour. Someone had clicked on 'Your parcel is delayed'. I've $60K for security. Where does it go first?",
    rank: { ask: "Best value first.", items: ["A second check at every sign-in, such as a code on the phone", "Backups that we've actually tried to restore", "Short, regular practice at spotting false emails", "An expensive machine with blinking lights", "A poster"] },
    looks: ["people are the door|people|click|human|email|staff", "one mistake shouldn't open everything|limit|access|one|layer|least", "practice restoring|restore|backup|test|practice"],
    views: { coo: "The backups work. I assume. Nobody's ever looked.", hr: "Please don't shame whoever clicked. It was a very good parcel.", cfo: "It was me. I was expecting a parcel." },
    ceo: "The second check. It costs almost nothing and stops nearly all stolen passwords. Then try restoring a backup, because an untested backup is a rumour. Someone will always click. The task isn't to have perfect people. It's to make sure that one click costs us an hour and not the company.",
    teach: ["Phishing", "Two-factor authentication", "Defence in depth"] });

  add("roadmap", O, { q: [2, 20], size: 2, title: "Forty requests, one team",
    brief: "Customers, Sales and I have asked Engineering for forty things. They can do about six this quarter. Here are five. Order them by value for effort, not by who asked.",
    table: [["Request", "Who it helps", "Effort"], ["Export to a spreadsheet", "Most customers, weekly", "2 weeks"], ["Mobile version", "Some customers, daily", "14 weeks"], ["Dark mode", "Many ask, few would pay", "3 weeks"], ["Faster search", "Everyone, daily", "4 weeks"], ["My idea about birds", "Me", "6 weeks"]],
    rank: { ask: "Best value for effort first.", items: ["Faster search", "Export to a spreadsheet", "Mobile version", "Dark mode", "My idea about birds"] },
    looks: ["value against effort|effort|value|impact|week", "loud isn't many|loud|ask|few|many|pay", "refusing the boss|you|your|bird|ceo|no"],
    views: { coo: "Nobody has dared to ask what the birds are for.", sales: "Dark mode comes up in every single demo.", cfo: "Search is four weeks and everyone, daily. I've done the sum." },
    ceo: "Search, export, mobile, dark mode, birds. You were right to put me last. If you put my birds anywhere else, we need to have a talk about courage. A list ordered by rank of the asker isn't a plan. It's a seating chart.",
    teach: ["RICE scoring", "Prioritization", "HiPPO effect"] });

  add("quality-cost", O, { q: [2, 20], size: 2, title: "When do we find the mistake?",
    roll: (d) => ({ n: d.int(40, 60, 5) }),
    brief: (x) => `A fault found while writing the code costs us about $100. Found in testing, $1,000. Found by a customer, $10,000. We've about ${x.v.n} a month: half are caught in testing, and a tenth reach customers. The rest are caught early. What are they costing us?`,
    calc: [["Monthly cost, in $K", (x) => (x.v.n * (0.4 * 100 + 0.5 * 1000 + 0.1 * 10000)) / 1000, "$K", 3]],
    pick: [["Spend more on catching them early", 3, "A dollar at the start saves a hundred at the end."], ["Hire more testers at the end, where the mistakes show up", 1, "You can't inspect quality into a thing."], ["Release less often", 1, "Fewer, larger and more frightening."], ["Accept it", 0, "Look at the sum again."]],
    looks: ["the few late ones cost most|customer|most|late|tenth|expens", "prevention|early|prevent|before|start|review"],
    views: { coo: "Everyone's in favour of quality until the week of the release.", cfo: "One in ten faults, two thirds of the cost. I like that sort of fact." },
    ceo: "A tenth of the faults make two thirds of the bill. So the cheapest engineer we've got is the one who asks an awkward question on the first day. The same holds for hiring, for contracts and for marriage. The earlier you find it, the less there is built on top.",
    teach: ["Cost of quality", "Shift left", "Pareto principle"] });

  add("automate", O, { q: [3, 20], size: 2, title: "Should a machine do it?",
    roll: (d) => ({ hours: d.int(12, 20), cost: d.int(36, 60, 6) }),
    brief: (x) => `Someone spends ${x.v.hours} hours a week copying figures from one system to another. An hour costs us $50. A program to do it would cost $${x.v.cost}K. When does it pay for itself, and what else should we ask first?`,
    calc: [["Weeks until it has paid for itself", (x) => (x.v.cost * 1000) / (x.v.hours * 50), "", 3]],
    pick: [["Ask whether the copying is needed at all", 3, "The cheapest work is the work you stop."], ["Build it: it pays for itself in a few months, and machines don't get bored", 2, "Perhaps. If the job will still exist by then."], ["Leave it: they don't mind", 0, "They do. They've simply stopped mentioning it."]],
    looks: ["is it needed at all|need|why|at all|stop|eliminate", "errors as well as hours|error|mistake|accura", "what happens to the person|person|them|job|instead|retrain"],
    views: { coo: "The second system exists because someone liked it in 2013.", hr: "Ask them. Whoever does it knows precisely how to abolish it.", cfo: "I use one of those figures. Once a year." },
    ceo: "Never automate what you ought to abolish. The CFO needs one figure, once a year. So we switch off the second system and it costs nothing. If the work had been necessary, I'd have paid, and I'd have told the person first that they were getting better work and not a goodbye.",
    teach: ["Process improvement", "Payback period", "Automation"] });

  add("incident-credit", O, { q: [2, 20], size: 1, title: "What do we owe them?",
    roll: (d) => ({ fee: d.int(4, 12, 2), pct: 10 }),
    brief: (x) => `After the last outage a customer paying $${x.v.fee}K a month wants 'proper compensation'. The contract gives them ${x.v.pct}% of one month's fee. They say that they lost a day's trading, and they're angry. What do we give them?`,
    calc: [["What the contract owes, in $", (x) => x.v.fee * 1000 * (x.v.pct / 100), "$", 1]],
    pick: [["A call today, the credit, and what we've changed", 3, "They want to be taken seriously. Money's a small part of that."], ["Exactly what the contract says, by letter, with nothing that admits any fault", 1, "Correct, and cold as a fish."], ["Their full loss", 0, "And everybody else's, by Friday."], ["A free year", 0, "You'd pay a great deal to say 'we expect more of these'."]],
    looks: ["a human voice first|call|phone|listen|apolog|sorry", "a fair precedent|others|precedent|everyone|same", "what's changed|change|prevent|again|fix"],
    views: { cfo: "The cap exists because a day's trading for everyone would close us.", sales: "Let me ring them. I'm good at being shouted at." },
    ceo: "Ring. Say sorry without a 'but'. Give them the credit before they ask again, and tell them what's different now. In my experience a customer who's had a problem solved well trusts us more than one who never had any. Though I wouldn't plan on it as a strategy.",
    teach: ["Service recovery paradox", "Service level agreement", "Limitation of liability"] });

  add("inventory-laptops", O, { q: [8, 20], fit: (c) => (c.key > "2020-02" ? 1.5 : 0.7), size: 1, title: "Two hundred laptops",
    roll: (d) => ({ price: d.int(900, 1200, 100), need: d.int(8, 14) }),
    brief: (x) => `A supplier offers 200 laptops at 18% off. We use about ${x.v.need} a month. The normal price is $${x.v.price.toLocaleString("en-US")}. IT wants the bargain. Is it one?`,
    calc: [["The saving, in $K", (x) => (200 * x.v.price * 0.18) / 1000, "$K", 2], ["Months of supply", (x) => 200 / x.v.need, "", 4]],
    pick: [["Ask for the discount on forty, or on 200 delivered over the year", 3, "Take the price and leave the pile."], ["Buy all 200: the price is good, and we'll grow into them", 0, "By the time you open the last box it'll be an antique."], ["Buy none", 1, "The discount was real. The quantity was the trap."]],
    looks: ["cash tied up|cash|tied|money|bank", "they grow old|old|obsolete|age|warranty|value", "negotiate the terms|negotiat|deliver|smaller|ask"],
    views: { cfo: "I'd rather have the money in the bank than in a cupboard.", coo: "Where would we even put them?" },
    ceo: "It's a bargain on something we don't need yet. The last hundred would be old before they were unwrapped, and meanwhile our money's sitting in a cupboard getting slower. Ask for the price without the pile. Factories learned this decades ago: stock isn't wealth. It's money, asleep.",
    teach: ["Just-in-time", "Holding cost", "Bulk discount"] });
}
