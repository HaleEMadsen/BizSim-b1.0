// Who does what every day, and when they stop. About one in three has a routine. Now and then
// it breaks for a month: usually for no reason that matters, more often when they're in real
// trouble. The player is never told. They notice, or they don't.
{
  const SHARE = 0.36;
  const IDLY = 0.06; // the chance in a month that one breaks for nothing
  const TROUBLED = 0.5; // and when something is wrong

  /** `troubled()` lists the ids of those with something to hide or to fear. */
  function createRoutines({ state, seed, people, roll, troubled = () => [] }) {
    state.off ??= {}; // by id: { name, how, why }

    /** Somebody's routine, or null. It goes with the person, not with the desk. */
    const known = new Map();
    function of(p) {
      if (known.get(p.id)?.name === p.name) return known.get(p.id).routine;
      const d = createDice(createRandom(seedFrom(seed, `routine-${p.name}`)));
      const open = ROUTINES.filter((r) => !r.dept || r.dept === p.job.dept);
      const has = !p.remote && p.job.rank < 4 && p.job.dept !== "lobby" && d.chance(SHARE);
      const routine = has ? d.weighted(open, (r) => r.weigh(p)) : null;
      known.set(p.id, { name: p.name, routine });
      return routine;
    }
    const offOf = (p) => (state.off[p.id]?.name === p.name ? state.off[p.id] : null);

    /** Upset somebody's routine for this month. Others may use it for troubles of their own. */
    function unsettle(p, d = createDice(Math.random), real = true) {
      if (!of(p)) return null;
      const how = d.chance(0.65) ? "skip" : "more";
      return (state.off[p.id] = { name: p.name, how, why: real ? BROKEN_ROUTINES.real : d.pick(BROKEN_ROUTINES[how]) });
    }

    function month(m) {
      const d = roll(`routines-${m}`);
      const worried = new Set(troubled());
      state.off = {};
      for (const p of people) {
        if (!of(p)) continue;
        // Some people carry on exactly as before, whatever happens.
        if (worried.has(p.id) && d.chance(TROUBLED)) unsettle(p, d);
        else if (m > 1 && d.chance(IDLY + Math.max(0, p.busyness - 80) / 200)) unsettle(p, d, false);
      }
    }

    /** For staff.js: the errand, and whether it's "skip" or "more" just now. */
    const now = (p) => {
      const routine = of(p);
      return routine && { ...routine, how: offOf(p)?.how ?? null };
    };

    /** What somebody could say about it: their own, and what they've noticed about the next desk. */
    function lines(p) {
      const list = [];
      const mine = of(p);
      const off = offOf(p);
      if (mine) list.push(`A habit of yours: ${mine.own}.${off ? ` ${off.how === "skip" ? "Lately you haven't" : "Lately you do it far more than usual"}: ${off.why}.` : ""}`);
      for (const q of people) {
        if (q === p || q.job.dept !== p.job.dept || q.job.team !== p.job.team || !offOf(q)) continue;
        const { seen } = of(q);
        list.push(`${q.name}, who ${seen}, ${offOf(q).how === "skip" ? "hasn't lately" : "has been doing it all day long lately"}. You've noticed, and you don't know why.`);
      }
      return list.slice(0, 2);
    }

    return { of, now, month, lines, unsettle, state };
  }

  globalThis.createRoutines = createRoutines;
}
