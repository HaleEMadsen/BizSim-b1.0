// What comes with a piece of work besides the boss's note. There's always a plain list of what to
// hand in, and a primer on the subject: what it is, why it matters, who does it and where it's
// learned (library/primers.js). Somebody new to a subject also gets a hint from whoever knows it
// best, until they've done a few decently. That goes by subject and is earned, not waited for,
// and a bad patch brings the hints back. It's read off the record, so there is nothing to save
// but what came with each piece of work.
{
  const EARNED = /^(story|lib|twist|fin)-/; // the kinds of work that come with help
  const FULL = 4;

  /** 0 for somebody new, 1 for somebody getting there, who both get hints, and 2 for neither, by what's been handed in so far. */
  function rungOf(results, area) {
    let earned = 0;
    for (const r of results) {
      if (r.area !== area || !EARNED.test(r.key) || r.excused) continue;
      const score = r.plain ?? r.score;
      earned += r.skipped ? 0 : score >= 75 ? 2 : score >= 60 ? 1 : score < 45 ? -2 : 0;
      earned = Math.max(0, Math.min(FULL, earned));
    }
    return earned >= FULL ? 2 : earned >= 2 ? 1 : 0;
  }

  const ALONE = ["Have it on my desk Friday.", "You know how to do this.", "No notes from me on this one.", "I won't say more. You'd only be polite about it.", "On my desk, when it's right."];

  /**
   * What comes with a piece of work: { rung, idea }, to be kept with it, and `say`, a line for
   * the CEO's email. `before` is the rung of the last piece in the same subject, or null.
   */
  function helpWith({ results, area, ideas, task, before, dice, subject }) {
    const rung = rungOf(results, area);
    const idea = ideas[0] ?? null;
    let say = "";
    if (before !== null && rung === 2 && before < 2) say = `You'll get no more hints from us on ${subject}. You don't need them.`;
    else if (before === 2 && rung < 2) say = `There's a hint beside it again. Everybody has a bad patch in something, and yours is ${subject}.`;
    else if (rung === 2 && dice.chance(0.6)) say = dice.pick(ALONE);
    return { rung, idea, say };
  }

  /** The nudge, as words: { text, by }, or null once they don't need it. `by` is a department, or "ceo". */
  function hintFor(help, task) {
    if (!help || help.rung > 1) return null;
    const own = typeof task.hint === "function" ? task.hint(task.x) : task.hint;
    const idea = CONCEPTS[help.idea];
    return own ? { text: own, by: "ceo" } : idea?.hint ? { text: idea.hint, by: idea.by } : null;
  }

  /** The primer on what a piece of work is about, or null. One of its own comes before its idea's. */
  const primerFor = (id, idea) => PRIMERS[id] ?? PRIMERS[idea] ?? null;

  /** What's to be handed in, as plain steps: [[verb, the rest]]. The page has a place for each, and the verb may be empty. */
  function whatToHandIn(t) {
    const inWords = (n) => ["none", "one", "two", "three", "four", "five", "six"][n] ?? n;
    const several = (n, one) => (n === 1 ? `the ${one}` : `the ${inWords(n)} ${one}s`);
    const steps = (t.steps ?? []).map((step) => ["", step]);
    if (t.papers && !t.steps) steps.push(["Look up", "what you need in the papers listed below."]);
    if (t.calc) steps.push(["Work out", `${several(t.calc.length, "figure")} under \u201cWork it out\u201d.`]);
    if (t.spot) steps.push(["On the list", t.spot.ask]);
    if (t.rank) steps.push(["Put in order", `the ${inWords(t.rank.items.length)} items further down. ${t.rank.ask}`]);
    if (t.split) steps.push(["Share out", `100 points. ${t.split.ask}`]);
    if (t.pick) steps.push(["Choose", `one of the ${inWords(t.pick.length)} answers under \u201cWhat would you do?\u201d`]);
    if (t.board) steps.push(["Choose", "the three questions that you think they'll ask."], ["Write", "what the CEO should say to each of the three."]);
    else {
      const words = t.write || t.ask || "What would you do, and why?";
      steps.push([/^Write\b/.test(words) ? "" : "Write", words]);
    }
    return steps;
  }

  Object.assign(globalThis, { rungOf, helpWith, hintFor, primerFor, whatToHandIn });
}
