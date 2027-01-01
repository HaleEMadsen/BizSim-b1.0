// The spreadsheets of the Deputy CFO's years: borrowing, a gamble taken in steps, a founder's
// two offers, buying a company, and at the end a small business to buy for yourself. How
// they're built is explained in bookmaker.js.
{
  const { makeBook, sheet, I, own, say, c, across, part, total } = bookParts;
  const K = 1000;
  const last = (x) => x.papers.quarter(x.papers.closed);
  const near = (v, to = 10) => Math.round(v / to) * to;
  const pay = (rate, n, sum) => (sum * rate) / (1 - (1 + rate) ** -n);

  // ---- borrowing

  const TERM = 20; // quarters
  const loan = makeBook({
    name: "Two banks", title: () => "Two banks", also: { F: "The offers" },
    roll: (d) => ({ a: d.pick([0.072, 0.076, 0.08]), b: d.pick([0.09, 0.094, 0.098]), fee: d.pick([0.025, 0.03, 0.035]), lines: [d.int(148, 156), d.int(162, 172), d.int(150, 160), d.int(180, 192), d.int(196, 210)].map((n) => n / 100), bad: d.pick([0.3, 0.35]) }),
    pages(x) {
      const { v } = x;
      const sum = Math.max(1000, near(last(x).revenue * 0.7, 100));
      const each = 4 * pay(v.a / 4, TERM, sum);
      const F = sheet("The offers", [66, 15, 15, 13, 13, 13], [0, 0], true).title("Two offers, for the same loan").note("Thousands of dollars.").head("", "Harbor Bank", "Greenway Lending");
      F.line("The loan", "sum", [c(sum), c(sum)]).line("Interest, a year. A quarter of it is charged each quarter", "rate", [c(v.a, "share"), c(v.b, "share")]).line("Fee, taken from the loan on the first day", "fee", [c(v.fee, "share"), c(0, "share")]).line("Paid back in equal payments, quarters", "term", [c(TERM), c(TERM)]).line("The promise: cash we make in a year, over what we pay them in a year, at least", "promise", [c(1.25, "ratio"), "None"]).line("If we break it", "broken", ["They may ask for all of it back", "It can't be"]).line("If we'd like to pay it off early", "early", ["Two years' interest", "Free"]).gap();
      F.head("Cash we'd make before paying either of them", ...[1, 2, 3, 4, 5].map((n) => `Year ${n}`)).line("What I expect", "make", v.lines.map((m) => c(near(m * each, 5)))).line("In a bad stretch, this much less, every year", "bad", [c(v.bad, "share")]).gap();
      F.text("The payment never changes, but what's inside it does. In the first quarter most of it is interest. In the last, nearly all of it is the loan itself.").text("The real cost of a loan is the rate at which everything you pay them is worth exactly what they gave you. IRR finds it for a quarter, and four of those make a year.");

      const M = sheet("Model", [52, 14, 14, 14, 14, 14, 14, 14, 14, 15, 15], [2, 1]).title("Two banks").note("Thousands of dollars. Yellow is yours. Payments are plain numbers here, without a minus, except in the last two columns.").head("The two side by side", "Harbor", "Greenway").group("side");
      const two = (label, key, f, s = "inputInt") => M.line(label, key, across(2, f, s));
      two("What reaches our account", "gets", "={F!sum}*(1-{F!fee})");
      two("Payment each quarter", "pay", "=-PMT({F!rate}/4,{F!term},{F!sum})", "inputDecimal");
      two("Interest over the whole of it", "interest", "={pay}*{F!term}-{F!sum}");
      two("Interest and the fee together", "all", "={interest}+{F!sum}*{F!fee}");
      M.line("The real cost, a year", "real", ["J", "K"].map((k) => I(`=4*IRR({t0..t20:${k}})`, "inputShare"))).gap();
      M.group("table").head("Quarter by quarter", "Harbor: owed at the start", "Interest", "Paid off", "Owed at the end", "Greenway: owed at the start", "Interest", "Paid off", "Owed at the end", "Harbor: in and out", "Greenway: in and out");
      M.line("Quarter 0, the day it arrives", "t0", [null, null, null, I("={F!sum:B}"), null, null, null, I("={F!sum:C}"), I("={gets:B}"), I("={gets:C}")]);
      for (let k = 1; k <= TERM; k++) {
        const up = `t${k - 1}`;
        const half = (end, open, int, off, col) => [I(`={${up}:${end}}`.replace(/:(\w)\}/, `:${end}}`)), I(`={t${k}:${open}}*{F!rate:${col}}/4`, "inputDecimal"), I(`={pay:${col}}-{t${k}:${int}}`, "inputDecimal"), I(`={t${k}:${open}}-{t${k}:${off}}`)];
        M.line(`Quarter ${k}`, `t${k}`, [...half("E", "B", "C", "D", "B"), ...half("I", "F", "G", "H", "C"), I("=-{pay:B}", "inputDecimal"), I("=-{pay:C}", "inputDecimal")]);
      }
      M.gap().group("cover").head("Can we keep Harbor's promise?", ...[1, 2, 3, 4, 5].map((n) => `Year ${n}`));
      M.line("Cash over payments, as I expect it", "cover", across(5, "={F!make}/(4*{pay:B})", "inputDecimal")).line("Cash over payments, in the bad stretch", "worse", across(5, "={cover}*(1-{F!bad:B})", "inputDecimal")).line("Years in which we'd break the promise, if it's bad", "breaks", [I("=COUNTIF({worse:B>F},\"<\"&{F!promise:B})", "inputNumber")]);
      M.line("The most we could borrow from Harbor and keep it, even then", "most", [I("=PV({F!rate:B}/4,{F!term:B},-MIN({F!make:B>F})*(1-{F!bad:B})/{F!promise:B}/4)")]).gap();
      M.group("say").line("!What I'd sign, and what I'd ask them to change", "do", [say("Harbor, for the smaller amount that keeps the promise even in a bad stretch. I'd ask them to test it once a year, and to give us a quarter to mend it before they may do anything.", 14)]);
      return [M, F];
    },
    parts: () => [
      ["side", "The two side by side", "Payments, interest, the fee, and what it all really costs.", "PMT wants the rate for a quarter, the number of quarters and the loan. Then the real cost: IRR over what comes in and what goes out, times four.", "The two side by side"],
      ["table", "Quarter by quarter", "It runs down to nothing on the last line, and that's how you know that it's right.", "Interest is on what's owed at the start. What's left of the payment pays off the loan. In quarter 0 money comes in, and after that it only goes out. The last line has to end at nothing.", "Quarter by quarter"],
      ["cover", "The promise", "Good years, bad years, and how much we could borrow and sleep.", "A year's cash over four payments. Then the same with the bad stretch taken off. Work backwards for the last one: the worst year's cash, over the promise, over four, is a payment that we could always make. PV turns a payment into a loan.", "Can we keep Harbor's promise?"],
      ["say", "What we should sign", "An answer, and something to ask for. They always expect to be asked.", "Say which, how much, and what you'd want changed.", "the last line"],
    ],
  });

  // ---- a gamble, taken in steps

  const RESULTS = ["A big success", "Middling", "A flop"];
  function gamble(v) {
    const ev = (p, late = 1) => total(p.map((n, k) => n * v.values[k])) * late;
    const both = v.odds.map((p, k) => p * v.good[k]);
    const g = total(both);
    const [after, bad] = [both.map((n) => n / g), v.odds.map((p, k) => (p * (1 - v.good[k])) / (1 - g))];
    const late = 1 - v.late;
    return { now: ev(v.odds), g, up: ev(after) * late, down: ev(bad) * late, pilot: g * Math.max(0, ev(after) * late) + (1 - g) * Math.max(0, ev(bad) * late) - v.trial };
  }
  const tree = makeBook({
    name: "All at once, or in steps", title: () => "All at once, or in steps", also: { F: "What we know" },
    roll(d, facts, papers) {
      const unit = papers ? Math.max(400, near(papers.quarter(papers.closed).revenue * 0.35, 50)) : 1000;
      for (let k = 0; k < 2000; k++) {
        const odds = [d.pick([0.2, 0.25, 0.3]), d.pick([0.3, 0.35, 0.4])];
        const v = { odds: [...odds, Math.round((1 - odds[0] - odds[1]) * 100) / 100], values: [near(unit * d.between(3.2, 4.4), 50), near(unit * d.between(0.2, 0.5), 50), -near(unit * d.between(1.5, 2.1), 50)], good: [d.pick([0.85, 0.9]), d.pick([0.55, 0.6]), d.pick([0.15, 0.2, 0.25])], trial: near(unit * d.between(0.08, 0.14), 10), late: d.pick([0.08, 0.1]), licence: near(unit * d.between(0.25, 0.42), 10) };
        const g = gamble(v);
        if (g.now > unit * 0.03 && g.now < v.licence && g.pilot > v.licence * 1.12 && g.down < 0) return v;
      }
      throw new Error("no such gamble");
    },
    pages(x, who) {
      const { v } = x;
      const q = last(x);
      const F = sheet("What we know", [66, 15, 15, 15], [0, 0], true).title("Selling to dentists").note("Thousands of dollars, brought back to today, with the cost of launching taken off.").head("If we launch", ...RESULTS).line("How likely", "odds", v.odds.map((p) => c(p, "share"))).line("What it's worth to us", "worth", v.values.map((n) => c(n))).gap();
      F.head("If we try it in one city first", ...RESULTS).line("The chance that the trial looks good, when the truth is", "good", v.good.map((p) => c(p, "share"))).gap();
      F.head("Other things to know", "").line("What the trial costs", "trial", [c(v.trial)]).line("What waiting for it takes off everything that follows", "late", [c(v.late, "share")]).line("What another firm would pay us today to do it instead of us", "licence", [c(v.licence)]).line("Our cash and securities", "cash", [c(q.cash)]).gap();
      F.text(`The odds are ${who.development ?? "Corporate Development"}'s, from eleven launches by firms like ours. The values are ${who.sales ?? "Sales"}'s, and I've cut them by a third.`).text("A trial isn't an oracle. A good product can have a bad month in the wrong city, and a bad one can be carried by one enthusiastic dentist. So after a good trial the odds are better, and they aren't certain. You have to work out how much better.");

      const M = sheet("Model", [62, 15, 15, 15, 15], [2, 1]).title("All at once, or in steps").note("Thousands of dollars. Yellow is yours.").group("now").head("Launch everywhere now", "");
      M.line("What it's worth on average", "now", [I("=SUMPRODUCT({F!odds:B>D},{F!worth:B>D})")]).line("The worst that can happen", "worst", [I("=MIN({F!worth:B>D})")]).line("That, as a share of our cash", "worstshare", [I("=-{worst}/{F!cash:B}", "inputShare")]).gap();
      M.group("odds").head("What the trial would tell us", ...RESULTS, "In all");
      const row = (label, key, f, s = "inputShare", sum = true) => M.line(label, key, [...across(3, f, s), sum ? I(`=SUM({${key}:B>D})`, s) : null]);
      row("It looks good, and the truth is", "gg", "={F!odds}*{F!good}");
      row("It looks bad, and the truth is", "bb", "={F!odds}*(1-{F!good})");
      row("After a good trial, the odds are", "ga", "={gg}/{gg:E}");
      row("After a bad trial, the odds are", "ba", "={bb}/{bb:E}");
      M.gap().group("steps").head("Then what?", "After a good trial", "After a bad one");
      M.line("Launching is then worth, on average, with the delay", "then", [I("=SUMPRODUCT({ga:B>D},{F!worth:B>D})*(1-{F!late:B})"), I("=SUMPRODUCT({ba:B>D},{F!worth:B>D})*(1-{F!late:B})")]).line("So we'd get, as we may also stop", "max", across(2, "=MAX(0,{then})", "inputInt"));
      M.line("Trying it first is worth, less the trial", "pilot", [I("={gg:E}*{max:B}+{bb:E}*{max:C}-{F!trial:B}")]).line("The worst that can happen that way", "pilotworst", [I("=MIN({F!worth:B>D})*(1-{F!late:B})-{F!trial:B}")]).line("The chance of that", "pilotodds", [I("={gg:D}", "inputShare")]).gap();
      M.group("choose").head("Side by side", "Launch now", "Try it first", "Let them do it").line("Worth, on average", "side", [I("={now:B}"), I("={pilot:B}"), I("={F!licence:B}")]).line("The chance of a flop that we've paid for in full", "flop", [I("={F!odds:D}", "inputShare"), I("={gg:D}", "inputShare"), I("0", "inputShare")]);
      M.line("What the trial is worth to us, above the next best thing", "info", [I("={side:C}-MAX({side:B},{side:D})")]).line("The chance of a big success at which launching now would only match letting them do it, with middling as it is", "even", [I("=({F!licence:B}-{F!odds:C}*{F!worth:C}-(1-{F!odds:C})*{F!worth:D})/({F!worth:B}-{F!worth:D})", "inputShare")]).gap();
      M.group("say").line("!What I'd do, and what result would make us stop", "do", [say("Try it first. If the city doesn't reach the number we've written down today within two quarters, we stop, whoever's idea it was, and we sell it to the firm that asked.", 14)]);
      return [M, F];
    },
    parts: () => [
      ["now", "All at once", "The average, and the worst. You need both, because nobody ever lives through the average.", "Each value times its chance, added up. The worst is simply the worst.", "Launch everywhere now"],
      ["odds", "What the trial would tell us", "That's how evidence works, and hardly anybody does the sum.", "First multiply: the chance that it's true, times the chance that the trial looks good when it is. Add those up for how often a trial looks good at all. Then divide each by that.", "What the trial would tell us"],
      ["steps", "Being allowed to stop", "The right to stop, priced.", "Use the new odds to value the launch again. If it's under nothing, we wouldn't do it, so it counts as nothing. Then weigh the two by how often each happens, and take off the trial.", "Then what?"],
      ["choose", "Side by side", "Three choices on one line, and what the trial is worth.", "Bring the three down here. The trial is worth what it adds to the best of the other two.", "Side by side"],
      ["say", "What we should do", "And the point at which we'd stop, written down beforehand. That's what makes it a trial and not a slow launch.", "Say what you'd do, and what result would stop it.", "the last line"],
    ],
  });

  // ---- a founder's two offers

  const funding = makeBook({
    name: "Two term sheets", title: () => "Two term sheets", also: { F: "The offers" },
    /** Drawn until the grander offer is the better one only if the firm is sold for a fortune. */
    roll(d) {
      for (let k = 0; k < 500; k++) {
        const sum = d.int(8, 12) * 500;
        const v = { sum, north: near(sum * d.between(5, 6.6), 500), south: near(sum * d.between(3.5, 4.2), 500), poolA: d.pick([0.12, 0.13, 0.14]), poolB: 0.1, founders: d.int(76, 84) * 100, options: d.int(4, 7) * 100, exits: [1.5, 5, 15, 60].map((m) => near(sum * m, 500)) };
        const [a, b] = [[v.north, v.poolA], [v.south, v.poolB]].map(([pre, pool]) => (v.founders / (10000 - v.options)) * (1 - sum / (pre + sum) - pool));
        const level = a / (a - b);
        if (level > 19 && level < 48) return v;
      }
      throw new Error("no such pair of offers");
    },
    pages(x) {
      const { v } = x;
      const first = 10000 - v.founders - v.options;
      const F = sheet("The offers", [66, 16, 16, 14, 14], [0, 0], true).title("Two offers for Pennywhistle, which makes software for ferries").note("Thousands of dollars, and thousands of shares.").head("", "Northgate", "South Pier").line("What they'd put in", "sum", [c(v.sum), c(v.sum)]).line("What they say it's worth before that", "pre", [c(v.north), c(v.south)]).line("Shares set aside for staff, as a share of everything afterwards", "pool", [c(v.poolA, "share"), c(v.poolB, "share")]).line("When it's sold, they first get back", "first", ["All they put in", "All they put in, or their share if that's more"]).line("And after that", "then", ["Their share of the rest as well", "Nothing more"]).gap();
      F.head("Who owns it today", "Shares").line("The two founders", "founders", [c(v.founders)]).line("Friends who helped at the start", "friends", [c(first)]).line("Set aside for staff", "staff", [c(v.options)]).line("All of it", "all", [c(10000)]).gap().head("It might be sold for", ...["Badly", "Modestly", "Well", "Very well"]).line("Price of the whole firm", "sale", v.exits.map((n) => c(n))).gap();
      F.text("What it's worth afterwards is what it's worth before, plus the money. The investors own what they put in, over that.").text("Both want the staff's shares topped up before they come in, so it's the founders and their friends who pay for them, and not the investors. After it, everybody's shares have to add up to the whole. Founders and friends keep the shares they have. So their shares are whatever part of the whole is left over, and that gives you the whole.").text("In a sale, everybody but the investors shares what's left in proportion to their shares.");

      const M = sheet("Model", [60, 16, 16, 14, 14], [2, 1]).title("Two term sheets").note("Thousands of dollars, and thousands of shares. Yellow is yours.").group("cap").head("Who'd own what", "Northgate", "South Pier");
      const two = (label, key, f, s = "inputInt") => M.line(label, key, across(2, f, s));
      two("What it's worth afterwards", "post", "={F!pre}+{F!sum}");
      two("The investors' share", "inv", "={F!sum}/{post}", "inputShare");
      two("All the shares there'd be", "shares", "=({F!founders:B}+{F!friends:B})/(1-{inv}-{F!pool})");
      two("New shares for the investors", "new", "={shares}*{inv}");
      two("Price of one share, in dollars", "price", "={F!sum}/{new}", "inputDecimal");
      two("The founders' share", "founders", "={F!founders:B}/{shares}", "inputShare");
      two("What they're really saying it's worth today: that price, times today's shares", "real", "={price}*{F!all:B}");
      M.gap().head("If it's sold", "Badly", "Modestly", "Well", "Very well").group("north");
      const four = (label, key, f) => M.line(label, key, across(4, f, "inputInt"));
      four("Northgate gets back what they put in", "n1", "=MIN({F!sale},{F!sum:B})");
      four("And their share of the rest", "n2", "=({F!sale}-{n1})*{inv:B}");
      four("!The founders get, with Northgate", "nf", "=({F!sale}-{n1})*{founders:B}");
      M.group("south");
      four("South Pier takes the better of the two", "s1", "=MAX(MIN({F!sale},{F!sum:C}),{F!sale}*{inv:C})");
      four("!The founders get, with South Pier", "sf", "=({F!sale}-{s1})*{founders:C}/(1-{inv:C})");
      M.group("compare");
      four("Better (or worse) with Northgate", "diff", "={nf}-{sf}");
      M.gap().line("The sale at which South Pier would rather have their share", "convert", [I("={F!sum:C}/{inv:C}")]).line("The sale at which the founders would be as well off with either", "level", [I("={founders:B}*{F!sum:B}/({founders:B}-{founders:C})")]).gap();
      M.group("say").line("!What I'd tell the founders, in plain words", "do", [say("Take the lower price with the plain terms, unless you're sure of a very large sale. The higher price is a headline, and you pay for it in every ordinary ending. Then ask South Pier to go up a little.", 14)]);
      return [M, F];
    },
    parts: () => [
      ["cap", "Who'd own what", "Right through, staff shares and all. Look at how much of the headline price the staff's shares eat.", "Worth afterwards is before plus the money. The investors own the money over that. The founders and friends keep their shares, and those are what's left once the investors and the staff have theirs.", "Who'd own what"],
      ["north", "With Northgate", "They're paid twice: first their money, and then a share as if they'd never had it.", "First they get back what they put in, or all of it if there's less. Then they share in the rest as well. The founders have their own share of that rest.", "If it's sold"],
      ["south", "With South Pier", "They have to choose, and that makes all the difference.", "They take whichever is more: their money, or their share of the whole. The others split what's left, and the founders' part of that is their share over everybody's but the investors'.", "If it's sold"],
      ["compare", "Which is better, and when", "Now it's a question about how it ends, and not about the headline.", "Subtract one from the other. The investors would rather have their share once it's worth more than their money. And the two offers are level where the founders' sums are equal, high up, where South Pier has taken their share.", "the lines under If it's sold"],
      ["say", "What we'd tell the founders", "In plain words, and they'll be grateful in about seven years.", "Tell them what you'd do. They're frightened, and they've been reading blogs.", "the last line"],
    ],
  });

  // ---- buying a company

  const merger = makeBook({
    name: "Buying Marchland", title: () => "Buying Marchland", also: { F: "What we know" },
    roll(d, facts, papers) {
      const revenue = papers ? papers.quarter(papers.closed).revenue * 4 : 20000;
      const sales = near(revenue * d.between(0.18, 0.26), 100);
      const profit = near(sales * d.between(0.1, 0.13), 10);
      const rate = d.pick([0.11, 0.12]);
      const save = near(sales * d.between(0.11, 0.14), 10);
      const alone = near((profit * 0.75 * 1.03) / (rate - 0.03), 50);
      const saved = [0.3, 0.7, 1].map((r) => save * r * 0.75);
      const pvs = saved[0] / (1 + rate) + saved[1] / (1 + rate) ** 2 + saved[2] / (1 + rate) ** 3 + saved[2] / rate / (1 + rate) ** 3;
      const joining = near(save * d.between(0.9, 1.2), 10);
      const price = near(alone + pvs * d.between(0.55, 0.68) - joining * 0.5, 100);
      return { sales, profit, rate, save, joining, price, net: near(sales * d.between(0.08, 0.14), 10), list: near(price * d.between(0.2, 0.26), 10), code: near(price * d.between(0.08, 0.12), 10), loan: d.pick([0.4, 0.5]), interest: d.pick([0.08, 0.085]), shares: d.pick([0.2, 0.25]), ours: d.int(18, 26) * 500, lose: near(sales * d.between(0.015, 0.03), 10) };
    },
    pages(x, who) {
      const { v } = x;
      const F = sheet("What we know", [66, 14, 14, 14], [0, 0], true).title("Marchland, as far as we've been shown").note("Thousands of dollars.").head("Marchland by itself", "").line("Sales, a year", "sales", [c(v.sales)]).line("Operating result, a year", "profit", [c(v.profit)]).line("Growth for ever, if nobody buys it", "grow", [c(0.03, "share")]).line("What an owner would want to earn on it", "rate", [c(v.rate, "share")]).line("Tax", "tax", [c(0.25, "share")]).gap();
      F.head("What's in it", "").line("What it owns, less what it owes, on its own books", "net", [c(v.net)]).line("Its list of customers, says the appraiser. Used up over five years", "list", [c(v.list)]).line("Its software, says the appraiser. Used up over five years", "code", [c(v.code)]).gap();
      F.head("The deal", "").line("What they're asking for all of it", "price", [c(v.price)]).line("Part we'd borrow", "loan", [c(v.loan, "share")]).line("Interest on that, a year", "interest", [c(v.interest, "share")]).line("Part we'd pay in our own shares. The rest is cash", "part", [c(v.shares, "share")]).line("Our shares today, in thousands", "ours", [c(v.ours)]).line("What one of our shares is worth, in dollars", "each", [c(Math.max(0.5, Math.round((last(x).revenue * 4 * 2.2) / v.ours * 10) / 10), "ratio")]).gap();
      F.head("Together", "Year 1", "Year 2", "Year 3 and after").line("Costs we'd save, a year, in full", "save", [c(v.save)]).line("How much of that has arrived", "arrive", [0.3, 0.7, 1].map((n) => c(n, "share"))).line("Profit lost with customers who leave because of it", "lose", [v.lose, v.lose, v.lose].map((n) => c(n))).line("Cost of joining the two, paid in year 1", "join", [c(v.joining), c(0), c(0)]).gap();
      F.text(`The savings are ${who.development ?? "Corporate Development"}'s estimate. They'd like to do this deal. They're honest, and they'd still like to do it.`).text("Goodwill is the price, less everything that you can point at. It isn't used up a little each year. It sits there until it turns out that we paid too much, and then it goes all at once.").text("For what the savings are worth, take tax off, bring each year back to today, and suppose that year 3 goes on for ever without growing.");

      const M = sheet("Model", [64, 15, 15, 15], [2, 1]).title("Buying Marchland").note("Thousands of dollars. Yellow is yours.").group("good").head("What we'd be paying for", "Amount");
      M.line("What it owns, less what it owes", "net", [I("={F!net:B}")]).line("Customers and software", "things", [I("={F!list:B}+{F!code:B}")]).line("!Goodwill", "goodwill", [I("={F!price:B}-{net}-{things}")]).line("Goodwill, as a share of the price", "goodshare", [I("={goodwill}/{F!price:B}", "inputShare")]).gap();
      M.group("result").head("What it would do to our result", "Year 1", "Year 2", "Year 3");
      const three = (label, key, f, s = "inputInt") => M.line(label, key, across(3, f, s));
      three("Marchland's operating result", "theirs", (k) => `={F!profit:B}*(1+{F!grow:B})^${k + 1}`);
      three("Costs saved", "saved", "={F!save:B}*{F!arrive}");
      three("Customers who leave", "leave", "=-{F!lose}");
      three("Joining the two", "join", "=-{F!join}");
      three("Customers and software, used up", "used", "=-{things:B}/5");
      three("Interest on the loan", "interest", "=-{F!price:B}*{F!loan:B}*{F!interest:B}");
      three("!Before tax", "before", "=SUM({theirs}:{interest})");
      three("!After tax. A loss saves us tax elsewhere", "after", "={before}*(1-{F!tax:B})").gap();
      M.group("worth").head("What it's worth to us", "Amount");
      M.line("Marchland by itself: next year's result after tax, growing for ever", "alone", [I("={F!profit:B}*(1+{F!grow:B})*(1-{F!tax:B})/({F!rate:B}-{F!grow:B})")]);
      const after = (key, col, k) => `(${key})*(1-{F!tax:B})/(1+{F!rate:B})^${k}`;
      const series = (one) => `${[["B", 1], ["C", 2], ["D", 3]].map(([col, k]) => after(one(col), col, k)).join("+")}+${after(one("D"), "D", 3)}/{F!rate:B}`;
      M.line("The savings, after tax, today", "syn", [I(`=${series((col) => `{saved:${col}}`)}`)]).line("Customers who leave, after tax, today", "gone", [I(`=${series((col) => `{leave:${col}}`)}`)]).line("Joining the two, after tax, today", "joining", [I("={join:B}*(1-{F!tax:B})/(1+{F!rate:B})")]);
      M.line("!All of it, to us", "worth", [I("=SUM({alone}:{joining})")]).line("!Richer (or poorer) at the price they ask", "gain", [I("={worth}-{F!price:B}")]).gap();
      M.group("who").head("Who gets the good of it?", "Amount").line("What we'd pay above what it's worth by itself", "premium", [I("={F!price:B}-{alone}")]).line("That, as a share of all the savings", "given", [I("={premium}/{syn}", "inputShare")]).line("How much of the savings must really arrive before we're level", "need", [I("=({F!price:B}-{alone}-{gone}-{joining})/{syn}", "inputShare")]).line("New shares that we'd hand to them, in thousands", "shares", [I("={F!price:B}*{F!part:B}/{F!each:B}")]).line("What our owners would then own of the whole", "keep", [I("={F!ours:B}/({F!ours:B}+{shares})", "inputShare")]).line("The most I'd pay, counting on half of the savings", "most", [I("={alone}+{syn}/2+{gone}+{joining}")]).gap();
      M.group("say").line("!What I'd say when they won't come down", "do", [say("Thank them and leave. At their price the sellers get half of the savings, and we get all of the work. We could pay the difference in two years, if the customers are still there.", 14)]);
      return [M, F];
    },
    parts: () => [
      ["good", "What we'd be paying for", "And there's the goodwill, sitting there like a vicar at a party.", "Price, less what it owns after its debts, less the customers and the software.", "What we'd be paying for"],
      ["result", "What it does to our result", "All six lines, for three years.", "Their result grows each year. Savings arrive in part. Customers and software are used up over five years, and the loan costs interest from the first day.", "What it would do to our result"],
      ["worth", "What it's worth to us", "By itself, with the savings, and less what goes wrong. That's the whole of buying companies.", "By itself it's next year's result after tax, over the rate less the growth. The savings are three separate years, and then year 3 for ever: that year, over the rate, brought back three years.", "What it's worth to us"],
      ["who", "Who gets the good of it?", "That's the page I'd show the board, and it's the one they never get.", "What we pay above its worth alone is a present to the sellers out of savings that we'd have to go and find. Divide the one by the other.", "Who gets the good of it?"],
      ["say", "When they won't come down", "Good. The strongest thing that a buyer owns is a coat and a pair of shoes.", "Write down what you'd say. It's easier now than at the table.", "the last line"],
    ],
  });

  // ---- a business of your own

  const TRADES = [["Halloran Heating & Air", "mends boilers and air conditioning", 1], ["Bright Coin Laundries", "runs five laundries", 0.8], ["Tern Signs", "makes signs for shops", 0.9], ["Copperfield Pest Control", "gets rid of other people's wildlife", 0.95]];
  /** What the owner says should be added back, and what a careful buyer allows. */
  const CLAIMS = [["The owner's own pay", "pay", 1, "I pay myself this. You'd be paying yourself."], ["Pay for the owner's brother-in-law, who's never been seen there", "ghost", 1, "He's family. He won't be coming with the business."], ["The boat, which is in the books as a vehicle", "boat", 1, "It's for entertaining customers. On the lake."], ["A lawsuit, settled for good", "suit", 1, "It was a one-time thing. My lawyer will show you the papers."], ["Repairs to the vans, which \"were unusually bad this year\"", "vans", 0, "They won't need that again. The three years before were much the same, I suppose."], ["Customers who are \"about to sign\"", "soon", 0, "They're as good as mine. Yours, I mean."], ["Interest on the owner's old loan, paid off when it's sold", "debt", 1, "That goes away. You'll have your own."], ["Depreciation", "wear", 1, "It isn't cash, is it?"], ["Rent below what anyone else would pay. The owner has the building", "rent", -1, "I charge the business half of what I could get. After the sale it'd be the full rent, naturally."]];
  const owner = makeBook({
    name: "A business of your own", title: () => "A business of your own", also: { F: "What we know" },
    roll(d) {
      const [name, does, size] = d.pick(TRADES);
      const unit = d.int(90, 120) * 1000 * size;
      const by = (n, to = 100) => near(unit * n * d.between(0.9, 1.1), to);
      const v = { name, does, profit: by(0.9), pay: by(0.95), ghost: by(0.35), boat: by(0.14), suit: by(0.28), vans: by(0.2), soon: by(0.4), debt: by(0.12), wear: by(0.3), rent: by(0.24), multiple: d.pick([3.6, 3.8, 4]), bank: d.pick([0.1, 0.105, 0.11]), seller: 0.06, kit: by(0.3), wage: by(0.8), costs: by(0.28), spare: by(0.35), drop: 0.15, grow: d.pick([0.02, 0.03]) };
      const said = v.profit + v.pay + v.ghost + v.boat + v.suit + v.vans + v.soon + v.debt + v.wear;
      return { ...v, ask: near(said * v.multiple * 0.7, 5000) };
    },
    pages(x) {
      const { v } = x;
      const F = sheet("What we know", [70, 15, 74], [0, 0], true).title(v.name).note(`Dollars. It ${v.does}. The owner is 63, and has bad knees and a nice house by a lake.`).head("Last year, on the tax return", "").line("Profit", "profit", [c(v.profit, "usd")]).gap().head("What the owner says should be added back", "Amount", "What the owner says about it");
      CLAIMS.forEach(([label, key, , words]) => F.line(label, key, [c(v[key], "usd"), { v: words, s: "wrap" }]));
      F.gap().head("The deal on the table", "").line("What the owner's asking", "ask", [c(v.ask, "usd")]).line("Part the bank would lend. Ten years, paid monthly", "bankpart", [c(0.7, "share")]).line("The bank's rate, a year", "bank", [c(v.bank, "share")]).line("Part the owner would wait for. Five years, paid monthly", "sellerpart", [c(0.15, "share")]).line("The rate on that, a year", "seller", [c(v.seller, "share")]).line("The rest is your own money. Also yours: lawyers and fees", "costs", [c(v.costs, "usd")]).line("And money to leave in the business, so that it can breathe", "spare", [c(v.spare, "usd")]).gap();
      F.head("What the owner hasn't mentioned", "").line("Vans and machines to replace, a year", "kit", [c(v.kit, "usd")]).line("What you'd have to pay a manager to do the owner's work, or what your own time is worth", "wage", [c(v.wage, "usd")]).line("Growth that you'd honestly expect, a year", "grow", [c(v.grow, "share")]).line("How much worse a bad year is", "drop", [c(v.drop, "share")]).line("What the bank wants: cash over payments, at least", "need", [c(1.25, "ratio")]).gap();
      F.text("Add back only what a new owner really wouldn't pay. Something that happens every year isn't a one-off, and a customer who hasn't signed isn't a customer. If the business has been getting something too cheaply, the difference has to come off, with a minus sign.").text("The bank and the owner are both paid by the month: a twelfth of the rate, and twelve payments a year.");

      const M = sheet("Model", [70, 15, 14, 14, 14, 14, 14], [2, 1]).title("A business of your own").note(`Dollars. Yellow is yours. ${v.name}, and it's your own money this time.`).group("true").head("What does it really make?", "Add back").line("Profit on the tax return", "profit", [I("={F!profit:B}", "input")]);
      CLAIMS.forEach(([label, key, way]) => M.line(label, key, [I(way ? `=${way < 0 ? "-" : ""}{F!${key}:B}` : "0", "input")]));
      M.line("!What it makes for an owner who works there", "sde", [I("=SUM({profit}:{rent})", "input")]).line("Less a wage for that work, and vans and machines", "less", [I("=-{F!wage:B}-{F!kit:B}", "input")]).line("!What it makes for its owner's money", "free", [I("={sde}+{less}", "input")]).line("The asking price, as so many years of the first of those", "times", [I("={F!ask:B}/{sde}", "inputDecimal")]).gap();
      M.group("deal").head("At the price they ask", "Amount").line("From the bank", "bank", [I("={F!ask:B}*{F!bankpart:B}", "input")]).line("From the owner, who waits", "seller", [I("={F!ask:B}*{F!sellerpart:B}", "input")]).line("!From you, fees and breathing money included", "you", [I("={F!ask:B}-{bank}-{seller}+{F!costs:B}+{F!spare:B}", "input")]).line("Paid to the bank, a year", "paybank", [I("=-12*PMT({F!bank:B}/12,120,{bank})", "input")]).line("Paid to the owner, a year", "payseller", [I("=-12*PMT({F!seller:B}/12,60,{seller})", "input")]);
      M.line("Cash over payments", "cover", [I("={free}/({paybank}+{payseller})", "inputDecimal")]).line("Cash over payments, in a bad year", "badcover", [I("={sde}*(1-{F!drop:B})/({paybank}+{payseller})+{less}/({paybank}+{payseller})", "inputDecimal")]).line("Left for you, a year, on top of your wage", "left", [I("={free}-{paybank}-{payseller}", "input")]).line("How far the takings of an owner who works there can fall before you're putting money in", "fall", [I("={left}/{sde}", "inputShare")]).gap();
      M.group("most").head("What could you pay?", "Amount").line("The most you could pay out a year, and still please the bank in a bad year", "can", [I("=({sde}*(1-{F!drop:B})+{less})/{F!need:B}", "input")]).line("What each dollar of price costs you a year, in payments", "per", [I("=({paybank}+{payseller})/{F!ask:B}", "inputDecimal")]).line("!So the most you could pay for it", "most", [I("={can}/{per}", "input")]).gap();
      M.group("offer").line("!What I'd offer", "offer", [own(`=ROUNDDOWN({most}*0.95,-3)`, "input", (n, { want, at }) => { const most = want[at.most - 1][1].v; return n > most * 0.55 && n <= most * 1.005; })]).gap();
      M.group("five").head("Five years at your price", "Now", "Year 1", "Year 2", "Year 3", "Year 4", "Year 5").line("What it makes for an owner who works there", "s", [null, ...across(5, (k) => (k ? "={s:-1}*(1+{F!grow:B})" : "={sde:B}*(1+{F!grow:B})"), "input")]).line("A wage, vans and machines", "w", [null, ...across(5, "={less:B}", "input")]).line("Payments to the bank and the owner", "p", [null, ...across(5, "=-{offer:B}*{per:B}", "input")]).line("Cash for you", "cash", [I("=-({offer:B}*(1-{F!bankpart:B}-{F!sellerpart:B})+{F!costs:B}+{F!spare:B})", "input"), ...across(5, "=SUM({s}:{p})", "input")]);
      M.line("Sell it at the end, for as many years of takings as you paid", "sold", [null, null, null, null, null, I("={s}*{offer:B}/{sde:B}+{F!spare:B}", "input")]).line("Still owed to the bank then", "owed", [null, null, null, null, null, I("=FV({F!bank:B}/12,60,PMT({F!bank:B}/12,120,{offer:B}*{F!bankpart:B}),{offer:B}*{F!bankpart:B})", "input")]).line("!All of it, year by year", "flow", [I("={cash}", "input"), ...across(4, "={cash}", "input"), I("={cash}+{sold}+{owed}", "input")]).line("!What your money earned, a year", "earned", [I("=IRR({flow:B>G})", "inputShare")]).gap();
      M.group("say").line("!Three things I'd want to see before I signed anything", "see", [say("Three years of bank statements, and not only the tax returns. The list of customers, to see if one of them is half of it. And a month beside the owner, to find out what only the owner knows.", 14)]).line("!Would I do it?", "do", [say("At my price, yes, because it pays me a wage and pays for itself even in a bad year. At theirs, no, and I'd shake hands and mean it.", 12)]);
      return [M, F];
    },
    parts: () => [
      ["true", "What it really makes", "Every claim weighed. The vans break every year, and nobody ever sold a business without three customers who were about to sign.", "Ask of each line: would I, as the new owner, still be paying this? If I would, it stays a cost and you put 0. The rent goes the other way: it'll be dearer for you than it was for them.", "What does it really make?"],
      ["deal", "At the price they ask", "Payments, cover, and what's left for you.", "Work out the three parts of the price. Then PMT by the month, times twelve. The wage and the vans have to be paid in a bad year too, so only the takings fall.", "At the price they ask"],
      ["most", "What you could pay", "Worked backwards from the bad year. That's how people buy businesses and keep them.", "Take a bad year's cash and divide by what the bank wants. That's the most you can pay out in a year. Each dollar of price costs you so many cents a year. Divide.", "What could you pay?"],
      ["offer", "The offer", "Under what you could pay, and not insulting.", "Your offer should be under the most you could pay, and high enough that the owner will go on talking.", "What I'd offer"],
      ["five", "Five years", "In and out again, with everything on the table.", "Payments scale with your price. At the end, sell it for as many years of takings as you paid, get your breathing money back, and pay off the bank. The owner will have been paid by then.", "Five years at your price"],
      ["say", "Before you sign", "Those are good questions. Ask them in their kitchen, and not in their office.", "Say what you'd want to see, and whether you'd do it.", "the last two lines"],
    ],
  });

  Object.assign(FINBOOKS, { loan, tree, funding, merger, owner });
  globalThis.finbookGamble = gamble;
}
