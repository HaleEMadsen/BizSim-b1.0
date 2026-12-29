// The company's own figures: the one place every board, cabinet and shelf reads from.
// Nothing here advances by itself yet. When an event in the game changes something,
// call update(), closeMonth() or moveCard() and everything on display follows.
//
// The figures are placeholders for a small software company, in thousands of dollars.
{
  const START = {
    month: 1, // of the 24 rounds in a playthrough
    months: 24,
    mrr: [612, 628, 641, 655, 664, 681, 694, 702, 719, 741, 758, 780], // monthly recurring revenue
    targets: [1850, 2000, 2150, 2300], // quarterly revenue
    bridge: { won: 31, expanded: 8, lost: 17 }, // what moved it since last month
    customers: { total: 396, won: 14, lost: 6 },
    costs: { service: 187, selling: 262, research: 191, admin: 109 },
    balance: { cash: 4180, receivables: 910, equipment: 365, payables: 340, deferred: 1860 },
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

  // How the company stands on the first day, by the outlook chosen on the title screen. Each
  // opens like the first round of the history in data/histories that it will follow: revenue
  // for the last four quarters, then this month's costs and cash from operations. The balance
  // sheet isn't in those histories, so cash is made up.
  const OPENINGS = {
    bear: {
      history: "cautionary-tale", quarters: [2522, 2626, 2734, 2762], costs: { service: 259, selling: 458, research: 252, admin: 207 },
      cash: 3100, operating: -356, lossRate: 0.024, targets: [2700, 2850, 3000, 3150], openRoles: 4, turnover: 19,
    },
    base: {
      history: "plodder", quarters: [2399, 2613, 2853, 3027], costs: { service: 312, selling: 666, research: 301, admin: 162 },
      cash: 4900, operating: -47, lossRate: 0.012, targets: [2400, 2600, 2850, 3050], openRoles: 2, turnover: 12,
    },
    bull: {
      history: "winner", quarters: [1589, 1784, 2001, 2236], costs: { service: 204, selling: 467, research: 147, admin: 151 },
      cash: 6200, operating: -16, lossRate: 0.008, targets: [1500, 1700, 1900, 2150], openRoles: 5, turnover: 9,
    },
  };

  /** Twelve months that add up to four quarters, each a little above or below the last. */
  function monthly(quarters) {
    return quarters.flatMap((total, n) => {
      const step = Math.round(((quarters[n + 1] ?? total * 2 - quarters[n - 1]) - (quarters[n - 1] ?? total * 2 - quarters[n + 1])) / 18);
      const middle = Math.round(total / 3);
      return [middle - step, total - middle * 2, middle + step];
    });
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

    /**
     * The first day of a game, with the choices made on the title screen. A "surprise" is
     * settled here, one of the three at random. `state.run` knows which; never show it.
     */
    function open({ mode, role, outlook: asked }, random = Math.random) {
      const cases = Object.keys(OPENINGS);
      const surprise = asked === "surprise";
      const outlook = surprise ? cases[Math.floor(random() * cases.length)] : asked;
      const { history, quarters, costs, cash, operating, lossRate, targets, openRoles, turnover } = OPENINGS[outlook];
      const mrr = monthly(quarters);
      const [before, now] = mrr.slice(-2);
      const lost = Math.round(now * lossRate);
      const expanded = Math.round(now * 0.01);
      const total = Math.round(now * 0.56);
      Object.assign(state, { mrr, targets, run: { mode, role, outlook, history, surprise } });
      update({
        bridge: { won: now - before + lost - expanded, expanded, lost },
        customers: { total, won: Math.round(total * 0.034), lost: Math.round(total * lossRate) },
        costs, balance: { cash }, cashFlow: { operating }, people: { openRoles, turnover },
      });
    }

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
      const { service, selling, research, admin } = state.costs;
      const gross = revenue() - service;
      return { revenue: revenue(), gross, operating: gross - selling - research - admin };
    }

    function position() {
      const { cash, receivables, equipment, payables, deferred } = state.balance;
      const assets = cash + receivables + equipment;
      return { assets, liabilities: payables + deferred, equity: assets - payables - deferred };
    }

    /** Revenue of the last four quarters, oldest first. */
    const quarters = () => [0, 3, 6, 9].map((n) => sum(state.mrr.slice(n, n + 3)));

    return { state, open, update, closeMonth, moveCard, income, position, quarters };
  }

  globalThis.createCompany = createCompany;
}
