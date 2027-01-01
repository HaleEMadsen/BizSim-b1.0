// One career in fifteen has a natural disaster in it, and it very nearly finishes the company.
// Whether and when is settled by the seed at the start; which kind depends on the season. It is
// worked into the books from that quarter on (see strike() in ledger.js), so every paper,
// chart and report agrees about it. The words are in library/disaster.js.
{
  const clamp = (x, low, high) => Math.max(low, Math.min(high, x));

  /** `state` is plain data in the saved game. `run` is what a playthrough lends it: see run.js. */
  function createDisaster(state, run) {
    const { ledger, roll, boss, crew, career, post, buzz, headOf, holder, money } = run;
    if (state.n === undefined) {
      const d = roll("disaster");
      const hit = d.chance(ODDS.disaster.chance);
      const n = d.int(...ODDS.disaster.quarters);
      // A game that was begun before there were disasters may still have one to come.
      Object.assign(state, { n: hit && (!run.month() || n * 3 - 2 > run.month() + 3) ? n : null, status: "coming", sent: 0, answer: null });
    }
    const m = state.n ? state.n * 3 - 2 : null;
    if (m) ledger.strike({ n: state.n });
    const season = m && Number(ledger.keyOf(m).split("-")[1]);
    const kind = m ? DISASTERS.find((k) => k.months.includes(season)) : null;
    // A calamity is the Chief Executive's to speak about, whoever the player works for.
    const chief = crew.people.find((p) => p.job.rank === 4);
    const words = () => ({ o: chief.first, om: holder("Office Manager").first, coo: headOf("coo").first, cfo: headOf("cfo").first, hr: headOf("hr").first, firm: run.firm(), c: ledger.facts(m), $: dollars });

    /** The quarter's big questions, with those that a disaster would have pushed aside replaced. */
    function rewrite(stories) {
      if (!m) return stories;
      const [first, second, ...rest] = DISASTER_STORIES;
      return stories.map((s, k) => (k === state.n - 1 ? first : k === state.n ? second : k > state.n && DISASTER_MOOT.includes(s.title) ? rest.shift() ?? s : s));
    }

    const struck = () => Boolean(m) && run.month() >= m;

    /** The first of a month: the morning itself, or something in the post about it. */
    function month(now) {
      if (!struck()) return;
      if (now === m) {
        state.status = "waiting";
        const x = words();
        buzz.stir({ key: "disaster", heat: 3, text: `${kind.over}. The building was badly hit, the servers were lost, and customers are leaving. Nobody was hurt. Everybody wonders whether ${x.firm} will still be here in a year.` });
        for (const p of crew.people) if (!p.remote) crew.think(p, 1); // people are kinder for a while
        career.moment(state.n, "note", `${kind.over}. It cost ${x.firm} a third of its business.`);
      }
      for (const mail of DISASTER_POST) if (mail.k === now - m) {
        const from = mail.who === "o" ? chief : holder(mail.who);
        post({ from: from.id, subject: mail.subject, text: mail.text(words()), kind: "note", light: true });
      }
    }

    const pending = () => (state.status === "waiting" && run.month() === m ? state : null);
    /** The morning after, for scenes.js. */
    function scene() {
      const x = words();
      const seats = { o: chief, cfo: headOf("cfo"), coo: headOf("coo"), sales: headOf("sales"), hr: headOf("hr") };
      const lines = DISASTER_TABLE.lines(x).map(([who, text]) => ({ who: seats[who].id, text }));
      return {
        title: kind.title, over: ledger.nameOf(m), pages: kind.scenes.map((page) => page(x)), lines, ask: { who: boss.id, text: DISASTER_TABLE.ask },
        present: [...new Set([chief, ...Object.values(seats)])].map((p) => p.id),
        ways: DISASTER_TABLE.pick.map(([text, points, then], id) => ({ id, text, then, points })),
      };
    }
    function answer(pick, own = null) {
      const chosen = DISASTER_TABLE.pick[pick] ?? null;
      const score = chosen ? [18, 45, 70, 94][own?.points ?? chosen[1]] : 25;
      Object.assign(state, { status: "done", answer: own?.text ?? chosen?.[0] ?? null });
      career.record({ key: "disaster", title: `${kind.title}: the first morning`, area: money ? "conduct" : "communication", score, critical: 3, n: state.n, size: 1 });
      crew.think(boss, (score - 50) / 8);
      if (score > 90) career.moment(state.n, "good", "On the worst morning in the company's life, you said the right thing first.");
      const terms = run.learnTerms(["Crisis communication", "Business continuity"]);
      const best = DISASTER_TABLE.pick.find((p) => p[1] === 3);
      const right = Boolean(chosen) && (own?.points ?? chosen[1]) === 3;
      return { score, given: own?.text ?? chosen?.[0] ?? null, why: own?.back ?? chosen?.[2] ?? DISASTER_TABLE.silent, right: right ? null : best[0], rightWhy: best[2], ceo: DISASTER_TABLE.ceo, terms };
    }
    /** They closed the page on it. The morning went by all the same. */
    function pass() {
      if (state.status === "waiting") state.status = "done";
    }

    /** For the verdict: what was ours alone. */
    const epitaph = () => (struck() ? `${kind.over} was ours alone. Nothing of the kind ever happened to the real company, so from ${ledger.nameOf(m)} on, its own figures were a good deal better than the ones you saw.` : null);

    return {
      state, rewrite, month, pending, scene, answer, pass, epitaph, struck,
      /** The quarter it's in belongs to it: nothing else big should happen then. */
      shut: (at) => Boolean(m) && ledger.quarterOf(at) === state.n,
      /** What the building still looks like, for a few months: { kind, worst }, or null. */
      damage: () => (struck() && run.month() - m < 4 ? { kind: kind.left, worst: run.month() === m, room: "coo" } : null),
      said: () => (struck() ? ` ${kind.over} was in ${ledger.nameOf(m)}: it wrecked part of the building and the servers, a third of revenue went, and nobody was hurt.${run.month() - m < 6 ? " Everybody is still thinking about it." : ""}` : ""),
    };
  }

  globalThis.createDisaster = createDisaster;
}
