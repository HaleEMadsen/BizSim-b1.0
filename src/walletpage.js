// "My money" on the player's computer: what they have, each paycheck taken apart, what the job is
// worth in all, how they live, and where any job in the building would leave them in thirty years.
// The sums are wallet.js's.
{
  const whole = (value) => `${value < -0.5 ? "\u2212" : ""}$${Math.abs(Math.round(value)).toLocaleString("en-US")}`;
  const exact = (value) => `${value < 0 ? "\u2212" : ""}$${Math.abs(value).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const short = (value) => (Math.abs(value) < 500 ? "$0" : Math.abs(value) >= 1e6 ? `${value < 0 ? "\u2212" : ""}$${(Math.abs(value) / 1e6).toFixed(1).replace(".0", "")}M` : `${value < 0 ? "\u2212" : ""}$${Math.round(Math.abs(value) / 1000)}K`);
  const TABS = [["now", "Where I stand"], ["slips", "Paychecks"], ["comp", "Total comp"], ["life", "How I live"], ["if", "What if?"]];
  const COLOURS = ["#2b6cb0", "#b5622a"];
  // How a job's total pay splits, by rank, for the jobs that aren't the player's: salary, bonus, shares.
  const SPLIT = { 1: [0.93, 0.05, 0.02], 2: [0.84, 0.1, 0.06], 3: [0.6, 0.18, 0.22], 4: [0.42, 0.2, 0.38] };

  /** Up to two lines over the years, with one pointer for both. `series` is [{ name, rows: [{ year, worth }] }]. */
  function chart(series, title) {
    const NS = "http://www.w3.org/2000/svg";
    const draw = (tag, attributes, text) => {
      const node = document.createElementNS(NS, tag);
      for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
      if (text !== undefined) node.textContent = text;
      return node;
    };
    const [w, h, left, right, top, bottom] = [760, 280, 70, 20, 14, 28];
    const years = series[0].rows.length - 1;
    const all = series.flatMap((s) => s.rows.map((r) => r.worth));
    const [lowest, highest] = [Math.min(0, ...all), Math.max(1000, ...all)];
    const rough = (highest - lowest) / 4;
    const scale = 10 ** Math.floor(Math.log10(rough));
    const step = [1, 2, 2.5, 5, 10].find((n) => n * scale >= rough) * scale;
    const [low, high] = [Math.floor(lowest / step) * step, Math.ceil(highest / step) * step];
    const x = (year) => left + ((w - left - right) * year) / years;
    const y = (value) => top + (h - top - bottom) * (1 - (value - low) / (high - low));
    const say = (year) => `Year ${year}: ${series.map((s) => `${series.length > 1 ? `${s.name} ` : ""}${whole(s.rows[year].worth)}`).join(", ")}`;
    const svg = draw("svg", { viewBox: `0 0 ${w} ${h}`, role: "img", tabindex: 0, "aria-label": `${title}. ${say(years)}` });
    for (let value = low; value <= high + step / 2; value += step) svg.append(draw("line", { x1: left, x2: w - right, y1: y(value), y2: y(value), class: Math.abs(value) < 1 ? "axis" : "grid" }), draw("text", { x: left - 8, y: y(value) + 5, class: "end" }, short(value)));
    for (let year = 0; year <= years; year += years > 20 ? 10 : 5) svg.append(draw("text", { x: x(year), y: h - 7, class: year === years ? "end" : year ? "mid" : "" }, year ? `Year ${year}` : "Now"));
    series.forEach((s, n) => svg.append(draw("polyline", { points: s.rows.map((r) => `${x(r.year)},${y(r.worth)}`).join(" "), fill: "none", stroke: COLOURS[n], "stroke-width": 3 })));
    const cross = draw("g", { visibility: "hidden" });
    const rule = draw("line", { y1: top, y2: h - bottom, class: "cross" });
    const dots = series.map((_, n) => draw("rect", { width: 10, height: 10, fill: COLOURS[n], stroke: "#f3e9cd", "stroke-width": 2 }));
    cross.append(rule, ...dots);
    svg.append(cross);
    const tip = make("p", { className: "tip", "aria-live": "polite" }, "\u00a0");
    let on = years;
    const point = (year) => {
      on = Math.max(0, Math.min(years, year));
      for (const side of ["x1", "x2"]) rule.setAttribute(side, x(on));
      dots.forEach((dot, n) => {
        dot.setAttribute("x", x(on) - 5);
        dot.setAttribute("y", y(series[n].rows[on].worth) - 5);
      });
      cross.setAttribute("visibility", "visible");
      tip.textContent = say(on);
    };
    svg.addEventListener("pointermove", (e) => {
      const box = svg.getBoundingClientRect();
      point(Math.round(((((e.clientX - box.left) / box.width) * w - left) / (w - left - right)) * years));
    });
    svg.addEventListener("pointerleave", () => {
      cross.setAttribute("visibility", "hidden");
      tip.textContent = "\u00a0";
    });
    svg.addEventListener("keydown", (e) => {
      if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
      e.preventDefault();
      e.stopPropagation();
      point(on + (e.key === "ArrowLeft" ? -1 : 1));
    });
    const legend = series.length > 1 && make("p", { className: "legend" }, series.map((s, n) => make("span", {}, make("i", { style: `background:${COLOURS[n]}` }), s.name)));
    return make("figure", { className: "figure-chart" }, make("figcaption", {}, title), legend || null, svg, tip);
  }

  /** `facts(p)` gives what anybody can look up about a colleague's pay. */
  function createWalletPage({ run: current, put, show, keep, effect, facts }) {
    let wallet = null;
    let run = null;
    let picked = null; // the paycheck being read
    let plan = null; // what the sliders under "What if?" say

    /** A slider with its value in words above it. `say(value)` gives [value, a remark]. */
    function slider(label, { min = 0, max, step = 1, value, say, set }) {
      const [strong, note] = [make("b"), make("small")];
      const input = make("input", { type: "range", min, max, step, value });
      const tell = () => {
        const [now, remark = ""] = [say(Number(input.value))].flat();
        strong.textContent = now;
        note.textContent = remark;
        note.hidden = !remark;
        input.setAttribute("aria-valuetext", now);
      };
      input.addEventListener("input", () => {
        set(Number(input.value));
        tell();
      });
      tell();
      return make("label", { className: "dial" }, make("span", {}, label, strong), input, note);
    }
    const ids = () => Object.keys(PLACES);
    /** Where, how carefully, and for how many: the same three wherever they're asked. */
    const lives = (now, set) => [
      slider("Where, by what it costs", { max: ids().length - 1, value: ids().indexOf(now.place), say: (n) => [PLACES[ids()[n]].name, PLACES[ids()[n]].note], set: (n) => set({ place: ids()[n] }) }),
      slider("How carefully", { max: LIVING.length - 1, value: now.living, say: (n) => [LIVING[n].name, LIVING[n].say], set: (living) => set({ living }) }),
      slider("How many of you", { min: 1, max: HOUSEHOLDS.length, value: now.people, say: (n) => [HOUSEHOLDS[n - 1].name, n > 1 ? "One paycheck between you. Couples are taxed together, which is kinder." : ""], set: (people) => set({ people }) }),
    ];
    const tiles = (list) => make("div", { className: "tiles" }, list.map(([name, value, note]) => make("div", {}, make("small", {}, name), make("b", {}, value), note && make("small", {}, note))));
    /** Amounts as bars, longest for the largest. */
    function bars(list) {
      const most = Math.max(...list.map(([, value]) => Math.abs(value)), 1);
      return make("div", { className: "bars cash" }, list.map(([name, value, note]) => make("div", {}, make("span", {}, name), make("i", {}, make("b", { style: `width:${(Math.abs(value) / most) * 100}%` })), make("strong", {}, whole(value)), make("small", {}, note ?? ""))));
    }

    // ---- where I stand

    function now() {
      const { state } = wallet;
      const list = state.months;
      const last = list.at(-1);
      const worth = wallet.worth();
      const change = list.length > 1 ? worth - wallet.worth(list.at(-2)) : null;
      put(make("p", { className: "worth" }, make("small", {}, "Net worth: all you own, less all you owe"), make("strong", {}, whole(worth)), change !== null && make("span", {}, `${change >= 0 ? "Up" : "Down"} ${whole(Math.abs(change))} since a month ago`)));
      if (!last) put(make("p", { className: "note" }, "You start as most people do, below zero, with a student loan. The first paychecks arrive when the month ends."));
      const cost = wallet.spending().reduce((a, b) => a + b, 0);
      if (last) put(tiles([["Paid in last month", whole(last.lines[0][1]), "after tax"], ["Living costs you", whole(cost), "a month"], ["Your savings would last", `${(state.cash / cost).toFixed(1)} months`, "without a job"], ["The market last month", `${last.market >= 0 ? "+" : "\u2212"}${Math.abs(last.market)}%`, "S&P 500, for real"]]));
      if (list.length > 1) put(dataChart(list.map((x) => [run.ledger.nameOf(x.m).replace(/^(\w{3})\w* 20/, "$1 \u2019"), wallet.worth(x) / 1000]), { title: "Net worth", format: moneyShort }));
      const advice = wallet.advice();
      if (advice.length) put(make("section", { className: "brief" }, make("h3", {}, "What a sensible aunt would say"), advice.map((text) => make("p", {}, text)), make("div", { className: "row" }, make("button", { type: "button", onclick: () => show("money", "life") }, "Change how I live"))));
      const shares = state.stock * wallet.priceOf(run.state.month);
      put(make("h3", {}, "What you own, and what you owe"), dataTable([["", "Now", "What it does"], ["Savings account", whole(state.cash), "Safe, and earns a little"], ["Index fund", whole(state.index), "Owns a sliver of 500 companies"], ["401(k), for when you're old", whole(state.plan), "The same fund, untaxed until you retire"], [`${run.state.firm} shares you kept`, whole(shares), `$${wallet.priceOf(run.state.month).toFixed(2)} each today`], ["Student loan", whole(-state.loan), "Costs 4.5% a year"], ["Credit card", whole(-state.card), "Costs 21% a year"], ["Net worth", whole(worth), ""]], { className: "worths" }));
      if (last?.lines) put(make("h3", {}, `Where ${run.ledger.nameOf(last.m).split(" ")[0]}'s money went`), dataTable([["", "In or out"], ...last.lines.map(([text, amount]) => [text, amount ? whole(amount) : "\u2013"])], { className: "wraps" }));
    }

    // ---- paychecks

    function slips() {
      const list = wallet.state.months.filter((x) => x.slips).flatMap((x) => [0, 1].map((n) => ({ ...x, n }))).reverse();
      if (!list.length) return put(make("p", {}, "Nothing yet. You're paid twice a month, and the first two arrive when this month ends."));
      const key = (x) => `${x.m}/${x.n}`;
      const it = list.find((x) => key(x) === picked) ?? list[0];
      const slip = it.slips[it.n];
      const month = run.ledger.nameOf(it.m);
      const choose = make("select", { "aria-label": "Which paycheck", onchange: (e) => { picked = e.target.value; show("money", "slips"); } }, list.map((x) => make("option", { value: key(x), selected: x === it }, `${run.ledger.nameOf(x.m)}, ${x.n ? "end of the month" : "the 15th"}: ${exact(x.slips[x.n].net)}`)));
      const tax = PLACES[wallet.state.place].tax;
      const rows = [
        ["Gross pay", slip.gross, slip.ytd.gross, `$${it.pay.toLocaleString("en-US")} a year, in 24 pieces. It's the last time you'll see it whole.`],
        ["401(k)", -slip.put, -slip.ytd.put, `Yours, for later, and not taxed today. The company added ${exact(slip.match)} beside it.`],
        ["Health insurance", -slip.health, null, "Your part. The company pays most of it, which is a thing people forget they earn."],
        ["Federal income tax", -slip.fed, -slip.ytd.fed, "In slices: each higher rate touches only the pay above its line. A raise never leaves you with less."],
        ["Social Security, 6.2%", -slip.social, null, "Pensions for the old. The company pays the same again."],
        ["Medicare, 1.45%", -slip.medicare, null, "Doctors for the old. These two together are what a payslip calls FICA."],
        ["State income tax", -slip.local, -slip.ytd.local, tax || slip.local ? "It depends on where you live." : "None, where you live."],
      ];
      put(make("div", { className: "row" }, choose), make("section", { className: "payslip" },
        make("header", {}, make("b", {}, run.state.firm), make("span", {}, `${it.n ? "End of" : "15"} ${month}`)),
        make("table", {}, make("thead", {}, make("tr", {}, ["", "This time", "This year"].map((text) => make("th", {}, text)))), make("tbody", {}, rows.map(([name, value, year, why]) => make("tr", {}, make("th", { scope: "row" }, name, make("small", {}, why)), make("td", {}, exact(value)), make("td", {}, year === null ? "" : exact(year)))))),
        make("footer", {}, make("span", {}, "Yours to keep"), make("strong", {}, exact(slip.net)), make("small", {}, `${Math.round((slip.net / slip.gross) * 100)} cents of each dollar`))));
    }

    // ---- total comp

    function comp() {
      const { state } = wallet;
      const it = wallet.package();
      const total = it.pay + it.bonus + it.shares + it.match + it.health;
      put(make("p", { className: "worth" }, make("small", {}, `${run.career.title()}: total compensation, a year`), make("strong", {}, whole(total)), make("span", {}, `${whole(it.pay)} of it is the salary. The rest is why you read the whole offer.`)));
      put(bars([["Salary", it.pay, "Certain"], ["Bonus", it.bonus, "If your marks are good"], ["Shares", it.shares, "At today's price, once they're yours"], ["401(k) match", it.match, it.missed > 1 ? `${whole(it.missed)} more is on the table` : "All there is to get"], ["Health insurance", it.health, "The company's part"]]));
      put(make("p", { className: "note" }, `You also cost the company ${whole(it.payroll)} in payroll tax that you never see. Nobody will thank you for it.`));
      const cost = wallet.spending().reduce((a, b) => a + b, 0) * 12;
      const loan = wallet.payment() * 12;
      put(make("h3", {}, "Where a year's salary goes"), bars([["Income tax", it.now.fed + it.now.local, "Federal and state"], ["Social Security, Medicare", it.now.social + it.now.medicare], ["401(k)", it.now.put, "Still yours"], ["Health insurance", it.now.health], ["Living", cost, PLACES[state.place].name], ["Student loan", loan], ["Left over", it.now.net - cost - loan, it.now.net > cost + loan ? "This is the bit that makes you rich" : "And there's the trouble"]]));
      if (state.grants.length) put(make("h3", {}, "Your shares in the company"), make("p", { className: "note" }, "They're a promise first. A quarter become yours after a year, and the rest bit by bit over three more. Leave early and the remainder stays behind. The price is this game's guess, from sales and how fast they grow."),
        dataTable([["Given", "Worth then", "Worth today", "Yours so far"], ...state.grants.map((g) => { const age = run.state.month - g.m; return [run.ledger.nameOf(g.m), whole(g.worth), whole(g.units * it.price), `${age <= 12 ? 0 : Math.min(100, Math.round(25 + Math.floor((age - 13) / 3) * 6.25))}%`]; })]));
      const years = [...state.years, ...(state.year ? [state.year] : [])];
      if (years.length) put(make("h3", {}, "Year by year"), dataTable([["", "Earned", "Bonus", "Shares", "All taxes", "Into the 401(k)", "Living", "April"], ...years.map((y) => [String(y.y), whole(y.gross), whole(y.bonus), whole(y.shares), whole(y.fed + y.fica + y.local), whole(y.put + y.match), whole(y.living), y.filed ? (y.refund >= 0 ? `${whole(y.refund)} back` : `${whole(-y.refund)} owed`) : "To come"])], { className: "wide" }));
    }

    // ---- how I live

    function life() {
      const { state } = wallet;
      const sums = make("div");
      const tell = () => {
        const it = wallet.package();
        const cost = wallet.spending().reduce((a, b) => a + b, 0);
        const loan = wallet.payment();
        const left = it.now.net / 12 - cost - loan;
        sums.replaceChildren(tiles([["You take home", whole(it.now.net / 12), "a month"], ["Living takes", whole(cost), `${whole(wallet.spending()[0])} of it is rent`], ["The loan takes", whole(loan), "a month"], [left >= 0 ? "Left over" : "Short by", whole(Math.abs(left)), left >= 0 ? "a month" : "a month, onto the credit card"]]));
      };
      const set = (more) => {
        Object.assign(state, more);
        tell();
        keep(true);
      };
      put(make("p", { className: "note" }, "From the next payday. None of it touches your work, and nobody in the office will know, unless you tell them."), sums, make("div", { className: "dials" }, lives(state, set)));
      tell();
      const fund = slider("Into the index fund", { max: 100, step: 5, value: state.fund, say: (n) => [`${n}%`, "Up over the years, down whenever it feels like it."], set: (n) => { set({ fund: n, loanExtra: Math.min(state.loanExtra, 100 - n) }); loan.querySelector("input").value = state.loanExtra; loan.querySelector("b").textContent = `${state.loanExtra}%`; } });
      const loan = slider("Extra on the student loan", { max: 100, step: 5, value: state.loanExtra, say: (n) => [`${n}%`, "A certain 4.5%, which is dull and hard to beat."], set: (n) => { set({ loanExtra: n, fund: Math.min(state.fund, 100 - n) }); fund.querySelector("input").value = state.fund; fund.querySelector("b").textContent = `${state.fund}%`; } });
      put(make("h3", {}, "Before you see it"), make("div", { className: "dials" }, slider("Into the 401(k), from each paycheck", { max: 30, value: state.saved, say: (n) => [`${n}%`, n < 6 ? "The company adds half as much again, up to 6% of your pay. You aren't getting all of it." : "You're getting all that the company will add."], set: (n) => set({ saved: n }) })));
      put(make("h3", {}, "What's left at the end of the month"), make("p", { className: "note" }, "Whatever you don't send anywhere stays in savings."), make("div", { className: "dials" }, fund, loan));
      put(make("label", { className: "choice" }, make("input", { type: "checkbox", checked: state.keep, onchange: (e) => set({ keep: e.target.checked }) }), make("span", {}, "Keep company shares when they become mine. Otherwise they're sold the same day.")));
      const amount = make("input", { type: "number", min: 1, step: 100, value: 1000, "aria-label": "How many dollars" });
      const said = make("p", { className: "note", role: "status" });
      const button = (from, to, label, has) => make("button", { type: "button", disabled: !(has > 0), onclick: () => {
        if (!wallet.move(from, to, Number(amount.value))) return (said.textContent = "There's nothing to move.");
        effect("paper");
        keep(true);
        show("money", "life");
      } }, label);
      put(make("h3", {}, "Move some today"), make("p", { className: "note" }, `Savings ${whole(state.cash)}, index fund ${whole(state.index)}, company shares ${whole(state.stock * wallet.priceOf(run.state.month))}. Selling costs 15% of whatever it made.`),
        make("div", { className: "row" }, make("span", {}, "$"), amount, button("cash", "index", "Savings to fund", state.cash), button("index", "cash", "Fund to savings", state.index), button("cash", "loan", "Pay off loan", Math.min(state.cash, state.loan)), button("stock", "cash", "Sell shares", state.stock)), said);
    }

    // ---- what if

    /** Every job in the building, the player's own ladder first. */
    function jobs() {
      const mine = wallet.levels.map(({ title, pay }, level) => ({ id: `me-${level}`, name: title, salary: pay * 1000, bonus: WALLET.EXTRAS[level].bonus, shares: WALLET.EXTRAS[level].shares / 4 }));
      const theirs = new Map();
      for (const p of run.crew.people) if (!theirs.has(p.job.title)) {
        const total = facts(p).pay * 1000;
        const [salary, bonus, shares] = SPLIT[p.job.rank];
        theirs.set(p.job.title, { id: p.job.title, name: p.job.title, rank: p.job.rank, salary: Math.round((total * salary) / 1000) * 1000, bonus: bonus / salary, shares: shares / salary });
      }
      return { mine, theirs: [...theirs.values()].sort((a, b) => b.salary - a.salary) };
    }

    function whatIf() {
      const { mine, theirs } = jobs();
      const { state } = wallet;
      const all = [...mine, ...theirs];
      plan ??= { one: mine[state.terms.level].id, two: (mine[state.terms.level + 1] ?? theirs[0]).id, own: 90, place: state.place, living: state.living, people: state.people, saved: 6, invest: 80, creep: 50, raise: 4, back: 7, years: 30 };
      const out = make("div");
      const jobOf = (id) => (id === "own" ? { id, name: "My own figure", salary: plan.own * 1000, bonus: 0, shares: 0 } : all.find((job) => job.id === id));
      const draw = () => {
        const chosen = [plan.one, plan.two].map(jobOf).filter(Boolean);
        const key = run.ledger.keyOf(run.state.month);
        const seen = chosen.map((job) => ({ job, ...foresee({ ...plan, ...job, start: wallet.worth(), key, year: Number(key.slice(0, 4)) }) }));
        const end = seen.map((s) => s.rows.at(-1));
        const million = (s) => s.rows.find((r) => r.worth >= 1e6)?.year;
        const at = [1, 5, 10, 20, 30, 40].filter((y) => y < plan.years).concat(plan.years);
        const col = (get) => seen.map(get);
        const grown = end[0].worth - end[0].put;
        out.replaceChildren(
          chart(seen.map((s) => ({ name: s.job.name, rows: s.rows })), "Net worth, in today's money"),
          make("p", {}, seen[0].left < 0 ? `As ${article(seen[0].job.name)}, this life costs ${whole(-seen[0].left / 12)} a month more than the job pays. The line goes where you'd expect.` : `As ${article(seen[0].job.name)} you'd have ${whole(end[0].worth)} in ${plan.years} years.${grown > 0 ? ` You put in ${whole(Math.max(0, end[0].put))} of it, and time did the other ${whole(grown)}.` : ""}`),
          dataTable([["", ...col((s) => s.job.name)], ["Salary", ...col((s) => whole(s.job.salary))], ["With bonus and shares", ...col((s) => whole(s.first.gross))], ["Taxes, a year", ...col((s) => whole(s.first.tax))], ["Take-home, a month", ...col((s) => whole(s.first.net / 12))], ["Living, a month", ...col((s) => whole(s.cost / 12))], ["Left over, a month", ...col((s) => whole(s.left / 12))], ...at.map((y) => [`Net worth, year ${y}`, ...col((s) => whole(s.rows[y].worth))]), ["A million by", ...col((s) => (million(s) !== undefined ? `Year ${million(s)}` : "Not in this time"))]], { className: "wraps" }));
      };
      const set = (more) => {
        Object.assign(plan, more);
        draw();
      };
      const own = make("label", { className: "own", hidden: ![plan.one, plan.two].includes("own") }, "My own figure, in thousands a year", make("input", { type: "number", min: 10, max: 5000, value: plan.own, oninput: (e) => set({ own: Math.max(1, Math.min(5000, Number(e.target.value) || 1)) }) }));
      const pick = (which, label, none) => make("label", {}, label, make("select", { onchange: (e) => { set({ [which]: e.target.value }); own.hidden = ![plan.one, plan.two].includes("own"); } },
        none && make("option", { value: "", selected: !plan[which] }, "Nobody"),
        [["Your own ladder", mine], ["Others here", theirs]].map(([name, list]) => { const group = make("optgroup", {}, list.map((job) => make("option", { value: job.id, selected: plan[which] === job.id }, `${job.name}, ${short(job.salary * (1 + job.bonus + job.shares))} in all`))); group.label = name; return group; }),
        make("option", { value: "own", selected: plan[which] === "own" }, "A figure of my own")));
      const percent = (n) => `${n}%`;
      put(make("p", { className: "note" }, "Pick a job and a life, and see where they end up. It starts from what you have today, and changes nothing."),
        make("div", { className: "picks" }, pick("one", "This job"), pick("two", "Against", true), own), out,
        make("h3", {}, "The life"), make("div", { className: "dials" }, lives(plan, set)),
        make("h3", {}, "The habits"), make("div", { className: "dials" },
          slider("Into the 401(k)", { max: 30, value: plan.saved, say: (n) => percent(n), set: (saved) => set({ saved }) }),
          slider("Of what's left over, invested", { max: 100, step: 5, value: plan.invest, say: (n) => [percent(n), "The rest gets spent. It always does."], set: (invest) => set({ invest }) }),
          slider("Of each raise, spent on living better", { max: 100, step: 5, value: plan.creep, say: (n) => [percent(n), "This one's quiet, and it matters more than the return."], set: (creep) => set({ creep }) })),
        make("h3", {}, "The luck"), make("div", { className: "dials" },
          slider("Raises, a year", { max: 10, step: 0.5, value: plan.raise, say: (n) => [percent(n), "Prices take 2.5% of that."], set: (raise) => set({ raise }) }),
          slider("What investments return, a year", { max: 12, step: 0.5, value: plan.back, say: (n) => [percent(n), "Shares have made about 10% over the long run, before prices. 7% is a careful guess."], set: (back) => set({ back }) }),
          slider("For how long", { min: 5, max: 45, step: 5, value: plan.years, say: (n) => `${n} years`, set: (years) => set({ years }) })),
        make("p", { className: "note" }, "Federal tax is worked out by this year's real brackets. State tax uses the rules of 2019, and what places cost is a round guess. It's for learning with, not for filing with."));
      draw();
    }
    const article = (name) => (name === "My own figure" ? "somebody on your own figure" : /^(Chief|VP|General)/.test(name) ? name : `${/^[AEIOU](?!X)|^FP/.test(name) && !/^UX/.test(name) ? "an" : "a"} ${name}`);

    function page(tab) {
      run = current();
      wallet = run.wallet;
      const on = TABS.some(([id]) => id === tab) ? tab : "now";
      wallet.look();
      put(make("div", { className: "folders", role: "group", "aria-label": "Pages" }, TABS.map(([id, label]) => make("button", { type: "button", className: id === on ? "on" : "", "aria-pressed": String(id === on), onclick: () => show("money", id) }, label))));
      ({ now, slips, comp, life, if: whatIf })[on]();
    }
    return { page, reset: () => { plan = picked = null; } };
  }

  globalThis.createWalletPage = createWalletPage;
}
