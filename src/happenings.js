// The things that nobody planned, and the fire alarm. About one month in four has something odd
// in it: a few emails that arrive while the player's at work, something to be seen, or a small
// question to be got out of. Three or so times in a career the alarm goes, and everybody runs
// out to the yard to be counted: the running is in staff.js. How often it all happens is in
// library/odds.js, and what happens is in library/happenings.js.
{
  /** `state` is plain data in the saved game. `run` is what a playthrough lends it: see run.js. */
  function createHappenings(state, run) {
    Object.assign(state, { list: [], post: [], drills: [], sight: null, drill: null, ...state });
    const { roll, crew, boss, post, buzz, ledger, pacing } = run;
    // The game was closed while everybody stood on the grass. It'll have to go again.
    if (state.drill?.status === "sounding") Object.assign(state.drill, { status: "coming", after: 20 });
    const caseOf = (item) => HAPPENINGS.find((h) => h.id === item.id);

    /** Somebody with this job, who can be there. The same one for the same thing. */
    function whoever(title, d) {
      if (title === "o") return boss;
      const all = crew.people.filter((p) => p.job.title === title && !p.vacant);
      return all.length ? d.pick(all) : run.holder(title);
    }

    /** Does something odd happen this month? For those who'd rather not have two things at once. */
    const busy = (m) => state.list.some((item) => item.m === m) || state.drills.some((item) => item.m === m);

    /** Does it want the player's time? A drill does, and so does a question. */
    const asks = (m) => state.drills.some((item) => item.m === m) || state.list.some((item) => item.m === m && caseOf(item).ask);

    function month(m) {
      Object.assign(state, { post: [], sight: null, drill: null }); // whatever was left of last month
      const quiet = run.shut(m) || pacing.has("handover", m);
      if (quiet) return;
      const d = roll(`happening-${m}`);
      const D = ODDS.drill;
      const last = state.drills.at(-1)?.m ?? -99;
      const alarm = m >= D.from && m - last >= D.apart && d.chance(D.chance);
      if (alarm) {
        const cause = d.chance(D.real) ? d.pick(DRILLS.causes).id : null;
        state.drills.push({ m, cause, held: false });
        state.drill = { after: d.int(...D.after), status: "coming", cause };
        return; // one thing at a time
      }
      const H = ODDS.happening;
      if (m < H.from || !d.chance(H.chance)) return;
      const n = ledger.quarterOf(m);
      const c = ledger.facts(m);
      const free = HAPPENINGS.filter((h) => !state.list.some((item) => item.id === h.id) && n >= (h.q?.[0] ?? 1) && n <= (h.q?.[1] ?? 20) && !(h.ask && pacing.busy(m)));
      const h = d.weighted(free, (x) => (x.weight ?? 1) * (x.fit ? x.fit(c) : 1) * (run.seen.includes(`?${x.id}`) ? 0.15 : 1));
      if (h) state.list.push(begin(h, m, d));
    }

    function begin(h, m, d) {
      const item = { id: h.id, m, status: h.ask ? "waiting" : "going", who: h.ask ? whoever(h.ask.who, d).id : null };
      const x = { o: boss.first, firm: run.firm() };
      let after = d.int(...ODDS.happening.after);
      if (h.sight) state.sight = { ...h.sight, after, left: h.sight.for };
      const cast = new Map();
      for (const mail of h.mails ?? []) {
        after += mail.wait ?? d.int(12, 40);
        if (!cast.has(mail.who)) cast.set(mail.who, whoever(mail.who, d).id);
        state.post.push({ after, from: cast.get(mail.who), subject: mail.subject, text: mail.text(x) });
      }
      if (h.buzz) buzz.stir({ key: `odd-${h.id}`, heat: h.buzz[0], text: h.buzz[1] });
      return item;
    }

    /** Time passing in the office. It stands still while something serious is going on. */
    function tick(dt, serious) {
      if (serious) return;
      for (const item of state.post) item.after -= dt;
      for (const item of state.post.filter((x) => x.after <= 0)) post({ from: item.from, subject: item.subject, text: item.text, kind: "chatter" });
      state.post = state.post.filter((x) => x.after > 0);
      const { sight, drill } = state;
      if (sight) {
        if (sight.after > 0) sight.after -= dt;
        else if ((sight.left -= dt) <= 0) state.sight = null;
      }
      if (drill?.status === "coming" && (drill.after -= dt) <= 0) drill.status = "due";
    }

    /** What there is to see just now: { what, room }, where no room means all of them. */
    const sight = () => (state.sight && state.sight.after <= 0 ? state.sight : null);

    // ---- the alarm

    /** The alarm ought to go as soon as it can. */
    const alarm = () => state.drill?.status === "due";
    function sound() {
      state.drill.status = "sounding";
      state.drills.at(-1).held = true;
    }
    /**
     * Everybody has been counted. `seconds` is how long the player took, or null if they weren't
     * there, and `all` how long everybody took. Returns what the office manager thought of it.
     */
    function counted({ seconds, all, who }) {
      const m = run.month();
      const d = roll(`drill-${m}`);
      const cause = DRILLS.causes.find((c) => c.id === state.drill?.cause);
      const how = seconds === null ? "missing" : seconds < all * 0.6 ? "quick" : seconds >= all - 1 ? "last" : "fine";
      Object.assign(state.drills.at(-1), { how, seconds: seconds === null ? null : Math.round(seconds), all });
      crew.think(who, { missing: -5, quick: 3, last: -1, fine: 1 }[how]);
      if (how === "missing") buzz.stir({ key: `drill-${m}`, heat: 2, you: true, text: "The apprentice never came out when the fire alarm went. They were counted as missing, and the Office Manager read the name out three times." });
      else buzz.stir({ key: `drill-${m}`, heat: 1, text: cause ? "The fire alarm went, and it was real, more or less. Everybody stood in the yard and guessed whose fault it was." : "There was a fire drill. Everybody stood in the yard, and for ten minutes the whole company was in one place and nobody was working." });
      const [subject, text] = d.pick(DRILLS.drill);
      const x = { secs: all };
      const missing = how === "missing" ? "\n\nOne of us was still at a desk when I read out the names. I won't say who. They're reading this." : "";
      state.post.push({ after: 45, from: who.id, subject: cause ? "This wasn't a drill" : subject, text: `${cause ? `${cause.text}\n\nWe were all out in ${all} seconds. Thank you for that.` : text(x)}${missing}` });
      const [title, words] = d.pick(DRILLS.after);
      state.post.push({ after: 75, from: whoever(title, d).id, subject: `Re: ${cause ? "This wasn't a drill" : subject}`, text: words });
      state.drill = null;
      return how;
    }

    // ---- a small question to be got out of

    const pending = () => state.list.find((item) => item.status === "waiting" && item.m === run.month()) ?? null;
    function scene(item) {
      const { ask } = caseOf(item);
      const p = run.person(item.who);
      return { title: ask.title, who: p.id, text: ask.text({ w: p.first, o: boss.first }), ways: ask.ways.map(([label]) => label), then: ask.ways.map(([, text]) => text({ w: p.first, o: boss.first })) };
    }
    function answer(item, k, own = null) {
      const { ask } = caseOf(item);
      const p = run.person(item.who);
      const [label, text, minds] = ask.ways[k] ?? ask.ways[0];
      Object.assign(item, { status: "done", way: k });
      for (const [title, by] of Object.entries(minds)) crew.think(title === ask.who ? p : run.holder(title), by);
      const done = { label: own?.text ?? label, text: own?.back ?? text({ w: p.first, o: boss.first }) };
      run.journal?.note({ title: ask.title, who: p, lines: [], seen: [ask.text({ w: p.first, o: boss.first }), `The player chose: ${done.label}`, `What came of it: ${done.text}`] });
      return done;
    }

    /** Everybody's outside, and nothing else can begin. */
    const outside = () => state.drill?.status === "sounding";

    return { state, month, tick, busy, asks, sight, alarm, sound, outside, counted, pending, scene, answer };
  }

  globalThis.createHappenings = createHappenings;
}
