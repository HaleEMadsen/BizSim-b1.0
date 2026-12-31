// The player's own money: paychecks, taxes, what living costs, and what becomes of the rest. It
// runs beside the game and never touches it: no mark, promotion or mood depends on it. The real
// rates and prices are in library/moneyrules.js, and the screen is walletpage.js.
//
// A month is settled when the next one opens. Whatever the player sets (where they live, how,
// and where the money goes) counts from the next pay day. All of `state` is plain data.
{
  const DEBT = 24000; // what college cost, at LOAN a year, over ten years
  const LOAN = 0.045;
  const CARD = 0.21;
  const HEALTH = [130, 470]; // health insurance a month: the player's part, and the company's
  const MATCH = { rate: 0.5, upTo: 6 }; // the company adds half of what you put away, up to 6% of pay
  const GAINS = 0.15; // tax on what was made, when something is sold
  // By level: the yearly bonus aimed at, and the shares given with the job, each as a share of salary.
  const EXTRAS = [{ bonus: 0.05, shares: 0.1 }, { bonus: 0.1, shares: 0.2 }, { bonus: 0.15, shares: 0.5 }];
  const cents = (value) => Math.round(value * 100) / 100;
  const sum = (list) => list.reduce((a, b) => a + b, 0);
  const climb = (steps, amount) => sum(steps.map(([from, rate], n) => Math.max(0, Math.min(amount, steps[n + 1]?.[0] ?? Infinity) - from) * rate));

  /** A year's income tax on `pay`, for a household of so many: alone, or a couple filing together. */
  function federal(y, pay, people) {
    const { steps, off, each, child } = taxYear(y);
    const two = Number(people > 1);
    // The child credit fades away above a certain pay, which moved a long way in 2018.
    const from = y < 2018 ? [75000, 110000][two] : [200000, 400000][two];
    const credit = Math.max(0, child * Math.max(0, people - 2) - Math.max(0, pay - from) * 0.05);
    return Math.max(0, climb(steps[two], Math.max(0, pay - off[two] - each * people)) - credit);
  }
  function stateTax(place, pay, people) {
    const { tax } = PLACES[place];
    return tax ? climb(tax.steps[Number(people > 1)], Math.max(0, pay - tax.off(pay, people))) : 0;
  }
  const insurance = (people) => HEALTH.map((part) => Math.round(part * HOUSEHOLDS[people - 1].health));
  const matched = (pay, put) => Math.min(put, pay * (MATCH.upTo / 100)) * MATCH.rate;

  /** A whole year's pay taken apart. `saved` is the percentage of salary put into the 401(k). */
  function takeHome({ salary, extra = 0, saved = 0, place, people = 1, year }) {
    const rules = taxYear(year);
    const put = Math.min(rules.plan, (salary * saved) / 100);
    const health = insurance(people)[0] * 12;
    const wages = salary + extra - health;
    const fed = federal(year, wages - put, people);
    const social = Math.min(wages, rules.social) * 0.062;
    const medicare = wages * 0.0145 + Math.max(0, wages - 200000) * 0.009;
    const local = stateTax(place, wages - put, people);
    return { gross: salary + extra, put, match: matched(salary, put), health, fed, social, medicare, local, tax: fed + social + medicare + local, net: wages - put - fed - social - medicare - local };
  }

  /** What prices have done since the end of 2014, from the inflation figures in the news. */
  const known = new Map();
  function pricesAt(key) {
    if (known.has(key)) return known.get(key);
    let level = 1;
    for (let at = 2015 * 12, end = Number(key.slice(0, 4)) * 12 + Number(key.slice(5)) - 1; at < end; at++) level *= (1 + (ratesAt(`${Math.floor(at / 12)}-${String((at % 12) + 1).padStart(2, "0")}`)?.inflation ?? 2) / 100) ** (1 / 12);
    known.set(key, level);
    return level;
  }
  const costOf = (place, living, people, key) => PLACES[place].costs.map((cost, n) => Math.round(cost * LIVING[living].by[n] * HOUSEHOLDS[people - 1].by[n] * pricesAt(key)));

  /**
   * Years of one job, in today's money, so that a million means what a million means now. What's
   * left after living is invested in part (`invest`, a percentage) and the rest is spent; `creep` is how
   * much of each raise goes on living better. Returns one row for each year's end.
   */
  function foresee({ salary, bonus = 0, shares = 0, place, living, people = 1, saved = 6, invest = 80, raise = 3, back = 7, prices = 2.5, creep = 50, years = 30, start = 0, year, key }) {
    const real = (percentage) => (1 + percentage / 100) / (1 + prices / 100) - 1;
    const [grows, climbs] = [real(back), real(raise)];
    const cost = sum(costOf(place, living, people, key)) * 12;
    const of = (n) => takeHome({ salary: salary * (1 + climbs) ** n, extra: salary * (1 + climbs) ** n * (bonus + shares), saved, place, people, year });
    const first = of(0);
    const rows = [{ year: 0, worth: start, put: start }];
    for (let n = 0; n < years; n++) {
      const now = of(n);
      const left = now.net - cost - (Math.max(0, now.net - first.net) * creep) / 100;
      const own = now.put + now.match + (left > 0 ? (left * invest) / 100 : left);
      const { worth, put } = rows.at(-1);
      rows.push({ year: n + 1, worth: worth * (1 + (worth > 0 ? grows : 0.08)) + own * (1 + grows / 2), put: put + own });
    }
    return { first, cost, left: first.net - cost, rows };
  }

  function createWallet(state, { ledger, career, levels, roll, month }) {
    Object.assign(state, {
      place: "madison", living: 2, people: 1, saved: 3, fund: 50, loanExtra: 0, keep: true, // what the player decides
      cash: 3500, card: 0, loan: DEBT, index: 0, basis: 0, plan: 0, stock: 0, stockBasis: 0, // what they have and owe
      grants: [], settled: 0, seen: 0, terms: null, year: null, years: [], months: [], ...state,
    });
    const keyOf = (m) => ledger.keyOf(Math.max(1, m));
    const yearOf = (m) => Number(keyOf(m).slice(0, 4));

    /** One share of the company: a guess at what buyers would pay, from closed quarters alone. */
    const value = (m) => {
      const { rev, yoy } = ledger.facts(m);
      return rev * Math.max(0.8, Math.min(9, 2 + (yoy ?? 0) * 12));
    };
    const priceOf = (m) => cents((10 * value(Math.max(1, m))) / value(1));

    /** The level and pay in month `m`, for games that began before there was a wallet. */
    function termsIn(m) {
      const level = career.state.promotions.filter((p) => p.n * 3 < m).length;
      return level === career.state.level ? { level, pay: career.pay() * 1000 } : { level, pay: levels[level].pay * 1000 };
    }

    const worth = (at = state) => at.cash + at.index + at.plan + at.stock * priceOf(at.m ?? month()) - at.loan - at.card;
    const spending = (m = month()) => costOf(state.place, state.living, state.people, keyOf(m));
    const payment = () => Math.min(state.loan * (1 + LOAN / 12), (DEBT * (LOAN / 12)) / (1 - (1 + LOAN / 12) ** -120));

    /** Pay beyond the salary: a flat slice is held back, and the difference settled in April. */
    function extra(m, amount, pay) {
      const { year } = state;
      const wages = amount;
      const fed = amount * (yearOf(m) < 2018 ? 0.25 : 0.22);
      const fica = Math.max(0, Math.min(wages, taxYear(year.y).social - year.wages)) * 0.062 + wages * 0.0145;
      const local = stateTax(state.place, pay + amount, state.people) - stateTax(state.place, pay, state.people);
      Object.assign(year, { gross: year.gross + amount, wages: year.wages + wages, taxed: year.taxed + amount, fed: year.fed + fed, fica: year.fica + fica, local: year.local + local });
      return cents(amount - fed - fica - local);
    }

    /** Half a month's pay, on paper. */
    function payslip(m, pay) {
      const { year } = state;
      const rules = taxYear(year.y);
      const gross = pay / 24;
      const put = Math.min((gross * state.saved) / 100, rules.plan - year.put);
      const health = insurance(state.people)[0] / 2;
      const wages = gross - health;
      const social = Math.max(0, Math.min(wages, rules.social - year.wages)) * 0.062;
      const medicare = wages * 0.0145;
      const base = (wages - put) * 24;
      const fed = federal(year.y, base, state.people) / 24;
      const local = stateTax(state.place, base, state.people) / 24;
      const match = matched(gross, put);
      Object.assign(year, { gross: year.gross + gross, wages: year.wages + wages, taxed: year.taxed + wages - put, put: year.put + put, match: year.match + match, fed: year.fed + fed, fica: year.fica + social + medicare, local: year.local + local });
      const slip = { gross, put, health, fed, social, medicare, local, match };
      for (const name of Object.keys(slip)) slip[name] = cents(slip[name]);
      slip.net = cents(slip.gross - slip.put - slip.health - slip.fed - slip.social - slip.medicare - slip.local);
      slip.ytd = { gross: cents(year.gross), put: cents(year.put), fed: cents(year.fed), fica: cents(year.fica), local: cents(year.local) };
      return slip;
    }

    /** Take `amount` out of the fund or the shares, less the tax on what it made. Returns what arrives. */
    function sell(what, amount) {
      const stock = what === "stock";
      const price = stock ? priceOf(month()) : 1;
      const has = stock ? state.stock * price : state.index;
      const out = Math.min(amount, has);
      if (!(out > 0)) return 0;
      const part = out / has;
      const cost = (stock ? state.stockBasis : state.basis) * part;
      const tax = Math.max(0, out - cost) * GAINS;
      if (stock) {
        state.stock *= 1 - part;
        state.stockBasis -= cost;
      } else {
        state.index -= out;
        state.basis -= cost;
      }
      return out - tax;
    }

    /** One month, from its first day to its last. */
    function settle(m) {
      const { pay, level } = state.terms;
      const y = yearOf(m);
      const lines = [];
      const line = (text, amount) => {
        lines.push([text, Math.round(amount)]);
        state.cash += amount;
      };
      if (state.year?.y !== y) {
        // Where you were on the last day of the year is where you're taxed for it.
        if (state.year) state.years.push(Object.assign(state.year, state.lived));
        state.year = { y, gross: 0, wages: 0, taxed: 0, put: 0, match: 0, fed: 0, fica: 0, local: 0, bonus: 0, shares: 0, refund: 0, living: 0 };
      }
      const { year } = state;
      state.lived = { place: state.place, people: state.people };
      const before = state.cash;
      const market = marketIn(keyOf(m));
      state.index *= 1 + market;
      state.plan *= 1 + market;
      state.card *= 1 + CARD / 12;
      const interest = (Math.max(0, state.cash) * (ratesAt(keyOf(m))?.rate ?? 1) * 0.8) / 1200;

      const slips = [payslip(m, pay), payslip(m, pay)];
      line("Two paychecks", slips[0].net + slips[1].net);
      state.plan += sum(slips.map((s) => s.put + s.match));
      if (m % 12 === 0) {
        const marks = career.state.trail.slice(-4).map((t) => t.average);
        const average = marks.length ? sum(marks) / marks.length : 0;
        const gross = Math.round(pay * EXTRAS[level].bonus * (average >= 85 ? 1.4 : average >= 75 ? 1.1 : average >= 60 ? 0.8 : average >= 45 ? 0.4 : 0));
        if (gross) line(`Bonus for the year: $${gross.toLocaleString("en-US")} before tax`, extra(m, gross, pay));
        year.bonus += gross;
      }
      const units = sum(state.grants.map((g) => (m - g.m === 12 ? g.units / 4 : m - g.m > 12 && m - g.m <= 48 && (m - g.m) % 3 === 0 ? g.units / 16 : 0)));
      if (units) {
        // Some of the shares are held back for the tax. That's how it's usually done.
        const gross = units * priceOf(m);
        const net = extra(m, gross, pay);
        year.shares += gross;
        if (state.keep) {
          state.stock += net / priceOf(m);
          state.stockBasis += net;
          lines.push([`${Math.round(units).toLocaleString("en-US")} company shares are yours now, worth $${Math.round(gross).toLocaleString("en-US")} before tax. You kept them.`, 0]);
        } else line(`${Math.round(units).toLocaleString("en-US")} company shares came to you and were sold`, net);
      }
      const last = state.years.at(-1);
      if (keyOf(m).endsWith("-04") && last && !last.filed) {
        last.filed = true;
        const over = last.fed + last.local - federal(last.y, last.taxed, last.people) - stateTax(last.place, last.taxed, last.people);
        last.refund = Math.round(over);
        if (Math.abs(over) >= 1) line(over > 0 ? `Tax refund for ${last.y}. It was your money all along.` : `Tax still owed for ${last.y}`, over);
      }
      if (interest >= 0.5) line("Interest on your savings", interest);

      const costs = costOf(state.place, state.living, state.people, keyOf(m));
      year.living += sum(costs);
      costs.forEach((cost, n) => line(COSTS[n], -cost));
      const d = roll(`wallet-${m}`);
      if (m > 1 && d.chance(0.16)) {
        const [text, cost] = d.pick(MISHAPS);
        line(text, -Math.round(cost * pricesAt(keyOf(m))));
      }
      if (state.loan > 0) {
        const due = payment();
        line("Student loan", -due);
        state.loan = Math.max(0, state.loan * (1 + LOAN / 12) - due);
      }

      // What's left goes where it's most use, or where the player said.
      let left = state.cash - before;
      if (left > 0 && state.card > 0) {
        const paid = Math.min(left, state.card);
        line("Paid off the credit card", -paid);
        state.card -= paid;
        left -= paid;
      }
      if (left > 0) {
        const [toLoan, toFund] = [Math.min(state.loan, (left * state.loanExtra) / 100), (left * state.fund) / 100];
        if (toLoan >= 1) {
          line("Extra on the student loan", -toLoan);
          state.loan -= toLoan;
        }
        if (toFund >= 1) {
          line("Into the index fund", -toFund);
          state.index += toFund;
          state.basis += toFund;
        }
      }
      if (state.cash < 0) {
        const cover = sell("index", -state.cash / (1 - GAINS));
        if (cover > 0) line("Sold some of the index fund to cover it", cover);
        if (state.cash < 0) {
          state.card -= state.cash;
          line("Went on the credit card", -state.cash);
        }
      }
      for (const name of ["cash", "card", "loan", "index", "basis", "plan", "stockBasis"]) state[name] = cents(state[name]);
      state.months.push({ m, slips, lines, pay, level, market: Math.round(market * 1000) / 10, cash: state.cash, card: state.card, loan: state.loan, index: state.index, plan: state.plan, stock: state.stock });
      // Old statements lose their small print, but never their totals.
      const old = state.months.at(-25);
      if (old) {
        delete old.slips;
        delete old.lines;
      }
    }

    const grant = (m, { level, pay }) => {
      const worthThen = pay * EXTRAS[level].shares;
      state.grants.push({ m, level, units: Math.round(worthThen / priceOf(m)), worth: Math.round(worthThen) });
    };

    /** Month `m` has opened: settle all that came before it, and see what the job pays now. */
    function open(m) {
      while (state.settled < m) {
        const now = ++state.settled;
        if (now > 1) settle(now - 1);
        const terms = now === m ? { level: career.state.level, pay: career.pay() * 1000 } : termsIn(now);
        if (terms.level !== state.terms?.level) grant(now, terms);
        state.terms = terms;
      }
    }

    /** Move money by hand. `from` and `to` are among cash, index, loan and stock. */
    function move(from, to, amount) {
      if (!(amount > 0)) return false;
      if (from !== "cash") {
        const got = sell(from, amount);
        state.cash = cents(state.cash + got);
        return got > 0;
      }
      const out = Math.min(amount, Math.max(0, state.cash), to === "loan" ? state.loan : to === "card" ? state.card : Infinity);
      if (!(out > 0)) return false;
      state.cash = cents(state.cash - out);
      if (to === "index") {
        state.index = cents(state.index + out);
        state.basis = cents(state.basis + out);
      } else state[to] = cents(state[to] - out);
      return true;
    }

    /** Everything the job is worth in a year, and what of it is only on paper. */
    function package_() {
      const { pay, level } = state.terms;
      const now = takeHome({ salary: pay, saved: state.saved, place: state.place, people: state.people, year: yearOf(month()) });
      const vesting = sum(state.grants.filter((g) => month() - g.m < 48).map((g) => (g.units / 4) * priceOf(month())));
      const payroll = Math.min(now.gross, taxYear(yearOf(month())).social) * 0.062 + now.gross * 0.0145;
      return { pay, level, bonus: pay * EXTRAS[level].bonus, shares: vesting, match: now.match, missed: pay * (MATCH.upTo / 100) * MATCH.rate - now.match, health: insurance(state.people)[1] * 12, payroll, now, price: priceOf(month()) };
    }

    /** What somebody sensible would point out, the most pressing first. */
    function advice() {
      const list = [];
      const cost = sum(spending());
      const { missed } = package_();
      const own = worth();
      const cushion = state.cash / cost;
      if (state.card > 0) list.push(`You owe $${Math.round(state.card).toLocaleString("en-US")} on the credit card, at ${CARD * 100}% a year. Nothing you could invest in reliably beats that, so it's paid off first.`);
      const last = state.months.at(-1);
      if (last && last.lines && sum(last.lines.filter(([text]) => /paychecks|^Rent|Bills|Food|Getting|Everything|Student loan/.test(text)).map(([, amount]) => amount)) < 0) list.push("Your life costs more than your job brings in. That's arithmetic, not a judgement. Rent is the lever that moves furthest.");
      if (missed > 1) list.push(`The company would add another $${Math.round(missed).toLocaleString("en-US")} a year to your 401(k) if you put in ${MATCH.upTo}% of your pay. You're declining a raise.`);
      if (cushion < 3 && !state.card) list.push(`Your savings would last ${cushion < 1 ? "less than a month" : cushion < 2 ? "a month" : "two months"} without a job. Three to six is the usual advice, and it isn't exciting, which is how you know it's advice.`);
      if (cushion > 9) list.push(`You have ${Math.floor(cushion)} months of living costs sitting in savings. Safe from the market, and quietly eaten by prices.`);
      const paper = state.stock * priceOf(month());
      if (own > 0 && paper > own * 0.2) list.push(`${Math.round((paper / own) * 100)}% of what you own is shares in the firm that also pays you. If it sinks, you lose both on the same afternoon.`);
      if (state.terms.level && state.living < 4 && !list.length) list.push("You were promoted and your life didn't get more expensive. Nearly all of wealth is that sentence, repeated.");
      return list.slice(0, 3);
    }

    return {
      state, levels, open, move, worth, spending, payment, advice, priceOf, package: package_, keyOf, yearOf,
      /** Whether pay has arrived that hasn't been looked at. */
      news: () => state.months.length > state.seen,
      look: () => (state.seen = state.months.length),
    };
  }

  Object.assign(globalThis, { createWallet, takeHome, foresee, costOf, WALLET: { LOAN, CARD, MATCH, EXTRAS } });
}
