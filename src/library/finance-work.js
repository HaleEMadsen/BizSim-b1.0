// Everything the CFO may ask of the Finance Associate: six big pieces, each a spreadsheet from
// finbooks.js, and the small jobs that lead up to them. Fields as in finance.js, and also:
//
//   book      which spreadsheet comes with it
//   share     how much of the mark is the writing; the rest is what can be checked by rule
//   concepts  what it's really about, for bringing the same idea back in other clothes
//   example   how it's done, shown with other figures
//   hint      the first step, for whoever wants no more than that
//   master    what an excellent answer would have said
{
  const FINANCE_WORK = [];
  const add = (id, area, rest) => FINANCE_WORK.push({ id, area, ...rest });
  const K = (n) => Math.round(n).toLocaleString("en-US");
  const closed = (x) => x.papers.quarter(x.papers.closed);

  // ---- the big ones

  add("close", "books", { q: [1, 1], book: "close", size: 3, critical: 2, share: 0.35, title: "Close the books", concepts: ["the-right-month", "two-sides"],
    brief: (x) => `The quarter's over and its books are still open. Seven things haven't been entered, and until they are, everything we'd tell the board is slightly false. You're going to close them.

The sheet below has the accounts as they stand. The tab called "The shoebox" has what our controller found. For each of the seven, work out how much belongs to this quarter, and which two accounts it touches. Then carry it down, and prove that the whole thing still balances.

This is the only time I'll make you do it by hand. Software does it now, and that's exactly why hardly anybody can tell when it's wrong. Take a couple of hours if you need them. Then write me a few lines: what did closing the books do to our result, and which of the seven would somebody have been tempted to "forget"?`,
    write: "What did the seven entries do to the result, and why? Which one would someone be tempted to leave out, or put in, and who gains by it?",
    looks: ["the result got worse, and why|worse|lower|loss|fell|drop|cost", "costs belong to the period they helped|belong|period|quarter|earned|used|match", "the last contract isn't revenue yet|deliver|not yet|sign|contract|begin", "who gains from leaving one out|bonus|sales|tempt|look better|commission|gain"],
    example: "Say we paid $24,000 for a year of cleaning, on the first day of the quarter. The day we paid, we owned a year of clean floors: an asset, under \"Paid ahead\". Three months later we've used a quarter of it. So $6,000 stops being something we own and becomes a cost. Debit general and administrative $6,000, because costs went up. Credit paid ahead $6,000, because we own less. Same amount, two places. Every one of the seven works like that.",
    hint: "Forget debits for a minute. Ask of each item: at the last second of the quarter, what did we own, owe, earn or use up that the books don't show? Two of those moved. Then give them their sides.",
    ceo: "Six entries are real and one is a wish. Taken together they make the quarter look worse, and that's typical: what's missing from unfinished books is mostly costs, because nobody rushes to send us a bill. The one people \"forget\" is the hosting bill that came late. The one they'd like to slip in is the contract signed on the last day. A signature isn't revenue. We haven't done anything yet.\n\nIf you remember one thing: the books close on what happened, not on what was paid or what arrived in the post.",
    master: "The entries cut the result, mostly through wages and hosting: work we'd used and not yet recorded. Only the billed contract helped, and only for the months we delivered. Someone in Sales gains if the seventh goes in, since their quarter looks better and nobody outside would see it until the customer didn't pay. I left it at zero. I'd watch the hosting bill most: it's the easiest to miss honestly.",
    views: { sales: "It's signed! It's as good as money. Ask anybody. Well, ask anybody in Sales.", coo: "Hosting always bills us a week late. We used the servers all the same." },
    clues: [["Controller", "Everyone gets the insurance wrong. It's a year's cover, and a quarter of a year has gone. That's all there is to it."]],
    teach: ["Adjusting entry", "Debit and credit", "Accrual accounting", "Prepaid expense", "Trial balance"] });

  add("cash13", "cash", { q: [1, 2], book: "cash13", size: 3, critical: 3, share: 0.3, title: "Thirteen weeks of cash", concepts: ["cash-runs-out", "cash-is-not-profit"],
    brief: `I want to know what's in the everyday account at the end of each of the next thirteen weeks. Not roughly. By week.

The tab called "What we know" has our bills to customers, how slowly they pay them, and everything that goes out. We've money in a deposit account too, but it takes a week to move, and I'd rather not be the CFO whose payroll bounced with millions in the next account. It has happened to better people.

Build it with formulas, so that next week I can change one number and see what follows. Then tell me the three things I need: how low it gets, how much to move across, and the last day I can ask for it. A treasurer does this every Monday for a whole career.`,
    write: "Tell me what to do and by when, in words I could forward to the bank. Then name the one assumption most likely to be wrong, and what it would do to your answer.",
    looks: ["how much, and by which week|week|move|transfer|\\$|before", "payroll and the other bills land together|payroll|rent|commission|insurance|same week|lump", "customers may pay later than we think|late|slow|collect|assum|customer", "room for being wrong|cushion|buffer|margin|extra|more than|round up"],
    example: "Take one week in a simpler firm. It bills $100,000 a week. A fifth is paid at once and the rest four weeks later. So in week 5 it collects $20,000 from this week's bills and $80,000 from week 1's. That's the whole trick: each week's money comes from several different weeks' bills. Then take off what goes out, and carry the end of the week along as the start of the next.",
    hint: "Do one line at a time, all the way across, and write each formula so that it can be copied sideways. Begin with collections. Each week draws on three weeks of bills: this one, four back, eight back.",
    ceo: "The answer has two halves, how much and by when, and people always forget the second. The money has to arrive before the first week we'd be under our floor, not before the worst one, and we have to ask a week earlier still.\n\nIn real life I'd move half as much again. The forecast assumes that customers go on paying as they've paid. The week they don't is never the week that suits us. And notice that none of this has anything to do with whether we make a profit. Profitable companies miss payroll. It's only a matter of the calendar.",
    master: "Move the shortfall across, and half as much again, asking no later than the week I've marked. The dip comes from payroll landing in the same stretch as a one-off bill, not from bad trading, so it's a timing problem and moving money cures it. The shaky assumption is that half the customers pay after four weeks. If they took six, we'd reach the floor sooner, so I'd ask Accounting to ring the five largest now.",
    views: { sales: "Please don't ring my customers about money the week they renew.", hr: "Payroll is the one bill you can never be late with. People forgive almost anything else." },
    clues: [["Controller", "Most of them pay in the fourth week. The slow ones aren't poor. They're organised."]],
    teach: ["Liquidity", "Working capital", "Payroll", "Forecasting"] });

  add("variance", "costs", { q: [2, 2], book: "variance", size: 3, critical: 2, share: 0.35, title: "The budget, taken apart", concepts: ["why-it-differs"],
    brief: (x) => `Here's last quarter, ${x.papers.label(x.papers.closed)}: every account, every month, what we meant to spend and what we spent. It's a list of about a hundred lines, and a list isn't information.

Turn it into a report I could take into a room. Add it up by account, with formulas. Show me the differences in dollars and as a share. Pick the three furthest over and find out what happened, whether it will happen again, and what we do about it. Then take the hosting line apart: how much of it is because we had a different number of customers, and how much is because we spent more on each?

The notes in the detail are what somebody typed at the time. Ask the people, too.`,
    write: "Six sentences that I could read out to the heads of department without starting a fight. What matters, what doesn't, and what happens next.",
    looks: ["the few that matter, by dollars|largest|three|most of|matter|\\$", "once, or every quarter|once|one-off|again|every quarter|recur|timing", "customers explain some of it|customer|volume|more customers|fewer|flex", "an owner and a date|ask|owner|by the end|by month|will|plan"],
    example: "A café budgets $1,000 of coffee beans for 500 customers, and spends $1,300. Over by $300: scandal! But 600 people came. For 600, the budget would have been $1,200. So $200 of the $300 is simply more customers, and that's good news. Only $100 is waste or dearer beans. Shouting about the $300 would have been shouting at success.",
    hint: "SUMIFS, with four things matched or summed: the quarter, the department and the account. Get one line right, use dollar signs to pin what shouldn't move, and copy it down. Two accounts share a name, so the department matters.",
    ceo: "Rank by dollars, not by percentages. Being 80% over on something tiny is a hobby for people who like being cross.\n\nThen ask of each: once, or for ever? A bill paid early will put itself right. A cost that creeps won't. And before blaming anybody, allow for volume. If we've more customers than planned, some costs ought to be higher. A budget that doesn't move when the business does punishes people for doing well, and they learn that lesson quickly.",
    master: "Three accounts explain most of the overspend, and the rest is noise that I'd leave alone. For each I've said whether it recurs. The ones that were paid early will put themselves right, so I'd take them out of the forecast and not out of anybody's hide. The others need an owner and a plan by month end. On hosting, part of the gap is simply the number of customers. What's left is what we should talk about.",
    views: { coo: "Yes, hosting is over. We've also got more running on it than anybody told me to plan for.", sales: "I'd like it noted that what I overspent, I overspent on purpose." },
    clues: [["Financial Planning Analyst", "I type the notes, and I type what I'm told. Some of what I'm told is nonsense. The big ones are true, mostly."]],
    teach: ["Variance analysis", "Flexible budget", "Fixed and variable costs", "Non-recurring item"] });

  add("invest", "capital", { q: [3, 7], book: "invest", size: 3, critical: 3, share: 0.35, title: "Two investments, one budget", concepts: ["a-dollar-later", "sunk"],
    brief: (x) => `${x.n.coo} wants to buy our own servers. ${x.n.sales} wants to build a scheduling module. Each has told me that theirs is obviously the better one. We've money for one of them.

Both proposals are in the second tab. Build me the cash that each would bring, year by year, after tax. Then the net present value, the internal rate of return and the payback. Be careful: some of what was said in the meeting doesn't belong in the model, and I'd like you to notice which.

Fair warning. The measures won't agree with one another. That's why I picked these two. Tell me which one we should do, and why the other measure is the one that misleads.`,
    write: "Which one, and why? Say what the measures disagree about and which you trust. Then say what would have to be true for you to be wrong.",
    looks: ["present value in dollars decides|present value|npv|richer|dollars|value", "a high rate on a small sum|rate|irr|small|size|scale|larger", "the study and the rent don't count|study|sunk|rent|already|either way|irrelevant", "what would change the answer|if|unless|assum|less than|wrong|sell"],
    example: "Would you take a dollar today for two tomorrow? A 100% return, and you're richer by a dollar. Or a thousand today for eleven hundred? Only 10%, and you're richer by a hundred. If you can only do one, take the hundred. A rate tells you how hard each dollar works. It doesn't tell you how many of them there are.\n\nFor each year: income, less running costs, less depreciation, gives profit. Take off tax. Then add the depreciation back, since nobody was paid for it. It was only there to lower the tax.",
    hint: "Lay out one project from year 0 to year 5 and get it right before you touch the other. NPV() thinks its first number is a year away, so add year 0 outside it. IRR() wants the lot.",
    ceo: "The servers have the better rate, and the module makes us richer. When you can only do one, you want to be richer. A rate of return is a speed, and nobody ever paid wages with a speed.\n\nThe study is spent. It's gone whatever we do, so it can't be an argument for anything. The rent we'd pay anyway. Both came up in the meeting because they helped somebody.\n\nNow the honest part. The servers' savings are nearly certain: we know the bill that we'd stop paying. The module's sales are a hope, in a spreadsheet, from Sales. If they came in a quarter lower, I'd want to see the sum again before I signed. That's the question that you should always ask after the clever answer.",
    master: "The module. It adds more value in dollars at our cost of money, though the servers have the higher rate: they earn a fine return on a small sum. I left out the study, which is spent, and the rent, which we pay either way. What worries me is that the servers' savings are known and the module's sales are guessed. I'd find how far sales can fall before the two are level, and ask Sales for names against that number.",
    views: { coo: "Mine saves money we're already spending. Theirs earns money nobody has offered us yet.", sales: "The customers are asking for it. Three of them. Loudly." },
    clues: [["Engineering Lead", "The module is five months' work if nothing else breaks. Something else will break."]],
    teach: ["Net present value", "Internal rate of return", "Payback period", "Sunk cost", "Free cash flow"] });

  add("value", "capital", { q: [3, 7], book: "value", size: 3, critical: 2, share: 0.35, title: "What's Kestrel worth?", concepts: ["worth-is-future-cash", "a-dollar-later"],
    brief: (x) => `There's a small firm called Kestrel Scheduling whose owner would like to retire. They've named a price: $${K(x.v.ask)}K for the shares. They arrived at it, I'm told, on a boat.

I want to know what it's worth to somebody sober. Do it two ways. First, the cash it will make, brought back to today at what an owner would want to earn. Second, what other people have paid for firms like it. All we know is in the second tab.

The two answers won't match. They never do. Tell me the most that you'd pay, and why, and which of your own numbers you trust least.`,
    write: "The most that you'd pay for the shares, and how you got from two answers to one. Then: which assumption moves it most, and what does the owner believe that we don't?",
    looks: ["a price, and why it's between|between|most|pay|\\$|price", "most of the value lies far away|after year|later|terminal|far|years from now|forever", "one of the comparisons is absurd|odd|outlier|median|middle|too high|one of", "the asking price is a wish|ask|owner|believ|hope|too much|too high|walk"],
    example: "A lemonade stand makes $100 a year, and will for ever, growing 2% a year. You want 12% on your money, as lemonade is risky. What's it worth? Next year's cash, over what you want less what it grows: 100 / (0.12 − 0.02) = $1,000. If you only wanted 7%, it would be $2,000. The stand hasn't changed at all. Only you have. That's why people argue about rates as if their lives depended on it.",
    hint: "First the rate: the bond, plus beta times the extra that shares pay, plus the bit for being small. Then sales, one year at a time, each from the year before. Everything else hangs from sales.",
    ceo: "Look at how much of the value lies after year five. It's more than half, and it rests on two guesses: what it grows for ever, and what an owner wants to earn. Move either by one point, and the price moves by a tenth or more. That isn't a flaw in your arithmetic. It's the truth about valuation.\n\nThe other method looks firmer, because somebody really paid those prices. But one of the five was bought by a lunatic, or by somebody who had to. So take the middle, not the average.\n\nThen you have two numbers, and you pick a price you'd be content to walk away from. The owner's price is for the company they remember building. We'd be buying the one that's there.",
    master: "I'd stop near the average of the two methods, well under the asking price. The cash method leans on what happens after year five, which nobody knows; the comparisons rest on real sales, though I used the middle one since one of them is absurd. A point on the rate moves my answer most. The owner believes that growth lasts. If they do, let's pay part of it only when it does.",
    views: { sales: "Their customers love them. I've tried to steal some, and they wouldn't come.", coo: "It's one old man and a very old database. Who will run it?" },
    clues: [["Corporate Development Lead", "The big multiple in my list was a firm whose buyer had just lost an auction for something else. Draw your own conclusions."]],
    teach: ["Present value", "Terminal value", "Capital asset pricing model", "Valuation multiple", "Free cash flow"] });

  add("plan", "costs", { q: [4, 4], book: "plan", size: 4, critical: 3, share: 0.35, title: "Next year, on one page", concepts: ["built-on-drivers", "a-range-not-a-number"],
    brief: (x) => `This is the big one, and it's the job that I'm really teaching you. Next year's plan.

A bad plan is last year with 10% added. A good one is a small machine. You put in what you believe about customers, prices and people, and the year comes out at the other end: revenue, costs, the result, the cash. Change one belief, and the whole year moves.

"What we've seen" has the last quarters, with how the drivers have really run. Set each one for next year and say why in a few words. Build the four quarters on top. Then run it three times: what I should expect, a good year, and a bad one. And tell me now, while we're calm, what we'd do if the bad one came.

It's worth a couple of hours, and you have the whole quarter. ${x.n.sales} will tell you that sales will double. ${x.n.hr} will tell you what people really cost. One of those is information.`,
    write: "Present the plan to the board in your own words. What do you expect, what's it built on, what could break it, and what would we do then? Name the driver that you trust least.",
    looks: ["what it rests on|driver|customer|churn|price|assum|built", "a range, and not one number|between|good|bad|worst|range|case", "what would make us act|if|when|below|trigger|two quarters", "what we'd do first|hiring|hire|cut|stop|freeze|raise", "cash, and how long it lasts|cash|months|run out|runway|bank"],
    example: "A bakery with 200 regulars. Each spends $30 a month. It wins 10 a month and loses 2% of what it has. So next month: 200 + 10 − 4 = 206 regulars, and $6,180. Do that twelve times and you have a year, and you've typed only four numbers. Now ask what a rival across the road does: it wins 4 instead of 10, and loses 5%. Same machine, other year. That's all a plan is.",
    hint: "Fill the Expected column first, from what's lately been true, and only move a driver when you can say why. Point the \"Running now\" column at one of the three cases with CHOOSE or IF, and build the year from that column only. Then the switch does the rest.",
    ceo: "Nobody expects the plan to come true. Mine never has. What it gives you is an argument you can have in advance, with numbers, while everybody's still polite.\n\nThree things I look for. Do the drivers follow from what has really happened, or from what somebody wants? Does everything follow from them, so that I can change one? And is the bad case bad enough to be unpleasant? Most people's bad case is a good year with slightly less wine.\n\nThe last two lines are the ones that matter. \"If new customers fall short two quarters running, we stop hiring.\" Write it now. In the middle of the bad year, you'll be too busy hoping.",
    master: "I expect next year to look like this one, a little larger, because nothing has happened to make the drivers jump. I trust the pay and hosting figures, and I trust the cash timing least. In the bad case we win a third fewer customers and lose half as many again, and cash falls fast. So: if new customers miss the plan two quarters running, hiring stops that month, then events, and pay comes last. I'd rather the board agreed to that today.",
    views: { sales: "Put me down for a third more. If you don't ask for the moon, you don't get the ladder.", hr: "People will cost 3 to 4 percent more. That's before anybody comes in with an offer from elsewhere.", coo: "Serving each customer should cost the same. If it doesn't, come and shout at me and not at the spreadsheet." },
    clues: [["Financial Planning Analyst", "Every year Sales asks for a third more, and every year we split the difference. I once asked why. Nobody could remember."], ["Customer Success Lead", "We don't lose customers in the month they leave. We lose them about two quarters before."]],
    teach: ["Driver-based budget", "Scenario planning", "Contingency plan", "Runway", "Sensitivity analysis"] });

  // ---- the small ones: ten or twenty minutes each

  add("f-equation", "books", { q: [1, 1], first: true, size: 1, title: "What we own, what we owe", concepts: ["two-sides"],
    roll: (d) => ({ kit: d.int(4, 9) * 10, paid: d.int(4, 12) * 12, loan: d.int(5, 12) * 100 }),
    brief: (x) => `Your first one, and it's the foundation under all the others. Here's our balance sheet at the end of last quarter, in thousands.

What we own is always equal to what we owe plus what belongs to the owners. Not usually. Always. It isn't a law of business. It's a definition, like a whole being the sum of its halves.

So: what's left for the owners? And then three things happen. We buy $${x.v.kit}K of laptops with cash. A customer pays $${x.v.paid}K today for a year of service that we haven't given yet. We borrow $${x.v.loan}K from the bank. After all three, what do we own, and what do we owe?`,
    table: (x) => { const q = closed(x); return [["$K", "Amount"], ["Everything we own", K(q.assets)], ["Everything we owe", K(q.liabilities)]]; },
    calc: [["What's left for the owners, in $K", (x) => closed(x).assets - closed(x).liabilities, "$K", 0.5], ["Everything we own after the three, in $K", (x) => closed(x).assets + x.v.paid + x.v.loan, "$K", 0.2], ["Everything we owe after the three, in $K", (x) => closed(x).liabilities + x.v.paid + x.v.loan, "$K", 0.2]],
    write: "Not one of the three made the owners a dollar richer. Explain why to somebody who thinks that money in the bank is the same as doing well.",
    looks: ["cash came with a debt attached|owe|debt|borrow|liabil|back", "the service hasn't been given yet|service|year|deliver|yet|earn", "laptops swap one thing for another|swap|laptop|cash for|instead|exchange"],
    example: "You own a house worth $300,000 and owe the bank $200,000. You're worth $100,000. Now borrow $20,000 more and leave it in a drawer. You own $320,000 and owe $220,000. You feel rich. You're worth exactly what you were worth at breakfast.",
    hint: "For each event, name two things that changed. Cash is usually one of them.",
    ceo: "The laptops turn one asset into another, so the total doesn't move. The customer's money and the bank's money both arrive with a debt tied to them: we owe one of them a year's service, and the other the money back.\n\nYou only get richer by earning. That's why the income statement exists: it's the story of how that one line, what's left for the owners, moved between two balance sheets.",
    master: "The laptops are a swap: less cash, more kit. The customer's payment brings cash and an equal promise to serve them for a year. The loan brings cash and an equal debt. Each time both sides rise together, so what's left for the owners doesn't move. It only moves when we've earned something, or used it up.",
    teach: ["Balance sheet", "Accounting equation", "Liability"] });

  add("f-three", "books", { q: [1, 1], first: true, size: 1, title: "A good month, or a bad one?", concepts: ["cash-is-not-profit", "the-right-month"],
    roll: (d) => ({ sale: d.int(4, 9) * 12, wages: d.int(8, 14), kit: d.int(2, 5) * 12 }),
    brief: (x) => `Imagine that we were a firm with one customer. On the first of the month they pay us $${x.v.sale}K for a year. The same day we buy a machine for $${x.v.kit}K that will last two years. We pay wages of $${x.v.wages}K. Nothing else happens.

Was it a good month? The bank says one thing and the books say another, and both are telling the truth.`,
    calc: [["Cash at the end of the month, starting from nothing, in $K", (x) => x.v.sale - x.v.kit - x.v.wages, "$K", 0.5], ["Revenue for the month, in $K", (x) => x.v.sale / 12, "$K", 0.5], ["Profit or loss for the month, in $K (a loss has a minus)", (x) => x.v.sale / 12 - x.v.kit / 24 - x.v.wages, "$K", 1.5]],
    write: "So was it a good month? What would you look at next, and which of the two numbers could kill us?",
    looks: ["the cash is owed as service|owe|service|eleven|deferred|yet", "the loss may be the truer picture|loss|wages|more than|true|really", "cash is what runs out|cash|run out|kill|pay|bank"],
    example: "A gym sells a year's membership for $1,200 on New Year's Day. It has $1,200 in the bank, and has earned $100 by the end of January. If it spends the $1,200 in February, it still owes ten months of gym. Several did exactly that.",
    hint: "Cash asks what moved at the bank. Profit asks what was earned and what was used up this month. A machine that lasts 24 months is used up a twenty-fourth at a time.",
    ceo: "The bank says that we're comfortable. The books say that we lose money every month at this rate and that we've already spent part of next summer. The books are right about the business, and the bank is right about Friday.\n\nProfit tells you if it's worth doing. Cash tells you if you'll be allowed to go on. You need both, and they'll seldom agree.",
    master: "A poor month with a full bank account. We earned a twelfth of what was paid, and wages alone may be more than that. The cash comes with eleven months of service owed. I'd want to know how many more such customers we need for a month's revenue to cover a month's wages. Cash could kill us, but the loss is what would be doing it.",
    views: { sales: "Money in the bank is a good month. Next question." },
    teach: ["Deferred revenue", "Depreciation", "Accrual accounting"] });

  add("f-bank", "books", { q: [1, 2], size: 1, title: "The bank says otherwise", concepts: ["say-what-you-count", "two-pairs-of-hands"],
    roll: (d) => { const real = d.int(400, 900) * 1000; const late = d.int(12, 40) * 1000; const cheques = d.int(8, 30) * 1000; const fee = d.int(2, 9) * 50; const bounced = d.int(3, 12) * 1000; return { late, cheques, fee, bounced, bank: real - late + cheques, books: real + fee + bounced, real }; },
    brief: (x) => `Our books say one thing about the everyday account, and the bank says another. Neither is lying. They just heard the news on different days.

The bank's statement says $${K(x.v.bank)}. Our own books say $${K(x.v.books)}. Here's what the bookkeeper found. Bring each side to the true balance. If you've done it right, they'll meet.`,
    table: (x) => [["What turned up", "Amount"], ["Deposit we made on the last evening. The bank hasn't shown it yet", `$${K(x.v.late)}`], ["Checks we've written that nobody has cashed yet", `$${K(x.v.cheques)}`], ["Bank fees we hadn't entered", `$${K(x.v.fee)}`], ["A customer's check that bounced. We'd counted it as paid", `$${K(x.v.bounced)}`]],
    calc: [["The bank's figure, put right, in dollars", (x) => x.v.real, "$", 0.001], ["Our figure, put right, in dollars", (x) => x.v.real, "$", 0.001]],
    pick: [["Enter the fees and the bounced check in our books, and leave it at that", 3, "Right. The bank already knows about both. It's we who didn't."], ["Enter all four in our books, in the order they happened, so that nothing's left out", 1, "Two of them are in our books already. You'd count them twice."], ["Ring the bank and have them correct their statement", 0, "It isn't wrong. It's only behind."], ["Enter the difference as one line, called \"adjustment\"", 0, "That's how theft gets a line of its own."]],
    write: "Why do we do this every month, when the two are nearly always just out of step?",
    looks: ["it finds mistakes and theft|theft|fraud|steal|mistake|error|catch", "someone other than the one who pays should do it|different person|someone else|not the same|separate|other than", "small gaps can hide large ones|small|hide|two|cancel|unexplained"],
    example: "You think there's $500 in your account. The bank says $620. You wrote your sister a check for $150 that she hasn't cashed, so the bank's 620 is really 470. The bank also took a $30 fee that you never noted, so your 500 is really 470. They meet.",
    hint: "Ask of each item who doesn't know about it yet. That's the side to change.",
    ceo: "The bank doesn't know yet about our deposit or the uncashed checks. We didn't know about the fees or the bounced one. Fix each side for what it hadn't heard, and they meet to the dollar.\n\nTo the dollar matters. A gap of $40 might be a $40 mistake, or a $90,000 one and an $89,960 one going the other way. And whoever writes the checks should never be the one doing this. It isn't that we don't trust them. It's so that we can go on doing so.",
    master: "Because this is the only check on our books that comes from somebody outside the building. Mostly it finds timing. Now and then it finds a payment that nobody can explain, and it finds it within weeks and not years. It only works if the person doing it isn't the person paying, and if an unexplained dollar is treated like an unexplained thousand.",
    clues: [["Controller", "I once chased eleven dollars for two days. It was two thefts that nearly cancelled out. Chase the eleven dollars."]],
    teach: ["Bank reconciliation", "Internal controls", "Segregation of duties"] });

  add("f-accrual", "books", { q: [1, 2], size: 1, title: "Whose month is it?", concepts: ["the-right-month"],
    brief: "Our bookkeeper is off sick, and it's the last day of March. Eight pieces of paper are on the desk. Some are March's costs and some aren't, whatever the date on them says.\n\nMark the ones that belong in March.",
    spot: { ask: "Mark whatever is a cost of March.", rows: [["Electricity used in March. The bill will come in April", 1, "We used it in March. The post is late, and the electricity wasn't."], ["Rent for April, paid on March 28", 0, "April's roof. It's something we own until then."], ["Commission on a deal signed in March, to be paid in May", 1, "The work was done in March. In real life a commission on a long contract may be spread over it, but it's never May's."], ["Repayment of $20,000 of the bank loan", 0, "Paying back what you borrowed isn't a cost. We're simply less in debt."], ["Interest on the loan for March, taken by the bank on April 2", 1, "Money costs by the day, and those were March's days."], ["A desk worth $6,000 that will last for six years", 0, "Not $6,000 of it. March gets one seventy-second, and the rest waits its turn."], ["Lawyers' work done in February. The bill came in March, and nobody had expected it", 1, "It ought to have been February's. As February is closed and nobody knew, it lands in March. Next time, ask the lawyers before you close."], ["Deposit for a trade fair in September", 0, "Until September, it's a thing we've paid for and haven't had."]] },
    write: "Give me one rule that sorts all eight, in words that you'd use to the new bookkeeper.",
    looks: ["when it was used, not when it was paid|used|when|paid|benefit", "paid early means that we own something|early|ahead|own|asset|prepaid|until", "repaying a debt isn't a cost|loan|repay|debt|borrow"],
    example: "You buy a season ticket in December for a season that starts in January. What did December's football cost you? Nothing. There wasn't any.",
    hint: "Ignore every date on which money moved. Ask in which month we had the good of it.",
    ceo: "A cost belongs to the month that had the good of it. Not the month it was paid, not the month the bill came. If you've paid and not yet had it, you own something. If you've had it and not yet paid, you owe something.\n\nThe lawyers' bill is the ugly one. In a tidy world it would be February's. We closed February without knowing, so March eats it, and the lesson is to ring people who are slow with their bills before you close.",
    master: "Put a cost in the month that got the use of it, whatever the bill or the bank says. Paid for and not used yet: that's ours, keep it on the balance sheet. Used and not paid for yet: we owe it, so write it down now. Giving back borrowed money is neither.",
    teach: ["Matching principle", "Accruals", "Prepaid expense"] });

  add("f-capital", "books", { q: [1, 3], size: 1, title: "Is it a cost, or a thing?", concepts: ["the-right-month", "cash-is-not-profit"],
    roll: (d) => ({ cost: d.int(8, 16) * 25, before: d.int(12, 30) * 10 }),
    brief: (x) => `We're spending $${x.v.cost}K on new equipment that'll last five years. Without it, this year's profit before tax would be $${x.v.before}K.

Somebody asks, quite innocently, whether we "have to" call it equipment or whether it could be a repair. Work out what this year looks like each way. Then tell me why they might be asking.`,
    calc: [["This year's profit if it's all a cost today, in $K", (x) => x.v.before - x.v.cost, "$K", 0.5], ["This year's profit if it's spread over five years, in $K", (x) => x.v.before - x.v.cost / 5, "$K", 0.5], ["How much more cash we'd have at year end the second way, before tax, in $K", 0, "$K", 0]],
    pick: [["Equipment. Five years of use, five years of cost", 3, "The rule follows the use. The convenience of it is beside the point."], ["A repair. Being cautious is always the honest choice", 1, "Cautious this year, and flattering for the next four. Caution can lie as well."], ["Whichever brings the year closest to budget", 0, "That's how it begins. It ends with a judge."]],
    write: "Same machine, same cash, two profits. Who gains from each version, and how would a reader of our accounts catch it?",
    looks: ["the cash is the same|cash|same|either way|bank", "someone's bonus or a lender's test|bonus|target|lender|budget|look better", "compare cash with profit, over time|cash flow|compare|years|depreciation|equipment"],
    example: "Buy a $1,000 oven. Call it a cost, and this year is $1,000 worse and the next nine are lovely. Spread it over ten years, and each is $100 worse. You still paid $1,000 on the day, to a man with a van.",
    hint: "The third answer is the point of the whole exercise. Did the seller get paid any differently?",
    ceo: "Zero. The cash is the same either way. Accounting has never made a dollar. It only decides which year gets the blame.\n\nIn 2002, WorldCom was found to have moved billions of ordinary running costs into \"equipment\", so that they'd be spread over years. Profits looked splendid, and the cash didn't match. That's how you catch it: when profit grows and cash from operations doesn't, somebody has been creative.",
    master: "Spreading it flatters this year. Calling it a repair hurts this year and flatters the next four, which suits a manager who's having a bad year anyway, or who starts in January. The reader's defence is cash: it's identical both ways. If equipment on the balance sheet grows faster than the business does, I'd ask what's in it.",
    views: { coo: "It's equipment. It has a plug on it." },
    teach: ["Capital expenditure", "Depreciation", "Operating expense", "Quality of earnings"] });

  add("f-breakeven", "costs", { q: [2, 3], size: 1, title: "How many do we have to sell?", concepts: ["fixed-and-variable"],
    roll: (d) => { const price = d.int(6, 12) * 100; const each = price * d.pick([0.25, 0.3, 0.35, 0.4]); const seats = d.int(30, 55); return { price, each: Math.round(each / 10) * 10, fixed: Math.round(((price - each) * seats) / 100) * 100, plan: seats + d.int(8, 20) }; },
    brief: (x) => `People & Legal would like to run a paid training day for our customers. The room, the trainer and the lights cost $${K(x.v.fixed)}, whoever turns up. Each seat brings in $${x.v.price} and costs us $${x.v.each} in lunch, books and a card fee. They hope for ${x.v.plan} people.

How many do they need before we stop losing money? And how wrong can they afford to be?`,
    calc: [["What each seat leaves over, in dollars", (x) => x.v.price - x.v.each, "$", 0.5], ["Seats needed to break even (round up)", (x) => Math.ceil(x.v.fixed / (x.v.price - x.v.each) - 1e-9), "people", 0.5], ["Profit if they get what they hope for, in dollars", (x) => (x.v.price - x.v.each) * x.v.plan - x.v.fixed, "$", 1]],
    pick: [["Let the last few seats go cheaply, late on", 3, "Any price above what a seat costs us helps, once the room is paid for. Provided that the others don't hear of it."], ["Never discount. It teaches people to wait", 1, "True over years. It's a one-day event."], ["Discount all the seats to be sure of filling the room", 0, "Then the number you need goes up as fast as the number who come."]],
    write: "Would you do it? What does the gap between break-even and the hope tell you?",
    looks: ["the room for error|room|gap|margin|safety|fewer|error", "what if fewer come|if|fewer|only|less|turn up", "the value that isn't in the sum|customer|loyal|learn|goodwill|relationship|use"],
    example: "A pie stall pays $90 a day for its pitch. A pie sells at $5 and costs $2. Each pie leaves $3. So it needs 30 pies to pay for the pitch, and the thirty-first is the first that earns anything. Selling at $4 leaves $2, and now it needs 45.",
    hint: "Take the cost of one more seat from its price. That's what each seat gives towards the room. Then divide.",
    ceo: "Every seat first helps to pay for the room, and after break-even every seat is nearly all profit. That's why the shape of costs matters as much as their size.\n\nThe break-even number isn't the decision. The distance between it and what you honestly expect is. If you need 40 and hope for 44, you haven't got a plan, you've got a wish with a buffet.",
    master: "I'd do it if the gap is worth more than four or five people, because that many always have a cold. Below break-even each empty seat costs us the whole of what it would have left over. I'd also ask what the price does: ten percent off sounds small, and it takes far more than ten percent off what each seat leaves. And I'd count what it does for renewals, separately, and out loud.",
    views: { hr: "People come for the lunch, and they stay for the other people. Don't cut the lunch." },
    teach: ["Contribution margin", "Break-even point", "Fixed and variable costs", "Margin of safety"] });

  add("f-variance", "costs", { q: [2, 4], size: 1, title: "Three lines in the red", concepts: ["why-it-differs", "big-enough-to-matter"],
    roll: (d) => ({ a: [d.int(8, 14) * 1000, d.between(1.7, 2.2)], b: [d.int(40, 60) * 10000, d.between(1.04, 1.07)], c: [d.int(70, 110) * 1000, d.between(1.18, 1.3)] }),
    brief: "Three accounts, all over budget. You've time to look into one of them before lunch.\n\nWork out how far over each one is, both ways. Then choose.",
    table: (x) => { const row = (name, [b, up]) => [name, `$${K(b)}`, `$${K(Math.round((b * up) / 100) * 100)}`]; return [["Account", "Budget", "Actual"], row("Office supplies", x.v.a), row("Engineers' pay", x.v.b), row("Online advertising", x.v.c)]; },
    calc: [["Office supplies: over by, in %", (x) => ((Math.round((x.v.a[0] * x.v.a[1]) / 100) * 100) / x.v.a[0] - 1) * 100, "%", 1.5], ["Engineers' pay: over by, in dollars", (x) => Math.round((x.v.b[0] * x.v.b[1]) / 100) * 100 - x.v.b[0], "$", 1], ["Online advertising: over by, in dollars", (x) => Math.round((x.v.c[0] * x.v.c[1]) / 100) * 100 - x.v.c[0], "$", 1]],
    pick: [["Engineers' pay: the most dollars, and it repeats", 3, "Dollars, and whether it repeats. Those are the two questions."], ["Office supplies: nothing else is so far from its plan", 0, "You'd spend the morning saving the price of the morning."], ["Online advertising, as it's somewhere in the middle on both", 1, "A fair second. It can also be switched off by teatime, so it can wait."], ["None. Together they're within a rounding error of the total", 0, "The total is where overspending goes to hide."]],
    write: "What would you ask, and whom, before you called it a problem?",
    looks: ["did we hire, or pay more each|hire|more people|raise|each|overtime|rate", "was the budget right|budget|plan|wrong|assum|when it was", "will it repeat|again|month|repeat|every|once"],
    example: "Your phone bill doubled, from $20 to $40. Your rent went up 4%, from $2,000 to $2,080. Which one would you argue about?",
    hint: "Percentages tell you what's odd. Dollars tell you what's expensive. You want the overlap, and failing that, the dollars.",
    ceo: "Pay. A few percent of a large number, every month, for ever. The office supplies are startling, and they'd buy one engineer's lunch.\n\nBut don't march in. Pay runs over for three reasons: more people, dearer people, or more hours. Each has another owner, and one of them is good news. \"Your pay line's over, what's behind it?\" is a question. \"You've overspent\" is a fight.",
    master: "I'd ask the engineering lead which it is: more people than planned, more pay for each, or overtime. If somebody started a month early, that's timing, and I'd leave it. If we've been paying more to keep people, then the budget is out of date and every month will be over, so we should say so now. I'd ask before calling it a problem, because half of these turn out to be the plan's mistake.",
    views: { coo: "Somebody started early. I'd rather explain that than explain why nothing got built." },
    clues: [["Engineering Lead", "We paid overtime in one week to fix something that we shouldn't have broken. It's in there. I hoped you'd ask me and not the CFO."]],
    teach: ["Variance analysis", "Materiality"] });

  add("f-prepay", "cash", { q: [2, 8], size: 1, title: "A discount for paying early", concepts: ["a-dollar-later", "price-of-money"],
    roll: (d) => ({ month: d.int(10, 30) * 100, off: d.pick([4, 5, 8, 10, 12]), rate: d.pick([8, 10, 12]) }),
    brief: (x) => `Sales wants to offer customers ${x.v.off}% off if they pay for the whole year today, and not month by month. The usual price is $${K(x.v.month)} a month, paid on the first of each month.

A dollar today is worth more than a dollar in December. But how much more? Our money costs us ${x.v.rate}% a year. Paying on the first of each month means that we'd wait five and a half months for the average dollar.`,
    calc: [["What we'd give up for each customer, in dollars", (x) => (x.v.month * 12 * x.v.off) / 100, "$", 0.5], ["What waiting costs us, near enough: a year's payments, at our rate, for five and a half months, in dollars", (x) => (x.v.month * 12 * (x.v.rate / 100) * 5.5) / 12, "$", 1.5]],
    write: "Do we offer it? The sum is half of the answer. What else do we get, or lose, when somebody pays a year ahead?",
    looks: ["compare the discount with the cost of waiting|discount|more than|less than|cost|waiting|rate", "they can't leave for a year|leave|stay|churn|cancel|commit|locked", "cash now, if we're short|short|need|cash now|loan|borrow", "who'd have paid that way anyway|anyway|already|would have|everyone"],
    example: "Your tenant offers $11,400 today in place of $1,000 a month. You give up $600. Could you turn $11,400 into more than $600 by having it early? At 10% you'd make about half of that. So it's a poor deal, unless you're worried that they'll leave in March. Then it's a very good one.",
    hint: "Two sums in dollars, side by side: what the discount costs, and what having the money sooner saves.",
    ceo: "By the sum alone a discount has to be small. At ten percent a year, five and a half months of waiting is worth less than five percent. Offer more, and you're borrowing from your customers at a rate that you'd never accept from a bank.\n\nBut a customer who has paid for a year doesn't leave in month four. For us that may be worth more than the interest. So don't judge it as finance only: ask how many would have left, and whether these are the ones who'd have left. It's usually the loyal ones who take the discount.",
    master: "Only if it's small, or if it keeps people who'd otherwise go. Above about half our yearly rate, we'd be paying customers more for their money than a bank would charge us. What can justify it is that a prepaid customer can't drift off in spring. I'd offer it only to those in their first year, as they're the ones who leave, and compare them with a group that we didn't ask.",
    views: { sales: "Ten percent off, and they sign the same day. You can't put a price on the same day.", hr: "Mind the refund clause. They'll all ask for one." },
    teach: ["Time value of money", "Present value", "Cost of capital"] });

  add("f-ageing", "cash", { q: [2, 8], size: 1, title: "Who isn't going to pay?", concepts: ["a-sale-is-not-cash", "the-right-month"],
    roll: (d) => ({ rows: [d.int(60, 90) * 10, d.int(20, 40) * 10, d.int(8, 18) * 10, d.int(4, 12) * 10] }),
    brief: "Customers owe us money. Most of them will pay. Some won't, and we don't yet know which. But we do know how these things go: the longer a bill has been lying about, the worse its chances.\n\nHere's what's owed, by how late it is, with what has gone unpaid in the past. How much should we expect never to see?",
    table: (x) => [["How late", "Owed, $K", "Never paid, in the past"], ["Not due yet", String(x.v.rows[0]), "1%"], ["1 to 30 days", String(x.v.rows[1]), "5%"], ["31 to 90 days", String(x.v.rows[2]), "20%"], ["More than 90 days", String(x.v.rows[3]), "50%"]],
    calc: [["What we should expect to lose, in $K", (x) => x.v.rows[0] * 0.01 + x.v.rows[1] * 0.05 + x.v.rows[2] * 0.2 + x.v.rows[3] * 0.5, "$K", 1], ["What the whole list is honestly worth, in $K", (x) => x.v.rows.reduce((a, b) => a + b, 0) - (x.v.rows[0] * 0.01 + x.v.rows[1] * 0.05 + x.v.rows[2] * 0.2 + x.v.rows[3] * 0.5), "$K", 0.5]],
    rank: { ask: "Who do we ring first?", items: ["Large and 35 days late, always prompt until now", "Large and 100 days late, no longer answering", "Small and 100 days late", "Large and not due until Friday"] },
    write: "Why take the loss now, before we know who won't pay? Wouldn't it be fairer to wait until somebody really goes bust?",
    looks: ["the sale and its loss belong together|same|belong|match|sale|when we sold|period", "waiting makes this quarter look too good|too good|flatter|later|surprise|look", "it's an estimate, and that's all right|estimate|guess|history|past|percent|on average"],
    example: "A shop sells 100 umbrellas on credit and knows that two people in a hundred never pay. It doesn't know which two. It would still be silly to say that it's owed for a hundred.",
    hint: "Each row by its own share, then add. Then think about whose behaviour has changed.",
    ceo: "The loss came with the sale. We knew when we sold on credit that a few wouldn't pay, so it belongs to that quarter, and waiting only gives some later quarter a nasty surprise.\n\nAnd ring the one who was always prompt. The one at a hundred days is mostly lost, and the lawyers can have it. But a good customer who's suddenly 35 days late is telling you something: they're unhappy, or they're in trouble. You can still do something about both.",
    master: "Because we made these sales knowing that a few wouldn't pay. If we wait, this quarter boasts of sales that we don't quite believe in, and some later one is punished for them. We don't need to know who. We need to know how many, and the past tells us that. If our guess turns out wrong, we correct the percentages and not the principle.",
    views: { sales: "Please let me ring them first. They'll think that you're the police." },
    clues: [["Customer Success Lead", "When a good payer goes quiet, their usage has generally gone quiet first. I can look that up for you."]],
    teach: ["Accounts receivable", "Allowance for doubtful accounts", "Bad debt"] });

  add("f-units", "costs", { q: [2, 8], size: 1, title: "Is a customer worth it?", concepts: ["what-a-customer-is-worth", "leaving-compounds"],
    roll: (d) => { const pays = d.int(15, 30) * 100; const margin = d.pick([0.7, 0.75, 0.8]); const back = d.int(12, 26); return { pays, margin, cost: Math.round((pays * margin * back) / 1000) * 1000, churn: d.pick([1.5, 2, 2.5, 3, 4]) }; },
    brief: (x) => `Forget the company for a minute. Take one customer.

They pay $${K(x.v.pays)} a month. After the cost of serving them, we keep ${Math.round(x.v.margin * 100)}% of that. Winning them cost us $${K(x.v.cost)}, in advertising, salespeople and lunches. And each month, ${x.v.churn}% of our customers leave.

When do we get our money back? And does it ever become worth it?`,
    calc: [["What a customer leaves us each month, in dollars", (x) => x.v.pays * x.v.margin, "$", 0.5], ["Months until they've paid for themselves", (x) => x.v.cost / (x.v.pays * x.v.margin), "months", 2], ["How long the average customer stays, in months", (x) => 100 / x.v.churn, "months", 2], ["What they're worth over that time, for each dollar spent on winning them (times)", (x) => (x.v.pays * x.v.margin * (100 / x.v.churn)) / x.v.cost, "x", 3]],
    write: "Would you spend more on winning customers like this one? What would you improve first: the price, the cost of winning them, or how long they stay?",
    looks: ["the ratio, and what's healthy|three|times|ratio|healthy|worth", "how long until the money's back|months|back|payback|wait|cash", "staying longer pays best|stay|churn|leave|longer|keep", "growth eats cash|cash|grow|front|before|fund"],
    example: "A magazine spends $60 to win a reader who leaves it $5 a month. It has its money back after 12 months. If 5% cancel each month, the average reader stays for 20, and leaves $100. That's $1.67 for each dollar. It isn't a disaster. It isn't a business to brag about either.",
    hint: "If 2% leave each month, the average stay is 1 divided by 0.02. It's rough, and everybody uses it.",
    ceo: "People like to see three dollars back for each one spent, and the money home within about eighteen months. Below that, growing faster only means losing money faster, with more applause.\n\nAnd look at what drives it. Halve the number who leave, and you double what every customer is worth, including those you've already got. No advertising campaign has ever done that. It's dull work, and nobody gets a prize for a customer who didn't leave.",
    master: "Only if the ratio is about three or more, and only as fast as our cash allows, because we pay for the customer today and earn it back over a year or more. I'd work on keeping them first. It lifts the value of everyone we have already, while a cheaper campaign only helps with the next one. The figure I trust least is the average stay: we're guessing at years from months.",
    views: { sales: "The next hundred will cost more than the last hundred. The easy ones have been picked." },
    teach: ["Unit economics", "Customer acquisition cost", "Customer lifetime value", "Churn"] });

  add("f-wacc", "capital", { q: [3, 8], size: 1, title: "What does our money cost?", concepts: ["price-of-money"],
    roll: (d) => ({ safe: d.pick([2, 2.5, 3]), beta: d.pick([1.2, 1.4, 1.5]), extra: d.pick([5, 6]), debt: d.pick([6, 7, 8]), tax: 25, share: d.pick([20, 25, 30]) }),
    brief: (x) => `Before we judge any investment, we need to know what our money costs. It isn't free, and that includes the money that our owners put in. They could've bought a hotel.

A government bond pays ${x.v.safe}%. Shares in general pay ${x.v.extra} points more than that. Ours swing ${x.v.beta} times as hard as the market. The bank charges us ${x.v.debt}%, and interest is a cost, so it saves us tax at ${x.v.tax}%. ${x.v.share}% of our money comes from lenders and the rest from owners.`,
    calc: [["What owners expect to earn, in %", (x) => x.v.safe + x.v.beta * x.v.extra, "%", 0.5], ["What debt costs us after tax, in %", (x) => x.v.debt * (1 - x.v.tax / 100), "%", 0.5], ["The two together, by how much we use of each, in %", (x) => (x.v.safe + x.v.beta * x.v.extra) * (1 - x.v.share / 100) + x.v.debt * (1 - x.v.tax / 100) * (x.v.share / 100), "%", 0.8]],
    pick: [["Debt looks cheaper, until we lean on it", 3, "Lenders worry, and then owners worry. Cheap money gets dearer as you use it."], ["Debt is cheaper, so we should use as much as the bank will lend", 0, "Many firms have reasoned like that. You can read about them in the business section, near the back."], ["Owners' money is cheaper, as nobody sends us a bill for it", 0, "They don't send a bill. They sell, or they replace you."]],
    write: "Explain to our COO, who has a project that earns 7% a year, why I'm going to say no. They'll say, \"But it makes a profit!\"",
    looks: ["the money could earn more elsewhere|elsewhere|instead|could|alternative|owners|expect", "less than it costs|cost|less than|below|more than", "without making the COO feel a fool|good|thank|bring|what would|if it"],
    example: "You borrow from your aunt at 4% and your grandmother hopes for 12%, as she's the one who gets paid last. If each put in half, your money costs 8%. A stall that earns 7% makes a profit in the books, and leaves your grandmother disappointed.",
    hint: "Owners first: the safe rate, plus the swing times the extra. Then debt, less the tax it saves. Then mix them.",
    ceo: "Seven percent is a profit. It's also less than our owners would get by leaving us and taking the same risk elsewhere. So every such project makes them a little poorer, while the income statement smiles.\n\nIt's the hardest idea in finance to feel in your bones: there's a cost which never sends an invoice. Once you've got it, half the things that companies do look different.",
    master: "It does make a profit, and it's a decent idea. But the money that it uses isn't free: our owners and lenders between them expect more than 7% for the risk they take with us. If we earn them 7, we've used their money to do worse than they'd do without us. Could it start smaller, or do more? At a couple of points above our cost, I'd argue for it myself.",
    views: { coo: "So it makes money, and we won't do it, because it doesn't make enough money. And people say that Operations is difficult." },
    teach: ["Weighted average cost of capital", "Cost of equity", "Capital asset pricing model", "Opportunity cost"] });

  add("f-covenant", "capital", { q: [3, 10], size: 1, critical: 2, title: "What we promised the bank", concepts: ["price-of-money"],
    roll: (d) => { const interest = d.int(6, 12) * 10; const cover = d.pick([3.6, 4, 4.4, 4.8]); return { interest, profit: Math.round(interest * cover), need: 3, now: d.int(26, 36) * 100, soon: d.int(16, 21) * 100, floor: 1.2 }; },
    brief: (x) => `Say that we'd borrowed, with two promises in the small print. Profit before interest and tax must be at least ${x.v.need} times the interest. And what we can turn into cash within a year must be at least ${x.v.floor} times what we have to pay within a year.

This year: profit before interest and tax $${x.v.profit}K, interest $${x.v.interest}K, short-term assets $${K(x.v.now)}K, short-term debts $${K(x.v.soon)}K.

Are we keeping our promises? And how bad would a bad year have to be?`,
    calc: [["Profit as a number of times the interest", (x) => x.v.profit / x.v.interest, "x", 1], ["Short-term assets over short-term debts (times)", (x) => x.v.now / x.v.soon, "x", 1.5], ["How far profit can fall before we break the first promise, in %", (x) => (1 - (x.v.need * x.v.interest) / x.v.profit) * 100, "%", 2]],
    pick: [["Tell the bank now, and bring a plan", 3, "Bankers forgive nearly anything that they heard about first from you."], ["Say nothing until the test date, as things may improve", 0, "They may. And then again."], ["Delay some bills, so that the numbers pass on the day", 0, "Window dressing. It works once, and then they look at your windows."], ["Repay the whole loan at once, out of our cash, to be free of the promises", 1, "Sometimes it's right. It's also how you end up with no debt and no money."]],
    write: "Why do lenders ask for promises like these, when they could just wait to be repaid?",
    looks: ["an early warning|early|warn|before|signal|notice", "a seat at the table while there's something left|act|step in|renegotiate|control|still|time", "it protects them from what we might do|protect|risk|borrow more|dividend|spend"],
    example: "You lend your brother-in-law money for a van. You ask to see that he still has work each month. It isn't that you want the van. It's that you'd like to hear about trouble in March and not in November.",
    hint: "For the last one, find the profit at which it would be exactly three times. Then, how far down is that from here?",
    ceo: "A covenant is a smoke alarm that belongs to the bank. It goes off long before the fire, and when it does, they may ask for all their money back on the spot. They seldom do. They ask for more interest, a fee, and a say in things.\n\nSo the number to know isn't the ratio, it's the distance. And if you see it shrinking, ring them. A banker who's told in June is an ally. A banker who finds out in September is a banker.",
    master: "Because by the time that a payment is missed, there's little left to share. The promises give them a warning while the business is still worth saving, and the right to be at the table. They also stop us from quietly borrowing more, or paying it all out to the owners. For us the useful figure is how far we can fall, so I'd put it in the monthly report next to profit.",
    teach: ["Covenant", "Interest cover", "Current ratio", "Leverage"] });

  add("f-npv", "capital", { q: [3, 9], first: true, size: 1, title: "Money that arrives later", concepts: ["a-dollar-later"],
    roll: (d) => { const cost = d.int(9, 15) * 10; return { cost, a: Math.round(cost * d.between(0.42, 0.48)), rate: d.pick([8, 10, 12]) }; },
    brief: (x) => `A warm-up for something larger that's coming your way. A machine costs $${x.v.cost}K today and saves us $${x.v.a}K at the end of each of the next three years. Then it dies.

Three times ${x.v.a} is ${x.v.a * 3}, and that's more than ${x.v.cost}. So it pays. Doesn't it? Our money costs ${x.v.rate}% a year. Bring each year's saving back to today before you answer.`,
    calc: [["The first year's saving, in today's money, in $K", (x) => x.v.a / (1 + x.v.rate / 100), "$K", 0.8], ["All three, in today's money, in $K", (x) => [1, 2, 3].reduce((s, n) => s + x.v.a / (1 + x.v.rate / 100) ** n, 0), "$K", 0.8], ["What we gain or lose by buying it, in today's money, in $K", (x) => [1, 2, 3].reduce((s, n) => s + x.v.a / (1 + x.v.rate / 100) ** n, 0) - x.v.cost, "$K", 6]],
    write: "Explain the difference between the simple sum and yours, to somebody clever who has never heard of a present value.",
    looks: ["a dollar later is worth less|later|worth less|today|wait", "because you could've used it meanwhile|could|earn|meanwhile|invest|interest|use", "the further off, the less it counts|further|longer|each year|third|more"],
    example: "Somebody owes you $110 a year from now. If you could earn 10%, you'd need $100 today to have $110 then. So their promise is worth $100 today. In two years, $110 is worth 110 / 1.1 / 1.1, and that's $90.91.",
    hint: "Divide by one plus the rate, once for each year that you have to wait.",
    ceo: "Every dollar that arrives late has to pay for its own delay. Divide by one plus the rate, once for each year. Add them up, take off what you pay today, and what's left is what the thing really adds.\n\nIf it's above nothing, do it. If it's below, you'd be better off leaving the money where it is. That's all that a net present value is, and most of corporate finance is this sum with better manners.",
    master: "Three years of savings aren't one pile of money. The third one is three years away, and meanwhile I could've put a smaller sum to work and had the same by then. So I count each at what I'd need today to match it. The simple sum answers \"how much will arrive?\" Mine answers \"what is it worth to have it promised?\"",
    teach: ["Net present value", "Discount rate", "Time value of money"] });

  add("f-claims", "conduct", { q: [1, 9], size: 1, title: "Somebody's lunch", concepts: ["two-pairs-of-hands"],
    brief: "The month's expense claims. The controller has stared at them for so long that they've stopped meaning anything. Our rule: receipts for everything over $25, a second signature from $1,000, and no claims for what the company card has paid.\n\nMark the ones that you'd send back. Politely.",
    spot: { ask: "Mark what you'd question.", rows: [["Dinner with a customer, four people, $268. Receipt, names and purpose", 0, "Hungry people, but honest ones."], ["Train to a customer, $84, receipt lost, the same as last month's fare", 0, "It wants a note on it, but it's plausible and it matches. Don't spend $90 chasing $84."], ["Mileage: 212 miles to a customer who is 40 miles away", 1, "Unless they went by way of Canada."], ["Office chair, $995, and on the next day another chair, $995", 1, "Two chairs, each five dollars under the limit. It may be innocent. The limit was there to make somebody ask."], ["Hotel, two nights, $390. It's on the company card statement too", 1, "Paid twice, if we let it. Usually it's a mistake. Always ask as if it were."], ["Conference ticket, $1,450, signed by the head of department", 0, "Dear, dull and in order."], ["Taxi, $23, no receipt", 0, "Under the limit. That's what limits are for."], ["\"Team morale\", $310, a receipt from a bar at 1:40 on a Sunday morning", 1, "Morale was evidently high. Whose was it?"]] },
    write: "Two of these might be the same honest person being careless. How do you ask, without calling anybody a thief?",
    looks: ["ask before you accuse|ask|question|could you|help me|understand|explain", "keep it about the paper, not the person|receipt|claim|form|record|paper", "the same rule for everybody|everyone|rule|same|anyone|policy"],
    example: "\"This hotel shows up on the card as well. Could you check which one's right?\" It lets an honest person say \"oh Lord, sorry\", and a dishonest one know that somebody reads these.",
    hint: "Look for whatever sits just below a limit, whatever appears twice, and whatever can't physically have happened.",
    ceo: "Most of what you find is carelessness, so ask as though it's all carelessness. An honest person will thank you, and a dishonest one will stop, and that's most of what you wanted.\n\nThe chairs are the most interesting. Nobody splits a purchase by accident. It might just be somebody who couldn't be bothered to find a second signature. But that's what the second signature is for: it isn't to stop you, it's so that two people know.",
    master: "I'd ask about the paper. \"The hotel's on the card statement as well, so I think that we'd pay it twice. Can you see which it should be?\" I'd say the same words to the head of Sales as to the newest hire. If the answer's a shrug, I'd ask again in writing. If it happens a third time, it isn't mine to handle any more, and I'd bring it to you.",
    clues: [["Controller", "It's never the big ones. The big ones have been looked at by three people. It's the $310s."]],
    teach: ["Internal controls", "Expense fraud", "Materiality"] });

  add("f-cutoff", "books", { q: [2, 4], size: 1, title: "The last day of the quarter", concepts: ["the-right-month"],
    brief: "It's the last day of the quarter, and Sales has sent over a list of \"what counts\". They're four percent short of their target, so I'd call it an optimistic list.\n\nMark the ones that aren't this quarter's revenue, or not all of it.",
    spot: { ask: "Mark whatever shouldn't be counted in full this quarter.", rows: [["One-day training held yesterday. The bill goes out next week", 0, "The work's done. The bill is only paper."], ["Subscription for this quarter, delivered, and the customer pays 30 days late", 0, "Late money is still earned money."], ["A two-year contract, signed today, paid in full today", 1, "One day of it is this quarter's. The rest is a promise that we've been paid for."], ["Setting up a customer: six weeks' work, two of them done", 1, "The part that's done, perhaps, if it's any use to them by itself. Never the whole."], ["A sale with a side letter: \"You may cancel within 90 days if you don't like it\"", 1, "Then it hasn't been sold. It's been lent. And where there's one side letter, look for its brothers."], ["A regular customer's monthly fee for this month", 0, "As it should be."], ["A big order that the customer agreed to take early, as a favour, in return for a discount and six months to pay", 1, "We've borrowed from next quarter, and paid interest on it. Some would book it. I'd want to see it in writing, all of it."]] },
    write: "Sales will be furious. Write to the head of Sales: what we can count, what we can't, and why it's in their own interest.",
    looks: ["what's been done for the customer|deliver|done|earned|service|work", "next quarter has to pay for it|next quarter|later|borrow|hole|again", "civil, with something to give|we can|training|understand|help|count", "auditors and investors read this|audit|board|investor|trust|law"],
    example: "A baker takes orders in December for a hundred January cakes. December was a splendid month for orders. It wasn't a splendid month for cakes.",
    hint: "Ignore signatures and payments. Ask what we'd done for the customer by midnight.",
    ceo: "Revenue is what we've done for customers, not what they've signed or paid. Three questions do it. Have we delivered? Can they still hand it back? Are we sure to be paid?\n\nThe side letter is the one that ends careers. Not because of the money, but because somebody knew enough not to put it in the contract. When you find one, you don't argue about it with Sales. You bring it to me, the same day.",
    master: "The training and this month's subscriptions count, so you're closer than you think. The two-year contract is good news that arrives a month at a time. The one with a right to cancel can't go in until that lapses. I know that it's a hard week to hear it. But whatever we borrow from next quarter, you'd have to win twice, with the auditors watching. Can we look together at what could still be delivered by Friday?",
    views: { sales: "It's signed. It's paid. What more do you people want, a kiss?" },
    clues: [["Legal Counsel", "There's a letter with that ninety-day one. I asked to see it. I was told that it was \"just a courtesy\"."]],
    teach: ["Revenue recognition", "Cut-off", "Deferred revenue"] });

  add("f-dso", "cash", { q: [2, 8], size: 1, title: "Our money, in their pockets", concepts: ["a-sale-is-not-cash", "cash-runs-out"],
    roll: (d) => ({ days: d.pick([7, 10, 12]) }),
    brief: (x) => { const q = closed(x); return `Last quarter we billed our customers for ${x.$(q.revenue)}, near enough, and at the end of it they owed us ${x.$(q.receivables)}. We owed our own suppliers ${x.$(q.payables)}.

Call a quarter 91 days. How many days of sales are sitting in other people's pockets? And what would we have in the bank if they paid us ${x.v.days} days sooner?`; },
    calc: [["Days of sales that customers owe us", (x) => (closed(x).receivables / closed(x).revenue) * 91, "days", 2], ["Cash we'd gain, once, if they paid that much sooner, in $K", (x) => (closed(x).revenue / 91) * x.v.days, "$K", 2]],
    pick: [["Send our bills at once, and ring the day after they're due", 3, "Most lateness is ours. Nobody pays a bill that's still in our drafts."], ["Charge interest to everyone who's late", 1, "It's in most contracts and hardly ever collected. A phone call works better."], ["Pay our own suppliers later, to match", 1, "It works, until you're the customer that nobody hurries for."], ["Give a discount to whoever pays at once", 0, "You'd be paying the prompt ones to do what they do already."]],
    write: "We'd have more cash and not a dollar more profit. Does that matter? To whom?",
    looks: ["cash without borrowing|borrow|loan|interest|free|bank", "it happens once|once|one time|not every|again", "it shows how customers feel|unhappy|dispute|customer|sign|why late"],
    example: "You lend each of your friends $20 until payday, and you've ten friends. You're not poor. You're also not going out on Friday.",
    hint: "First find what we sell in one day. Then everything is a number of days.",
    ceo: "It's the cheapest money there is: it's already ours. A growing company has more and more of it stuck like that, and so it can go broke while its sales are climbing. People find that hard to believe until it has happened to them.\n\nIt works once, mind. Next year you can't collect the same ten days again. And when a customer pays late, ask why before you send the second letter. Quite often, they're waiting for us to fix something.",
    master: "It matters to whoever has to pay the wages. It's money that we don't have to borrow or raise, and it's ours already. It isn't income: it comes once, and then we've to keep the habit up. It would also tell me something. If the late ones share a product, or a salesperson, then the trouble isn't with their accounts department.",
    clues: [["Controller", "A third of our late bills went out late. I've mentioned it before. I mention it every quarter."]],
    teach: ["Days sales outstanding", "Working capital", "Cash conversion cycle"] });

  add("f-bridge", "costs", { q: [3, 10], size: 1, title: "Where did the growth come from?", concepts: ["why-it-differs"],
    roll: (d) => { const was = d.int(20, 40) * 10; const price = d.int(18, 30) * 100; return { was, price, now: was + d.int(2, 6) * 10, up: price + d.pick([-100, 100, 150, 200]) }; },
    brief: (x) => `A division of another firm tells its board that revenue "grew nicely". Last year it had ${x.v.was} customers at $${K(x.v.price)} each. This year it has ${x.v.now} at $${K(x.v.up)}.

Split the change in two: how much came from having more customers, and how much from charging something different? Put the overlap with the price.`,
    calc: [["The whole change in revenue, in dollars", (x) => x.v.now * x.v.up - x.v.was * x.v.price, "$", 0.5], ["From the number of customers, at last year's price, in dollars", (x) => (x.v.now - x.v.was) * x.v.price, "$", 0.5], ["From the price, on this year's customers, in dollars", (x) => (x.v.up - x.v.price) * x.v.now, "$", 0.5]],
    write: "Which kind of growth would you rather have, and what question would you put to them as a member of that board?",
    looks: ["price falls almost all to profit|profit|cost|falls|margin|drops", "more customers cost more to serve|serve|cost|support|more people|work", "how long it can go on|again|next year|last|keep|leave|rival"],
    example: "Ten cakes at $20 is $200. Twelve cakes at $21 is $252. Of the extra $52, two more cakes at the old $20 is $40, and a dollar more on twelve cakes is $12. Forty and twelve: fifty-two.",
    hint: "Change one thing at a time. First the customers, at the old price. Then the price, on all the new customers.",
    ceo: "A rise in price goes nearly straight to profit, as it costs nothing to serve. More customers bring more of everything: revenue, tickets, servers, people. So price is the richer kind, and it's also the one that runs out. You can raise a price until somebody notices.\n\nThe question I'd ask is, \"How many of the customers who left last year left because of it?\" If they don't know, that's the answer.",
    master: "Growth from customers, if I had to live with it for ten years, and growth from price if I had to live on it this year. A higher price costs nothing to deliver, but nobody can repeat it for ever. I'd ask them: of last year's customers, how many are still here, and what do those pay now? It's possible to grow like this while the old customers are quietly walking out.",
    views: { sales: "I'd take the customers. You can always raise the price on people. You can't raise it on nobody." },
    teach: ["Price-volume analysis", "Price elasticity", "Operating leverage"] });

  add("f-board", "conduct", { q: [1, 10], size: 1, title: "Three figures for the board", concepts: ["big-enough-to-matter", "answer-first"],
    brief: (x) => { const q = closed(x); return `The board gets forty pages from us, and reads one. I want to try something: three figures, and one plain sentence for each.

Last quarter's are below. Choose three. I don't want the three that make us look good, and I don't want the three that make you look clever. I want the three that somebody who owns part of this company would lie awake about.${q.net < 0 ? "" : " Yes, even when we're making money."}`; },
    table: (x) => { const q = closed(x); const was = x.papers.quarter(x.papers.closed - 1); const row = (name, a, b) => [name, x.$(a), x.$(b)]; return [["", "Last quarter", "The one before"], row("Revenue", q.revenue, was.revenue), row("Net result", q.net, was.net), row("Cash from operations", q.operations, was.operations), row("Cash and securities", q.cash, was.cash), row("Sales and marketing", q.selling, was.selling), ["Gross margin", x.pct(q.margin, 1), x.pct(was.margin, 1)]]; },
    write: "Your three, with one sentence each: what it is, which way it's moving, and why they should care.",
    looks: ["which way it moved|up|down|rose|fell|from|grew|than", "cash is one of them|cash|bank|months", "why it matters to an owner|because|means|so|matters|if", "it admits something uncomfortable|but|although|worse|loss|risk|worry"],
    example: "\"We have 14 months of cash at the rate we're spending it, two fewer than in spring.\" That's a figure, a direction and a reason to sit up, in one breath.",
    hint: "A figure by itself says nothing. Put it next to last quarter's, or turn it into months or customers.",
    ceo: "I'd want cash and how fast it moves, since it decides whether there's a next board meeting. Then something about whether customers find us worth the money, and margin or revenue growth will do. Then the one that's going the wrong way, whichever it is.\n\nThat third one is the test. Boards don't sack people for bad figures nearly as often as for finding out about them late.",
    master: "Cash first: what we have, and how many months it lasts at this quarter's rate. Then gross margin, because it shows whether each new dollar is worth winning. Then whichever moved the wrong way, said plainly and first in its sentence. I left revenue out of the headline. They'll look at it anyway, and it's the one that most easily flatters.",
    views: { hr: "Don't use the word \"headwinds\". Somebody always asks.", sales: "Lead with revenue. People relax when they see revenue." },
    teach: ["Key performance indicator", "Materiality", "Stakeholder communication"] });

  globalThis.FINANCE_WORK = FINANCE_WORK;
}
