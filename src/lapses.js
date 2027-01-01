// When somebody loses their temper, or a manager pays a woman on his team the wrong sort of
// attention. Both are rare, and each comes from what the people are like: see library/lapses.js
// for the words. A temper goes off on the office floor. The other is as often somewhere out of the
// way, where the player may walk in on it, and a man who is that sort may make a habit of it. The
// player can step in, ask, report it or look away, and hears weeks or months later what came of that.
{
  const SCORES = [15, 45, 72, 94];
  const PATIENCE = 75; // seconds that it waits for the player to walk in on it, before they're simply there

  /** `state` is plain data in the saved game, and `run` what a playthrough lends it: see run.js. */
  function createLapses(state, run) {
    state.list ??= []; // { kind, id, m, a, b, names, take, stage, next, ... }
    const { crew, boss, roll, person, career, buzz, journal, lore, pacing } = run;
    const dials = ODDS.lapse;
    const here = (p) => p && !p.vacant && !p.remote;
    const same = (item, who) => person(item[who])?.name === item.names[who] && !person(item[who]).vacant;
    const open = (kind) => state.list.filter((x) => x.kind === kind);

    /** Who deals with a complaint: HR, unless it's about them. */
    function handler(item) {
      // Nobody can look into a complaint about whoever they work for.
      if (person(item.a).job.dept === "hr" && person(item.a).job.rank === 3) return boss;
      const fit = (p) => here(p) && p.id !== item.a && p.id !== item.b;
      return ["HR Lead", "VP of People & Legal", "Legal Counsel"].map((title) => run.holder(title)).find(fit) ?? boss;
    }
    const fill = (item, text) => {
      const job = person(item.a).job.title;
      const words = { A: item.names.a, a: item.first.a, B: item.names.b, b: item.first.b, C: item.earlier, h: handler(item).first, job: `the ${job}`, place: ADVANCES.PLACES?.[item.where] };
      return text.replace(/\{(\w+)\}/g, (all, key) => words[key] ?? all);
    };

    // ---- who, and when

    function lose(m, d) {
      const T = dials.temper;
      const mine = open("temper");
      if (m < T.from || mine.length >= T.most || m - (mine.at(-1)?.m ?? -99) < T.apart || !d.chance(T.chance)) return null;
      const pairs = crew.people.filter((p) => here(p) && p !== boss && p.job.rank < 4)
        .flatMap((p) => TEMPERS_LOST.filter((x) => !mine.some((y) => y.id === x.id)).map((x) => ({ p, x, w: Math.max(0, x.fits(p.traits)) ** 2 })))
        .filter(({ w }) => w > 0.5);
      if (!pairs.length) return null;
      const { p, x } = d.weighted(pairs, ({ w }) => w);
      return { kind: "temper", id: x.id, a: p.id, names: { a: p.name }, first: { a: p.first } };
    }

    /** How she takes it. Being flattered comes of doubting oneself, and it doesn't make it right. */
    function takes({ traits: t }, d) {
      if (t.neuroticism > 58 && t.agreeableness > 42 && d.chance(0.65)) return "flattered";
      return t.agreeableness < 42 || (t.neuroticism < 40 && t.extraversion > 50) ? "sharp" : "uneasy";
    }

    /** The women on his team, or in his department if he runs it. */
    const within = (a) => crew.people.filter((b) => here(b) && b.sex === "woman" && b !== boss && b.job.rank < a.job.rank && b.job.dept === a.job.dept && b.job.title !== "HR Lead" && (a.job.rank === 3 || b.job.team === a.job.team));
    const eligible = (a) => here(a) && a.sex === "man" && a !== boss && a.job.rank >= 2 && a.job.rank < 4 && a.traits.integrity < 50;

    /** The first time, by somebody who might. After that it's the same man or nobody. */
    function advance(m, d) {
      const F = dials.advance;
      const before = open("advance");
      if (m < F.from || m > F.to) return null;
      let pairs;
      if (before.length) {
        const last = before.at(-1);
        if (before.length >= F.most || last.stage !== "over" || before.some((x) => x.end === "acted") || m - last.m < F.apart || !same(last, "a")) return null;
        const a = person(last.a);
        if (!eligible(a) || a.traits.integrity >= F.rake || !d.chance(F.again)) return null;
        // Somebody he hasn't tried it on yet, if there is anybody.
        const fresh = within(a).filter((b) => !before.some((x) => x.b === b.id && x.names.b === b.name));
        pairs = (fresh.length ? fresh : within(a)).map((b) => ({ a, b }));
      } else {
        if (!d.chance(F.chance)) return null;
        pairs = crew.people.filter(eligible).flatMap((a) => within(a).map((b) => ({ a, b })));
      }
      if (!pairs.length) return null;
      const { a, b } = d.weighted(pairs, ({ a: p }) => (52 - p.traits.integrity) * (1 + Math.max(0, p.traits.extraversion - 45) / 40));
      const item = { kind: "advance", id: d.pick(ADVANCES.SCENES).id, a: a.id, b: b.id, names: { a: a.name, b: b.name }, first: { a: a.first, b: b.first }, take: takes(b, d) };
      item.where = d.chance(F.private) ? d.pick(Object.keys(ADVANCES.PLACES)) : null;
      item.nth = before.length + 1;
      const last = before.at(-1);
      if (last) Object.assign(item, { earlier: last.first.b, reported: before.some((x) => x.way === "report" || ["with", "hr"].includes(x.second)) });
      return item;
    }

    /** A month begins. `busy` is that something else is going on already. */
    function month(m, busy) {
      for (const item of state.list.filter((x) => x.next?.m <= m)) {
        if (item.next.what === "mail") sorry(item);
        else if (item.next.what === "ending" || !same(item, "a")) end(item);
      }
      if (busy || pacing.busy(m) || state.list.some((x) => x.next)) return;
      const d = roll(`lapse-${m}`);
      const item = advance(m, d) ?? lose(m, d);
      if (item) state.list.push({ ...item, m, stage: "due", after: d.int(...dials.after), waited: 0, next: null });
    }

    // ---- out in the office

    const coming = () => state.list.find((x) => x.stage === "due") ?? null;
    /** Time passing. It stands still while something serious is going on. */
    function tick(dt, serious) {
      const item = coming();
      if (!item || serious) return;
      if (item.after > 0) item.after -= dt;
      else item.waited += dt;
      // Nobody came by. What was done behind a door gets done at her desk.
      if (item.where && item.waited > dials.advance.hidden) Object.assign(item, { where: null, waited: 0 });
    }
    /** What is going on now, for the office to act out. `sure` is that it has waited long enough for the player to walk in on it. */
    function now() {
      const item = coming();
      return item && item.after <= 0 && item.m === run.month() ? { ...item, item, sure: !item.where && item.waited > PATIENCE } : null;
    }

    /** What the player walks into as a month begins: whatever they missed, and whoever comes to them about it. */
    function pending() {
      const item = state.list.find((x) => (x.stage === "due" && x.m < run.month()) || (x.next?.what === "again" && x.next.m <= run.month()));
      if (!item) return null;
      if (item.stage === "due") item.where = null; // the month's gone, and so has the chance to walk in on it
      if (item.stage === "due" ? same(item, "a") && (!item.b || same(item, "b")) : same(item, "b")) return item;
      Object.assign(item, { stage: "over", next: null }); // whoever it was about has left
      return null;
    }

    // ---- what the player does about it

    const ofTemper = (item) => TEMPERS_LOST.find((x) => x.id === item.id);
    const isAgain = (item) => item.next?.what === "again";

    function scene(item) {
      const put = (text) => fill(item, text);
      if (item.kind === "temper") {
        const x = ofTemper(item);
        return { title: x.title, who: item.a, text: put(x.text), ways: x.ways.map(([text, points, then], id) => ({ id, text: put(text), points, then: put(then) })) };
      }
      const away = !isAgain(item) && Boolean(item.where);
      const list = isAgain(item) ? ADVANCES.AGAIN.ways : ADVANCES.FIRST.map((w) => (away ? { ...w, ...w.away } : w));
      const ways = list.map(({ id, text, worth, back }) => ({ id, text: put(text), points: worth, then: put(back[item.take] ?? back.all) }));
      if (isAgain(item)) {
        const { title, opening, text } = ADVANCES.AGAIN;
        return { title, who: item.b, text: put(`${opening[["ask", "break", "speak"].includes(item.way) ? "near" : "far"]}\n\n${text[item.take]}`), ways };
      }
      const x = ADVANCES.SCENES.find((y) => y.id === item.id);
      const pattern = item.nth > 1 ? `\n\n${ADVANCES.PATTERN[item.earlier === item.first.b ? "same" : "other"]}` : "";
      return { title: x.title, who: item.b, text: put(`${away ? x.away : x.text}\n\n${(away ? ADVANCES.AWAY_TAKES : ADVANCES.TAKES)[item.take]}${pattern}`), ways };
    }

    /** `id` is the way it came closest to, and `own` what was made of the words: see ownwords.js. */
    function answer(item, id, own = null) {
      const view = scene(item);
      const way = view.ways.find((w) => w.id === id) ?? view.ways.at(-1);
      if (item.nth > 1 && !isAgain(item)) buzz.stir({ key: `lapse-pattern-${item.m}`, heat: 2, text: fill(item, "It isn't the first time with {A}, and people have started comparing notes."), about: [item.a] });
      const again = isAgain(item);
      const [a, b] = [person(item.a), item.b === undefined ? null : person(item.b)];
      const d = roll(`lapse-after-${item.m}-${again}`);
      const m = run.month();
      let lesson = null;
      let terms = [];
      if (item.kind === "temper") {
        const x = ofTemper(item);
        crew.think(a, x.ways[way.id][3]);
        Object.assign(item, { stage: "over", way: way.id, next: m < 60 ? { what: "mail", m: m + 1 } : null });
        buzz.stir({ key: `lapse-${item.m}`, heat: 1, text: fill(item, { slam: "{A} shouted at a telephone, and the telephone lost.", frost: "{A} isn't angry, and has told everybody so.", theatre: "{A} made a scene in the middle of the floor. Nobody's sure what it was about.", "last-straw": "{A} said no to somebody. {A}! People are still talking about it.", plant: "{A} has been seen telling the plant about work." }[x.id]), about: [a.id] });
        ({ lesson } = x);
        terms = ["De-escalation"];
      } else {
        const how = (again ? ADVANCES.AGAIN.ways : ADVANCES.FIRST).find((w) => w.id === way.id);
        crew.think(b, how.b[item.take]);
        if (how.a && same(item, "a")) crew.think(a, how.a);
        if (again) {
          Object.assign(item, { second: way.id, next: { what: "ending", m: m + d.int(1, 2) } });
          ({ lesson } = ADVANCES.AGAIN);
          terms = ["Power imbalance", "Quid pro quo", "Duty to act"];
        } else {
          Object.assign(item, { stage: "seen", way: way.id, next: way.id === "report" ? { what: "ending", m: m + 2 } : { what: "again", m: m + d.int(1, 2) } });
          terms = ["Bystander effect"];
          lore?.add({ m, text: fill(item, "{A} pays {B} the kind of attention at work that nobody ought to get from a boss."), knowers: [b], secret: 3, about: [b.id, a.id] });
        }
      }
      const points = own?.points ?? way.points;
      career.record({ key: `lapse-${item.kind}-${item.m}${again ? "-again" : ""}`, title: view.title, area: run.light ? "conduct" : "management", score: SCORES[points], critical: 1, n: run.quarter(), size: 1 });
      const done = { label: own?.text ?? way.text, text: own?.back ?? way.then, lesson, terms: run.learnTerms(terms) };
      journal?.note({ title: view.title, who: person(view.who), lines: [], seen: [view.text, `The player's answer: ${done.label}`, `What came of it: ${done.text}`] });
      return done;
    }

    // ---- and what came of it

    function sorry(item) {
      item.next = null;
      if (!same(item, "a")) return;
      const [subject, text] = ofTemper(item).later;
      run.post({ from: item.a, subject, text: fill(item, text), kind: "note" });
    }

    /** HR can do most with something written down, and least with somebody senior. */
    function ending(item) {
      if (!same(item, "a")) return "gone";
      const told = item.way === "report" || ["with", "hr"].includes(item.second);
      if (!told) return "nothing";
      const odds = 0.45 + (item.second === "with" ? 0.35 : 0) + (item.way === "ask" || item.way === "speak" ? 0.08 : 0)
        + (item.reported ? 0.25 : 0) // a second complaint is far harder to file away
        + { sharp: 0.1, uneasy: 0, flattered: -0.1 }[item.take] - (person(item.a).job.rank === 3 ? 0.15 : 0);
      return roll(`lapse-end-${item.m}`).chance(odds) ? "acted" : "shelved";
    }

    function end(item) {
      item.next = null;
      item.stage = "over";
      if (!same(item, "b")) return;
      const how = (item.end = ending(item));
      const h = handler(item);
      for (const [who, subject, text] of ADVANCES.ENDINGS[how]) run.post({ from: who === "h" ? h.id : item.b, subject, text: fill(item, text[item.take] ?? text), kind: "note" });
      if (how === "gone") return;
      const [a, b] = [person(item.a), person(item.b)];
      buzz.stir({ key: `lapse-${item.m}`, heat: 2, text: fill(item, ADVANCES.TALK[how]), about: [a.id, b.id], doubt: how !== "acted" });
      const told = how !== "nothing";
      // Complaints are confidential. He'll work out who it was, all the same.
      if (told) crew.think(a, how === "acted" ? -12 : -8);
      crew.think(b, how === "acted" ? (item.second === "hr" || item.way === "report" ? 7 : 4) : how === "nothing" ? -3 : 0);
      if (how === "acted") career.moment(run.quarter(), "good", fill(item, "You saw how {A} treated {B}, and you didn't leave it at that. It stopped."));
      if (!told) career.moment(run.quarter(), "bad", fill(item, "{B} asked to be moved because of {A}. You'd seen it, and so had others."));
      run.learnTerms(told ? ["Retaliation", "Hostile work environment"] : ["Hostile work environment"]);
    }

    return { state, month, tick, now, pending, scene, answer };
  }

  globalThis.createLapses = createLapses;
}
