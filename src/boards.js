// What there is to read around the office. Each entry turns the company's figures into a
// page: a title, rows of label and value, a note, and perhaps a business term worth
// knowing. tools/art/rooms.py says which piece of furniture shows which page.
{
  const money = (k) => {
    const size = Math.abs(k) >= 1000 ? `$${(Math.abs(k) / 1000).toFixed(2)}M` : `$${Math.abs(k)}K`;
    return k < 0 ? `(${size})` : size;
  };
  const percent = (part, whole) => `${((part / whole) * 100).toFixed(1)}%`;
  const change = (now, before) => `${now >= before ? "+" : ""}${percent(now - before, before)}`;

  const MANAGEMENT = [
    ["Span of control", "How many people report to one manager. Wide spans are cheap and flat; narrow ones give closer supervision."],
    ["SWOT analysis", "Strengths and weaknesses are inside the company. Opportunities and threats are outside it."],
    ["Management by objectives", "Manager and employee agree on goals together, then judge results against them."],
    ["Delegation", "You can hand over the authority to do a job. You stay accountable for the result."],
    ["Theory X and Theory Y", "McGregor: X assumes people avoid work and need watching. Y assumes they want to do it well."],
    ["Hygiene factors", "Herzberg: poor pay or conditions make people unhappy, but fixing them does not motivate. Achievement does."],
    ["Levels of planning", "Strategic plans look years ahead, tactical ones about a year, operational ones at the week in front of you."],
    ["Groupthink", "A close team stops questioning itself. The cure is to ask someone to argue the other side."],
  ];
  const ACCOUNTING = [
    ["Accrual accounting", "Record revenue when it is earned and costs when they are incurred, not when cash moves."],
    ["Deferred revenue", "Customers have paid but we still owe the service. It is a liability until we deliver."],
    ["Depreciation", "Spreads the cost of equipment over the years it is used. It lowers profit, not cash."],
    ["Working capital", "Current assets less current liabilities: what is left to run the business day to day."],
    ["Matching principle", "Costs belong in the same period as the revenue they helped to earn."],
    ["Materiality", "If leaving it out would change someone's decision, it is material and must be shown."],
  ];
  const LAW = [
    ["Consideration", "A contract needs something of value from each side. A bare promise is usually not enough."],
    ["Breach of contract", "Failing to perform. The usual remedy is money that puts the other side where they should have been."],
    ["Fiduciary duty", "Directors must act with care and loyalty for the company, not for themselves."],
    ["Limited liability", "Owners can lose what they invested, but normally not their own house."],
    ["Agency", "Someone with authority to act for the company can bind it. Be careful who signs."],
    ["Non-disclosure agreement", "A promise to keep shared information private, for a stated purpose and time."],
  ];
  const MARKET = [
    ["Price elasticity", "If a small price rise loses many customers, demand is elastic. Tools people rely on are less so."],
    ["Barriers to entry", "Whatever keeps rivals out: cost, patents, or how painful it is to switch."],
    ["Economies of scale", "Software costs a lot to write and little to copy, so each new customer is cheaper to serve."],
    ["Opportunity cost", "What you give up is part of the price: a quarter on one feature is a quarter not spent on another."],
    ["Oligopoly", "A few large sellers who watch each other. One price cut and the rest follow."],
    ["Network effect", "Each new user makes the product more useful to the others."],
  ];
  /** The next entry of a list each time someone picks the thing up. */
  const term = (title, list) => (company, turn) => ({ title, term: list[turn % list.length] });

  const work = (title, names, name, note) => ({ state }) => {
    const { round, todo, doing, done } = state.boards[name];
    return { title: `${title} ${round}`, rows: names.map((label, n) => [label, [todo, doing, done][n]]), note };
  };

  const PAGES = {
    "org-chart": (company, turn, staffing) => ({
      title: "Who reports to whom",
      chart: true,
      note: `${staffing.total} people work here, ${staffing.remote} of them from home (*), or so they say.${staffing.upstairs ? ` ${staffing.upstairs} more sit on the floors above, and answer to these.` : ""}`,
      term: ["Chain of command", "Each person answers to one boss, in an unbroken line up to the CEO."],
    }),
    glance({ state, income }) {
      const now = income();
      return {
        title: state.firm ? `${state.firm} at a glance` : "Company at a glance",
        rows: [
          ["Month", state.date ? `${state.date}, ${state.month} of ${state.months}` : `${state.month} of ${state.months}`],
          ["Annual recurring revenue", money(now.revenue * 12)],
          ["Customers", state.customers.total],
          ["Operating margin", percent(now.operating, now.revenue)],
          ["Cash", money(state.balance.cash)],
          ["Uptime", `${state.service.uptime}%`],
        ],
        term: ["Key performance indicator", "One of the few numbers that show whether the plan is working."],
      };
    },
    quarters({ state, quarters }) {
      const list = quarters();
      return {
        title: "Quarterly revenue against target",
        rows: list.map((value, n) => [
          n === 3 ? "Latest quarter" : `${3 - n} ${n === 2 ? "quarter" : "quarters"} earlier`,
          `${money(value)} of ${money(state.targets[n])}, ${value >= state.targets[n] ? "met" : "missed"}`,
        ]),
        term: ["Variance", "The gap between plan and result. Ask why before asking who."],
      };
    },
    recurring({ state }) {
      const { won, expanded, lost } = state.bridge;
      const [before, now] = state.mrr.slice(-2);
      return {
        title: "Monthly recurring revenue",
        rows: [
          ["Last month", money(before)],
          ["New customers", `+${money(won)}`],
          ["Upgrades", `+${money(expanded)}`],
          ["Lost", money(-lost)],
          ["This month", `${money(now)}, ${change(now, before)}`],
        ],
        term: ["Churn", `Revenue lost from customers who leave or cut back. Ours is ${percent(lost, before)} a month.`],
      };
    },
    income({ state, income }) {
      const { service, selling, research, admin, other } = state.costs;
      const now = income();
      return {
        title: "Income statement, this month",
        rows: [
          ["Revenue", money(now.revenue)],
          ["Cost of service", money(-service)],
          ["Gross profit", money(now.gross)],
          ["Sales and marketing", money(-selling)],
          ["Research and development", money(-research)],
          ["General and administrative", money(-admin)],
          ...(other ? [["One-off costs", money(-other)]] : []),
          ["Operating income", money(now.operating)],
        ],
        term: ["Gross margin", `What is left of each dollar after serving the customer: ${percent(now.gross, now.revenue)}.`],
      };
    },
    balance({ state, position }) {
      const { cash, receivables, equipment, otherAssets, payables, deferred, debt, otherDebts } = state.balance;
      const now = position();
      return {
        title: "Balance sheet",
        rows: [
          ["Cash", money(cash)],
          ["Accounts receivable", money(receivables)],
          ["Equipment", money(equipment)],
          ...(otherAssets ? [["Goodwill and other assets", money(otherAssets)]] : []),
          ["Total assets", money(now.assets)],
          ["Accounts payable", money(payables)],
          ["Deferred revenue", money(deferred)],
          ...(debt ? [["Debt", money(debt)]] : []),
          ...(otherDebts ? [["Other liabilities", money(otherDebts)]] : []),
          ["Shareholders' equity", money(now.equity)],
        ],
        term: ["Accounting equation", "Assets = liabilities + equity. Always. If not, somebody is staying late."],
      };
    },
    cash({ state }) {
      const { operating, investing, financing } = state.cashFlow;
      const net = operating + investing + financing;
      const { cash } = state.balance;
      return {
        title: "Cash flow, this month",
        rows: [
          ["Opening cash", money(cash - net)],
          ["From operations", money(operating)],
          ["From investing", money(investing)],
          ["From financing", money(financing)],
          ["Closing cash", money(cash)],
        ],
        term: ["Liquidity", "Being able to pay what is due when it is due. Profitable firms still fail for lack of it."],
      };
    },
    sprint: work("Product sprint", ["To do", "Doing", "Done"], "sprint",
      "Cards move when someone from the team has been at the board."),
    onboarding: work("New customers, week", ["Signed", "Importing data", "Live"], "onboarding",
      "Customer Success moves a card when a customer moves along."),
    campaigns: work("Campaigns, round", ["Ideas", "Running", "Finished"], "campaigns",
      "Marketing's board. Sales would like it known that they have ideas too."),
    pipeline({ state }) {
      const { leads, meetings, proposals, signed } = state.pipeline;
      return {
        title: "Sales pipeline, this month",
        rows: [
          ["Leads", leads],
          ["Meetings", `${meetings}, ${percent(meetings, leads)} of leads`],
          ["Proposals", `${proposals}, ${percent(proposals, meetings)} of meetings`],
          ["Signed", `${signed}, ${percent(signed, proposals)} of proposals`],
        ],
        term: ["Sales funnel", "Many enter, few buy. Fix the stage that loses the most before pouring more in at the top."],
      };
    },
    territories: () => ({
      title: "Sales territories",
      rows: [
        ["East", "Account executive one"],
        ["Central", "Account executive two"],
        ["West and abroad", "Account executive three"],
      ],
      term: ["Market segmentation", "Divide buyers into groups that behave alike, then sell to each in its own way."],
    }),
    accounts({ state, income }) {
      const { total, won, lost } = state.customers;
      return {
        title: "Customer accounts",
        rows: [
          ["Customers", total],
          ["Won this month", won],
          ["Lost this month", lost],
          ["Average revenue, monthly", `$${Math.round((income().revenue * 1000) / total).toLocaleString("en-US")}`],
        ],
        term: ["Customer lifetime value", "What a customer brings in before they leave. Spend less than that to win one."],
      };
    },
    support({ state }) {
      const { tickets, uptime, reply } = state.service;
      return {
        title: "Service health",
        rows: [
          ["Uptime", `${uptime}%`],
          ["Open support tickets", `${tickets.at(-1)}, was ${tickets.at(-2)}`],
          ["Average first reply", `${reply} hours`],
        ],
        term: ["Service level agreement", "The uptime and reply times we promise customers, and what we owe them if we miss."],
      };
    },
    servers({ state }) {
      const { uptime } = state.service;
      return {
        title: "Server status",
        rows: [
          ["Uptime, this month", `${uptime}%`],
          ["Down for", `${Math.round((100 - uptime) * 432)} minutes`],
          ["Last backup", "Overnight, complete"],
        ],
        note: "Do not switch anything off to see what it does.",
        term: ["Business continuity", "The plan for carrying on when something vital fails. Write it before you need it, and test it."],
      };
    },
    process: () => ({
      title: "From signature to live customer",
      rows: [
        ["1. Contract signed", "1 day"],
        ["2. Account set up", "2 days"],
        ["3. Data imported", "6 days"],
        ["4. Training", "2 days"],
        ["5. Live", "11 days in all"],
      ],
      term: ["Bottleneck", "The slowest step sets the pace of the whole. Here it is the data import; speeding up the rest gains nothing."],
    }),
    credentials: ({ state }) => ({
      title: "On the wall, framed",
      rows: [
        ["Next audit", state.compliance.audit],
        ["Staff trained this year", `${state.compliance.training}%`],
      ],
      term: ["Internal controls", "Checks that stop mistakes and fraud, such as never letting one person both approve and pay a bill."],
    }),
    staffing: ({ state }, turn, staffing) => ({
      title: "Headcount",
      rows: [
        ...staffing.departments,
        ...(staffing.upstairs ? [["On the floors above", staffing.upstairs]] : []),
        ["Total", staffing.total],
        ["Working from home", staffing.remote],
        ["Open roles", state.people.openRoles],
        ["Turnover, past year", `${state.people.turnover}%`],
      ],
      term: ["Turnover", "The share of staff who leave in a year. Replacing someone costs far more than the job advert."],
    }),
    contracts: ({ state }) => ({
      title: "Contracts and disputes",
      rows: [
        ["Contracts in review", state.legal.reviewing],
        ["Open disputes", state.legal.disputes || "None"],
        ["Next renewal", state.legal.renewals],
      ],
      term: ["Indemnity", "A promise to cover the other side's loss. Read that clause twice."],
    }),
    register: ({ state }) => ({
      title: "Compliance register",
      rows: [
        ["Audit", state.compliance.audit],
        ["Open findings", state.compliance.findings],
        ["Policy training done", `${state.compliance.training}%`],
      ],
      term: ["Segregation of duties", "Split a sensitive job so that no one person controls all of it."],
    }),
    calendar({ state }) {
      const { month, months } = state;
      const next = (every) => `Month ${Math.min(months, Math.ceil(month / every) * every)}`;
      return {
        title: "Notices",
        rows: [
          ["Now", `${state.date ? `${state.date}, m` : "M"}onth ${month} of ${months}`],
          ["Next quarterly meeting", next(3)],
          ["Next annual review", next(12)],
        ],
        note: "Please label your lunch. Yes, this means you.",
      };
    },
    management: term("From the CEO's bookcase", MANAGEMENT),
    accounting: term("A well-thumbed accounting manual", ACCOUNTING),
    law: term("Business law, volume one of many", LAW),
    market: term("Trade magazine", MARKET),
  };

  // ---- boards on the wall whose drawing follows the figures

  const INK = "#2e1d17";
  const CARDS = ["#f3e9cd", "#eccf7c", "#74946a"];

  /** Bars that share a scale starting a little below the smallest, so changes show. */
  function bars(ctx, values, { x, base, step, width, height }, late = () => false) {
    const low = Math.min(...values) * 0.9;
    const high = Math.max(...values);
    values.forEach((value, n) => {
      const h = Math.max(2, Math.round(((value - low) / (high - low || 1)) * height));
      ctx.fillStyle = late(n) ? "#84412c" : n === values.length - 1 ? "#c79a3e" : "#4f7150";
      ctx.fillRect(x + n * step, base - h, width, h);
    });
  }

  const DRAWN = {
    recurring: (ctx, x, { state }) =>
      bars(ctx, state.mrr.slice(-5), { x: x + 6, base: 39, step: 5, width: 3, height: 12 }),
    support: (ctx, x, { state }) =>
      bars(ctx, state.service.tickets, { x: x + 6, base: 39, step: 5, width: 3, height: 12 }),
    quarters(ctx, x, { state, quarters }) {
      const values = quarters();
      const place = { x: x + 12, base: 41, step: 7, width: 5, height: 14 };
      bars(ctx, values, place, (n) => values[n] < state.targets[n]);
    },
    sprint: (ctx, x, { state }) => cards(ctx, x, state.boards.sprint),
    onboarding: (ctx, x, { state }) => cards(ctx, x, state.boards.onboarding),
    campaigns: (ctx, x, { state }) => cards(ctx, x, state.boards.campaigns),
    pipeline(ctx, x, { state: { pipeline } }) {
      const values = Object.values(pipeline).map(Math.sqrt);
      bars(ctx, values, { x: x + 6, base: 39, step: 6, width: 4, height: 12 });
    },
  };

  function cards(ctx, x, { todo, doing, done }) {
    [todo, doing, done].forEach((count, column) => {
      for (let n = 0; n < Math.min(count, 8); n++) {
        ctx.fillStyle = CARDS[(n * 2 + column) % 3];
        ctx.fillRect(x + 4 + column * 13 + (n % 2) * 5, 24 + Math.floor(n / 2) * 5, 4, 3);
      }
    });
    ctx.fillStyle = INK;
  }

  /** The live part of each wall board in a room. */
  const boardParts = (ctx, room, company) =>
    room.uses
      .filter((use) => DRAWN[use.info])
      .map((use) => ({ y: 1, draw: () => DRAWN[use.info](ctx, use.area[0], company) }));

  Object.assign(globalThis, { PAGES, boardParts });
}
