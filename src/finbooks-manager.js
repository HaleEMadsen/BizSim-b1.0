// The spreadsheets of the FP&A Manager's years: which customers pay their way, a price rise,
// who stays, whom to hire and when, three statements that hold together, a budget round, and a
// forecast made of other people's forecasts. How they're built is explained in bookmaker.js.
{
  const { makeBook, sheet, I, own, say, given, c, across, part, total } = bookParts;
  const K = 1000;
  const last = (x) => x.papers.quarter(x.papers.closed);
  const near = (v, to = 10) => Math.round(v / to) * to;
  const QUARTERS = (n) => Array.from({ length: n }, (_, k) => `Q${k + 1}`);

  // ---- which customers make us money?

  const GROUPS = ["Large firms", "Middling firms", "Small shops", "The bargain plan"];
  const POOLS = [["Support", "hours", "Hours of support", "an hour of support"], ["Setting up new customers", "setups", "New customers set up", "a customer set up"], ["Hosting", "logins", "Logins, in thousands", "a thousand logins"], ["Billing, and chasing what's owed", "bills", "Bills and reminders sent", "a bill or reminder"]];
  const abc = makeBook({
    name: "Which customers pay their way?", title: () => "Which customers pay their way", also: { F: "What we know" },
    roll: (d) => ({
      revenue: [0.45, 0.29, 0.18, 0.08], people: [d.int(4, 6), d.int(14, 18), d.int(34, 40), d.int(38, 46)], pools: [0.46, 0.2, 0.2, 0.14], stops: [0.5, 0.6, 0.3, d.pick([0.4, 0.5])],
      hours: [d.int(16, 20), d.int(20, 24), d.int(26, 30), d.int(29, 35)], setups: [d.int(4, 6), d.int(12, 16), d.int(30, 36), d.int(38, 46)], logins: [d.int(40, 46), d.int(26, 30), d.int(14, 18), d.int(9, 12)], bills: [d.int(6, 9), d.int(14, 18), d.int(32, 38), d.int(38, 46)], size: d.int(9, 13),
    }),
    pages(x, who) {
      const { v } = x;
      const q = last(x);
      const revenue = v.revenue.map((s) => near(q.revenue * K * s, 1000));
      const cost = Math.max(q.service + q.revenue * 0.05, q.revenue * 0.45) * K;
      const pools = v.pools.map((s) => near(cost * s, 1000));
      const F = sheet("What we know", [46, 15, 15, 15, 17, 15], [0, 1], true).title(`Who our customers are, and what they ask of us, ${q.label}`).note("Dollars, for the quarter.").head("", ...GROUPS, "All of them");
      const row = (label, key, list, s = "int") => F.line(label, key, [...list.map((n) => c(n, s)), c(total(list), s)]);
      row("Customers", "people", v.people.map((n) => Math.max(1, Math.round((n * x.c.customers) / 100))));
      row("Revenue", "revenue", revenue, "usd");
      POOLS.forEach(([, key, label], n) => row(label, key, v[key].map((share) => Math.max(1, Math.round(share * v.size * [9, 0.5, 11, 4][n])))));
      F.gap().head("What serving them costs", "The quarter", "Would really stop");
      POOLS.forEach(([label, key], n) => F.line(label, `pool-${key}`, [c(pools[n], "usd"), c(v.stops[n], "share")]));
      F.line("All of it", "pool", [c(total(pools), "usd")]).gap().text("\"Would really stop\" is the share of a group's costs that would be gone within a year if that group left. The rest is people and machines that we'd still be paying for.");
      F.text(`From ${who.controller ?? "the controller"}: the bookkeeping has always shared these costs out by revenue. Nobody chose that. It's what the software did when it was installed.`);

      const M = sheet("Model", [48, 15, 15, 15, 17, 15], [2, 1]).title("Which customers pay their way?").note("Dollars, for the quarter. Yellow is yours.");
      M.head("The way it's always been done", ...GROUPS, "All of them").group("old");
      M.line("Costs, shared out by revenue", "oldcost", [...across(4, "={F!pool:B}*{F!revenue}/{F!revenue:F}", "input"), I("=SUM({oldcost:B>E})", "input")]);
      M.line("What's left over", "oldleft", across(5, "={F!revenue}-{oldcost}", "input")).gap();
      M.head("What one of each really costs", "Cost of one").group("rates");
      POOLS.forEach(([, key, , one]) => M.line(`Cost of ${one}`, `rate-${key}`, [I(`={F!pool-${key}:B}/{F!${key}:F}`, "inputDecimal")]));
      M.gap().head("Charged to whoever causes it", ...GROUPS, "All of them").group("new");
      POOLS.forEach(([label, key]) => M.line(label, key, [...across(4, `={F!${key}}*{rate-${key}:B}`, "input"), I(`=SUM({${key}:B>E})`, "input")]));
      M.line("!Costs in all", "cost", across(5, "=SUM({hours}:{bills})", "input"));
      M.line("!What's really left over", "left", across(5, "={F!revenue}-{cost}", "input"));
      M.line("Left over, as a share of revenue", "share", across(5, "={left}/{F!revenue}", "inputShare")).gap();
      M.head("If the bargain plan went", "Amount").group("drop");
      M.line("Revenue that we'd lose", "lost", [I("={F!revenue:E}", "input")]);
      M.line("Costs that would really stop", "saved", [I(`=${POOLS.map(([, key]) => `{${key}:E}*{F!pool-${key}:C}`).join("+")}`, "input")]);
      M.line("Better or worse off, a quarter", "net", [I("={saved}-{lost}", "input")]);
      M.line("The price rise that would make it pay its way", "rise", [I("=-{left:E}/{F!revenue:E}", "inputShare")]).gap();
      M.group("say").line("!What I'd do about the bargain plan", "do", [say("Keep them for now, and put the price up in steps. Move their questions to the help pages, since support is most of the cost. If they leave over the price, let them.", 10)]);
      return [M, F];
    },
    parts: () => [
      ["old", "The old way", "Shared by revenue. Everybody looks equally profitable, and that should have made somebody suspicious.", "Take the whole of the cost, times each group's share of revenue.", "The way it's always been done"],
      ["rates", "What one of each costs", "Right. These four numbers are worth more than the whole of the old report.", "Each pool of cost, divided by how many of the thing we did in all.", "What one of each really costs"],
      ["new", "Charged to whoever causes it", "Every group carries what it causes, and the total hasn't changed by a dollar.", "How many each group used, times what one costs. The last column should come to the same total as before: we've moved costs, and not made any.", "Charged to whoever causes it"],
      ["drop", "If they left", "You've counted only what would really stop. That's the step that most people skip, just before they close something that was helping.", "Not every cost leaves with the customer. Each pool has its own share that would stop.", "If the bargain plan went"],
      ["say", "What we should do", "A decision, and a reason.", "Tell me in a sentence what you'd do.", "the last line"],
    ],
  });

  // ---- a price rise

  const pricing = makeBook({
    name: "Putting the price up", title: () => "Putting the price up", also: { F: "What we know" },
    roll: (d) => ({ lost: [-d.int(30, 50) / 1000, d.int(15, 25) / 1000, d.int(40, 65) / 1000, d.int(170, 230) / 1000], renew: d.pick([[0.3, 0.25, 0.25, 0.2], [0.4, 0.2, 0.2, 0.2], [0.25, 0.25, 0.2, 0.3]]), fuss: d.int(5, 8) / 100, serve: d.int(17, 22) / 100 }),
    pages(x) {
      const { v } = x;
      const [price, customers] = [near(x.c.pays, 10), x.c.customers];
      const F = sheet("What we know", [58, 14, 14, 14, 14], [0, 0], true).title("What we know").note("Dollars. A customer who's lost has a plus sign, and one who's won has a minus.");
      F.head("Today", "").line("What a customer pays, a month", "price", [c(price, "usd")]).line("Customers", "customers", [c(customers)]).line("What a customer costs to serve, a month", "serve", [c(near(price * v.serve, 1), "usd")]).gap();
      F.head("What the survey says", "10% down", "5% up", "10% up", "20% up").line("Change of price", "change", [-0.1, 0.05, 0.1, 0.2].map((n) => c(n, "share"))).line("Customers we'd expect to lose", "lost", v.lost.map((n) => c(n, "share"))).gap();
      F.head("Contracts that come up for renewal", ...QUARTERS(4)).line("Share of all customers", "renew", v.renew.map((n) => c(n, "share"))).gap();
      F.line("Letters, calls and goodwill, paid in Q1", "fuss", [c(near(price * customers * v.fuss, 100), "usd")]).gap();
      F.text("Nobody's price changes before their contract is renewed, so a rise takes a year to reach everybody. We've promised that in writing. Those who leave do it at renewal.").text("Leave out everything that has nothing to do with the price: the usual comings and goings would be the same either way.");

      const M = sheet("Model", [52, 14, 14, 14, 14, 14, 14], [2, 1]).title("Putting the price up").note("Dollars. Yellow is yours.");
      M.head("A month, once it has reached everybody", "As now", "10% down", "5% up", "10% up", "20% up").group("options");
      M.line("Price", "price", [I("={F!price:B}", "input"), ...across(4, "={F!price:B}*(1+{F!change:-1})", "input")]);
      M.line("Customers", "customers", [I("={F!customers:B}", "inputNumber"), ...across(4, "={F!customers:B}*(1-{F!lost:-1})", "inputDecimal")]);
      M.line("Revenue", "revenue", across(5, "={price}*{customers}", "input"));
      M.line("Cost of serving them", "serve", across(5, "={customers}*{F!serve:B}", "input"));
      M.line("!Left over", "left", across(5, "={revenue}-{serve}", "input"));
      M.line("Better or worse than now", "better", [null, ...across(4, "={left}-{left:B}", "input")]).group("even");
      M.line("Customers we could lose before we're worse off, as a share", "even", [null, ...across(4, "=1-({price:B}-{F!serve:B})/({price}-{F!serve:B})", "inputShare")]);
      M.line("What the survey expects us to lose", "expect", [null, ...across(4, "={F!lost:-1}", "inputShare")]).gap();
      M.group("roll").head("The 10% rise, as it really arrives", ...QUARTERS(6));
      M.line("Customers still on the old price, at the end of the quarter", "older", across(6, (k) => (k < 4 ? `=${k ? "{older:-1}" : "{F!customers:B}"}-{F!customers:B}*{F!renew}` : "={older:-1}"), "inputDecimal"));
      M.line("Customers on the new price, at the end of the quarter", "newer", across(6, (k) => (k < 4 ? `=${k ? "{newer:-1}+" : ""}{F!customers:B}*{F!renew}*(1-{F!lost:D})` : "={newer:-1}"), "inputDecimal"));
      M.line("Left over for the quarter, three months", "quarter", across(6, "=3*({older}*({price:B}-{F!serve:B})+{newer}*({price:E}-{F!serve:B}))", "input"));
      M.line("Left over if we'd done nothing", "still", across(6, "=3*{left:B}", "input"));
      M.line("Gain in the quarter, less the cost of doing it", "gain", across(6, (k) => `={quarter}-{still}${k ? "" : "-{F!fuss:B}"}`, "input"));
      M.line("!Gain so far", "sofar", across(6, (k) => (k ? "={sofar:-1}+{gain}" : "={gain}"), "input"));
      M.line("The first quarter in which we're ahead", "ahead", [I("=COUNTIF({sofar:B>G},\"<=0\")+1", "inputNumber")]).gap();
      M.group("say").line("!What I'd do, and what would make me stop", "do", [say("Ten percent, at renewal. The larger rise only works if the survey is exactly right, and it won't be. I'd stop after the first quarter if more than one in ten of those asked had left.", 12)]);
      return [M, F];
    },
    parts: () => [
      ["options", "Four prices, side by side", "All five columns. Notice how little revenue has to do with it.", "Price moves, customers move the other way, and only what's left after serving them counts.", "the top block"],
      ["even", "How many we could lose", "That's the number to carry in your head: how wrong the survey may be before we're sorry.", "What each customer leaves now, over what each would leave at the new price. One less that is the share we could lose.", "the last two lines of the top block"],
      ["roll", "How it really arrives", "Renewal by renewal, cost and all.", "In each of the first four quarters some of the customers move from the old price to the new one, less those who leave. Then price each lot, for three months.", "The 10% rise, as it really arrives"],
      ["say", "What we should do", "A decision, and the signal that would stop it. The second half is rarer.", "Say what you'd do, and what would make you stop.", "the last line"],
    ],
  });

  // ---- who stays?

  const CHANNELS = [["Partners", "a"], ["Advertising", "b"]];
  /** Six lots of customers, one won each quarter, and how many were left as they aged. */
  function lots(d, { start, first, step, worse }) {
    return Array.from({ length: 6 }, (_, k) => {
      const row = [d.int(start[0], start[1])];
      for (let age = 1; age < 6 - k; age++) row.push(Math.max(1, Math.round(row.at(-1) * Math.min(0.99, (age === 1 ? first - worse * k : step) + d.between(-0.01, 0.01)))));
      return row;
    });
  }
  const cohorts = makeBook({
    name: "Who stays?", title: () => "Who stays", also: { F: "What we know" },
    roll: (d) => ({ a: lots(d, { start: [80, 110], first: 0.95, step: 0.965, worse: 0 }), b: lots(d, { start: [170, 230], first: 0.86, step: 0.87, worse: 0.02 }), costA: d.int(40, 48) / 10, costB: d.int(26, 31) / 10 }),
    pages(x) {
      const { v } = x;
      const q = last(x);
      const gain = near(x.c.pays * 3 * q.margin, 10);
      const spend = { a: near(total(v.a.map((r) => r[0])) * gain * v.costA, 1000), b: near(total(v.b.map((r) => r[0])) * gain * v.costB, 1000) };
      const F = sheet("What we know", [44, 12, 12, 12, 12, 12, 12], [0, 1], true).title("Six lots of customers").note("Each line is everybody we won in one quarter, and how many of them were still with us as the quarters went by.");
      const ages = ["At the start", "1 quarter on", "2 on", "3 on", "4 on", "5 on"];
      CHANNELS.forEach(([name, k]) => {
        F.head(`Won through ${name.toLowerCase()}`, ...ages);
        v[k].forEach((row, n) => F.line(n ? `Won ${5 - n ? `${5 - n} quarter${5 - n > 1 ? "s" : ""} ago` : "this quarter"}` : "Won 5 quarters ago", `${k}${n}`, row.map((m) => c(m))));
        F.gap();
      });
      F.line("What one customer leaves us, a quarter, after serving them", "gain", [c(gain, "usd")]).line("Spent on partners over the six quarters", "spend-a", [c(spend.a, "usd")]).line("Spent on advertising over the six quarters", "spend-b", [c(spend.b, "usd")]).gap();
      F.text("The lots are different ages, so the later ones have fewer figures. To see what share is left after three quarters, use only the lots that have had three quarters, on both sides of the sum.").text("After the fifth quarter, suppose that they go on leaving at the pace of the last three steps. If a share r stays each quarter, the quarters still to come add up to r / (1 − r).");

      const M = sheet("Model", [52, 13, 13, 13, 13, 13, 13], [2, 1]).title("Who stays?").note("Dollars, and quarters. Yellow is yours.");
      CHANNELS.forEach(([name, k]) => {
        M.head(name, ...ages).group("stay");
        M.line(`${name}: share still with us`, `stay-${k}`, across(6, (n) => `=SUM({F!${k}0..${k}${5 - n}})/SUM({F!${k}0..${k}${5 - n}:B})`, "inputShare"));
        M.line(`${name}: kept since the quarter before`, `step-${k}`, [null, ...across(5, `={stay-${k}}/{stay-${k}:-1}`, "inputShare")]).group("worth");
        M.line(`${name}: left to us so far by one we won, after this many quarters`, `sofar-${k}`, across(6, `={F!gain:B}*SUM($B{ROW}:{stay-${k}})`, "input")).gap();
      });
      M.head("What one is worth", ...CHANNELS.map(([name]) => name));
      const both = (label, key, f, s, group) => M.group(group).line(label, key, CHANNELS.map(([, k]) => I(f(k), s)));
      both("Share who stay, from one later quarter to the next", "later", (k) => `=AVERAGE({step-${k}:E>G})`, "inputShare", "worth");
      both("Quarters that one pays for, in the first six", "six", (k) => `=SUM({stay-${k}:B>G})`, "inputDecimal", "worth");
      both("Quarters after that", "tail", (k) => `={stay-${k}:G}*{later}/(1-{later})`, "inputDecimal", "worth");
      both("!What one is worth to us", "worth", () => "=({six}+{tail})*{F!gain:B}", "input", "worth");
      both("What it cost to win one", "cost", (k) => `={F!spend-${k}:B}/SUM({F!${k}0..${k}5:B})`, "input", "ratio");
      both("Worth, for each dollar spent", "ratio", () => "={worth}/{cost}", "inputDecimal", "ratio");
      both("Quarters until one has paid for itself", "back", (k) => `=IFERROR(MATCH({cost},{sofar-${k}:B>G},1),0)+1`, "inputNumber", "ratio");
      M.gap().group("trend").head("Is it getting better or worse?", "5 ago", "4 ago", "3 ago", "2 ago", "1 ago");
      CHANNELS.forEach(([name, k]) => M.line(`${name}: still with us after one quarter, lot by lot`, `trend-${k}`, across(5, (n) => `={F!${k}${n}:C}/{F!${k}${n}:B}`, "inputShare")));
      M.gap().group("say").line("!Where the next $100,000 should go, and why", "do", [say("To partners. Each costs more to win and stays far longer. Advertising looks cheap only on the day we pay for it, and its newest lots are leaving sooner than the old ones.", 10)]);
      // The one formula that needs its row's own neighbour: what's been left so far.
      for (const m of M.marks) m.cell.f = String(m.cell.f).replace("{ROW}", String((m.key?.startsWith("sofar-") ? M.at[m.key.replace("sofar", "stay")] : 0)));
      return [M, F];
    },
    parts: () => [
      ["stay", "Who's still here", "Like compared with like, at every age.", "For each age, add up those still here in the lots that are old enough, and divide by how many those same lots began with. The young lots mustn't be in the bottom half if they aren't in the top.", "the first two lines of each block"],
      ["worth", "What one is worth", "The six quarters we've seen, and the tail that we haven't.", "One we won pays a full quarter at first and then a shrinking share of one. Add those shares, add the tail, and multiply by what a customer leaves us.", "What one is worth"],
      ["ratio", "Against what it cost", "And there it is: the cheap ones are dear.", "Spending over the number won. Then the worth over that. Then the first quarter in which what they've left us covers what they cost.", "the last three lines of that block"],
      ["trend", "Better or worse?", "Lot by lot, and one of the two is going the wrong way.", "One quarter on, over the start, for each lot by itself.", "Is it getting better or worse?"],
      ["say", "Where the money goes", "A decision with the reason beside it.", "Say where the next money should go.", "the last line"],
    ],
  });

  // ---- whom to hire, and when

  /** The cheapest set of hires that meets every target, by trying them all. */
  function cheapest({ reps, quota, targets, leave, pay, fee }) {
    let best = null;
    const go = (k, full, second, hires, cost) => {
      if (best && cost >= best.cost) return;
      if (k === 6) { best = { cost, hires }; return; }
      const now = full - leave[k];
      if (now * quota + second * quota * 0.5 < targets[k] - 1e-6) return;
      for (let h = 0; h <= 4; h++) go(k + 1, now + second, h, [...hires, h], cost + (now + second + h) * pay + h * fee);
    };
    go(0, reps, 0, [], 0);
    return best;
  }
  const hiring = makeBook({
    name: "Whom to hire, and when", title: () => "Whom to hire, and when", also: { F: "What we know" },
    roll(d) {
      for (let k = 0; k < 500; k++) {
        const v = { reps: d.int(7, 10), quota: d.int(9, 13) * 10000, leave: d.shuffle([0, 1, 0, 1, 1]), pay: d.int(24, 30) * 1000, fee: d.int(14, 22) * 1000, grow: d.int(7, 11) / 100, each: d.int(34, 46), helpPay: d.int(15, 19) * 1000, more: d.int(5, 8) / 100 };
        v.leave = [0, ...v.leave];
        v.targets = Array.from({ length: 6 }, (_, n) => near(v.reps * v.quota * 0.93 * (1 + v.grow) ** n, 10000));
        const best = cheapest(v);
        if (best && total(best.hires) >= 4 && best.hires[0] + best.hires[1] > 0) return { ...v, best };
      }
      throw new Error("nobody to hire");
    },
    pages(x) {
      const { v } = x;
      const now = x.c.customers;
      const people = Array.from({ length: 7 }, (_, n) => Math.round(now * (1 + v.more) ** n));
      const F = sheet("What we know", [62, 13, 13, 13, 13, 13, 13, 13], [0, 1], true).title("What we know").note("Dollars.").head("Selling", ...QUARTERS(6));
      F.line("New sales that we've promised the board", "target", v.targets.map((n) => c(n, "usd"))).line("Salespeople we expect to leave, on the first day of the quarter", "leave", v.leave.map((n) => c(n))).gap();
      F.line("Salespeople today, all of them fully working", "reps", [c(v.reps)]).line("What a fully working one sells, a quarter", "quota", [c(v.quota, "usd")]).line("What a new one sells in the first quarter, as a share of that", "r1", [c(0, "share")]).line("And in the second quarter. From the third on, all of it", "r2", [c(0.5, "share")]).line("Pay and all that goes with it, each, a quarter", "pay", [c(v.pay, "usd")]).line("The recruiter's fee, each hire", "fee", [c(v.fee, "usd")]).gap();
      F.head("Helping customers", ...QUARTERS(6), "Q7").line("Customers we expect", "people", people.map((n) => c(n))).line("Customers that one support person can look after", "each", [c(v.each)]).line("Support people today", "help", [c(Math.ceil(people[0] / v.each))]).line("Pay and all that goes with it, each, a quarter", "helppay", [c(v.helpPay, "usd")]).gap();
      F.text("Hires start on the first day of the quarter. Those who leave are always from among the fully working, as they're the ones who get offers. A support person needs a quarter to learn the product, so they have to start a quarter before they're needed. Nobody leaves support. It's a mystery, and I don't ask.");

      const M = sheet("Model", [54, 13, 13, 13, 13, 13, 13, 14], [2, 1]).title("Whom to hire, and when").note("Dollars. Yellow is yours. The first line is your decision, and everything else follows from it.").head("Selling", ...QUARTERS(6), "In all");
      const whole = (n) => Number.isInteger(n) && n >= 0 && n < 20;
      M.group("hires").line("!Salespeople hired", "hire", [...v.best.hires.map((n) => own(n, "inputNumber", whole)), I("=SUM({hire:B>G})", "inputNumber")]).group("team");
      M.line("In their first quarter", "first", across(6, "={hire}", "inputNumber")).line("In their second quarter", "second", across(6, (k) => (k ? "={first:-1}" : "0"), "inputNumber"));
      M.line("Fully working", "full", across(6, (k) => (k ? "={full:-1}+{second:-1}-{F!leave}" : "={F!reps:B}-{F!leave}"), "inputNumber")).line("Salespeople in all", "team", across(6, "={first}+{second}+{full}", "inputNumber"));
      M.group("sell").line("What they can sell", "can", [...across(6, "={F!quota:B}*({full}+{second}*{F!r2:B}+{first}*{F!r1:B})", "input"), I("=SUM({can:B>G})", "input")]).line("What we've promised", "target", [...across(6, "={F!target}", "input"), I("=SUM({target:B>G})", "input")]).line("!To spare (or short)", "spare", across(6, "={can}-{target}", "input"));
      M.group("cost").line("Pay", "pay", [...across(6, "={team}*{F!pay:B}", "input"), I("=SUM({pay:B>G})", "input")]).line("Recruiter", "fee", [...across(6, "={hire}*{F!fee:B}", "input"), I("=SUM({fee:B>G})", "input")]).line("!Cost of selling", "cost", [...across(6, "={pay}+{fee}", "input"), I("=SUM({cost:B>G})", "input")]).gap();
      M.group("help").head("Helping customers", ...QUARTERS(6), "In all").line("Support people needed", "need", across(6, "=ROUNDUP({F!people}/{F!each:B},0)", "inputNumber")).line("To hire this quarter, for the next one", "helphire", [...across(6, "=ROUNDUP({F!people:1}/{F!each:B},0)-{need}", "inputNumber"), I("=SUM({helphire:B>G})", "inputNumber")]).line("Their pay, the new ones included", "helppay", [...across(6, "=({need}+{helphire})*{F!helppay:B}", "input"), I("=SUM({helppay:B>G})", "input")]).gap();
      M.group("say").line("!If sales came in a fifth under, I'd", "do", [say("Stop the next round of hiring that same quarter, and let the ones who leave go unreplaced. I wouldn't let anybody go for one bad quarter.", 8)]);
      return [M, F];
    },
    parts: () => [
      ["team", "Who's in the team", "First quarter, second quarter, fully working: everybody ages properly.", "Whoever is in their first quarter now is in their second one next. Those in their second join the fully working, and the leavers come off those.", "the lines under the hires"],
      ["sell", "What they can sell", "Learners counted as learners.", "Fully working people sell all of it, those in their second quarter half, and the newest nothing.", "What they can sell"],
      ["cost", "What it costs", "Pay and fees, all along.", "Everybody's paid from the first day, whether they sell or not. The fee comes once.", "Pay and Recruiter"],
      ["help", "Support", "One quarter ahead, and rounded up, as nobody will cut a person in half.", "Customers over how many each can look after, rounded up. Then hire now for what's needed next quarter.", "Helping customers"],
      ["say", "If it goes wrong", "Good: decided while it's quiet.", "Say what you'd do.", "the last line"],
    ],
    extra({ x, value, want }) {
      const { v } = x;
      const hires = [1, 2, 3, 4, 5, 6].map((k) => value("hire", k));
      if (hires.every((h) => h === null)) return [part("The hires themselves", 0, "You haven't hired anybody. It's cheap, and it won't work.", "Model, the first line")];
      const short = [1, 2, 3, 4, 5, 6].filter((k) => want("spare", k) < -1);
      const over = want("cost", 7) / v.best.cost - 1;
      return [part("The hires themselves", short.length ? 0.45 * (1 - short.length / 6) : over < 0.015 ? 1 : over < 0.06 ? 0.85 : over < 0.14 ? 0.6 : 0.4,
        short.length ? `We'd miss what we promised in ${short.map((k) => `Q${k}`).join(", ")}. Somebody you hire today sells nothing until next quarter and only half then, so count back two quarters from the gap.` : over < 0.015 ? "Every target met, and it can't be done for less." : `Every target's met, and it costs ${x.pct(over, 1)} more than it needs to. Look for people who are hired before they're needed, or too late in the plan to be any use.`, "Model, the first line")];
    },
  });

  // ---- three statements that hold together

  /** The same year, worked out by hand, for the "what if" lines and for the tests. */
  function year(b, a, n = 4) {
    let s = { ...b };
    const out = [];
    for (let k = 0; k < n; k++) {
      const revenue = s.revenue * (1 + a.growth);
      const costs = revenue * (a.service + a.selling + a.research + a.admin);
      const operating = revenue - costs - a.wear;
      const interest = s.debt * a.rate;
      const tax = Math.max(0, operating - interest) * a.tax;
      const net = operating - interest - tax;
      const [receivables, payables, deferred, debt] = [(revenue * a.days) / 91, (costs * a.owe) / 91, revenue * a.ahead, s.debt + a.borrow];
      const change = net + a.wear - (receivables - s.receivables) + (payables - s.payables) + (deferred - s.deferred) - a.kit + a.borrow;
      s = { ...s, revenue, receivables, payables, deferred, debt, equipment: s.equipment + a.kit - a.wear, owners: s.owners + net, cash: s.cash + change };
      out.push({ ...s, operating, net, change });
    }
    return out;
  }
  function threeOf(x) {
    const q = last(x);
    const n = x.papers.closed;
    const b = { revenue: q.revenue, cash: q.cash, receivables: q.receivables, equipment: q.equipment, elseOwn: q.assets - q.cash - q.receivables - q.equipment, payables: q.payables, deferred: q.deferred, debt: q.debt, elseOwe: q.liabilities - q.payables - q.deferred - q.debt, owners: q.assets - q.liabilities };
    const share = (v) => Math.round((v / q.revenue) * 200) / 200;
    const was = x.papers.quarter(n - 3).revenue;
    const a = { growth: Math.max(-0.03, Math.min(0.09, Math.round(((q.revenue / was) ** (1 / 3) - 1) * 200) / 200)), service: share(q.service), selling: share(q.selling), research: share(q.research - q.depreciation), admin: share(q.admin), wear: Math.round(q.depreciation), rate: 0.02, tax: 0.25, kit: Math.max(40, Math.round((q.depreciation * 1.1) / 10) * 10), borrow: q.debt > 100 ? -Math.round(q.debt * 0.02) : 0 };
    const costs = q.revenue * (a.service + a.selling + a.research + a.admin);
    Object.assign(a, { days: Math.round((q.receivables / q.revenue) * 91), owe: Math.round((q.payables / costs) * 91), ahead: Math.round((q.deferred / q.revenue) * 100) / 100 });
    return { q, b, a };
  }
  const GUESSES = [["Growth in revenue, a quarter", "growth", "inputShare"], ["Cost of service, share of revenue", "service", "inputShare"], ["Sales and marketing, share of revenue", "selling", "inputShare"], ["Research and development, share of revenue, without depreciation", "research", "inputShare"], ["General and administrative, share of revenue", "admin", "inputShare"], ["Depreciation, a quarter", "wear", "inputInt"], ["Interest, a quarter, on what we owed at its start", "rate", "inputShare"], ["Tax on profit. None on a loss", "tax", "inputShare"],
    ["Days that customers take to pay", "days", "inputNumber"], ["Days that we take to pay suppliers, out of the four costs above", "owe", "inputNumber"], ["Deferred revenue, as a multiple of the quarter's revenue", "ahead", "inputDecimal"], ["Equipment bought, a quarter", "kit", "inputInt"], ["Borrowed, a quarter (repaid has a minus)", "borrow", "inputInt"]];
  const three = makeBook({
    name: "Three statements that hold together", title: (x) => `Three statements from ${last(x).label}`, also: { F: "How it hangs together" },
    pages(x) {
      const { q, b, a } = threeOf(x);
      const M = sheet("Model", [62, 13, 13, 13, 13, 13], [2, 1]).title("Three statements that hold together").note("Thousands of dollars. Yellow is yours. The guesses are filled in, and you may change them to see what happens. Put them back before you hand it in.");
      M.head("The guesses", "");
      for (const [label, key, s] of GUESSES) M.line(label, `g-${key}`, [given(a[key], s)]);
      M.gap().head("Income statement", q.label, ...QUARTERS(4)).group("income");
      const run = (label, key, f, first = null) => M.line(label, key, [first === null ? null : c(first), ...across(4, f, "inputInt")]);
      run("Revenue", "revenue", "={revenue:-1}*(1+{g-growth:B})", b.revenue);
      for (const [label, key] of [["Cost of service", "service"], ["Sales and marketing", "selling"], ["Research and development", "research"], ["General and administrative", "admin"]]) run(label, key, `=-{revenue}*{g-${key}:B}`);
      run("Depreciation", "wear", "=-{g-wear:B}");
      run("!Operating result", "operating", "=SUM({revenue}:{wear})");
      run("Interest", "interest", "=-{debt:-1}*{g-rate:B}");
      run("Tax", "tax", "=-MAX(0,{operating}+{interest})*{g-tax:B}");
      run("!Net result", "net", "={operating}+{interest}+{tax}");
      M.gap().head("Cash flow", "", ...QUARTERS(4)).group("cash");
      run("Net result, from above", "c-net", "={net}");
      run("Add the depreciation back", "c-wear", "=-{wear}");
      run("More owed to us by customers (a rise has a minus)", "c-rec", "=-({receivables}-{receivables:-1})");
      run("More owed by us to suppliers", "c-pay", "={payables}-{payables:-1}");
      run("More paid ahead by customers", "c-def", "={deferred}-{deferred:-1}");
      run("Equipment bought", "c-kit", "=-{g-kit:B}");
      run("Borrowed (or repaid)", "c-debt", "={g-borrow:B}");
      run("!Change in cash", "change", "=SUM({c-net}:{c-debt})");
      M.gap().head("Balance sheet", q.label, ...QUARTERS(4)).group("sheet");
      run("Cash and securities", "cash", "={cash:-1}+{change}", b.cash);
      run("Owed by customers", "receivables", "={revenue}*{g-days:B}/91", b.receivables);
      run("Equipment", "equipment", "={equipment:-1}-{c-kit}+{wear}", b.equipment);
      run("Everything else we own (doesn't move)", "elseown", "={elseown:-1}", b.elseOwn);
      run("!What we own", "own", "=SUM({cash}:{elseown})", q.assets);
      run("Owed to suppliers", "payables", "=-SUM({service}:{admin})*{g-owe:B}/91", b.payables);
      run("Deferred revenue", "deferred", "={revenue}*{g-ahead:B}", b.deferred);
      run("Debt", "debt", "={debt:-1}+{c-debt}", b.debt);
      run("Everything else we owe (doesn't move)", "elseowe", "={elseowe:-1}", b.elseOwe);
      run("Owners' share", "owners", "={owners:-1}+{net}", b.owners);
      run("!What we owe, and what's the owners'", "owe", "=SUM({payables}:{owners})", q.assets);
      M.group("tie");
      run("!Left over. It has to be nothing", "tie", "=ROUND({own}-{owe},2)");
      const end = (more) => Math.round(year(b, { ...a, ...more })[3].cash);
      M.gap().group("what").head("What if? Change one guess, write down the cash at the end of Q4, and put it back", "Cash, end of Q4");
      M.line("As it stands", "w0", [I("={cash:F}")]);
      M.line("Customers take 20 days longer to pay", "w1", [I(end({ days: a.days + 20 }))]);
      M.line("Revenue grows 3 points faster each quarter", "w2", [I(end({ growth: a.growth + 0.03 }))]);
      M.line("Deferred revenue falls to three quarters of that multiple", "w3", [I(end({ ahead: a.ahead * 0.75 }))]);
      const F = sheet("How it hangs together", [112], [0, 0], true).title("How it hangs together");
      ["1. Start with the income statement. Each quarter's revenue grows from the one before. Costs have a minus sign, so that you can simply add everything up.", "2. Leave the interest until you have the debt on the balance sheet, and use what we owed at the start of the quarter. If you used the end, the sheet would chase its own tail.", "3. On the balance sheet, three lines come from the guesses: what customers owe, what we owe suppliers, and deferred revenue. Two come from the line before: equipment (plus bought, less worn out) and debt. The owners' share grows by the net result.", "4. The cash flow explains the difference between two balance sheets. It begins with the net result, and then undoes everything that wasn't cash.", "5. Cash is last. It's last quarter's cash plus the change. Never type it, and never make it whatever is needed to balance. If you do that, the sheet will balance for ever and mean nothing.", "6. If it doesn't balance, take the gap and look for that number, then for half of it. Half of it means that a sign is wrong."].forEach((t) => F.text(t));
      return [M, F];
    },
    parts: () => [
      ["income", "The income statement", "Down to the net result, every quarter.", "Revenue grows from the quarter before, costs follow revenue, and interest uses the debt at the start.", "Income statement"],
      ["cash", "The cash flow", "Every line undoes something that wasn't cash.", "When customers owe us more, that's cash we haven't had, so it's a minus. When we owe more, or they pay ahead, it's a plus.", "Cash flow"],
      ["sheet", "The balance sheet", "Both halves of it.", "Days to pay turn a quarter's revenue into what's owed: revenue, times days, over 91. The owners' share moves by the net result and by nothing else.", "Balance sheet"],
      ["tie", "It balances", "Nothing left over, in all four quarters. There's no feeling like it in the whole profession.", "Take the gap and look for that number, or for half of it.", "Balance sheet, the last line"],
      ["what", "What if?", "Now you know which guess the year depends on.", "Change one guess at the top, read the cash at the bottom, write it down, and put the guess back.", "What if?"],
    ],
    extra({ grid, x, paper, moved, page, solved, book }) {
      const at = (key) => `Model!B${page.at[`g-${key}`]}`;
      const { a } = threeOf(x);
      const filled = page.at.cash && typeof grid[page.at.cash - 1]?.[5]?.v === "number";
      if (!paper?.live || moved) return [];
      const more = { [at("growth")]: String(a.growth + 0.02), [at("days")]: String(a.days + 10) };
      const [mine, theirs] = [paper.live(more), createCalc(book.sheets, { ...solved, ...more }).grid("Model")].map((g) => g[page.at.cash - 1]?.[5]?.v);
      const ok = filled && typeof mine === "number" && Math.abs(mine - theirs) <= Math.max(3, Math.abs(theirs) * 0.01);
      return [part("The model answers back", ok ? 1 : 0, ok ? "I changed two guesses at the top, and the cash at the bottom moved to where it should." : "I changed two of the guesses, and the cash at the end didn't go where it ought to. Somewhere a line has a number in it and not a formula.", "Model")];
    },
  });

  // ---- a budget round

  const TEAMS = { Sales: 0.5, Marketing: 0.4, Engineering: 0.7, Operations: 0.9, People: 0.8, Finance: 0.95 };
  // name, who asks, one-off and yearly cost as shares, months it runs this year, claimed return, must it be done
  const WISHES = [
    ["Two more salespeople", "Sales", 0.2, 2.6, 9, 7.6, false], ["A bigger stand at the trade fair", "Marketing", 1.4, 0, 0, 3.4, false], ["The security audit that our contracts call for", "Operations", 1.1, 0, 0, 0, true],
    ["A second data center, in case the first one floods", "Operations", 0.6, 1.5, 8, 2.7, false], ["A new billing system", "Finance", 1.2, 0.5, 6, 2.2, false], ["Four engineers for the reporting module", "Engineering", 0.3, 4.8, 9, 10.2, false],
    ["Somebody to look after the forty largest customers", "Operations", 0.1, 1.1, 10, 3, false], ["A new name and a new logo", "Marketing", 2.2, 0, 0, 5, false], ["Contractors to clear the list of faults", "Engineering", 1.6, 0, 0, 3.1, false],
    ["New carpets and desks", "People", 1.5, 0, 0, 0.9, false], ["The privacy training that the law requires", "People", 0.4, 0, 0, 0, true], ["Raises for the six we can't afford to lose", "People", 0, 1.2, 12, 3.3, false],
  ];
  const costOf = (w) => ({ now: w.once + (w.yearly * w.months) / 12, next: w.yearly, back: w.claim * TEAMS[w.who] });
  function bestRound(list, purse, cap) {
    let best = { back: -1 };
    const costs = list.map(costOf);
    for (let bits = 0; bits < 1 << list.length; bits++) {
      let [now, next, back, ok] = [0, 0, 0, true];
      for (let k = 0; k < list.length; k++) if (bits & (1 << k)) { now += costs[k].now; next += costs[k].next; back += costs[k].back; } else if (list[k].must) { ok = false; break; }
      if (ok && now <= purse + 1e-6 && next <= cap + 1e-6 && back > best.back) best = { back, now, next, bits };
    }
    return best;
  }
  const budget = makeBook({
    name: "The budget round", title: () => "The budget round", also: { F: "The requests" },
    roll(d, facts, papers) {
      const unit = papers ? Math.max(8, papers.quarter(papers.closed).revenue * 4 * 0.004) : 40; // in thousands
      const list = WISHES.map(([name, who, once, yearly, months, claim, must]) => {
        const j = () => d.between(0.88, 1.12);
        return { name, who, once: near(once * unit * j(), 5), yearly: near(yearly * unit * j(), 5), months, claim: near(claim * unit * j(), 5), must };
      });
      const asked = total(list.map((w) => costOf(w).now));
      const later = total(list.map((w) => w.yearly));
      const [purse, cap] = [near(asked * d.between(0.5, 0.58), 5), near(later * d.between(0.5, 0.6), 5)];
      return { list, purse, cap, best: bestRound(list, purse, cap) };
    },
    pages(x) {
      const { v } = x;
      const F = sheet("The requests", [52, 14, 13, 13, 13, 17, 12], [0, 1], true).title("What everybody asked for").note("Thousands of dollars. The return is what whoever's asking says that it'll bring in or save, a year.").head("Request", "Who's asking", "Paid once", "A year", "Months this year", "Return they claim", "No choice?");
      v.list.forEach((w, n) => F.line(w.name, `w${n}`, [w.who, c(w.once), c(w.yearly), c(w.months), c(w.claim), w.must ? "Yes" : null]));
      F.gap().head("What came of their promises before", "Share that came true");
      Object.entries(TEAMS).forEach(([name, share]) => F.line(name, `t-${name}`, [c(share, "share")]));
      F.gap().line("What we can spend this year", "purse", [c(v.purse)]).line("The most that this may add to next year's costs", "cap", [c(v.cap)]).gap();
      F.text("A salary that starts in April costs nine months this year and twelve the next. That's how a budget that fitted beautifully in December is in trouble by the following January.").text("\"No choice\" means a law or a contract. They bring in nothing, and they come first.").text("For the share that came true, somebody went back over the last three budgets and compared what was promised with what happened. It wasn't a popular week.");

      const M = sheet("Model", [52, 14, 14, 16, 16, 12, 14, 14, 14], [3, 1]).title("The budget round").note("Thousands of dollars. Yellow is yours. Put 1 if we do it and 0 if we don't.").head("Request", "Costs this year", "Costs next year", "Return they claim, less what they usually overstate", "Return for each dollar of this year's", "Do it? 1 or 0", "Spent this year", "Spent next year", "Return");
      const bits = (n) => Number(Boolean(v.best.bits & (1 << n)));
      v.list.forEach((w, n) => {
        const row = [I(`={F!w${n}:C}+{F!w${n}:D}*{F!w${n}:E}/12`), I(`={F!w${n}:D}`), I(`={F!w${n}:F}*VLOOKUP({F!w${n}:B},{F!t-Sales..t-Finance:A>B},2,FALSE)`), I(`={w${n}:D}/{w${n}:B}`, "inputDecimal"), own(bits(n), "inputNumber", (b) => b === 0 || b === 1), I(`={w${n}:B}*{w${n}:F}`), I(`={w${n}:C}*{w${n}:F}`), I(`={w${n}:D}*{w${n}:F}`)];
        M.line(w.name, `w${n}`, row);
        M.marks.slice(-row.length).forEach((m, k) => (m.group = k < 4 ? "cost" : k === 4 ? "pick" : "sum"));
      });
      M.group("sum").line("!All of what we'd do", "sum", [null, null, null, null, ...across(4, "=SUM({w0..w11})", "inputInt")]);
      M.line("What we can spend", "purse", [null, null, null, null, null, I("={F!purse:B}"), I("={F!cap:B}")]).line("!Left over", "over", [null, null, null, null, null, I("={purse}-{sum}"), I("={purse}-{sum}")]).gap();
      M.group("say").line("!What I'd say to whoever got nothing", "do", [say("That it was a good idea and there were better ones for the same money. Here's what would bring it back next year: half the cost, or proof from a small trial.", 10)]);
      return [M, F];
    },
    parts: () => [
      ["cost", "What each one really costs, and brings", "Both years, and every promise marked down by its owner's record.", "This year is what's paid once, plus the months it runs. Next year is all twelve. The return is what they claim, times the share that usually comes true for that department.", "Model, columns B to E"],
      ["sum", "Adding up the choice", "It all follows from the ones and noughts.", "Each cost times the 1 or the 0, and then the totals against what we have.", "Model, columns G to I"],
      ["say", "The people who got nothing", "They'll be back next year, and now they know how.", "Tell me what you'd say to them. That conversation is half the job.", "the last line"],
    ],
    extra({ x, value, want }) {
      const { v } = x;
      const picks = v.list.map((_, n) => value(`w${n}`, 5));
      if (picks.every((p) => p === null)) return [part("What you chose", 0, "You haven't chosen anything. That's also a budget, though not one that we can use.", "Model, column F")];
      const missed = v.list.filter((w, n) => w.must && picks[n] !== 1);
      const [over, next, back] = [want("sum", 6) - v.purse, want("sum", 7) - v.cap, want("sum", 8)];
      const share = back / v.best.back;
      const score = missed.length || over > 0.5 || next > 0.5 ? 0.25 + (missed.length ? 0 : 0.15) : share > 0.985 ? 1 : share > 0.93 ? 0.85 : share > 0.8 ? 0.65 : 0.45;
      return [part("What you chose", score, missed.length ? `You left out "${missed[0].name}". It earns nothing, and we've no choice about it.` : over > 0.5 ? `It costs $${Math.round(over)}K more than we have.` : next > 0.5 ? `It fits this year, and next year it's $${Math.round(next)}K over. The months are what caught you.` : share > 0.985 ? "The most that this money can bring in. I couldn't do better, and I've tried." : `It fits, and nothing's been forgotten. It brings in ${x.pct(share, 0)} of what the best set would. Compare what you left out with the least good thing that you kept.`, "Model, column F")];
    },
  });

  // ---- a forecast made of other people's forecasts

  const VOICES = [["Sales", "revenue", 1, [0.09, 0.14]], ["Operations", "hosting and support", -1, [-0.03, 0.02]], ["Engineering", "pay and contractors", -1, [-0.1, -0.06]], ["Marketing", "campaigns and fairs", -1, [-0.15, -0.1]], ["Everybody else", "rent, lawyers and the rest", -1, [-0.02, 0.02]]];
  const FIXES = [["Leave three open jobs empty until January", 0.028, 1], ["Cancel the autumn campaign", 0.02, 2], ["Ask the hosting company for a better price", 0.014, 3], ["Stop flying to meetings", 0.006, 1], ["Put off the office refit", 0.012, 2], ["Sell harder", 0.05, 3]];
  const rolling = makeBook({
    name: "Everybody's forecast, put right", title: () => "Everybody's forecast, put right", also: { F: "What they told us" },
    roll(d) {
      const bias = VOICES.map(([, , , [lo, hi]]) => d.between(lo, hi));
      return { said: bias.map((b) => Array.from({ length: 6 }, () => 1 + b + d.between(-0.025, 0.025))), next: bias.map((b) => [1, 2, 3].map(() => 1 + b + d.between(-0.01, 0.01))), hope: d.between(0.035, 0.05), sizes: FIXES.map(([, s]) => s * d.between(0.9, 1.1)), grow: d.int(1, 3) / 100 };
    },
    pages(x, who) {
      const { v } = x;
      const n = x.papers.closed;
      const past = Array.from({ length: 6 }, (_, k) => (n - 5 + k >= 1 ? x.papers.quarter(n - 5 + k) : null)).map((q, k, all) => q ?? all.find(Boolean));
      const get = [(q) => q.revenue, (q) => q.service, (q) => q.research, (q) => q.selling, (q) => q.admin + (q.other || 0)];
      const real = get.map((f) => past.map((q) => Math.round(f(q))));
      const said = real.map((row, i) => row.map((r, k) => Math.round(r * v.said[i][k])));
      const coming = real.map((row, i) => [1, 2, 3].map((k) => Math.round(((row[4] + row[5]) / 2) * (1 + (i ? 0.01 : v.grow)) ** k * v.next[i][k - 1])));
      const F = sheet("What they told us", [44, 13, 13, 13, 13, 13, 13], [0, 1], true).title("What they told us, and what happened").note("Thousands of dollars. Each forecast was made one quarter ahead.");
      const labels = Array.from({ length: 6 }, (_, k) => (n - 5 + k >= 1 ? x.papers.label(n - 5 + k) : "Earlier"));
      F.head("What they told us", ...labels);
      VOICES.forEach(([name, what], i) => F.line(`${name}: ${what}`, `said${i}`, said[i].map((m) => c(m))));
      F.gap().head("What happened", ...labels);
      VOICES.forEach(([name, what], i) => F.line(`${name}: ${what}, really`, `real${i}`, real[i].map((m) => c(m))));
      F.gap().head("What they tell us now", "Next quarter", "The one after", "And after that");
      VOICES.forEach(([name], i) => F.line(`${name}, now`, `next${i}`, coming[i].map((m) => c(m))));
      const sum = (i) => real[i][5] + total(coming[i].map((m) => m / (1 + total(real[i].map((r, k) => said[i][k] / r - 1)) / 6)));
      const result = sum(0) - sum(1) - sum(2) - sum(3) - sum(4);
      const target = Math.round((result + sum(0) * v.hope) / 10) * 10;
      const fixes = FIXES.map(([name], k) => ({ name, a: near((sum(0) * v.sizes[k]) / 3, 1), from: FIXES[k][2] }));
      F.gap().line("The result that we promised for the four quarters", "target", [c(target)]).gap().head("What we could do about it", "Worth a quarter", "Begins in quarter");
      fixes.forEach((f, k) => F.line(f.name, `fix${k}`, [c(f.a), c(f.from)]));
      F.text(`"Sell harder" is from ${who.sales ?? "Sales"}. Look at the first line of this tab before you count on it.`).text("The year is the quarter that's just ended, as it really was, and the three to come. Quarter 1 here is the next one, so something that begins in quarter 2 is worth two quarters.");

      const M = sheet("Model", [50, 14, 14, 14, 14, 14, 14, 15], [2, 1]).title("Everybody's forecast, put right").note("Thousands of dollars. Yellow is yours. Too high is a plus, and too low is a minus.");
      M.head("How far out they were", ...labels, "On average").group("bias");
      VOICES.forEach(([name], i) => M.line(`${name}: how far out`, `out${i}`, [...across(6, `={F!said${i}}/{F!real${i}}-1`, "inputShare"), I(`=AVERAGE({out${i}:B>G})`, "inputShare")]));
      M.gap().head("The year, put right", "Just ended", "Next quarter", "The one after", "And after that", "The year").group("right");
      VOICES.forEach(([name], i) => M.line(`${name}, put right`, `year${i}`, [I(`={F!real${i}:G}`), ...across(3, `={F!next${i}:-1}/(1+{out${i}:H})`, "inputInt"), I(`=SUM({year${i}:B>E})`)]));
      M.line("!The result", "result", across(5, "={year0}-SUM({year1}:{year4})", "inputInt")).line("If we'd believed everybody", "naive", [null, null, null, null, I("={F!real0:G}-SUM({F!real1:G}:{F!real4:G})+SUM({F!next0:B>D})-SUM({F!next1:B}:{F!next4:D})")]).gap();
      M.group("gap").head("Against what we promised", "Amount").line("What we promised", "target", [I("={F!target:B}")]).line("!Short by", "short", [I("={target}-{result:F}")]).gap();
      M.group("fix").head("What we could do", "Worth this year", "Do it? 1 or 0", "Counted");
      const worth = fixes.map((f) => f.a * (4 - f.from));
      const short = target - result;
      // The CFO takes the surest first, and never "sell harder".
      let left = short;
      const take = worth.map(() => 0);
      [0, 4, 1, 3, 2].forEach((k) => { if (left > 0) { take[k] = 1; left -= worth[k]; } });
      fixes.forEach((f, k) => {
        M.line(f.name, `f${k}`, [I(`={F!fix${k}:B}*(4-{F!fix${k}:C})`), own(take[k], "inputNumber", (b) => b === 0 || b === 1), I(`={f${k}:B}*{f${k}:C}`)]);
        M.marks.at(-2).group = "choice";
      });
      M.line("!Found", "found", [null, null, I("=SUM({f0..f5})")]).line("!Still short (or to spare, with a minus)", "still", [null, null, I("={short:B}-{found}")]).gap();
      M.group("say").line("!What I'd tell the CEO, in one sentence", "do", [say("We'll land short of what we promised unless we act now, because Sales is always a tenth too hopeful, and here are the things that close the gap.", 12)]);
      return [M, F];
    },
    parts: () => [
      ["bias", "How wrong they usually are", "Everybody's habit, as a number. Nobody's lying. They're only themselves.", "What they said over what happened, less one. Then the average of the six.", "How far out they were"],
      ["right", "The year, put right", "Each forecast divided by its owner's habit.", "If somebody always says 10% too much, divide what they say by 1.10. Don't take off 10%: it isn't quite the same. The quarter that has ended goes in as it was.", "The year, put right"],
      ["gap", "Against the promise", "Now it's a number that we can do something about.", "What we promised, less what you now expect.", "Against what we promised"],
      ["fix", "What each remedy is worth", "Counted only from when it begins.", "Worth a quarter, times the quarters that are left once it has begun.", "What we could do"],
      ["say", "One sentence", "That'll do. It says what, why, and what next.", "Write the sentence that I could say in the lift.", "the last line"],
    ],
    extra({ x, value, want }) {
      const picks = FIXES.map((_, k) => value(`f${k}`, 2));
      if (picks.every((p) => p === null)) return [part("Closing the gap", 0, "You haven't said what we'd do. A forecast with no remedy is a weather report.", "Model, What we could do")];
      const still = want("still", 3);
      const [hope, room] = [picks[5] === 1, want("short", 1)];
      const wasteful = still < -room * 0.6 && picks.filter((p) => p === 1).length > 3;
      return [part("Closing the gap", (still <= 1 ? 0.7 : 0.35) + (hope ? 0 : 0.3) - (wasteful ? 0.15 : 0), hope ? "\"Sell harder\" isn't a remedy. It's the forecast again, with a clenched fist. Look at what their forecasts have been worth." : still > 1 ? `We'd still be $${Math.round(still)}K short.` : wasteful ? "It closes the gap, and then some. Each of these hurts somebody. Don't do more than we need." : "Closed, with things that we control.", "Model, What we could do")];
    },
  });

  Object.assign(FINBOOKS, { abc, pricing, cohorts, hiring, three, budget, rolling });
  Object.assign(globalThis, { finbookYear: year, finbookThree: threeOf });
}
