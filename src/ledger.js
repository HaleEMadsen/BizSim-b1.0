// The company through 60 months. Real quarterly results (assets/ledger.js, scaled to our
// size) are spread over their months here, and every screen, board and assignment reads
// them from the same place. The player can't change any of it: that is the point.
//
// What the filings don't give is made up to agree with them: customers, churn, the split of
// a quarter into months, sales figures and the budget. docs/rounds.md lists which is which.
{
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const LENGTH = 60; // months in a run
  const sum = (list) => list.reduce((a, b) => a + b, 0);
  const mix = (a, b, t) => a + (b - a) * t;
  /** A value that moves through `stops`, evenly spaced over the run. */
  const along = (stops, t) => {
    const at = Math.min(1, Math.max(0, t)) * (stops.length - 1);
    const n = Math.min(stops.length - 2, Math.floor(at));
    return mix(stops[n], stops[n + 1], at - n);
  };

  // Invented, one line per history: share of recurring revenue lost each month, and added
  // by existing customers; what a customer pays a month, in dollars; how far results land
  // from budget; pipeline against what is needed; people leaving per year; uptime.
  const CHARACTER = {
    winner: { churn: [0.02, 0.018, 0.016, 0.015, 0.014], growth: [0.013, 0.014, 0.015, 0.015, 0.016], pays: [1800, 1950, 1700, 1500, 1450], beat: [0.03, 0.03, 0.025, 0.03, 0.02], cover: [3.4, 3.6, 3.7, 3.5, 3.6], turnover: [9, 10, 12, 11, 10], uptime: [99.9, 99.95, 99.93, 99.9, 99.97] },
    plodder: { churn: [0.007, 0.006, 0.005, 0.006, 0.006], growth: [0.013, 0.012, 0.009, 0.007, 0.006], pays: [2300, 2600, 3000, 3400, 3700], beat: [0.015, 0.01, -0.005, -0.02, 0.015], cover: [3.1, 3.2, 2.8, 2.6, 2.9], turnover: [13, 13, 16, 18, 12], uptime: [99.95, 99.93, 99.95, 99.96, 99.98] },
    "cautionary-tale": { churn: [0.008, 0.007, 0.007, 0.013, 0.034], growth: [0.015, 0.02, 0.017, 0.008, 0.002], pays: [1800, 2150, 2700, 3300, 3600], beat: [0.005, 0.02, 0.0, -0.07, -0.05], cover: [3.0, 3.6, 3.3, 2.4, 1.8], turnover: [15, 12, 17, 27, 31], uptime: [99.94, 99.95, 99.92, 99.85, 99.8] },
  };

  function createLedger(history) {
    const { before, opening, quarters } = LEDGER[history];
    const shape = CHARACTER[history];
    const last = (name, n) => {
      for (let k = n; k > 0; k--) if (quarters[k - 1][name] !== null) return quarters[k - 1][name];
      return opening[name] ?? 0;
    };
    const revenueOf = (n) => (n > 0 ? quarters[Math.min(n, quarters.length) - 1].revenue : before[Math.max(0, n + 3)]);
    const liquid = (n) => last("cash", n) + (n > 0 ? quarters[n - 1].securities ?? 0 : opening.securities ?? 0);

    const quarterOf = (m) => Math.ceil(m / 3);
    const placeOf = (m) => m - (quarterOf(m) - 1) * 3; // 1, 2 or 3
    const start = new Date(`${quarters[0].end}T12:00:00Z`);
    const dateOf = (m) => new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() - 3 + m, 1, 12));
    const nameOf = (m) => `${MONTHS[dateOf(m).getUTCMonth()]} ${dateOf(m).getUTCFullYear()}`;
    const keyOf = (m) => dateOf(m).toISOString().slice(0, 7);

    /** Three months that add up to the quarter, leaning the way revenue is going. */
    function revenueIn(m) {
      const [n, place] = [quarterOf(m), placeOf(m)];
      const total = revenueOf(n);
      const lean = Math.round((revenueOf(n + 1) - revenueOf(n - 1)) / 18);
      const middle = Math.round(total / 3);
      return place === 1 ? middle - lean : place === 2 ? total - middle * 2 : middle + lean;
    }

    /** Everything about one quarter, with what follows from it. */
    function quarter(n) {
      const q = quarters[n - 1];
      const cash = liquid(n);
      const revenue = q.revenue;
      return {
        ...q, n, cash, debt: last("debt", n), equipment: last("equipment", n),
        gross: revenue - q.service, margin: (revenue - q.service) / revenue,
        qoq: revenue / revenueOf(n - 1) - 1, budget: Math.round(revenue / (1 + along(shape.beat, (n - 1) / 19))),
        year: Math.ceil(n / 4), inYear: ((n - 1) % 4) + 1,
      };
    }

    /** What the balance sheet holds besides the lines we name, at the last quarter's end or this one's. */
    function rest(n, place) {
      const k = place === 3 ? n : n - 1;
      const of = (name) => last(name, k);
      return {
        otherAssets: Math.max(0, of("assets") - liquid(k) - of("receivables") - of("equipment")),
        otherDebts: Math.max(0, of("liabilities") - of("payables") - of("deferred") - of("debt")),
      };
    }

    /** Everything about one month, in thousands of dollars. */
    function month(m) {
      const [n, place] = [quarterOf(m), placeOf(m)];
      const q = quarter(n);
      const t = (m - 1) / (LENGTH - 1);
      const mrr = revenueIn(m);
      const was = revenueIn(m - 1);
      const third = (value) => Math.round((value ?? 0) / 3);
      let lost = Math.round(was * along(shape.churn, t));
      const expanded = Math.round(was * along(shape.growth, t));
      let won = mrr - was + lost - expanded;
      const least = Math.round(was * 0.006); // somebody always buys something
      if (won < least) [won, lost] = [least, lost + least - won];
      const pays = along(shape.pays, t);
      const total = Math.round((mrr * 1000) / pays);
      // Money moves evenly, except that whatever is unusual lands at the quarter's end.
      const steady = Math.round((q.operations + Math.max(-900, Math.min(0, q.investing ?? 0))) / 3);
      const cash = place === 3 ? q.cash : liquid(n - 1) + steady * place;
      const between = (name) => Math.round(mix(last(name, n - 1), last(name, n), place / 3));
      const cycle = 1 + 0.12 * Math.sin(m * 1.7);
      const signed = Math.max(1, Math.round((won * 1000) / pays));
      return {
        m, n, place, name: nameOf(m), mrr, was, won, expanded, lost, cash,
        costs: { service: third(q.service), selling: third(q.selling), research: third(q.research), admin: third(q.admin) },
        other: third(q.other), operating: third(q.operating), net: third(q.net), operations: third(q.operations),
        investing: third(q.investing), financing: place === 3 ? q.financing ?? 0 : 0,
        receivables: between("receivables"), equipment: between("equipment"), payables: between("payables"), deferred: between("deferred"), ...rest(n, place),
        debt: place === 3 ? last("debt", n) : last("debt", n - 1),
        headcount: Math.round(mix(n > 1 ? quarters[n - 2].headcount : 46, q.headcount, place / 3)),
        customers: { total, won: signed, lost: Math.max(1, Math.round((lost * 1000) / pays)), pays: Math.round(pays) },
        retention: Math.round((1 + (along(shape.growth, t) - along(shape.churn, t)) * 12) * 1000) / 1000,
        pipeline: { leads: Math.round(signed * 17 * cycle), meetings: Math.round(signed * 4.4 * cycle), proposals: Math.round(signed * 1.7 * cycle), signed, cover: Math.round(along(shape.cover, t) * cycle * 10) / 10 },
        turnover: Math.round(along(shape.turnover, t)), uptime: Math.round((along(shape.uptime, t) + 0.02 * Math.sin(m * 2.3)) * 100) / 100,
        tickets: Math.round(total * 0.11 * (1 + 0.2 * Math.sin(m * 1.1))),
      };
    }

    /**
     * What an assignment may quote, as of month `m`: closed quarters only, the way a real
     * company knows them. `now` is the quarter being lived through.
     */
    function facts(m) {
      const n = quarterOf(m);
      const now = month(m);
      const closed = n > 1 ? quarter(n - 1) : null;
      const known = closed ?? { ...quarter(1), revenue: revenueOf(0), qoq: revenueOf(0) / revenueOf(-1) - 1, cash: liquid(0), debt: opening.debt ?? 0 };
      const burn = known.operations < 0 ? Math.round(-known.operations / 3) : 0;
      const spend = Math.round((known.service + known.selling + known.research + known.admin) / 3);
      return {
        m, n, year: Math.ceil(n / 4), place: placeOf(m), date: nameOf(m), key: keyOf(m), first: !closed,
        rev: known.revenue, lastRev: revenueOf(n - 2), yearAgo: revenueOf(n - 5), yoy: known.yoy, qoq: known.qoq,
        margin: known.margin ?? 1 - known.service / known.revenue, service: known.service, selling: known.selling, research: known.research, admin: known.admin,
        operating: known.operating, net: known.net, operations: known.operations, shareBased: known.shareBased ?? 0,
        receivables: known.receivables, deferred: known.deferred, cash: now.cash, debt: now.debt, budget: known.budget,
        mrr: now.mrr, arr: now.mrr * 12, won: now.won, expanded: now.expanded, lost: now.lost, retention: now.retention,
        customers: now.customers.total, pays: now.customers.pays, heads: now.headcount, turnover: now.turnover, tickets: now.tickets, uptime: now.uptime,
        cover: now.pipeline.cover, burn, spend, runway: burn ? Math.round(now.cash / burn) : null,
        growing: known.yoy > 0.25, slowing: known.yoy < 0.18, shrinking: known.yoy < 0.02, burning: burn > 60, thriving: known.operations > 250,
        cutting: quarters[n - 1].headcount < (n > 1 ? quarters[n - 2].headcount : 46) - 1, hiring: quarters[n - 1].headcount > (n > 1 ? quarters[n - 2].headcount : 46) + 2,
      };
    }

    return {
      history, months: LENGTH, quarters: quarters.length, quarterOf, placeOf, nameOf, keyOf, dateOf, month, quarter, facts,
      revenueOf, revenueIn, opening: { ...opening, cash: liquid(0) },
      /** Revenue for the twelve months up to `m`, oldest first. */
      lastYear: (m) => Array.from({ length: 12 }, (_, k) => revenueIn(m - 11 + k)),
      /** Four quarters' budgets up to quarter `n`, oldest first. */
      budgets: (n) => [3, 2, 1, 0].map((k) => (n - k > 0 ? quarter(n - k).budget : Math.round(revenueOf(n - k) * 0.99))),
    };
  }

  /** "$2.76M", "$840K", "($1.07M)" for a loss. */
  const dollars = (k) => {
    const size = Math.abs(k) >= 1000 ? `$${(Math.abs(k) / 1000).toFixed(Math.abs(k) >= 10000 ? 1 : 2)}M` : `$${Math.round(Math.abs(k)).toLocaleString("en-US")}K`;
    return k < 0 ? `(${size})` : size;
  };
  const percent = (share, places = 0) => `${(share * 100).toFixed(places)}%`;

  Object.assign(globalThis, { createLedger, dollars, percent, sumOf: sum });
}
