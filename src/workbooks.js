// The spreadsheets themselves, laid out as somebody in Finance or Sales would. Each function
// takes papers (papers.js) and returns a workbook for zip.js. Totals and ratios are formulas,
// with their value worked out here too, so that the game can show the same page by itself.
{
  const L = (n) => columnName(n);
  const head = (...names) => names.map((v) => ({ v, s: "head" }));
  const cell = (v, s = "int") => ({ v: v ?? null, s });
  const calc = (f, v, s = "int") => ({ f, v: Number.isFinite(v) ? v : null, s });
  const total = (list) => list.reduce((a, b) => a + b, 0);
  const WORKING = { name: "My working", widths: [30, 14, 14, 14, 14, 14, 14, 14], freeze: [0, 0], rows: [[{ v: "Yours. Nobody else touches this tab.", s: "note" }]] };
  const readMe = (title, lines) => ({ name: "Read me", widths: [96], freeze: [0, 0], rows: [[{ v: title, s: "title" }], [null], ...lines.map((v) => [{ v, s: "wrap" }])] });

  /** Lines down the side, quarters along the top. A line is [label, get(q), style] or, for a sum, [label, formula(column, column a year ago), value(q, a year ago), style]. */
  function across(papers, name, lines, note) {
    const list = papers.quarters.map(papers.quarter);
    const rows = [[{ v: name, s: "title" }], [{ v: note, s: "note" }], [{ v: "", s: "head" }, ...list.map((q) => ({ v: q.label, s: "head" }))], [{ v: "Quarter ended", s: "note" }, ...list.map((q) => ({ v: q.ended, s: "note" }))]];
    for (const line of lines) {
      if (!line) {
        rows.push([null]);
        continue;
      }
      const [label, a, b, s = "int"] = line;
      const sum = typeof b === "function";
      rows.push([{ v: label, s: s === "total" ? "label" : "plain" }, ...list.map((q, k) => {
        if (!sum) return cell(a(q), b);
        const f = a(L(k + 1), k > 3 ? L(k - 3) : null);
        const v = b(q, list[k - 4]);
        return f && Number.isFinite(v) ? calc(f, v, s) : cell(null);
      })]);
    }
    return { name, rows, widths: [34, ...list.map(() => 11)], freeze: [4, 1] };
  }

  /** Everything Finance has on the quarters that have closed. */
  function financePack(papers, who) {
    const last = papers.quarter(papers.closed);
    const spent = (q) => q.service + q.selling + q.research + q.admin + (q.other ?? 0);
    const income = across(papers, "Income statement", [
      ["Revenue", (q) => q.revenue], // row 5
      ["Cost of service", (q) => q.service],
      ["Gross profit", (c) => `${c}5-${c}6`, (q) => q.revenue - q.service, "total"], // 7
      ["Gross margin", (c) => `${c}7/${c}5`, (q) => (q.revenue - q.service) / q.revenue, "share"],
      null,
      ["Sales and marketing", (q) => q.selling], // 10
      ["Research and development", (q) => q.research],
      ["General and administrative", (q) => q.admin],
      ["One-off costs", (q) => q.other ?? 0],
      ["Operating result", (c) => `${c}7-SUM(${c}10:${c}13)`, (q) => q.revenue - spent(q), "total"], // 14
      ["Interest, tax and the rest", (c) => `${c}16-${c}14`, (q) => q.net - (q.revenue - spent(q))],
      ["Net result", (q) => q.net], // 16
      null,
      ["Growth on a year ago", (c, b) => b && `${c}5/${b}5-1`, (q, b) => b && q.revenue / b.revenue - 1, "share"],
      ["Budgeted revenue", (q) => q.budget],
      null,
      ["Of the costs above:", () => null],
      ["  Paid in shares, no cash", (q) => q.shareBased],
      ["  Depreciation, no cash either", (q) => q.depreciation],
      ["  Rent", (q) => q.rent],
      ["  Advertising", (q) => q.advertising],
    ], "Thousands of dollars.");
    const known = (q, ...names) => q.assets !== null && names.every((x) => q[x] !== null && q[x] !== undefined);
    const plugged = (q) => (known(q) ? q.assets - q.cash - (q.receivables ?? 0) - (q.prepaid ?? 0) - (q.equipment ?? 0) - (q.goodwill ?? 0) : null);
    const owed = (q) => (known(q) ? q.liabilities - (q.payables ?? 0) - (q.payroll ?? 0) - (q.deferred ?? 0) - (q.debt ?? 0) : null);
    const balance = across(papers, "Balance sheet", [
      ["Cash and securities", (q) => q.cash], // 5
      ["Owed by customers", (q) => q.receivables],
      ["Paid ahead", (q) => q.prepaid],
      ["Equipment", (q) => q.equipment],
      ["Goodwill", (q) => q.goodwill],
      ["Everything else we own", plugged],
      ["Total assets", (c) => `SUM(${c}5:${c}10)`, (q) => q.assets ?? NaN, "total"], // 11
      null,
      ["Owed to suppliers", (q) => q.payables], // 13
      ["Owed to staff", (q) => q.payroll],
      ["Deferred revenue", (q) => q.deferred],
      ["Debt", (q) => (known(q) ? q.debt ?? 0 : null)],
      ["Everything else we owe", owed],
      ["Total liabilities", (c) => `SUM(${c}13:${c}17)`, (q) => q.liabilities ?? NaN, "total"], // 18
      null,
      ["Owners' share", (c) => `${c}11-${c}18`, (q) => (known(q) ? q.assets - q.liabilities : NaN), "total"],
    ], "Thousands of dollars, on the last day of each quarter.");
    const cash = across(papers, "Cash flow", [
      ["From operations", (q) => q.operations], // 5
      ["From investing", (q) => q.investing],
      ["From financing", (q) => q.financing],
      ["Change over the quarter", (c) => `SUM(${c}5:${c}7)`, (q) => q.operations + (q.investing ?? 0) + (q.financing ?? 0), "total"],
      null,
      ["Spent on equipment (in investing)", (q) => q.capex],
      ["Net result, to compare", (q) => q.net],
    ], "Thousands of dollars. Exchange rates and money moved into securities mean this won't tie to the cash line exactly.");
    const detail = {
      name: "Account detail", widths: [11, 11, 26, 34, 13, 13, 46], freeze: [1, 0],
      rows: [head("Quarter", "Month", "Department", "Account", "Budget", "Actual", "Note"), ...papers.quarters.flatMap((n) => papers.costs(n).map((r) => [papers.label(n), papers.monthName(r.m), r.department, r.account, cell(r.budget, "usd"), cell(r.actual, "usd"), r.note || null]))],
    };
    const list = papers.quarters.map(papers.quarter);
    const staff = list.map((q) => orgPlan.orgAt(q.headcount).departments);
    const names = staff.at(-1).map((d) => d.name);
    const size = (k, name) => staff[k].find((d) => d.name === name)?.size ?? 0;
    const people = {
      name: "Headcount", widths: [34, ...list.map(() => 9)], freeze: [2, 1],
      rows: [[{ v: "People at the end of each quarter", s: "title" }], [{ v: "", s: "head" }, ...list.map((q) => ({ v: q.label, s: "head" }))],
        ...names.map((name) => [name, ...list.map((_, k) => cell(size(k, name)))]),
        ["CEO's office and front desk", ...list.map((q, k) => cell(q.headcount - total(names.map((name) => size(k, name)))))],
        [{ v: "Total", s: "label" }, ...list.map((q, k) => calc(`SUM(${L(k + 1)}3:${L(k + 1)}${names.length + 3})`, q.headcount, "total"))]],
    };
    return {
      title: `Finance pack ${last.label}`,
      sheets: [readMe(`Finance pack, ${last.label}`, [
        `Kept by ${who.analyst}. Books closed to the end of ${last.ended}.`,
        "The statements are in thousands. Account detail is in plain dollars, because that's how it comes out of the accounting system and I've stopped fighting it. Mind the zeros.",
        "Account detail has a line for each account, each month, all the way back. It's long. Use a filter or a pivot table (Insert, then Pivot table), or SUMIFS if you like typing.",
        "I haven't put in a column for actual against budget. The last person who read only that column cancelled the wrong contract.",
        "Y0 is the year before you came. A blank there means that nobody could find the old figure, me included.",
        "Everything is rounded, so a total can be out by one or two. More than that is a mistake, and I'd like to hear about it.",
        "This is your own copy. You can't break ours.",
      ]), income, balance, cash, detail, people, WORKING],
    };
  }

  /** What Sales has on customers, up to the month it is. */
  function customerBook(papers, who) {
    const { ledger, month } = papers;
    const all = Array.from({ length: month + 12 }, (_, k) => k - 11);
    const monthly = all.map((m) => (m > 0 ? ledger.month(m) : null));
    const revenue = {
      name: "Revenue by month", widths: [12, 14, 14, 14, 14, 12, 14, 12, 16], freeze: [2, 1],
      rows: [[{ v: "Monthly recurring revenue, thousands of dollars", s: "title" }], head("Month", "Revenue", "New", "Bought more", "Lost", "Customers", "New customers", "Left", "Average price ($)"),
        ...all.map((m, k) => { const x = monthly[k]; return [papers.monthName(m), cell(ledger.revenueIn(m)), ...(x ? [cell(x.won), cell(x.expanded), cell(-x.lost), cell(x.customers.total), cell(x.customers.won), cell(x.customers.lost), calc(`B${k + 3}*1000/F${k + 3}`, (x.mrr * 1000) / x.customers.total, "usd")] : [])]; })],
    };
    const now = papers.customers();
    const larger = {
      name: "Larger customers", widths: [10, 32, 22, 13, 24, 12, 13, 13, 12, 16, 13], freeze: [1, 2],
      rows: [head("Number", "Customer", "Industry", "Region", "Looked after by", "Signed", "Monthly fee", "Seats paid", "Seats used", "Tickets, 90 days", "Renews"),
        ...now.map((c) => [c.id, c.name, c.industry, c.region, who.reps[c.rep % who.reps.length], c.signed, cell(c.fee, "usd"), cell(c.seats), cell(c.used), cell(c.tickets), c.renewsIn])],
    };
    const funnel = {
      name: "Funnel and support", widths: [12, 12, 12, 12, 12, 20, 12, 12], freeze: [1, 1],
      rows: [head("Month", "Leads", "Meetings", "Proposals", "Signed", "Pipeline against need", "Tickets", "Uptime %"),
        ...all.flatMap((m, k) => { const x = monthly[k]; return x ? [[papers.monthName(m), cell(x.pipeline.leads), cell(x.pipeline.meetings), cell(x.pipeline.proposals), cell(x.pipeline.signed), cell(x.pipeline.cover, "ratio"), cell(x.tickets), cell(x.uptime, "plain")]] : []; })],
    };
    return {
      title: `Customer workbook ${papers.monthName(month)}`,
      sheets: [readMe(`Customer workbook, ${papers.monthName(month)}`, [
        `From ${who.sales}'s team. ${who.reps[0]} updates it when chased.`,
        `Larger customers lists the ${now.length} biggest by monthly fee, biggest first. The other few hundred are small, and pay by card.`,
        "Seats used counts people who logged in at least once in the last 30 days. We don't guess at why somebody stopped.",
        "Renews is the month their year runs out. If they mean to go, that's when.",
        "Revenue by month starts a year before you did. The old system didn't record what was won and lost, so those columns are empty until your first month.",
        "Fees are in dollars. Revenue by month is in thousands. Yes, we know.",
      ]), revenue, larger, funnel, WORKING],
    };
  }

  /** An empty budget for the coming quarter, with what they'd need to fill it in. */
  function budgetDraft(papers) {
    const n = papers.closed;
    const [now, before] = [papers.byAccount(n), papers.byAccount(n - 4)];
    const rows = [[{ v: `Budget for ${papers.label(n + 1)}`, s: "title" }], [{ v: "Dollars for the whole quarter. Yellow is yours to fill in. Use formulas, so that I can change a rate and watch the rest move.", s: "note" }],
      head("Department", "Account", `${papers.label(n)} actual`, `${papers.label(n - 4)} actual`, "Change", "Next quarter", "Why"),
      [{ v: "Revenue", s: "label" }, "All customers", cell(papers.quarter(n).revenue * 1000, "usd"), cell(papers.quarter(n - 4).revenue * 1000, "usd"), { v: null, s: "inputShare" }, { v: null, s: "input" }, null],
      ...now.map((a, k) => [a.department, a.account, cell(a.actual, "usd"), cell(before[k]?.actual ?? null, "usd"), { v: null, s: "inputShare" }, { v: null, s: "input" }, null])];
    const end = rows.length;
    rows.push([{ v: "Total costs", s: "label" }, null, calc(`SUM(C5:C${end})`, total(now.map((a) => a.actual)), "usdTotal"), calc(`SUM(D5:D${end})`, total(before.map((a) => a.actual)), "usdTotal"), null, { v: null, s: "input" }, null], [{ v: "Left over", s: "label" }, null, calc(`C4-C${end + 1}`, papers.quarter(n).revenue * 1000 - total(now.map((a) => a.actual)), "usdTotal"), calc(`D4-D${end + 1}`, papers.quarter(n - 4).revenue * 1000 - total(before.map((a) => a.actual)), "usdTotal"), null, { v: null, s: "input" }, null]);
    return { title: `Budget draft ${papers.label(n + 1)}`, hand: "Budget", sheets: [{ name: "Budget", widths: [26, 32, 15, 15, 11, 15, 50], freeze: [3, 2], rows }, WORKING] };
  }

  /** Four past quarters of cash, and four empty ones to forecast, twice over. */
  function cashDraft(papers) {
    const n = papers.closed;
    const past = [n - 3, n - 2, n - 1, n].map(papers.quarter);
    const next = [1, 2, 3, 4].map((k) => papers.label(n + k));
    const block = (title, top) => {
      const c = (k) => L(k + 1);
      const line = (label, get) => [label, ...past.map((q) => cell(get(q))), ...next.map(() => ({ v: null, s: "input" }))];
      return [[{ v: title, s: "label" }, ...past.map((q) => ({ v: q.label, s: "head" })), ...next.map((v) => ({ v, s: "head" }))],
        line("From operations", (q) => q.operations), line("From investing", (q) => q.investing), line("From financing", (q) => q.financing),
        [{ v: "Change over the quarter", s: "label" }, ...past.map((q, k) => calc(`SUM(${c(k)}${top + 1}:${c(k)}${top + 3})`, q.operations + (q.investing ?? 0) + (q.financing ?? 0), "total")), ...next.map(() => ({ v: null, s: "input" }))],
        [{ v: "Cash and securities at the end", s: "label" }, ...past.map((q) => cell(q.cash, "total")), ...next.map(() => ({ v: null, s: "input" }))], ["What I'm assuming"], [null]];
    };
    return {
      title: `Cash forecast from ${papers.label(n)}`, hand: "Forecast",
      sheets: [{ name: "Forecast", widths: [34, ...Array(8).fill(12)], freeze: [2, 1], rows: [[{ v: "Four quarters ahead", s: "title" }], [{ v: "Thousands of dollars. Yellow is yours. Each closing balance should come from the one before it.", s: "note" }], ...block("As I expect it", 3), ...block("If it goes badly", 11)] }, WORKING],
    };
  }

  const WORKBOOKS = { finance: financePack, customers: customerBook, budget: budgetDraft, cash: cashDraft };
  Object.assign(globalThis, { WORKBOOKS });
}
