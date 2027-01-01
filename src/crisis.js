// Running a crisis. It moves when the player does, but the clock inside the story counts every
// step: finding something out takes minutes, and so does silence. First the CEO wants to know
// what to do, then what to say. The player decides what is stated as certain, what is still
// being checked and what stays in the building, and writes the statement. Whatever was wrong in
// it comes back. No crisis moves the company's results. It moves the player's marks, and what
// people think of them.
{
  // Minutes in the story: to go and ask, to ring round, and how long outsiders stay patient.
  const PACE = { breach: { ask: 25, ring: 55, patience: 210 }, outage: { ask: 8, ring: 18, patience: 45 }, story: { ask: 15, ring: 32, patience: 110 } };
  const SURE = { checked: "has checked", thinks: "thinks so", heard: "heard it from somebody" };
  const settle = (value, x) => (typeof value === "function" ? value(x) : value);
  const band = (score, words) => words[score >= 0.7 ? 0 : score >= 0.42 ? 1 : 2];
  const mean = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);
  const firstSentence = (text) => text.match(/^[^.!?]+[.!?]/)?.[0] ?? text;

  const ECHO = {
    customers: [["Customers wrote to thank us for being straight with them. A few were even pleasant about it.", "Most customers shrugged and went back to work. You'd be amazed how rare that is after a day like this."], ["Customers grumbled. They got most of what they needed, some of it later than they'd have liked.", "Two customers want a call. The rest are waiting to see if it happens again."], ["Customers are forwarding our own words to each other, with remarks.", "Customers found out more from strangers than from us, and they've said so."]],
    staff: [["In here, people know what happened and why. Someone brought in biscuits.", "The office was calmer at five than it was at ten. They noticed who kept their head."], ["The office got through it. There are still three versions of the story by the printer.", "People are tired, and slightly unsure of whether it's over."], ["People in here are keeping their heads down and their mistakes to themselves.", "The team's gone quiet. It isn't the good kind of quiet."]],
    press: [["The press ran four lines on page nine, and all four were accurate.", "One paper called our statement 'unusually clear'. It's the nearest thing to a love letter that they write."], ["There was a short piece. It wasn't kind, and it wasn't wrong.", "The papers lost interest by the evening. So did everyone but us."], ["The headline had our name in it, and the word 'after'.", "The second day's story was about how we'd handled the first."]],
  };

  /** `run` is what a playthrough lends it: see run.js. `state` is plain data in the saved game. */
  function createCrises(state, run) {
    Object.assign(state, { used: [], past: [], waiting: null, now: null, ...state });
    const source = (id) => CRISES.find((c) => c.id === id);
    const turnOf = (id) => CRISIS_TURNS.find((t) => t.id === id);
    const callOf = (id) => CRISIS_CALLS.find((t) => t.id === id);

    /** What a crisis's words are made from. */
    function wordsFor(now) {
      const c = run.ledger.facts(now.m);
      return { c, $: dollars, v: now.v, n: { ceo: run.boss.name } };
    }

    /** Is it this month's turn? Which one, and when it breaks, are settled here. */
    function plan(m) {
      if (!run.pacing.has("crisis", m) || state.now || state.waiting) return null;
      const d = run.roll(`crisis-${m}`);
      const lately = state.used.map(source).slice(-1)[0];
      const pick = d.weighted(CRISES.filter((c) => !state.used.includes(c.id)), (c) => (c.small ? 0.8 : 1) * (run.seen.includes(`%${c.id}`) ? 0.08 : 1) * (lately?.kind === c.kind ? 0.25 : 1) * (lately?.small && c.small ? 0.2 : 1));
      if (!pick) {
        run.pacing.drop("crisis", m);
        return null;
      }
      state.used.push(pick.id);
      state.waiting = { id: pick.id, m, after: d.int(15, 170) };
      return state.waiting;
    }

    /** It breaks. */
    function start() {
      const { id, m } = state.waiting;
      const from = source(id);
      const d = run.roll(`crisis-run-${m}`);
      const v = { ...(from.roll?.(d, run.ledger.facts(m)) ?? {}), price: d.int(20, 90, 5) };
      // No two days go alike: what comes between the first hour and the last is drawn afresh.
      const turns = d.shuffle(CRISIS_TURNS.filter((t) => t.kinds.includes(from.kind))).map((t) => t.id);
      const early = !from.small && d.chance(0.3) ? ["turn"] : [];
      const late = from.small ? [] : [...(d.chance(early.length ? 0.45 : 0.85) ? ["turn"] : []), ...(d.chance(0.55) ? ["call"] : [])];
      state.waiting = null;
      state.now = {
        id, m, v, clock: 0, step: 0, asked: {}, marks: {}, picks: [], stance: {}, text: "", bites: [], written: null, busy: false, ringing: null,
        steps: ["move", ...early, "say", ...d.shuffle(late), "after"], turns: turns.slice(0, 2), call: d.pick(CRISIS_CALLS.filter((t) => t.kinds.includes(from.kind))).id,
      };
      run.post({ from: run.boss.id, subject: `Now, please: ${from.title}`, kind: "crisis", text: settle(from.brief, wordsFor(state.now)) });
      run.buzz.stir({ key: `crisis-${id}`, text: { breach: "Something has gone wrong with customers' data. Nobody's saying what.", outage: "The product's in trouble, and the engineers have shut their door.", story: "There's something about the company in the news, and the CEO looks grim." }[from.kind], heat: 2, doubt: true });
      return view();
    }

    const pace = (from) => PACE[from.kind];
    const patience = (from) => pace(from).patience * (from.small ? 1.4 : 1);
    /** What a fact looks like by now: as first told, or as it turned out. */
    function known(fact, now, x) {
      const how = now.asked[fact.id];
      return {
        id: fact.id, who: fact.who, text: settle(how && fact.ask ? fact.truth : fact.first, x), first: settle(fact.first, x), sure: how ? "checked" : fact.sure, says: how ? "has checked" : SURE[fact.sure],
        by: how ? fact.ask : fact.who, changed: Boolean(how && !fact.right), ask: fact.ask && !how ? fact.ask : null, stance: now.stance[fact.id] ?? "checking",
      };
    }

    /** Everything the page needs to show, or null if all is quiet. */
    function view() {
      const { now } = state;
      if (!now) return null;
      const from = source(now.id);
      const x = wordsFor(now);
      const step = now.steps[now.step];
      const shuffled = (pick, word) => run.roll(`crisis-${now.id}-${word}`).shuffle(pick.map((_, n) => n)).map((n) => ({ n, text: pick[n][0] }));
      const page = { id: now.id, kind: from.kind, small: Boolean(from.small), title: from.title, brief: settle(from.brief, x), clock: now.clock, late: now.clock > patience(from), near: now.clock > patience(from) * 0.65, step, facts: from.facts.map((f) => known(f, now, x)), picks: now.picks, cost: pace(from), to: from.statement?.to ?? "customers, the press and our own people", text: now.text };
      if (step === "move" || step === "after") Object.assign(page, { ask: from[step].ask, choices: shuffled(from[step].pick, step) });
      if (step === "turn") {
        const t = turnOf(now.turns[now.picks.filter((p) => p.step === "turn").length]);
        Object.assign(page, { ask: t.title, from: run.headOf(t.from).id, says: settle(t.text, x), choices: shuffled(t.pick, t.id) });
      }
      if (step === "call") Object.assign(page, { ask: "A reporter's on the line", says: settle(callOf(now.call).ask, x), ways: callOf(now.call).pick.map(([text, points, then], id) => ({ id, text, then, points })), ringing: now.ringing });
      if (step === "amend") Object.assign(page, { ask: "Some of what we said was wrong", bites: now.bites, choices: shuffled(CRISIS_AMENDS, "amend") });
      if (step === "after") page.cause = settle(from.cause, x);
      return page;
    }

    // ---- finding things out

    /** What this person could settle, as things to ask them about: see topics() in run.js. */
    function topics(p) {
      const { now } = state;
      if (!now || !["move", "turn", "say"].includes(now.steps[now.step]) || now.said) return [];
      const x = wordsFor(now);
      return source(now.id).facts.filter((f) => f.ask && !now.asked[f.id] && run.holder(f.ask) === p).map((f) => ({ key: `crisis:${f.id}`, title: `\u201c${firstSentence(settle(f.first, x))}\u201d`, text: settle(f.truth, x), heard: false }));
    }
    /** Somebody has settled something: in person, or by telephone, which takes longer. */
    function learn(id, how = "ask") {
      const { now } = state;
      const from = source(now?.id);
      const fact = from?.facts.find((f) => f.id === id);
      if (!fact?.ask || now.asked[id] || now.said) return false;
      now.asked[id] = how;
      now.clock += pace(from)[how];
      return true;
    }

    // ---- deciding

    function next(now) {
      now.step++;
      // What was wrong comes out only once there has been time to notice.
      if (now.steps[now.step] === "after" && now.bites.length && !now.steps.includes("amend")) now.steps.splice(now.step, 0, "amend");
      now.ringing = now.steps[now.step] === "call" ? 75 : null;
    }

    /** One of the choices, by its place in the library. -1 is letting the telephone ring out. */
    function choose(n, own = null) {
      const { now } = state;
      const step = now?.steps[now.step];
      const from = source(now?.id);
      const pool = { move: () => from.move.pick, after: () => from.after.pick, turn: () => turnOf(now.turns[now.picks.filter((p) => p.step === "turn").length]).pick, call: () => callOf(now.call).pick, amend: () => CRISIS_AMENDS }[step]?.();
      if (!pool) return null;
      const chosen = pool[n] ?? ["You let it ring", 0, "'The company did not respond to a request for comment.' It was the last line, and the one people remember."];
      now.picks.push({ step, title: step === "turn" ? turnOf(now.turns[now.picks.filter((p) => p.step === "turn").length]).title : step === "call" ? "The reporter" : step === "amend" ? "The correction" : step === "move" ? "The first hour" : "Afterwards", text: own?.text ?? chosen[0], points: own?.points ?? chosen[1], why: own?.back ?? chosen[2], best: pool.find((p) => p[1] === 3)[0] });
      now.clock += Math.round(pace(from).ask / 2);
      next(now);
      if (now.step >= now.steps.length) return { over: true, result: finish() };
      return { over: false, why: own?.back ?? chosen[2], points: own?.points ?? chosen[1] };
    }

    /** How well what was stated fits what was known. From 0 to 1, and what will come back. */
    function weigh(from, now, x) {
      const bites = [];
      const marks = from.facts.map((f) => {
        const checked = Boolean(now.asked[f.id]) || f.sure === "checked";
        const wrong = !f.right && !now.asked[f.id];
        const stance = now.stance[f.id] ?? "checking";
        if (f.hush) {
          if (stance === "say") bites.push(`You put this in a public statement: \u201c${firstSentence(settle(f.first, x))}\u201d I needed to know it. The world didn't.`);
          return { id: f.id, stance, mark: { say: 0, checking: 0.35, leave: 1 }[stance], note: stance === "leave" ? "Rightly kept in the building." : "That was for the CEO, not for the public." };
        }
        if (stance === "say") {
          if (wrong) {
            bites.push(settle(f.bites, x));
            return { id: f.id, stance, mark: 0, note: `Stated as certain, and it wasn't true. ${settle(f.truth, x)}` };
          }
          return { id: f.id, stance, mark: checked ? 1 : 0.6, note: checked ? "Stated, and it was solid." : "It was true. You didn't know that when you said it." };
        }
        if (stance === "checking") return { id: f.id, stance, mark: checked ? (f.vital ? 0.45 : 0.75) : 0.9, note: checked ? "This was settled. You could have said so." : "You said that you weren't sure, and you weren't." };
        return { id: f.id, stance, mark: f.vital ? 0.1 : wrong ? 0.9 : 0.75, note: f.vital ? "People needed to hear about this, even as 'we don't know yet'." : "Left out, and nobody missed it." };
      });
      return { score: mean(marks.map((m) => m.mark)), marks, bites };
    }

    /** The statement goes out. `stance` is "say", "checking" or "leave" for each fact. */
    async function publish(stance, text) {
      const { now } = state;
      if (!now || now.busy || now.steps[now.step] !== "say") return null;
      const from = source(now.id);
      const x = wordsFor(now);
      now.busy = true;
      Object.assign(now, { stance: { ...stance }, text: String(text ?? "").slice(0, 1600) });
      const weighed = weigh(from, now, x);
      const list = (kind) => from.facts.filter((f) => (now.stance[f.id] ?? "checking") === kind).map((f) => `- ${known(f, now, x).text}`).join("\n") || "- nothing";
      const task = {
        brief: `${settle(from.brief, x)}\nThey drafted the public statement that goes out in your name, to ${from.statement?.to ?? "customers, the press and our own people"}.`, title: from.title, looks: from.says, ceo: settle(from.ceo, x), area: from.area,
        write: "The statement itself, ready to publish. A few plain sentences. It's better short, with nothing in it that might have to be taken back.",
      };
      let marked;
      try {
        marked = await run.judge({ task, x, answer: { text: now.text }, ask: run.ask(), ceo: run.ceo, name: run.boss.name, situation: `${run.situation()} It is ${now.clock} minutes since the trouble began.
What they'd decided to state as certain:\n${list("say")}\nWhat they'd decided to call unsettled:\n${list("checking")}\nWhat they'd decided to keep inside the company:\n${list("leave")}\nMark the words. A sentence that promises more than they know, hides behind the passive, or leaks what should stay inside is a serious fault. Don't tell them which of the facts are false: they'll find out.` });
      } finally {
        now.busy = false;
      }
      const over = now.clock / patience(from);
      const speed = over <= 1 ? 1 : Math.max(0.25, 1.4 - over * 0.4);
      now.said = true;
      now.written = marked.written;
      now.failed = marked.failed;
      now.weighed = weighed.marks;
      now.bites = weighed.bites;
      now.speed = speed;
      now.marks = { truth: weighed.score, words: marked.written.score / 100, speed };
      next(now);
      run.buzz.stir({ key: `crisis-${now.id}`, text: `The CEO's statement about \u201c${from.title.toLowerCase()}\u201d has gone out. The apprentice wrote it.`, heat: 2, you: true });
      return { remark: marked.written.remark, better: marked.written.better, strong: marked.written.strong, by: marked.written.by, late: speed < 1, failed: marked.failed };
    }

    // ---- when it's over

    function finish() {
      const { now } = state;
      const from = source(now.id);
      const x = wordsFor(now);
      const d = run.roll(`crisis-end-${now.id}`);
      const { truth, words, speed } = now.marks;
      const statement = 0.42 * truth + 0.43 * words + 0.15 * speed;
      const of = (step) => now.picks.filter((p) => p.step === step).map((p) => p.points / 3);
      const parts = [[statement, 0.46], [mean(of("move")), 0.16], [mean(of("after")), 0.18], ...[["turn", 0.12], ["call", 0.08], ["amend", 0.1]].filter(([step]) => of(step).length).map(([step, share]) => [mean(of(step)), share])];
      const score = Math.round((100 * parts.reduce((sum, [mark, share]) => sum + mark * share, 0)) / parts.reduce((sum, [, share]) => sum + share, 0));
      const hurt = now.bites.length * 0.18;
      const moods = {
        customers: Math.max(0, mean([truth, words, speed, ...of("move")]) - hurt),
        staff: mean([...of("after"), ...of("after"), ...now.picks.filter((p) => p.step === "turn").map((p) => p.points / 3), truth]),
        press: Math.max(0, mean([words, truth, ...of("call"), ...of("amend")]) - hurt),
      };
      const n = run.quarter();
      const result = {
        id: now.id, m: now.m, n, kind: from.kind, small: Boolean(from.small), title: from.title, area: from.area, score, clock: now.clock, text: now.text, written: now.written, failed: now.failed, bites: now.bites, picks: now.picks, late: speed < 1,
        facts: from.facts.map((f, k) => ({ first: settle(f.first, x), truth: settle(f.right && !f.ask ? f.first : f.truth, x), right: f.right, asked: Boolean(now.asked[f.id]), by: f.who, sure: f.sure, ...now.weighed[k] })),
        cause: settle(from.cause, x), ceo: settle(from.ceo, x), real: from.real, terms: run.learnTerms(from.teach),
        echo: Object.entries(moods).filter(([who]) => who !== "press" || !from.small).map(([who, mark]) => [{ customers: "Customers", staff: "In here", press: "The press" }[who], d.pick(band(mark, ECHO[who])), mark >= 0.7 ? "good" : mark >= 0.42 ? "fair" : "poor"]),
        reaction: run.ceo.react(score, d), reading: null,
      };
      state.past.push(result);
      state.now = null;
      run.career.record({ key: `crisis-${from.id}`, title: from.title, area: from.area, score, critical: from.small ? 2 : 3, n, size: from.small ? 1 : 2 });
      run.crew.think(run.boss, (score - 52) / 8);
      // How it was handled is what the office remembers, and whom it was blamed on.
      const fair = moods.staff - 0.5;
      for (const p of run.crew.people) if (p !== run.boss) run.crew.think(p, fair * (p.job.dept === (from.area === "operations" ? "coo" : "hr") ? 5 : 2.5));
      if (score >= 78) run.career.moment(n, "good", `"${from.title}": you kept your head, and the CEO's words were yours.`);
      else if (score < 38) run.career.moment(n, "bad", `"${from.title}": it was a bad day, and what we said made it longer.`);
      run.buzz.stir({ key: `crisis-${from.id}`, text: now.bites.length ? `The company had to take back part of what it said about \u201c${from.title.toLowerCase()}\u201d. The apprentice wrote it.` : score >= 65 ? `The trouble over \u201c${from.title.toLowerCase()}\u201d is over, and the apprentice kept a cool head.` : `The trouble over \u201c${from.title.toLowerCase()}\u201d is over. People have views on how it was handled.`, heat: from.small ? 1 : 3, you: true });
      return result;
    }

    /** Time passing in the office. "breaks" when one begins, "missed" when a caller gives up. */
    function tick(dt) {
      if (state.waiting && (state.waiting.after -= dt) <= 0) {
        start();
        return "breaks";
      }
      const { now } = state;
      if (now?.ringing > 0 && now.open && (now.ringing -= dt) <= 0) {
        now.ringing = 0;
        choose(-1);
        return "missed";
      }
      return null;
    }

    return {
      state, plan, tick, view, topics, learn, choose, publish,
      /** Brought forward, if the player tries to go home before it has begun. */
      hurry: () => (state.waiting ? start() : view()),
      active: () => Boolean(state.now || state.waiting),
      /** The caller only waits while the player is looking at the telephone. */
      watching: (open) => state.now && (state.now.open = open),
      last: () => state.past.at(-1) ?? null,
    };
  }

  Object.assign(globalThis, { createCrises });
}
