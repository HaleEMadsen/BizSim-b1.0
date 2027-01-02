// More small jobs for the finance career, all of them done on this company's own books: the figures
// are last quarter's, this month's or a real customer's, so they differ with the history, the
// quarter and the dice. Fields as in finance-work.js.
{
  const add = (id, area, rest) => FINANCE_WORK.push({ id, area, size: 1, ...rest });
  const K = (n) => Math.round(n).toLocaleString("en-US");
  const closed = (x) => x.papers.quarter(x.papers.closed);
  const before = (x) => x.papers.quarter(x.papers.closed - 1);
  const costs = (q) => q.service + q.selling + q.research + q.admin;
  const money = (q) => (q.cash ?? 0) + (q.securities ?? 0);
  const largest = (x) => x.papers.customers().slice().sort((a, b) => b.fee - a.fee).slice(0, 5);

  add("f-margin", "costs", { q: [1, 8], title: "What we keep of a dollar", concepts: ["fixed-and-variable", "why-it-differs"],
    roll: (d) => ({ points: d.pick([1, 2, 3]) }),
    brief: (x) => `Our gross margin goes in front of the board next week, and I'd like you to have worked it out with your own hands first. It's what's left of a dollar of sales once we've paid to serve the customer: hosting, support and the people who set things up.

Here are our last two quarters. Then tell me what it would be worth to us to keep ${x.v.points} ${x.v.points === 1 ? "cent" : "cents"} more of every dollar.`,
    table: (x) => [["$K", "Last quarter", "The one before"], ["Revenue", K(closed(x).revenue), K(before(x).revenue)], ["Cost of serving customers", K(closed(x).service), K(before(x).service)]],
    calc: [["Gross margin last quarter, in %", (x) => (1 - closed(x).service / closed(x).revenue) * 100, "%", 0.5], ["Gross margin in the quarter before, in %", (x) => (1 - before(x).service / before(x).revenue) * 100, "%", 0.5], ["What those extra cents would add over a whole year at last quarter's sales, in $K", (x) => (closed(x).revenue * 4 * x.v.points) / 100, "$K", 2]],
    write: "The board will ask why it moved, or why it didn't. Where in our business would you look first, and whom would you ask?",
    looks: ["hosting or support, by name|hosting|support|server|cloud", "price or the mix of customers|price|discount|mix|plan", "ask the people who spend it|ask|coo|operations|controller"],
    hint: "Revenue less the cost of serving, over revenue. Always divide by revenue.",
    ceo: "Three things move it: what we charge, what it costs to serve, and which customers we're serving. So I'd start with the hosting bill and the support rota, since those are where most of the cost is, and then look at discounts.\n\nA point sounds like nothing. It comes back every quarter, for no extra selling, and everything else we do has to be paid out of it.",
    master: "I'd open the cost of serving first and split it into hosting and support. If hosting grew faster than customers did, I'd ask the COO what changed. If neither moved, then it's price, and I'd ask Sales for the discounts on last quarter's new contracts. One quarter's wobble isn't a trend, so I'd show the board both and say so.",
    views: { coo: "Hosting's a contract. Support's people. Only one of them gets cheaper when you shout at it." }, teach: ["Gross margin", "Operating leverage"] });

  add("f-heads", "costs", { q: [1, 12], title: "What each of us brings in", concepts: ["say-what-you-count"],
    roll: (d) => ({ hires: d.int(2, 5) }),
    brief: (x) => `Somebody on the board likes to compare companies by sales per person. It's crude, and it's hard to argue with. Last quarter we had ${closed(x).headcount} people, revenue of $${K(closed(x).revenue)}K and total running costs of $${K(costs(closed(x)))}K.

Put both on a yearly footing. Then see what happens to the first one if we hire ${x.v.hires} people on Monday and sell nothing more.`,
    calc: [["A year's revenue for each person, at last quarter's rate, in $K", (x) => (closed(x).revenue * 4) / closed(x).headcount, "$K", 1.5], ["A year's running costs for each person, in $K", (x) => (costs(closed(x)) * 4) / closed(x).headcount, "$K", 1.5], ["Revenue for each person after the hiring, with sales unchanged, in $K", (x) => (closed(x).revenue * 4) / (closed(x).headcount + x.v.hires), "$K", 1.5]],
    pick: [["Use it to ask questions, over several quarters", 3, "It's a thermometer. It tells you to look, and not what's wrong."], ["Make it a target, and hold each department to it", 0, "They'd hire contractors, who aren't counted, and the number would look splendid."], ["Ignore it, since a person in Support and a person in Sales can't be compared at all", 1, "True of two people. Over a whole company and a few years, it still tells you something."]],
    write: "What could make this number rise while the company gets worse?",
    looks: ["letting good people go|cut|fire|let go|leave|lay", "contractors or outside firms that aren't counted|contractor|outsourc|agency|count", "the damage shows later|later|next year|support|quality|customers"],
    hint: "Four quarters make a year. Then share it out among everybody here.",
    ceo: "You could raise it tomorrow by sending half of Support home. It would look marvellous for two quarters, and then the customers would follow them out.\n\nAny figure with people on the bottom gets better when people leave. Read it next to one that says how the customers are doing.",
    master: "Cut support and it jumps at once, because the revenue is under contract and the people aren't. The customers leave two or three quarters later. Or move work to contractors, who cost the same and don't count as heads. So I'd show it beside the number of customers leaving, and say how contractors are counted.",
    views: { hr: "If this turns into a league table of departments, I'm going home." }, teach: ["Key performance indicator", "Goodhart's law", "Run rate"] });

  add("f-cover", "cash", { q: [1, 20], title: "If nobody paid us", concepts: ["cash-runs-out"],
    roll: (d) => ({ late: d.pick([10, 15, 20, 25]) }),
    brief: (x) => `The bank wants to know how we'd manage in a bad spell, and so do I. At the end of last quarter we had $${K(money(closed(x)))}K that we could lay hands on. It cost us $${K(costs(closed(x)))}K to run the place for those thirteen weeks.

Suppose the worst: not a dollar comes in. How many weeks have we got? Then something likelier: customers pay us ${x.v.late}% less than last quarter's revenue of $${K(closed(x).revenue)}K, for one quarter.`,
    calc: [["What a week costs us, in $K", (x) => costs(closed(x)) / 13, "$K", 1.5], ["Weeks that our money would last with nothing coming in", (x) => money(closed(x)) / (costs(closed(x)) / 13), "weeks", 2], ["What the likelier trouble would take out of the bank in the quarter, in $K", (x) => (closed(x).revenue * x.v.late) / 100, "$K", 1]],
    write: "Write to the bank: how safe are we, and what would we do first if money stopped coming in?",
    looks: ["weeks, not just a sum|week|month", "something we'd really do|delay|freeze|hiring|collect|cut|call|ring", "no false comfort|but|if|unlikely|risk|though"],
    hint: "Everything by the week. Then it's only a matter of how many weeks' worth we've got.",
    ceo: "The first sum is a fire drill and not a forecast. But it tells you how long you'd have to think, and that's the real use of cash: it buys time.\n\nWhat comes first in a squeeze is always the same. Ring the customers who owe us, stop hiring, and put off whatever isn't signed. In that order, because the first costs nothing. And some of our costs, like depreciation and pay in shares, never touch the bank, so we'd last a little longer than the sum says.",
    master: "With nothing coming in at all we'd last the number of weeks above, and that isn't going to happen, because our customers are on contracts. A quarter of poor collections is likelier, and we could pay for it from what we hold. We'd chase overdue bills in the first week, stop hiring in the second, and ring you before either of us was surprised.",
    clues: [["Controller", "The wages go out whatever happens. Start from those, and see what's left."]], teach: ["Liquidity", "Burn rate", "Stress test"] });

  add("f-deferred", "books", { q: [1, 9], title: "Paid for, and not yet earned", concepts: ["the-right-month", "two-sides"],
    roll: (d) => ({ back: d.pick([2, 3, 4, 5]) }),
    brief: (x) => `There's a line among our debts that frightens new directors: deferred revenue, $${K(closed(x).deferred)}K. It's what customers have paid us for service that we haven't given them yet. Last quarter's revenue was $${K(closed(x).revenue)}K, and at the end of it we had $${K(closed(x).cash)}K in cash.

A director has asked me why we "owe" so much. Get the size of it first. Then suppose that ${x.v.back}% of it had to be given back.`,
    calc: [["How many quarters of last quarter's revenue it comes to", (x) => closed(x).deferred / closed(x).revenue, "x", 2], ["What the refunds would come to, in $K", (x) => (closed(x).deferred * x.v.back) / 100, "$K", 1], ["That, as a share of our cash, in %", (x) => ((closed(x).deferred * x.v.back) / 100 / closed(x).cash) * 100, "%", 2]],
    pick: [["Good news: we owe them service, not money", 3, "As long as we go on giving it. That's the whole condition."], ["Bad news: it should be paid down like any other debt", 0, "With what? They don't want their money. They want the software to work."], ["It's revenue already, and only old-fashioned accountants keep it out of the sales figures", 0, "It's the other way round. It's the one thing between us and a very bad headline."]],
    write: "Answer the director in four sentences. Would you rather see this line grow or shrink?",
    looks: ["we owe service, not cash|service|deliver|provide|work", "it turns into revenue month by month|month|revenue|earn|become", "growing means that customers commit|grow|ahead|commit|renew", "falling is an early warning|fall|shrink|warn|drop"],
    hint: "For the first, ask how long it would take us to earn all of it at last quarter's pace.",
    ceo: "It's the nicest debt there is. We pay it by doing our job. Each month a slice moves from what we owe to what we've earned, and the cash is already in.\n\nWatch it, though. When it shrinks, customers are paying for shorter spells, or not renewing, and you'll see it here before you see it in revenue.",
    master: "It isn't a loan. Customers have paid ahead, and we owe them service, which we're giving every day. Each month part of it becomes revenue. I'd like to see it grow, because that means people are committing for longer. If it ever fell two quarters running I'd be worried, because next year's revenue would be falling with it.",
    teach: ["Deferred revenue", "Liability", "Revenue recognition"] });

  add("f-raise-all", "costs", { q: [2, 14], title: "Three percent for everybody", concepts: ["why-people-stay", "fixed-and-variable"],
    roll: (d) => ({ pay: d.int(88, 112), up: d.pick([3, 3.5, 4, 5]), on: 22, months: d.pick([6, 8, 9]) }),
    brief: (x) => `${x.n.hr} would like to raise everybody's pay by ${x.v.up}%, starting with ${x.v.months} months of our year left. There are ${x.c.heads} of us, at $${x.v.pay}K a year on average. On top of pay we carry another ${x.v.on}% in payroll taxes and benefits, and nearly all of that goes up with it.

What does it cost this year? What does it cost every year after that?`,
    calc: [["This year, taxes and benefits included, in $K", (x) => (x.c.heads * x.v.pay * (x.v.up / 100) * (1 + x.v.on / 100) * x.v.months) / 12, "$K", 2], ["In a full year, in $K", (x) => x.c.heads * x.v.pay * (x.v.up / 100) * (1 + x.v.on / 100), "$K", 2], ["The full year's cost as a share of a year's revenue at last quarter's rate, in %", (x) => ((x.c.heads * x.v.pay * (x.v.up / 100) * (1 + x.v.on / 100)) / (closed(x).revenue * 4)) * 100, "%", 5]],
    pick: [["More for those we'd hate to lose, and something for the rest", 3, "The same sum does more when it isn't spread like butter."], ["The same for everybody, because it's simple and nobody can complain about it", 1, "Simple, yes. Your best people read it as \"average\"."], ["Nothing until somebody resigns", 0, "Then you pay more, to a stranger, after three months with an empty desk."]],
    write: "Would you approve it? Say what it buys us, and what we'd have to believe.",
    looks: ["it never goes away again|every year|permanent|for good|again|base", "what it costs to replace somebody|replace|leave|resign|hire|turnover", "whether we can carry it|afford|revenue|cash|margin|grow"],
    hint: "Everybody's pay, times the rise, times one plus the extra. Then only the part of the year that's left.",
    ceo: "The figure to remember is the second. This year's cost is a part-payment, and people forget that when they vote for it in September. A raise is the most permanent thing that we ever sign.\n\nWhat it has to beat is the price of people leaving. If it keeps three good engineers, it's cheap. If it goes evenly to those who'd never have left, it's only kind.",
    master: "Yes, for about this sum, but not evenly. It costs us the full-year figure for ever, and not the smaller one that goes in this year's budget. Losing one experienced person costs months of work and a recruiter's fee. I'd put more of it where we've already lost people, and I'd tell everybody how it was decided.",
    views: { hr: "I've had two people tell me what they've been offered elsewhere. I've stopped being able to look surprised." }, teach: ["Compensation", "Retention", "Payroll tax"] });

  add("f-recurring", "costs", { q: [1, 16], title: "This month's customers, in one line", concepts: ["leaving-compounds", "why-it-differs"],
    brief: (x) => `Every month I send the heads one line about our subscriptions. This month you're writing it.

We bill $${K(x.c.mrr)}K a month in subscriptions. This quarter new customers bring $${K(x.c.won)}K a month, old ones that bought more bring $${K(x.c.expanded)}K, and $${K(x.c.lost)}K a month has gone with customers who left or cut back. Those are all in the total already.`,
    table: (x) => [["Monthly subscriptions, $K", "Amount"], ["Now", K(x.c.mrr)], ["From new customers", `+${K(x.c.won)}`], ["More from old ones", `+${K(x.c.expanded)}`], ["Lost", `−${K(x.c.lost)}`]],
    calc: [["How much a month we've gained on balance, in $K", (x) => x.c.won + x.c.expanded - x.c.lost, "$K", 0.5], ["What we've lost a month, as a share of where we started, in %", (x) => (x.c.lost / (x.c.mrr - x.c.won - x.c.expanded + x.c.lost)) * 100, "%", 4], ["What those lost subscriptions would have brought in over a year, in $K", (x) => x.c.lost * 12, "$K", 0.5]],
    write: "Your line to the heads, and then one more to me: what would you worry about, if anything?",
    looks: ["the balance, up or down|up|down|grew|gain|net|fell", "what we lost, said out loud|lost|left|leav|cut", "old customers and new ones apart|new|old|existing|already"],
    hint: "Where we started isn't where we are. Take off what came in, and put back what went.",
    ceo: "Everybody quotes the new customers, because somebody gets a bell for those. Nobody rings one for what walked out.\n\nI look at old customers by themselves: what they've added, less what's gone. If that's above nothing, we'd grow even if Sales took the year off. If it's below, then Sales is filling a bath with the plug out.",
    master: "\"Subscriptions moved by the net figure this quarter: this much won, this much added by old customers, this much lost.\" And to you: what we've lost costs us twelve times that by next year, so I'd like to know the names. If old customers add less than we lose, new sales are only replacing old ones, and replacing costs more.",
    clues: [["Customer Success Lead", "I can tell you why each of them left. Nobody has asked me for the list since spring."]], views: { sales: "Lead with the new ones. They were hard work." }, teach: ["Recurring revenue", "Churn", "Net revenue retention"] });

  add("f-tenday", "cash", { q: [1, 14], title: "Two percent for hurrying", concepts: ["price-of-money", "what-you-give-up"],
    roll: (d) => ({ bill: d.int(18, 64) * 1000, off: d.pick([1, 1.5, 2]), soon: 10, late: d.pick([30, 45, 60]), bank: d.pick([7, 8, 9]) }),
    brief: (x) => `One of our suppliers writes at the bottom of each bill: "${x.v.off}% off if paid within ${x.v.soon} days. Otherwise the whole amount in ${x.v.late}." This one's for $${K(x.v.bill)}. At the end of last quarter we owed suppliers $${K(closed(x).payables)}K in all, and our habit is to pay on the last day.

Is it a good habit? We could borrow at ${x.v.bank}% a year.`,
    calc: [["What we'd save by paying early, in dollars", (x) => (x.v.bill * x.v.off) / 100, "$", 0.5], ["How many days longer we'd keep the money by not paying early", (x) => x.v.late - x.v.soon, "days", 0], ["What keeping it costs us, as a simple yearly rate, in % (the discount over what we'd pay early, times 365 over those days)", (x) => (x.v.off / (100 - x.v.off)) * (365 / (x.v.late - x.v.soon)) * 100, "%", 2]],
    write: "Should we change our habit? Write the rule that you'd give to whoever pays our bills.",
    looks: ["compare it with what money costs us|bank|borrow|rate|cost|8%|9%|7%", "take it only when the cash is there|cash|enough|have|short", "a rule that somebody can follow|if|when|whenever|always|unless"],
    hint: "The discount looks tiny because it's for a few weeks. Ask what it would be for a year of such weeks.",
    ceo: "People see one or two percent and shrug. But it's for a few weeks, and there are a good many of those in a year. By not taking it, we're borrowing from the supplier at whatever rate you've just worked out.\n\nSo: take it whenever that rate is above the bank's and the cash is there. And don't pay a day before the tenth day. Kindness is free, and days aren't.",
    master: "Yes. \"If a bill offers a discount for paying early, work out the yearly rate. If it's higher than what the bank charges us and we've got the cash, pay on the last day of the discount. Otherwise pay on the last day allowed, and never later.\" It's a small sum on this bill, but we get such bills every month.",
    clues: [["Accountant", "I've asked twice whether I may take those. Nobody said no. Nobody said yes either."]], teach: ["Accounts payable", "Effective interest rate", "Working capital"] });

  add("f-sign", "conduct", { q: [1, 9], title: "Who may sign for what?", concepts: ["two-pairs-of-hands", "one-name"],
    brief: (x) => `There are ${x.c.heads} of us now, and we still approve spending as we did when there were twelve. The controller has drafted some rules. Some are sound, and some would let a tired person, or a clever one, walk off with the silver.

Mark the ones that you wouldn't let through.`,
    spot: { ask: "Mark the rules that leave a door open.", rows: [["Heads of department may approve up to $10,000 within their budget", 0, "Somebody has to be able to buy a chair without me."], ["Whoever adds a new supplier to the system may also release payments to it", 1, "Then one person can invent a supplier and pay it. That's how most of these stories begin."], ["Changes to a supplier's bank account are confirmed by ringing a number that we already had", 0, "Dull, and it stops the commonest fraud there is."], ["If the approver is away, they may lend somebody their password", 1, "Then the record says that they signed, and they didn't. Name a deputy."], ["Contracts over a year long need Finance and Legal, whatever the amount", 0, "A small sum every month for ever isn't small."], ["Each head approves their own expense claims, as nobody else knows what they were for", 1, "Nobody approves their own. That includes me, and I've said so."], ["Several purchases from one supplier in a week count as one, for the limits", 0, "So that nobody buys a $30,000 table in legs."]] },
    write: "Sales will say that this slows them down. What do you tell them?",
    looks: ["two people, for what matters|two|second|another person|someone else", "small things stay quick|small|quick|under|limit|fast", "it protects them as well|protect|blame|accus|them|you"],
    hint: "For each rule, imagine that you wanted to steal from us. Would it stop you?",
    ceo: "A good rule asks two questions. Could one person do the whole thing alone? And could they hide it afterwards? If both answers are yes, it isn't a rule, it's an invitation.\n\nKeep the limits high enough that people respect them. If everything needs a signature, people sign without reading, and then nothing has been checked.",
    master: "Under $10,000 nothing changes: your head signs, and it's done the same day. Above it, a second person looks, and we promise you an answer within two days. It isn't about trusting you less. If money ever goes missing, the one person who could have done it alone is the one we'd have to suspect.",
    clues: [["Controller", "I wrote the password one. I was tired. Please take it out before anybody sees."]], teach: ["Segregation of duties", "Internal controls", "Accountability"] });

  add("f-budget-gap", "costs", { q: [2, 20], title: "Against what we promised", concepts: ["why-it-differs", "answer-first"],
    roll: (d) => ({ slip: d.int(2, 9) * 10 }),
    brief: (x) => `Last quarter we told the board to expect revenue of $${K(closed(x).budget)}K. It came in at $${K(closed(x).revenue)}K. ${x.n.sales} says that a contract worth $${x.v.slip}K for the quarter was signed a few weeks late, and that it would have been in there otherwise.

Work out the gap, and then what it would have been with that contract in. Use a minus if we fell short.`,
    calc: [["Revenue against budget, in $K", (x) => closed(x).revenue - closed(x).budget, "$K", 0.5], ["The same, as a share of the budget, in %", (x) => (closed(x).revenue / closed(x).budget - 1) * 100, "%", 4], ["Against budget with the late contract in, in $K", (x) => closed(x).revenue + x.v.slip - closed(x).budget, "$K", 0.5]],
    write: "Two or three sentences for the board: how we did, and what the late contract does and doesn't explain.",
    looks: ["the result first|revenue|budget|above|below|over|under|short|beat", "timing isn't the same as lost|late|timing|next quarter|moved|lost", "how we'd know|check|signed|contract|see|next"],
    hint: "What happened, less what was promised. The sign matters more than the size.",
    ceo: "Say the figure, say the direction, and only then the reason. If you lead with the reason, they'll stop listening for the figure, and they'll be right.\n\nAs for the late contract: it may be perfectly true. It's also true of every quarter that ever was, because something's always late. Ask what came in early, too.",
    master: "I'd give the gap in dollars and as a percentage, and say whether that's above or below. Then: one contract was signed late, and it accounts for the sum that Sales gave us, which will show in this quarter and isn't extra. I've asked whether anything came in early as well, because that would count the other way.",
    views: { sales: "It was signed. It was only signed on the wrong side of a weekend." }, teach: ["Variance analysis", "Cut-off", "Expectations management"] });

  add("f-terms", "cash", { q: [2, 14], title: "A large customer wants sixty days", concepts: ["a-sale-is-not-cash", "who-needs-whom"],
    roll: (d) => ({ pick: d.int(0, 4), more: d.pick([30, 45, 60]), rate: d.pick([8, 9, 10]) }),
    brief: (x) => { const c = largest(x)[x.v.pick]; return `${c.name}, one of our largest customers, would like to pay ${x.v.more} days later than they do now. They pay us $${K(c.fee)} a month. Sales has more or less said yes.

It isn't a refusal to pay. But in the meantime somebody has to find the money, and that's us, at ${x.v.rate}% a year.`; },
    calc: [["What a year of their business is worth, in dollars", (x) => largest(x)[x.v.pick].fee * 12, "$", 0.5], ["How much more they'd owe us at any time, in dollars (call a month 30 days)", (x) => (largest(x)[x.v.pick].fee * x.v.more) / 30, "$", 1], ["What it costs us a year to carry that, in dollars", (x) => ((largest(x)[x.v.pick].fee * x.v.more) / 30) * (x.v.rate / 100), "$", 2]],
    pick: [["Agree, if we get something in return", 3, "A longer contract, or a year's notice. They've asked for something, so it's your turn."], ["Agree at once, because they're large and the cost is small", 1, "The cost is small. The next forty customers who hear about it aren't."], ["Refuse. Terms are terms", 0, "Over a cost like that, to a customer like this? You'd win the argument and lose the account."]],
    write: "Write to Sales. What may they offer, and what should they ask for?",
    looks: ["the real cost, which is small|cost|small|dollars|year|only", "something in return|return|exchange|longer|renew|commit|notice", "others will want it too|others|everyone|precedent|all|next"],
    hint: "They aren't paying less. They're borrowing from us. So how much, and at what price?",
    ceo: "Once you've put a price on it, it stops being a matter of principle. It's a modest favour, and a favour is something that you can trade.\n\nWhat I'd look at twice is why they want it. A large firm with a new purchasing policy is one thing. A firm that's suddenly short of cash is another, and then I'd want less time and not more.",
    master: "You may say yes. It costs us little in interest, though it's cash that we won't have for the other bills. In return, ask for a two-year renewal at the present price. Put it in their contract and not in an email, so that it doesn't turn into our terms for everybody. And please find out whether it's a new policy or a tight month.",
    views: { sales: "I said we'd \"see what we could do\". That isn't a promise. Not technically." }, teach: ["Accounts receivable", "Working capital", "Logrolling"] });

  add("f-person", "costs", { q: [2, 16], title: "What does one more person cost?", concepts: ["fixed-and-variable", "what-you-give-up"],
    roll: (d) => ({ role: d.pick(["support specialist", "engineer", "account executive", "product designer"]), pay: d.int(72, 138), on: d.pick([20, 22, 24, 26]), kit: d.int(5, 11) }),
    brief: (x) => `There's a request on my desk for one more ${x.v.role}, at $${x.v.pay}K a year. That's what it says on the form, and it isn't what it costs. Payroll taxes and benefits add ${x.v.on}%. A desk, a laptop and the software come to $${x.v.kit}K in the first year.

And then the sum that nobody does. Last quarter we kept ${x.pct(closed(x).margin, 1)} of each dollar of revenue after serving the customer. How much more do we have to sell to pay for this person?`,
    calc: [["What they cost in the first year, in $K", (x) => x.v.pay * (1 + x.v.on / 100) + x.v.kit, "$K", 1], ["The extra revenue that pays for it, at our gross margin, in $K", (x) => (x.v.pay * (1 + x.v.on / 100) + x.v.kit) / closed(x).margin, "$K", 2], ["How many more customers that is, if each pays our average for a whole year", (x) => ((x.v.pay * (1 + x.v.on / 100) + x.v.kit) * 1000) / closed(x).margin / (x.c.pays * 12), "customers", 4]],
    table: (x) => [["From our books", ""], ["What the average customer pays a month", `$${K(x.c.pays)}`], ["Customers now", K(x.c.customers)]],
    write: "What should somebody who asks for a new person have to show before we say yes?",
    looks: ["what gets better, in a number|number|measure|sell|save|tickets|revenue", "what they'd do without|without|instead|stop|other way|alternative", "the whole cost, every year|cost|year|benefit|salary|total"],
    hint: "Work up from the pay to the whole cost. Then ask how many dollars of sales leave that much behind.",
    ceo: "Pay is about three quarters of what a person costs. And as we only keep part of each dollar, the sales that pay for them are larger again. People are always startled by the last figure.\n\nI don't say no very often. I ask what we'd stop doing if the answer were no. If there's nothing, we've just found out what the job was worth.",
    master: "Three things on one page. The whole yearly cost and not the salary. What will be different in six months, in a figure that we already count, such as tickets closed or contracts signed. And what happens if we say no. If that last part is blank, we can wait a quarter.",
    views: { coo: "Without them, two people do three people's work, and then one of the two resigns. Put that in your sum." }, teach: ["Fixed and variable costs", "Gross margin", "Opportunity cost"] });

  add("f-tools", "costs", { q: [1, 14], title: "Software that nobody opens", concepts: ["sunk", "one-name"],
    roll: (d) => ({ rows: [["Video calls", d.int(14, 18), d.between(0.9, 0.98)], ["Design tool", d.int(40, 55), d.between(0.25, 0.4)], ["Sales database", d.int(70, 95), d.between(0.6, 0.75)], ["Project boards", d.int(10, 14), d.between(0.45, 0.6)]] }),
    brief: (x) => `We sell software by the seat. We also buy it that way, and we're as careless as any of our customers. Each of the ${x.c.heads} of us has a seat in all four of these, whether we use it or not.

What do the empty seats cost us in a year?`,
    table: (x) => [["Tool", "A seat, a month", "People who opened it last month"], ...x.v.rows.map(([name, fee, used]) => [name, `$${fee}`, String(Math.round(x.c.heads * used))])],
    calc: [["All seats in all four tools, for a year, in dollars", (x) => x.v.rows.reduce((s, [, fee]) => s + fee, 0) * x.c.heads * 12, "$", 1], ["The seats that nobody used, for a year, in dollars", (x) => x.v.rows.reduce((s, [, fee, used]) => s + fee * (x.c.heads - Math.round(x.c.heads * used)), 0) * 12, "$", 2]],
    pick: [["Cut the empty seats, and give each tool an owner", 3, "The second half is what stops it from growing back."], ["Cancel the least used tool altogether", 1, "Ask the people who do use it first. They may be the whole design team."], ["Leave it. We've already paid for the setting up, and it may be wanted again some day", 0, "What we've paid is gone. The seats are billed again on the first."]],
    write: "How did we get here, and what would keep us from being here again next year?",
    looks: ["nobody owned it|own|nobody|responsib|name", "it renews by itself|renew|automatic|every month|by itself", "look at it regularly|quarter|review|check|year|when someone"],
    hint: "One tool at a time: seats less people who opened it, times the price, times twelve.",
    ceo: "Nobody decided it. That's the point. Somebody ticked \"everybody\" on a busy day, and it has renewed itself ever since. Costs that nobody chose are the easiest to cut, as nobody will defend them.\n\nAnd while you're at it, think about our own customers. They've got empty seats with us. Somebody like you is counting them this minute.",
    master: "We gave everybody a seat on the first day because it was quicker than asking. Then it renewed itself, and no single person saw the bill. I'd put a name beside each tool, have them check the seats once a quarter, and make a seat something you ask for. Before we cancel any, I'd ask who'd miss it. Some tools are used by five people who can't work without them.",
    clues: [["IT Support", "Three of those seats belong to people who've left. I did send an email."]], teach: ["Operating expense", "Sunk cost", "Accountability"] });

  add("f-giveaway", "capital", { q: [3, 20], title: "Only ten percent off", concepts: ["price-moves-people", "fixed-and-variable"],
    roll: (d) => ({ off: d.pick([5, 10, 12, 15]), deals: d.int(8, 24) }),
    brief: (x) => `${x.n.sales} wants to close ${x.v.deals} new customers this quarter with ${x.v.off}% off. "It's only ${x.v.off} percent." Our average customer pays $${K(x.c.pays)} a month, and last quarter it cost us ${x.pct(1 - closed(x).margin, 1)} of the full price to serve one.

The discount doesn't make them any cheaper to serve. So what share of what we'd have kept are we giving away? And how many customers must we win at the lower price to end up where we'd have been?`,
    calc: [["What we keep from one customer a month at the full price, in dollars", (x) => x.c.pays * closed(x).margin, "$", 2], ["What we keep a month with the discount, in dollars", (x) => x.c.pays * (closed(x).margin - x.v.off / 100), "$", 2], ["Customers needed at the lower price to keep as much as from that many at the full one (round up)", (x) => Math.ceil((x.v.deals * closed(x).margin) / (closed(x).margin - x.v.off / 100) - 1e-9), "customers", 1]],
    write: "Would you allow it? Give Sales a rule that they could use without ringing you.",
    looks: ["the whole discount comes out of what we keep|keep|margin|profit|comes out", "how many more it has to win|more customers|extra|need|win|enough", "it lasts as long as they do|year|renew|first|expire|end|forever", "something in return|return|longer|prepay|annual|commit"],
    hint: "The cost of serving them stays where it was, in dollars. Take the discount off what's left.",
    ceo: "A discount comes off the top, and the costs don't move. So it's all taken from the part that we keep. It looks small next to the price, and a good deal larger next to the margin.\n\nAnd it stays. Hardly anybody has ever had the nerve to take one back. So give it for a year and say so, or give it for something: two years instead of one, or a year paid ahead.",
    master: "Only with a string attached. \"Up to this much off, for the first year alone, written on the order, and only for a customer who signs for two years or pays for one ahead. Beyond that, ask me.\" Without the string we'd need the extra customers that I've worked out, and nobody has shown me that the price is what's stopping them.",
    views: { sales: "You can't put a margin in the bank if you haven't got the customer." }, teach: ["Price elasticity", "Contribution margin", "Precedent"] });

  add("f-arr", "books", { q: [1, 18], title: "Two answers to one question", concepts: ["say-what-you-count"],
    brief: (x) => `How large are we? ${x.n.ceo} tells people one figure, and our accounts say another. Both are honest.

The first is this month's subscriptions, times twelve. The second is what we've earned over the last four quarters. Work out both.`,
    table: (x) => { const n = x.papers.closed; return [["$K", "Amount"], ["Subscriptions this month", K(x.c.mrr)], ...[n - 3, n - 2, n - 1, n].map((k, i) => [`Revenue, ${["four quarters ago", "three quarters ago", "two quarters ago", "last quarter"][i]}`, K(x.papers.quarter(k).revenue)])]; },
    calc: [["This month's subscriptions, for a year, in $K", (x) => x.c.mrr * 12, "$K", 0.5], ["Revenue over the last four quarters, in $K", (x) => [0, 1, 2, 3].reduce((s, k) => s + x.papers.quarter(x.papers.closed - k).revenue, 0), "$K", 0.5], ["The first less the second, in $K", (x) => x.c.mrr * 12 - [0, 1, 2, 3].reduce((s, k) => s + x.papers.quarter(x.papers.closed - k).revenue, 0), "$K", 2]],
    write: "Which would you give a bank, which an investor, and what must you say along with it?",
    looks: ["one looks back and one looks ahead|back|ahead|forward|past|future", "the first assumes that nobody leaves|assume|leave|stay|if", "name the one you're using|say|label|define|call|which"],
    hint: "One's a photograph of this month. The other's a diary of the year.",
    ceo: "A growing company prefers the first, because it counts today's customers as though they'd been here all year. The second is what really happened. When a company shrinks, they change places, and you'll notice that people change the one they quote.\n\nNeither is a lie until you leave off the label.",
    master: "The bank gets the last four quarters, because that's earned and audited. An investor wants both, as the gap shows how fast we're moving. With the first I'd always say: \"if every customer stays and pays the same\". If we ever stop quoting it the month that it looks poor, people should ask why.",
    teach: ["Recurring revenue", "Run rate", "Trailing twelve months"] });

  add("f-forty", "capital", { q: [5, 20], title: "Growing, or earning?", concepts: ["what-you-give-up", "say-what-you-count"],
    brief: (x) => { const q = closed(x); const was = x.papers.quarter(x.papers.closed - 4); return `Investors in our trade have a rule of thumb. Take how fast you've grown in a year, in percent. Add the cash that the business throws off as a share of revenue, in percent, or take it away if you're burning it. Forty or more, and they stop asking hard questions.

Last quarter we had revenue of $${K(q.revenue)}K, against $${K(was.revenue)}K in the same quarter a year before. Cash from operations was ${q.operations < 0 ? "−" : ""}$${K(Math.abs(q.operations))}K. Where are we?`; },
    calc: [["Growth over the year, in %", (x) => (closed(x).revenue / x.papers.quarter(x.papers.closed - 4).revenue - 1) * 100, "%", 3], ["Cash from operations as a share of revenue, in %", (x) => (closed(x).operations / closed(x).revenue) * 100, "%", 3], ["The two together", (x) => (closed(x).revenue / x.papers.quarter(x.papers.closed - 4).revenue - 1 + closed(x).operations / closed(x).revenue) * 100, "number", 3]],
    write: "If you could move only one of the two in the next year, which would it be for us, and what would we give up for it?",
    looks: ["one is bought with the other|trade|cost|give up|spend|slower|instead", "how much cash we've got|cash|runway|bank|months", "a choice, made|i'd|i would|choose|prefer"],
    hint: "One percentage and then another. Mind the minus signs, as there may well be one.",
    ceo: "It's a rule of thumb, so don't take it to church. What's good about it is that it lets you be one thing or the other. Fast and hungry is fine. Slow and rich is fine. Slow and hungry is what ends up in the newspapers.\n\nWhich to choose depends on the bank account. Growth is the better buy while you can pay for it and customers stay.",
    master: "It turns on our cash. While we've well over a year of it and customers are staying, I'd take growth, and accept burning a little more for it. If either of those weren't so, I'd take the cash, by being slower to hire in Sales. What I wouldn't do is try both at once, because then nobody would know what to say no to.",
    teach: ["Rule of 40", "Free cash flow", "Sales efficiency"] });

  add("f-where", "costs", { q: [1, 10], title: "Where does a dollar go?", concepts: ["why-it-differs", "what-you-give-up"],
    brief: "We're putting a picture in the staff kitchen: one dollar from a customer, and where it goes. It's to be true, so there may be more than a dollar's worth of slices.\n\nWork it out from last quarter. Then tell me which slice you'd look at first.",
    table: (x) => { const q = closed(x); return [["Last quarter", "$K"], ["Revenue", K(q.revenue)], ["Serving customers", K(q.service)], ["Sales and marketing", K(q.selling)], ["Research and development", K(q.research)], ["Administration", K(q.admin)]]; },
    calc: [["Sales and marketing, out of each dollar of revenue, in cents", (x) => (closed(x).selling / closed(x).revenue) * 100, "cents", 1.5], ["Research and development, in cents", (x) => (closed(x).research / closed(x).revenue) * 100, "cents", 1.5], ["All four together, in cents", (x) => (costs(closed(x)) / closed(x).revenue) * 100, "cents", 1.5]],
    write: "Which slice would you look at first, and what would you want to know before you touched it?",
    looks: ["large isn't the same as wasteful|large|biggest|waste|not", "what it brings in|brings|return|customers|growth|get for", "compare with before, or with others|before|last year|other companies|trend|compare"],
    hint: "Divide each by revenue. If the four add up to more than a hundred, you haven't made a mistake.",
    ceo: "Putting everything over revenue lets you compare a small company with a large one, and this year with last. In our trade, selling is usually the largest slice, and that by itself proves nothing.\n\nI'd ask what a slice brings back, and how fast. Some of them pay this month, and some pay in three years. Those are the ones that get cut by people who won't be here in three years.",
    master: "Sales and marketing, because it's the largest, and because it's the one where you can ask what came back. I'd want to know how many customers it won, what they pay, and how long they stay. Before touching it I'd look at the same slice a year ago. If it's shrinking while we grow, it's working, and I'd leave it alone.",
    views: { sales: "You don't starve the horse because it eats the most.", coo: "Put mine at the bottom of the picture. People look at the top." }, teach: ["Common-size analysis", "Operating expense"] });

  add("f-five", "cash", { q: [1, 18], title: "If the largest one left", concepts: ["one-leg", "odds-and-stakes"],
    roll: (d) => ({ chance: d.pick([5, 10, 15, 20]) }),
    brief: (x) => `The bank asks for it every year, and we ought to ask ourselves. Here are our five largest customers, with what they pay us each month. Subscriptions as a whole are $${K(x.c.mrr)}K a month.

How much do we lean on them? And suppose there's a ${x.v.chance}% chance that the largest leaves within a year.`,
    table: (x) => [["Customer", "A month"], ...largest(x).map((c) => [c.name, `$${K(c.fee)}`])],
    calc: [["The five together, as a share of our subscriptions, in %", (x) => (largest(x).reduce((s, c) => s + c.fee, 0) / (x.c.mrr * 1000)) * 100, "%", 3], ["What we'd lose in a year if the largest left, in dollars", (x) => largest(x)[0].fee * 12, "$", 0.5], ["That, weighed by its chance, in dollars", (x) => (largest(x)[0].fee * 12 * x.v.chance) / 100, "$", 0.5]],
    pick: [["Look after them, and win more of the middling ones", 3, "You lower the share by adding to the rest, and not by annoying the top."], ["Give the largest a better price now, before anybody has to ask for one", 0, "You'd pay them for a threat that they haven't made."], ["Insure against it, if anybody will sell us that", 1, "Credit insurance covers a customer who can't pay. Nobody insures you against one who'd rather not."]],
    write: "Tell the bank how dependent we are, and what we do about it.",
    looks: ["the share, as a number|percent|%|share", "contracts, and when they end|contract|renew|end|notice", "somebody looks after each|look after|visit|manager|talk|relationship"],
    hint: "Mind the units. Their fees are in dollars, and the total is in thousands.",
    ceo: "Averaged over all the years it might happen, it looks like a modest sum. But it won't happen as an average. It'll happen on a Tuesday, all of it.\n\nThat's the trouble with leaning on a few: the expected loss is small, and the real one isn't. So know when each contract ends, and know somebody there besides the person who signs.",
    master: "I'd give the share of the five, and say whether any single one could hurt us. Then what protects us: when the largest contracts end, that they don't all end in the same month, and that each has somebody here who talks to them monthly. And I'd say that we're adding smaller customers faster than large ones, but only if it's true.",
    clues: [["Customer Success Lead", "I know which of those five has a new boss who used to work for a competitor of ours. You might want to ask me."]], teach: ["Customer concentration", "Expected value", "Key account management"] });

  add("f-desk", "capital", { q: [4, 20], title: "A machine that answers the easy ones", concepts: ["a-dollar-later", "mend-the-cause"],
    roll: (d) => ({ many: d.int(7, 16) * 100, share: d.pick([20, 25, 30, 35]), each: d.int(6, 11), price: d.int(28, 70) * 1000, yearly: d.int(5, 11) * 1000 }),
    brief: (x) => `${x.n.coo} wants to buy a system that answers our customers' simplest questions by itself. We get about ${K(x.v.many)} questions a month, and each costs us $${x.v.each} in somebody's time. The seller says it'll deal with ${x.v.share}% of them. It costs $${K(x.v.price)} to set up, and then $${K(x.v.yearly)} a year.

When do we get our money back? Then assume that the seller's an optimist, and that it's only half as clever as they say.`,
    calc: [["What it saves in a year, after its yearly fee, in dollars", (x) => x.v.many * 12 * (x.v.share / 100) * x.v.each - x.v.yearly, "$", 1], ["Months until it has paid for the setting up", (x) => x.v.price / ((x.v.many * 12 * (x.v.share / 100) * x.v.each - x.v.yearly) / 12), "months", 3], ["What it saves in a year, after the fee, if it deals with half as many, in dollars", (x) => x.v.many * 12 * (x.v.share / 200) * x.v.each - x.v.yearly, "$", 1]],
    write: "The saving is somebody's time. When does that turn into money, and when doesn't it?",
    looks: ["only if we hire fewer, or the time is used|hire|fewer|use|time|other work", "the same people are still paid|still|paid|salary|same", "why are they asking at all|why|cause|fix|product|confus"],
    hint: "Questions a year, times the share, times the cost of each. The fee comes off before you divide.",
    ceo: "Time isn't money until somebody does something with it. If Support is as large as before and has longer lunches, we've bought a machine and saved nothing. If we'd have had to hire two people next year and now needn't, it's real.\n\nAnd ask why a third of our customers ring about the same few things. It may be cheaper to mend the page that confuses them.",
    master: "It's money if we're growing, and can put off the next person we'd have hired. It isn't if everybody stays and the questions simply get fewer. So I'd ask the COO which hire we'd cancel. I'd also want the list of those easy questions. If five of them make up most of it, we could fix those five first and then see what's left for the machine.",
    views: { coo: "The team's drowning. I'm not trying to save money, I'm trying to save the team." }, teach: ["Payback period", "Automation", "Root cause analysis"] });

  add("f-auditors", "books", { q: [3, 20], title: "The auditors have questions", concepts: ["big-enough-to-matter", "two-pairs-of-hands"],
    roll: (d) => ({ rate: d.pick([0.5, 1]) }),
    brief: (x) => `The auditors are coming, and they never look at everything. They choose a size, and whatever's below it they mostly let go. As a start they often take ${x.v.rate}% of a year's revenue. At last quarter's pace, what would that be for us?

Then here are six things that we know about. Mark those that we ought to tell them, whatever their size.`,
    calc: [["A year's revenue at last quarter's pace, in $K", (x) => closed(x).revenue * 4, "$K", 0.5], ["The size from which they'd look, in $K", (x) => (closed(x).revenue * 4 * x.v.rate) / 100, "$K", 1]],
    spot: { ask: "Mark what we should tell them, however small.", rows: [["Stationery booked under travel, $300", 0, "Put it right, and leave them in peace."], ["A $2,000 payment to a firm that belongs to a director's brother", 1, "Small, and it matters who it was. They'll ask whether there are others."], ["A $900 expense claim that turned out to have been forged", 1, "Fraud is never too small to mention. It tells them about our locks."], ["An invoice for cleaning, entered a day late", 0, "It's in the right month. Nobody needs to know."], ["A letter from a lawyer who says that we've copied somebody's product", 1, "It's nothing in the books yet. It could be the largest thing in them next year."], ["A rounding difference of $4 between two reports", 0, "They've got one of their own, I promise."]] },
    write: "Why not simply tell them nothing that's below their limit?",
    looks: ["the kind can matter more than the size|kind|who|fraud|matter|nature", "small things add up, or point to others|add up|more|others|pattern|sign", "they have to be able to trust us|trust|honest|hide|find out|believe"],
    hint: "For the list, forget the dollars. Ask who did it, and what it might lead to.",
    ceo: "Size is the first question, and never the only one. A forged claim for $900 says more about us than an honest slip of $9,000. The same goes for anything that involves a director, a law or a lie.\n\nAnd auditors are people. If they find one thing that you knew about and didn't mention, they'll go through everything else twice. At their hourly rate.",
    master: "Because a limit on size is for mistakes, and some of these aren't mistakes. A payment to a director's family or a forged receipt tells them something about how we run the place, whatever it came to. And if they find it by themselves, they'll wonder what else we left out. I'd rather tell them on the first morning, with the paper in my hand.",
    clues: [["Legal Counsel", "That letter's on my desk. I think that it's nonsense. I'd still tell them."]], teach: ["Materiality", "Audit", "Contingent liability"] });

  add("f-card-fees", "cash", { q: [2, 18], title: "The price of being paid", concepts: ["what-you-give-up", "price-moves-people"],
    roll: (d) => ({ share: d.pick([30, 40, 50, 60]), fee: d.pick([2.6, 2.8, 2.9, 3.1]), flat: d.pick([0.3, 0.4, 0.5]), move: d.pick([25, 40, 50]) }),
    brief: (x) => `${x.v.share}% of our revenue is paid by credit card, and the card company keeps ${x.v.fee}% of it. A bank transfer costs us ${x.v.flat}%. Nobody ever chose this. It's just how the sign-up page was made.

On a year of revenue at last quarter's pace ($${K(closed(x).revenue)}K for the quarter), what do the cards cost us? And what if ${x.v.move}% of that card money came by transfer?`,
    calc: [["What the card company keeps in a year, in $K", (x) => (closed(x).revenue * 4 * x.v.share * x.v.fee) / 10000, "$K", 2], ["What we'd save in a year by moving that much of it, in $K", (x) => (closed(x).revenue * 4 * (x.v.share / 100) * (x.v.move / 100) * (x.v.fee - x.v.flat)) / 100, "$K", 3]],
    pick: [["Ask only the larger customers to pay by transfer", 3, "That's where the money is, and they've a department that likes transfers."], ["Stop taking cards", 0, "And find out how many people were only here because it was easy."], ["Add the fee to the bill of everybody who pays by card", 1, "It's allowed in many places, though not in all. It's also the sort of thing that people remember."]],
    write: "What might we lose by making it harder to pay us?",
    looks: ["some would leave or not sign up|leave|sign|lose|give up|abandon", "cards pay at once, by themselves|at once|automatic|on time|late|itself", "the saving against one customer|worth|one customer|saving|compare"],
    hint: "Revenue, then the part that's on cards, then the fee. For the second, only the difference between the two fees is saved.",
    ceo: "Fees are annoying because you can see them. What you can't see is the customer who stopped at the payment page. And a card pays on the first of the month without being asked, and our transfers come when somebody remembers.\n\nSo go where a few conversations move most of the money, and leave the small ones to their plastic.",
    master: "We'd lose some sign-ups, and we'd swap a payment that happens by itself for one that waits for somebody's signature. For a small customer, that isn't worth the fee. For our fifty largest it is, and most of them would rather have an invoice anyway. I'd ask those, and I'd count late payments before and after.",
    clues: [["Accountant", "The card ones always arrive. It's the transfers that I have to ring about."]], teach: ["Transaction costs", "Penny wise, pound foolish", "Marginal benefit"] });
}
