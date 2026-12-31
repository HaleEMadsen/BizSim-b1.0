// The big spreadsheets of the finance career: closing the books, thirteen weeks of cash, a
// budget taken apart, two investments, a company to value, and the plan for a year. Each one
// knows four things:
//
//   roll(dice, c)     what varies from game to game
//   book(x, who)      the workbook as the player gets it: tabs marked `locked` are to read
//   solve(x)          how the CFO would fill it in, as { "Tab!B5": "=..." }
//   check(grid, x, paper)   what can be marked by rule; paper.live(edits) works it out again
//
// solve() is also what the player sees beside their own once it's marked, and the tests hold
// check() to it: the CFO's own version has to earn full marks.
{
  const L = columnName;
  const K = 1000;
  const total = (list) => list.reduce((a, b) => a + b, 0);
  const h = (...names) => names.map((v) => ({ v, s: "head" }));
  const c = (v, s = "usd") => ({ v: v ?? null, s });
  const you = (s = "input") => ({ v: null, s });
  const title = (v) => [{ v, s: "title" }];
  const note = (v) => [{ v, s: "note" }];
  const usd = (v) => `${v < 0 ? "\u2212" : ""}$${Math.round(Math.abs(v)).toLocaleString("en-US")}`;
  const SCRATCH = { name: "My working", widths: [30, 14, 14, 14, 14, 14, 14, 14], freeze: [0, 0], rows: [[{ v: "Yours. Nobody marks this tab, and nobody laughs at it.", s: "note" }]] };

  /** Rows with names, so that formulas can be written without counting on fingers. */
  function page() {
    const rows = [];
    const at = {};
    return { rows, at, add(row, key = null) { if (key) at[key] = rows.length + 1; rows.push(row); return this; } };
  }
  const words = (cell) => String(cell?.v ?? "").trim();
  const num = (cell) => (typeof cell?.v === "number" ? cell.v : null);
  const hit = (cell, value, room = 0.01, least = 1) => num(cell) !== null && Math.abs(num(cell) - value) <= Math.max(Math.abs(value) * room, least);
  const part = (label, score, said, where = null) => ({ kind: "check", label, score: Math.max(0, Math.min(1, score)), note: said, where });
  const share = (list, ok) => list.filter(ok).length / (list.length || 1);
  /** The row whose first cells begin with these words. */
  const find = (grid, text, from = 0) => grid.findIndex((row, n) => n >= from && row.slice(0, 2).some((cell) => words(cell).toLowerCase().startsWith(text.toLowerCase())));
  const line = (grid, text, from = 0) => grid[find(grid, text, from)] ?? [];
  const alive = (cells, need = 0.7) => {
    const filled = cells.filter((cell) => num(cell) !== null);
    const live = filled.filter((cell) => cell.f).length / (filled.length || 1);
    return part("I can change a number and watch the rest move", filled.length < cells.length * 0.3 ? 0 : live / need, live >= need ? "Formulas throughout. Good." : filled.length ? "Too much of it is typed in by hand. When one figure changes, somebody will have to do it all again, and it'll be you." : "There's nothing in it yet.");
  };
  const LOST = [part("The layout", 0, "I couldn't find my way round it. Keep the labels down the side where they were.")];
  const last = (x) => x.papers.quarter(x.papers.closed);

  // ---- closing the books

  const BOOKS = {
    Revenue: /revenue(?!.*(defer|ahead))/i, Deferred: /defer|unearned/i, Staff: /staff|wage|payroll|salar/i, Research: /research|develop|r&d/i, Admin: /general|admin|g&a/i, Prepaid: /paid ahead|prepaid|prepay/i,
    Equipment: /equipment/i, Service: /cost of service|cost of (sales|revenue)/i, Suppliers: /supplier|payable/i, Customers: /by customers|receivable/i,
  };
  function closing(x) {
    const { v } = x;
    const q = last(x);
    const entries = [
      { key: "contract", amount: (v.contract / 12) * 2, debit: "Deferred", credit: "Revenue" }, { key: "wages", amount: v.day * v.days, debit: "Research", credit: "Staff" },
      { key: "insurance", amount: v.insurance / 4, debit: "Admin", credit: "Prepaid" }, { key: "laptops", amount: v.laptops / 20, debit: "Research", credit: "Equipment" },
      { key: "hosting", amount: v.hosting, debit: "Service", credit: "Suppliers" }, { key: "bust", amount: v.bust, debit: "Admin", credit: "Customers" }, { key: "later", amount: 0, debit: null, credit: null },
    ];
    const k = (value) => (value ?? 0) * K;
    const owned = { Cash: k(q.cash), Customers: k(q.receivables), Prepaid: k(q.prepaid), Equipment: k(q.equipment), Goodwill: k(q.goodwill) };
    const owed = { Suppliers: k(q.payables), Staff: k(q.payroll), Deferred: k(q.deferred), Debt: k(q.debt) };
    const costs = { Service: k(q.service), Selling: k(q.selling), Research: k(q.research), Admin: k(q.admin) };
    const rest = { Rest: k(q.revenue - q.net) - total(Object.values(costs)) };
    const accounts = [
      ["Cash", "Cash and securities", "Asset", owned.Cash], ["Customers", "Owed by customers", "Asset", owned.Customers], ["Prepaid", "Paid ahead", "Asset", owned.Prepaid], ["Equipment", "Equipment", "Asset", owned.Equipment], ["Goodwill", "Goodwill and everything else we own", "Asset", k(q.assets) - total(Object.values(owned)) + owned.Goodwill],
      ["Suppliers", "Owed to suppliers", "Liability", owed.Suppliers], ["Staff", "Owed to staff", "Liability", owed.Staff], ["Deferred", "Deferred revenue", "Liability", owed.Deferred], ["Debt", "Debt and everything else we owe", "Liability", k(q.liabilities) - total(Object.values(owed)) + owed.Debt],
      ["Owners", "Owners' share, at the start of the quarter", "Owners", k(q.assets - q.liabilities - q.net)],
      ["Revenue", "Revenue", "Income", k(q.revenue)], ["Service", "Cost of service", "Cost", costs.Service], ["Selling", "Sales and marketing", "Cost", costs.Selling], ["Research", "Research and development", "Cost", costs.Research], ["Admin", "General and administrative", "Cost", costs.Admin], ["Rest", "Interest, tax and the rest", "Cost", rest.Rest],
    ].map(([key, label, kind, after]) => {
      // A debit adds to what we own and to costs, and takes from everything else.
      const way = kind === "Asset" || kind === "Cost" ? 1 : -1;
      const change = total(entries.map((e) => (e.debit === key ? e.amount * way : 0) + (e.credit === key ? -e.amount * way : 0)));
      return { key, label, kind, after: Math.round(after), before: Math.round(after) - change, change };
    });
    const sum = (kind, col) => total(accounts.filter((a) => a.kind === kind).map((a) => a[col]));
    const net = (col) => sum("Income", col) - sum("Cost", col);
    return { q, entries, accounts, before: net("before"), after: net("after") };
  }
  const close = {
    name: "Closing the books",
    roll: (d) => ({ contract: d.int(8, 16) * 6000, day: d.int(18, 30) * K, days: d.int(3, 4), insurance: d.int(5, 9) * 12000, laptops: d.int(4, 8) * 15000, hosting: d.int(380, 720) * 100, bust: d.int(90, 240) * 100, later: d.int(60, 120) * K }),
    layout(x) {
      const { q, accounts } = closing(x);
      const p = page();
      p.add(title(`Closing the books for ${q.label}`)).add(note("Dollars. Yellow is yours. First the seven entries, then carry each one down to the accounts it touches.")).add([null]);
      p.add(h("Entry", "What it's about", "Amount", "Debit this account", "Credit this account"));
      ["A year's contract, billed in advance", "Three or four days of wages", "The insurance", "New laptops", "The hosting bill", "A customer who has gone under", "The contract Sales is so proud of"].forEach((t, n) => p.add([n + 1, t, you(), you("inputText"), you("inputText")], `e${n}`));
      p.add([null]).add(h("Account", "Kind", "Before", "Adjustment", "After"));
      accounts.forEach((a, n) => p.add([a.label, a.kind, c(a.before), you(), you()], `a${n}`));
      p.add([null]).add(h("Does it hold together?", "", "Before", "", "After"));
      p.add([{ v: "Net result", s: "label" }, "Income less costs", you(), null, you()], "net");
      p.add([{ v: "Left over", s: "label" }, "Assets, less liabilities, owners' share and the result. It has to be nothing", you(), null, you()], "check");
      return p;
    },
    book(x, who) {
      const { v } = x;
      const q = last(x);
      const [, month] = q.ended.match(/^(\w+) (\d+)$/) ? [0, q.ended] : [0, "the quarter"];
      return {
        title: `Closing the books ${q.label}`, hand: "Close",
        sheets: [{ name: "Close", widths: [36, 34, 15, 26, 26], freeze: [0, 1], rows: this.layout(x).rows },
          { name: "The shoebox", locked: true, widths: [7, 110], freeze: [1, 0], rows: [h("Entry", `What ${who.controller} found, as of the last day of ${month}`),
            [1, { v: `A customer signed for a year and we billed them ${usd(v.contract)} on the first day of the quarter's second month. The whole bill went into deferred revenue, and nobody has touched it since. Two of the twelve months have gone by.`, s: "wrap" }],
            [2, { v: `Engineering is paid on Fridays. The quarter ended with ${v.days} working days worked and not yet paid, at ${usd(v.day)} a day. All of it belongs in research and development.`, s: "wrap" }],
            [3, { v: `The year's insurance, ${usd(v.insurance)}, was paid on the first day of this quarter and put under "Paid ahead". It's still all there. Insurance goes in general and administrative.`, s: "wrap" }],
            [4, { v: `Laptops for the engineers, ${usd(v.laptops)}, bought on the first day of the quarter. They last five years, in equal parts, and are worth nothing at the end. No depreciation has been taken. It goes in research and development, and we take it straight off the equipment.`, s: "wrap" }],
            [5, { v: `The hosting company's bill for the last month is ${usd(v.hosting)}. It came this morning, after the books were drafted. The service was used before the quarter ended.`, s: "wrap" }],
            [6, { v: `A customer who owed us ${usd(v.bust)} has gone bankrupt, and the lawyers say we'll get nothing. We keep no reserve for this, so it goes straight to general and administrative.`, s: "wrap" }],
            [7, { v: `Sales signed a contract worth ${usd(v.later)} on the last day of the quarter. It begins next month. Nothing has been billed, paid or delivered. They'd like it "in the numbers, please, it's basically done".`, s: "wrap" }],
            [null, { v: "Every entry has two sides of the same size. A debit adds to what we own and to costs. A credit adds to what we owe, to the owners' share and to income. If an entry isn't needed, put 0 and leave the accounts empty.", s: "note" }]] }, SCRATCH],
      };
    },
    solve(x) {
      const { entries, accounts } = closing(x);
      const { v } = x;
      const { at } = this.layout(x);
      const label = (key) => accounts.find((a) => a.key === key)?.label ?? "";
      const out = {};
      const put = (cell, text) => (out[`Close!${cell}`] = String(text));
      [`=${v.contract}/12*2`, `=${v.day}*${v.days}`, `=${v.insurance}/12*3`, `=${v.laptops}/5/4`, `=${v.hosting}`, `=${v.bust}`, "0"].forEach((f, n) => put(`C${at.e0 + n}`, f));
      entries.forEach((e, n) => e.debit && (put(`D${at.e0 + n}`, label(e.debit)), put(`E${at.e0 + n}`, label(e.credit))));
      accounts.forEach((a, n) => {
        const way = a.kind === "Asset" || a.kind === "Cost";
        const bits = entries.flatMap((e, k) => (e.debit === a.key ? [`${way ? "+" : "-"}C${at.e0 + k}`] : e.credit === a.key ? [`${way ? "-" : "+"}C${at.e0 + k}`] : []));
        put(`D${at.a0 + n}`, bits.length ? `=${bits.join("").replace(/^\+/, "")}` : "0");
        put(`E${at.a0 + n}`, `=C${at.a0 + n}+D${at.a0 + n}`);
      });
      const [a0, end] = [at.a0, at.a0 + accounts.length - 1];
      const by = (col, kind) => `SUMIF($B$${a0}:$B$${end},"${kind}",${col}$${a0}:${col}$${end})`;
      for (const col of ["C", "E"]) {
        put(`${col}${at.net}`, `=${by(col, "Income")}-${by(col, "Cost")}`);
        put(`${col}${at.check}`, `=${by(col, "Asset")}-${by(col, "Liability")}-${by(col, "Owners")}-${col}${at.net}`);
      }
      return out;
    },
    check(grid, x) {
      const { entries, accounts, before, after } = closing(x);
      const top = find(grid, "Entry");
      const base = find(grid, "Account");
      if (top < 0 || base < 0) return LOST;
      const got = entries.map((e, n) => {
        const row = grid[top + 1 + n] ?? [];
        const amount = e.amount ? hit(row[2], e.amount, 0.005, 2) : row[2]?.v === 0 || (num(row[2]) === null && /none|no entry|nothing|n\/a/i.test(words(row[3]) + words(row[4])));
        const side = (cell, key) => (key ? BOOKS[key].test(words(cell)) : !words(cell) || /none|nothing|no entry|n\/a|-/i.test(words(cell)));
        const [d, cr] = [side(row[3], e.debit), side(row[4], e.credit)];
        return { amount, sides: d && cr && (Boolean(e.debit) || amount), flipped: e.debit && side(row[3], e.credit) && side(row[4], e.debit) };
      });
      const rows = accounts.map((a, n) => ({ a, row: grid[base + 1 + n] ?? [] }));
      const touched = rows.filter(({ a }) => a.change);
      const right = touched.filter(({ a, row }) => hit(row[4], a.after, 0, 3));
      const spoiled = rows.filter(({ a, row }) => !a.change && num(row[4]) !== null && !hit(row[4], a.after, 0, 3));
      const [net, bal] = [line(grid, "Net result"), line(grid, "Left over")];
      const wrong = got.flatMap((g, n) => (g.amount ? [] : [n + 1]));
      const flipped = got.flatMap((g, n) => (g.flipped ? [n + 1] : []));
      const astray = got.flatMap((g, n) => (g.sides || g.flipped ? [] : [n + 1]));
      const list = (ns) => (ns.length > 1 ? `Entries ${ns.slice(0, -1).join(", ")} and ${ns.at(-1)}` : `Entry ${ns[0]}`);
      return [
        part("The amounts", share(got, (g) => g.amount), wrong.length ? `${list(wrong)}: look again at how much belongs to this quarter.` : "All seven, including the one that should be nothing.", "Close, column C"),
        part("Which side each one goes on", share(got, (g) => g.sides), flipped.length ? `${list(flipped)}: the right two accounts, the wrong way round.` : astray.length ? `${list(astray)}: ask what we now own, owe, earned or used up. Two of those moved.` : "Every one of them.", "Close, columns D and E"),
        part("Carried down to the accounts", (right.length / touched.length) * (spoiled.length ? 0.7 : 1), right.length === touched.length ? "Each account ends where it should." : `${right.length} of the ${touched.length} accounts that had to move ended up in the right place.`, "Close, the lower half"),
        part("It balances, and the result is right", (hit(net[2], before, 0, 3) ? 0.2 : 0) + (hit(net[4], after, 0, 3) ? 0.4 : 0) + (hit(bal[4], 0, 0, 3) ? 0.4 : 0), num(bal[4]) === null ? "You haven't checked whether it balances. That's the one check that costs nothing." : !hit(bal[4], 0, 0, 3) ? `It's out by ${usd(num(bal[4]))}. Somewhere an entry has one side, or two that push the same way.` : hit(net[4], after, 0, 3) ? "It does, and so does the result." : "It balances, which proves that both sides were entered. It doesn't prove that they were right.", "Close, the last two lines"),
        alive([...rows.map(({ row }) => row[4]), net[4], bal[4]]),
      ];
    },
  };

  // ---- thirteen weeks of cash

  const WEEKS = 13;
  function weeks(x) {
    const { v } = x;
    const q = last(x);
    const base = Math.max(40, Math.round((q.revenue * K) / 13 / 500)) * 500;
    const round = (value) => Math.round(value / 500) * 500;
    const billed = v.wave.map((w) => round(base * w)); // weeks -7 to 13
    const bills = { payroll: round(base * 1.24), rent: round(base * 0.35), suppliers: round(base * 0.22), commission: round(base * 0.5), insurance: round(base * 0.6), audit: round(base * 0.4) };
    const opening = round(base * v.start);
    const least = round(base);
    const at = (t) => billed[t + 7] ?? 0;
    const lines = [
      ["Collected from customers", (t) => 0.2 * at(t) + 0.5 * at(t - 4) + 0.25 * at(t - 8)],
      ["Payroll", (t) => (t % 2 ? 0 : -bills.payroll)], ["Employer's taxes", (t) => (t > 1 && t % 2 ? -bills.payroll * 0.08 : 0)], ["Rent", (t) => ([1, 5, 9, 13].includes(t) ? -bills.rent : 0)],
      ["Suppliers", () => -bills.suppliers], ["Commissions", (t) => (t === 3 ? -bills.commission : 0)], ["Audit fee", (t) => (t === 6 ? -bills.audit : 0)], ["Insurance", (t) => (t === 8 ? -bills.insurance : 0)],
    ];
    const nets = Array.from({ length: WEEKS }, (_, k) => total(lines.map(([, f]) => f(k + 1))));
    const ends = nets.reduce((list, net) => [...list, (list.at(-1) ?? opening) + net], []);
    const lowest = Math.min(...ends);
    const first = ends.findIndex((e) => e < least) + 1;
    return { q, base, billed, bills, opening, least, lines, nets, ends, lowest, week: ends.indexOf(lowest) + 1, first, need: Math.max(0, least - lowest), rest: Math.max(0, q.cash * K - opening) };
  }
  const cash13 = {
    name: "Thirteen weeks of cash",
    // Drawn again until the account runs low in the middle, and not before anybody could act.
    roll(d, facts, papers) {
      for (let k = 0; ; k++) {
        const v = { start: d.int(20, 27) / 10, wave: Array.from({ length: 21 }, () => d.int(82, 118) / 100) };
        if (!papers || k > 60) return v;
        const w = weeks({ v, papers });
        if (w.first >= 4 && w.need > 0 && w.lowest > -w.base * 0.8) return v;
      }
    },
    layout(x) {
      const w = weeks(x);
      const p = page();
      p.add(title("Thirteen weeks of cash")).add(note("Dollars, for the everyday account. Yellow is yours. Money out goes in with a minus sign.")).add(h("Week", ...Array.from({ length: WEEKS }, (_, k) => k + 1)));
      const row = (label, key, s) => p.add([s ? { v: label, s } : label, ...Array.from({ length: WEEKS }, () => you())], key);
      row("Cash at the start", "open", "label");
      w.lines.forEach(([label], n) => row(label, `l${n}`));
      row("Net for the week", "net", "label");
      row("Cash at the end", "end", "label");
      p.add([null]).add(h("What it tells us", ""));
      p.add(["The lowest it gets", you()], "low").add(["The week that happens", you("inputNumber")], "week").add(["The least we must move across from the deposit account, to stay above our floor", you()], "need").add(["The last week in which we can ask for it", you("inputNumber")], "ask");
      return p;
    },
    book(x) {
      const w = weeks(x);
      const { bills } = w;
      return {
        title: `Thirteen weeks of cash from ${w.q.label}`, hand: "Forecast",
        sheets: [{ name: "Forecast", widths: [40, ...Array(WEEKS).fill(12)], freeze: [3, 1], rows: this.layout(x).rows },
          { name: "What we know", locked: true, widths: [44, ...Array(21).fill(11)], freeze: [0, 1], rows: [title("What we know"), note("Dollars. Weeks before this one have a minus sign or a nought: week 0 was last week."),
            h("Week", ...Array.from({ length: 21 }, (_, k) => k - 7)), ["Bills sent to customers", ...w.billed.map((b) => c(b))], [null],
            h("How customers pay", "Share"), ["In the week they're billed", c(0.2, "share")], ["Four weeks later", c(0.5, "share")], ["Eight weeks later", c(0.25, "share")], ["Never, or after a lawyer", c(0.05, "share")], [null],
            h("What goes out", "Amount", "When"), ["Payroll, each time", c(bills.payroll), "Every second week, starting in week 2"], ["Employer's taxes, share of that payroll", c(0.08, "share"), "The week after each payroll. This week's has already gone"], ["Rent, each time", c(bills.rent), "Weeks 1, 5, 9 and 13"], ["Suppliers, each week", c(bills.suppliers), "Every week"],
            ["Commissions for last quarter", c(bills.commission), "Week 3"], ["The auditors", c(bills.audit), "Week 6"], ["Insurance for the year", c(bills.insurance), "Week 8"], [null],
            h("The accounts", "Amount"), ["In the everyday account today", c(w.opening)], ["In the deposit account", c(w.rest)], ["The floor: we never let the everyday account fall below this", c(w.least)], ["Moving money across takes a week. Ask in one week and it arrives in the next."]] }, SCRATCH],
      };
    },
    solve(x) {
      const w = weeks(x);
      const { at } = this.layout(x);
      const out = {};
      const put = (cell, text) => (out[`Forecast!${cell}`] = String(text));
      const S = "'What we know'!";
      for (let t = 1; t <= WEEKS; t++) {
        const col = L(t);
        const b = (k) => (t + 8 - k >= 1 ? `${S}${L(t + 8 - k)}4` : "0");
        put(`${col}${at.open}`, t === 1 ? `=${S}$B$22` : `=${L(t - 1)}${at.end}`);
        const f = [`=${b(0)}*${S}$B$7+${b(4)}*${S}$B$8+${b(8)}*${S}$B$9`, t % 2 ? "0" : `=-${S}$B$13`, t > 1 && t % 2 ? `=${L(t - 1)}${at.l1}*${S}$B$14` : "0", [1, 5, 9, 13].includes(t) ? `=-${S}$B$15` : "0", `=-${S}$B$16`, t === 3 ? `=-${S}$B$17` : "0", t === 6 ? `=-${S}$B$18` : "0", t === 8 ? `=-${S}$B$19` : "0"];
        f.forEach((text, n) => put(`${col}${at.l0 + n}`, text));
        put(`${col}${at.net}`, `=SUM(${col}${at.l0}:${col}${at.net - 1})`);
        put(`${col}${at.end}`, `=${col}${at.open}+${col}${at.net}`);
      }
      put(`B${at.low}`, `=MIN(B${at.end}:N${at.end})`);
      put(`B${at.week}`, `=MATCH(B${at.low},B${at.end}:N${at.end},0)`);
      put(`B${at.need}`, `=MAX(0,${S}B24-B${at.low})`);
      put(`B${at.ask}`, w.first - 1);
      return out;
    },
    check(grid, x) {
      const w = weeks(x);
      if (find(grid, "Cash at the start") < 0 || find(grid, "Cash at the end") < 0) return LOST;
      const cols = Array.from({ length: WEEKS }, (_, k) => k + 1);
      const row = (label) => line(grid, label);
      const score = w.lines.map(([label, f]) => ({ label, right: cols.filter((t) => hit(row(label)[t], f(t), 0.005, 2) || (!f(t) && num(row(label)[t]) === null)).length, any: cols.some((t) => num(row(label)[t])), sign: cols.some((t) => f(t) && hit(row(label)[t], -f(t), 0.005, 2)) }));
      const [bills, collected] = [score.slice(1), score[0]];
      const off = bills.filter((s) => s.right < WEEKS || !s.any);
      const [open, net, end] = ["Cash at the start", "Net for the week", "Cash at the end"].map(row);
      const rolls = cols.filter((t) => num(end[t]) !== null && num(open[t]) !== null && hit(end[t], num(open[t]) + (num(net[t]) ?? 0), 0, 2) && hit(open[t], t === 1 ? w.opening : num(end[t - 1]) ?? NaN, 0, 2) && hit(net[t], total(w.lines.map(([label]) => num(row(label)[t]) ?? 0)), 0, 2));
      const [low, week, need, ask] = ["The lowest it gets", "The week that", "The least we must", "The last week in"].map((t) => row(t)[1]);
      const flips = score.some((s) => s.sign);
      return [
        part("Money in", collected.any ? collected.right / WEEKS : 0, collected.right === WEEKS ? "Every week, lag and all." : collected.any ? `${collected.right} of ${WEEKS} weeks. Each week collects from three different weeks' bills: this one, four back and eight back.` : "There's nothing coming in. We do have customers.", "Forecast, Collected from customers"),
        part("Money out", total(bills.map((s) => (s.any ? s.right / WEEKS : 0))) / bills.length, off.length ? `${flips ? "Money out needs a minus sign. " : ""}Look at the timing of ${off.map((s) => s.label.toLowerCase()).join(", ")}.` : "The right bills in the right weeks.", "Forecast, the lines below it"),
        part("Each week starts where the last one ended", rolls.length / WEEKS, rolls.length === WEEKS ? "It rolls, all the way along." : `It holds for ${rolls.length} of ${WEEKS} weeks. The week's opening is last week's closing, and the closing is opening plus net.`, "Forecast, first and last lines"),
        part("What it tells us", (hit(low, w.lowest, 0.005, 3) ? 0.3 : 0) + (hit(week, w.week, 0, 0.1) ? 0.2 : 0) + (hit(need, w.need, 0.005, 3) ? 0.3 : 0) + (hit(ask, w.first - 1, 0, 0.1) ? 0.2 : 0), hit(need, w.need, 0.005, 3) && hit(ask, w.first - 1, 0, 0.1) ? "The amount and the date. That's all a treasurer ever wants to know." : hit(low, w.lowest, 0.005, 3) ? "You found the bottom. The amount to move is what lifts the bottom back up to our floor, and it must arrive before the first week below the floor, not the worst one." : "Four short answers, and I act on all of them. Check them against the line above.", "Forecast, What it tells us"),
        alive([...cols.map((t) => open[t]), ...cols.map((t) => net[t]), ...cols.map((t) => end[t]), ...cols.map((t) => row("Collected")[t])]),
      ];
    },
  };

  // ---- the budget, taken apart

  function apart(x) {
    const { papers, v } = x;
    const n = papers.closed;
    const accounts = papers.byAccount(n);
    const worst = accounts.slice().sort((a, b) => b.over - a.over).slice(0, 3);
    const hosting = accounts.find((a) => a.account === "Cloud hosting");
    const now = papers.ledger.month(n * 3).customers.total;
    const planned = Math.round(now * v.planned);
    const flexed = (hosting.budget / planned) * now;
    return { n, label: papers.label(n), accounts, worst, hosting, now, planned, flexed, budget: total(accounts.map((a) => a.budget)), actual: total(accounts.map((a) => a.actual)) };
  }
  const variance = {
    name: "The budget, taken apart",
    roll: (d) => ({ planned: d.pick([0.88, 0.9, 0.92, 0.94, 1.06, 1.08]) }),
    layout(x) {
      const a = apart(x);
      const p = page();
      p.add(title(`Budget against actual, ${a.label}`)).add(note("Dollars. Yellow is yours. Over budget is a plus. Write the first line well and you can copy it down the rest.")).add(["Quarter", a.label], "quarter");
      p.add(h("Department", "Account", "Budget", "Actual", "Over (or under)", "As a share of budget"));
      a.accounts.forEach((r, k) => p.add([r.department, r.account, you(), you(), you(), you("inputShare")], `a${k}`));
      p.add([{ v: "Total", s: "label" }, null, you(), you(), you(), you("inputShare")], "sum").add([null]);
      p.add(h("The three furthest over", "Account", "Over by", "What happened", "Once, or every quarter?", "What I'd do"));
      for (let k = 0; k < 3; k++) p.add([k + 1, you("inputText"), you(), you("inputText"), you("inputText"), you("inputText")], `t${k}`);
      p.add([null]).add(h("Cloud hosting, taken apart", "", "Amount"));
      p.add(["Customers in the budget", null, c(a.planned, "int")], "planned").add(["Customers we really had", null, c(a.now, "int")], "now").add(["Budget for hosting, as approved", null, you()], "was").add(["What the budget would have been for the customers we really had", null, you()], "flex").add(["Over (or under) because of how many customers there were", null, you()], "volume").add(["Over (or under) because of what we spent on each", null, you()], "spend");
      return p;
    },
    book(x, who) {
      const a = apart(x);
      const { papers } = x;
      const quarters = papers.quarters.slice(-5);
      return {
        title: `Budget against actual ${a.label}`, hand: "Report",
        sheets: [{ name: "Report", widths: [38, 32, 14, 24, 24, 24], freeze: [4, 2], rows: this.layout(x).rows },
          { name: "Account detail", locked: true, widths: [11, 11, 26, 34, 13, 13, 46], freeze: [1, 0], rows: [h("Quarter", "Month", "Department", "Account", "Budget", "Actual", "Note"), ...quarters.flatMap((n) => papers.costs(n).map((r) => [papers.label(n), papers.monthName(r.m), r.department, r.account, c(r.budget), c(r.actual), r.note || null]))] },
          { name: "Read me", locked: true, widths: [100], freeze: [0, 0], rows: [title("How this works"), ...[`Account detail has one line for each account, each month, for the last ${quarters.length} quarters. ${who.analyst} keeps it. You need one quarter of it, added up by account.`, "SUMIFS adds up a column wherever other columns match: =SUMIFS(what to add, first column to test, what it must be, second column to test, what it must be). Two accounts share a name across departments, so test the department as well.", "Notes are what somebody typed at the time. They aren't always true, but they're a start.", "The last block splits one variance in two. If we have more customers than we planned, hosting ought to cost more, and that isn't anybody's fault. What's left over after allowing for that is."].map((v) => [{ v, s: "wrap" }])] }, SCRATCH],
      };
    },
    solve(x) {
      const a = apart(x);
      const { at } = this.layout(x);
      const out = {};
      const put = (cell, text) => (out[`Report!${cell}`] = String(text));
      const D = "'Account detail'!";
      const first = at.a0;
      const end = first + a.accounts.length - 1;
      a.accounts.forEach((_, k) => {
        const r = first + k;
        for (const [col, from] of [["C", "E"], ["D", "F"]]) put(`${col}${r}`, `=SUMIFS(${D}$${from}:$${from},${D}$A:$A,$B$${at.quarter},${D}$C:$C,$A${r},${D}$D:$D,$B${r})`);
        put(`E${r}`, `=D${r}-C${r}`);
        put(`F${r}`, `=IFERROR(E${r}/C${r},0)`);
      });
      put(`C${at.sum}`, `=SUM(C${first}:C${end})`);
      put(`D${at.sum}`, `=SUM(D${first}:D${end})`);
      put(`E${at.sum}`, `=D${at.sum}-C${at.sum}`);
      put(`F${at.sum}`, `=E${at.sum}/C${at.sum}`);
      a.worst.forEach((w, k) => {
        const r = first + a.accounts.indexOf(w);
        const said = x.papers.costs(a.n).find((l) => l.account === w.account && l.department === w.department && l.note)?.note;
        put(`B${at.t0 + k}`, w.account);
        put(`C${at.t0 + k}`, `=E${r}`);
        put(`D${at.t0 + k}`, said ?? "No note. Ask whoever signed for it");
        put(`E${at.t0 + k}`, /year|forward|deposit|repair|slipped|once/i.test(said ?? "") ? "Once: it was paid early or won't recur" : "Every quarter, until somebody acts");
        put(`F${at.t0 + k}`, /year|forward|deposit/i.test(said ?? "") ? "Take it out of the next forecast" : "Ask the owner for a plan by month end");
      });
      const host = first + a.accounts.indexOf(a.hosting);
      put(`C${at.was}`, `=C${host}`);
      put(`C${at.flex}`, `=C${at.was}/C${at.planned}*C${at.now}`);
      put(`C${at.volume}`, `=C${at.flex}-C${at.was}`);
      put(`C${at.spend}`, `=D${host}-C${at.flex}`);
      return out;
    },
    check(grid, x) {
      const a = apart(x);
      const top = find(grid, "Department");
      const three = find(grid, "The three furthest");
      if (top < 0 || three < 0) return LOST;
      const rows = a.accounts.map((r, k) => ({ r, row: grid[top + 1 + k] ?? [] }));
      const [b, s] = [rows.filter(({ r, row }) => hit(row[2], r.budget)).length, rows.filter(({ r, row }) => hit(row[3], r.actual)).length];
      const all = grid[top + 1 + rows.length] ?? [];
      const over = rows.filter(({ r, row }) => hit(row[4], r.over, 0.01, 2)).length;
      const pct = rows.filter(({ r, row }) => hit(row[5], r.budget ? r.over / r.budget : 0, 0.02, 0.0006) || (num(row[5]) !== null && hit(row[5], (100 * r.over) / (r.budget || 1), 0.02, 0.06))).length;
      const shared = rows.some(({ r, row }) => /Share-based|Depreciation/.test(r.account) && !hit(row[3], r.actual) && num(row[3]) > r.actual);
      const named = [1, 2, 3].map((k) => grid[three + k] ?? []);
      const right = named.filter((row) => a.worst.some((w) => words(row[1]).toLowerCase().replace(/^the /, "") === w.account.toLowerCase() && hit(row[2], w.over, 0.01, 2))).length;
      const told = named.filter((row) => words(row[3]).length > 8 && words(row[4]).length > 2 && words(row[5]).length > 8).length;
      const get = (label) => line(grid, label, three)[2];
      const flex = [["Budget for hosting", a.hosting.budget], ["What the budget would", a.flexed], ["Over (or under) because of how", a.flexed - a.hosting.budget], ["Over (or under) because of what", a.hosting.actual - a.flexed]].map(([label, value]) => hit(get(label), value, 0.01, 2));
      return [
        part("Adding it up by account", (b + s) / (2 * rows.length), b + s === 2 * rows.length ? "Every account, both columns." : shared ? "Some accounts share a name across departments, and yours have been added together. Test the department too." : `${b + s} of ${2 * rows.length} figures are right. Check that the quarter, the department and the account are all tested.`, "Report, columns C and D"),
        part("The differences", (over + pct) / (2 * rows.length) * 0.7 + (hit(all[2], a.budget) && hit(all[3], a.actual) && hit(all[4], a.actual - a.budget, 0.01, 2) ? 0.3 : 0), over === rows.length && pct === rows.length ? "Dollars and shares both. You need the two: 80% over on stationery is a rounding error." : "Actual less budget, then divided by budget. And a total at the bottom.", "Report, columns E and F"),
        part("The three that matter", (right / 3) * 0.5 + (told / 3) * 0.5, right < 3 ? `${right} of the three. Rank them by dollars, not by percentage.` : told < 3 ? "The right three. Now say what happened and what we'd do, for each. A list of names is only gossip." : "The right three, with a reason and a remedy for each.", "Report, The three furthest over"),
        part("Hosting, taken apart", share(flex, Boolean), flex.every(Boolean) ? "Split properly: what the customers caused, and what we did." : flex[1] ? "The flexed budget is right. The first gap is flexed less approved, and the second is actual less flexed." : "Work out the budget for one customer first. Then multiply by the customers we really had.", "Report, the last block"),
        alive(rows.flatMap(({ row }) => [row[2], row[3], row[4]])),
      ];
    },
  };

  // ---- two investments

  const YEARS = 5;
  const TAX = 0.25;
  const worth = (rate, flows) => flows.reduce((sum, f, n) => sum + f / (1 + rate) ** n, 0);
  const rateOf = (flows) => {
    let [a, b] = [-0.9, 5];
    for (let k = 0; k < 100; k++) { const mid = (a + b) / 2; if (worth(mid, flows) > 0) a = mid; else b = mid; }
    return a;
  };
  const backIn = (flows) => {
    let left = -flows[0];
    for (let n = 1; n < flows.length; n++) {
      if (flows[n] >= left) return n - 1 + left / flows[n];
      left -= flows[n];
    }
    return null;
  };
  function projects({ v }) {
    return [["Own our servers", v.a], ["The scheduling module", v.b]].map(([name, p]) => {
      const flows = [-p.cost];
      const rows = p.brings.map((brings, k) => {
        const runs = -brings * p.runs;
        const wear = -p.cost / YEARS;
        const before = brings + runs + wear;
        const tax = -before * TAX;
        const stock = -((brings - (p.brings[k - 1] ?? 0)) * p.stock);
        flows.push(before + tax - wear + stock + (k === YEARS - 1 ? p.brings[k] * p.stock : 0));
        return { brings, runs, wear, before, tax, after: before + tax, stock: stock + (k === YEARS - 1 ? p.brings[k] * p.stock : 0), flow: flows.at(-1) };
      });
      return { name, p, rows, flows, npv: worth(v.rate, flows), irr: rateOf(flows), back: backIn(flows) };
    });
  }
  const ROWS = [["Brings in", "brings"], ["Costs to run", "runs"], ["Depreciation", "wear"], ["Profit before tax", "before"], ["Tax", "tax"], ["Profit after tax", "after"], ["Add the depreciation back", "back"], ["Money tied up in customers' bills", "stock"], ["The investment itself", "cost"], ["Free cash flow", "flow"]];
  const invest = {
    name: "Two investments",
    /** Drawn until the small one has the better rate and the large one makes us richer. */
    roll(d) {
      for (let k = 0; k < 400; k++) {
        const [costA, costB] = [d.int(30, 50) * 10, d.int(110, 170) * 10];
        const ramp = d.pick([[0.3, 0.7, 1, 1.15, 1.25], [0.25, 0.6, 1, 1.25, 1.4], [0.4, 0.8, 1, 1.1, 1.15]]);
        const [saves, sells] = [costA * d.between(0.5, 0.66), costB * d.between(0.85, 1.15)];
        const v = { rate: d.pick([0.1, 0.11, 0.12]), study: d.int(4, 9) * 10, rent: d.int(3, 6) * 10,
          a: { cost: costA, brings: Array.from({ length: YEARS }, (_, n) => Math.round((saves * (1 + n * 0.04)) / 5) * 5), runs: 0.2, stock: 0 }, b: { cost: costB, brings: ramp.map((r) => Math.round((sells * r) / 10) * 10), runs: 0.4, stock: 0.1 } };
        const [a, b] = projects({ v });
        if (a.irr > b.irr + 0.03 && b.npv > a.npv * 1.25 && a.npv > 15 && a.back && b.back && a.irr < 0.6) return v;
      }
      throw new Error("no such pair of projects");
    },
    layout(x) {
      const p = page();
      p.add(title("Two investments, one budget")).add(note("Thousands of dollars. Yellow is yours. Money out has a minus sign. Year 0 is today."));
      projects(x).forEach(({ name }, n) => {
        p.add([{ v: name, s: "head" }, ...h(...Array.from({ length: YEARS + 1 }, (_, k) => `Year ${k}`))], `p${n}`);
        for (const [label, key] of ROWS) p.add([label === "Free cash flow" || label.startsWith("Profit") ? { v: label, s: "label" } : label, ...Array.from({ length: YEARS + 1 }, (_, k) => (k || ["cost", "flow"].includes(key) ? you("inputInt") : null))], `${key}${n}`);
        p.add(["Net present value", you("inputInt")], `npv${n}`).add(["Internal rate of return", you("inputShare")], `irr${n}`).add(["Payback, in years", you("inputDecimal")], `years${n}`).add([null]);
      });
      return p.add([{ v: "Which one, and why?", s: "label" }, you("inputText")], "pick");
    },
    book(x, who) {
      const { v } = x;
      const [a, b] = projects(x);
      const facts = (p, words) => [[{ v: p.name, s: "label" }], [{ v: words, s: "wrap" }], h("", ...Array.from({ length: YEARS }, (_, k) => `Year ${k + 1}`)), ["Brings in", ...p.p.brings.map((n) => c(n, "int"))], ["Costs to run, as a share of that", c(p.p.runs, "share")], ["Paid today", c(p.p.cost, "int")], ["Tied up in customers' bills, share of the year's income", c(p.p.stock, "share")], [null]];
      return {
        title: "Two investments", hand: "Model",
        sheets: [{ name: "Model", widths: [36, ...Array(YEARS + 1).fill(12)], freeze: [2, 1], rows: this.layout(x).rows },
          { name: "The proposals", locked: true, widths: [70, ...Array(YEARS).fill(11)], freeze: [0, 0], rows: [title("The proposals"), note("Thousands of dollars."), [null], ["What our money costs us", c(v.rate, "share")], ["Tax on profit. A loss earns the tax back, since the rest of us will use it one day", c(TAX, "share")], ["Depreciation: equal parts over five years, and nothing left at the end"], [null],
            ...facts(a, `From ${who.coo}: stop renting some of our cloud and run our own machines. What it "brings in" is the bill we'd stop paying.`), ...facts(b, `From ${who.sales}: build a scheduling module and sell it to the customers we already have.`),
            [{ v: "Two remarks from the meeting", s: "label" }], [{ v: `"We've already spent $${v.study}K on a study of the module, so it ought to carry that cost."`, s: "wrap" }], [{ v: `"Each project should take its share of the office rent, say $${v.rent}K a year." We'd pay the rent either way.`, s: "wrap" }], [null],
            [{ v: "Money tied up in customers' bills: when a year brings in more than the year before, that share of the increase is owed to us and not yet paid, so it goes out. In year 5 all of it comes back.", s: "note" }]] }, SCRATCH],
      };
    },
    solve(x) {
      const { at } = this.layout(x);
      const out = {};
      const put = (cell, text) => (out[`Model!${cell}`] = String(text));
      const P = "'The proposals'!";
      const list = projects(x);
      list.forEach((_, n) => {
        const base = 8 + n * 8; // where this proposal's block begins on the other tab
        const r = (key) => at[`${key}${n}`];
        for (let k = 0; k <= YEARS; k++) {
          const col = L(k + 1);
          if (k) {
            put(`${col}${r("brings")}`, `=${P}${L(k)}${base + 3}`);
            put(`${col}${r("runs")}`, `=-${col}${r("brings")}*${P}$B$${base + 4}`);
            put(`${col}${r("wear")}`, `=-${P}$B$${base + 5}/5`);
            put(`${col}${r("before")}`, `=SUM(${col}${r("brings")}:${col}${r("wear")})`);
            put(`${col}${r("tax")}`, `=-${col}${r("before")}*${P}$B$5`);
            put(`${col}${r("after")}`, `=${col}${r("before")}+${col}${r("tax")}`);
            put(`${col}${r("back")}`, `=-${col}${r("wear")}`);
            put(`${col}${r("stock")}`, `=-(${col}${r("brings")}${k > 1 ? `-${L(k)}${r("brings")}` : ""})*${P}$B$${base + 6}${k === YEARS ? `+${col}${r("brings")}*${P}$B$${base + 6}` : ""}`);
          } else put(`B${r("cost")}`, `=-${P}$B$${base + 5}`);
          put(`${col}${r("flow")}`, k ? `=SUM(${col}${r("after")}:${col}${r("cost")})` : `=B${r("cost")}`);
        }
        put(`B${r("npv")}`, `=B${r("flow")}+NPV(${P}$B$4,C${r("flow")}:G${r("flow")})`);
        put(`B${r("irr")}`, `=IRR(B${r("flow")}:G${r("flow")})`);
        put(`B${r("years")}`, String(Math.round(list[n].back * 100) / 100));
      });
      put(`B${at.pick}`, "The module: it adds more dollars at our cost of money, though its rate of return is lower. If cash were short I'd take the servers first.");
      return out;
    },
    check(grid, x) {
      const list = projects(x);
      const tops = list.map(({ name }) => find(grid, name));
      if (tops.some((t) => t < 0)) return LOST;
      const years = [1, 2, 3, 4, 5];
      const read = list.map((p, n) => {
        const row = (label) => line(grid, label, tops[n]);
        const each = (label, key) => years.filter((k) => hit(row(label)[k + 1], p.rows[k - 1][key], 0.01, 1)).length / 5;
        return {
          p, inputs: (each("Brings in", "brings") + each("Costs to run", "runs") + each("Depreciation", "wear")) / 3, taxed: (each("Profit before", "before") + each("Tax", "tax")) / 2,
          flow: share([0, ...years], (k) => hit(row("Free cash")[k + 1], p.flows[k], 0.01, 1)), stock: each("Money tied", "stock"), first: hit(row("Free cash")[1], p.flows[0], 0.01, 1),
          npv: hit(row("Net present")[1], p.npv, 0.02, 1.5), late: hit(row("Net present")[1], p.npv / (1 + x.v.rate), 0.01, 1), irr: hit(row("Internal rate")[1], p.irr, 0.01, 0.002) || hit(row("Internal rate")[1], p.irr * 100, 0.01, 0.2), back: hit(row("Payback")[1], p.back, 0.03, 0.12), cells: [...row("Profit before").slice(2, 7), ...row("Tax").slice(2, 7), ...row("Free cash").slice(1, 7)],
          loaded: years.some((k) => hit(row("Profit before")[k + 1], p.rows[k - 1].before - x.v.rent, 0.005, 0.5)) || hit(row("Free cash")[1], p.flows[0] - x.v.study, 0.005, 0.5),
        };
      });
      const both = (key) => total(read.map((r) => Number(r[key]))) / 2;
      return [
        part("From income to profit", both("inputs") * 0.5 + both("taxed") * 0.5, read.some((r) => r.loaded) ? "You've let in the study or the rent. Neither one changes with what we decide, so neither belongs here." : both("inputs") === 1 && both("taxed") === 1 ? "Clean, for both." : "Depreciation comes off before tax, because it lowers the tax. Check each line for both projects.", "Model, down to Profit after tax"),
        part("From profit to cash", both("flow") * 0.75 + both("stock") * 0.25, both("flow") === 1 ? "Depreciation added back, bills allowed for, and the investment in year 0." : both("stock") < 1 ? "Look at the money tied up in customers' bills: it goes out as income grows, and all of it comes back in year 5." : "Depreciation never left the bank, so it has to be added back. And the investment goes in year 0.", "Model, Free cash flow"),
        part("Net present value", both("npv"), both("npv") === 1 ? "Both right." : read.some((r) => r.late) ? "Close, and it's the commonest mistake there is: NPV() treats the first figure you give it as a year away. Keep year 0 outside it." : "Bring each year's cash back to today at our cost of money, and add year 0 as it stands.", "Model, Net present value"),
        part("Rate of return and payback", both("irr") * 0.6 + both("back") * 0.4, both("irr") === 1 && both("back") === 1 ? "Right, and notice that they point the other way from the present value." : "IRR() takes the whole row, year 0 included. Payback counts years until the cash is back, with the last one in part.", "Model, the two lines below it"),
        alive(read.flatMap((r) => r.cells)),
      ];
    },
  };

  // ---- what's a company worth?

  function target({ v }) {
    const cost = v.safe + v.beta * v.risk + v.small;
    let sales = v.sales;
    const years = v.growth.map((g, k) => {
      const before = sales;
      sales *= 1 + g;
      const profit = sales * v.margin[k];
      const tax = profit * TAX;
      return { sales, profit, tax, wear: sales * 0.04, kit: sales * 0.05, stock: (sales - before) * 0.03, flow: profit - tax + sales * 0.04 - sales * 0.05 - (sales - before) * 0.03 };
    });
    const later = (years.at(-1).flow * (1 + v.forever)) / (cost - v.forever);
    const now = worth(cost, [0, ...years.map((y) => y.flow)]);
    const tail = later / (1 + cost) ** 5;
    const multiples = v.peers.map((p) => p.value / p.sales);
    const middle = multiples.slice().sort((a, b) => a - b)[2];
    return { cost, years, later, now, tail, whole: now + tail, equity: now + tail - v.debt + v.cash, multiples, middle, peers: middle * v.sales, peersEquity: middle * v.sales - v.debt + v.cash };
  }
  const value = {
    name: "What's it worth?",
    roll(d) {
      const sales = d.int(28, 52) * 100;
      const names = d.shuffle(["Tallis", "Orrery", "Fernway", "Bluebell Systems", "Cobbler", "Penrose Data", "Marchland", "Quayside"]).slice(0, 5);
      const odd = d.int(0, 4);
      const v = {
        sales, growth: [d.int(14, 18), d.int(12, 14), d.int(10, 12), 8, 6].map((g) => g / 100), margin: [d.int(12, 14), 15, 17, 18, 19].map((m) => m / 100), safe: d.pick([0.021, 0.024, 0.027]), beta: d.pick([1.1, 1.2, 1.3, 1.4]), risk: d.pick([0.05, 0.055, 0.06]), small: 0.03, forever: 0.025, debt: d.int(4, 10) * 100, cash: d.int(1, 5) * 100,
        peers: names.map((name, n) => { const s = d.int(30, 260) * 100; return { name, sales: s, value: Math.round((s * (n === odd ? d.between(8, 11) : d.between(1.5, 2.6))) / 100) * 100 }; }), odd,
      };
      const t = target({ v });
      return { ...v, ask: Math.round((Math.max(t.equity, t.peersEquity) * d.between(1.15, 1.35)) / 100) * 100 };
    },
    layout(x) {
      const { v } = x;
      const p = page();
      p.add(title("What's Kestrel Scheduling worth?")).add(note("Thousands of dollars. Yellow is yours."));
      p.add(["What their owners would want to earn on their money", you("inputShare")], "cost").add([null]);
      p.add(h("The cash it will make", "Last year", ...Array.from({ length: 5 }, (_, k) => `Year ${k + 1}`)));
      for (const [label, key] of [["Sales", "sales"], ["Profit before interest and tax", "profit"], ["Tax on it", "tax"], ["Depreciation, added back", "wear"], ["Spent on equipment", "kit"], ["Tied up in customers' bills", "stock"], ["Free cash flow", "flow"], ["Worth today", "today"]]) p.add([label, key === "sales" ? c(v.sales, "int") : null, ...Array.from({ length: 5 }, () => you("inputInt"))], key);
      p.add([null]).add(h("Adding it up", "Amount"));
      p.add(["The five years, today", you("inputInt")], "now").add(["Everything after year 5, as of year 5", you("inputInt")], "later").add(["The same, today", you("inputInt")], "tail").add(["The whole business", you("inputInt")], "whole").add(["Less its debts, plus its cash: what the shares are worth", you("inputInt")], "equity").add([null]);
      p.add(h("What others have paid", "Multiple of sales"));
      v.peers.forEach((peer, n) => p.add([peer.name, you("inputDecimal")], `peer${n}`));
      p.add(["The middle one", you("inputDecimal")], "middle").add(["The whole business, at that multiple", you("inputInt")], "peers").add(["What the shares are worth, that way", you("inputInt")], "peersEquity").add([null]);
      return p.add([{ v: "The most I'd pay for the shares", s: "label" }, you("inputInt")], "most").add([{ v: "Because", s: "label" }, you("inputText")], "why");
    },
    book(x, who) {
      const { v } = x;
      return {
        title: "What's Kestrel worth", hand: "Valuation",
        sheets: [{ name: "Valuation", widths: [52, 13, 12, 12, 12, 12, 12], freeze: [2, 1], rows: this.layout(x).rows },
          { name: "What we know", locked: true, widths: [62, 12, 12, 12, 12, 12], freeze: [0, 0], rows: [title("Kestrel Scheduling"), note(`Thousands of dollars. Collected by ${who.development ?? "Corporate Development"}.`), h("", ...Array.from({ length: 5 }, (_, k) => `Year ${k + 1}`)), ["Sales growth we expect", ...v.growth.map((g) => c(g, "share"))], ["Profit before interest and tax, share of sales", ...v.margin.map((m) => c(m, "share"))], [null],
            ["Tax", c(TAX, "share")], ["Depreciation, share of the year's sales", c(0.04, "share")], ["Equipment bought, share of the year's sales", c(0.05, "share")], ["Tied up in customers' bills, share of the increase in sales", c(0.03, "share")], ["Growth for ever after year 5", c(v.forever, "share")], [null],
            h("What owners want to earn", ""), ["What a government bond pays", c(v.safe, "share")], ["Extra that shares in general pay", c(v.risk, "share")], ["Beta: how much harder this trade swings than the market", c(v.beta, "ratio")], ["Extra for being small", c(v.small, "share")], [null],
            h("What it owes and owns", ""), ["Debts", c(v.debt, "int")], ["Cash", c(v.cash, "int")], ["What the owner is asking for the shares", c(v.ask, "int")], [null],
            h("Companies like it, sold lately", "Whole price", "Sales"), ...v.peers.map((p) => [p.name, c(p.value, "int"), c(p.sales, "int")])] }, SCRATCH],
      };
    },
    solve(x) {
      const { at } = this.layout(x);
      const out = {};
      const put = (cell, text) => (out[`Valuation!${cell}`] = String(text));
      const W = "'What we know'!";
      const t = target(x);
      put(`B${at.cost}`, `=${W}B14+${W}B16*${W}B15+${W}B17`);
      for (let k = 1; k <= 5; k++) {
        const [col, was, there] = [L(k + 1), L(k), L(k)];
        put(`${col}${at.sales}`, `=${was}${at.sales}*(1+${W}${there}4)`);
        put(`${col}${at.profit}`, `=${col}${at.sales}*${W}${there}5`);
        put(`${col}${at.tax}`, `=-${col}${at.profit}*${W}$B$7`);
        put(`${col}${at.wear}`, `=${col}${at.sales}*${W}$B$8`);
        put(`${col}${at.kit}`, `=-${col}${at.sales}*${W}$B$9`);
        put(`${col}${at.stock}`, `=-(${col}${at.sales}-${was}${at.sales})*${W}$B$10`);
        put(`${col}${at.flow}`, `=SUM(${col}${at.profit}:${col}${at.stock})`);
        put(`${col}${at.today}`, `=${col}${at.flow}/(1+$B$${at.cost})^${k}`);
      }
      put(`B${at.now}`, `=SUM(C${at.today}:G${at.today})`);
      put(`B${at.later}`, `=G${at.flow}*(1+${W}B11)/(B${at.cost}-${W}B11)`);
      put(`B${at.tail}`, `=B${at.later}/(1+B${at.cost})^5`);
      put(`B${at.whole}`, `=B${at.now}+B${at.tail}`);
      put(`B${at.equity}`, `=B${at.whole}-${W}B20+${W}B21`);
      x.v.peers.forEach((_, n) => put(`B${at.peer0 + n}`, `=${W}B${25 + n}/${W}C${25 + n}`));
      put(`B${at.middle}`, `=MEDIAN(B${at.peer0}:B${at.peer0 + 4})`);
      put(`B${at.peers}`, `=B${at.middle}*B${at.sales}`);
      put(`B${at.peersEquity}`, `=B${at.peers}-${W}B20+${W}B21`);
      put(`B${at.most}`, `=ROUND(AVERAGE(B${at.equity},B${at.peersEquity}),-2)`);
      put(`B${at.why}`, `Two methods, two answers, and I'd stay between them. ${Math.round((t.tail / t.whole) * 100)}% of the first one is what happens after year five, which nobody knows.`);
      return out;
    },
    check(grid, x) {
      const { v } = x;
      const t = target(x);
      if (find(grid, "Free cash flow") < 0 || find(grid, "What others") < 0) return LOST;
      const row = (label) => line(grid, label);
      const five = [1, 2, 3, 4, 5];
      const each = (label, get) => five.filter((k) => hit(row(label)[k + 1], get(t.years[k - 1], k), 0.01, 1)).length / 5;
      const one = (label, want) => hit(row(label)[1], want, 0.012, 1.5);
      const signs = five.some((k) => hit(row("Tax on it")[k + 1], t.years[k - 1].tax, 0.01, 1));
      const flows = (each("Sales", (y) => y.sales) + each("Profit before", (y) => y.profit)) / 2;
      const rate = hit(row("What their owners")[1], t.cost, 0, 0.0006) || hit(row("What their owners")[1], t.cost * 100, 0, 0.06);
      const others = find(grid, "What others");
      const peers = v.peers.filter((_, n) => hit(grid[others + 1 + n]?.[1], t.multiples[n], 0.02, 0.01)).length / 5;
      const [low, high] = [Math.min(t.equity, t.peersEquity), Math.max(t.equity, t.peersEquity)];
      const most = num(row("The most I'd")[1]);
      const why = words(row("Because")[1]);
      const flow = each("Free cash", (y) => y.flow);
      return [
        part("The rate", rate ? 1 : 0, rate ? "Safe rate, plus beta times the premium, plus the extra for size." : "Start with the bond. Add beta times what shares pay extra. Add the bit for being small.", "Valuation, first line"),
        part("Five years of cash", flows * 0.4 + flow * 0.6, flow === 1 ? "Every year of it." : signs ? "Tax, equipment and bills go out, so they need a minus. Then add the column up." : flows === 1 ? "Sales and profit are right. From there, taxes, equipment and customers' bills come off, and depreciation goes back on." : "Each year's sales grow from the year before, not from last year's.", "Valuation, The cash it will make"),
        part("What that's worth today", [["The five years", t.now], ["Everything after", t.later], ["The same, today", t.tail], ["The whole business", t.whole], ["Less its debts", t.equity]].filter(([label, want]) => one(label, want)).length / 5, one("Less its debts", t.equity) ? "Right down to the shares." : one("The whole business", t.whole) ? "The business is right. A buyer of the shares takes on the debts and gets the cash." : "The value after year 5 is next year's cash over the rate less the growth, and then it has to be brought back five years as well.", "Valuation, Adding it up"),
        part("What others paid", peers * 0.4 + (one("The middle one", t.middle) || hit(row("The middle one")[1], t.middle, 0.01, 0.01) ? 0.2 : 0) + (one("The whole business, at", t.peers) ? 0.2 : 0) + (one("What the shares are worth, that", t.peersEquity) ? 0.2 : 0), hit(row("The middle one")[1], t.middle, 0.01, 0.01) ? "The middle, not the average. One of those five was bought by somebody in love." : "Whole price over sales, for each. Then the middle one of the five, not the average: one of them is absurd.", "Valuation, What others have paid"),
        part("A price, and a reason", (most === null ? 0 : most <= high * 1.08 && most >= low * 0.6 ? 0.6 : 0.2) + (why.split(/\s+/).length > 5 ? 0.4 : 0), most === null ? "You didn't name a price. A valuation without a price is a hobby." : most > high * 1.08 ? "That's more than either method can find. Somebody has to explain the difference, and it would be me." : why.split(/\s+/).length > 5 ? "A figure the working supports, and a reason." : "I can see the figure. I'd like the reason beside it.", "Valuation, the last two lines"),
        alive([...five.map((k) => row("Sales")[k + 1]), ...five.map((k) => row("Free cash")[k + 1]), ...["The five years", "Everything after", "The whole business"].map((label) => row(label)[1])]),
      ];
    },
  };

  // ---- the plan for a year

  const DRIVERS = [["New customers, a quarter", "fresh", "inputNumber"], ["Customers lost, share of those we have, a quarter", "churn", "inputShare"], ["Price: what a customer pays, a month", "price", "input"], ["People at the start of the year", "heads", "inputNumber"], ["People hired, a quarter", "hires", "inputNumber"], ["What a person costs, a quarter", "pay", "input"],
    ["Serving a customer (hosting and the like), a quarter", "serve", "input"], ["Marketing for each new customer", "market", "input"], ["Commissions, for each new customer", "commission", "input"], ["Everything else, a quarter", "rest", "input"], ["Cash that isn't profit, a quarter (customers paying ahead, less equipment)", "timing", "input"]];
  const LINES = [["Customers at the start", "c0"], ["New customers", "cn"], ["Customers lost", "cl"], ["Customers at the end", "c1"], ["Revenue", "rev"], ["People", "ppl"], ["Pay", "pay"], ["Serving customers", "srv"], ["Marketing", "mkt"], ["Commissions", "com"], ["Everything else", "els"], ["Total costs", "tot"], ["Operating result", "res"], ["Cash at the start", "k0"], ["Cash that isn't profit", "tim"], ["Cash at the end", "k1"]];
  /** How the last three quarters went, in the terms the plan is made in. */
  function pattern(x) {
    const { papers } = x;
    const n = papers.closed;
    const list = [n - 2, n - 1, n];
    const mean = (f) => total(list.map(f)) / 3;
    const sum = (q, test) => total(papers.byAccount(q).filter((a) => test.test(a.account)).map((a) => a.actual));
    const months = (q) => [2, 1, 0].map((k) => papers.ledger.month(q * 3 - k));
    const [WAGES, SERVE, MARKET] = [/salaries|Share-based|Contract developers/, /Cloud hosting|Support and monitoring|Payment processing|Implementation/, /Advertising|Events|Partner fees|CRM/];
    const q = papers.quarter(n);
    const heads = q.headcount;
    const customers = months(n)[2].customers.total;
    const fresh = mean((k) => total(months(k).map((m) => m.customers.won)));
    const serve = mean((k) => sum(k, SERVE) / months(k)[2].customers.total);
    const price = Math.round((months(n)[2].mrr * K) / customers / 10) * 10;
    const rest = mean((k) => total(papers.byAccount(k).map((a) => a.actual)) - sum(k, WAGES) - sum(k, SERVE) - sum(k, MARKET) - sum(k, /Commissions/)) + mean((k) => (papers.quarter(k).other ?? 0) * K);
    const ten = (value, by = 10) => Math.round(value / by) * by;
    return {
      n, customers, cash: q.cash * K, revenue: total([n - 3, ...list].map((k) => papers.quarter(k).revenue)) * K, result: total([n - 3, ...list].map((k) => papers.quarter(k).operating ?? 0)) * K,
      fresh: Math.round(fresh), churn: Math.round(mean((k) => total(months(k).map((m) => m.customers.lost)) / months(k)[0].customers.total) * 1000) / 1000, price, heads, hires: Math.max(0, Math.round((heads - 46) / 3)), pay: ten(mean((k) => sum(k, WAGES) / papers.quarter(k).headcount), 100),
      serve: ten(serve), market: ten(mean((k) => sum(k, MARKET)) / fresh, 100), commission: ten(mean((k) => sum(k, /Commissions/)) / fresh, 100), rest: ten(rest, 1000), timing: ten(mean((k) => (papers.quarter(k).operations - papers.quarter(k).operating - (papers.quarter(k).capex ?? 0)) * K), 1000),
    };
  }
  /** What one set of drivers makes of the year. */
  function year(p, v) {
    let [customers, cash, heads] = [p.customers, p.cash, v.heads];
    const quarters = [1, 2, 3, 4].map(() => {
      const [c0, k0] = [customers, cash];
      const cl = c0 * v.churn;
      customers = c0 + v.fresh - cl;
      heads += v.hires;
      const rev = ((c0 + customers) / 2) * v.price * 3;
      const costs = { pay: heads * v.pay, srv: ((c0 + customers) / 2) * v.serve, mkt: v.fresh * v.market, com: v.fresh * v.commission, els: v.rest };
      const tot = total(Object.values(costs));
      cash += rev - tot + v.timing;
      return { c0, cn: v.fresh, cl, c1: customers, rev, ppl: heads, ...costs, tot, res: rev - tot, k0, tim: v.timing, k1: cash };
    });
    return { quarters, revenue: total(quarters.map((q) => q.rev)), result: total(quarters.map((q) => q.res)), cash };
  }
  const plan = {
    name: "The plan for next year",
    roll: () => ({}),
    layout(x) {
      const p = page();
      const was = pattern(x);
      p.add(title(`The plan for year ${Math.ceil((was.n + 2) / 4)}`)).add(note("Dollars. Yellow is yours. Everything below the drivers should follow from the drivers, so that changing one number changes the year."));
      p.add([{ v: "Which case is running? 1 expected, 2 good, 3 bad", s: "label" }, { v: 1, s: "inputNumber" }], "case").add([null]);
      p.add(h("Drivers", "Running now", "Expected", "Good", "Bad", "Lately", "Why I expect that"));
      for (const [label, key, s] of DRIVERS) p.add([label, you(s), you(s), you(s), you(s), c(was[key], key === "churn" ? "share" : ["fresh", "heads", "hires"].includes(key) ? "int" : "usd"), you("inputText")], `d-${key}`);
      p.add([null]).add(h("The year", "Q1", "Q2", "Q3", "Q4", "Year"));
      for (const [label, key] of LINES) p.add([["Revenue", "Total costs", "Operating result", "Cash at the end"].includes(label) ? { v: label, s: "label" } : label, ...Array.from({ length: 4 }, () => you(["c0", "cn", "cl", "c1", "ppl"].includes(key) ? "inputNumber" : "input")), ["rev", "pay", "srv", "mkt", "com", "els", "tot", "res"].includes(key) ? you() : null], key);
      p.add([null]).add(h("Three ways it could go", "Expected", "Good", "Bad"));
      p.add(["Revenue for the year", you(), you(), you()], "w0").add(["Operating result for the year", you(), you(), you()], "w1").add(["Cash at the end of the year", you(), you(), you()], "w2").add([null]);
      return p.add([{ v: "In the bad case I'd act when", s: "label" }, you("inputText")], "when").add([{ v: "And I'd do this", s: "label" }, you("inputText")], "act");
    },
    book(x, who) {
      const was = pattern(x);
      const { papers } = x;
      const list = papers.quarters.slice(-4).map(papers.quarter);
      return {
        title: `The plan for year ${Math.ceil((was.n + 2) / 4)}`, hand: "Plan",
        sheets: [{ name: "Plan", widths: [54, 14, 14, 14, 14, 14, 60], freeze: [2, 1], rows: this.layout(x).rows },
          { name: "What we know", locked: true, widths: [46, ...list.map(() => 14), 14], freeze: [3, 1], rows: [title("The last four quarters"), note("Dollars. The plan starts from where the last of these ended, as if the coming quarter were already over: near enough for a first go."), h("", ...list.map((q) => q.label)),
            ["Revenue", ...list.map((q) => c(q.revenue * K))], ["Costs of every kind", ...list.map((q) => c((q.service + q.selling + q.research + q.admin + (q.other ?? 0)) * K))], ["Operating result", ...list.map((q) => c((q.revenue - q.service - q.selling - q.research - q.admin - (q.other ?? 0)) * K))], ["Cash at the end", ...list.map((q) => c(q.cash * K))], ["People at the end", ...list.map((q) => c(q.headcount, "int"))], [null],
            [{ v: "Where the plan starts", s: "label" }], ["Customers", c(was.customers, "int")], ["Cash", c(was.cash)], ["Revenue, the last four quarters together", c(was.revenue)], [null], [{ v: "What people said when I asked", s: "label" }],
            ...[`${who.sales}: "Put the new customers up by a third. I can feel it." They felt it last year as well.`, `${who.coo}: "I need people. And hosting gets dearer per customer before it gets cheaper."`, `${who.hrHead}: "Pay has to rise by 3 to 4 percent, or we'll be hiring the same jobs twice."`, `${who.controller}: "Everything else goes up by about 3 percent a year if nobody's looking, and by 8 if they aren't looking at all."`].map((v) => [{ v, s: "wrap" }])] },
          { name: "How to build it", locked: true, widths: [104], freeze: [0, 0], rows: [title("How to build it"), ...["1. Fill in the three cases. \"Lately\" is how the last three quarters went, on average. Start from it and move away for a reason.", "2. \"Running now\" picks one of the three: =CHOOSE($B$3, C6, D6, E6), copied down.", "3. Customers at the end are those at the start, plus new, less lost. The next quarter starts with them.", "4. Revenue is the average of the customers at the start and the end, times the price, times three months. Serving customers uses the same average.", "5. People grow by the hires each quarter, and each costs a quarter's pay. Marketing and commissions follow new customers.", "6. Cash at the end is cash at the start, plus the operating result, plus the cash that isn't profit.", "7. Switch the case to 1, 2 and 3 in turn, and write down what each one gives under \"Three ways it could go\".", "Leave the case on 1 when you hand it in."].map((v) => [{ v, s: "wrap" }])] }, SCRATCH],
      };
    },
    cases(x) {
      const was = pattern(x);
      const make = (f) => Object.fromEntries(DRIVERS.map(([, key]) => [key, f[key] ?? was[key]]));
      const up = (value, by, to = 10) => Math.round((value * by) / to) * to;
      return [
        make({ fresh: Math.round(was.fresh * 1.05), price: up(was.price, 1.02), pay: up(was.pay, 1.035, 100), rest: up(was.rest, 1.03, 1000) }),
        make({ fresh: Math.round(was.fresh * 1.25), churn: Math.round(was.churn * 850) / 1000, price: up(was.price, 1.04), hires: was.hires + 1, pay: up(was.pay, 1.035, 100), rest: up(was.rest, 1.04, 1000) }),
        make({ fresh: Math.round(was.fresh * 0.65), churn: Math.round(was.churn * 1500) / 1000, hires: 0, market: up(was.market, 1 / 0.65, 100), pay: up(was.pay, 1.03, 100), rest: up(was.rest, 1.05, 1000), timing: Math.round((was.timing - Math.abs(was.timing) / 2) / 1000) * 1000 - 20000 }),
      ];
    },
    solve(x) {
      const was = pattern(x);
      const { at } = this.layout(x);
      const out = {};
      const put = (cell, text) => (out[`Plan!${cell}`] = String(text));
      const cases = this.cases(x);
      const WHY = { fresh: "A little above lately. Sales asked for a third more, and nothing has changed to earn it", churn: "As lately. Hoping isn't a plan", price: "Two percent at renewal", heads: "Where we are today", hires: "The same pace as this year", pay: "HR says 3 to 4 percent, and they're the ones who'll be right", serve: "Flat: dearer servers, better used", market: "As lately", commission: "As lately. It follows the sales", rest: "Three percent, with somebody looking", timing: "As lately, though it's the line I trust least" };
      for (const [, key] of DRIVERS) {
        const r = at[`d-${key}`];
        put(`B${r}`, `=CHOOSE($B$${at.case},C${r},D${r},E${r})`);
        cases.forEach((v, n) => put(`${"CDE"[n]}${r}`, v[key]));
        put(`G${r}`, WHY[key]);
      }
      const D = (key) => `$B$${at[`d-${key}`]}`;
      ["B", "C", "D", "E"].forEach((col, k) => {
        const [was1, r] = [L(k), (key) => `${col}${at[key]}`];
        put(r("c0"), k ? `=${was1}${at.c1}` : "='What we know'!B11");
        put(r("cn"), `=${D("fresh")}`);
        put(r("cl"), `=${r("c0")}*${D("churn")}`);
        put(r("c1"), `=${r("c0")}+${r("cn")}-${r("cl")}`);
        put(r("rev"), `=AVERAGE(${r("c0")},${r("c1")})*${D("price")}*3`);
        put(r("ppl"), `=${k ? `${was1}${at.ppl}` : D("heads")}+${D("hires")}`);
        put(r("pay"), `=${r("ppl")}*${D("pay")}`);
        put(r("srv"), `=AVERAGE(${r("c0")},${r("c1")})*${D("serve")}`);
        put(r("mkt"), `=${r("cn")}*${D("market")}`);
        put(r("com"), `=${r("cn")}*${D("commission")}`);
        put(r("els"), `=${D("rest")}`);
        put(r("tot"), `=SUM(${r("pay")}:${r("els")})`);
        put(r("res"), `=${r("rev")}-${r("tot")}`);
        put(r("k0"), k ? `=${was1}${at.k1}` : "='What we know'!B12");
        put(r("tim"), `=${D("timing")}`);
        put(r("k1"), `=${r("k0")}+${r("res")}+${r("tim")}`);
      });
      for (const key of ["rev", "pay", "srv", "mkt", "com", "els", "tot", "res"]) put(`F${at[key]}`, `=SUM(B${at[key]}:E${at[key]})`);
      cases.forEach((v, n) => {
        const y = year(was, v);
        [y.revenue, y.result, y.cash].forEach((value, k) => put(`${"BCD"[n]}${at.w0 + k}`, Math.round(value)));
      });
      put(`B${at.when}`, "New customers fall below plan two quarters running, or cash drops under six months of losses");
      put(`B${at.act}`, "Stop hiring that month, then cut events and contractors. Pay comes last, and all at once");
      return out;
    },
    check(grid, x, paper) {
      const was = pattern(x);
      const [top, mid, low] = [find(grid, "Drivers"), find(grid, "The year"), find(grid, "Three ways")];
      if (top < 0 || mid < 0 || low < 0) return LOST;
      const drivers = DRIVERS.map((_, n) => grid[top + 1 + n] ?? []);
      const filled = drivers.filter((row) => [2, 3, 4].every((k) => num(row[k]) !== null)).length;
      const reasons = drivers.filter((row) => words(row[6]).split(/\s+/).length > 2).length;
      const read = (k) => Object.fromEntries(DRIVERS.map(([, key], n) => [key, num(drivers[n][k]) ?? 0]));
      const picks = drivers.filter((row) => num(row[1]) !== null && Math.abs(num(row[1]) - (num(row[2]) ?? NaN)) < 1e-6).length;
      const row = (label, from = mid) => line(grid, label, from);
      const want = year(was, read(1));
      const right = (key, room = 0.01) => { const label = LINES.find(([, k]) => k === key)[0]; return [0, 1, 2, 3].filter((k) => hit(row(label)[k + 1], want.quarters[k][key], room, key.startsWith("c") && key !== "com" ? 1.1 : 60)).length / 4; };
      const any = [1, 2, 3, 4].some((k) => num(row("Revenue")[k]));
      const [customers, revenue, costs, cash] = [["c0", "cl", "c1"], ["rev"], ["ppl", "pay", "srv", "mkt", "com", "els", "tot"], ["res", "k0", "k1"]].map((keys) => (any ? total(keys.map((k) => right(k))) / keys.length : 0));
      const ends = [2, 3, 4].map((k) => year(was, read(k)));
      const said = ends.map((e, n) => [["Revenue for", e.revenue], ["Operating result for", e.result], ["Cash at the end of", e.cash]].filter(([label, v]) => hit(row(label, low)[n + 1], v, 0.02, 2000)).length);
      const badly = ends[2];
      // Turn the switch and see whether the year moves with it.
      const box = `Plan!B${find(grid, "Which case") + 1}`;
      const turned = paper?.live ? paper.live({ [box]: "3" }) : null;
      const moves = turned ? hit(line(turned, "Revenue", mid)[1], ends[2].quarters[0].rev, 0.01, 60) && ends[2].revenue !== ends[0].revenue : drivers.every((r) => r[1]?.f);
      const growth = was.revenue ? ends[0].revenue / was.revenue - 1 : 0;
      const lately = pattern(x) && (x.papers.quarter(was.n).revenue / x.papers.quarter(was.n - 3).revenue) ** (4 / 3) - 1;
      const sane = filled === DRIVERS.length && Math.abs(growth - lately) < 0.25;
      return [
        part("Three cases, with reasons", (filled / DRIVERS.length) * 0.5 + Math.min(1, reasons / 6) * 0.3 + (sane ? 0.2 : 0), filled < DRIVERS.length ? `${filled} of ${DRIVERS.length} drivers have all three cases.` : !sane ? `Your expected year grows ${x.pct(growth)}. Lately we've been growing at about ${x.pct(lately)} a year. Either you know something, or you've slipped a digit.` : reasons < 6 ? "All there. Too few of them say why." : "All there, believable, and most of them say why.", "Plan, Drivers"),
        part("The switch works", moves ? 1 : picks >= DRIVERS.length - 1 ? 0.4 : 0, moves ? "I turned it to the bad case and the whole year moved. That's a model." : picks >= DRIVERS.length - 1 ? "The right figures are running, and when I turn the switch nothing happens. CHOOSE or INDEX, on every driver." : "\"Running now\" should pick one of the three cases for every driver.", "Plan, column B of the drivers"),
        part("Customers and revenue", customers * 0.5 + revenue * 0.5, customers === 1 && revenue === 1 ? "It rolls from quarter to quarter, and the revenue follows." : customers === 1 ? "The customers roll. Revenue is the average of start and end, times price, times three months." : "Customers at the end are start, plus new, less lost, and the next quarter begins with them.", "Plan, The year, top"),
        part("Costs", costs, costs > 0.99 ? "Every one follows what drives it." : "People grow by the hires first, and then cost a quarter's pay each. Marketing and commissions follow the new customers. Check each line, and the total.", "Plan, The year, middle"),
        part("Result and cash", cash, cash > 0.99 ? "Down to the bank balance." : "Cash at the end is cash at the start, plus the result, plus the cash that isn't profit. Then it carries over.", "Plan, The year, bottom"),
        part("Three ways it could go", total(said) / 9 * 0.6 + (filled === DRIVERS.length && badly.revenue < ends[0].revenue ? 0.2 : 0) + (words(row("In the bad case", low)[1]).length > 12 && words(row("And I'd do", low)[1]).length > 12 ? 0.2 : 0), total(said) === 9 ? (badly.revenue < ends[0].revenue ? "All nine figures match the model. And you've said when we'd act, I hope." : "They match the model. But your bad case isn't bad.") : `${total(said)} of the 9 figures match what the model gives when I turn the switch.`, "Plan, Three ways it could go"),
        alive([1, 2, 3, 4].flatMap((k) => ["Revenue", "Total costs", "Operating result", "Cash at the end", "Customers at the end"].map((label) => row(label)[k])), 0.9),
      ];
    },
  };

  const FINBOOKS = { close, cash13, variance, invest, value, plan };
  /** The workbook with somebody's cells typed over it, as another workbook: for Google, or to look at. */
  function filledIn(book, edits) {
    const calc = createCalc(book.sheets, edits);
    return { ...book, sheets: book.sheets.map((sheet) => {
      const [rows, cols] = calc.size(sheet.name);
      return { ...sheet, rows: Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, k) => {
        const cell = sheet.rows[r]?.[k] ?? null;
        const text = edits[`${sheet.name}!${formulaParts.address(r, k)}`];
        if (text === undefined) return cell;
        const s = typeof cell === "object" && cell?.s ? cell.s : "plain";
        const v = calc.value(sheet.name, r, k);
        const plain = v !== null && typeof v === "object" ? null : v;
        return String(text).startsWith("=") && text.length > 1 ? { f: text.slice(1), v: plain, s } : { v: plain, s };
      })) };
    }) };
  }
  Object.assign(globalThis, { FINBOOKS, filledIn });
}
