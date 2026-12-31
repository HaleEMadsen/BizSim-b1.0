// The quarterly meeting, and the bigger one each year with the board. The heads report what
// the books show, each in their own way, argue about the quarter's hardest decision, and
// then somebody turns to you. Written from the figures, so it costs nothing to run; only
// the answer to you is Claude's.
{
  const up = (value) => (value >= 0 ? "up" : "down");
  const size = (value) => percent(Math.abs(value), Math.abs(value) < 0.1 ? 1 : 0);
  const firstOf = (text, count = 2) => text.trim().split(/(?<=[.!?]['"\u201d\u2019]?)\s+/).slice(0, count).join(" ");

  /** What each head might say, most telling first: [weight, text]. */
  function reports({ q, was, c, beat, d }) {
    const loss = q.net < 0;
    return {
      cfo: [
        [Math.abs(beat) > 0.02 ? 3 : 1, `Revenue was ${dollars(q.revenue)}, ${size(beat)} ${beat >= 0 ? "ahead of" : "short of"} plan. ${beat >= 0.02 ? "I'd rather we didn't get used to it." : beat < -0.02 ? "I'd like to talk about why, before we talk about whose fault." : "Close enough to call it a plan."}`],
        [q.operations < 0 ? 3 : 1, q.operations < 0 ? `We used ${dollars(-q.operations)} of cash in running the business. There's ${dollars(q.cash)} left. You can all divide.` : `The business brought in ${dollars(q.operations)} of cash. ${loss ? `We still show a loss of ${dollars(-q.net)}, and yes, both are true.` : "It's a pleasant thing to be able to say."}`],
        [Math.abs(q.margin - was.margin) > 0.012 ? 3 : 0.7, `Gross margin is ${percent(q.margin, 1)}, ${up(q.margin - was.margin)} from ${percent(was.margin, 1)}. ${q.margin >= was.margin ? "Serving customers costs us less of each dollar." : "Each dollar we earn is costing more to deliver."}`],
        [q.debt > 5000 ? 1.5 : 0, `We owe ${dollars(q.debt)}. It's cheap until the day that it isn't. I say it each quarter so that nobody's surprised.`],
        [(q.other ?? 0) > q.revenue * 0.03 ? 4 : 0, `There's a one-off cost of ${dollars(q.other ?? 0)} in there. I've been doing this for a while. 'One-off' tends to come round again.`],
        [c.receivables > c.rev * 0.8 ? 2 : 0, `Customers owe us ${dollars(q.receivables ?? c.receivables)}. A sale isn't a sale until it's in the bank.`],
      ],
      sales: [
        [2, q.qoq > 0.05 ? `Up ${size(q.qoq)} on last quarter! I told you. I'd like it minuted that I told you.` : q.qoq > 0.005 ? `Up ${size(q.qoq)} on last quarter. Slower than I'd like, but it's up.` : `We're ${q.qoq < -0.005 ? `down ${size(q.qoq)}` : "flat"} on last quarter. Deals aren't dying, they're sleeping. I've a list.`],
        [c.cover < 2.8 ? 3 : 1, c.cover < 2.8 ? `The pipeline's ${c.cover} times what we need. I'd be happier at three and a half. So would you.` : `The pipeline's ${c.cover} times what we need next quarter. Give me people, and I'll give you more.`],
        [c.retention < 0.97 ? 3 : c.retention > 1.03 ? 2 : 1, c.retention >= 1 ? `The customers we had a year ago pay us ${percent(c.retention)} of what they paid then. They grow all by themselves.` : `The customers we had a year ago pay us ${percent(c.retention)} of what they paid then. I'm filling a bath with the plug out.`],
        [q.selling / q.revenue > 0.5 ? 1.5 : 0.6, `Yes, we spent ${percent(q.selling / q.revenue)} of revenue on selling. ${q.yoy > 0.25 ? "Look at what it bought." : "I know how that looks next to the growth."}`],
      ],
      coo: [
        [c.uptime < 99.9 ? 3 : 1, c.uptime < 99.9 ? `Uptime was ${c.uptime}%. That's hours, not minutes. We know why, and I'm not proud of it.` : `Uptime was ${c.uptime}%. Nobody ever notices that number until it's lower.`],
        [2, `${c.tickets} tickets a month, and ${c.customers} customers. ${d.pick(["The same five questions, over and over. I'd like to fix the questions.", "People are coping. Coping isn't a plan.", "The team's quicker than last quarter, and more tired."])}`],
        [q.research / q.revenue > 0.2 ? 1.5 : 1, `We're spending ${percent(q.research / q.revenue)} of revenue on building the product. ${d.pick(["Half of it goes on things customers will never see, until they break.", "I'd defend every hour of it. Most hours. Many.", "Ask me which half is wasted. I'd love to know."])}`],
        [q.headcount > was.headcount + 4 ? 2.5 : 0, `We've added ${q.headcount - was.headcount} people in three months. Every one of them needs somebody to show them where things are. That's where our speed went.`],
      ],
      hr: [
        [q.headcount < was.headcount - 2 ? 4 : 0, `We're ${q.headcount} people, down from ${was.headcount}. The ones who stayed are doing the work of those who left, and they've noticed.`],
        [q.headcount > was.headcount + 2 ? 2.5 : 0, `We're ${q.headcount} people, up from ${was.headcount}. The new ones think that we know what we're doing. Let's not spoil it.`],
        [c.turnover > 16 ? 3 : 1, c.turnover > 16 ? `Turnover's running at ${c.turnover}% a year. People tell me it's the money. It's hardly ever the money.` : `Turnover's ${c.turnover}% a year, better than most firms like us. I'd like to know why, so that we don't break it.`],
        [1, d.pick(["Nobody's complained about anything serious this quarter. I find that slightly worrying.", "I've done nineteen exit talks since I came here. In every one, the boss was surprised.", "Two managers have never managed anyone before. I'd like to help them before we have to help their teams."])],
      ],
    };
  }

  const OPENINGS = [
    ({ date }) => `Phones away. It's ${date}, and I've read the papers, so please don't read them to me.`,
    () => "Let's begin. The usual rule: bad news first, and nobody gets shot for bringing it.",
    () => "Sit anywhere. This is the part where we find out if we were right three months ago.",
    ({ q }) => `Three months, ${dollars(q.revenue)}. Tell me what's behind it.`,
    () => "Good morning. If you agree with whatever's just been said, you needn't say so. We'll save an hour.",
    () => "I'd like to finish by eleven. I've said that every quarter, so let's surprise ourselves.",
    () => "Right. What do we know now that we didn't know three months ago?",
  ];
  const ANNUAL = [
    ({ q }) => `Welcome. For our directors: this is the end of year ${q.year}. We'll tell you what happened, what we meant to happen, and the difference.`,
    ({ q }) => `Year ${q.year}, ladies and gentlemen. The board has read the figures. I'd like them to meet the people who made them.`,
  ];

  // What you may be asked. Marked like any other writing.
  const ASKED = [
    { area: "finance", ask: () => "You've been listening. Of all the numbers you've heard, which one would you watch next quarter, and why that one?", looks: ["one number|revenue|cash|margin|churn|retention|pipeline|turnover|uptime|tickets", "why it leads the others|because|before|lead|shows|tells|predict", "what would change your mind|if|below|above|when"], ceo: "The best answers pick something that moves before revenue does: the pipeline, or customers using us less. By the time that revenue tells you something, it's history." },
    { area: "management", ask: ({ title }) => `We argued about "${title}". Somebody in this room is going to be disappointed. How would you tell them?`, looks: ["face to face and early|person|private|first|directly|before", "the reason|because|why|reason", "what they said was heard|heard|listen|understand|point|agree"], ceo: "In person, before the others hear it, with the real reason. You aren't asking them to agree. You're showing that they were listened to, so that they'll speak up next time as well." },
    { area: "strategy", ask: () => "Suppose that our cleverest rival had heard this whole meeting. What would they do on Monday?", looks: ["our weakest point|weak|slow|price|customer|support", "something specific they'd do|would|call|offer|cut|hire|build", "what we should do first|we|should|first|protect|before"], ceo: "It's the best question that I know for finding our own weak spot. They'd ring our unhappiest customers. So we ought to ring them first." },
    { area: "people", ask: () => "Did anybody not say something this morning that they ought to have? You needn't give names. Well, you may.", looks: ["noticed something unsaid|didn't|quiet|avoid|silent|nobody|unsaid|missing", "tactful, but plain|perhaps|seem|might|think|I noticed", "why it matters|because|matter|risk|cost|team"], ceo: "In most meetings the important thing is what everyone carefully walks round. If you can name it without wounding anybody, you're more use than another set of figures." },
    { area: "communication", ask: ({ q }) => `Put this whole quarter into one sentence that you could say to someone at a bus stop.${q.n > 1 ? " And not last quarter's sentence." : ""}`, looks: ["plain words|we|people|customers|money", "what changed|more|less|grew|fell|lost|won|but", "short enough to say aloud|\\."], ceo: "If you can't say it at a bus stop, we don't understand it yet. Good news with its 'but' attached: that's usually the honest sentence." },
    { area: "strategy", ask: () => "If you could stop one thing that we do, so that something else got done properly, what would you stop?", looks: ["names one thing|stop|drop|end|close|cut", "what it would free|time|money|people|instead|free", "who'd be against it|lose|cost|against|customer|mind"], ceo: "Everyone has a list of things to begin. It's rare for someone to have a list of things to end, and rarer still for them to say who will be cross about it." },
    { area: "market", ask: () => "You're a customer of ours. Your contract's up next month. Do you stay? Be the customer, not the apprentice.", looks: ["a reason from their side|I|need|use|my|our", "the price against the bother of leaving|price|cost|switch|move|pay", "what would settle it|if|unless|would|want"], ceo: "Customers don't think about us. They think about their own day, and whether we're a help or a chore in it. It's hard to remember that when you've sat in here all morning." },
    { area: "finance", ask: ({ q }) => (q.net < 0 ? "My aunt has shares. She's asked me why we lose money if we're any good. What shall I tell her?" : "My aunt has shares. She asks why, if we made a profit, she hasn't had any of it. What shall I tell her?"), looks: ["in words an aunt would use|like|money|buy|pay|spend", "spending now for later|later|future|grow|invest|customers", "when it should change|when|until|year|if|risk"], ceo: "Tell her that we're spending today's money to win customers who'll pay for years, and that it's only wise if they do stay. Then tell her how she'd know if it weren't working. She'll ask. She's sharper than half my investors." },
  ];
  const ASKED_YEARLY = [
    { area: "strategy", ask: () => "Everyone here is paid to be hopeful. You're new enough to be honest. Is this company in better shape than it was a year ago?", looks: ["a clear view|yes|no|better|worse|both", "evidence with a comparison|%|than|year|revenue|cash|customers", "a doubt|but|although|risk|worry|unless"], ceo: "A director wants a position, the best evidence for it, and the strongest thing against it. In that order, in under a minute. Nobody was ever thrown out for being clear." },
    { area: "management", ask: () => "If you had my job for a day, and could ask the CEO one question that they couldn't dodge, what would it be?", looks: ["it can't be answered with yes|what|why|how|which", "it touches something real|cash|growth|people|customer|risk|plan|decision", "why you'd ask it|because|would tell|show|find out|know"], ceo: "The good ones ask what would make me change my mind, or which decision I regret. I squirmed. That's how you can tell." },
    { area: "finance", ask: ({ q }) => `We've been told what went well. Where could this company lose the most money in the next twelve months, with ${dollars(q.cash)} in the bank?`, looks: ["one named risk|customer|debt|cost|rival|lawsuit|breach|price|recession|people", "how large|\\d|half|most|month|million|big", "what would lessen it|insur|reserve|plan|diversif|prepare|cut|hold"], ceo: "They want to know that somebody has thought about it before it happens. A named risk with a size and a plan is worth ten pages of 'uncertainties'." },
    { area: "people", ask: () => "I only meet the people round this table. You meet everybody. What do they know in the corridors that we don't know in here?", looks: ["something concrete|people|team|said|think|worry|tired|leav", "protects whoever said it|someone|some|several|without|names", "what could be done about it|could|should|ask|talk|fix"], ceo: "It's a dangerous question to be asked, and you were right to protect whoever told you. The board only ever sees what we show them. Now and then someone ought to open a window." },
  ];

  /** The whole meeting: who's there, what is said in what order, and what you're asked. */
  function planMeeting({ ledger, n, dice: d, crew, story, stories, directors, ceoStyle, used = [], events = [], manners = null }) {
    const annual = n % 4 === 0;
    const q = ledger.quarter(n);
    const was = n > 1 ? ledger.quarter(n - 1) : { margin: q.margin, headcount: 46, revenue: ledger.revenueOf(0) };
    const c = ledger.facts(n * 3);
    // facts() quotes the last closed quarter. In the meeting that is this one.
    const beat = q.revenue / q.budget - 1;
    const head = (dept) => crew.people.find((p) => p.job.rank === 3 && p.job.dept === dept);
    const ceo = crew.people.find((p) => p.job.rank === 4);
    const lines = [{ who: ceo.id, text: d.pick(annual ? ANNUAL : OPENINGS)({ q, date: ledger.nameOf(n * 3) }) }];
    const all = reports({ q, was, c, beat, d });
    const order = d.shuffle(["sales", "coo", "hr"]);
    const seats = ["cfo", "coo", "sales", "hr"].map(head);
    // How these particular people go about it: see nature.js. It has dice of its own.
    const asThey = (from, most) => manners && lines.splice(from, lines.length - from, ...Nature.round(lines.slice(from), { seats, chair: ceo, crew, d: manners, most }));
    for (const dept of ["cfo", ...(manners ? Nature.eager(order.map(head), manners).map((p) => p.job.dept) : order)]) {
      const told = all[dept].filter(([weight]) => weight > 0);
      const first = d.weighted(told, ([weight]) => weight ** 2);
      lines.push({ who: head(dept).id, text: first[1] });
      if (dept === "cfo" || (annual && d.chance(0.5))) lines.push({ who: head(dept).id, text: d.weighted(told.filter((t) => t !== first), ([weight]) => weight ** 2)[1] });
    }
    asThey(1, annual ? 3 : 2);
    const event = events.filter((e) => e.size > 1).at(-1) ?? events.at(-1);
    if (event && d.chance(0.75)) {
      const [where, effect] = d.pick(Object.entries(event.hits));
      const speaker = { capital: "cfo", cash: "cfo", costs: "cfo", revenue: "cfo", law: "hr", people: "hr", operations: "coo", product: "coo" }[where] ?? "sales";
      lines.push({ who: head(speaker).id, text: `${d.pick(["One thing from outside.", "We should mention the news.", "The world has had an effect as well."])} "${event.title}." ${effect}` });
    }
    // The decision that split them. Two get to speak, and the CEO settles it.
    const sides = d.shuffle(Object.entries(story.views)).slice(0, annual ? 3 : 2);
    lines.push({ who: ceo.id, text: `${d.pick(["Now, the awkward one.", "And then there's this.", "We have to talk about it sometime."])} "${story.title}." You've all had your say in private. Say it here.` });
    const argued = lines.length;
    for (const [dept, text] of sides) lines.push({ who: head(dept).id, text });
    asThey(argued, 1);
    const settles = lines.length;
    lines.push({ who: ceo.id, text: `${d.pick(["Thank you. Here's where I come down.", "I've heard you. This is what we're doing, and why.", "I may be wrong. But somebody has to decide."])} ${firstOf(story.ceo, 3)}` });
    // An old decision comes back to be judged by what followed.
    const echo = stories.map((s, k) => ({ s, k: k + 1 })).filter(({ s, k }) => s.later && k + s.later[0] === n).at(-1);
    if (echo) lines.push({ who: d.pick([ceo.id, head("cfo").id]), text: `${d.pick(["Something from the past.", "Let's look at an old decision, now that we know."])} "${echo.s.title}", ${echo.s.later[0]} ${echo.s.later[0] === 1 ? "quarter" : "quarters"} ago. ${echo.s.later[1]}` });
    if (annual) for (const director of d.shuffle(directors).slice(0, 1)) lines.push({ who: director.id, text: director.line({ q, beat }) });

    const bank = annual ? ASKED_YEARLY : ASKED;
    const fresh = bank.map((item, k) => ({ item, id: `${annual ? "y" : "q"}${k}` })).filter(({ id }) => !used.includes(id));
    const { item, id } = d.pick(fresh.length ? fresh : bank.map((item, k) => ({ item, id: `${annual ? "y" : "q"}${k}` })));
    const by = annual ? directors[(n / 4) % directors.length].id : d.chance(0.7) ? ceo.id : head(d.pick(["cfo", "coo", "sales", "hr"])).id;
    return {
      n, annual, title: annual ? `The annual meeting, year ${q.year}` : `Quarterly meeting, quarter ${q.inYear} of year ${q.year}`,
      present: [ceo, ...["cfo", "coo", "sales", "hr"].map(head)].map((p) => p.id).concat(annual ? directors.map((x) => x.id) : []),
      lines, settles, style: ceoStyle, echo: echo?.s.title ?? null,
      question: { id, by, area: item.area, text: item.ask({ q, title: story.title }), looks: item.looks, ceo: item.ceo },
    };
  }

  // The board, or as much of it as you'll meet. The same three all through a run.
  const LINES = [
    ({ q, beat }) => (beat >= 0 ? "I've sat on boards for thirty years, and I'm most nervous when the numbers are good. What did we stop checking?" : "You've missed your own plan. I don't mind the miss. I'd mind if next year's plan were the same one with the dates changed."),
    ({ q }) => (q.operations < 0 ? "I'd like to hear someone say how long the money lasts. Out loud, in months. It concentrates the mind." : "You're bringing in cash. Good. The next danger is thinking that it makes you clever."),
    ({ q }) => (q.yoy > 0.25 ? `Growth of ${percent(q.yoy)}. Whose growth is it, though? Yours, or the market's?` : `Growth of ${percent(q.yoy)}. That's a choice as well, you know. Do you all think that you made it?`),
  ];
  function createBoard(d, firstId, taken) {
    const NAMES = { woman: ["Margaret", "Eleanor", "Constance", "Helen", "Rosalind"], man: ["Arthur", "Howard", "Samuel", "Philip", "Edmund"], last: ["Ashworth", "Blackwood", "Castellan", "Drummond", "Okafor", "Iyer", "Lindqvist", "Marchetti"] };
    const lasts = d.shuffle(NAMES.last.filter((name) => !taken.has(name)));
    return ["Chair of the board", "Director, investor", "Director, retired founder"].map((role, k) => {
      const sex = d.chance(0.5) ? "woman" : "man";
      const traits = { beauty: 50, conscientiousness: 80, neuroticism: 30, agreeableness: 50, openness: 60, competence: 85, integrity: 75, extraversion: 55, gossip: 20 };
      const first = d.pick(NAMES[sex].filter((name) => !taken.has(name)));
      taken.add(first);
      return { id: firstId + k, first, last: lasts[k], name: `${first} ${lasts[k]}`, sex, age: "old", race: lasts[k] === "Okafor" ? "black" : lasts[k] === "Iyer" ? "brown" : "white", traits, politics: 60, regard: 0, job: { title: role, dept: "board", team: null, rank: 5, senior: true }, line: LINES[k] };
    });
  }

  Object.assign(globalThis, { planMeeting, createBoard });
}
