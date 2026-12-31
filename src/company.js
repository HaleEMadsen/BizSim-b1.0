// The company's own figures: the one place every board, cabinet and shelf reads from.
// Once a game is open, showMonth() puts each month of the chosen history (ledger.js) on
// display. moveCard() shuffles the planning boards.
//
// START is only what is shown before a game begins, in thousands of dollars.
{
  const START = {
    month: 1,
    months: 60,
    mrr: [612, 628, 641, 655, 664, 681, 694, 702, 719, 741, 758, 780], // monthly recurring revenue
    targets: [1850, 2000, 2150, 2300], // quarterly revenue
    bridge: { won: 31, expanded: 8, lost: 17 }, // what moved it since last month
    customers: { total: 396, won: 14, lost: 6 },
    costs: { service: 187, selling: 262, research: 191, admin: 109, other: 0 },
    balance: { cash: 4180, receivables: 910, equipment: 365, otherAssets: 0, payables: 340, deferred: 1860, debt: 0, otherDebts: 0 },
    cashFlow: { operating: 74, investing: -22, financing: 0 },
    pipeline: { leads: 240, meetings: 58, proposals: 21, signed: 14 }, // this month
    service: { uptime: 99.93, tickets: [61, 55, 58, 50, 47], reply: 3.2 },
    people: { openRoles: 2, turnover: 11 },
    legal: { reviewing: 3, disputes: 0, renewals: "Cloud hosting, month 6" },
    compliance: { audit: "SOC 2, fieldwork in month 4", training: 88, findings: 2 },
    boards: {
      sprint: { round: 12, todo: 6, doing: 3, done: 3 },
      onboarding: { round: 9, todo: 4, doing: 2, done: 3 },
      campaigns: { round: 6, todo: 3, doing: 2, done: 2 },
    },
  };

  // Which history each outlook on the title screen follows. The figures are in ledger.js.
  const HISTORIES = { bear: "cautionary-tale", base: "plodder", bull: "winner" };

  // What the company is called in a game. Invented, and drawn from the seed alone: the same name can
  // turn up over any of the three histories, so it gives nothing away about which one this is.
  const FRONTS = ["Bracken", "Thistle", "Larch", "Tallow", "Wren", "Harrow", "Marl", "Pewter", "Fallow", "Quill", "Sorrel", "Hazel", "Ember", "Alder", "Bram", "Cinder", "Dun", "Fen", "Gorse", "Heron", "Kestrel", "Linden", "Moss", "Otter", "Rook", "Sedge", "Teasel", "Umber", "Yarrow", "Flint"];
  const ENDS = ["mere", "wick", "combe", "garth", "stead", "worth", "holm", "march", "croft", "bourne", "fell", "gate", "low", "ridge"];
  const KINDS = ["", "", "Software", "Systems", "& Co."];
  function firmName(seed) {
    const d = createDice(createRandom(seedFrom(seed, "firm")));
    return [d.pick(FRONTS) + d.pick(ENDS), d.pick(KINDS)].filter(Boolean).join(" ");
  }

  function createCompany(start = START) {
    const state = structuredClone(start);
    const isGroup = (value) => value && typeof value === "object" && !Array.isArray(value);

    /** Change some figures and leave the rest: update({ people: { openRoles: 1 } }). */
    function update(changes, into = state) {
      for (const [key, value] of Object.entries(changes)) {
        if (!(key in into)) throw new Error(`The company has no "${key}"`);
        if (isGroup(value)) update(value, into[key]);
        else into[key] = value;
      }
    }

    let ledger = null;

    /**
     * The first day of a game, with the choices made on the title screen. A "surprise" is
     * settled here, one of the three at random. `state.run` knows which; never show it.
     */
    function open({ mode, role, outlook: asked }, random = Math.random) {
      const cases = Object.keys(HISTORIES);
      const surprise = asked === "surprise";
      const outlook = surprise ? cases[Math.floor(random() * cases.length)] : asked;
      const history = HISTORIES[outlook];
      state.run = { mode, role, outlook, history, surprise };
      ledger = createLedger(history);
      showMonth(1);
    }

    /** Put month `m` of the company's history on every board. */
    function showMonth(m) {
      const now = ledger.month(m);
      const before = m > 1 ? ledger.month(m - 1).cash : ledger.opening.cash;
      const { operations, financing } = now;
      Object.assign(state, {
        month: m, months: ledger.months, date: now.name, headcount: now.headcount, mrr: ledger.lastYear(m), targets: ledger.budgets(now.place === 3 ? now.n : now.n - 1),
        closed: now.place === 3 ? now.n : now.n - 1, results: closedQuarters(now.place === 3 ? now.n : now.n - 1),
      });
      update({
        bridge: { won: now.won, expanded: now.expanded, lost: now.lost },
        customers: { total: now.customers.total, won: now.customers.won, lost: now.customers.lost },
        costs: { ...now.costs, other: now.other },
        balance: { cash: now.cash, receivables: now.receivables, equipment: now.equipment, otherAssets: now.otherAssets, payables: now.payables, deferred: now.deferred, debt: now.debt, otherDebts: now.otherDebts },
        cashFlow: { operating: operations, financing, investing: now.cash - before - operations - financing },
        pipeline: { leads: now.pipeline.leads, meetings: now.pipeline.meetings, proposals: now.pipeline.proposals, signed: now.pipeline.signed },
        service: { uptime: now.uptime, tickets: [4, 3, 2, 1, 0].map((k) => Math.round(now.tickets * (1 + 0.14 * Math.sin((m * 3 - k) * 2.1)) / 4)), reply: Math.round((2.4 + (now.turnover / 12)) * 10) / 10 },
        people: { openRoles: Math.max(0, Math.round((ledger.quarter(Math.min(20, now.n + 1)).headcount - now.headcount) * 0.7)), turnover: now.turnover },
        legal: { reviewing: 2 + (m * 7) % 5, disputes: m % 11 === 0 ? 1 : 0, renewals: `Cloud hosting, ${ledger.nameOf(m + 12 - (m % 12))}` },
        compliance: { audit: `SOC 2, due ${ledger.nameOf(Math.ceil(m / 12) * 12)}`, training: 74 + (m * 5) % 25, findings: (m * 3) % 4 },
      });
    }
    /** Revenue of the last four quarters whose books are closed, oldest first. */
    const closedQuarters = (n) => [3, 2, 1, 0].map((k) => ledger.revenueOf(n - k));

    /** End the month: this month's recurring revenue follows from what was won and lost. */
    function closeMonth({ won, expanded, lost, ...changes }) {
      state.bridge = { won, expanded, lost };
      state.mrr.push(state.mrr.at(-1) + won + expanded - lost);
      state.mrr.shift();
      state.month += 1;
      update(changes);
    }

    /** Someone has been at a planning board: a card moves along, or a new round starts. */
    function moveCard(name) {
      const board = state.boards[name];
      if (!board) return;
      if (board.doing > 2 || (board.doing && !board.todo)) {
        board.doing -= 1;
        board.done += 1;
      } else if (board.todo) {
        board.todo -= 1;
        board.doing += 1;
      } else Object.assign(board, { round: board.round + 1, todo: board.done, done: 0 });
    }

    // ---- worked out from the rest, so the statements always agree with each other

    const sum = (list) => list.reduce((a, b) => a + b, 0);
    const revenue = () => state.mrr.at(-1);

    function income() {
      const { service, selling, research, admin, other } = state.costs;
      const gross = revenue() - service;
      return { revenue: revenue(), gross, operating: gross - selling - research - admin - other };
    }

    function position() {
      const { cash, receivables, equipment, otherAssets, payables, deferred, debt, otherDebts } = state.balance;
      const assets = cash + receivables + equipment + otherAssets;
      const liabilities = payables + deferred + debt + otherDebts;
      return { assets, liabilities, equity: assets - liabilities };
    }

    /** Revenue of the last four quarters, oldest first. */
    const quarters = () => state.results ?? [0, 3, 6, 9].map((n) => sum(state.mrr.slice(n, n + 3)));

    return { state, open, showMonth, ledger: () => ledger, update, closeMonth, moveCard, income, position, quarters };
  }

  Object.assign(globalThis, { createCompany, firmName, HISTORIES });
}
