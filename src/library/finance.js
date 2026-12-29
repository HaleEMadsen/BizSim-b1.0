// The general library, part one: reading a company, money, budgets and the board. Any run
// may draw these. `q` is the earliest and latest quarter, `fit` how well it suits the
// company as it stands (0 rules it out), `roll` the figures that differ from run to run.
// The rest is as in story-winner.js. `x.c` holds the company's figures in thousands of
// dollars, `x.v` whatever was rolled. A piece with no `ceo` view would teach nothing.
{
  const LIBRARY = (globalThis.LIBRARY = globalThis.LIBRARY || []);
  const F = "finance";
  const add = (id, area, rest) => LIBRARY.push({ id, area, ...rest });

  add("own", F, { q: [1, 1], fit: () => 50, size: 2, critical: 3, title: "Tell me what I own",
    brief: "Everyone here will tell you how we're doing, and every one of them is selling something. Read the numbers yourself. What is healthy, what isn't, and what is the one question you'd ask me?",
    calc: [["Revenue last quarter against the quarter before, the change", (x) => x.c.qoq * 100, "%", 6]],
    pick: [["Healthy, on one condition", 3, "Name it below. The condition is the whole answer."], ["Healthy: the figures that matter are going the right way", 1, "You've been talking to Sales."], ["Sick", 1, "You've been talking to Finance."]],
    looks: ["growth, with what it's compared to|growth|year|quarter|revenue", "cash and the loss|cash|loss|burn|runway", "a question for the CEO|\\?"],
    views: { cfo: "Start with cash. The rest is poetry.", sales: "Customers spend more every year. We're under-selling.", coo: "The product holds. The team is stretched." },
    ceo: "Healthy, on the condition that somebody goes on paying for the growth. Growth against last year and against last quarter are both true and rarely agree, so always ask which one you're being shown. And never let anyone describe a company without mentioning cash.",
    teach: ["Income statement", "Balance sheet", "Runway"] });

  add("three-papers", F, { q: [1, 4], size: 2, title: "Three papers, one company",
    roll: (d) => ({ sale: d.int(24, 72, 12) }),
    brief: (x) => `A customer signs today for a year and pays $${x.v.sale}K up front. Tell me what each of the three statements shows on the last day of this first month. Half my board gets this wrong.`,
    calc: [["Revenue this month, in $K", (x) => x.v.sale / 12, "$K", 1], ["Cash received this month, in $K", (x) => x.v.sale, "$K", 1], ["Deferred revenue at month end, in $K", (x) => (x.v.sale * 11) / 12, "$K", 1]],
    looks: ["revenue is earned over time|earn|month|over|deliver", "we owe the service|owe|liabil|deferred", "cash comes first|cash|first|up front|before"],
    ask: "Explain to a sensible person who has never kept books why cash and revenue differ.",
    views: { cfo: "If you can explain deferred revenue, you're ahead of two directors I won't name." },
    ceo: "A twelfth is revenue, all of it is cash, and eleven twelfths is a debt: we owe them eleven months of service. That's why a company like ours can look poor on paper and flush at the bank. It's also why the bank balance can lie to you.",
    teach: ["Deferred revenue", "Accrual accounting", "Liability"] });

  add("runway", F, { fit: (c) => (c.burning ? 3 : 0), critical: 3, title: "How long have we got?",
    brief: (x) => `We hold ${x.$(x.c.cash)} and operations used ${x.$(x.c.burn)} a month last quarter. How many months is that? And then tell me why the honest answer is shorter.`,
    calc: [["Months of cash at that rate", (x) => x.c.cash / x.c.burn, "months", 5]],
    pick: [["The real deadline is well before zero", 3, "You don't start looking for a well when you're thirsty."], ["Costs never go down, so the true figure must be shorter than that", 1, "They do, if somebody makes them."], ["The figure is exact", 0, "To the day. Provided nothing happens."]],
    looks: ["time to raise more|raise|six months|before|fund", "things that would make it worse|late|customer|cost|hire|bill|worse", "what to watch|monthly|watch|track|trigger"],
    views: { cfo: "Zero isn't the deadline. The deadline is when people can see zero from where they stand.", coo: "Tell me before you tell the staff, or I'll be answering it at the coffee machine." },
    ceo: "Take the sum, then take off six months, because that's how long it takes to raise money, and lenders can smell the date. A company with nine months left has three. So we act when the number reaches fifteen, and hope to look foolish.",
    teach: ["Runway", "Burn rate", "Liquidity"] });

  add("stress", F, { q: [2, 20], size: 2, critical: 2, title: "What if it all goes wrong at once?",
    roll: (d) => ({ drop: d.int(15, 30, 5), late: d.int(20, 40, 10) }),
    brief: (x) => `Test us. Suppose revenue falls ${x.v.drop}% for two quarters and customers pay ${x.v.late}% of last quarter's bills late. Last quarter's revenue was ${x.$(x.c.rev)}. What does it cost us, and what would we do first?`,
    calc: [["Revenue lost over two quarters, in $K", (x) => (x.c.rev * 2 * x.v.drop) / 100, "$K", 3]],
    rank: { ask: "Put the responses in the order you'd use them.", items: ["Freeze hiring", "Cut travel, events and advertising", "Ask suppliers for longer to pay", "Reduce staff", "Sell the company"] },
    looks: ["reversible steps first|revers|first|easy|undo|quick", "which costs are fixed|fixed|salar|rent|variable", "protect what earns|customer|product|core|protect"],
    views: { cfo: "Most of our costs are people. That's a polite way of saying we can't cut much quickly without cutting someone.", hr: "Freeze hiring early, and you may never need the fourth item." },
    ceo: "Do the things you can undo first, then the ones you can't. A hiring freeze can be lifted on a Monday. A layoff can't. The point of the exercise isn't the answer. It's that on the bad day, we'll already have had the argument.",
    teach: ["Stress test", "Fixed and variable costs", "Contingency plan"] });

  add("spot-expenses", F, { size: 1, title: "Something on this list smells",
    brief: "The month's expense claims, before I sign them. Some shouldn't be there. Mark the ones you'd send back.",
    spot: { ask: "Mark the claims you'd question.", rows: [["Client dinner, four people, $312, names attached", 0, "Expensive fish. Perfectly proper."], ["Laptop, $1,480, approved by IT", 0, "Bought and approved by different people. Good."], ["'Miscellaneous', $950, no receipt", 1, "'Miscellaneous' is Latin for 'don't ask'."], ["Two taxis, same person, same hour, opposite ends of town", 1, "Either a miracle or a mistake."], ["Software subscription, $89 a month, for someone who left in spring", 1, "Small, monthly and eternal. These are the ones that add up."], ["Hotel for the trade fair, three nights", 0, "The fair was three days. So was the hotel."], ["Consultant, $4,900. Anything from $5,000 needs a second signature", 1, "A hundred dollars under the limit. What luck."]] },
    looks: ["pattern of the suspicious ones|receipt|limit|approv|pattern|duplicate", "fixing the process|rule|system|control|check|process"],
    views: { cfo: "Look for whatever sits just below a limit. Honest numbers don't crouch." },
    ceo: "The $4,900 one is the one that matters. It isn't the biggest, but somebody knew where the limit was. Fraud seldom looks like a fortune. It looks like a sum that's very slightly convenient. The dead subscription is only carelessness, and cheaper to fix.",
    teach: ["Internal controls", "Segregation of duties", "Fraud triangle"] });

  add("budget-variance", F, { q: [2, 20], size: 2, title: "Plan against fact",
    roll: (d) => ({ b: d.int(400, 480, 20), price: d.int(4, 9), }),
    brief: (x) => `Marketing planned to spend $${x.v.b}K for 200 new customers. It spent $${x.v.b + 60}K and got 250. The Finance report says "over budget". Is that the right thing to be cross about?`,
    calc: [["Planned cost per customer, in dollars", (x) => (x.v.b * 1000) / 200, "$", 1], ["Actual cost per customer, in dollars", (x) => ((x.v.b + 60) * 1000) / 250, "$", 1]],
    pick: [["No: each customer cost less than planned", 3, "They overspent and outperformed. Two facts, and the report had room for one."], ["Yes: a budget is a budget, and they spent more than they were given", 1, "It is. It's also a guess with a border round it."], ["Yes, and cut next month's to match", 0, "You'd be fining them for winning."]],
    looks: ["cost per result|per customer|each|unit|rate", "volume explains the rest|volume|more|250|because", "asking first|ask|told|warn|approve|tell"],
    views: { cfo: "I'd still have liked a telephone call before the money went.", sales: "Give me sixty thousand more like that." },
    ceo: "Split a variance in two: did we pay more for each, or buy more of them? They bought more, at a better price. I'd thank them, and then ask why I read about it in a report. Overspending on success is forgivable. Surprise isn't.",
    teach: ["Variance analysis", "Flexible budget", "Customer acquisition cost"] });

  add("board-deck", F, { q: [2, 20], size: 1, title: "Too many slides",
    brief: "The board pack has forty pages. They'll read six. Which six do I put first?",
    rank: { ask: "Most important first.", items: ["Results against what we promised, good and bad", "Cash, and how long it lasts", "The one decision we need from them", "Customers won, lost and why", "The biggest risk and who owns it", "Progress on the product", "Photographs of the summer party"] },
    looks: ["what the board is for|decide|oversee|govern|question|decision", "bad news early|bad|early|first|honest|promise"],
    views: { cfo: "The appendix is where bad news goes to die. Don't let me see any there.", hr: "Everything in that pack can be read out in court. I'd keep the photographs." },
    ceo: "Promises, cash, the decision. In that order. A board can do three things for us: ask what we've stopped asking, approve what we can't approve ourselves, and replace me. Give them what they need for each. If they have to hunt for the bad news, they'll assume there's more of it.",
    teach: ["Board of directors", "Key performance indicator", "Corporate governance"] });

  add("lease-or-buy", F, { size: 2, title: "Rent it or own it",
    roll: (d) => ({ price: d.int(90, 150, 10), rent: d.int(3, 4) }),
    brief: (x) => `Operations wants new servers. We can buy them for $${x.v.price}K, or rent the same capacity for $${x.v.rent}K a month and stop whenever we like. They'll be out of date in three years. Which?`,
    calc: [["Rent over three years, in $K", (x) => x.v.rent * 36, "$K", 1], ["Months at which renting has cost as much as buying", (x) => x.v.price / x.v.rent, "months", 3]],
    pick: [["Rent, unless we'll need all of it for years", 3, "You're paying for the right to be wrong. It's often a bargain."], ["Buy: rent is money thrown away, and owning is cheaper in the end", 2, "If the end arrives as planned."], ["Buy with a loan", 1, "Now you own a server and a loan, and only one gets smaller by itself."]],
    looks: ["total cost over time|total|three years|36|cost", "flexibility|flexib|stop|change|grow|uncertain", "effect on cash|cash|up front|spread"],
    views: { cfo: "Renting is an expense this month. Buying is an asset that quietly dies.", coo: "Owned machines break at night. Rented ones break at night too, but somebody else gets up." },
    ceo: "Rent. The sums are close, and when the sums are close, flexibility wins. We don't know what we'll need in two years, and whoever says they do is selling servers. I'd buy only what we'd use every day whatever happens.",
    teach: ["Capital expenditure", "Operating expense", "Depreciation"] });

  add("receivables", F, { q: [2, 20], size: 1, title: "They owe us money",
    roll: (d) => ({ over: d.int(60, 140, 10) }),
    brief: (x) => `Customers owe us ${x.$(x.c.receivables)}. Last quarter we billed about as much as our revenue, ${x.$(x.c.rev)}. How many days of sales is that? And we've $${x.v.over}K more than ninety days late. Who should ring them?`,
    calc: [["Days of sales outstanding, using a 90-day quarter", (x) => (x.c.receivables / x.c.rev) * 90, "days", 5]],
    pick: [["Whoever knows the customer, to find out why", 3, "A late payment is often a complaint in disguise."], ["Finance, firmly, with a date and a mention of what happens after it", 2, "Right for those who've simply forgotten."], ["A lawyer", 0, "Now it's a late payment and a former customer."], ["Nobody: they'll pay", 0, "Some will. The longer you wait, the fewer."]],
    looks: ["why it's late|why|reason|unhappy|dispute|problem", "age matters|old|90|age|longer|older", "cash we've earned|cash|earned|bank|loan"],
    views: { cfo: "After ninety days, one dollar in five never comes. After a hundred and eighty, one in two.", sales: "Please don't ring mine. They're about to renew." },
    ceo: "The person they like rings first and asks whether something's wrong. Half the time something is. If nothing is, Finance rings, and is dull and relentless. A sale isn't a sale until it's paid. Until then we've lent them our product.",
    teach: ["Accounts receivable", "Days sales outstanding", "Bad debt"] });

  add("dilution", F, { q: [3, 20], size: 2, lvl: 1, title: "Everyone gets a slice",
    roll: (d) => ({ pool: d.int(400, 900, 100) }),
    brief: (x) => `We have 10,000 thousand shares. HR wants ${x.v.pool} thousand new ones to give to staff over the next year. What does that do to someone who owns 5% today, and is it worth it?`,
    calc: [["Their share afterwards", (x) => (500 / (10000 + x.v.pool)) * 100, "%", 1]],
    pick: [["Worth it, for people whose leaving would cost us more, with four years to earn them", 3, "It's a retention plan, not a tombola."], ["Worth it: it costs us nothing, since no cash ever leaves the bank", 0, "It costs the owners. They'd like a word."], ["Not worth it: pay cash", 2, "Clean, if we have the cash and they don't mind."], ["Give the same to everybody", 1, "Warm, and it keeps the people who'd have stayed."]],
    looks: ["it's a real cost to owners|owner|dilut|cost|smaller", "keeping people|keep|stay|retain|vest|leave", "tied to the company's success|align|share|value|incentive"],
    views: { hr: "Our last three resignations named it. Rivals give more.", cfo: "Shares are the only money people think is free to spend." },
    ceo: "Yes, but earned over four years, and mostly for those we can't replace. Paying in shares feels free because no money moves. It isn't. Every owner is paying, a hair at a time, without being asked. If they knew, they'd want to hear that it kept the right people.",
    teach: ["Dilution", "Vesting", "Stock-based compensation"] });

  add("price-of-loan", F, { size: 2, title: "Read the small print",
    roll: (d) => ({ a: d.int(6, 8), b: d.int(4, 5) }),
    brief: (x) => `Two banks will lend us $1,000K for a year. One asks ${x.v.a}% and nothing else. The other asks ${x.v.b}%, a $25K fee, and that we keep $200K in an account with them that pays nothing. Which is cheaper?`,
    calc: [["True cost of the first, percent of the money we can use", (x) => x.v.a, "%", 1], ["True cost of the second, percent of the money we can use", (x) => ((x.v.b * 10 + 25) / 800) * 100, "%", 3]],
    pick: [["The first", 3, "The rate in large type and the cost are different numbers."], ["The second: the rate is lower, and that's what we'd pay every month", 0, "That's what the type size was for."], ["Neither: ask our own bank to beat the first", 3, "And now you have something to beat it with."]],
    looks: ["money we can't use|200|keep|locked|use|800", "the fee|fee|25", "other conditions|condition|covenant|terms|default"],
    views: { cfo: "Always ask for the total in dollars. Percentages are where they hide things." },
    ceo: "The first, by some way. In the second we pay interest on a million and get to use eight hundred thousand. Bankers aren't dishonest. They're precise, and they count on your not being. Turn every offer into dollars paid for dollars used.",
    teach: ["Effective interest rate", "Covenant", "Compensating balance"] });

  add("breakeven", F, { size: 2, title: "When does it pay for itself?",
    roll: (d) => ({ fixed: d.int(180, 300, 20), price: d.int(90, 130, 10), cost: d.int(25, 40, 5) }),
    brief: (x) => `A new product would cost $${x.v.fixed}K to launch. We'd charge $${x.v.price} a month, and each customer costs $${x.v.cost} a month to serve. How many customer-months until we've earned it back? And do you believe we'll get there?`,
    calc: [["What's left from each customer each month, in dollars", (x) => x.v.price - x.v.cost, "$", 1], ["Customer-months to break even", (x) => (x.v.fixed * 1000) / (x.v.price - x.v.cost), "", 2], ["With 300 customers from the first day, the months it takes", (x) => (x.v.fixed * 1000) / (x.v.price - x.v.cost) / 300, "months", 3]],
    looks: ["how fast customers would really come|ramp|slow|first|grow|sell", "costs left out|support|sales|marketing|hidden|also", "what else the money could do|else|instead|opportunity|other"],
    ask: "Which of the assumptions worries you most?",
    views: { cfo: "Nobody has ever had 300 customers on the first day.", sales: "I'd have 300 by lunch.", coo: "$25 to serve them? On whose planet?" },
    ceo: "The sum is easy, and that's the trouble with it. Three hundred on day one is a wish. Suppose we gain twenty a month: it takes a couple of years. I still might do it. But I'd do it knowing that, not hoping it.",
    teach: ["Break-even point", "Contribution margin", "Opportunity cost"] });

  add("pay-suppliers", F, { size: 1, title: "Who gets paid first?",
    fit: (c) => (c.burning ? 2 : 0.5),
    brief: "Cash is tight for three weeks. Six bills are due and there's money for four. Put them in order.",
    rank: { ask: "Pay first at the top.", items: ["Payroll", "Payroll taxes to the government", "Hosting: they switch us off after ten days", "The small design studio we've used for years", "Rent: the landlord allows thirty days", "The conference stand for next spring"] },
    looks: ["legal consequences|law|legal|tax|govern|personal", "what stops the business|stop|switch|customers|operate", "tell those who wait|tell|call|ask|honest|agree"],
    views: { cfo: "Never, ever borrow from the tax office. Directors can be made to pay it themselves.", hr: "Miss payroll once and you'll hire twice as hard for years." },
    ceo: "People, tax, whatever keeps us running, then the smallest supplier, because three weeks can sink a small studio and a landlord won't notice. And ring the ones who must wait before they ring you. It costs a little pride and buys a lot of patience.",
    teach: ["Working capital", "Accounts payable", "Liquidity"] });

  add("audit-letter", F, { q: [4, 20], size: 2, lvl: 1, title: "The auditors have a question",
    brief: "The auditors found that one person can create a supplier, approve the bill and send the payment. Nothing has gone missing. The person has been here nine years and is mortified. How do I answer the auditors, and what do I say to the person?",
    pick: [["Split the three steps between two people, tell them it protects them too, and thank them", 3, "It does. With one pair of hands, one accusation is enough."], ["Tell the auditors we trust our staff", 0, "That's the finding, not the answer."], ["Move the person to other work", 1, "They've done nothing wrong and you've just announced that they did."], ["Hire an extra accountant to watch over the person who does all three", 1, "Dear. Two existing people will do."]],
    looks: ["the system, not the person|system|process|not.*person|blame|control", "splitting duties|split|separate|two|different|second", "respect for the person|respect|thank|trust|protect|explain"],
    views: { cfo: "It was on my list. It's been on my list for three years.", hr: "Speak to them before the letter does." },
    ceo: "We say the auditors are right, that it's fixed by Friday, and how. And I tell the person myself: this rule isn't there because we doubt you, it's there so nobody ever can. Good controls let honest people stay above suspicion. Trust isn't a control. It's what controls let you keep.",
    teach: ["Segregation of duties", "Internal controls", "Audit"] });

  add("pre-tax", F, { q: [3, 20], size: 1, title: "A clever idea about December",
    brief: "Somebody in Sales suggests that a big customer, due to sign in January, could be asked to date the contract the 30th of December. It would lift the quarter nicely, and the customer doesn't mind. Your thoughts?",
    pick: [["No. It's false, whoever is smiling", 3, "Yes. It has a long name in law and a short one in English."], ["Only if the auditors agree to it beforehand, and we write that down", 1, "They won't, and now they'll look at everything else."], ["Yes: it's only two days", 0, "Prison is also measured in days."], ["Offer them a discount to really sign in December", 2, "Honest. And you've taught them to wait for December."]],
    looks: ["it misleads investors|investor|mislead|false|fraud|lie", "it borrows from next quarter|next|borrow|january|hole", "what it teaches staff|culture|staff|precedent|slope|teach"],
    views: { cfo: "I'm going to pretend I haven't read this.", hr: "I'm not. Who suggested it?", sales: "It was a joke. Mostly." },
    ceo: "No, and thank you for not hedging. Every great accounting scandal began with two days and a good reason. Next quarter starts with a hole, and the hole wants filling with something bigger. The number we miss honestly will be forgotten by spring.",
    teach: ["Revenue recognition", "Securities fraud", "Slippery slope"] });

  add("buyback", F, { q: [8, 20], fit: (c) => (c.cash > 15000 ? 2 : 0), size: 2, title: "Buying our own shares",
    brief: (x) => `A director says we should use some of the ${x.$(x.c.cash)} we hold to buy back our own shares. When is that wise, and when is it vanity?`,
    pick: [["Wise when the shares are cheap and we've nothing better to do with the money", 3, "Both halves. People forget the second."], ["Whenever we have cash, as it shows the market that we believe in ourselves", 0, "Most companies do it at the top, when they feel rich."], ["Never: it's a trick", 1, "It can be. So can a hammer."], ["Wise when it lifts my bonus", 0, "Thank you for saying what's usually in a footnote."]],
    looks: ["price against value|cheap|price|value|worth|undervalued", "better uses|better|invest|product|debt|instead", "who gains|owner|bonus|per share|executive"],
    views: { cfo: "Compare it with paying down debt. That's a certain return.", coo: "I've a list of better uses. It's laminated." },
    ceo: "It's a purchase like any other. Would you buy this company at this price? If yes, and nothing inside it needs the money more, buy. The trouble is that boards feel confident when shares are dear and frightened when they're cheap, so they do it backwards.",
    teach: ["Share buyback", "Capital allocation", "Intrinsic value"] });

  add("two-numbers", F, { size: 2, title: "Two departments, two totals",
    roll: (d) => ({ gap: d.int(9, 22) }),
    brief: (x) => `Sales says we have ${x.c.customers + x.v.gap} customers. Finance says ${x.c.customers}. Both swear by it, and I'm due to say one of them aloud on Thursday. Find out which is right, and stop it happening again.`,
    pick: [["Agree one definition, and give one team the counting", 3, "It's never the arithmetic. It's the noun."], ["Use Finance's: they're careful, and it's the one the auditors would trust", 2, "Probably. But you still don't know what they counted."], ["Use the average", 0, "Now we have a number that nobody believes."], ["Use the larger: it's only a speech", 0, "And next year we'd appear to have lost twenty customers."]],
    looks: ["they count different things|definition|define|signed|paid|count|mean", "one owner for the number|owner|one|responsib|source", "which suits the audience|say|public|board|consistent"],
    views: { sales: "We count them when they sign. That's when they become customers. Obviously.", cfo: "We count them when they pay. That's when they become customers. Obviously." },
    ceo: "Sales counts signatures and Finance counts payments, and the gap is people who've signed and not yet paid. Neither is wrong. We'll say 'paying customers' in public, always, and Finance owns the number. Half the quarrels in a company are two people using one word for two things.",
    teach: ["Single source of truth", "Key performance indicator", "Data governance"] });

  add("forecast-range", F, { q: [1, 18], size: 3, critical: 2, title: "The number we say out loud",
    brief: (x) => `The board wants a forecast. Last quarter's revenue was ${x.$(x.c.rev)}, and it moved ${x.pct(x.c.qoq, 1)} on the quarter before. Say too little and they think we're asleep. Say too much and they remember. Give me a low and a high for next quarter, and which you'd bet your desk on.`,
    calc: [["Next quarter's revenue if it moves just as it did last time, in $K", (x) => x.c.rev * (1 + x.c.qoq), "$K", 2]],
    looks: ["a range, not a point|range|between|low|high|to", "what is already under contract|contract|recurring|signed|already|known", "the assumption that could break it|assum|if|unless|churn|risk"],
    ask: "Your low, your high, your bet, and the reason.",
    views: { sales: "Take last quarter and add a tenth. Say it proudly.", cfo: "Promise what's under contract and let the rest surprise them.", hr: "Whatever you say, write down why you believed it on the day." },
    ceo: "Start with what's already signed, which for us is nearly everything. Take off what we usually lose, add what we usually sell, and put the range around that. The low should be a number you'd be ashamed to miss, and the high one you'd be pleased to reach. And say what you've assumed, so people can argue with that and not with you.",
    teach: ["Forecasting", "Recurring revenue", "Confidence interval"] });

  add("rate-rise", F, { size: 2, title: "Why should I care about interest rates?",
    fit: (c) => (c.key > "2015-11" && c.key < "2019-02") || c.key > "2022-02" ? 2.5 : 0,
    brief: "Rates are going up. A director asked me at dinner how that touches a firm which doesn't borrow much. I changed the subject to the soup. Give me a proper answer for next time.",
    calc: [["What $1,000K arriving in five years is worth today at 3%, in $K", 862.6, "$K", 1], ["And at 7%, in $K", 713, "$K", 1]],
    pick: [["Far-off profits are worth less today, so firms like ours fall furthest", 3, "Most of our value is in years nobody has lived yet."], ["Our loans get dearer, and so does everything that we buy on credit", 1, "A little. The other effect is ten times larger."], ["It doesn't touch us", 0, "Then pass the soup."]],
    looks: ["value of future money|future|today|worth|discount|later", "customers borrow too|customer|budget|spend|demand", "raising money|raise|investor|capital|fund"],
    views: { cfo: "Same company, same profits in five years, and it's worth a sixth less. Nobody here did anything." },
    ceo: "A dollar in five years is worth 86 cents today when rates are three, and 71 when they're seven. Nearly all of what we're worth is far-off dollars. So when a committee in Washington raises rates, our price falls though nothing here has changed. That, and customers whose loans cost more buy less software.",
    teach: ["Discount rate", "Present value", "Interest rates"] });

  add("cost-cuts", F, { fit: (c) => (c.cutting || c.slowing ? 2.5 : 0.4), q: [3, 20], size: 2, critical: 2, title: "Find me ten percent",
    brief: (x) => `Our monthly costs are about ${x.$(x.c.spend)}. Find me a tenth without touching anything a customer would notice. Then tell me what you refused to cut.`,
    calc: [["A tenth of a year's costs, in $K", (x) => x.c.spend * 1.2, "$K", 2]],
    split: { ask: "Of each $100 you save, how much comes from where?", buckets: [["Travel, events, unused software", 20, 50, "Nobody weeps for unused software."], ["Advertising that can't show a result", 15, 45, "Half of it is wasted. Start with the half nobody measures."], ["Not replacing people who leave", 15, 45, "Slow, humane and slightly random."], ["Research and product", 0, 10, "You'll save now and pay in two years."], ["Customer support", 0, 8, "I did say 'without a customer noticing'."]] },
    looks: ["why something was spared|protect|refus|spare|keep|core", "evidence of waste|waste|unused|measure|result", "one-off or lasting|lasting|one-off|recurring|permanent|every"],
    views: { cfo: "Ask every department which subscription they'd miss. Then switch off the rest and listen for screaming.", sales: "Not the advertising!", coo: "Not my team. I've a spreadsheet to prove it. Two, in fact." },
    ceo: "Unused software, travel and adverts nobody can defend. Between them they're usually worth more than people expect. Then we don't replace some who leave. Product and support stay whole. What you decline to cut is your strategy. The rest is just housekeeping.",
    teach: ["Cost reduction", "Discretionary spending", "Core competence"] });

  add("option-value", F, { q: [4, 20], size: 2, title: "Is it worth finding out?",
    roll: (d) => ({ cost: d.int(30, 50, 5), p: d.pick([20, 25, 30]), win: d.int(300, 420, 20), lose: d.int(120, 160, 10) }),
    brief: (x) => `A new market. There's a ${x.v.p}% chance it earns us $${x.v.win}K and otherwise it loses $${x.v.lose}K. For $${x.v.cost}K we can run a trial which would tell us for certain which it is. Do we go in, stay out, or pay for the trial?`,
    calc: [["Expected result of simply going in, in $K", (x) => (x.v.p / 100) * x.v.win - (1 - x.v.p / 100) * x.v.lose, "$K", 3], ["Expected result of trying it first, in $K", (x) => (x.v.p / 100) * x.v.win - x.v.cost, "$K", 3]],
    pick: [["Pay for the trial", 3, "You keep the good outcome and sell the bad one for a fee."], ["Go in: the prize is large, and fortune favours the brave", 0, "She keeps no records."], ["Stay out: the odds are poor", 1, "They are. But you can buy better ones."]],
    looks: ["the trial removes the loss|avoid|loss|only|trial|know", "comparing averages|expected|average|probab|chance", "trials can mislead|certain|trust|wrong|sample|real"],
    views: { cfo: "At last, somebody asking what information costs.", sales: "By the time you've trialled it, someone else is selling it." },
    ceo: "The trial. Going straight in is a losing bet on average. But if it's cheap to find out, you only pay for the big stake when you already know you've won. Most bold decisions can be cut into a small one and a large one. Always take the small one first.",
    teach: ["Expected value", "Value of information", "Pilot"] });

  add("insurance", F, { size: 1, title: "Paying for things that don't happen",
    roll: (d) => ({ prem: d.int(28, 44, 4) }),
    brief: (x) => `Insurance against a data breach costs $${x.v.prem}K a year and pays up to $2,000K. The odds of one are perhaps 1% a year. The CFO says that's a bad bet. Is it?`,
    calc: [["The average loss a year, in $K", 20, "$K", 1]],
    pick: [["It's a bad bet and a good purchase: we couldn't survive the loss", 3, "Insure what would ruin you. Pay for the rest yourself."], ["It's a bad bet, so keep the money and put it by for a rainy day", 1, "Correct on average. We don't live on average."], ["Buy it, and stop worrying about security", 0, "It pays the lawyers. It doesn't bring back the customers."]],
    looks: ["surviving the worst case|surviv|ruin|afford|worst|catastroph", "it costs more than the average loss|average|expected|more|20", "what it won't cover|exclu|reputation|trust|cover|prevent"],
    views: { cfo: "Twenty thousand of average loss, for that price. The insurer has a very nice building.", hr: "Read the exclusions. It doesn't pay if we hadn't updated something." },
    ceo: "We buy it. On average the insurer wins, that's how they pay for the building. But an average is made of ninety-nine quiet years and one that ends us, and I can't be in business for the average. Insure what would kill you. Never insure the coffee machine.",
    teach: ["Risk transfer", "Expected value", "Risk of ruin"] });

  add("gross-vs-net", F, { q: [1, 12], size: 1, title: "Which customer do you like better?",
    roll: (d) => ({ a: d.int(90, 120, 10) }),
    brief: (x) => `Customer A pays $${x.v.a}K a year and costs us $15K to serve. Customer B pays $${x.v.a + 60}K and wants so much hand-holding that they cost $${x.v.a - 10}K. Sales is giving a prize for B. Say something useful.`,
    calc: [["Margin on A", (x) => ((x.v.a - 15) / x.v.a) * 100, "%", 2], ["Margin on B", (x) => (70 / (x.v.a + 60)) * 100, "%", 3]],
    pick: [["A leaves us more money. Pay the prize on what's left, not on what's billed", 3, "And watch how quickly the hand-holding gets priced."], ["B: it's bigger, and a big name brings in others like it", 0, "So is an elephant. Consider the hay."], ["Drop B", 1, "Or charge for the hand-holding first."]],
    looks: ["profit, not size|margin|left|profit|cost|keep", "the prize shapes behaviour|prize|incentive|commission|reward", "fix B before leaving it|charge|price|reduce|fix|renegotiate"],
    views: { sales: "I'm paid on the big number, so I found you a big number.", coo: "B has my mobile number. I don't know how." },
    ceo: "A, every day. B is a consulting job wearing a subscription. First I'd charge B for the extra service. If they refuse, we've learned what it's worth to them. And the prize goes on margin from now on. People aren't greedy or foolish, they read the rules and play.",
    teach: ["Gross margin", "Cost to serve", "Incentives"] });

  add("roi-shootout", F, { size: 2, title: "Three ideas, one cheque",
    roll: (d) => ({ a: d.int(110, 130, 10), b: d.int(260, 290, 10), c: d.int(420, 460, 10) }),
    brief: (x) => `I can fund one. Faster set-up costs $80K and saves $${x.v.a}K. A redesign costs $200K and earns $${x.v.b}K. A partner programme costs $350K and earns $${x.v.c}K. All over the same three years. The heads each think theirs is obvious.`,
    calc: [["Return on the set-up project, profit over cost", (x) => ((x.v.a - 80) / 80) * 100, "%", 2], ["Return on the redesign", (x) => ((x.v.b - 200) / 200) * 100, "%", 2], ["Return on the partner programme", (x) => ((x.v.c - 350) / 350) * 100, "%", 2]],
    pick: [["Set-up: the smallest cheque and the soonest answer", 3, "It leaves $270K for the next good idea."], ["Partners: it has the largest profit of the three, and that's what we're here for", 1, "In dollars. It also takes the whole cheque and the longest wait."], ["Redesign: customers will see it", 1, "They will. They won't necessarily pay for it."], ["All three, at half the money", 0, "Three half-bridges."]],
    looks: ["return relative to cost|return|percent|cost|roi", "what's left over|left|remain|rest|other|also", "how sure each figure is|certain|risk|sure|guess|confiden"],
    views: { coo: "Savings are certain. Earnings are hoped for.", sales: "You can't save your way to being large.", cfo: "Saved dollars don't need a salesperson." },
    ceo: "Set-up. Not only because the return is highest, but because I trust it: a saving depends on us, and an earning depends on strangers. And the smallest cheque leaves the most for whatever turns up next month. Then we look again at the other two, with a real result in hand.",
    teach: ["Return on investment", "Opportunity cost", "Risk-adjusted return"] });

  add("ebitda", F, { q: [3, 20], size: 2, title: "Earnings before the bad stuff",
    brief: (x) => `A banker describes us as "profitable on an adjusted basis". We lost ${x.$(Math.abs(x.c.operating))} from operations last quarter. He leaves out ${x.$(x.c.shareBased)} of staff pay given in shares. Is he a liar?`,
    fit: (c) => (c.operating < 0 && c.shareBased > 0 ? 1.5 : 0),
    calc: [["The operating result without that share pay, in $K. Use a minus for a loss", (x) => x.c.operating + x.c.shareBased, "$K", 3]],
    pick: [["No, but it is a cost", 3, "A useful figure, if you say what you've left out every time."], ["Yes: it's a trick for making a loss look like something else", 1, "It's a costume. Ask who's inside."], ["No: it costs no cash, so it isn't real", 1, "The owners pay it, in slices."]],
    looks: ["what was left out|exclud|left out|adjust|without|remove", "shares are a real cost|cost|owner|dilut|real|pay", "show both|both|gaap|reconcile|side"],
    views: { cfo: "I publish both, side by side, in the same size of type. That's my entire philosophy.", hr: "If we stopped giving shares we'd have to give money. Ask him if that would count." },
    ceo: "He isn't lying. He's choosing the light. Leaving out share pay shows how much cash the business makes, which is worth knowing. Leaving it out and calling the rest profit is a trick, because staff wouldn't work without it. Whenever you hear 'adjusted', ask what for, and by whom.",
    teach: ["EBITDA", "Non-GAAP measure", "Stock-based compensation"] });

  add("currency", F, { q: [2, 20], size: 1, title: "We lost money by standing still",
    roll: (d) => ({ eur: d.int(400, 700, 50), from: d.pick([1.18, 1.16, 1.2]), to: d.pick([1.05, 1.08, 1.02]) }),
    brief: (x) => `European customers pay us ${x.v.eur} thousand euros a quarter. A euro was worth $${x.v.from.toFixed(2)} and is now $${x.v.to.toFixed(2)}. Nobody left. What did it do to our revenue, and what should I tell the board?`,
    calc: [["The change in quarterly revenue, in $K. Use a minus for a fall", (x) => x.v.eur * (x.v.to - x.v.from), "$K", 3]],
    pick: [["Report growth twice: as billed, and as if the exchange rate hadn't moved", 3, "Now they can see the wind and the sailing."], ["Blame the currency", 1, "And shall we thank it when it goes the other way?"], ["Make the Europeans pay in dollars, so that it can't happen again", 1, "It moves our worry to them. They may move, too."]],
    looks: ["the business didn't change|same|didn't|customer|underlying|nothing", "constant currency|constant|without|as if|both", "costs in euros soften it|cost|hedge|offset|euro"],
    views: { cfo: "We pay Dublin's salaries in euros, so half of it cancels out. Nobody ever mentions that half." },
    ceo: "Tell them both numbers and one sentence: nothing happened to our business, something happened to the euro. Then show the same two numbers next year, when it goes our way and nobody wants the second one. If we hired more people where we sell, much of this would cancel itself.",
    teach: ["Exchange rate risk", "Constant currency", "Natural hedge"] });

  add("sunk", F, { q: [2, 20], size: 2, critical: 2, title: "We've spent too much to stop",
    roll: (d) => ({ spent: d.int(180, 320, 20), left: d.int(90, 140, 10), worth: d.int(50, 80, 10) }),
    brief: (x) => `A project has cost $${x.v.spent}K. It needs $${x.v.left}K more. When it's finished, we now think it'll be worth $${x.v.worth}K. The team says we can't throw away $${x.v.spent}K. Decide.`,
    calc: [["What finishing gains or loses from today, in $K", (x) => x.v.worth - x.v.left, "$K", 1]],
    pick: [["Stop: what's spent is gone either way", 3, "It's not on the table. Only the next cheque is."], ["Finish: we're most of the way there, and otherwise it was all wasted", 0, "It's already wasted. You're offering to waste more, for company."], ["Finish a smaller version, if that's worth more than it costs", 3, "Salvage, with arithmetic. Good."], ["Pause it", 0, "A pause is a stop with a salary."]],
    looks: ["past spending doesn't count|gone|sunk|already|past|either way", "only the future cost and value|from now|next|future|remaining", "how to tell the team|team|tell|learn|thank|blame"],
    views: { coo: "They've worked nights on this. You tell them.", cfo: "I'd rather bury one project than feed it." },
    ceo: "We stop. What's spent is spent whatever we do. The only question is whether the next dollar earns more than a dollar, and it doesn't. It's the hardest easy decision in business. I'll tell the team myself, and I'll say that stopping was my decision and starting was, too.",
    teach: ["Sunk cost", "Marginal analysis", "Escalation of commitment"] });

  add("close-quarter", F, { q: [1, 20], size: 2, critical: 2, title: "Why did more cash leave than we lost?",
    fit: (c) => (c.net < 0 && c.operations < c.net ? 4 : 0),
    brief: (x) => `Last quarter we lost ${x.$(-x.c.net)}, but operations used ${x.$(-x.c.operations)}. Somebody on the board will ask why, and I'd rather it were you who answered. Two sentences.`,
    calc: [["The gap between the two, in $K", (x) => x.c.net - x.c.operations, "$K", 2]],
    looks: ["timing of payments|timing|paid|bills|bonus|owed|late", "customers who haven't paid|receivable|customer|owe|haven't", "warning or season|season|normal|warning|usual|once"],
    ask: "Two sentences for the board. Is it a warning, or the time of year?",
    views: { cfo: "Bonuses and old bills are paid in the first quarter. It's in the cash flow statement, for anyone who turns the page." },
    ceo: "Mostly timing: we paid what we owed from last year, and some customers haven't yet paid us. Profit is an opinion about a period. Cash is a photograph of a moment. Say it before they ask, because bad news volunteered is information, and bad news discovered is a scandal.",
    teach: ["Cash flow statement", "Accruals", "Working capital"] });

  add("cash-from-loss", F, { size: 2, title: "How can we lose money and gain cash?",
    fit: (c) => (c.net < 0 && c.operations > 0 ? 3 : 0),
    brief: (x) => `Last quarter we lost ${x.$(-x.c.net)} and yet ${x.$(x.c.operations)} came in from operations. A new hire asked me if somebody had made a mistake. Explain it well enough that they could explain it at home.`,
    calc: [["The gap between the two, in $K", (x) => x.c.operations - x.c.net, "$K", 2]],
    looks: ["customers pay ahead|advance|ahead|up front|prepaid|before", "share pay and depreciation cost no cash|share|stock|depreciation|non-cash|paper", "it can reverse|revers|owe|still|growth stops|careful"],
    ask: "Your explanation, in plain words.",
    views: { cfo: "If we stopped growing, that river would run backwards. I like to mention it at parties." },
    ceo: "Customers pay for a year before we've served them, and we pay staff partly in shares. So cash arrives early and some costs never touch the bank. It's a pleasant position and a slightly dangerous one: it depends on new customers always arriving. The day growth stops, the cash stops first.",
    teach: ["Cash flow statement", "Deferred revenue", "Depreciation"] });

  add("two-year-discount", F, { size: 1, title: "Cash today or more tomorrow",
    roll: (d) => ({ y: d.int(50, 90, 10), off: d.pick([10, 15, 20]) }),
    brief: (x) => `A customer pays $${x.v.y}K a year. They offer to pay two years now, for ${x.v.off}% off. Take it?`,
    fit: (c) => (c.burning ? 2 : 1),
    calc: [["What we'd receive today, in $K", (x) => 2 * x.v.y * (1 - x.v.off / 100), "$K", 1], ["What the discount costs us, in $K", (x) => (2 * x.v.y * x.v.off) / 100, "$K", 1]],
    pick: [["It depends on how badly we need cash and how likely they are to leave. If either is high, yes", 3, "You've found both things you're buying."], ["Always yes: cash is king, and a dollar in the bank can't change its mind", 1, "An expensive king, at this rate."], ["Always no: never discount", 1, "They might be gone in a year. Then you've saved the discount and lost the customer."]],
    looks: ["it's like borrowing from them|borrow|loan|interest|cost|rate", "it locks in the second year|lock|second|stay|churn|keep", "others will ask|other|precedent|everyone|ask"],
    views: { sales: "Take it! Commission on two years!", cfo: "We're borrowing one year's fee and paying dearly for it. Is any bank asking that much?" },
    ceo: "Think of it as a loan from the customer, plus insurance that they'll stay. If we're short of cash, or they've been looking about, it's worth it. If neither, we're paying a high rate for money we don't need. Same offer, opposite answers. That's why I ask how things stand before I ask what the price is.",
    teach: ["Cost of capital", "Time value of money", "Churn"] });

  add("net-op-loss", F, { q: [3, 20], size: 1, title: "Something good about losing money",
    brief: "Our tax adviser says our losses are worth something. I've been called many things, but never an asset. What do they mean, and should I pay for it when we buy another firm that has losses?",
    pick: [["Losses can lower tax on later profits, if there are later profits", 3, "A voucher for a shop you may never enter."], ["The government pays us a share of them back each year in cash", 0, "It does not. I've asked."], ["They're worthless", 1, "Until the year we make money, when they're worth a great deal."]],
    looks: ["only useful with profits|profit|only|if|future|later", "limits after a purchase|limit|change|owner|bought|rule", "don't overpay|value|discount|pay|uncertain"],
    views: { cfo: "There are limits when a company changes hands, precisely to stop people buying losers for sport." },
    ceo: "When we finally make a profit, past losses reduce the tax on it. So they're worth something, but only to a company that succeeds. I'd pay a little for another firm's losses and never buy it for them. There are rules against that, written by people who'd seen it done.",
    teach: ["Net operating loss", "Deferred tax asset", "Effective tax rate"] });
}
