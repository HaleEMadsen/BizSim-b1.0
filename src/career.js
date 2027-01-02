// How the player is doing: every mark, how far the CEO trusts them, and what follows. Trust
// is slow. It lags behind good work, falls faster than it rises, and promotion lags behind
// trust. Nobody is ever dismissed for trying and failing: only for refusing to work, or for
// how they treat people (see manners.js).
{
  const LEVELS = [
    { title: "Apprentice to the CEO", pay: 58 },
    { title: "Associate to the CEO", pay: 74 },
    { title: "Chief of Staff", pay: 112 },
  ];
  const AREAS = {
    finance: "Finance and accounting", strategy: "Strategy", market: "Customers and pricing", people: "People",
    management: "Management", law: "Law and ethics", operations: "Operations", communication: "Communication",
    // And an apprentice in Finance is judged on these.
    books: "Financial accounting", costs: "Budgets and costs", cash: "Cash and working capital", capital: "Investment and value", conduct: "Judgement and people",
  };
  const mean = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : null);
  const clamp = (value) => Math.max(0, Math.min(100, value));

  /** What each promotion takes: the quarter from which, the trust, the average over recent work, and how long since the last. */
  const LADDER = { job: "CEO", levels: LEVELS, bars: [{ from: 5, trust: 63, form: 68, wait: 0 }, { from: 12, trust: 76, form: 76, wait: 6 }], weight: 1 };

  function createCareer(ceo, saved = null, ladder = LADDER) {
    const { levels, bars, weight, were } = ladder;
    const state = saved ?? { trust: 44 + ceo.regard * 0.4, level: 0, results: [], warnings: [], promotions: [], moments: [], trail: [], reviews: [], refusals: 0 };
    // Finance's pay was once set too high. What somebody talked their way up to then comes down with it.
    if (saved && were && !saved.scaled && saved.pay) saved.pay = Math.round((saved.pay * levels[saved.level].pay) / were[saved.level]);
    if (were) state.scaled = true;

    const moment = (n, kind, text) => state.moments.push({ n, kind, text });

    /** Something handed in and marked. `late` in months. `plain` is the mark by first-year standards. */
    function record({ key, title, area, score, critical = 1, late = 0, n, surprise = false, size = 1, plain = null }) {
      const worth = Math.max(0, score - late * 8);
      state.results.push({ key, title, area, score: worth, n, critical, late, surprise, size, ...(plain !== null && plain !== score ? { plain: Math.max(0, plain - late * 8) } : {}) });
      // Expectations rise with every promotion.
      const expected = 58 + state.level * 5 + ceo.strict;
      const gap = worth - expected;
      const pull = 0.055 * (0.7 + critical * 0.3) * (gap < 0 ? 1.25 : ceo.trust) * weight * (ladder === LADDER ? 1 : 0.7 + size * 0.3);
      state.trust = clamp(state.trust + gap * pull);
      if (worth >= 90 && critical >= 2) moment(n, "good", `"${title}": as good as anyone here could have done.`);
      else if (worth >= 94) moment(n, "good", `"${title}": close to perfect.`);
      else if (worth < 30 && critical >= 2) moment(n, "bad", `"${title}": it mattered, and it went badly.`);
      return worth;
    }

    /** A second go did better. The record and the trust move by the difference, and no more. */
    function revise(key, score) {
      const it = state.results.findLast((r) => r.key === key);
      if (!it || score <= it.score) return;
      state.trust = clamp(state.trust + (score - it.score) * 0.055 * (0.7 + it.critical * 0.3) * ceo.trust * weight);
      it.score = score;
    }

    /** Never handed in. Asking to be let off costs less than silence. */
    function skip({ key, title, area, critical = 1, n, excused = false, size = 1 }) {
      state.results.push({ key, title, area, score: 0, n, critical, skipped: true, excused, size });
      state.trust = clamp(state.trust - (excused ? 1.2 : 3) * critical);
      if (!excused && critical >= 3) moment(n, "bad", `"${title}" was never handed in, and it was urgent.`);
    }

    const inQuarter = (n) => state.results.filter((r) => r.n === n);
    /** The average mark over the last `count` pieces of work, skipped ones counting as nothing. */
    const form = (count = 12) => {
      const lately = state.results.filter((r) => !r.excused).slice(-count);
      if (ladder === LADDER) return mean(lately.map((r) => r.score));
      const heft = lately.reduce((sum, r) => sum + r.size, 0); // two hours' work should count for more than ten minutes'
      return heft ? lately.reduce((sum, r) => sum + r.score * r.size, 0) / heft : null;
    };

    /**
     * The quarter's over. Returns what the CEO decides: { promotion, warning, fired }. A
     * warning is for leaving work undone, and it takes three such quarters to be let go.
     */
    function closeQuarter(n, final = n >= 20) {
      const work = inQuarter(n);
      const silent = work.filter((r) => r.skipped && !r.excused);
      const outcome = { promotion: null, warning: false, fired: false };
      state.trail.push({ n, trust: Math.round(state.trust), average: Math.round(mean(work.filter((r) => !r.skipped).map((r) => r.score)) ?? 0), done: work.filter((r) => !r.skipped).length, skipped: work.filter((r) => r.skipped).length });
      // Handing in nonsense every time is a refusal too, only slower.
      const empty = work.filter((r) => !r.skipped && r.score < 8);
      if (work.length >= 3 && (silent.length + empty.length) / work.length >= 0.6) {
        state.refusals++;
        if (state.refusals >= 3) outcome.fired = true;
        else {
          outcome.warning = true;
          state.warnings.push({ n, why: "leaving most of the work undone" });
          moment(n, "bad", `A formal warning, for leaving most of the quarter's work undone.`);
        }
        return outcome;
      }
      if (state.refusals && silent.length <= work.length * 0.2 && work.length) state.refusals = Math.max(0, state.refusals - 0.5);
      const last = state.promotions.at(-1);
      const settled = n - (last?.n ?? 0);
      const clean = !state.warnings.some((w) => n - w.n < 4);
      const steady = form(14) ?? 0;
      const bar = bars[state.level] ?? bars.at(-1);
      if (state.level < 2 && clean && n >= bar.from && !final && settled >= bar.wait && state.trust >= bar.trust && steady >= bar.form + ceo.strict / 2) {
        state.level++;
        state.pay = null; // the letter's figure, until it has been talked about
        outcome.promotion = levels[state.level];
        state.promotions.push({ n, title: outcome.promotion.title });
        moment(n, "good", `Promoted to ${outcome.promotion.title}.`);
      }
      return outcome;
    }

    /** By kind of work: how many, the average, and whether it's getting better. */
    function skills() {
      return Object.entries(AREAS).map(([area, name]) => {
        const marks = state.results.filter((r) => r.area === area && !r.skipped);
        const half = Math.ceil(marks.length / 2);
        const [early, lately] = [mean(marks.slice(0, half).map((r) => r.score)), mean(marks.slice(-half).map((r) => r.score))];
        return { area, name, count: marks.length, average: marks.length ? Math.round(mean(marks.map((r) => r.score))) : null, change: marks.length > 3 ? Math.round(lately - early) : null };
      });
    }

    /** How much more is expected of the reasoning than on the first day, in points: see harden() in judge.js. */
    const bar = (n) => Math.max(0, Math.ceil(n / 4) - 1) * 3 + state.level * 3;

    return {
      bar, state, record, revise, skip, closeQuarter, skills, form, inQuarter, moment,
      title: () => levels[state.level].title, pay: () => state.pay ?? levels[state.level].pay,
    };
  }

  Object.assign(globalThis, { createCareer, LEVELS, AREAS });
}
