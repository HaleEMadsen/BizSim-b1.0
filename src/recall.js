// Old lessons, back in other clothes. Whatever the player gets wrong is noted by the idea
// underneath it (library/concepts.js) and not by its subject. About three quarters later an
// assignment that turns on the same idea takes the place of an ordinary one. Nothing says so
// until it has been marked. Get it right, and it's asked once more, later still; twice, and
// it's settled. Get it wrong, and it's back sooner.
{
  const MISSED = 60; // under this, by first-year standards, the idea didn't come across
  const WAIT = { first: 3, again: 2, once: 5 }; // quarters until it comes back

  function createRecall({ state, history, tasks }) {
    state.ideas ??= {}; // { id: { open, due, right, met: [{ key, title, area, n, score, ok }] } }
    const { ideas } = state;

    /** A piece of work has been marked. Returns the old lesson that it was, if it was one. */
    function note(work, score, n) {
      const list = conceptsOf(work, history, tasks(work));
      if (!list.length || Object.values(ideas).some((idea) => idea.met.some((x) => x.key === work.key))) return null;
      const ok = score >= MISSED;
      const met = { key: work.key, title: work.title, area: work.area, n, score: Math.round(score), ok };
      let echo = null;
      for (const id of ok ? list : list.slice(0, 1)) {
        const old = ideas[id];
        if (!old && ok) continue;
        if (old && (!echo || old.open)) echo ??= { id, ok, before: { ...old.met.findLast((x) => !x.ok) } };
        const idea = (ideas[id] ??= { open: true, due: 0, right: 0, met: [] });
        idea.met.push(met);
        if (!ok) Object.assign(idea, { open: true, right: 0, due: n + (old ? WAIT.again : WAIT.first) });
        // Two right answers in one quarter are one night's memory, not two.
        else if (idea.open && idea.met.filter((x) => x.ok && x.n === n).length < 2) {
          idea.right++;
          idea.due = n + WAIT.once;
          if (idea.right > 1) idea.open = false;
        }
      }
      return echo;
    }

    /** The ideas that ought to come back by quarter `n`, the longest overdue first. */
    const due = (n) => Object.entries(ideas).filter(([, idea]) => idea.open && idea.due <= n).sort(([, a], [, b]) => a.due - b.due || a.met.at(-1).score - b.met.at(-1).score).map(([id]) => id);

    /**
     * One assignment from `open` that turns on something overdue, or null. `weigh` is how well
     * each suits the moment. The less it looks like last time, the better.
     */
    function choose(n, open, weigh, dice) {
      for (const id of due(n)) {
        const areas = new Set(ideas[id].met.map((x) => x.area));
        const pool = open.filter((t) => conceptsOf({ kind: "lib", id: t.id }, history, t).includes(id) && weigh(t) > 0);
        if (!pool.length) continue;
        const task = dice.weighted(pool, (t) => weigh(t) * (areas.has(t.area) ? 1 : 2) * (conceptsOf({ kind: "lib", id: t.id }, history, t)[0] === id ? 3 : 1));
        return { id, task };
      }
      return null;
    }

    return { state, note, due, choose, ideas };
  }

  Object.assign(globalThis, { createRecall, MISSED });
}
