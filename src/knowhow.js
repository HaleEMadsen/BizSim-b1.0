// What a colleague knows because they work here: their own job, this month's work with the
// ledger's real figures, what we sell and to whom, who does what, and whom to send you to.
// The words are in library/trades.js. What they've heard is in knowledge.js; what they think
// of each other is in relations.js. talk.js puts it all together.
{
  const DEPTS = [["cfo", "Finance"], ["coo", "Operations"], ["sales", "Sales & Marketing"], ["hr", "People & Legal"]];
  const TEAMS = {
    Accounting: "the books, the month-end close, invoices, payroll, the budget", "Corporate Development": "buying companies and partnerships",
    Engineering: "building the software and keeping it running", Product: "deciding what gets built, and designing it", "Customer Success": "support, and keeping customers",
    Sales: "winning customers and renewing them", Marketing: "advertising, events, the website, leads",
    Legal: "contracts, privacy, the security audit", People: "hiring, pay, reviews, complaints", Office: "the building, IT, travel, reception",
  };
  // Whom to see about what. The first that fits, so the narrow ones come first.
  const DESKS = [
    [/\b(payroll|pay ?che(ck|que)s?|pay ?slips?|invoic\w*|billing)\b/i, "Billing & Payroll Specialist", "payroll and invoices"],
    [/\b(laptops?|passwords?|wi-?fi|printers?|phishing|tech support)\b|\bI\.?T\.?\b(?! (is|was|has|does))/, "IT Support", "laptops, passwords and the printers"],
    [/\b(expenses?|expense claims?|receipts?|suppliers' bills)\b/i, "Accountant", "expenses and bills"],
    [/\b(forecasts?|budgets?|variances?)\b/i, "Financial Planning Analyst", "the budget and the forecast"],
    [/\b(audited|month.?end|the books|receivables?|financial statements?|late payers?)\b/i, "Controller", "the books"],
    [/\b(acqui\w+|mergers?|m&a|partnerships?)\b/i, "Corporate Development Lead", "acquisitions and partnerships"],
    [/\b(compliance|soc ?2|security audit|security training|privacy requests?)\b/i, "Compliance Analyst", "the security audit and training"],
    [/\b(contracts?|legal|lawyers?|lawsuits?|ndas?|liability)\b/i, "Legal Counsel", "contracts and anything legal"],
    [/\b(recruit\w*|hiring|open roles?|vacanc\w+|job adverts?)\b/i, "Recruiter", "hiring"],
    [/\b(hr|harass\w*|complaints? about (a|my)|benefits|performance reviews?)\b/i, "HR Lead", "pay, reviews and complaints"],
    [/\b(travel|flights?|catering|supplies|stationery)\b/i, "Office Coordinator", "travel, supplies and catering"],
    [/\b(the building|lease|furniture|desks|cleaning)\b/i, "Office Manager", "the building"],
    [/\b(servers?|uptime|outages?|hosting|backups?|releases?)\b/i, "DevOps Engineer", "the servers and releases"],
    [/\b(roadmap|features?)\b/i, "Product Manager", "what gets built next"],
    [/\b(engineer\w*|developers?|code|bugs?|sprints?)\b/i, "Engineering Lead", "the engineering"],
    [/\b(support|tickets?|churn|renewals?|onboarding|unhappy customers?)\b/i, "Customer Success Lead", "support and keeping customers"],
    [/\b(adverts?|advertising|ads|cost per lead)\b/i, "Growth Specialist", "the paid advertising"],
    [/\b(marketing|campaigns?|trade fairs?|brand|website)\b/i, "Marketing Lead", "marketing"],
    [/\b(sales|pipeline|deals?|quotas?)\b/i, "Sales Manager", "sales and the pipeline"],
    [/\b(meeting rooms?|conference room|visitors?|post|mail room)\b/i, "Receptionist", "visitors, post and the meeting rooms"],
  ];
  const SETTLING = 3; // months in which somebody is still new
  const [WEAK, ABLE] = [38, 62]; // competence, as in nature.js

  const asksWho = (text) => /\bwho\b|\bwhom\b|who's|(go|talk|speak|see) to\b|in charge|which (department|team)/i.test(text);
  const asksJob = (text) => /\b(what|how).{0,25}\b(you do|your (job|work|role|day|days|team)|you working on|you up to|you busy with|keeps? you busy|on your (desk|plate))\b|\btell me about your (job|work|role|team)\b/i.test(text);
  const asksFirm = (text) => /\bwhat.{0,20}\b(we|company|firm|business)\b.{0,15}\b(do|does|sell|sells|make|makes)\b|\bour (product|software|customers)\b|\bwho (buys|are our customers|uses)\b/i.test(text);
  const asksCraft = (text) => /\b(advice|tips?|teach me|learn(ed|t)?|should i know|how do(es)? .{0,30}\bwork|explain|what matters|rule of thumb|biggest (problem|headache|challenge))\b/i.test(text);
  /** Whether they're asking about the work at all, and so are owed a proper answer. */
  const aboutWork = (text) => asksJob(text) || asksFirm(text) || asksCraft(text) || (/\?|\b(who|what|how|why|when|where|which)\b/i.test(text) && (asksWho(text) || DESKS.some(([words]) => words.test(text)) || /\b(revenue|cash|customers?|company|department|team|quarter|money|profit|figures?|numbers?|departments?|boss|manager|project|deadline|mean(s|ing)?)\b/i.test(text)));

  /** `state()` is the saved game, for its `left`. `papers()` are the workbooks as of this month. */
  function createKnowhow({ crew, company, state, seed, papers }) {
    const { people } = crew;
    const holder = (title) => people.find((p) => p.job.title === title);
    const deptOf = (p) => (p.job.dept === "lobby" ? "hr" : p.job.dept);
    const teamOf = (p) => (p.job.dept === "lobby" ? "Office" : p.job.team);
    const roll = (p, word) => createDice(createRandom(seedFrom(seed, `knowhow-${word}-${p.name}`)));

    /** How long somebody has been here: { months } if they came during the game, or { years }. */
    function tenure(p) {
      const came = state().left.filter((x) => x.id === p.id).at(-1);
      if (came) return { months: state().month - came.n };
      const most = { young: 2, "middle-aged": 6, old: 9 }[p.age];
      return { years: roll(p, "years").int(1, most) + Math.floor(state().month / 12) };
    }
    const isNew = (p) => (tenure(p).months ?? 99) < SETTLING;

    /** What trades.js calls x: this month, as somebody at that desk sees it. */
    function sight(p) {
      const ledger = company.ledger();
      const m = state().month;
      const books = papers();
      const now = ledger.month(m);
      const large = books.customers(m);
      const k = Math.max(0, people.filter((q) => q.job.title === p.job.title).indexOf(p));
      const over = [...books.byAccount(books.closed)].filter((a) => !/Share-based|Depreciation/.test(a.account)).sort((a, b) => b.over - a.over)[0];
      return {
        c: ledger.facts(m), now, s: company.state, k, beat: BEATS[p.job.title]?.[k] ?? "",
        name: (title) => holder(title)?.name ?? "somebody", $: dollars, usd: (n) => `$${Math.round(n).toLocaleString("en-US")}`, pct: percent,
        big: large, due: large.filter((c) => c.renews >= m && c.renews <= m + 3), mine: large.filter((c) => c.rep === k),
        idle: large.filter((c) => c.used / c.seats < 0.55)[0] ?? null, over: over?.over > 4000 ? over : null,
        down: Math.round((1 - now.uptime / 100) * 30 * 24 * 60),
      };
    }

    /** Everything about somebody's own job, this month. */
    function trade(p) {
      const own = TRADES[p.job.title];
      const x = sight(p);
      const able = p.traits.competence;
      return {
        days: own.days.replace("{beat}", x.beat),
        desk: own.desk.map((line) => line(x)).filter(Boolean),
        // The weak have picked up less of it. The order is each person's own.
        knows: roll(p, "craft").shuffle(own.knows).slice(0, able < WEAK ? 2 : able > ABLE ? 4 : 3),
        snag: own.snag,
      };
    }

    /** Who does what, by name. In their own department they know everybody. */
    function chart(p) {
      const fresh = isNew(p);
      const lines = DEPTS.map(([id, name]) => {
        const all = people.filter((q) => deptOf(q) === id);
        const head = all.find((q) => q.job.rank === 3);
        const near = id === deptOf(p) || p.job.rank === 4;
        const teams = all.filter((q) => q.job.rank === 2).map((lead) => {
          const under = all.filter((q) => q.job.rank === 1 && teamOf(q) === lead.job.team);
          const who = near ? `. Under ${lead.first}: ${under.map((q) => `${q === p ? "you" : q.name} (${q.job.title})`).join(", ")}` : "";
          return fresh && !near ? `${lead.job.team} does ${TEAMS[lead.job.team]}` : `${lead.job.team} (${lead === p ? "you run it" : `${lead.name}, ${lead.job.title}`}) does ${TEAMS[lead.job.team]}${who}`;
        });
        return `- ${name}, under ${head === p ? "you" : head.name} (${head.job.title}). ${teams.join(". ")}.`;
      });
      const seen = fresh ? [] : DESKS.filter(([, title]) => holder(title) && holder(title) !== p && holder(title).job.rank === 1 && deptOf(holder(title)) !== deptOf(p) && p.job.rank < 4)
        .map(([, title, what]) => `${what}: ${holder(title).name}`);
      const extra = (company.state.headcount ?? 0) - people.length;
      return [...lines, ...(seen.length ? [`- Whom you'd send somebody to in other departments: ${seen.join("; ")}.`] : []),
        ...(extra > 3 ? [`- There are about ${extra} more, hired lately into the same teams. You couldn't name them all, and wouldn't try.`] : [])].join("\n");
    }

    /** The part of a talk's brief that's about the work. See talk.js. */
    function brief(p) {
      const { days, desk, knows, snag } = trade(p);
      const { months, years } = tenure(p);
      const fresh = isNew(p);
      const able = p.traits.competence;
      const told = [
        `Your job, in your own words: "${days}"`,
        fresh ? `You started here ${months < 1 ? "this month" : `${months} ${months === 1 ? "month" : "months"} ago`}. You did the same work somewhere else, so you know the trade, but you're still learning the names and how things are done here, and you say so.` : `You've been here ${years ? `${years} ${years === 1 ? "year" : "years"}` : `${months} months`}.`,
        `On your desk this month:\n${desk.map((x) => `- ${x}`).join("\n")}`,
        `What the job has taught you:\n${knows.map((x) => `- ${x}`).join("\n")}`,
        `What gets in your way: "${snag}"`,
        able < WEAK ? "You know the routine but you're shaky on the reasons. Pressed on a hard point, you say that you'd have to check, and name who'd know. Don't make something up." : able > ABLE ? "You know this work inside out, and can say why as well as what." : "",
        `What we sell: ${WARES.what} ${WARES.who} ${WARES.how}`,
      ].filter(Boolean);
      return { work: told.join("\n"), chart: chart(p) };
    }

    // ---- without Claude

    /** What they'd say to a question about the work, or null if it isn't one. `n` is how many they have answered. */
    function answer(p, text, n = 0) {
      if (!aboutWork(text)) return null;
      const { days, desk, knows, snag } = trade(p);
      const turn = (list) => list[(n + state().month) % list.length];
      if (asksJob(text)) return /working on|up to|busy|desk|plate/i.test(text) ? turn(desk) : days;
      const [, title, what] = DESKS.find(([words]) => words.test(text)) ?? [];
      if (asksWho(text) && title) {
        const q = holder(title);
        return q === p ? `That's me. ${days}` : `${q.name} does ${what}. ${PLACE[q.job.dept]}${q.remote ? ", though that one works from home" : ""}.`;
      }
      if (asksFirm(text)) return /\bwho\b|customers/i.test(text) ? WARES.who : `${WARES.what} ${WARES.how}`;
      if (/problem|headache|challenge/i.test(text)) return snag;
      if (asksCraft(text)) return turn(knows);
      if (!title) return null;
      const q = holder(title);
      if (q === p || teamOf(q) === teamOf(p) && deptOf(q) === deptOf(p)) return turn([...desk, ...knows]);
      return `That's not my side of things. Ask ${q.name}, who does ${what}.`;
    }
    const PLACE = { cfo: "Over in Finance", coo: "Over in Operations", sales: "Over in Sales & Marketing", hr: "Over in People & Legal", lobby: "Out in the lobby", executive: "In the corner office" };

    return { brief, trade, tenure, chart, answer, sight };
  }

  Object.assign(globalThis, { createKnowhow, knowhowParts: { aboutWork, DESKS } });
}
