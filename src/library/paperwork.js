// The general library, part six: work that can't be done from the email alone. The answer is
// in a workbook or a report (`papers`), or has to be built and handed back as a file (`make`).
// `x.papers` is what papers.js makes, as of the day the assignment was set, so nobody can be
// asked about a quarter that hasn't closed. `check` marks a sheet by its cells; what it means
// is for the CEO to judge.
{
  const LIBRARY = (globalThis.LIBRARY = globalThis.LIBRARY || []);
  const add = (id, area, rest) => LIBRARY.push({ id, area, ...rest });
  const total = (list) => list.reduce((a, b) => a + b, 0);
  const last = (x) => x.papers.closed;
  const at = (x, n = last(x)) => x.papers.quarter(n);
  const usd = (v) => `$${Math.round(v).toLocaleString("en-US")}`;
  const accounts = (x, n = last(x)) => x.papers.byAccount(n);
  const worst = (x) => accounts(x).reduce((a, b) => (b.over > a.over ? b : a));
  const account = (x, name, n) => accounts(x, n).find((a) => a.account === name);
  const signed = (x, n) => total([2, 1, 0].map((back) => x.papers.ledger.month(n * 3 - back).customers.won));
  const cac = (x, n) => (at(x, n).selling * 1000) / signed(x, n);
  const days = (q) => (q.receivables / q.revenue) * 90;
  const due = (x) => x.papers.customers().filter((c) => c.renews <= x.papers.month + 3);
  const idle = (list) => list.filter((c) => c.used / c.seats < 0.6);
  const ten = (x) => total(x.papers.customers().slice(0, 10).map((c) => c.fee));
  const growth = (x) => x.papers.quarters.filter((n) => n > 0).map((n) => ({ n, g: at(x, n).revenue / at(x, n - 4).revenue - 1 }));
  const other = (x) => reportWriters(last(x))[1];

  add("over-budget", "finance", { q: [2, 20], fit: () => 3, size: 2, papers: ["finance"], title: "Where did the money go?",
    brief: (x) => `Something went over budget in ${at(x).label}, and Finance has sent me two thousand lines and wished me luck. They're in the finance pack, under Account detail. Find the account that ran furthest over for the whole quarter. Then tell me whether I should be cross about it.`,
    calc: [["How far over was the worst account, in dollars?", (x) => worst(x).over, "$", 2], ["All accounts together, actual less budget, in dollars", (x) => total(accounts(x).map((a) => a.over)), "$", 2]],
    looks: ["which account, by name|hosting|software|contractor|advertis|events|partner|travel|tool|environment|recruit|audit|legal|office", "the reason in the notes|note|because|said|reason|paid|renew|late", "one-off or repeating|once|one-off|again|repeat|every|next quarter", "size against the total|share|percent|total|small|compared"],
    views: { cfo: "Three months of one account, please, and not the worst single month. People always bring me the worst single month." },
    ceo: (x) => { const w = worst(x); return `It was ${w.account}, ${usd(w.over)} over. Filter the detail to the quarter, add up by account, and take budget from actual: that's the whole trick, and hardly anybody does it. Whether to be cross depends on the note beside it. If it was paid early, it comes back by itself. If the price went up, it's here every quarter until somebody rings the supplier. The other lesson is that one bad account can hide behind a respectable total.`; },
    teach: ["Variance analysis", "Pivot table", "Materiality"] });

  add("hosting-creep", "operations", { q: [2, 20], fit: () => 2.5, size: 2, papers: ["finance"], title: "The bill that creeps",
    brief: (x) => `I've a feeling that cloud hosting is creeping up on us. A feeling isn't a number. Work out what it was as a share of revenue in ${at(x).label}, and the same a year earlier. The finance pack has both, on two different tabs and in two different units. Sorry about that.`,
    calc: [["Hosting as a share of revenue, latest quarter", (x) => account(x, "Cloud hosting").actual / at(x).revenue / 10, "%", 3], ["The same, a year earlier", (x) => account(x, "Cloud hosting", last(x) - 4).actual / at(x, last(x) - 4).revenue / 10, "%", 3]],
    looks: ["share against amount|share|percent|proportion|revenue", "what drives it|usage|customer|growth|price|traffic|waste", "a single quarter can mislead|one quarter|trend|every quarter|look at|spike", "what to do|ask|negotiat|commit|turn off|switch|review|cap"],
    views: { coo: "Hosting should grow slower than revenue. If it doesn't, we're either careless or giving something away.", cfo: "Look at every quarter, not two. Two points make a line whether there's one there or not." },
    ceo: (x) => { const [now, was] = [last(x), last(x) - 4].map((n) => account(x, "Cloud hosting", n).actual / at(x, n).revenue / 10); return `${was.toFixed(1)}% then and ${now.toFixed(1)}% now. The dollars nearly always go up in a growing company, which is why the dollars tell you nothing. The share tells you whether we're getting better at it. And two quarters are only two dots: run your eye along the whole row before you accuse anybody.`; },
    teach: ["Gross margin", "Common-size analysis", "Scalability"] });

  add("long-view", "strategy", { q: [6, 20], fit: () => 3, size: 2, critical: 2, papers: ["finance"], title: "The long view",
    brief: "Everybody here talks about last quarter, as if we'd been founded in the spring. Go back over every quarter we have. When were we growing fastest against the same quarter a year before, and how fast are we growing now? Then tell me what changed. I'd like the story, not a table.",
    calc: [["Fastest growth on a year ago since you came", (x) => Math.max(...growth(x).map((r) => r.g)) * 100, "%", 3], ["The latest quarter's growth on a year ago", (x) => growth(x).at(-1).g * 100, "%", 3], ["Sales and marketing as a share of revenue, latest quarter", (x) => (at(x).selling / at(x).revenue) * 100, "%", 3]],
    looks: ["the direction over many quarters|slow|fast|fall|rise|steady|trend|since|over", "what lies behind it|because|spend|sell|churn|customer|price|bigger|base|market", "growth weighed against cost|cost|cash|loss|profit|spend|margin", "what it means from here|next|expect|if|should|continue"],
    views: { cfo: "Always the same quarter a year back. December against September only tells you that it was December.", sales: "Growth slows as you get bigger. That's arithmetic. It's only a failure if somebody promised otherwise." },
    ceo: (x) => { const list = growth(x); const top = list.reduce((a, b) => (b.g > a.g ? b : a)); return `${x.papers.label(top.n)} was the peak, at ${x.pct(top.g)}. The latest is ${x.pct(list.at(-1).g)}. Percentages shrink as a company grows, because the same number of new customers is divided by a bigger one, so slowing isn't bad news by itself. What I look for is whether selling costs fell along with it. If growth slowed and the selling budget didn't notice, we're paying more for less.`; },
    teach: ["Compound growth", "Seasonality", "Sales efficiency"] });

  add("ten-names", "market", { q: [2, 20], fit: () => 2.5, size: 2, papers: ["customers"], title: "Ten names",
    brief: "If the ten largest customers all left on the same Friday, how much of our monthly revenue would go with them? Sales keeps a workbook with every one of the larger customers in it. Tell me the number, and then whether I should lose any sleep.",
    calc: [["What the ten largest pay us a month together, in dollars", (x) => ten(x), "$", 1], ["That as a share of this month's recurring revenue", (x) => (ten(x) / 1000 / x.papers.ledger.revenueIn(x.papers.month)) * 100, "%", 4]],
    pick: [["Look after them and win more small ones", 3, "It costs little and it shrinks the problem from both ends."], ["Give all ten of them a discount for a longer contract", 1, "You've cut our best prices to calm your own nerves."], ["Nothing: ten customers who pay well are a strength, and we should be glad to have them", 1, "They are, until one of them has a new finance director."]],
    looks: ["how likely it is|likely|unlikely|same time|at once|one", "the largest single one|largest|biggest|single|one customer", "what they'd have in common|industry|same|sector|region|contract", "a limit or a watch|limit|watch|more than|track|review"],
    views: { sales: "They'd never all leave. One might. Look at the size of the biggest one.", cfo: "Lenders ask for this number first. If it's over a third, they ask a lot more." },
    ceo: (x) => `${usd(ten(x))} a month, or ${x.pct(ten(x) / 1000 / x.papers.ledger.revenueIn(x.papers.month))} of what comes in. They won't all leave on a Friday. What does happen is that one goes, and the board asks how many others are like it. So I care less about the total than about whether several of them sit in the same trade, because then one bad year for hotels is a bad year for us.`,
    teach: ["Customer concentration", "Concentration risk", "Key account management"] });

  add("quiet-customers", "market", { q: [2, 20], fit: () => 3, size: 2, critical: 2, papers: ["customers"], title: "The ones who've gone quiet",
    brief: "Customers don't quarrel with us before they leave. They just stop logging in. In the customer workbook, take the larger customers whose year runs out in the next three months, not counting this one. How many are there? And what do those of them who use less than 60% of their seats pay us a month?",
    calc: [["Larger customers renewing in the next three months", (x) => due(x).length, "", 1], ["Monthly fees from those using under 60% of their seats, in dollars", (x) => total(idle(due(x)).map((c) => c.fee)), "$", 1]],
    looks: ["whom to ring first|first|largest|biggest|order|start with|call|ring|visit", "why they stopped|why|ask|reason|train|left|change", "before the renewal date|before|early|now|month|week", "honest about the seats|fewer|seats|smaller|right size|reduce"],
    views: { sales: "I'd offer them fewer seats before they ask. You lose a third and keep the customer.", coo: "Half the time the one person who loved us has changed jobs. Find out who's there now." },
    ceo: (x) => { const list = idle(due(x)); return `${due(x).length} come up for renewal, and ${list.length} of them ${list.length === 1 ? "is" : "are"} half asleep. Together those pay ${usd(total(list.map((c) => c.fee)))} a month${list.length ? `. I'd ring ${list[0].name} this week` : ""}. Start with the biggest, go in person, and ask what they were hoping for when they signed. Don't arrive with a discount. A customer who isn't using a thing doesn't want it cheaper.`; },
    teach: ["Churn", "Customer health score", "Leading indicator"] });

  add("slow-payers", "finance", { q: [6, 20], fit: () => 2.5, size: 2, papers: ["finance"], title: "Waiting for the cheque",
    brief: (x) => `How long do customers take to pay us? Take what they owed at the end of ${at(x).label}, divide it by that quarter's revenue, and multiply by 90 days. Do the same for a year before. Then tell me what's going on.`,
    calc: [["Days to collect, latest quarter", (x) => days(at(x)), "days", 2], ["Days to collect, a year earlier", (x) => days(at(x, last(x) - 4)), "days", 2]],
    looks: ["cash, not revenue|cash|bank|collect|paid", "why it moves|season|december|annual|bill|late|large|quarter end|contract", "same season compared|same quarter|season|year ago|compare", "what to do about it|chase|remind|terms|call|deposit|up front"],
    views: { cfo: "We bill a lot at the end of the year, so the December figure is always ugly. Compare December with December.", sales: "I may have promised one or two people sixty days. It seemed friendly." },
    ceo: (x) => `${Math.round(days(at(x)))} days, against ${Math.round(days(at(x, last(x) - 4)))} a year before. ${days(at(x)) > days(at(x, last(x) - 4)) * 1.08 ? "It's getting slower. Somebody is being generous with our money, and I'd like to know who." : "It isn't getting worse, so I'd leave it alone and keep watching."} Every extra day is a day's revenue that's sitting in somebody else's bank. Mind the season, though: a company that bills in December looks as if it were owed the earth in January.`,
    teach: ["Days sales outstanding", "Accounts receivable", "Seasonality"] });

  add("price-of-a-customer", "market", { q: [3, 20], fit: () => 2.5, size: 2, papers: ["finance", "customers"], title: "What a customer costs",
    brief: (x) => `Divide what we spent on sales and marketing in ${at(x).label} by the new customers signed that quarter. Then do it for ${x.papers.label(1)}, your first. You'll need both workbooks, which is why nobody has ever done it.`,
    calc: [["Cost of each new customer, latest quarter, in dollars", (x) => cac(x, last(x)), "$", 3], ["The same in your first quarter, in dollars", (x) => cac(x, 1), "$", 3]],
    looks: ["what a customer brings in|pay|month|worth|lifetime|revenue|back", "how long to earn it back|month|payback|earn|recover|years", "some of it isn't for new ones|existing|expand|brand|keep|all of", "why it changed|because|bigger|market|competition|fewer|more"],
    views: { sales: "Part of that money goes on keeping the ones we've got. Divide it all by new ones and I look like a sailor on leave.", cfo: "It's rough. Rough and honest beats precise and late." },
    ceo: (x) => `${usd(cac(x, last(x)))} each now, and ${usd(cac(x, 1))} in your first quarter. Neither figure means anything until you hold it against what a customer pays us, which is about ${usd(x.c.pays)} a month. Divide one by the other, and you get the months until we've earned it back, before we've paid a cent for running the thing. It's a crude sum, since some of the money goes on keeping old customers. But do it the same way each quarter, and the direction will be right.`,
    teach: ["Customer acquisition cost", "Payback period", "Unit economics"] });

  add("one-wrong-figure", "finance", { q: [3, 20], fit: (c) => (reportSlip(c.n - 1) ? 9 : 0), size: 1, critical: 2, papers: (x) => [`report:${last(x)}:cfo`, "finance"], title: "One of these is wrong",
    brief: (x) => `Before I quote ${x.n.cfo || "the CFO"}'s report for ${at(x).label} to anybody, check it against the finance pack. There's a wrong figure in there. ${x.n.cfo || "The CFO"} types fast. Find it, and tell me what it should say, in thousands.`,
    calc: [["What the report says, in $K", (x) => reportClaim(last(x), at(x).selling), "$K", 0.2], ["What it should say, in $K", (x) => at(x).selling, "$K", 0.2]],
    looks: ["how it happened|typ|swap|digit|transpos|copy", "whether it changes the argument|matter|change|conclusion|still|point", "telling them quietly|tell|private|quiet|ask|mention", "checking against the source|source|pack|check|compare|book"],
    views: { hr: "How you tell them matters more than the number. Go to their office. Don't reply to all." },
    ceo: (x) => `Sales and marketing. The report says $${reportClaim(last(x), at(x).selling).toLocaleString("en-US")}K, and the books say $${at(x).selling.toLocaleString("en-US")}K. Two digits changed places. It's the commonest mistake there is, and no amount of cleverness catches it. Only checking does. There's a tell, too: the parts no longer add up to the total beside them. Now go and tell them in private, before I've read it out to a bank.`,
    teach: ["Primary source", "Internal controls", "Single source of truth"] });

  add("say-it-shorter", "communication", { q: [2, 20], fit: () => 2, size: 1, papers: (x) => [`report:${last(x)}:${other(x)}`], reads: true, title: "Say it shorter",
    brief: (x) => `I've been sent a report on ${at(x).label}, and I've a train to catch. Read it for me. Four sentences at most: what happened, what they want, and what they're not saying outright.`,
    write: "Four sentences, for somebody with their coat on.",
    looks: ["the main point first|first|main|biggest|overall|quarter", "a figure that matters|\\d", "what they want from us|want|ask|need|would like|should", "what lies underneath|worr|between|not say|really|but|hint|unhappy"],
    ceo: "The first sentence is the one that I'd want if I missed the other three. Most people summarise in the order it was written, and the writer put the important thing in the middle, where they hoped I'd trip over it. Leave out whatever's fine. Then say the thing they were too polite to say.",
    teach: ["Executive summary", "Pyramid principle", "Audience analysis"] });

  // ---- things to build

  const text = (c) => String(c?.v ?? "").trim();
  const num = (c) => (typeof c?.v === "number" ? c.v : null);
  const close = (a, b, room = 3) => Math.abs(a - b) <= room; // cells are read as they look, so each may be off by a half
  const part = (label, score, note) => ({ kind: "check", label, score: Math.max(0, Math.min(1, score)), note });
  const find = (grid, words) => grid.findIndex((row) => row.slice(0, 2).some((c) => text(c).toLowerCase().startsWith(words)));

  add("next-budget", "finance", { q: [5, 20], fit: () => 3, size: 3, critical: 2, papers: ["finance"], make: "budget", title: "Your turn to do the budget",
    brief: (x) => `You've had a good deal to say about other people's budgets. Make one. The draft has every account for ${at(x).label} and for the year before, and an empty column for ${x.papers.label(last(x) + 1)}. Fill it in, revenue included, and say in the sheet why the big ones move. I'll read the sheet itself, not only the letter.`,
    check(grid, x, pasted) {
      const col = 5;
      const [from, sum, over] = [find(grid, "revenue"), find(grid, "total cost"), find(grid, "left over")];
      if (from < 0 || sum < from) return [part("The layout", 0, "I couldn't find the revenue line and the total costs line. Keep the draft's rows where they are.")];
      const lines = grid.slice(from + 1, sum).filter((row) => num(row[2]) !== null);
      const filled = lines.filter((row) => num(row[col]) !== null);
      const costs = total(filled.map((row) => num(row[col])));
      const [revenue, said, left] = [num(grid[from][col]), num(grid[sum][col]), over < 0 ? null : num(grid[over]?.[col])];
      const seen = [0, 1, 2, 3].map((k) => at(x, last(x) - k).revenue / at(x, last(x) - k - 1).revenue - 1);
      const g = revenue === null ? null : revenue / 1000 / at(x).revenue - 1;
      const [low, high] = [Math.min(...seen) - 0.03, Math.max(...seen) + 0.03];
      const reasons = grid.slice(from, over + 1 || undefined).filter((row) => text(row[col + 1]).split(/\s+/).length > 2).length;
      const cells = grid.slice(from, sum + 2).map((row) => row[col]).filter((c) => num(c) !== null);
      const live = cells.filter((c) => c.f).length / (cells.length || 1);
      return [
        part("Every account has a figure", filled.length / (lines.length || 1), filled.length === lines.length ? "All of them." : `${filled.length} of ${lines.length}. An empty line in a budget gets spent anyway.`),
        part("It adds up", (said !== null && filled.length && close(said, costs, 60) ? 0.6 : 0) + (left !== null && revenue !== null && said !== null && close(left, revenue - said, 60) ? 0.4 : 0), said === null ? "There's no total." : !close(said, costs, 60) ? `Your total says ${usd(said)}, and your lines add up to ${usd(costs)}.` : left === null || revenue === null ? "The costs do. You haven't said what's left over." : close(left, revenue - said, 60) ? "It does, all the way down." : "The costs do, but what's left over isn't revenue less costs."),
        part("The revenue is believable", g === null ? 0 : g >= low && g <= high ? 1 : g >= low - 0.07 && g <= high + 0.07 ? 0.5 : 0, g === null ? "You left out revenue. That's the half people forget." : `You expect ${g >= 0 ? "+" : "\u2212"}${x.pct(Math.abs(g), 1)} on last quarter. The last four quarters ran from ${x.pct(Math.min(...seen), 1)} to ${x.pct(Math.max(...seen), 1)}.`),
        part("It says why", reasons / 5, reasons ? `${reasons} ${reasons === 1 ? "line has" : "lines have"} a reason beside ${reasons === 1 ? "it" : "them"}.` : "Not a single reason. A budget without reasons is a wish list."),
        ...(pasted ? [] : [part("I can change a number and watch it move", live / 0.5, live >= 0.5 ? "Formulas. Thank you." : "Mostly typed in by hand. If revenue moves, somebody has to do it all again.")]),
      ];
    },
    looks: ["what drives each cost|driver|head|per|depend|because|grow", "some costs don't move|fixed|rent|same|flat|insurance", "one-offs taken out|one-off|again|once|last quarter|remove", "what you're least sure of|unsure|risk|guess|if|least"],
    ask: "The letter that goes with it: what did you assume, and which line are you least sure of?",
    views: { cfo: "Don't add five percent to everything. I can spot it from the door.", coo: "Ask whether last quarter was normal before you copy it. It usually wasn't.", sales: "Commissions follow what we sign. If you put revenue up, put those up too." },
    ceo: "I read a budget from the bottom: does it add up, and does the total frighten me? Then the assumptions. Salaries follow people, commissions follow sales, hosting follows use, and rent follows nothing. Take last quarter's accidents out before you build on it. The part that I value most is the line you say you're unsure of, because that's the one that I'd have asked about.",
    teach: ["Forecasting", "Fixed and variable costs", "Zero-based budgeting"] });

  add("four-quarters-of-cash", "finance", { q: [4, 20], fit: (c) => (c.burning ? 4 : 2), size: 3, critical: 2, papers: ["finance"], make: "cash", title: "Four quarters of cash",
    brief: (x) => `We had ${x.$(at(x).cash)} at the end of ${at(x).label}. Take me four quarters further. Once as you expect it, and once as it'd go if things turned ugly. There's a sheet with the last four quarters in it and the next four empty. Write down what you assumed, because I'm going to ask.`,
    check(grid, x, pasted) {
      const next = [5, 6, 7, 8];
      const tops = grid.map((row, n) => (text(row[0]).toLowerCase().startsWith("from operations") ? n : -1)).filter((n) => n >= 0).slice(0, 2);
      if (tops.length < 2) return [part("The layout", 0, "I couldn't find both halves of the sheet. Keep the draft's rows where they are.")];
      const read = (top) => {
        const block = grid.slice(top, top + 8);
        const line = (words) => block.find((row) => text(row[0]).toLowerCase().startsWith(words)) ?? [];
        const [ops, inv, fin, move, end] = ["from operations", "from investing", "from financing", "change over", "cash and securities"].map(line);
        const ends = next.map((c) => num(end[c]));
        const rolls = next.filter((c, k) => {
          const before = k ? ends[k - 1] : at(x).cash;
          const parts = [ops, inv, fin].map((row) => num(row[c]) ?? 0);
          return ends[k] !== null && close(ends[k], before + (num(move[c]) ?? total(parts))) && (num(move[c]) === null || close(num(move[c]), total(parts)));
        }).length;
        const cells = [ops, inv, fin, move, end].flatMap((row) => next.map((c) => row[c])).filter((c) => num(c) !== null);
        return { filled: next.filter((c) => num(ops[c]) !== null).length, rolls, ends, cells, why: block.some((row) => text(row[0]).toLowerCase().startsWith("what i") && row.some((c, n) => (n ? text(c) : text(c).slice(18)).length > 15)) || text(grid[top + 6]?.[0]).length > 25 };
      };
      const [a, b] = tops.map(read);
      const cells = [...a.cells, ...b.cells];
      const live = cells.filter((c) => c.f).length / (cells.length || 1);
      const [ea, eb] = [a.ends[3], b.ends[3]];
      return [
        part("Both halves are filled in", (a.filled + b.filled) / 8, a.filled + b.filled === 8 ? "Eight quarters, as asked." : `${a.filled + b.filled} of the 8 quarters have a figure for operations.`),
        part("Each quarter starts where the last one ended", (a.rolls + b.rolls) / 8, a.rolls + b.rolls === 8 ? "It rolls forward properly." : "Somewhere, the cash at the end isn't the cash at the start plus what moved. Money that appears from nowhere worries people."),
        part("The bad case is bad", ea === null || eb === null || eb >= ea ? 0 : (ea - eb) / Math.max(1, at(x).cash) > 0.08 ? 1 : 0.5, ea === null || eb === null ? "One of them doesn't reach the end." : eb >= ea ? "Your bad year ends no worse than your good one. I admire your nerves." : `It ends ${x.$(ea - eb)} lower than the other.`),
        part("The assumptions are written down", (Number(a.why) + Number(b.why)) / 2, a.why && b.why ? "In both halves." : "I had to guess at some of what you were thinking."),
        ...(pasted ? [] : [part("I can change a number and watch it move", live / 0.4, live >= 0.4 ? "Formulas. Good." : "Mostly typed in by hand. Change one quarter, and the rest should follow.")]),
      ];
    },
    looks: ["what makes the bad case bad|late|lose|customer|slow|renew|recession|fall|drop", "the lowest point|lowest|minimum|below|run out|months", "when we'd act|act|if|when|before|trigger|cut|raise", "past quarters used as a guide|last|past|average|season|history"],
    ask: "The letter that goes with it: what would have to happen for the bad case, and at what point would you do something?",
    views: { cfo: "Operations go up and down with the season. Copy the pattern, not the average.", coo: "In a bad year costs don't fall by themselves. Somebody has to go and do it, and it takes a quarter." },
    ceo: "A forecast of cash is a list of dates on which you'd still have a choice. I don't mind whether the good case is right. I look at the bad one, find the lowest point, and count back six months from there. That's the day we'd have to decide something. If a sheet doesn't show me that day, it's only arithmetic.",
    teach: ["Runway", "Scenario planning", "Liquidity"] });

  add("one-page-for-the-board", "communication", { q: [4, 20], fit: (c) => (c.n % 4 === 0 ? 6 : 0), size: 3, critical: 2, papers: (x) => ["finance", "customers", `report:${last(x)}:cfo`], make: "doc", title: "One page for the board",
    brief: "The board comes at the end of this quarter. Write them one page on how we're doing. A proper document, with a heading and your name on it. Good news, bad news, the trend over more than one quarter, and the one thing that we want from them. If it runs to two pages, they'll read neither.",
    write: "The page itself, if you aren't sending it as a document. Otherwise, a line to go with it.",
    looks: ["results with something to compare|year|against|compared|budget|up|down", "bad news said plainly|lost|loss|worse|fell|short|problem|risk|below", "a trend over several quarters|quarters|trend|since|over the|years|each", "what we want from them|ask|need|decide|approve|want|would like"],
    views: { cfo: "Three figures. Four at most. Each with something to compare it with.", sales: "Don't open with the losses.", hr: "Directors dislike surprises more than they dislike bad news." },
    ceo: "Lead with the result, against what we'd promised. Put the bad news in the second paragraph, in plain words, because if they find it on their own they'll wonder what else there is. One trend, over a year or more. Then the question that we want answered, because a board without a question finds one of its own. And it has to fit on a page. Leaving things out is the work.",
    teach: ["Board of directors", "Executive summary", "Expectation management"] });
}
