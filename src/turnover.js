// People who go, and who has their desk afterwards. Most leavers are replaced the same month.
// Now and then somebody from the team moves up instead, or nobody has been found and the desk
// stands empty for a while. And in about half of all careers the player's own boss is replaced
// once, or at most twice. How often is in library/odds.js, and the words in library/turnover.js.
//
// A desk that stands empty has already been promised to somebody: `p.vacant` is true, `p` is the
// person who'll start, and until then they count as being at home.
{
  const clamp = (x, low, high) => Math.max(low, Math.min(high, x));
  // Work comes to these by name, or the office couldn't open without them.
  const NEEDED = ["Receptionist", "Financial Planning Analyst", "Account Executive", "Office Coordinator"];
  const traitsOf = ({ sex, age, race, heavy, first, last, name, traits, politics }) => structuredClone({ sex, age, race, heavy, first, last, name, traits, politics });

  /** `state` is plain data in the saved game. `run` is what a playthrough lends it: see run.js. */
  function createTurnover(state, run) {
    const { crew, boss, ceo, roll, pacing, post, buzz, lore, career, ledger, money } = run;
    const { people } = crew;
    const O = ODDS.boss;
    const top = people.find((p) => p.job.rank === 4);
    const fresh = !state.plan;
    Object.assign(state, { plan: null, changes: [], empty: [], lately: [], above: null, ...state });
    for (const { id } of state.empty) Object.assign(people[id], { vacant: true, remote: true });

    /** When the boss will go: settled at the start, by the seed. `now` is the month a game is in. */
    function schedule(now) {
      const d = roll("handover");
      let count = d.weighted([0, 1, 2], (k) => O.changes[k]);
      const free = (m, others) => m > now + 1 && m >= O.from && m <= O.to && ledger.placeOf(m) !== 3 && !pacing.busy(m) && !run.shut(m) && others.every((x) => Math.abs(x - m) >= O.apart);
      const plan = [];
      if (count === 2 && d.chance(O.interim)) {
        const end = d.int(...O.minding);
        const m = d.pick(Array.from({ length: 60 }, (_, k) => k + 1).filter((x) => free(x, []) && free(x + end, [])));
        if (m) plan.push({ m, interim: true }, { m: m + end, interim: false });
        count = 0;
      }
      for (let k = 0; k < count; k++) {
        const m = d.pick(Array.from({ length: 60 }, (_, j) => j + 1).filter((x) => free(x, plan.map((y) => y.m))));
        if (m) plan.push({ m, interim: false });
      }
      state.plan = plan.sort((a, b) => a.m - b.m);
      for (const { m } of plan) pacing.book("handover", m);
      const above = d.int(O.from, O.to);
      state.above = money && d.chance(O.above) && above > now ? above : null;
    }
    if (fresh) schedule(run.month());

    /** What the record of a leaver says of who is there now: the last word on them when a game is loaded. */
    const record = (p) => {
      const last = run.left().findLast((x) => x.id === p.id);
      if (last) last.now = traitsOf(p);
    };
    const note = (text) => {
      state.lately.push({ m: run.month(), text });
      if (state.lately.length > 8) state.lately.shift();
    };

    // ---- who has the desk

    /**
     * Somebody has gone, and `gone` is about to be a different person. Says who: "hired" from
     * outside, "promoted" from the team, or "empty". `fill` puts the stranger in: see depart().
     */
    function succeed(gone, why) {
      const d = roll(`desk-${run.month()}-${gone.id}`);
      const { rank, team, dept, title } = gone.job;
      if (rank === 2 && d.chance(ODDS.staff.promoted)) {
        const team_ = people.filter((p) => p.job.rank === 1 && p.job.dept === dept && p.job.team === team && !p.vacant);
        // It ought to go to the best of them. Being liked, and being nice to look at, tips it.
        const next = d.weighted(team_, (p) => Math.max(0.05, p.traits.competence / 50 + charm(p) * 0.6 + crew.standing(p) / 80 - 0.6) ** 2);
        if (next) return { how: "promoted", next };
      }
      if (rank === 1 && dept !== "lobby" && !NEEDED.includes(title) && why === "left" && state.empty.length < 2 && d.chance(ODDS.staff.empty)) return { how: "empty", months: d.int(...ODDS.staff.emptyFor) };
      return { how: "hired" };
    }

    /** The desk is promised to `p`, who can't start yet. */
    function leaveEmpty(p, months) {
      state.empty.push({ id: p.id, home: p.remote, from: run.month(), until: run.month() + months });
      Object.assign(p, { vacant: true, remote: true });
    }
    /** Those who start this month at a desk that has been standing empty. */
    function arrivals(m) {
      const due = state.empty.filter((x) => x.until <= m);
      state.empty = state.empty.filter((x) => x.until > m);
      return due.map((x) => {
        const p = people[x.id];
        Object.assign(p, { vacant: false, remote: x.home });
        note(`${p.name} started as ${p.job.title}.`);
        return { p, since: x.from };
      });
    }
    /** Somebody else was found to go in the meantime: the desk isn't promised to anybody any more. */
    function forget(id) {
      const x = state.empty.find((y) => y.id === id);
      if (!x) return;
      state.empty = state.empty.filter((y) => y !== x);
      Object.assign(people[id], { vacant: false, remote: x.home });
    }

    // ---- the player's own boss

    const words = (extra = {}) => ({ job: ceo.job, first: boss.first, last: boss.last, firm: run.firm(), ...extra });

    /** The first of a month: perhaps there's somebody new behind the big desk. Returns the departures. */
    function month(m, depart) {
      const gone = [];
      if (state.above === m && top !== boss) {
        const x = depart(top.id, "moved on");
        gone.push(x);
        post({ from: top.id, subject: "Good morning", kind: "news", text: `I'm ${top.first}, and I'm your new Chief Executive.\n\nI'm not going to change anything for ninety days. I'm told that everybody says so, and that then they do. We'll see.\n\nThank you to ${x.name}, who's left me a tidy desk and a drawer that I can't open.\n\n${top.first}` });
      }
      const plan = state.plan.find((x) => x.m === m && !x.done);
      if (!plan) return gone;
      plan.done = true;
      const d = roll(`handover-${m}`);
      const c = ledger.facts(m);
      const minder = state.changes.at(-1)?.interim ?? false;
      const was = boss.name;
      const old = boss.first;
      const why = minder ? null : d.weighted(FAREWELLS, (f) => Math.max(0.05, f.fit(c, boss)));
      post({ from: boss.id, subject: minder ? "Handing back the keys" : "Before you hear it from somebody else", kind: "note", text: `${minder ? d.pick(INTERIM_BYE)(words()) : why.bye(words({ o: old }))}\n\n${old}` });
      const x = depart(boss.id, "moved on");
      // The same chair, with somebody of a different kind in it.
      const kinds = [...state.changes.map((y) => y.style), state.first ?? ceo.style];
      state.first ??= ceo.style;
      let style = null;
      for (let k = 0; k < 30 && (!style || kinds.includes(style)); k++) style = createCeo(roll(`style-${m}-${k}`), null, run.styles).style;
      Object.assign(ceo, createCeo(roll(`style-${m}`), style, run.styles));
      ceo.settle(boss, true);
      run.voiced();
      record(boss);
      state.style = style;
      state.changes.push({ m, was, name: boss.name, first: boss.first, why: why?.id ?? "interim", style, interim: plan.interim });
      // They've read the file. Some of what was earned comes along, and some has to be earned again.
      career.state.trust = clamp(50 + (career.state.trust - 50) * 0.6, 0, 100);
      crew.think(boss, (career.state.trust - 50) / 5);
      run.newBoss(m);
      const hello = plan.interim ? d.pick(INTERIMS) : ARRIVALS[style];
      post({ from: boss.id, subject: plan.interim ? "Minding the shop" : "Your new boss", kind: "note", text: `${hello(words({ was }))}\n\n${boss.first}` });
      buzz.stir({ key: `boss-${m}`, heat: 3, about: [boss.id], text: `${minder ? `${was}, who was only minding the chair, has handed it over.` : why.talk({ o: was })} ${boss.name} is ${plan.interim ? "standing in as" : "the new"} ${ceo.job}${plan.interim ? " until somebody is found" : ""}.` });
      career.moment(ledger.quarterOf(m), "note", `${was} left, and ${boss.name} ${plan.interim ? "stood in" : "took over"} as ${ceo.job}.`);
      state.lately.pop(); // depart() put it more plainly
      note(`${boss.name} ${plan.interim ? "is standing in" : "took over"} as ${ceo.job}, after ${was}.`);
      gone.push({ ...x, boss: true, words: `${was} (${x.title}) has left. ${boss.name} ${plan.interim ? "is minding the chair until somebody is found" : "is your new boss"}.` });
      return gone;
    }

    /** The last change there was, or null: { m, was, name, interim }. */
    const latest = () => state.changes.at(-1) ?? null;
    /** What anybody playing the boss has to be told. */
    function said() {
      const x = latest();
      if (!x) return "";
      return ` The present ${ceo.job}, ${boss.name}, ${x.interim ? "is only standing in" : "took over"}${x.interim ? "" : ` from ${x.was}`} since ${ledger.nameOf(x.m)}, and knows what the apprentice did before that only from a file.`;
    }

    return { state, schedule, succeed, leaveEmpty, arrivals, forget, month, latest, said, note, record, traitsOf, interim: () => Boolean(latest()?.interim), lately: () => state.lately.slice().reverse() };
  }

  globalThis.createTurnover = createTurnover;
}
