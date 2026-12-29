// Surprise work: the CEO needs something found out in a few minutes, and the only way is to
// get up and ask. `clues` are who knows what, by job title: nobody has the whole story, and
// the obvious answer is usually wrong. The last few options can't be told apart without them.
{
  const SURPRISES = (globalThis.SURPRISES = globalThis.SURPRISES || []);
  const [F, P, S, K, L, O, C, M] = ["finance", "people", "strategy", "market", "law", "operations", "communication", "management"];
  const CFO = "Chief Financial Officer", COO = "Chief Operating Officer", VPS = "VP of Sales & Marketing", VPH = "VP of People & Legal";
  const add = (id, area, minutes, rest) => SURPRISES.push({ id, area, minutes, ...rest });

  add("sales-noise", K, 5, { title: "What's up in Sales?",
    brief: "There's shouting in Sales and I'm on the phone with a bank. Go and find out what's going on. Five minutes. Tell me what it is and if I need to do anything.",
    clues: [["Sales Manager", "Two account executives are both claiming commission on the same customer. One found them, the other closed them."], [VPS, "The commission rules never said what happens when two people work on one deal. It's come up twice before."]],
    pick: [["Two people claim one commission because our rules don't cover it. Split this one, then write the rule", 3, "The quarrel's a symptom. The missing sentence is the disease."], ["Two salespeople are fighting. It's about pride, so tell them both off", 1, "True, and it'll happen again."], ["We've lost a customer", 0, "We've won one. Twice, according to them."], ["Nothing: they're always loud", 0, "You didn't go in, did you?"]],
    ceo: "Split it today so that they can go back to work, and have the VP write one line about shared deals by Friday. When people fight over money, look first at whether the rules are clear. Mostly they're not greedy. They're both right.", teach: ["Commission", "Incentive design"] });

  add("wire", F, 4, { title: "Did I ask for this?", critical: 3,
    brief: "Finance is about to wire $84K to a new supplier and says that I approved it by email this morning. I've no memory of it. The bank closes soon. Find out if it's real. Quickly.",
    clues: [["Controller", "The email came from the CEO's name, but the address ends in '.co', not '.com'. It said 'urgent, and please keep this between us'."], ["Billing & Payroll Specialist", "We've never dealt with this supplier. Its bank account is in a country where we've no customers."]],
    pick: [["It's a fraud: stop the payment, and always ring back on a known number before paying", 3, "'Urgent' and 'secret' in one sentence. That's a burglar's signature."], ["Pay: it has your name on it", 0, "So did the email."], ["Pay half until we know", 0, "Half a robbery."], ["Reply to the email and ask if it's genuine, and wait for the answer", 0, "I expect they'll say yes."]],
    ceo: "Stop it. This trick takes billions a year from firms much cleverer than ours, because someone was too polite to ask the boss, 'Is this you?' New rule: any new account gets a phone call, to a number that we already had. And tell the Controller I said thank you for being suspicious.", teach: ["Business email compromise", "Internal controls"] });

  add("big-cust-call", K, 5, { title: "The phone's for you",
    brief: "Our eleventh-largest customer is ringing me in five minutes. I know nothing except that they're cross. Find out why, and what I can offer.",
    clues: [["Customer Success Lead", "Their account manager left in the spring and nobody told them who the new one is. They've had four different people since."], ["Sales Manager", "They renew in six weeks. Someone sent them a price rise last week, by a form letter."]],
    pick: [["They feel forgotten. Give them one named person", 3, "First the person, then the price."], ["They want a discount: give it, since losing them would cost far more", 1, "Cheaper than listening, and it won't work."], ["The product is broken", 0, "It works. We don't."], ["Say I'm in a meeting", 0, "They'll tell the next supplier all about it."]],
    ceo: "Then I open with, 'You've had four people in six months, and then we sent you a bill. I'd be furious.' Half the anger goes when someone else says it first. Then one name, a direct number, and I'll hold their old price until we've earned the new one.", teach: ["Customer retention", "Key account management"] });

  add("server-room", O, 5, { title: "Something smells of burning",
    brief: "Reception says there's a smell of burning by the server room. Nobody's panicking, and that worries me more. Find out.",
    clues: [["IT Support", "The cooling unit's fan failed last night. It's hot, not on fire. I asked for a new one in the spring and it wasn't approved."], ["Office Manager", "The repair firm can come today for $900, or on Thursday for $300."]],
    pick: [["The cooling has failed: repair it today for $900", 3, "Six hundred dollars of impatience against everything we own."], ["It's a fan: wait until Thursday, watch it closely, and save $600", 0, "The cheapest fire you'll ever buy."], ["Call the fire brigade", 1, "Never foolish. Not needed this time."], ["Open a window", 0, "It hasn't got one."]],
    ceo: "Today. And I'd like to know why a request about cooling sat since the spring. Small sums get refused because they're easy to refuse. Nobody ever got promoted for approving a fan.", teach: ["Preventive maintenance", "Penny wise, pound foolish"] });

  add("leak", L, 6, { title: "How does the newspaper know?", critical: 3,
    brief: "A website has just printed our hiring plans, down to the number. Only the plan's readers knew it. I want to know how it got out before I accuse anybody.",
    clues: [["Recruiter", "I put the new jobs on our careers page this morning. All of them. With the total at the top. I thought it was approved."], [VPH, "The approval email went out yesterday, but it said 'approved', not 'published'. I can see how it was misread."]],
    pick: [["We published it ourselves, by a misunderstanding", 3, "The spy was our own website."], ["Someone leaked it: start an investigation before they do it again", 0, "You'd have frightened forty people over a web page."], ["The Recruiter should be warned", 1, "For reading 'approved' as 'approved'?"], ["Deny the story", 0, "It's on our own careers page."]],
    ceo: "Good. If I'd stormed into the corridor I'd have spent a year being sorry. Never put down to treachery what can be explained by a badly worded email. From now on, 'approved' and 'you may publish' are two different sentences.", teach: ["Hanlon's razor", "Internal communication"] });

  add("resign-rumour", P, 5, { title: "Is somebody leaving?",
    brief: "I've seen a very long farewell sort of lunch in the diary for Engineering. If someone's leaving, I'd like to know before the cake. Find out, discreetly.",
    clues: [["Engineering Lead", "It's a wedding. One of my developers is getting married on Saturday. We were keeping it quiet to surprise them."], ["Office Coordinator", "The cake says 'Congratulations'. I ordered it. Please don't tell anyone, it's a surprise."]],
    pick: [["Nobody is: it's a surprise. Say nothing", 3, "And you now have a secret worth keeping."], ["Someone's resigning: make them a better offer before they've told us", 0, "'Please don't get married. We'll add ten percent.'"], ["Ask the whole team openly", 0, "You've ruined the surprise, and frightened the groom."], ["I couldn't find out", 1, "At least that's honest."]],
    ceo: "A wedding. How nice. I'd got as far as replacing them. That's what a day full of bad news does to you: you start to see it in cakes. Put twenty dollars from me in the envelope, and we never spoke.", teach: ["Negativity bias", "Discretion"] });

  add("outage-now", O, 5, { title: "We're down",
    brief: "The product's down. Customers are writing to me personally. I need one honest sentence for them in five minutes. Find out what we know and what we don't.",
    clues: [["Engineering Lead", "A certificate expired at noon. It's a renewal, not a break-in. It'll take about forty minutes."], ["Customer Success Lead", "No customer data is lost. People can't sign in, but what's running goes on running. We've 60 messages waiting."]],
    pick: [["'You can't sign in. Your data is safe. We'll write again at one'", 3, "What, how bad, when, and the next message."], ["'We're experiencing some issues that may affect a small number of users'", 0, "Everyone knows. That's why they wrote."], ["'It'll be fixed in five minutes'", 0, "And in five minutes?"], ["Say nothing until it's fixed", 1, "Forty minutes of silence is time to look at rivals."]],
    ceo: "Send it. Say what's wrong, what isn't, and when they'll next hear from us. Then write at one o'clock, even if there's nothing new. People can wait for almost anything if they know how long. And ask later how a date in a calendar managed to take us down.", teach: ["Crisis communication", "Incident response"] });

  add("two-reports", F, 6, { title: "Two numbers, one meeting",
    brief: "I'm due in front of a bank in ten minutes. Finance says that we have 14 new customers this month. Sales says 21. I can only say one. Which, and why do they differ?",
    clues: [["Controller", "I count a customer when they've signed and paid, or been billed. It's 14."], ["Sales Manager", "We count them when they say yes. Seven have said yes and haven't signed. Two of those are my cousin's friends, to be fair."]],
    pick: [["14. The other seven have agreed but haven't signed, so I'd mention them separately if at all", 3, "One number that will survive a phone call."], ["21: they've all said yes, and it'll be true by the time the minutes are read", 0, "To a bank. In writing, probably."], ["17 or 18, in the middle", 0, "The one number that's certainly wrong."], ["'About twenty'", 1, "Banks hear 'about' as 'not'."]],
    ceo: "Fourteen. Neither of them is lying. They're answering different questions with the same word. Half the arguments in this building are about definitions. After the bank we'll sit down and agree what 'customer' means. It'll take an hour, and it'll save us a year.", teach: ["Key performance indicator", "Booking"] });

  add("press-lobby", C, 4, { title: "There's a camera in the lobby",
    brief: "Reception says there's a man with a camera asking for me. Find out who he is and what he wants before I walk into him. Four minutes.",
    clues: [["Receptionist", "He's a photographer. He keeps saying 'the eleven o'clock'. He was quite sweet about it."], ["Marketing Lead", "Oh no. It's the portrait for the annual report. I booked it in March and never put it in the diary."]],
    pick: [["Our own photographer, booked for the annual report and never put in your diary. Can you spare ten minutes?", 3, "And straighten your collar."], ["A reporter, probably about the figures: use the back door, and say nothing", 0, "You'd have fled from your own portrait."], ["A process server", 0, "They don't bring tripods."], ["Send him away", 1, "We're paying him either way."]],
    ceo: "Give me two minutes to find a jacket. You asked reception first, didn't you? Always ask reception first. They know everything, and nobody thinks to ask them.", teach: ["Primary source", "Stakeholder"] });

  add("cust-lawsuit", L, 6, { title: "A thick envelope", critical: 3,
    brief: "A courier has brought an envelope from a law firm, and somebody's signed for it. It's about a former customer. Find out what it's about and what we mustn't do.",
    clues: [["Legal Counsel", "It's a demand letter, not a lawsuit yet. We've 14 days to answer. Nobody may delete any email about that customer from now on."], ["Customer Success Lead", "I remember them. We promised to export their data when they left, and it took us two months."]],
    pick: [["A demand letter about late data. Delete nothing, talk only through counsel, and answer inside 14 days", 3, "Keep everything, say little, watch the clock."], ["Ring them and say sorry at once, before they've spent money on lawyers", 1, "Kind. It'll be read out later."], ["Delete the embarrassing emails", 0, "Now it's a criminal matter, and it was a small one."], ["Wait and see if they mean it", 0, "They paid for a courier."]],
    ceo: "Nobody deletes so much as a lunch invitation. Counsel answers, and if we were two months late, then we were two months late, and we settle it like adults. More companies have been ruined by hiding a small mistake than by making a large one.", teach: ["Litigation hold", "Demand letter"] });

  add("payroll", F, 5, { title: "Nobody's been paid", critical: 3,
    brief: "It's payday, and two people have just asked me why they haven't been paid. If it's two, it's everybody. Find out what's happened and what I should tell people.",
    clues: [["Billing & Payroll Specialist", "The file went to the bank at 4:05. The cut-off was 4:00. It's my fault. It'll arrive tomorrow morning."], [CFO, "The money's there. It's timing, not cash. Say that first, please, or there'll be a panic by lunch."]],
    pick: [["Tell everyone now: the money's there, and it'll arrive tomorrow", 3, "Fact, date, remedy."], ["Tell only those who ask, so that the rest have nothing to worry about", 0, "The others will ask each other."], ["Say nothing: it's only a day", 0, "Rent isn't."], ["Say it's the bank's fault", 0, "It was five minutes. They were ours."]],
    ceo: "Write to everyone in the next ten minutes, and say in the first line that we have the money. When pay's late, people don't think of cut-off times, they think of the end. And we pay their charges. Then we move the deadline to the day before. Nobody should live five minutes from disaster every month.", teach: ["Liquidity", "Payroll", "Single point of failure"] });

  add("harass-hall", P, 5, { title: "Something happened at the coffee machine",
    brief: "Two people have come out of the break room, one of them in tears. I don't want to barge in. Find out what sort of thing it is, and whose job it is to deal with it. Don't play detective.",
    clues: [["HR Lead", "They've come to me already. It's a death in the family. They heard by phone. A colleague was comforting them."], ["Office Manager", "I've called a taxi for them. Their manager doesn't know yet."]],
    pick: [["Bad news from home. HR has it: leave them in peace", 3, "Nothing to solve. Something to be kind about."], ["Interview everyone who was in there", 0, "You were told not to play detective."], ["They've had a quarrel: call them both in today, and clear the air", 0, "You'd have reprimanded someone for a hug."], ["Ask them what's wrong", 1, "Well meant. Third person to ask."]],
    ceo: "Oh, dear. Tell the manager: as long as they need, and nobody counts the days. I'll write a note by hand. That's all, and it's a good deal. People forget what we paid them. They don't forget what we did that week.", teach: ["Bereavement leave", "Emotional intelligence"] });

  add("price-page", K, 4, { title: "Why's everybody buying?",
    brief: "Forty orders came in within an hour. We normally get six. It's either marvellous or terrible. Which?",
    clues: [["Growth Specialist", "I was testing the page. I think I left the price at $4.90 instead of $49."], ["Accountant", "All forty were charged $4.90. The terms do say that we may correct obvious errors, but it isn't pretty."]],
    pick: [["A misplaced decimal: correct it now, honour those forty for a month or two, and tell them why", 3, "Forty people who'll tell a good story about us."], ["It's marvellous: order champagne", 0, "At those prices you can't afford it."], ["A mistake: cancel all forty orders at once, before they've paid", 1, "Lawful. Forty people will tell the other story."], ["Leave the price: it works!", 0, "At one tenth. Everything works at one tenth."]],
    ceo: "Fix the page. Then write to the forty: 'We made a mistake, you've caught us, enjoy two months at that price.' It costs us less than an advert. And nobody changes a live price alone again. If something's too good to be true at eleven in the morning, somebody's touched a decimal.", teach: ["Pricing error", "Change control", "Goodwill"] });

  add("visitor", S, 5, { title: "Who's that in our conference room?",
    brief: "I've just walked past three strangers in the conference room, drawing on our board. Nobody introduced them. Find out who let them in, and why I didn't know.",
    clues: [["Corporate Development Lead", "They're from a small company that might like to be bought. I invited them. I meant to tell you once I knew it was serious."], ["Receptionist", "I gave them visitor badges. They signed in as 'friends of Finance'."]],
    pick: [["A company that may be for sale. Wipe last week's plans off that board", 3, "You noticed the board. Good."], ["Rivals, with our plans up on that wall: throw them out now, politely", 0, "You'd have thrown out our next purchase."], ["Nobody important", 1, "They're the most important people here today."], ["The cleaners", 0, "In those shoes?"]],
    ceo: "Then I'll go in and say hello. I don't mind being surprised by an opportunity. I mind being surprised by strangers in front of last week's plan. Tell Corporate Development: tell me when it's an idea, not when it's a deal.", teach: ["Due diligence", "Confidentiality"] });

  add("social", C, 5, { title: "We're famous",
    brief: "Something about us is spreading online. My nephew has sent me a picture and the word 'yikes'. Find out what it is, and what we should do in the next hour.",
    clues: [["Marketing Lead", "A scheduled advert went out this morning: 'Our service never sleeps!' It went out during our outage. It's a joke now, and a good one."], ["Customer Success Lead", "People aren't angry, they're laughing. A few customers have joined in. Nobody has cancelled."]],
    pick: [["An advert, sent during an outage. Laugh at ourselves, once", 3, "One good joke. Then silence."], ["Delete it and deny it", 0, "There are a thousand screenshots."], ["Threaten those sharing it", 0, "Now it's a proper story."], ["Issue a formal statement that explains how adverts are scheduled", 1, "A press release about a joke is a second joke."]],
    ceo: "'We've had some rest now, thank you.' One line, and we're done. The internet forgives anyone who laughs first. And there should be one switch that stops all scheduled cheerfulness whenever something's on fire.", teach: ["Reputation management", "Streisand effect"] });

  add("quota-panic", F, 6, { title: "Three days to the end of the quarter",
    brief: "Sales wants my signature on a huge discount to close one deal before Friday. They say it's now or never. Find out if it really is.",
    clues: [["Account Executive", "Between us, they'd sign next month at full price. They told me so. It's our bonus that ends on Friday, not theirs."], [VPS, "It would put us just over the target. I won't pretend that isn't on my mind."], ["Controller", "At that discount we'd take a year to earn back what it cost us to win them."]],
    pick: [["It isn't: they'd sign next month at full price. It's our bonus that ends on Friday. Decline", 3, "The deadline was ours. The discount would've been too."], ["Sign: a deal's a deal, and next quarter may bring something worse", 0, "You've paid a great deal for four weeks."], ["Offer half the discount", 1, "Half the mistake."], ["Refuse, and scold Sales", 1, "They did what the bonus plan told them to."]],
    ceo: "Then it can wait until they're ready to pay for it. Always ask whose deadline it is. And I'm not cross with Sales. I wrote a bonus that ends on a Friday, and it behaved exactly like one.", teach: ["Quota", "Incentive design", "Payback period"] });

  add("desk-swap", M, 5, { title: "A petition",
    brief: "I've been handed a petition with nineteen names on it about 'the situation upstairs'. We haven't got an upstairs. Find out what they want before I answer.",
    clues: [["Office Coordinator", "It's about the heating. The thermostat for the whole floor is on the wall in Legal, and Legal likes it cold."], ["Office Manager", "A second thermostat costs $400. I asked. I was told it wasn't a priority."]],
    pick: [["They're cold, because Legal holds the only thermostat. Buy the second one for $400", 3, "Nineteen people, four hundred dollars."], ["It's about more than that: call the heads together before it spreads", 0, "About a draught."], ["Ask them to wear jumpers", 0, "They've put that in the petition."], ["Take the thermostat from Legal", 1, "Now you'll have a petition with better grammar."]],
    ceo: "Four hundred dollars, today, and somebody bring them a cake. Nineteen people wrote a petition because one sensible request was called 'not a priority'. It isn't the size of the thing. It's what the 'no' tells them.", teach: ["Hygiene factors", "Employee voice"] });

  add("bank-call", F, 5, { title: "The bank wants a word", critical: 2, fit: (c) => (c.burning ? 2 : 0.7),
    brief: "The bank says that we've 'missed a reporting date'. They're being very polite, which frightens me. Find out what we've missed and how bad it is.",
    clues: [["Controller", "A form that proves that we're within our limits was due on the 15th. We are within them. The form's on my desk. I was waiting for a signature."], [CFO, "It was my signature. If we send it today with an apology they'll waive it. If we wait, they may call it a default."]],
    pick: [["A late form, not a late payment. Send it today", 3, "Send it, then ring. In that order, an hour apart."], ["We've run out of money", 0, "We've run out of signatures."], ["Ignore it: it's only a form, and they write to everybody at this time of year", 0, "In their contract, 'only a form' is called a default."], ["Change banks", 0, "The next one also has forms."]],
    ceo: "I'll ring them myself. A loan has two sorts of promise in it: to pay, and to tell. People remember the first and trip over the second. It costs us a phone call today. In a month it would have cost us a lawyer.", teach: ["Loan covenant", "Technical default"] });

  add("intern-access", O, 5, { title: "Who changed the prices?", critical: 2,
    brief: "A customer has just been quoted a price that doesn't exist. Someone changed our price list this morning. I'm not after a head. I want to know how it was possible.",
    clues: [["IT Support", "Everybody who works here can edit the price list. All of us. You can. It's been like that since the beginning."], ["Sales Development Representative", "I only wanted to look at it! I may've sorted one column and not the others."]],
    pick: [["Someone sorted one column by accident. Restore it", 3, "The hole was there long before the foot."], ["Find out who did it, and warn them that it mustn't happen again", 1, "You'd punish the one person who was reading it."], ["Lock it so that nobody can see it", 1, "Then Sales will invent prices. More than now."], ["Honour the wrong prices", 0, "For one customer, perhaps. Not as a method."]],
    ceo: "Restore it, lock it, and thank whoever owned up. If one tired person can break something by sorting a column, then the fault isn't tiredness. Give people what they need for their job, and no more. It isn't distrust. It's kindness to the clumsy, and that's all of us.", teach: ["Least privilege", "Access control", "Root cause analysis"] });

  add("expert-no-show", M, 4, { title: "The speaker hasn't come", q: [2, 20],
    brief: "Thirty people are waiting in fifteen minutes for a talk on new privacy rules, and the speaker's stuck in traffic. Do we send them home? Find me a plan.",
    clues: [["Compliance Analyst", "I know those rules by heart. I'd do ten minutes, if someone else opens. I don't like opening."], ["HR Lead", "They've got questions already. I collected twelve of them by email yesterday."]],
    pick: [["The Compliance Analyst does ten minutes, HR reads out the twelve questions, and I open it for you", 3, "Two shy people and one list. Better than the speaker."], ["Send them home, with an apology, and book somebody better for next month", 1, "Thirty people, thirty stories."], ["Wait for the speaker", 0, "Traffic isn't a plan."], ["Improvise it yourself", 1, "Brave. What's Article 17?"]],
    ceo: "Splendid. I've been paying an outsider for something that we have sitting by the window. There's nearly always somebody in the building who knows. The trouble's that they rarely say so, and we rarely ask.", teach: ["Tacit knowledge", "Contingency plan"] });

  add("rival-offer", P, 6, { title: "A rival's recruiter is in the café", critical: 2, q: [3, 20],
    brief: "A recruiter from a rival has been sitting in the café downstairs all morning, and I'm told that our people keep going for coffee. Find out how worried I should be.",
    clues: [["Recruiter", "They've asked six of our developers. Two are tempted. It isn't the money: the rival promises them that they'll choose their own projects."], ["Engineering Lead", "My people have been fixing old code since the spring. They're bored. I've said so. Twice."]],
    pick: [["Two may go, out of boredom and not for money. Give them something worth building, starting this month", 3, "You can't outbid boredom."], ["Raise everybody's pay today, before the first of them has signed", 1, "Now they're bored in better shoes."], ["Ban the café", 0, "They'll take longer over lunch."], ["Send our own recruiter to theirs", 1, "Satisfying. Then what'll you offer them? Old code?"]],
    ceo: "Bored! I can do something about bored. I'll have coffee with the two of them this afternoon, upstairs. When someone wants to leave, everyone reaches for the chequebook, as it's the quickest thing to hand. It's hardly ever the thing that's missing.", teach: ["Retention", "Intrinsic motivation"] });

  add("late-invoice", F, 5, { title: "They say they've paid",
    brief: "A customer swears that they paid us $38K a month ago. Finance swears that they didn't. I'm about to be rude to one of them. Which?",
    clues: [["Billing & Payroll Specialist", "We changed banks two months ago. The new account's on the new invoices. This one was an old invoice."], ["Controller", "The old account's still open. I haven't looked at it since we moved. Oh."]],
    pick: [["Neither: they paid into our old account. Say sorry, and look there for others", 3, "'And look there for others' is worth more than the 38."], ["The customer", 0, "They paid you. You'd have been rude for nothing."], ["Finance: they've lost the payment somewhere, and won't admit it", 1, "It's their slip. Rudeness won't find the money."], ["Send the invoice to a debt collector", 0, "To collect what's in your own pocket."]],
    ceo: "So we've been chasing people for money that we already have. I'll ring the customer and grovel. Then we look at every payment that's 'missing' since the move. When two honest people swear to opposite things, there's usually a third fact that neither has been told.", teach: ["Accounts receivable", "Bank reconciliation"] });

  add("evac", O, 4, { title: "Is this a drill?",
    brief: "The alarm went off for three seconds and stopped. Half the floor's standing up and the other half's typing. Is it a drill, a fault or a fire? Decide what people should do.",
    clues: [["Office Manager", "It isn't a drill. I'd know. The panel says 'zone 4, fault'. That's the break room."], ["Office Coordinator", "There was toast. There was a great deal of toast."]],
    pick: [["Toast, not fire. Say so out loud, and hold a proper drill", 3, "The toast was harmless. The typing wasn't."], ["Nothing: it stopped", 0, "And next time?"], ["It may be real: everyone stays out in the road until the brigade has come", 2, "Never wrong when you aren't sure."], ["Ban toast", 0, "There'd be a petition."]],
    ceo: "Good. If you hadn't known, 'everyone out' would've been the right answer. What bothers me is those who went on typing. They've learned that alarms don't mean anything. We'll have a drill this month, and I'll be the first one out of the door.", teach: ["Normalization of deviance", "Safety drill"] });

  add("contract-clash", L, 6, { title: "Did we promise that?", critical: 2, q: [2, 20],
    brief: "A new customer says that we promised them a feature we haven't got, by the end of next month. They've stopped paying. Did we? Find out before I ring.",
    clues: [["Legal Counsel", "It isn't in the contract. The contract also says that nothing outside it counts. On paper we're safe."], ["Sales Manager", "One of mine wrote 'should be ready by then' in an email. I've seen it. It's... rather a cheerful email."]],
    pick: [["Not in the contract, but we wrote that it 'should be ready'", 3, "Right on paper is a poor way to start with a customer."], ["No: the contract protects us, and it says that nothing else counts", 1, "You'll win, and they'll leave. And talk."], ["Yes: build it by next month", 0, "Did you ask Operations?"], ["Blame the salesperson to the customer", 0, "They work here. So it was us."]],
    ceo: "We're safe on paper, and we did mislead them. Both are true. I'll ring and say so: here's a date that we'll really keep, or you may leave without a fee. Being in the right is worth very little on its own. Then Sales and Operations agree on what may be promised. In writing.", teach: ["Merger clause", "Misrepresentation", "Overselling"] });

  add("hot-desk", M, 5, { title: "Two people, one promotion", q: [3, 20],
    brief: "Two people have thanked me this morning for the same promotion. I've only got one. What on earth did somebody tell them?",
    clues: [["HR Lead", "I told each of them they were 'in the final two'. I see now how each of them heard it."], [COO, "I may have said 'I'd be surprised if it wasn't you'. I may have said it twice. To two people."]],
    pick: [["Each heard a promise. See both today, separately", 3, "Today. It gets worse by the hour."], ["Promote both", 0, "You've found the most expensive way to avoid a talk."], ["Wait until it's decided", 0, "They'll have told their mothers by then."], ["Write to both of them, in the same words, so that nobody can complain", 1, "Kinder than silence, colder than a chair."]],
    ceo: "I'll see them both before lunch, and I'll begin with, 'We've been unclear, and it's our fault.' People hear hope as a promise, always. So if you can't promise, don't hint. The COO and I will have a short talk about surprise.", teach: ["Expectation management", "Active listening"] });

  add("data-stick", O, 5, { title: "Somebody found a memory stick", q: [1, 20],
    brief: "Reception's been handed a memory stick from the car park, labelled 'SALARIES'. Everyone wants to know what's on it. So do I, if I'm honest. What do we do with it?",
    clues: [["IT Support", "Nobody plug it in! It's the oldest trick there is. They leave them in car parks. The label's the bait."], ["HR Lead", "It isn't ours. We've never put salaries on a stick. And our labels are printed."]],
    pick: [["It's bait. Nobody plugs it in", 3, "Curiosity: the only lock-pick you ever need."], ["Plug it in and see whose it is: somebody may be missing it badly", 0, "It's his. He's in now."], ["Throw it in the bin", 1, "Somebody will be curious about the bin."], ["Give it to HR", 1, "Who might plug it in, to be helpful."]],
    ceo: "I'd have plugged it in. Truly. I've been here since seven and I was picturing the gossip. That's exactly what they count on. Give it to IT, and tell the story at the next meeting with me as the fool in it. People remember a warning better when the boss is the one who'd have fallen for it.", teach: ["Social engineering", "Phishing"] });

  add("supplier-quit", O, 6, { title: "The email's stopped", critical: 2, q: [3, 20],
    brief: "Customers say that our emails aren't arriving. No receipts, no password resets. Engineering says that our side's fine. Whose side isn't?",
    clues: [["Engineering Lead", "We hand the emails over correctly. The company that sends them has stopped answering. Their own website's down as well."], ["Accountant", "I had a note from them last week: 'final invoice before we close'. I thought it meant the month."]],
    pick: [["Our supplier has closed down. Move to another today", 3, "The answer had been in Finance for a week."], ["It's a fault of our own: Engineering must look again, from the beginning", 0, "They've looked. They were right."], ["Wait for the supplier", 0, "You'll be waiting with their creditors."], ["Ask customers to check their junk folder", 0, "It's the first time it'd be true that nothing's there."]],
    ceo: "Somebody knew and didn't know that they knew. That's the commonest thing in any company with more than ten people. Move today. Then list every small supplier whose death would hurt us, and give each one a second name beside it.", teach: ["Vendor risk", "Information silo", "Single point of failure"] });

  add("award", C, 4, { title: "We've won something",
    brief: "An email says that we've won 'Business Innovator of the Year', and I'm to reply within the hour. I'm flattered. I'm also not born yesterday. Is it real?",
    clues: [["Marketing Lead", "They write to everybody. You've 'won' once you buy the $4,000 table at the dinner. My last firm won it as well."], ["Content Writer", "There were 240 winners last year. I looked."], ["Sales Manager", "Customers do like a badge, mind you. They never ask."]],
    pick: [["It's for sale: decline, and spend the $4,000 on asking real customers for a kind word", 3, "One real quotation beats 240 trophies."], ["Accept: it's an honour", 0, "Shared with 239 others and a cheque."], ["Everyone does it: buy it, use the badge, and don't mention the fee", 1, "Legal, probably. How would you feel when asked?"], ["Report them to the police", 0, "For selling dinner?"]],
    ceo: "How disappointing. I'd already picked out a shelf. The rule for flattery is the same as for invoices: who's paying, and for what? Ask three customers what they'd say about us to a friend. If they say something nice, we've really won something.", teach: ["Vanity metric", "Social proof"] });

  add("board-early", M, 5, { title: "A director is early", q: [2, 20], critical: 2,
    brief: "One of our directors is in the lobby, a day early and alone. Directors don't do that. I've five minutes before I must go down. What's it about?",
    clues: [["Receptionist", "She asked if the CFO was in before she asked for the CEO. Then she asked me not to mention it."], [CFO, "She rang me last night. She's worried that the CEO's hearing only good news from the heads. I told her to say so to the CEO's face."]],
    pick: [["She fears you only hear good news. Don't defend yourself: ask her for an example", 3, "The question proves that she's wrong. Or right, usefully."], ["She wants to replace you, and she's come early to see who'd be glad", 0, "One would normally bring a second director."], ["She got the date wrong", 0, "She asked for the CFO first."], ["Tell her you're out", 0, "Reception's a dreadful liar."]],
    ceo: "Is that so? Then I'd better not be charming. If I spend ten minutes explaining that I always hear bad news, I'll have proved her point. I'll ask. And thank you for telling me the part about the CFO. Now you see why I need somebody who does.", teach: ["Corporate governance", "Confirmation bias", "Active listening"] });

  add("wrong-email", P, 4, { title: "Reply all",
    brief: "Someone has just sent a very frank message about a colleague to the entire company. I counted three adjectives. Find out how bad the damage is, and what I should do before lunch.",
    clues: [["HR Lead", "The one it's about has read it. They aren't crying. They're printing it."], ["Marketing Lead", "Whoever wrote it is hiding in the stationery cupboard. They'd meant it for one friend."]],
    pick: [["See the injured one first, then the writer. An apology in person today, and ask everybody to delete it", 3, "The wounded, then the wicked, then the crowd."], ["Reply to all, at once, that it was inappropriate and won't be tolerated", 0, "Now it has a sequel."], ["Dismiss the writer", 1, "For what everyone's done once, to one friend?"], ["Recall the message", 0, "It sends forty people a note saying: 'Read this quickly.'"]],
    ceo: "The one who was insulted comes first. Everybody always runs to the one who did it, since that's more interesting. Then the writer comes out of the cupboard and says sorry, properly, to a face. And we'll all look very carefully at the 'To' line for about a week.", teach: ["Conflict resolution", "Restorative justice"] });

  add("tax-visit", L, 6, { title: "Two people from the tax office", critical: 2, q: [4, 20],
    brief: "Two people from the tax office are in the lobby. They're smiling. Find out what they want and how we should behave.",
    clues: [["Receptionist", "They've got an appointment letter. It's dated three weeks ago. It's addressed to 'Payroll'."], ["Billing & Payroll Specialist", "I thought that it was an advert. It's a routine check on how we classify contractors. We've got the files."], ["Legal Counsel", "Be courteous, give them what the letter asks for and nothing else, and someone sits with them."]],
    pick: [["A routine check. Give them a room, and exactly the files they've asked for", 3, "Polite, complete and narrow."], ["Say that we're closed", 0, "To the tax office. On a Tuesday."], ["A routine check. Give them everything we have, to show that we're honest", 1, "You've turned a question into a project."], ["Let staff chat with them freely", 0, "Someone will joke."]],
    ceo: "Coffee, a quiet room and the files on the list. Answer what's asked, truthfully, and then stop. It isn't secrecy. People who are nervous begin to explain, and explanations grow. And someone may tell Payroll that adverts seldom come by registered post.", teach: ["Tax audit", "Employee misclassification"] });
}
