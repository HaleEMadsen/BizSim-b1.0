// The player's scrapbook: their best calls, their worst blunders, the habits that changed, and the
// moments that stood out. It's all worked out from the record each time, so it holds for games begun
// before it existed. Nothing goes in that the player hasn't been told: a mark they've seen, something
// said to their face, or a letter that has come. What the game still keeps to itself stays out.
{
  const MOST = 5; // of each, or it stops being a selection
  const [GOOD, BAD] = [75, 55]; // from here up it's a good call, and under here it's a blunder
  // Moments that nobody has told the player about. The last page may have them, and this may not.
  const UNTOLD = /None of them has said a word about it/;
  // What the record says of a mark the moment it's given. The mark is on the page already.
  const ECHO = /: (as good as anyone here could have done|close to perfect|it mattered, and it went badly)\.$|was never handed in, and it was urgent\.$/;

  /** One line of what was said about a piece of work, the way it went. */
  function said(run, work, good) {
    const { result } = work;
    if (work.status === "skipped") return "You never handed it in.";
    if (work.kind === "surprise") {
      const two = urgently(result);
      return (good && two.keep) || two.fix || two.keep;
    }
    const two = takeaway(result, { sealed: run.sealed(work.key) });
    return good ? briefly(result.written?.remark) || two.keep : two.fix || briefly(result.written?.remark);
  }

  /** Everything with a mark that the player has been shown: { title, score, m, critical, link, line(good) }. */
  function marked(run) {
    const { state } = run;
    const out = run.finished().filter((w) => (w.status === "skipped" ? !w.excused : w.result)).map((w) => ({
      title: w.title, score: w.status === "skipped" ? null : w.result.score, m: w.done ?? w.due, critical: w.critical ?? 1,
      link: w.status === "skipped" && w.kind !== "parley" ? null : w.key, line: (good) => said(run, w, good),
    }));
    run.crises.state.past.forEach((r, k) => out.push({ title: r.title, score: r.score, m: r.m, critical: r.small ? 2 : 3, link: `crisis:${k}`, line: () => briefly(r.reaction) }));
    for (const item of run.podium.list) {
      if (item.result) out.push({ title: `Presentation: ${run.podium.titleOf(item)}`, score: item.result.score, m: item.done, critical: item.kind === "capstone" ? 3 : 1, link: `podium:${item.id}`, line: (good) => briefly((good ? item.result.strong : item.result.better) || item.result.remark) });
    }
    for (const item of run.hard.list) {
      if (item.status === "done" && Number.isFinite(item.score)) out.push({ title: run.hard.titleOf(item), score: item.score, m: item.done, critical: item.role === "lead" ? 2 : 1, link: null, line: () => briefly(item.outcome?.remark) });
    }
    for (const x of state.meetings) out.push({ title: x.title, score: x.score, m: x.n * 3, critical: x.n % 4 ? 1 : 2, link: null, line: () => briefly(x.reaction) });
    return out.filter((x) => x.title && (x.score === null || Number.isFinite(x.score)));
  }

  /** How sums, choices and reasoning have gone, early against lately, in a sentence each. */
  function habits(run) {
    const SAY = {
      Improving: (x) => `Better than it was: ${x.early} out of 100 at first, ${x.lately} lately.`, Slipping: (x) => `Worse than it was: ${x.early} out of 100 at first, ${x.lately} lately.`,
      Strong: (x) => `Strong, and it has stayed that way: around ${x.lately} out of 100.`, Stuck: (x) => `Still stuck, at around ${x.lately} out of 100.`, Steady: (x) => `Much as it was, at around ${x.lately} out of 100.`,
    };
    return skillsOf(run).ways.filter((x) => SAY[x.word]).map((x) => ({ name: x.name, kind: x.kind, text: SAY[x.word](x) }));
  }

  /** What the boss said of the player's own rules, each year, once it has been said to their face. */
  function rules(run) {
    const { checks, years } = run.lessons.state;
    return checks.filter((c) => c.quote && years.some((y) => y.year === c.year)).map((c) => ({ year: c.year, quote: c.quote }));
  }

  /** The whole book. `any` is true once there's something in it. */
  function scrapbookOf(run) {
    const all = marked(run);
    const told = run.career.state.moments.filter((x) => !UNTOLD.test(x.text));
    // What matters more weighs more. Something never handed in is a poor sort of blunder, but it is one.
    const heft = (x) => 0.7 + x.critical * 0.1;
    const pick = (list, worth) => list.map((x) => [x, worth(x) * heft(x)]).sort((a, b) => b[1] - a[1] || b[0].m - a[0].m).slice(0, MOST).map(([x]) => x);
    const clip = (good) => ({ title, score, m, link, line }) => ({ title, score, m, link, text: line(good) ?? "" });
    const best = pick(all.filter((x) => x.score >= GOOD), (x) => x.score - GOOD + 10).map(clip(true));
    const worst = pick(all.filter((x) => x.score === null || x.score < BAD), (x) => (x.score === null ? 30 : BAD - x.score + 10)).map(clip(false));
    const moments = told.filter((x) => !ECHO.test(x.text)).reverse();
    const book = { best, worst, habits: habits(run), rules: rules(run).reverse(), moments };
    return { ...book, any: Object.values(book).some((list) => list.length) };
  }

  globalThis.scrapbookOf = scrapbookOf;
}
