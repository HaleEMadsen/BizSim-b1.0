// "Got a sec?" People who come by while the player is working at the computer. Who comes, what
// they want and how they take being put off all depend on what they're like, and nobody says
// so. Nothing here is marked. It only changes what people think of the player, and now and
// then the interruption was worth having. The words are in library/friction.js.
{
  const WAIT = 40; // seconds that somebody stands there

  function createInterruptions(state, { people, boss, crew, lore, topics, hear, roll, live, post, month, journal = null }) {
    state.heard ??= []; // stories already told
    state.now ??= null; // whoever's standing there
    state.next ??= null; // seconds at the desk until somebody comes
    state.back ??= null; // whoever said that they'd be back: { id, name, left }
    state.owed ??= []; // those who were promised ten minutes and won't remind anybody

    /** Whatever somebody knows that would help with something open. */
    const useful = (p) => topics(p).find((topic) => topic.text && !topic.heard && topic.key.includes("-") && !topic.key.includes(":")) ?? null;

    function openMonth(m) {
      // Whoever was forgotten says so, each in their own way.
      for (const { id, name } of state.owed) {
        const p = people[id];
        if (p.name !== name) continue;
        crew.think(p, -1 - Math.max(0, p.traits.neuroticism - 50) / 25);
        post({ from: id, subject: "Earlier", kind: "note", light: true, text: `${frictionLine(p, FORGOTTEN)}\n\n${p.first}` });
      }
      Object.assign(state, { owed: [], now: null, back: null });
      const d = roll(`second-${m}`);
      state.next = m > 1 && d.chance(0.6) ? d.int(50, 240, 5) : null;
    }

    function someone() {
      const fits = (p) => SECONDS.map((s) => [s, Math.max(0, s.kind === "useful" && !useful(p) ? 0 : s.fits(p.traits, p))]);
      const near = people.filter((p) => p !== boss && !p.remote && p.job.rank < 4 && p.job.dept !== "lobby" && p.id !== state.last);
      // The loud come more often, and so do those who like the player. Nobody comes to somebody they can't bear.
      const p = live.weighted(near, (q) => (q.regard < -25 ? 0 : fits(q).reduce((sum, [, x]) => sum + x, 0) * (0.5 + q.traits.extraversion / 70) * (1 + Math.max(0, q.regard) / 60)));
      if (!p) return null;
      const [kind] = live.weighted(fits(p), ([, x]) => x);
      return { id: p.id, name: p.name, kind: kind.kind, ask: live.pick(kind.ask), left: WAIT };
    }

    /**
     * Time at the computer. `free` is false while something urgent is going on. Returns "comes"
     * when somebody turns up, and "goes" when they've given up.
     */
    function tick(dt, free) {
      if (state.now) {
        if (people[state.now.id].name !== state.now.name) state.now = null;
        else if ((state.now.left -= dt) <= 0) {
          answer("ignored");
          return "goes";
        }
        return null;
      }
      if (!free) return null;
      if (state.back && (state.back.left -= dt) <= 0) {
        const { id, name, kind } = state.back;
        state.back = null;
        if (people[id].name !== name) return null;
        state.now = { id, name, kind, ask: frictionLine(people[id], SECOND_REPLIES.back), left: WAIT, again: true };
        return "comes";
      }
      if (state.next === null || (state.next -= dt) > 0) return null;
      state.next = null;
      state.now = someone();
      return state.now ? "comes" : null;
    }

    const DID = { now: "The player stopped and listened.", later: "The player asked them to come back in ten minutes.", no: "The player said not now.", ignored: "The player didn't look up." };

    /** "now", "later", "no", or "ignored" when nobody looked up. Returns what came of it, in words. */
    function answer(how) {
      const { now } = state;
      if (!now) return null;
      const said = respond(how);
      // The Oracle hears about it too.
      journal?.note({ title: `${people[now.id].name} came to your desk`, who: people[now.id], room: "at your desk", lines: [{ by: "them", text: now.ask }], seen: [DID[how], `What came of it: ${said}`] });
      return said;
    }

    function respond(how) {
      const { now } = state;
      const p = people[now.id];
      const { agreeableness, neuroticism, conscientiousness, extraversion } = p.traits;
      const kind = SECONDS.find((s) => s.kind === now.kind);
      state.now = null;
      state.last = p.id;
      if (how === "now") {
        crew.think(p, 1.5 + Math.max(0, extraversion - 50) / 30 + (now.again ? 0.5 : 0));
        const topic = now.kind === "useful" ? useful(p) : null;
        if (topic) {
          hear(p, topic, topic.text);
          return `It was about \u201c${topic.title}\u201d, and it was worth stopping for. \u201c${topic.text}\u201d It's with your notes.`;
        }
        const fact = now.kind === "gossip" ? lore.known(p, 7).find((f) => !f.own && !state.heard.includes(f.text)) : null;
        if (fact) state.heard.push(fact.text);
        if (fact) return `They looked over their shoulder first. \u201c${fact.text}\u201d`;
        const fresh = kind.now.filter((text) => !state.heard.includes(text));
        const text = live.pick(fresh.length ? fresh : kind.now.length ? kind.now : ["By the time that you'd turned round, they'd worked it out for themselves. They thanked you anyway."]);
        state.heard.push(text);
        state.heard.splice(0, Math.max(0, state.heard.length - 40));
        return text;
      }
      if (how === "later" && !now.again) {
        // The loud come back. The shy never do, and will remember.
        if (live.chance((extraversion - 20) / 60)) state.back = { id: p.id, name: p.name, kind: now.kind, left: 100 };
        else state.owed.push({ id: p.id, name: p.name });
        return frictionLine(p, SECOND_REPLIES.later);
      }
      const hurt = 0.4 + Math.max(0, neuroticism - 50) / 20 + Math.max(0, 50 - agreeableness) / 25 - Math.max(0, conscientiousness - 60) / 30;
      crew.think(p, how === "ignored" ? -Math.max(0.6, hurt * 1.3) : now.again ? -Math.max(0.8, hurt * 1.5) : -Math.max(0, hurt * 0.7));
      return frictionLine(p, SECOND_REPLIES[how === "ignored" ? "ignored" : "no"]);
    }

    /** The player went to see them after all. */
    function visited(p) {
      const before = state.owed.length;
      state.owed = state.owed.filter((x) => x.id !== p.id);
      if (state.owed.length < before) crew.think(p, 2.5);
      if (state.back?.id === p.id) state.back = null;
    }

    /** The player got up from the desk while somebody was standing there. No harm done. */
    const leave = () => void (state.now = null);

    return { state, month: openMonth, tick, answer, visited, leave, now: () => state.now && { ...state.now, p: people[state.now.id] } };
  }

  globalThis.createInterruptions = createInterruptions;
}
