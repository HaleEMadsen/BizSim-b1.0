// What the spreadsheets are made of: every quarter that has closed, from a year before the
// player came, down to single accounts and customers. Nothing here looks ahead. A paper is
// made as of a month, and holds what the company would have known then.
//
// Real, scaled down: the statements, and share-based pay, depreciation, rent and advertising
// (assets/detail.js). Invented to add up to them: the accounts below those, the budget for
// each account, the customers and their names. docs/rounds.md says so to the player.
{
  const FIRST = -3; // the quarters before the first day are -3 to 0
  const MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const DAY = 86400000;

  // Each department's accounts: [name, weight, how it drifts over the run]. Those marked with
  // the name of a line in detail.js take the real figure instead.
  const ACCOUNTS = {
    service: ["Service", [["Support salaries", 34, -0.1], ["Cloud hosting", 27, 0.25], ["Support and monitoring software", 7, 0.3], ["Payment processing fees", 5, 0], ["Implementation contractors", 9, -0.3], ["Share-based pay", 0.09, "shareBased"], ["Depreciation", 0.55, "depreciation"]]],
    selling: ["Sales & Marketing", [["Sales salaries", 33, 0], ["Commissions", 20, 0], ["Marketing salaries", 11, 0], ["Advertising", 1, "advertising"], ["Events and trade fairs", 6, -0.2], ["Partner fees", 4, 0.4], ["Travel and entertainment", 5, -0.3], ["CRM and marketing software", 5, 0.35], ["Share-based pay", 0.38, "shareBased"]]],
    research: ["Product & Engineering", [["Engineering salaries", 66, 0], ["Contract developers", 9, -0.1], ["Developer tools and licences", 6, 0.4], ["Test environments", 5, 0.2], ["Recruiting fees", 4, -0.2], ["Share-based pay", 0.33, "shareBased"]]],
    admin: ["Finance, People & Legal", [["Administrative salaries", 40, 0], ["Audit and accounting fees", 9, 0], ["Legal fees", 9, 0.2], ["Insurance", 5, 0.2], ["Rent and utilities", 0.9, "rent"], ["Office supplies and catering", 4, -0.2], ["Bank charges", 2, 0], ["Share-based pay", 0.2, "shareBased"], ["Depreciation", 0.45, "depreciation"]]],
  };
  // Things that push one account well over or under its budget, and what somebody typed beside it.
  const TROUBLE = {
    "Cloud hosting": [["Usage ran past the committed tier in the second month", "Old test servers left on. Now off", "Price per unit went up at renewal"], ["Credit note from the provider", "Moved to a yearly commitment"]],
    "Support and monitoring software": [["Paid the year up front", "Two tools doing one job. Raised with IT"], ["Fewer seats at renewal"]],
    "Implementation contractors": [["Extra weeks on two late go-lives", "Rate went up, hours didn't"], ["Project slipped into next quarter"]],
    Advertising: [["Paid search bid up by a competitor", "Campaign brought forward"], ["Paused two campaigns"]],
    "Events and trade fairs": [["Bigger stand than planned", "Deposit for next year's fair, booked here", "Late change of hotel"], ["Fair cancelled, deposit back"]],
    "Partner fees": [["Partner hit the higher tier"], ["Two partner deals moved out"]],
    "Travel and entertainment": [["Flights booked in the last week, again", "Team visit to a customer, whole team"], ["Video calls instead"]],
    "CRM and marketing software": [["Seats for people who haven't started", "Renewed at list price. Nobody asked for a discount"], ["Dropped the second email tool"]],
    "Contract developers": [["Kept on two months longer than planned", "Covering for open roles"], ["Two contractors became staff"]],
    "Developer tools and licences": [["Paid the year up front", "True-up after a licence audit"], ["Moved to the free tier. For now"]],
    "Test environments": [["Load tests before the release"], ["Shut at weekends since last month"]],
    "Recruiting fees": [["Two agency hires", "Agency fee for somebody who then left"], ["Referrals instead of the agency"]],
    "Audit and accounting fees": [["Extra audit hours on revenue contracts"], ["Second invoice not in yet"]],
    "Legal fees": [["Outside counsel on one contract", "Dispute with a former supplier"], ["Did the reviews ourselves"]],
    "Office supplies and catering": [["Kitchen repair", "New chairs. The old ones went down by themselves"], ["Nobody ordered lunches in the second month"]],
  };
  const STEADY = ["", "", "", "", "", "", "", "", "", "Accrued, bill to come", "Check code", "Two bills in one month", "Corrected from last month"];

  /** Share `total` out by `weights`, in whole numbers that add up to it exactly. */
  function allot(total, weights) {
    const all = weights.reduce((a, b) => a + b, 0) || 1;
    const exact = weights.map((w) => (total * w) / all);
    const out = exact.map(Math.floor);
    let left = total - out.reduce((a, b) => a + b, 0);
    const order = exact.map((x, n) => [x - Math.floor(x), n]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
    for (let k = 0; left > 0; k = (k + 1) % order.length, left--) out[order[k][1]]++;
    return out;
  }

  /** The gaps and slips in how the filings were tagged, filled from the quarters either side. */
  function smooth(rows, name) {
    const known = rows.map((r) => r[name]);
    const good = known.map((v, n) => {
      if (v === null || v === undefined || v < 0) return false;
      const near = [known[n - 1], known[n + 1]].filter((x) => x > 0);
      return !near.length || v > 0.55 * Math.min(...near);
    });
    return known.map((v, n) => {
      if (good[n]) return v;
      const before = good.lastIndexOf(true, n);
      const after = good.indexOf(true, n);
      if (before < 0 && after < 0) return 0;
      if (before < 0 || after < 0) return known[Math.max(before, after)];
      return Math.round(known[before] + ((known[after] - known[before]) * (n - before)) / (after - before));
    });
  }

  /**
   * Papers for one playthrough. `closed` is the last quarter whose books are shut and `month`
   * the month it is, so an assignment's papers stay as they were on the day it was set.
   */
  function createPapers({ ledger, seed, closed, month }) {
    const roll = (word) => createDice(createRandom(seedFrom(seed, `papers-${word}`)));
    const rows = DETAIL[ledger.history];
    const even = Object.fromEntries(["shareBased", "depreciation", "rent", "advertising"].map((name) => [name, smooth(rows, name)]));
    const label = (n) => (n > 0 ? `Y${Math.ceil(n / 4)} Q${((n - 1) % 4) + 1}` : `Y0 Q${n + 4}`);
    const monthName = (m) => `${MONTH[ledger.dateOf(m).getUTCMonth()]} ${ledger.dateOf(m).getUTCFullYear()}`;
    const quarters = Array.from({ length: closed - FIRST + 1 }, (_, k) => FIRST + k);

    /** One quarter's main lines, before the first day or after it. Never one that is still open. */
    const made = new Map();
    function quarter(n) {
      if (n > closed || n < FIRST) return null;
      if (made.has(n)) return made.get(n);
      const extra = rows[n - FIRST];
      const main = n > 0 ? ledger.quarter(n) : { ...extra, cash: (extra.cash ?? 0) + (extra.securities ?? 0), budget: Math.round(extra.revenue * 0.99) };
      const out = { ...extra, ...main, n, label: label(n), ended: monthName(n * 3), shareBased: even.shareBased[n - FIRST], depreciation: even.depreciation[n - FIRST], rent: even.rent[n - FIRST], advertising: even.advertising[n - FIRST] };
      // Before the first day the lines come from different filings, and miss by a little.
      if (n < 1 && out.other < 0) Object.assign(out, { admin: out.admin + out.other, other: 0 });
      if (n < 1) Object.assign(out, { gross: out.revenue - out.service, margin: 1 - out.service / out.revenue, yoy: null });
      made.set(n, out);
      return out;
    }

    /** What each account cost each month of quarter `n`, in dollars, against its budget. */
    const costed = new Map();
    function costs(n) {
      if (costed.has(n)) return costed.get(n);
      const q = quarter(n);
      if (!q) return [];
      const d = roll(`costs-${n}`);
      const t = (n - FIRST) / 23;
      const names = Object.keys(TROUBLE);
      const over = d.shuffle(names).slice(0, 3);
      const under = d.shuffle(names.filter((x) => !over.includes(x))).slice(0, 2);
      const out = [];
      for (const [line, [department, accounts]] of Object.entries(ACCOUNTS)) {
        const total = Math.max(0, q[line]) * 1000;
        const fixed = accounts.map(([, share, how]) => (typeof how === "string" ? q[how] * share * 1000 : 0));
        const most = total * 0.6;
        const taken = fixed.reduce((a, b) => a + b, 0);
        const room = taken > most ? most / taken : 1;
        const drift = accounts.map(([account, weight, how]) => {
          if (typeof how === "string") return 0;
          const push = over.includes(account) ? 1.45 : under.includes(account) ? 0.66 : 1;
          return weight * (1 + how * t) * push * d.between(0.96, 1.04);
        });
        const parts = allot(Math.round(total - taken * room), drift);
        accounts.forEach(([account, , how], k) => {
          const real = typeof how === "string";
          const actual = real ? Math.round(fixed[k] * room) : parts[k];
          const amiss = over.includes(account) ? 1 : under.includes(account) ? -1 : 0;
          const swing = amiss > 0 ? d.between(1.28, 1.5) : amiss < 0 ? d.between(0.7, 0.82) : d.between(0.975, 1.03);
          const budget = Math.round(actual / swing / 300) * 100; // a month's worth, to the nearest hundred
          const even = real || /salaries|Insurance/.test(account);
          const bump = even ? [1, 1, 1] : [d.between(0.85, 1.1), d.between(0.9, 1.15), d.between(0.9, 1.2)];
          const months = allot(actual, bump);
          const told = amiss ? d.pick(TROUBLE[account][amiss > 0 ? 0 : 1]) : "";
          const where = months.indexOf(amiss < 0 ? Math.min(...months) : Math.max(...months));
          months.forEach((cost, i) => out.push({ n, m: n * 3 - 2 + i, department, account, budget, actual: cost, note: told && i === where ? told : amiss || even ? "" : d.pick(STEADY) }));
        });
      }
      out.sort((a, b) => a.m - b.m);
      costed.set(n, out);
      return out;
    }

    /** Quarter `n` by account: [{ department, account, budget, actual, over }], in dollars. */
    function byAccount(n) {
      const sums = new Map();
      for (const { department, account, budget, actual } of costs(n)) {
        const key = `${department}|${account}`;
        const it = sums.get(key) ?? { department, account, budget: 0, actual: 0 };
        it.budget += budget;
        it.actual += actual;
        sums.set(key, it);
      }
      return [...sums.values()].map((x) => ({ ...x, over: x.actual - x.budget }));
    }

    // ---- customers

    const START = ["Harbor", "Pine", "Northfield", "Cedar", "Granite", "Bluff", "Maple", "Summit", "Lakeside", "Prairie", "Sterling", "Beacon", "Copper", "Willow", "Ridge", "Fairview", "Orchard", "Juniper", "Stonebridge", "Hollow", "Marlow", "Kestrel", "Ashby", "Tamarack", "Wexford", "Dunmore", "Birchwood", "Calder", "Alder", "Foxglove"];
    const KINDS = [["Dental Group", "Healthcare"], ["Family Clinics", "Healthcare"], ["Credit Union", "Finance"], ["Insurance Brokers", "Finance"], ["Freight", "Logistics"], ["Cold Storage", "Logistics"], ["Tool & Die", "Manufacturing"], ["Packaging", "Manufacturing"], ["Outfitters", "Retail"], ["Garden Centers", "Retail"], ["Academy", "Education"], ["Tutoring", "Education"], ["Architects", "Professional services"], ["Law Offices", "Professional services"], ["Hotels", "Hospitality"], ["Catering", "Hospitality"]];
    const REGIONS = ["Midwest", "Midwest", "Northeast", "Northeast", "South", "South", "West", "West", "Canada", "Europe"];
    const SLOTS = 90;
    const SHARE = 0.44; // of monthly revenue. The rest is hundreds of small customers, on one line
    const earliest = FIRST * 3 - 2;
    const revenueIn = (m) => ledger.revenueIn(Math.max(earliest, m));

    /** The larger customers in month `m`. A customer keeps their name, price and habits until they go. */
    const listed = new Map();
    function customers(m = month) {
      if (m > month) return [];
      if (listed.has(m)) return listed.get(m);
      const names = roll("names").shuffle(START.flatMap((a) => KINDS.map(([b, industry]) => [`${a} ${b}`, industry])));
      const heft = Array.from({ length: SLOTS }, (_, k) => 1 / (k + 5) ** 0.85);
      const whole = heft.reduce((a, b) => a + b, 0);
      const out = [];
      for (let slot = 0; slot < SLOTS; slot++) {
        const d = roll(`slot-${slot}`);
        let from = -d.int(12, 50);
        for (let turn = 0; ; turn++) {
          const life = 12 * d.pick([2, 3, 3, 4, 5, 6]);
          const [name, industry] = names[(slot + turn * SLOTS) % names.length];
          const who = { name, industry, region: d.pick(REGIONS), rep: d.int(0, 2), use: d.between(0.62, 0.97), seat: d.pick([28, 34, 42, 55]), calls: d.int(0, 9), start: from };
          const until = from + life;
          if (m < until) {
            const age = m - from;
            const priced = from + Math.floor(age / 12) * 12; // the price is set again at each renewal
            const fee = Math.round((revenueIn(priced) * 1000 * SHARE * heft[slot]) / whole / 10) * 10;
            const seats = Math.max(5, Math.round(fee / who.seat));
            const going = Math.max(0, 1 - (until - m) / 9); // people stop using a thing before they stop paying
            const used = Math.round(seats * Math.min(1, who.use * (1 - 0.6 * going) + 0.02 * Math.sin(m + slot)));
            const due = priced + 12;
            out.push({ id: `C-${1000 + slot + turn * 100}`, ...who, fee, seats, used, tickets: Math.round(who.calls * (1 + going * 1.5)), left: until - m, signed: monthName(from), renews: due, renewsIn: monthName(due) });
            break;
          }
          from = until;
        }
      }
      out.sort((a, b) => b.fee - a.fee);
      listed.set(m, out);
      return out;
    }

    return { closed, month, seed, ledger, quarters, quarter, costs, byAccount, customers, label, monthName, FIRST, roll };
  }

  Object.assign(globalThis, { createPapers, allot });
}
