// What people with strong politics keep on their desks: one thing, very small. Progressives do it
// about three times as often as conservatives. The player can make it out by standing beside it,
// and people talk. Now and then a boss who's staunchly of the other side, or a stickler for clear
// desks, has it taken down, and that seldom ends there.
// The words are in library/tokens.js and the odds in library/odds.js.
{
  const SCORES = [15, 45, 72, 94];

  /** `state` is plain data in the saved game, and `run` what a playthrough lends it: see run.js. */
  function createTokens(state, run) {
    state.list ??= []; // { id, name, what, up }: whose desk, and whether it's there to be seen
    state.rows ??= []; // { p, q, names, kind, colour, m, stage, way, due }
    const { crew, boss, roll, person, buzz, career, journal } = run;
    const dials = ODDS.token;
    const mine = (x) => person(x.id)?.name === x.name && !person(x.id).vacant;
    const thingOf = (x) => DESK_TOKENS.find((t) => t.id === x.what);

    const sideOf = (p) => (p.politics <= dials.progressive ? "left" : p.politics >= dials.conservative ? "right" : null);
    /** Who's above them, the nearest first, and would have it down: why, or null. */
    function objector(p) {
      const against = sideOf(p) === "left" ? (q) => q.politics >= dials.staunch : (q) => q.politics <= 100 - dials.staunch;
      const line = crew.people.filter((q) => !q.vacant && q.job.rank > p.job.rank && (q.job.rank === 4 || (q.job.dept === p.job.dept && (q.job.rank === 3 || q.job.team === p.job.team))))
        .sort((a, b) => a.job.rank - b.job.rank);
      for (const q of line) {
        if (against(q)) return { q, kind: "politics" };
        if (q.traits.conscientiousness >= dials.stickler) return { q, kind: "order" };
      }
      return null;
    }

    function month(m, busy) {
      state.list = state.list.filter(mine);
      for (const p of crew.people) {
        if (p.vacant || p.remote || p.job.rank > 3 || !sideOf(p) || state.list.some((x) => x.id === p.id)) continue;
        // Settled by the name, so that it's the same desk whenever the game is opened.
        const d = roll(`token-${p.name}`);
        state.list.push({ id: p.id, name: p.name, what: d.pick(DESK_TOKENS.filter((t) => t.side === sideOf(p))).id, up: d.chance(dials.shows[sideOf(p)]) });
      }
      for (const row of state.rows) {
        if (row.stage === "after" && row.due <= m) settle(row);
        else if (row.stage === "over" && row.spread && m >= row.ends) row.spread = null;
      }
      const g = roll(`token-talk-${m}`);
      const seen = state.list.filter((x) => x.up && !x.talked);
      if (m > 1 && seen.length && g.chance(dials.talk)) {
        const x = g.pick(seen);
        x.talked = true;
        gossip(x, g.pick(TOKEN_ROWS.TALK), [person(x.id)]);
      }
      const last = state.rows.at(-1);
      if (busy || m < dials.from || m > 56 || state.rows.length >= dials.most || (last && (last.stage !== "over" || m - last.m < dials.apart))) return;
      const d = roll(`token-row-${m}`);
      if (!d.chance(dials.taken)) return;
      const open = state.list.filter((x) => x.up && !state.rows.some((r) => r.names.p === x.name)).map((x) => ({ x, ...objector(person(x.id)) })).filter(({ q }) => q);
      if (!open.length) return;
      const { x, q, kind } = d.pick(open);
      x.up = false;
      state.rows.push({ p: x.id, q: q.id, names: { p: x.name, q: q.name }, what: x.what, kind, own: kind === "politics" ? d.pick(DESK_TOKENS.filter((t) => t.side !== thingOf(x).side)).id : null, m, stage: "waiting" });
      gossip(state.rows.at(-1), TOKEN_ROWS.DOWN, [person(x.id), q]);
    }

    /** It gets about: everybody may mention it, and the department tells it behind the door. */
    function gossip(x, words, about) {
      const [p, q] = about;
      const text = words.replaceAll("{P}", p.name).replaceAll("{thing}", thingOf(x).thing).replaceAll("{Q}", q?.name).replaceAll("{q}", q?.first);
      const ids = about.map(({ id }) => id);
      buzz.stir({ key: `token-${p.id}-${run.month()}`, heat: q ? 2 : 1, text, about: ids });
      run.lore?.add({ m: run.month(), text, knowers: crew.people.filter((o) => !o.vacant && o.job.dept === p.job.dept && !ids.includes(o.id)), secret: 1, about: ids });
    }

    const still = (row, who) => person(row[who])?.name === row.names[who] && !person(row[who]).vacant;
    function pending() {
      const row = state.rows.find((r) => r.stage === "waiting" && r.m <= run.month());
      if (!row) return null;
      if (still(row, "p") && still(row, "q")) return row;
      row.stage = "over";
      return null;
    }

    const fill = (row, text) => {
      const [p, q] = [person(row.p), person(row.q)];
      const words = { p: p.first, P: p.name, q: q.first, Q: q.name, colour: DESK_TOKENS.find((t) => t.id === row.own)?.thing, thing: thingOf(row).thing };
      return text.replace(/\{(\w+)\}/g, (all, key) => words[key] ?? all);
    };
    function scene(row) {
      const { title, text, ways } = TOKEN_ROWS[row.kind];
      return { title, who: row.kind === "politics" ? row.p : row.q, text: fill(row, text), ways: ways.map((w) => ({ id: w.id, text: fill(row, w.text), points: w.worth, then: fill(row, w.then) })) };
    }

    /** `id` is the way it came closest to, and `own` what was made of the words: see ownwords.js. */
    function answer(row, id, own = null) {
      const view = scene(row);
      const n = Math.max(0, view.ways.findIndex((w) => w.id === id));
      const [way, { p, q }] = [view.ways[n], TOKEN_ROWS[row.kind].ways[n]];
      const m = run.month();
      crew.think(person(row.p), p);
      crew.think(person(row.q), q);
      Object.assign(row, { stage: "after", way: way.id, due: m + 1 });
      career.record({ key: `token-${row.m}`, title: view.title, area: run.light ? "conduct" : "people", score: SCORES[own?.points ?? way.points], critical: 1, n: run.quarter(), size: 1 });
      const done = { label: own?.text ?? way.text, text: own?.back ?? way.then, lesson: TOKEN_ROWS.lesson, terms: run.learnTerms(["Selective enforcement"]) };
      journal?.note({ title: view.title, who: person(view.who), lines: [], seen: [view.text, `The player's answer: ${done.label}`, `What came of it: ${done.text}`] });
      return done;
    }

    /** A rule for everybody ends it. Anything else goes one of two ways: louder, or colder. */
    function settle(row) {
      const m = run.month();
      row.stage = "over";
      if (!still(row, "p") || !still(row, "q")) return;
      const [p, q] = [person(row.p), person(row.q)];
      const d = roll(`token-end-${row.m}`);
      const fair = { rule: 0.8, hear: 0.4, out: 0.1, bin: 0, fight: 0.05 }[row.way];
      const write = (from, [subject, text]) => run.post({ from: from.id, subject, text, kind: "note" });
      if (d.chance(fair)) {
        row.end = "settled";
        const x = state.list.find((y) => y.id === row.p);
        if (x) x.up = true;
        write(q, TOKEN_ROWS.settled);
        return;
      }
      // Those with friends on the team, and nerve, don't suffer in silence.
      const friends = crew.people.filter((o) => o !== p && o !== q && o !== boss && !o.vacant && !o.remote && o.job.dept === p.job.dept && o.job.rank < q.job.rank && (thingOf(row).side === "left") === (o.politics < 50)).slice(0, 4);
      if (friends.length > 1 && d.chance(p.traits.agreeableness > 62 ? 0.35 : 0.7)) {
        Object.assign(row, { end: "spread", spread: [p, ...friends].map((o) => ({ id: o.id, name: o.name })), ends: m + 3 });
        write(q, TOKEN_ROWS.spread);
        buzz.stir({ key: `token-${row.m}`, heat: 2, text: fill(row, `{Q} had {thing} taken off {P}'s desk. Now there's one on every other desk in the department, and nobody knows a thing about it.`), about: [p.id, q.id] });
      } else {
        row.end = "quiet";
        write(p, TOKEN_ROWS.quiet);
        buzz.stir({ key: `token-${row.m}`, heat: 1, text: fill(row, `{Q} had {thing} taken off {P}'s desk, and the two of them only speak in emails now.`), about: [p.id, q.id] });
      }
    }

    /** What's on this person's desk, if anything: { dots, look }. */
    function on(who) {
      // The boss who had it taken down has one too, until there's a rule for everybody.
      const boss = state.rows.find((r) => r.own && r.end !== "settled" && r.q === who.id && r.names.q === who.name);
      const row = state.rows.find((r) => r.spread?.some((x) => x.id === who.id && x.name === who.name));
      const x = row ?? state.list.find((y) => y.id === who.id && y.name === who.name && y.up);
      if (!x && !boss) return null;
      const { id, dots, look } = x ? thingOf(x) : DESK_TOKENS.find((t) => t.id === boss.own);
      return { id, dots, look: look.replaceAll("{p}", who.first) };
    }

    return { state, month, pending, scene, answer, on };
  }

  globalThis.createTokens = createTokens;
}
