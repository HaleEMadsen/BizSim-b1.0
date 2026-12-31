// How much help comes with a piece of work. Somebody new to a subject gets an example worked
// through by whoever knows it best. Once they've done a few decently it's only a hint, and
// after that nothing but a date. It goes by subject and is earned, not waited for, and a bad
// patch brings the notes back. It's read off the record, so there is nothing to save but what
// came with each piece of work.
{
  const EARNED = /^(story|lib|twist|fin)-/; // the kinds of work that come with help
  const FULL = 4;

  /** 0 for a worked example, 1 for a hint, 2 for nothing, by what's been handed in so far. */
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
    if (before !== null && rung > before) say = rung === 2 ? `You'll get no more notes from us on ${subject}. You don't need them.` : `I've sent a hint with it this time, and no example. You've earned the harder version.`;
    else if (before !== null && rung < before) say = `There's a note beside it again. Everybody has a bad patch in something, and yours is ${subject}.`;
    else if (rung === 2 && dice.chance(0.6)) say = dice.pick(ALONE);
    if (rung < 2 && !idea && !task.example && !task.hint) return { rung, idea, say: "" };
    return { rung, idea, say };
  }

  /** The help itself, as words: { kind: "example" | "hint", text, by }, or null. `by` is a department, or "ceo". */
  function helpText(help, task) {
    if (!help || help.rung > 1) return null;
    const settle = (value) => (typeof value === "function" ? value(task.x) : value);
    const idea = CONCEPTS[help.idea];
    const example = settle(task.example) ?? idea?.example;
    const hint = settle(task.hint) ?? idea?.hint;
    if (help.rung === 0 && example) return { kind: "example", text: example, by: task.example ? "ceo" : idea.by };
    return hint ? { kind: "hint", text: hint, by: task.hint ? "ceo" : idea.by } : null;
  }

  Object.assign(globalThis, { rungOf, helpWith, helpText });
}
