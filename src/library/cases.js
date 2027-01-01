// The cases: one a year in each career, in place of a smaller job. Somebody asks a plain
// question, and the player has to decide what would answer it. What they share is that the
// figures have to be thought about, and not only worked out. Nobody says which method to use
// before it's handed in: the primer (primers.js) explains the subject, and colleagues know things.
// `year` is the year that it comes in, and `q` the quarters. Otherwise the fields are those of
// the general library and of finance-work.js.
{
  const LIBRARY = (globalThis.LIBRARY = globalThis.LIBRARY || []);
  const WORK = (globalThis.FINANCE_WORK = globalThis.FINANCE_WORK || []);
  const ceo = (id, area, rest) => LIBRARY.push({ id, area, size: 2, critical: 2, ...rest });
  const fin = (id, area, rest) => WORK.push({ id, area, size: 1, critical: 2, ...rest });
  const K = (n) => Math.round(n).toLocaleString("en-US");
  const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
  const swing = (list) => Math.sqrt(list.reduce((sum, v) => sum + (v - mean(list)) ** 2, 0) / (list.length - 1));

  // ---- the CEO's

  const DEPT = { sales: "Sales", coo: "Operations", cfo: "Finance", hr: "People & Legal" };
  const who = (x, dept) => x.n[dept] || DEPT[dept];

  const SOON = 5; // months: who counts as about to leave
  const use = (c) => c.used / c.seats;
  /** Ten of the larger customers: those who are on their way out, the noisy, the quiet and the rest. */
  function ten(x) {
    const all = x.papers.customers();
    const safe = all.filter((c) => c.left >= 15 && use(c) > 0.68);
    const out = all.filter((c) => c.left <= SOON && use(c) < 0.66).slice(0, 4);
    const add = (list, n) => out.push(...list.filter((c) => !out.includes(c)).slice(0, n));
    add([...safe].sort((a, b) => b.tickets - a.tickets), 3);
    add([...safe].sort((a, b) => a.renews - b.renews), 2);
    add(safe, 10 - out.length);
    return out.sort((a, b) => (a.name < b.name ? -1 : 1));
  }
  ceo("case-leavers", "market", { year: 1, q: [2, 3], papers: ["customers"], title: "Who's about to leave us?", concepts: ["leaving-compounds", "before-the-fire"],
    brief: (x) => `Every time that a customer leaves, somebody here says that they saw it coming. They always say it afterwards.

${who(x, "sales")} has given me ten names, and there's time to ring about four of them properly this month. Left to ourselves we'd ring whoever shouts loudest. I'd sooner ring the ones who are about to go.

Everything that we know about them is in the customer workbook. Tell me which, and how you'd know.`,
    spot: { ask: "Tick the customers that we should ring first.", rows: (x) => ten(x).map((c) => [`${c.name}, $${K(c.fee)} a month`, c.left <= SOON ? 1 : 0, c.left <= SOON ? `They pay for ${c.seats} seats and use ${c.used}, and the contract is up within ${SOON} months. They'd stopped needing us already.` : c.tickets > 5 ? `${c.tickets} tickets, and ${Math.round(use(c) * 100)}% of the seats in use. People who complain still expect something of us.` : `${Math.round(use(c) * 100)}% of the seats in use. Nothing to worry about yet.`]) },
    write: "How did you choose, how sure are you, and what would you say when they pick up the telephone?",
    looks: ["they'd stopped using it|use|using|seats|log|idle|empty", "when the contract is up|renew|contract|date|soon|expire|month", "noise isn't the same as leaving|ticket|complain|noise|loud|quiet|silent", "how sure, and what a wrong guess costs|sure|might|wrong|guess|likely|call|cost|not certain"],
    clues: [["Customer Success Lead", "People don't ring to say that they're leaving. They just stop logging in. By the time they ring, they've bought something else."], ["Account Executive", "I look at who's up for renewal. If it's ten months off, you've time. If it's next month, you're already late."]],
    views: { sales: "Ring the ones who complain. They're obviously unhappy.", coo: "The ones who complain are the ones who still use it. I'd miss them if they stopped." },
    ceo: "A customer leaves twice. First they stop using it, and some months later they stop paying. We only ever notice the second time.\n\nSo: how many of the seats that they pay for are in use, and how soon is the contract up? Those two together. The tickets fooled me for years. Somebody who complains is somebody who still hopes. You'll ring one or two who were never going to leave, and that's fine. A wasted call costs twenty minutes, and a missed one costs a customer.",
    teach: ["Leading indicator", "Customer health score", "False positive"] });

  ceo("case-training", "strategy", { year: 2, q: [5, 7], title: "Does the training work?", concepts: ["who-is-not-in-the-figures", "mend-the-cause"],
    roll: (d) => ({ cost: d.int(8, 12) * 10, big: [d.int(37, 38), 9], small: [6, d.int(23, 25)] }),
    brief: (x) => { const [yes, no] = [x.v.big[0] + x.v.small[0], x.v.big[1] + x.v.small[1]]; return `We offer new customers a day's training. Of the fifty who came last year, ${yes} are still with us. Of the fifty who didn't, ${no} are.

${who(x, "coo")} would like $${x.v.cost}K to train every customer that we sign, and says that the figures speak for themselves. In my experience figures never do that. Somebody is always moving their lips.

Here's all that we've got on those hundred. Should I pay?`; },
    table: (x) => [["", "Customers", "Still with us"], ["Large customers who came", "40", String(x.v.big[0])], ["Large customers who didn't", "10", String(x.v.big[1])], ["Small customers who came", "10", String(x.v.small[0])], ["Small customers who didn't", "40", String(x.v.small[1])]],
    pick: [["Pay for everybody: customers who were trained plainly stay", 0, "Large customers plainly stay. They also came to the training."], ["Offer it to half of the new small ones, chosen by lot, and compare after six months", 3, "It costs little, and at the end of it you know."], ["Don't pay, and stop the training altogether", 1, "We haven't shown that it's useless. We haven't shown anything."], ["Train the large ones only, since they do best with it", 0, "They do just as well without it."]],
    write: `What do the figures show, and what don't they? Explain it as you would to the head of Operations, who's proud of the training.`,
    looks: ["the large ones came, and they stay anyway|large|big|size|anyway|already", "like compared with like|same size|like with like|small ones|compare|within|each group|separate", "a fair test|half|lot|random|chosen|test|trial|pilot", "kind to whoever believes in it|might|may|still|could|good|not say|fair"],
    clues: [["Customer Success Lead", "The large ones have somebody whose job it is to go to trainings. In a small firm the owner's minding the shop."], ["Product Manager", "Nobody was ever turned away. Whoever wanted to come, came. So you've got the keen ones, mostly."]],
    views: { coo: "Eighty-something against sixty-something. What more do they want?", cfo: "I'd like to know who came before I pay for everybody." },
    ceo: "Look at the large ones by themselves: about the same, with training or without. Now the small ones: the same again. And yet put them together and training looks like a miracle. That's because the large ones came and the small ones didn't, and the large ones stay whatever we do.\n\nWhenever two groups differ, ask what else is different about them. Then, if it's cheap, toss a coin for who gets it. It's the only honest way that I know of to find out, and hardly anybody in business ever does it.",
    teach: ["Confounding factor", "Control group", "Correlation and causation"] });

  const REPS = "ABCDEF".split("");
  ceo("case-streak", "people", { year: 3, q: [9, 11], title: "The best and the worst", concepts: ["same-test-for-all", "who-is-not-in-the-figures"],
    roll: (d) => {
      const [low, star, slump] = d.shuffle([0, 1, 2, 3, 4, 5]);
      const deals = REPS.map((_, k) => Array.from({ length: 5 }, () => (k === low ? d.int(4, 7) : d.int(9, 15))));
      deals.forEach((list, k) => list.push(k === star ? d.int(18, 20) : k === slump ? d.int(5, 6) : k === low ? d.int(8, 9) : d.int(10, 14)));
      return { deals, low, star, slump };
    },
    brief: (x) => `${who(x, "sales")} wants to promote the salesperson who did best last quarter, and to "have a conversation" with the one who did worst. Both by Friday. ${who(x, "sales")} likes Fridays.

I asked for the last six quarters, and had the names taken off, so that you can't be accused of anything. These are deals signed. They all get much the same sort of customers.

Before I do something to two people's lives, look at it.`,
    table: (x) => [["", "Five ago", "Four ago", "Three ago", "Two ago", "One ago", "Last quarter"], ...x.v.deals.map((list, k) => [`Salesperson ${REPS[k]}`, ...list.map(String)])],
    spot: { ask: "Tick anybody whose record looks like more than luck, good or bad.", rows: (x) => x.v.deals.map((list, k) => [`Salesperson ${REPS[k]}`, k === x.v.low ? 1 : 0, k === x.v.low ? "Below everybody else in nearly every quarter. And last quarter was their best, so nobody noticed." : k === x.v.star ? "One splendid quarter after five ordinary ones. I'd buy them lunch and wait." : k === x.v.slump ? "One bad quarter after five ordinary ones. Everybody has one of those." : "Up and down, like most people."]) },
    write: "What do I do about the promotion, about the conversation, and about anybody else? And what would you want to know that isn't in the table?",
    looks: ["one quarter isn't a record|one quarter|single|luck|chance|six|every quarter|consisten|again|pattern", "the one that Sales missed|missed|notic|low|below|every|steady|another|instead", "why, before what|why|ask|reason|territory|help|ill|home|customers|train", "what the count leaves out|size|value|worth|profit|stay|team|not in"],
    clues: [["Sales Manager", "Everybody gets a golden quarter sooner or later. Generally it's one large customer who'd have signed with a hat stand."], ["HR Lead", "Before anybody's spoken to, I'd want to know whether something was going on at home. It usually is."]],
    views: { sales: "Winners win. You can see it in the number.", hr: "You can see one number, for one quarter. I've got a drawer full of people who were 'finished' in March and employee of the year by Christmas." },
    ceo: "Rank any six people every quarter, and somebody must come last. It isn't information. It's arithmetic.\n\nThe star had one great quarter and five ordinary ones, and the one in trouble had one bad quarter and five ordinary ones. I'd expect both of them to be ordinary again by spring, and we'd have promoted one and frightened the other for nothing. The one who needs us has been struggling for a year and a half, and had a slightly better quarter, so nobody looked. I'd start there, and I'd start by asking why.",
    teach: ["Regression to the mean", "Sample size", "Performance management"] });

  ceo("case-find-out", "strategy", { year: 4, q: [13, 15], title: "Twenty thousand dollars to find out", concepts: ["mend-the-cause", "what-you-give-up"],
    brief: (x) => `New customers sign, log in for a fortnight, and go quiet. Then, a year later, they leave. I've asked why, and I've had three answers from three people, each of them certain.

${who(x, "sales")} says that the price frightens them once the bill arrives. ${who(x, "coo")} says that it's too hard to set up. ${who(x, "hr")} says that we're signing the wrong people to begin with.

You have $20,000, six weeks, and about two hundred new customers arriving in that time. I don't want a fourth opinion. Find out which of them is right, or at least how you'd find out.`,
    split: { ask: "Of each $100, how much goes on what?", buckets: [["Ringing some who went quiet and some who didn't, and asking both the same questions", 15, 45, "Both sorts. If you only ring the quiet ones, you'll never know what was different."], ["Looking at what we already have: who set it up, who stopped, and at which step", 5, 30, "It's nearly free, and it's what people did and not what they say."], ["Trying one change on half of the new customers, chosen by lot", 30, 60, "The only one of these that can prove anything."], ["An email survey to every customer we have", 0, 10, "The quiet ones won't answer. They're quiet."], ["A consultant's report on why customers leave", 0, 5, "A fifth opinion, with a cover."]] },
    write: "Describe your plan. Which idea do you test first and how, what would you count, and what result would make you say that you were wrong? Settle that now, before we start.",
    looks: ["some get it and some don't|half|group|compare|control|lot|random|without", "one thing counted, chosen beforehand|count|measure|week|log|active|number|still using", "what would prove it wrong|if|wrong|unless|no difference|same|less than|stop|drop", "the cheapest thing first|first|cheap|already|free|start|data|records", "six weeks is short|six weeks|short|early|time|year|not enough|sooner"],
    clues: [["Customer Success Lead", "I can tell you which step they stop at. Nobody's ever asked me for it. It's the one where they have to bring their own data."], ["Growth Specialist", "We can show two versions to two halves. We do it with buttons. I don't see why you couldn't do it with a telephone call."]],
    views: { sales: "It's the price. It's always the price. Ask anybody who didn't buy.", coo: "I've watched people set it up. I had to leave the room.", hr: "Give me the list of who signed in March, and I'll tell you which ones never needed us." },
    ceo: "Three certain people and no facts. It's the normal state of any company.\n\nI'd begin with what we have: at which step did they stop? It costs a morning. Then I'd ring ten who went quiet and ten who didn't, since what matters is what's different between them. That gives me one good suspicion. I'd put most of the money into that: half of the new ones get a person who sets it up with them, and half get what we do now, and a coin decides. We count how many are still using it in week five, and we say today how large a gap would convince us.\n\nAnd when it's done, one of those three will be right. They'll say that they always said so.",
    teach: ["Control group", "Value of information", "Pilot"] });

  const sieve = (v) => { const bad = v.claims * v.rate / 100; const caught = bad * 0.95; const wrongly = (v.claims - bad) * 0.05; return { bad, caught, wrongly, all: caught + wrongly }; };
  ceo("case-alarm", "operations", { year: 5, q: [17, 19], title: "Ninety-five percent accurate", concepts: ["odds-and-stakes", "same-test-for-all"],
    roll: (d) => ({ claims: d.int(5, 9) * 1000, rate: d.pick([1, 2]) }),
    brief: (x) => `Somebody has sold ${who(x, "cfo")} on a program which reads expense claims and rings a bell when one's crooked. It's ninety-five percent accurate. It says so on the box.

To be fair to the box, I asked what that means. It catches 95 of every 100 crooked claims, and it wrongly rings for 5 of every 100 honest ones. We handle about ${K(x.v.claims)} claims a year, and our auditors reckon that ${x.v.rate} in 100 ${x.v.rate === 1 ? "is" : "are"} crooked.

${who(x, "cfo")} wants the bell wired straight to ${who(x, "hr")}: it rings, and there's a hearing. Is that wise?`,
    calc: [["How many claims would it ring for in a year?", (x) => sieve(x.v).all, "", 3], ["When it rings, how often is the claim really crooked?", (x) => (sieve(x.v).caught / sieve(x.v).all) * 100, "%", 6]],
    pick: [["Yes: 95% is better than any of us would manage", 0, "Most of the people at those hearings would be honest. Briefly."], ["Use it as a first sieve: a person quietly checks the receipt before anybody's accused", 3, "It turns thousands of claims into a few hundred. That's what it's good for."], ["No: a thing that's usually wrong when it rings is no use to us", 1, "It's very useful. It's only not a judge."]],
    write: "Explain to the head of Finance why a program that's 95% accurate would mostly accuse the innocent.",
    looks: ["there are so many more honest ones|honest|most|rare|few|many more|innocent", "in numbers of people, and not percentages|out of|for every|hundred|claims|people|\\d", "what a false alarm costs|accus|trust|cost|hurt|leave|wrong|insult", "what it's still good for|sieve|first|check|narrow|useful|then|receipt"],
    clues: [["Controller", "I looked at last month's by hand. Nearly all of the odd ones were people who'd lost a taxi receipt."], ["Legal Counsel", "If we accuse somebody on the word of a program, and we're wrong, then I shall be busy, and you'll be poorer."]],
    views: { cfo: "Ninety-five percent! My own people aren't ninety-five percent.", hr: "And what do I say to the others? 'Sorry, you were one of the five'?" },
    ceo: (x) => { const s = sieve(x.v); return `Count people, not percentages. Of ${K(x.v.claims)} claims, about ${K(s.bad)} are crooked, and it catches ${K(s.caught)} of those. Very good. But there are ${K(x.v.claims - s.bad)} honest ones, and it rings for one in twenty of them: ${K(s.wrongly)}. So it rings ${K(s.all)} times, and it's right about ${K((s.caught / s.all) * 100)} times in a hundred.\n\nWhen what you're looking for is rare, most alarms are false, however good the alarm is. It holds for smoke, for diseases and for fraud. So you let the bell tell you where to look, and never what you'll find there.`; },
    teach: ["Base rate", "False positive", "Expense fraud"] });

  // ---- Finance's

  const fees = (x) => x.papers.customers().map((c) => c.fee).sort((a, b) => b - a);
  const middle = (list) => { const k = list.length / 2; return k % 1 ? list[Math.floor(k)] : (list[k - 1] + list[k]) / 2; };
  fin("f-typical", "books", { year: 1, q: [2, 4], papers: ["customers"], title: "Our typical customer", concepts: ["who-is-not-in-the-figures", "what-a-customer-is-worth"],
    brief: (x) => `There's a slide for the board that says "Our typical larger customer pays us $${K(mean(fees(x)))} a month". ${x.n.sales} made it, and it's correct, in the sense that a calculator was used.

I'd like to know whether there's any such customer. Open the customer workbook, take the page of larger customers, and look at what they really pay. Then tell me what the slide ought to say.`,
    calc: [["What the customer in the middle of that list pays a month, in dollars", (x) => middle(fees(x)), "$", 2], ["Share of the whole list's fees that comes from the ten largest", (x) => (fees(x).slice(0, 10).reduce((a, b) => a + b, 0) / fees(x).reduce((a, b) => a + b, 0)) * 100, "%", 3], ["How many on the list pay less than the slide's figure", (x) => fees(x).filter((v) => v < mean(fees(x))).length, "people", 2]],
    write: "What should the slide say, in a sentence or two that a director would understand? And what does this list tell us that the average hid?",
    looks: ["a few large ones pull the average up|few|large|largest|pull|top|ten|big", "the middle one is more typical|middle|median|typical|half|most", "what if one of the large ones left|left|leave|lose|risk|depend|concentrat", "one plain sentence for the board|half of|most of|say|slide|customers pay"],
    hint: "Sort the list by monthly fee. The sheet has MEDIAN, COUNTIF and SUM, and a little sorting does the rest.",
    clues: [["Account Executive", "I've never met an average customer. I've met three enormous ones, and a lot of people with eleven seats."]],
    ceo: "When one rich person walks into a bar, everybody in it is a millionaire on average, and nobody can afford another drink.\n\nAnything to do with money leans like that: pay, house prices, the size of customers. A few giants drag the average up, and most people are below it. So look at the one in the middle, and then look at the giants by themselves, because that's where the risk lives.\n\nThe slide wasn't a lie. It simply described a customer that we haven't got.",
    master: (x) => `I'd write: "Half of our larger customers pay less than $${K(middle(fees(x)))} a month, and the ten largest bring in ${Math.round((fees(x).slice(0, 10).reduce((a, b) => a + b, 0) / fees(x).reduce((a, b) => a + b, 0)) * 100)}% of what this group pays." The average is higher than the middle because a few large ones pull it up. The more useful news is the second half: losing one of those ten would hurt far more than the average suggests, so I'd want to know when each of their contracts ends.`,
    views: { sales: "It's an average. Everybody knows what an average is." },
    teach: ["Median", "Customer concentration"] });

  // Each account has a size and a habit: how far it usually strays, as a share of its size.
  const LINES = [["Cloud hosting", 42000, 0.02, "up"], ["Travel", 18000, 0.45, "wild"], ["Legal fees", 9000, 0.5, "wild"], ["Telephones", 6000, 0.015, "up"], ["Recruiting", 14000, 0.4, "calm"], ["Office rent and cleaning", 31000, 0.01, "calm"]];
  fin("f-noise", "costs", { year: 2, q: [5, 7], title: "Which of these is news?", concepts: ["why-it-differs", "big-enough-to-matter"],
    roll: (d) => ({ rows: LINES.map(([name, size, stray, now]) => {
      const was = Array.from({ length: 8 }, () => size * (1 + stray * d.between(-0.9, 0.9)));
      was[d.int(0, 3)] = size * (1 + stray); // it has been as high as this before
      was[d.int(4, 7)] = size * (1 - stray);
      const then = size * (1 + stray * (now === "up" ? d.between(4.2, 5) : now === "wild" ? d.between(0.55, 0.75) : d.between(-0.4, 0.4)));
      return { name, now, was: was.map((v) => Math.round(v / 10) * 10), then: Math.round(then / 10) * 10 };
    }) }),
    brief: (x) => `Every month ${x.n.ceo} gets a list of whatever went up, and every month somebody spends two days explaining why. Last month it was the travel bill. It was a conference. It's always a conference.

Here are six accounts: the last eight months, and the month that's just ended. Some of these move about all the time, and some hardly ever move. Which ones deserve a telephone call, and which ones should we leave in peace?`,
    table: (x) => [["", ...Array.from({ length: 8 }, (_, k) => `${8 - k} ago`), "This month"], ...x.v.rows.map((r) => [r.name, ...r.was.map(K), K(r.then)])],
    spot: { ask: "Tick the accounts that somebody should be rung about.", rows: (x) => x.v.rows.map((r) => [r.name, r.now === "up" ? 1 : 0, r.now === "up" ? `Up only ${Math.round((r.then / mean(r.was) - 1) * 100)}%, but in eight months it has hardly moved, and now it has.` : r.now === "wild" ? `Up ${Math.round((r.then / mean(r.was) - 1) * 100)}%, and it has been as high as that before. It does this.` : "An ordinary month for it."]) },
    write: "Give me a rule that a new analyst could use next month without asking anybody: when do we ring, and when do we leave it?",
    looks: ["against its own usual ups and downs|usual|normal|range|swing|up and down|vary|history|itself|deviation|spread", "not the same percentage for everybody|percent|%|same|each|every account|own", "size matters as well|large|size|dollars|worth|small|matter|least", "a rule that can be followed|if|when|more than|outside|beyond|twice|above"],
    hint: "For each account, how far does it usually stray from its own average? STDEV measures that. Then ask how many of those this month is away.",
    ceo: "Travel was up by a third or so, and it was nothing. Telephones were up by a few percent, and somebody has signed something.\n\nEverything wobbles. What you want to know is whether it has wobbled more than it usually does. Work out the average and the usual swing for each line, and ring somebody when it's more than two or three swings away. And put a floor under it, or you'll be chasing forty dollars of paper clips with great precision.\n\nDo that, and you'll ask fewer questions, and people will answer them.",
    master: "Ring when an account is more than two or three times its own usual swing away from its own average, and the difference is at least $300. Leave the rest. By that rule it's hosting and telephones this month. They rose by less than travel did, but they never move, so something has changed: a new contract, a wrong bill, or something left running. Travel and legal fees are high, and they've been that high before.",
    views: { coo: "Every month I'm asked about travel. Every month I say 'conference'.", sales: "If you ring me about taxis again, I'll bill you for the call." },
    teach: ["Standard deviation", "Variance analysis", "Materiality"] });

  const spread = (v) => 2 * Math.sqrt(((v.wrong / v.looked) * (1 - v.wrong / v.looked)) / v.looked);
  const share = (v) => v.wrong / v.looked;
  fin("f-sample", "books", { year: 3, q: [9, 11], title: "A hundred and fifty out of thousands", concepts: ["who-is-not-in-the-figures", "two-pairs-of-hands"],
    roll: (d) => ({ all: d.int(32, 48) * 100, looked: 150, wrong: d.int(10, 16), each: d.int(5, 8) * 10 }),
    brief: (x) => `We had ${K(x.v.all)} expense claims last year, and nobody has read them. I'm not proud of it. So the controller drew ${x.v.looked} out of the pile by lot and went through those. ${x.v.wrong} were wrong: a missing receipt, a dinner claimed twice, one parrot.

The wrong ones were out by $${x.v.each} each on average. ${x.n.sales} says that ${x.v.wrong} mistakes in a year is a triumph. The controller would like to read all ${K(x.v.all)}, at four minutes each.

How bad is it likely to be, how sure are we, and what do we do?`,
    calc: [["How many of the whole year's claims are probably wrong", (x) => share(x.v) * x.v.all, "", 3], ["The fewest it could reasonably be, in the whole pile", (x) => Math.max(0, share(x.v) - spread(x.v)) * x.v.all, "", 12], ["The most it could reasonably be, in the whole pile", (x) => (share(x.v) + spread(x.v)) * x.v.all, "", 8], ["What the controller's plan would take, in hours", (x) => (x.v.all * 4) / 60, "", 2]],
    write: "What do you tell Sales, what do you tell the controller, and what should we do that's cheaper than reading everything?",
    looks: ["the sample stands for the pile|sample|pile|whole|all|stand|scale|hundreds", "a range, honestly given|between|range|about|roughly|could be|sure", "the cost of looking against what it would save|hours|cost|worth|save|time|dollars", "stop it happening, or look where it's likely|large|above|limit|approve|rule|receipt|before|again|random|next"],
    hint: "For a rough range: take the share that was wrong, p, and the number you looked at, n. Then work out 2 \u00d7 the square root of p \u00d7 (1 \u2212 p) \u00f7 n. Go that far below p and that far above it.",
    clues: [["Controller", "I drew them by lot because otherwise I'd have picked the people I don't like."]],
    ceo: (x) => `Sales counted the mistakes that we found, and called them the mistakes that there are. We only looked at ${x.v.looked}. If they were fairly drawn, then the pile has something like ${K(share(x.v) * x.v.all)}, and anything from ${K((share(x.v) - spread(x.v)) * x.v.all)} to ${K((share(x.v) + spread(x.v)) * x.v.all)} wouldn't surprise me. At $${x.v.each} each, call it $${K(share(x.v) * x.v.all * x.v.each)}.\n\nThat's how every audit in the world is done. Nobody reads everything. You read a few, chosen so that nobody could guess which, and you say how far out you might be. And notice what gives you the answer: how many you looked at, and hardly at all how big the pile is.`,
    master: (x) => `To Sales: ${x.v.wrong} is what we found in ${x.v.looked}, not what there is. In the whole pile it's probably about ${K(share(x.v) * x.v.all)}. To the controller: reading them all would take ${K((x.v.all * 4) / 60)} hours to find perhaps $${K(share(x.v) * x.v.all * x.v.each)}, and most of that's spent already. I'd do three cheaper things. No receipt, no payment. Anything over $200 is read before it's paid. And we draw 150 by lot again in six months, and tell everybody now that we will.`,
    views: { sales: "It was one parrot. It was a client's." },
    teach: ["Audit sampling", "Margin of error", "Internal controls"] });

  const fitted = (v) => { const r = v.months.filter((m) => !m.odd); const [a, b] = [mean(r.map((m) => m.n)), mean(r.map((m) => m.cost))]; const slope = r.reduce((s, m) => s + (m.n - a) * (m.cost - b), 0) / r.reduce((s, m) => s + (m.n - a) ** 2, 0); return { slope, start: b - slope * a }; };
  const NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October"];
  fin("f-trend", "costs", { year: 4, q: [13, 15], title: "What should the hosting bill be?", concepts: ["fixed-and-variable", "built-on-drivers"],
    roll: (d) => { const [each, fixed, odd] = [d.int(22, 34), d.int(9, 14) * 1000, d.int(3, 6)]; let n = d.int(40, 50) * 10; const months = NAMES.map((name, k) => { n += d.int(1, 5) * 10; return { name, n, odd: k === odd, cost: Math.round((fixed + each * n + d.between(-320, 320) + (k === odd ? d.int(7, 10) * 1000 : 0)) / 10) * 10 }; }); return { months, next: n + d.int(12, 18) * 10 }; },
    brief: (x) => { const odd = x.v.months.find((m) => m.odd); return `The hosting bill goes up, and ${x.n.coo} says that it's because we've more customers. I'm sure that's so. I'd like to know how much of it is.

Here are ten months of customers and bills. You ought to know that in ${odd.name} somebody left a test system running for three weeks. They've apologized to everybody, and it won't happen again.

We expect ${x.v.next} customers by next summer. What should the bill be then? I want to be able to say "that's too much" in July and be right.`; },
    table: (x) => [["", "Customers", "Hosting bill, dollars"], ...x.v.months.map((m) => [m.name, K(m.n), K(m.cost)])],
    calc: [["What each extra customer adds to the bill, in dollars a month", (x) => fitted(x.v).slope, "$", 8], ["What the bill should be with next summer's customers, in dollars", (x) => fitted(x.v).start + fitted(x.v).slope * x.v.next, "$", 2]],
    write: "How did you get there, and what did you do about the odd month? In July the bill comes in. How far above your figure does it have to be before we ring somebody?",
    looks: ["the odd month left out, and said so|odd|test|left out|exclud|remov|without|leave out|one.?off", "all the months, and not only the first and last|all|line|trend|months|slope|fit|nine|through", "how far the bills usually stray|stray|usual|within|few hundred|range|off by|spread|normal", "the line may not hold that far|beyond|further|assum|if|same|price|change|hold|outside"],
    hint: "Put the customers in one column and the bills in the next. SLOPE and INTERCEPT draw the best line through them, or a chart will do it for you. First decide whether every month belongs there.",
    clues: [["DevOps Engineer", "There's a part that we pay whether anybody turns up or not. The rest goes by customer, more or less. Mostly more."]],
    ceo: "Two points will give you a line, and so will a ruler and a bad mood. Ten give you one that you can trust a little.\n\nYou leave out the month with the accident because you know why it was odd and that it won't come back. You don't leave out a month merely because it spoils the picture, and whichever you do, you say so.\n\nThen look at how far the real bills sit from the line. Here it's a few hundred dollars. So a bill that's two hundred over is weather, and one that's two thousand over is somebody's test system.",
    master: (x) => { const f = fitted(x.v); return `I drew the best line through nine of the ten months. I left out ${x.v.months.find((m) => m.odd).name}, because we know what happened and it won't happen again. Each extra customer adds about $${K(f.slope)} a month, on top of some $${K(f.start)} that we pay anyway. For ${x.v.next} customers that's about $${K(f.start + f.slope * x.v.next)}. The real bills have stayed within a few hundred dollars of the line, so I'd ring at $1,000 over. It assumes that the supplier's prices hold, and that we haven't guessed wrong about customers, so in July I'd put the real number of customers in first.`; },
    views: { coo: "More customers, more servers. It isn't a mystery. It's a bill." },
    teach: ["Trend line", "Fixed and variable costs", "Extrapolation"] });

  const misses = (v) => v.months.map((m) => m.real - m.said);
  const cushion = (v) => 2 * swing(misses(v)) - mean(misses(v));
  fin("f-cushion", "cash", { year: 5, q: [17, 19], title: "How much is enough?", concepts: ["a-range-not-a-number", "cash-runs-out"],
    roll: (d) => { const size = d.int(6, 9) * 10; const miss = d.shuffle([-1.9, -1.4, -1, -0.8, -0.5, -0.3, 0, 0.2, 0.5, 0.8, 1.2, 1.5]); return { rate: d.int(6, 8), held: d.int(90, 120) * 10, months: miss.map((z, k) => { const said = d.int(-10, 24) * 10; return { k: k + 1, said, real: said + Math.round(size * z + d.int(-4, 4) - 15) }; }) }; },
    brief: (x) => `We keep $${K(x.v.held)}K in an account that pays nothing, "for surprises". Nobody remembers who chose the number. Meanwhile we've borrowed from a bank at ${x.v.rate}%.

Each month we forecast how much cash will come in, less what goes out, and each month it's something else. Here's a year of it.

How much do we really need to keep by for surprises, if I'm willing to be caught short in about one month in forty? And what do we do with the rest?`,
    table: (x) => [["Month", "We forecast, $K", "It was, $K"], ...x.v.months.map((m) => [String(m.k), K(m.said), K(m.real)])],
    calc: [["On average, how much less came in than we'd forecast, in $K", (x) => -mean(misses(x.v)), "$K", 4], ["How far a month usually strays from that average (the standard deviation), in $K", (x) => swing(misses(x.v)), "$K", 6], ["What to keep by for surprises, in $K", (x) => cushion(x.v), "$K", 10]],
    write: "How much do we keep, and what do we do with the rest? Then the important part: what could happen to us that isn't anywhere in those twelve months?",
    looks: ["sized by how wrong we've been|wrong|miss|forecast|error|out by|stray|deviation|swing", "the forecast leans one way|always|lean|too hopeful|optimis|less than|average|bias", "the spare money has a use|repay|loan|debt|interest|bank|earn|invest", "twelve months don't show everything|largest customer|crisis|never|lawsuit|recession|rare|twelve|worse|credit line|biggest"],
    hint: "Take real less forecast for each month. Then you need two things from those twelve numbers: their average, and how far they spread. About one month in forty is more than two standard deviations on the bad side.",
    clues: [["Financial Planning Analyst", "We're a bit hopeful, I think. Not much. But it does always seem to be in the same direction."]],
    ceo: "Most firms choose this number by how somebody's stomach felt in 2009. You can do better, because you have a record of your own mistakes, and it's the most useful thing in the building.\n\nFirst see whether you lean. We do, a little. Then see how widely you miss. Two of those swings, plus the lean, covers nearly every month of the sort that we've had.\n\nAnd then distrust it. A year of calm weather tells you nothing about hurricanes. So I keep the cushion for ordinary bad months, and a credit line that I hope never to use for the other sort. The rest pays back the bank.",
    master: (x) => `Keep about $${K(Math.round(cushion(x.v) / 10) * 10)}K. We come in about $${K(-mean(misses(x.v)))}K below forecast on average, and a month usually strays by about $${K(swing(misses(x.v)))}K, so twice that plus our habit of hoping covers all but one month in forty or so. The rest, some $${K(x.v.held - cushion(x.v))}K, should pay back the loan at ${x.v.rate}%. But nothing really bad happened in these twelve months. If our largest customer left or we were sued, this wouldn't be enough, so before we repay I'd get the bank to agree in writing that we can borrow it back.`,
    views: { coo: "It's for surprises. If you knew how much you needed, it wouldn't be a surprise." },
    teach: ["Standard deviation", "Forecast bias", "Liquidity"] });
}
