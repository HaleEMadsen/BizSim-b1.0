// The general library, part seven: two departments, two numbers, and usually both of them
// right by their own lights. Finding out why is the job. `clues` name whoever knows how a
// figure is really put together; they have to be asked. In one of these somebody is simply
// wrong, so "they're both right" isn't always the answer either.
{
  const LIBRARY = (globalThis.LIBRARY = globalThis.LIBRARY || []);
  const add = (id, area, rest) => LIBRARY.push({ id, area, size: 2, dispute: true, fit: () => 3, ...rest });
  const last = (x) => x.papers.closed;
  const at = (x, n = last(x)) => x.papers.quarter(n);
  const months = (x) => [2, 1, 0].map((back) => x.papers.ledger.month(last(x) * 3 - back));
  const over = (x, get) => months(x).reduce((sum, m) => sum + get(m), 0);
  const usd = (v) => `$${Math.round(v).toLocaleString("en-US")}`;
  const pc = (v, places = 1) => `${v.toFixed(places)}%`;
  const who = (x, dept, or) => x.n[dept] || or;

  const won = (x) => over(x, (m) => m.customers.won);
  const left = (x) => over(x, (m) => m.customers.lost);
  add("signed-or-kept", "market", { q: [2, 20], papers: ["customers"], title: "Two counts of the same customers",
    brief: (x) => `${who(x, "sales", "Sales")} told me that we added ${won(x)} customers in ${at(x).label}. ${who(x, "cfo", "Finance")} told me ${won(x) - left(x)}, ten minutes later, in the same corridor. Neither of them blinked. Find out what each of them is counting, and tell me which one I should say to the board.`,
    calc: [["Customers who left us that quarter", left, "", 1], ["For every 10 customers signed, how many left", (x) => (left(x) / won(x)) * 10, "", 4]],
    pick: [["Say both, and say what each one counts", 3, "It takes one more breath, and nobody can catch you out."], ["Say the Sales figure, since those customers really did sign", 1, "They did. Others really did leave."], ["Say the Finance figure and leave it there", 2, "Honest, but it hides whether we've a selling problem or a keeping problem."]],
    looks: ["one counts those who joined and the other takes off those who left|left|leav|churn|net|gross", "each is right for its own purpose|both|each|purpose|measure|define|count", "what the gap tells us|leak|keep|retention|bucket|cost|replace", "agree on one definition|agree|definition|same|always|label"],
    clues: [["Sales Manager", "We count signatures. If somebody leaves the same week, that's a Customer Success matter. We don't take it off ours, and we never have."], ["Customer Success Lead", "Nobody ever asks me for the leavers. They're in the customer workbook, under Revenue by month, in the last column but one. I put them there so that somebody would look."]],
    views: { sales: "I said how many we signed. If people want to know how many walked out, they can ask whoever was meant to be looking after them.", cfo: "I count who is still paying at the end of the quarter. A customer who's gone isn't a customer." },
    ceo: (x) => `Sales counts who came in. Finance counts who's still here. ${won(x)} joined and ${left(x)} left, so both of them told me the truth, and I still nearly said something misleading. I'd give the board both figures in one sentence. The gap is the interesting part: it's how hard we have to run to stand still. When two honest people give you two numbers, ask what each of them does when nobody's looking at the definition.`,
    teach: ["Churn", "Single source of truth", "Customer retention"] });

  const runRate = (x) => x.papers.ledger.month(last(x) * 3).mrr * 12;
  const trailing = (x) => [0, 1, 2, 3].reduce((sum, k) => sum + at(x, last(x) - k).revenue, 0);
  add("how-big-are-we", "finance", { q: [2, 20], papers: ["finance", "customers"], title: "How big are we, exactly?",
    brief: (x) => `A journalist asked how much we make in a year. ${who(x, "sales", "Sales")} said ${x.$(runRate(x))}. ${who(x, "cfo", "Finance")} said ${x.$(trailing(x))}. They were on the same call. I laughed it off, which works once. Take ${at(x).label} as the end point, and show me where each of them got it.`,
    calc: [["The last month's recurring revenue, times twelve", runRate, "$K", 1], ["The last four quarters' revenue, added up", trailing, "$K", 1]],
    pick: [["Quote what we've earned, and give the other as where we're heading", 3, "One is a fact and the other's a direction. Label them so."], ["Quote the bigger one: everybody in our trade does it", 1, "They do. Then somebody asks for the accounts."], ["Split the difference between the two of them, and call it a rough estimate", 0, "Now we have a number that nobody can explain."]],
    looks: ["one looks back and the other forward|past|back|forward|future|annuali|run.?rate|trailing", "what the forward one assumes|assum|if|stay|nobody leaves|continue|same", "who is asking|journalist|press|investor|bank|audience|public", "say which one it is|label|say which|define|call it"],
    clues: [["Growth Specialist", "The big one is last month times twelve. It's what we'd make in a year if nobody joined and nobody left. Nobody has ever had a year like that."], ["Controller", "Ours is four closed quarters, added up. It's dull, and it has been audited."]],
    views: { sales: "Mine's what we are today. Theirs is what we were, on average, some time last winter.", cfo: "Mine has already happened. I find that a great comfort." },
    ceo: (x) => `The larger is one month multiplied by twelve. The smaller is a year that really took place. ${runRate(x) > trailing(x) ? "We're growing, so the first will always be bigger, and the faster we grow the wider the gap." : "Just now the first is the smaller of the two, and that tells you which way we're going."} A run rate is a promise dressed as a fact. It's fair to use, so long as you say what it is. With a journalist I'd use the figure that's in the accounts.`,
    teach: ["Recurring revenue", "Trailing twelve months", "Revenue recognition"] });

  const lostShare = (x) => (over(x, (m) => m.lost) / months(x)[0].was) * 100;
  const netShare = (x) => ((over(x, (m) => m.expanded) - over(x, (m) => m.lost)) / months(x)[0].was) * 100;
  add("leaving-or-growing", "market", { q: [2, 20], papers: ["customers"], title: "They're leaving. No, they're growing",
    brief: (x) => `${who(x, "coo", "Operations")} says that customers worth ${pc(lostShare(x))} of our revenue slipped away in ${at(x).label}. ${who(x, "sales", "Sales")} says that the customers we already had were worth ${netShare(x) >= 0 ? `${pc(netShare(x))} more` : `${pc(-netShare(x))} less`} by the end of it. The same customers, the same three months. Before I shout at somebody, tell me whom.`,
    calc: [["Revenue lost over the quarter, in thousands", (x) => over(x, (m) => m.lost), "$K", 1], ["Extra bought by existing customers over the quarter, in thousands", (x) => over(x, (m) => m.expanded), "$K", 1]],
    pick: [["Nobody, but follow both figures from now on", 3, "One tells you about the leak and the other about the tap."], ["Sales, for hiding the losses behind customers who bought more", 1, "They answered a different question. Rather a flattering one."], ["Operations, for being gloomy", 0, "The people who bring you bad news early are the cheapest you employ."]],
    looks: ["sales takes what others bought into account|bought more|expan|upsell|net|offset|include", "growth can hide a leak|hide|mask|cover|leak|behind", "a few large ones may be doing the growing|few|large|concentrat|some|big", "watch both|both|separate|side by side|track"],
    clues: [["Customer Success Lead", "I report what went out of the door. What the others bought isn't my number, though we usually talked them into it."], ["Account Executive", "The figure we show has the upgrades in it. Take them out, and it's a much shorter slide."]],
    views: { sales: "If ten leave and ninety double, I call that a good quarter.", coo: "And next quarter, when there's nobody left to double?" },
    ceo: (x) => `Lost: ${x.$(over(x, (m) => m.lost))}. Bought more: ${x.$(over(x, (m) => m.expanded))}. One of them quoted the first line and the other quoted the two together. I wouldn't shout. But I'd never look at the combined figure alone, because a bath with the tap running looks full whether or not there's a hole in it. The day the upgrades stop, you find out how large the hole was.`,
    teach: ["Net revenue retention", "Churn", "Upselling"] });

  const quick = (x) => ((at(x).revenue / at(x, last(x) - 1).revenue) ** 4 - 1) * 100;
  const slow = (x) => (at(x).revenue / at(x, last(x) - 4).revenue - 1) * 100;
  add("two-speeds", "finance", { q: [2, 20], papers: ["finance"], title: "Growing at two speeds",
    brief: (x) => `The slide from ${who(x, "sales", "Sales")} says that we grew at a yearly rate of ${pc(quick(x))} in ${at(x).label}. ${who(x, "cfo", "Finance")}'s report says ${pc(slow(x))}. It's one company, and I'd like it to have one speed. Work out how each of them did it.`,
    calc: [["Growth on the quarter before, as a percentage", (x) => (at(x).revenue / at(x, last(x) - 1).revenue - 1) * 100, "%", 3], ["Growth on the same quarter a year before", slow, "%", 3]],
    pick: [["Use the year-on-year figure, and mention the latest quarter beside it", 3, "The first is steady and the second is news."], ["Use whichever is higher in any given quarter, as long as each one is true", 0, "That's how you end up with a different ruler every time."], ["Use the quarterly one: it's the most recent", 1, "It's also the one most easily bent by a good week in March."]],
    looks: ["one takes a single quarter and stretches it|quarter|times four|annuali|compound|multipl|stretch", "seasons distort it|season|december|time of year|same quarter", "one odd quarter is magnified|magnif|exaggerat|noise|one.?off|blip|swing", "keep to one method|same|consistent|always|stick|every"],
    clues: [["Marketing Lead", "I made the slide. It's the last quarter's growth, as if we did the same four times running. Everybody's slide does that when the last quarter was good."], ["Financial Planning Analyst", "We go back to the same quarter last year. It's slower to notice things, and it's very hard to fool."]],
    views: { sales: "Mine shows how fast we're going now. Theirs is the average speed since the motorway.", cfo: "Stretch one quarter into a year and you stretch its accidents too." },
    ceo: (x) => `Sales took one quarter's growth and compounded it four times. Finance compared with a year ago. Both are proper sums. ${Math.abs(quick(x) - slow(x)) < 4 ? "They're close this time, and that's luck." : "They're far apart, and that alone tells you that the latest quarter wasn't like the ones before it."} I use the year-on-year figure, always, including when I don't care for it. A yardstick is only worth having if you don't change it on the bad days.`,
    teach: ["Compound growth", "Seasonality", "Volatility"] });

  add("profit-or-cash", "finance", { q: [2, 20], papers: ["finance"], title: "Did we make money or not?",
    brief: (x) => `${who(x, "cfo", "Finance")} says that ${at(x).label} ended with a net result of ${x.$(at(x).net)}. ${who(x, "coo", "Operations")} says that running the business ${at(x).operations >= 0 ? "brought in" : "used up"} ${x.$(Math.abs(at(x).operations))} of cash. I've got one bank account. Which of them has been looking at it, and what's in between?`,
    calc: [["The gap between the two, in thousands", (x) => Math.abs(at(x).operations - at(x).net), "$K", 1], ["How much of our pay that quarter was in shares, not cash", (x) => at(x).shareBased, "$K", 2]],
    pick: [["Report the two together, with the gap explained", 3, "The gap is where the story is."], ["Lead with whichever one looks healthier", 0, "The other one's three pages further on. Somebody will turn them."], ["Only cash matters, so drop the other", 1, "Cash can look splendid right up to the day that the customers who paid in advance want the thing they paid for."]],
    looks: ["some costs never touch the bank|shares|stock|depreciation|non.?cash|not cash", "customers who pay up front|advance|up front|deferred|prepa|early", "timing|timing|when|later|paid|owed|receivable", "neither is wrong|both|neither|different question|measure"],
    clues: [["Accountant", "Start with the net result. Put back whatever we counted as a cost and never paid for: shares and wear and tear. Then add what customers paid us early. You'll be nearly there."], ["Billing & Payroll Specialist", "Some of the pay is in shares. It's a cost on paper, and nothing leaves the bank. People do ask me to try and spend it."]],
    views: { cfo: "Mine tells you whether the business makes sense. The bank balance tells you whether we'll be here to find out.", coo: "I look at what's in the account. I've never paid a supplier with a net result." },
    ceo: (x) => `The COO has been looking at the bank, and the CFO at whether the thing pays. There's ${x.$(Math.abs(at(x).operations - at(x).net))} between them. A good part of it is pay in shares, ${x.$(at(x).shareBased)}: a real cost to our owners, and no cost to our bank. The rest is wear on equipment, which was paid for long ago, and customers paying before or after we've done the work. A company can die of either. Lack of profit is slow. Lack of cash is Friday.`,
    teach: ["Cash flow statement", "Stock-based compensation", "Accrual accounting"] });

  const adCost = (x) => (at(x).advertising * 1000) / won(x);
  const fullCost = (x) => (at(x).selling * 1000) / won(x);
  add("cheap-customers", "market", { q: [2, 20], fit: (c) => (c.n > 1 ? 3 : 0), papers: ["finance", "customers"], title: "The very cheap customers",
    brief: (x) => `Marketing says that a new customer cost us ${usd(adCost(x))} in ${at(x).label}. ${who(x, "cfo", "Finance")} says ${usd(fullCost(x))}. If the first is right, I should double their budget tonight. If the second is, I should sit down. Which is it?`,
    calc: [["New customers signed that quarter", won, "", 1], ["Finance's figure divided by Marketing's", (x) => fullCost(x) / adCost(x), "x", 4]],
    pick: [["Decide on Finance's figure, and use Marketing's to compare one advert with another", 3, "Each is good at one job. Neither is good at the other's."], ["Double the advertising: at that price it's a bargain", 0, "You'd be doubling the salaries as well. They only forgot to mention them."], ["Tell Marketing to stop producing figures, since they obviously can't be trusted with one", 0, "They'll go on producing them. They'll just stop showing you."]],
    looks: ["marketing counts only the adverts|advert|only|media|spend|salar|commission", "the full cost includes people|salar|commission|people|staff|whole|full", "which decision each suits|decid|decision|compare|channel|budget", "the next customer may cost more|next|marginal|more|diminish|extra"],
    clues: [["Growth Specialist", "Ours is what we pay for the adverts, divided by who signed. It hasn't got my salary in it. Or anybody's. It does say so, in the small print. In grey."], ["Controller", "We take the whole of sales and marketing: pay, commission, travel, the lot. It isn't kind, but it's what leaves the building."]],
    views: { sales: "Adverts alone don't sign anybody. I'd be out of a job.", cfo: "If you leave out the people, everything's cheap." },
    ceo: (x) => `Marketing divided the advertising by the customers. Finance divided everything we spend on selling by the same customers. Hence ${usd(adCost(x))} and ${usd(fullCost(x))}. For "is this business worth growing?" only the full figure will do. For "is this advert better than that one?" Marketing's is the handier. Most quarrels over numbers are really quarrels over which question was asked, and the person who asks "a cost including what?" usually ends them.`,
    teach: ["Customer acquisition cost", "Unit economics", "Marginal cost"] });

  const bigs = (x) => x.papers.customers();
  const bigMean = (x) => bigs(x).reduce((sum, c) => sum + c.fee, 0) / bigs(x).length;
  const allMean = (x) => (x.papers.ledger.revenueIn(x.papers.month) * 1000) / x.c.customers;
  add("average-customer", "market", { q: [2, 20], papers: ["customers"], title: "Meet the average customer",
    brief: (x) => `We're setting next year's prices. Sales tells me that our average customer pays ${usd(bigMean(x))} a month. Finance says ${usd(allMean(x))}. I'd like to meet one of these people. Which average do we price for?`,
    calc: [["How many customers are in Sales' list of larger ones", (x) => bigs(x).length, "", 0], ["How many customers aren't in it", (x) => x.c.customers - bigs(x).length, "", 1]],
    pick: [["Neither: look at the large and the small as two groups", 3, "There is no average customer. There are two crowds, and a space between them."], ["Finance's, because it counts every customer we've got", 2, "Complete, and it still describes nobody."], ["Sales', because those are the ones who matter", 1, "They matter most until you look at how many of the others there are."]],
    looks: ["sales only averages the large ones|large|larger|biggest|list|only|90", "an average can describe nobody|average|nobody|typical|median|middle", "two groups|two|group|segment|small|separate", "what it does to the price|price|plan|tier|afford|lose"],
    clues: [["Account Executive", "It's the average of the ones we look after. The small ones pay by card, and I've never met one. I assume that they exist."], ["Billing & Payroll Specialist", "I divide the month's money by every customer we've got. Most of them pay a good deal less than that. A few pay a very great deal more."]],
    views: { sales: "My customers are the ones who ring me. They're the real ones.", cfo: "All of them are real. I've seen the invoices." },
    ceo: (x) => `Sales averaged the ${bigs(x).length} on its own list. Finance averaged everyone. Neither figure is a person you could have lunch with. If we'd priced for the larger average, we'd have frightened off the many. If we'd priced for the smaller, we'd have given the few a present. When somebody gives you an average, ask to see the spread. It's the most useful rude question in business.`,
    teach: ["Flaw of averages", "Market segmentation", "Price tiering"] });

  add("nearly-signed", "market", { q: [3, 20], size: 1, critical: 2, papers: ["customers"], title: "Signed, very nearly",
    roll: (d) => ({ extra: d.int(2, 4), worth: d.int(4, 9) }),
    brief: (x) => `I'm announcing the quarter tomorrow. ${who(x, "sales", "Sales")}'s note says that we signed ${won(x) + x.v.extra} new customers in ${at(x).label}. The customer workbook says ${won(x)}. Sales says that the workbook "hasn't caught up". The quarter's been closed for weeks. What do I announce?`,
    calc: [["How many customers are in dispute", (x) => x.v.extra, "", 0]],
    pick: [["The workbook's figure, and ask to see the missing contracts", 3, "No paper, no customer. It's an old rule and a kind one."], ["The Sales figure, since they're closest to it", 0, "Closest to it is exactly where hope does the counting."], ["The two figures side by side, as both departments surely have their reasons", 1, "Usually wise. Here one of them is a count and the other is a wish."]],
    looks: ["a contract has to be signed|contract|signed|signature|paper|verbal|proof", "the harm of announcing it|announce|public|retract|trust|credib|mislead", "why sales might stretch it|bonus|commission|target|quota|pressure|incentive", "check before accusing|ask|check|see|show|before"],
    clues: [["Sales Manager", (x) => `All right. ${x.v.extra} of them have said yes on the telephone. One has a purchase order stuck with a cousin. They're as good as signed. I was told to put them in.`], ["Legal Counsel", (x) => `I countersign every contract. I've seen ${won(x)}. If there were more, they'd be on my desk, and my desk is very tidy.`]],
    views: { sales: "They've agreed. It's only the signature that's missing.", cfo: "I can't bill an intention.", hr: "If we announce it and it isn't so, the word that lawyers use is a long one." },
    ceo: (x) => `${won(x)}. This time they aren't both right. ${x.v.extra} customers have said yes to somebody and signed nothing, and a deal that isn't signed is a conversation. I wouldn't call anyone a liar. Sales believed it, and they'd a bonus that helped them to believe it. But I'd ask for the contracts, kindly and in writing. You were probably expecting another tale of two definitions. Look at the evidence each time, not at the pattern.`,
    teach: ["Booking", "Incentive design", "Misrepresentation"] });

  add("how-many-of-us", "people", { q: [2, 20], size: 1, title: "How many of us are there?",
    roll: (d) => ({ temps: d.int(3, 6), soon: d.int(1, 3), away: d.int(1, 2) }),
    table: (x) => [["People & Legal's list", "People"], ["On the payroll and at work", String(x.c.heads - x.v.away)], ["On the payroll, on long leave", String(x.v.away)], ["Contractors", String(x.v.temps)], ["Signed, not started yet", String(x.v.soon)], ["Total", String(x.c.heads + x.v.temps + x.v.soon)]],
    brief: (x) => `An insurer wants to know how many people work here. ${who(x, "hr", "People & Legal")} says ${x.c.heads + x.v.temps + x.v.soon}. ${who(x, "cfo", "Finance")} says ${x.c.heads}. I counted chairs, and got a third number. Below is the longer list. Explain the difference, and tell me what to write on the form.`,
    calc: [["People on their list who aren't on our payroll", (x) => x.v.temps + x.v.soon, "people", 0]],
    pick: [["Ask the insurer which people they mean, then answer that", 3, "It's their form. The word 'work' is doing a great deal on it."], ["Write the longer figure, to be on the safe side", 1, "We'd be paying to insure people who haven't started."], ["Write the payroll figure, because it's the only one that has been checked by auditors", 2, "Defensible. If a contractor falls down the stairs, you'll wish that you'd asked."]],
    looks: ["contractors aren't employees|contract|temp|not employ|payroll", "people who haven't started|start|signed|join|yet", "why the asker wants to know|insur|why|purpose|cover|mean", "one agreed count|agree|definition|same|single|list"],
    clues: [["HR Lead", "Ours is everyone with a badge, or about to have one. I order the badges, so I count by badges."], ["Billing & Payroll Specialist", "I count who gets paid on the 25th. Contractors send an invoice. That's somebody else's drawer."]],
    views: { hr: "I count everyone I'd have to telephone if the building burned down.", cfo: "I count everyone we pay. It's a shorter list, and it costs more." },
    ceo: (x) => `${x.v.temps} contractors and ${x.v.soon} who haven't started yet: that's the whole mystery. HR counts who needs a badge, and Finance who needs a salary. For the insurer it depends on whether contractors are covered, so I'd ring and ask. It took one telephone call, and it's the sort of thing that companies argue about for a month. Before you settle which number's right, find out what it's for.`,
    teach: ["Independent contractor", "Payroll", "Single source of truth"] });

  const share = (hours) => 100 - (hours / 2160) * 100;
  add("were-we-up", "operations", { q: [2, 20], size: 1, title: "Were we up or down?",
    roll: (d) => ({ planned: d.int(6, 14), broken: d.int(1, 3) }),
    brief: (x) => `Engineering's screen says that we were available ${pc(share(x.v.broken), 2)} of last quarter. Customer Success says that customers got ${pc(share(x.v.broken + x.v.planned), 2)}. A big customer is owed money back if it was under 99.80%. There are 2,160 hours in a quarter. How long were we really down, and do we owe them?`,
    calc: [["Hours down, by Engineering's figure", (x) => x.v.broken, "", 6], ["Hours down, as customers saw it", (x) => x.v.broken + x.v.planned, "", 6]],
    pick: [["Read what the contract says about planned work, then decide", 3, "The contract has a definition. It's the only one that costs money."], ["Pay them: they couldn't use it, whatever we call it", 2, "Generous, and good manners. Know that it's a gift before you give it."], ["Don't pay: our own screen says that we passed, and it's our screen that counts", 0, "It's their business that stopped. They have a screen as well."]],
    looks: ["planned maintenance was left out|planned|maintenance|scheduled|left out|exclud", "the customer doesn't care why|customer|care|matter|experience|couldn't", "the contract decides|contract|agreement|sla|terms|clause", "tell them before they ask|tell|warn|notice|before|honest"],
    clues: [["Engineering Lead", (x) => `We were working on it for ${x.v.planned} of those hours. We'd announced it. In a place that customers don't read, now that I think of it.`], ["Support Representative", "They ring up and say it's down. I've never had one ask me whether it was down on purpose."]],
    views: { coo: "We don't count maintenance. Nobody does. A garage doesn't say that your car broke down because it's having its tyres changed.", hr: "Read clause nine. Then read it again as if you were cross." },
    ceo: (x) => `${x.v.broken} hours broken, and ${x.v.planned} hours shut on purpose. Engineering counts the first and the customer lived through both. The contract settles the money, so read it first. But whichever way it goes, I'd ring them before they ring us. A measure that says "we were fine" while a customer sat looking at an error page is a measure of our feelings.`,
    teach: ["Uptime", "Service level agreement", "Vanity metric"] });
}
